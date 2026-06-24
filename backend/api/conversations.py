from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from ..database.base import get_db
from ..api.deps import get_current_user
from ..models.user import User
from ..services.conversation_service import ConversationService
from ..services.message_service import MessageService
from ..schemas.conversation import ConversationCreate, ConversationResponse
from ..schemas.message import MessageCreate, PaginatedMessages

router = APIRouter()


@router.get("", response_model=List[ConversationResponse])
async def get_conversations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return ConversationService(db).get_user_conversations(current_user.id)


@router.post("", response_model=ConversationResponse)
async def create_conversation(
    data: ConversationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return ConversationService(db).create_direct_conversation(current_user.id, data.user_id)


@router.get("/{conversation_id}", response_model=ConversationResponse)
async def get_conversation(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    conv = ConversationService(db).get_conversation(conversation_id, current_user.id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv


@router.get("/{conversation_id}/messages", response_model=PaginatedMessages)
async def get_messages(
    conversation_id: str,
    page: int = 1,
    per_page: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not ConversationService(db).get_conversation(conversation_id, current_user.id):
        raise HTTPException(status_code=403, detail="Access denied")
    return MessageService(db).get_messages(conversation_id, page, per_page)


@router.post("/{conversation_id}/messages")
async def send_message(
    conversation_id: str,
    data: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return MessageService(db).send_message(conversation_id, current_user.id, data)
    except PermissionError as e:
        raise HTTPException(status_code=403, detail=str(e))


@router.post("/{conversation_id}/read")
async def mark_read(
    conversation_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    MessageService(db).mark_messages_read(conversation_id, current_user.id)
    return {"status": "ok"}
