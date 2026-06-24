from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from .user import UserPublicResponse


class ReplyToMessage(BaseModel):
    id: str
    content: str
    sender_id: str
    sender: Optional[UserPublicResponse] = None

    class Config:
        from_attributes = True


class MessageReceiptResponse(BaseModel):
    user_id: str
    delivered_at: Optional[datetime] = None
    read_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class MessageResponse(BaseModel):
    id: str
    conversation_id: str
    sender_id: str
    sender: Optional[UserPublicResponse] = None
    content: str
    type: str = "text"
    reply_to_id: Optional[str] = None
    reply_to: Optional[ReplyToMessage] = None
    status: str = "sent"
    is_deleted: bool = False
    is_edited: bool = False
    created_at: datetime
    edited_at: Optional[datetime] = None
    receipts: List[MessageReceiptResponse] = []

    class Config:
        from_attributes = True


class MessageCreate(BaseModel):
    content: str
    type: str = "text"
    reply_to_id: Optional[str] = None


class MessageUpdate(BaseModel):
    content: str


class PaginatedMessages(BaseModel):
    messages: List[MessageResponse]
    total: int
    page: int
    per_page: int
    has_more: bool
