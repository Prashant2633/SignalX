from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from uuid import uuid4

from ..database.base import Base


class GroupSettings(Base):
    __tablename__ = "group_settings"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    conversation_id = Column(
        String(36), ForeignKey("conversations.id", ondelete="CASCADE"), unique=True
    )
    name = Column(String(100), nullable=False)
    description = Column(String(500), nullable=True)
    avatar = Column(Text, nullable=True)
    admin_id = Column(String(36), ForeignKey("users.id"))
    only_admins_can_send = Column(Boolean, default=False)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    conversation = relationship("Conversation", back_populates="group_settings")
    admin = relationship("User")
