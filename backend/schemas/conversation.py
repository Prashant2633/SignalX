from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

from .user import UserPublicResponse
from .message import MessageResponse


class GroupSettingsResponse(BaseModel):
    name: str
    description: Optional[str] = None
    avatar: Optional[str] = None
    admin_id: str

    class Config:
        from_attributes = True


class ConversationMemberResponse(BaseModel):
    user_id: str
    user: Optional[UserPublicResponse] = None
    role: str = "member"
    joined_at: datetime
    is_muted: bool = False
    is_archived: bool = False
    is_pinned: bool = False
    unread_count: int = 0

    class Config:
        from_attributes = True


class ConversationResponse(BaseModel):
    id: str
    type: str
    created_at: datetime
    updated_at: datetime
    members: List[ConversationMemberResponse] = []
    group_settings: Optional[GroupSettingsResponse] = None
    last_message: Optional[MessageResponse] = None
    unread_count: int = 0
    other_user: Optional[UserPublicResponse] = None

    class Config:
        from_attributes = True


class ConversationCreate(BaseModel):
    user_id: str
