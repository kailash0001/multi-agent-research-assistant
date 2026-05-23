from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import AgentLog, ResearchSession, User
from app.schemas import AgentLogResponse
from app.auth import get_current_user

router = APIRouter(prefix="/api/agents", tags=["agents"])

@router.get("/logs/{session_id}", response_model=List[AgentLogResponse])
def get_agent_logs(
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
        
    logs = db.query(AgentLog).filter(
        AgentLog.session_id == session_id
    ).order_by(AgentLog.created_at.asc()).all()
    
    return logs
