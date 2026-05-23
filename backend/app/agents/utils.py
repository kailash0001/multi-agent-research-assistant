import asyncio
from typing import Dict, List
from fastapi import WebSocket
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models import AgentLog, Citation

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, session_id: str, websocket: WebSocket):
        await websocket.accept()
        if session_id not in self.active_connections:
            self.active_connections[session_id] = []
        self.active_connections[session_id].append(websocket)

    def disconnect(self, session_id: str, websocket: WebSocket):
        if session_id in self.active_connections:
            try:
                self.active_connections[session_id].remove(websocket)
            except ValueError:
                pass
            if not self.active_connections[session_id]:
                del self.active_connections[session_id]

    async def broadcast(self, session_id: str, message: dict):
        if session_id in self.active_connections:
            for connection in self.active_connections[session_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    pass

manager = ConnectionManager()

async def log_agent_activity(session_id: str, agent_name: str, message: str, level: str = "info"):
    # Write to Database
    db: Session = SessionLocal()
    try:
        log = AgentLog(
            session_id=session_id,
            agent_name=agent_name,
            message=message,
            level=level
        )
        db.add(log)
        db.commit()
        db.refresh(log)
        
        # Broadcast to active WebSockets
        payload = {
            "type": "log",
            "data": {
                "id": log.id,
                "agent_name": log.agent_name,
                "message": log.message,
                "level": log.level,
                "created_at": log.created_at.isoformat()
            }
        }
        await manager.broadcast(session_id, payload)
    except Exception as e:
        print(f"Error logging activity: {e}")
    finally:
        db.close()

async def update_session_status(session_id: str, status: str):
    from app.models import ResearchSession
    db: Session = SessionLocal()
    try:
        session = db.query(ResearchSession).filter(ResearchSession.id == session_id).first()
        if session:
            session.status = status
            db.commit()
            
            # Broadcast to active WebSockets
            payload = {
                "type": "status",
                "data": {
                    "session_id": session_id,
                    "status": status
                }
            }
            await manager.broadcast(session_id, payload)
    except Exception as e:
        print(f"Error updating session status: {e}")
    finally:
        db.close()
