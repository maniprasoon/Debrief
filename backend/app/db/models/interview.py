import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.db.session import Base

class Interview(Base):
    __tablename__ = "interviews"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String, nullable=False)
    raw_transcript = Column(Text, nullable=False)
    status = Column(String, default="processing", nullable=False)  # "processing", "completed", "error"
    interviewee = Column(String, nullable=True)
    company = Column(String, nullable=True)
    date = Column(String, nullable=True)
    duration = Column(String, nullable=True)
    interview_type = Column(String, nullable=True)
    interviewer_name = Column(String, nullable=True)
    summary = Column(Text, nullable=True)
    sentiment = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="interviews")
    concept_links = relationship("ConceptLink", back_populates="interview", cascade="all, delete-orphan")
