from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import List, Optional

class InterviewCreate(BaseModel):
    title: str
    raw_transcript: str
    interviewee: Optional[str] = None
    company: Optional[str] = None
    date: Optional[str] = None
    duration: Optional[str] = None
    interview_type: Optional[str] = None
    interviewer_name: Optional[str] = None

class InterviewOut(BaseModel):
    id: UUID
    user_id: UUID
    title: str
    raw_transcript: str
    status: str
    interviewee: Optional[str] = None
    company: Optional[str] = None
    date: Optional[str] = None
    duration: Optional[str] = None
    interview_type: Optional[str] = None
    interviewer_name: Optional[str] = None
    summary: Optional[str] = None
    sentiment: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class QuoteExcerpt(BaseModel):
    quote_excerpt: str
    concept_id: UUID
    concept_title: str

class InterviewDetailOut(InterviewOut):
    linked_concepts: List[dict] = []
    quotes: List[QuoteExcerpt] = []

    class Config:
        from_attributes = True
