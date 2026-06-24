from pydantic import BaseModel
from typing import Optional, List


class GroupCreate(BaseModel):
    name: str
    description: Optional[str] = None
    avatar: Optional[str] = None
    member_ids: List[str] = []


class GroupUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    avatar: Optional[str] = None


class AddMemberRequest(BaseModel):
    user_id: str
