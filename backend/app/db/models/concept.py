import uuid
from datetime import datetime
from sqlalchemy import Column, String, DateTime, ForeignKey, Text, ARRAY, Float
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import relationship
from app.db.session import Base

class Concept(Base):
    __tablename__ = "concepts"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type = Column(String, nullable=False)  # e.g., "pain_point", "feature_request", "sentiment"
    title = Column(String, nullable=False)
    frontmatter = Column(JSONB, nullable=False)  # stores key-value pairs/metadata
    body_markdown = Column(Text, nullable=False)
    embedding = Column(ARRAY(Float), nullable=True)  # sentence-transformers embedding
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    user = relationship("User", back_populates="concepts")
    concept_links = relationship("ConceptLink", back_populates="concept", cascade="all, delete-orphan")
