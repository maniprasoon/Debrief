from datetime import date
from sqlalchemy import Column, Integer, Date, ForeignKey, PrimaryKeyConstraint
from sqlalchemy.dialects.postgresql import UUID
from app.db.session import Base

class UsageLog(Base):
    __tablename__ = "usage_logs"

    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), primary_key=True, nullable=False)
    day = Column(Date, primary_key=True, default=date.today, nullable=False)
    count = Column(Integer, default=0, nullable=False)

    __table_args__ = (
        PrimaryKeyConstraint('user_id', 'day'),
    )
