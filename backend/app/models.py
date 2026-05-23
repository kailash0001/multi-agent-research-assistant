import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Float, Text, Enum
from sqlalchemy.orm import relationship
from app.database import Base

def generate_uuid():
    return str(uuid.uuid4())

class User(Base):
    __tablename__ = "users"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False, index=True)
    password_hash = Column(String(255), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    sessions = relationship("ResearchSession", back_populates="user", cascade="all, delete-orphan")

class ResearchSession(Base):
    __tablename__ = "research_sessions"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    query = Column(Text, nullable=False)
    depth = Column(String(50), default="fast")  # "fast" or "deep"
    status = Column(String(50), default="pending")  # pending, researching, summarizing, verifying, visualizing, generating_report, completed, failed
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="sessions")
    report = relationship("Report", back_populates="session", uselist=False, cascade="all, delete-orphan")
    citations = relationship("Citation", back_populates="session", cascade="all, delete-orphan")
    logs = relationship("AgentLog", back_populates="session", cascade="all, delete-orphan")

class Report(Base):
    __tablename__ = "reports"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    session_id = Column(String(36), ForeignKey("research_sessions.id", ondelete="CASCADE"), unique=True, nullable=False)
    title = Column(String(512), nullable=False)
    executive_summary = Column(Text, nullable=True)
    markdown_content = Column(Text, nullable=True)
    pdf_path = Column(String(512), nullable=True)
    charts_data = Column(Text, nullable=True) # Stored JSON representing Recharts datasets
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    session = relationship("ResearchSession", back_populates="report")

class Citation(Base):
    __tablename__ = "citations"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    session_id = Column(String(36), ForeignKey("research_sessions.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(512), nullable=True)
    url = Column(Text, nullable=False)
    credibility_score = Column(Float, default=1.0)
    snippet = Column(Text, nullable=True)
    author = Column(String(255), nullable=True)
    published_date = Column(String(100), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    session = relationship("ResearchSession", back_populates="citations")

class AgentLog(Base):
    __tablename__ = "agent_logs"

    id = Column(String(36), primary_key=True, default=generate_uuid)
    session_id = Column(String(36), ForeignKey("research_sessions.id", ondelete="CASCADE"), nullable=False)
    agent_name = Column(String(100), nullable=False)  # Research, Summarizer, Fact Checker, etc.
    message = Column(Text, nullable=False)
    level = Column(String(50), default="info")  # info, warning, error
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    session = relationship("ResearchSession", back_populates="logs")
