from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from uuid import uuid4

from ..database.base import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), index=True)
    type = Column(String(50), nullable=False)
    data = Column(String(2000), nullable=True)  # JSON string
    is_read = Column(Boolean, default=False)
    read_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="notifications")


class TypingStatus(Base):
    __tablename__ = "typing_status"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    conversation_id = Column(
        String(36), ForeignKey("conversations.id", ondelete="CASCADE"), index=True
    )
    user_id = Column(String(36), ForeignKey("users.id"), index=True)
    is_typing = Column(Boolean, default=False)
    updated_at = Column(DateTime, default=datetime.utcnow)
