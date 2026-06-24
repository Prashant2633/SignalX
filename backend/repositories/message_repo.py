from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
from typing import Optional, List, Tuple

from .base import BaseRepository
from ..models.message import Message, MessageReceipt


class MessageRepository(BaseRepository[Message]):
    def __init__(self, db: Session):
        super().__init__(Message, db)

    def get_conversation_messages(
        self, conversation_id: str, page: int = 1, per_page: int = 50
    ) -> Tuple[List[Message], int]:
        query = (
            self.db.query(Message)
            .filter(
                Message.conversation_id == conversation_id,
                Message.is_deleted == False,
            )
            .options(
                joinedload(Message.sender),
                joinedload(Message.receipts),
                joinedload(Message.reply_to).joinedload(Message.sender),
            )
            .order_by(Message.created_at)
        )
        total = query.count()
        # Paginate from the end (most recent)
        offset = max(0, total - page * per_page)
        limit_val = min(per_page, total - offset)
        messages = query.offset(offset).limit(limit_val).all()
        return messages, total

    def get_message_with_details(self, message_id: str) -> Optional[Message]:
        return (
            self.db.query(Message)
            .filter(Message.id == message_id)
            .options(
                joinedload(Message.sender),
                joinedload(Message.receipts),
                joinedload(Message.reply_to).joinedload(Message.sender),
            )
            .first()
        )

    def mark_delivered(self, message_ids: List[str], user_id: str) -> None:
        from datetime import datetime

        for msg_id in message_ids:
            receipt = (
                self.db.query(MessageReceipt)
                .filter(
                    MessageReceipt.message_id == msg_id,
                    MessageReceipt.user_id == user_id,
                )
                .first()
            )
            if receipt and not receipt.delivered_at:
                receipt.delivered_at = datetime.utcnow()
        self.db.commit()

    def mark_read(self, message_ids: List[str], user_id: str) -> None:
        from datetime import datetime
        from uuid import uuid4

        for msg_id in message_ids:
            receipt = (
                self.db.query(MessageReceipt)
                .filter(
                    MessageReceipt.message_id == msg_id,
                    MessageReceipt.user_id == user_id,
                )
                .first()
            )
            if receipt:
                receipt.delivered_at = receipt.delivered_at or datetime.utcnow()
                receipt.read_at = datetime.utcnow()
            else:
                new_receipt = MessageReceipt(
                    id=str(uuid4()),
                    message_id=msg_id,
                    user_id=user_id,
                    delivered_at=datetime.utcnow(),
                    read_at=datetime.utcnow(),
                )
                self.db.add(new_receipt)
        self.db.commit()

    def search_in_conversation(self, conversation_id: str, query: str) -> List[Message]:
        return (
            self.db.query(Message)
            .filter(
                Message.conversation_id == conversation_id,
                Message.content.ilike(f"%{query}%"),
                Message.is_deleted == False,
            )
            .options(joinedload(Message.sender))
            .order_by(desc(Message.created_at))
            .limit(50)
            .all()
        )
