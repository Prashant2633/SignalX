from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database.base import get_db
from ..api.deps import get_current_user
from ..models.user import User
from ..services.group_service import GroupService
from ..services.conversation_service import ConversationService
from ..schemas.group import GroupCreate, GroupUpdate, AddMemberRequest
from ..schemas.conversation import ConversationResponse

router = APIRouter()


@router.post("", response_model=ConversationResponse)
async def create_group(
    data: GroupCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = GroupService(db).create_group(current_user.id, data)
    return ConversationService(db).get_conversation(conv.id, current_user.id)


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_group(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = ConversationService(db).get_conversation(conversation_id, current_user.id)
    if not conv:
        raise HTTPException(status_code=404, detail="Group not found")
    return conv


@router.put("/{conversation_id}")
async def update_group(
    conversation_id: str,
    data: GroupUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        result = GroupService(db).update_group(conversation_id, current_user.id, data)
        if not result:
            raise HTTPException(status_code=404, detail="Group not found")
        return {"status": "updated"}
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@router.post("/{conversation_id}/members")
async def add_member(
    conversation_id: str,
    data: AddMemberRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        GroupService(db).add_member(conversation_id, current_user.id, data.user_id)
        return {"status": "member added"}
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@router.delete("/{conversation_id}/members/{user_id}")
async def remove_member(
    conversation_id: str,
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        GroupService(db).remove_member(conversation_id, current_user.id, user_id)
        return {"status": "member removed"}
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))
