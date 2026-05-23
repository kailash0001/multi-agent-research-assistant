from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import os

from app.config import settings
from app.database import engine, Base
from app.routers import auth, research, agents
from app.agents.utils import manager

# Create Database tables on startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="An autonomous SaaS multi-agent AI research assistant built with LangGraph, FastAPI, and Next.js.",
    version="1.0.0"
)

# CORS configurations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev, we allow all. Adjust in production.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(research.router)
app.include_router(agents.router)

@app.get("/")
def read_root():
    return {"status": "online", "project": settings.PROJECT_NAME}

# WebSocket Endpoint for live research session streaming
@app.websocket("/ws/research/{session_id}")
async def websocket_research_endpoint(websocket: WebSocket, session_id: str):
    await manager.connect(session_id, websocket)
    try:
        # Keep connection open and listen for client closing
        while True:
            # Receive data if client sends anything (e.g. ping)
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(session_id, websocket)
    except Exception:
        manager.disconnect(session_id, websocket)
