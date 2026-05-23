from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime

# --- AUTH SCHEMAS ---

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    created_at: datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[str] = None


# --- RESEARCH SCHEMAS ---

class ResearchStart(BaseModel):
    query: str
    depth: str = "fast"  # "fast" or "deep"

class CitationResponse(BaseModel):
    id: str
    title: Optional[str] = None
    url: str
    credibility_score: float
    snippet: Optional[str] = None
    author: Optional[str] = None
    published_date: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class AgentLogResponse(BaseModel):
    id: str
    agent_name: str
    message: str
    level: str
    created_at: datetime

    class Config:
        from_attributes = True

class ReportResponse(BaseModel):
    id: str
    session_id: str
    title: str
    executive_summary: Optional[str] = None
    markdown_content: Optional[str] = None
    pdf_path: Optional[str] = None
    charts_data: Optional[str] = None  # JSON string
    created_at: datetime

    class Config:
        from_attributes = True

class ResearchSessionResponse(BaseModel):
    id: str
    query: str
    depth: str
    status: str
    created_at: datetime
    report: Optional[ReportResponse] = None
    citations: List[CitationResponse] = []
    logs: List[AgentLogResponse] = []

    class Config:
        from_attributes = True
