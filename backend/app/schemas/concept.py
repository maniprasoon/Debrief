from pydantic import BaseModel
from uuid import UUID
from datetime import datetime
from typing import List, Dict, Any, Optional

class ConceptOut(BaseModel):
    id: UUID
    title: str
    type: str
    linked_count: int

    class Config:
        from_attributes = True

class LinkedInterview(BaseModel):
    id: UUID
    title: str
    created_at: datetime

class ConceptDetailOut(BaseModel):
    id: UUID
    title: str
    type: str
    frontmatter: Dict[str, Any]
    body_markdown: str
    mention_count: int
    linked_interviews: List[LinkedInterview]
    supporting_quotes: List[str]

    class Config:
        from_attributes = True
