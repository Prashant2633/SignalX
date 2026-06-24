from sqlalchemy import Column, String, Boolean, DateTime, Text, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime
from uuid import uuid4

from ..database.base import Base


class Message(Base):
    __tablename__ = "messages"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    conversation_id = Column(
        String(36), ForeignKey("conversations.id", ondelete="CASCADE"), index=True
    )
    sender_id = Column(String(36), ForeignKey("users.id"), index=True)
    content = Column(Text, nullable=False)
    type = Column(String(20), default="text")  # text, image, file, voice, system
    reply_to_id = Column(
        String(36), ForeignKey("messages.id"), nullable=True
    )

    # Status
    status = Column(String(20), default="sent")  # sending, sent, delivered, read

    # Flags
    is_deleted = Column(Boolean, default=False)
    is_edited = Column(Boolean, default=False)

    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    edited_at = Column(DateTime, nullable=True)
    deleted_at = Column(DateTime, nullable=True)

    # Relationships
    conversation = relationship("Conversation", back_populates="messages")
    sender = relationship(
        "User", foreign_keys=[sender_id], back_populates="sent_messages"
    )
    reply_to = relationship(
        "Message", foreign_keys=[reply_to_id], remote_side="Message.id"
    )
    receipts = relationship(
        "MessageReceipt", back_populates="message", cascade="all, delete-orphan"
    )


class MessageReceipt(Base):
    __tablename__ = "message_receipts"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid4()))
    message_id = Column(
        String(36), ForeignKey("messages.id", ondelete="CASCADE"), index=True
    )
    user_id = Column(String(36), ForeignKey("users.id"), index=True)
    delivered_at = Column(DateTime, nullable=True)
    read_at = Column(DateTime, nullable=True)

    # Relationships
    message = relationship("Message", back_populates="receipts")
    user = relationship("User")
