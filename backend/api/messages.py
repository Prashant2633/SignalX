from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database.base import get_db
from ..api.deps import get_current_user
from ..models.user import User
from ..services.message_service import MessageService
from ..schemas.message import MessageUpdate, MessageResponse

router = APIRouter()


@router.put("/{message_id}", response_model=MessageResponse)
async def edit_message(
    message_id: str,
    data: MessageUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    msg = MessageService(db).edit_message(message_id, current_user.id, data.content)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found or unauthorized")
    return msg


@router.delete("/{message_id}")
async def delete_message(
    message_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not MessageService(db).delete_message(message_id, current_user.id):
        raise HTTPException(status_code=404, detail="Message not found or unauthorized")
    return {"status": "deleted"}
