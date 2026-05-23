import os
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import User, ResearchSession, Report, Citation, AgentLog
from app.schemas import ResearchStart, ResearchSessionResponse, ReportResponse, CitationResponse
from app.auth import get_current_user
from app.agents.graph import agent_workflow
from app.agents.utils import log_agent_activity, update_session_status

router = APIRouter(prefix="/api/research", tags=["research"])

async def run_agent_pipeline(session_id: str, query: str, depth: str):
    initial_state = {
        "session_id": session_id,
        "query": query,
        "depth": depth,
        "scraped_results": [],
        "summary": "",
        "key_findings": [],
        "fact_check_results": {},
        "charts": [],
        "report_title": "",
        "report_markdown": "",
        "report_pdf_path": None,
        "logs": []
    }
    try:
        await log_agent_activity(session_id, "System", "Starting agent orchestration pipeline...")
        await agent_workflow.ainvoke(initial_state)
    except Exception as e:
        await update_session_status(session_id, "failed")
        await log_agent_activity(session_id, "System", f"Execution failed: {str(e)}", "error")

@router.post("/start", response_model=ResearchSessionResponse)
async def start_research(
    payload: ResearchStart,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify if active research is running
    active_session = db.query(ResearchSession).filter(
        ResearchSession.user_id == current_user.id,
        ResearchSession.status.in_(["pending", "researching", "summarizing", "verifying", "visualizing", "generating_report"])
    ).first()
    
    if active_session:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You already have an active research task running."
        )

    session = ResearchSession(
        user_id=current_user.id,
        query=payload.query,
        depth=payload.depth,
        status="pending"
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    
    background_tasks.add_task(run_agent_pipeline, session.id, payload.query, payload.depth)
    return session

@router.get("/sessions", response_model=List[ResearchSessionResponse])
def get_sessions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    sessions = db.query(ResearchSession).filter(
        ResearchSession.user_id == current_user.id
    ).order_by(ResearchSession.created_at.desc()).all()
    return sessions

@router.get("/status/{session_id}", response_model=ResearchSessionResponse)
def get_session_status(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(ResearchSession).filter(
        ResearchSession.id == session_id,
        ResearchSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Research session not found")
    return session

@router.get("/report/{session_id}", response_model=ReportResponse)
def get_report(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(ResearchSession).filter(
        ResearchSession.id == session_id,
        ResearchSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Research session not found")
        
    report = db.query(Report).filter(Report.session_id == session_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not generated yet")
    return report

@router.get("/export/{session_id}")
def export_report_pdf(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(ResearchSession).filter(
        ResearchSession.id == session_id,
        ResearchSession.user_id == current_user.id
    ).first()
    if not session:
        raise HTTPException(status_code=404, detail="Research session not found")
        
    report = db.query(Report).filter(Report.session_id == session_id).first()
    if not report or not report.pdf_path:
        raise HTTPException(status_code=404, detail="PDF report not found")
        
    pdf_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "reports_pdf"))
    pdf_path = os.path.join(pdf_dir, report.pdf_path)
    
    if not os.path.exists(pdf_path):
         raise HTTPException(status_code=404, detail="PDF file does not exist on disk")
         
    return FileResponse(
        pdf_path, 
        media_type="application/pdf", 
        filename=f"research_report_{session_id}.pdf"
    )
