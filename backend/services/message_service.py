from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime
from uuid import uuid4

from ..repositories.message_repo import MessageRepository
from ..repositories.conversation_repo import ConversationRepository
from ..models.message import Message, MessageReceipt
from ..models.conversation import ConversationMember
from ..schemas.message import MessageCreate, MessageResponse, PaginatedMessages
from ..schemas.user import UserPublicResponse


class MessageService:
    def __init__(self, db: Session):
        self.msg_repo = MessageRepository(db)
        self.conv_repo = ConversationRepository(db)
        self.db = db

    def _build_response(self, msg: Message) -> MessageResponse:
        from ..schemas.message import MessageReceiptResponse, ReplyToMessage

        sender = UserPublicResponse.model_validate(msg.sender) if msg.sender else None
        receipts = [
            MessageReceiptResponse(
                user_id=r.user_id,
                delivered_at=r.delivered_at,
                read_at=r.read_at,
            )
            for r in (msg.receipts or [])
        ]
        reply_to = None
        if msg.reply_to:
            reply_to = ReplyToMessage(
                id=msg.reply_to.id,
                content=msg.reply_to.content,
                sender_id=msg.reply_to.sender_id,
                sender=UserPublicResponse.model_validate(msg.reply_to.sender)
                if msg.reply_to.sender
                else None,
            )
        return MessageResponse(
            id=msg.id,
            conversation_id=msg.conversation_id,
            sender_id=msg.sender_id,
            sender=sender,
            content=msg.content,
            type=msg.type,
            reply_to_id=msg.reply_to_id,
            reply_to=reply_to,
            status=msg.status,
            is_deleted=msg.is_deleted,
            is_edited=msg.is_edited,
            created_at=msg.created_at,
            edited_at=msg.edited_at,
            receipts=receipts,
        )

    def get_messages(
        self, conversation_id: str, page: int = 1, per_page: int = 50
    ) -> PaginatedMessages:
        messages, total = self.msg_repo.get_conversation_messages(conversation_id, page, per_page)
        return PaginatedMessages(
            messages=[self._build_response(m) for m in messages],
            total=total,
            page=page,
            per_page=per_page,
            has_more=total > page * per_page,
        )

    def send_message(
        self, conversation_id: str, sender_id: str, data: MessageCreate
    ) -> MessageResponse:
        member = self.conv_repo.get_member(conversation_id, sender_id)
        if not member:
            raise PermissionError("User is not a member of this conversation")

        msg = Message(
            id=str(uuid4()),
            conversation_id=conversation_id,
            sender_id=sender_id,
            content=data.content,
            type=data.type,
            reply_to_id=data.reply_to_id,
            status="sent",
        )
        self.db.add(msg)

        # Create delivery receipts for other members
        other_members = (
            self.db.query(ConversationMember)
            .filter(
                ConversationMember.conversation_id == conversation_id,
                ConversationMember.user_id != sender_id,
            )
            .all()
        )
        for m in other_members:
            self.db.add(
                MessageReceipt(
                    id=str(uuid4()),
                    message_id=msg.id,
                    user_id=m.user_id,
                )
            )

        # Touch conversation updated_at
        conv = self.conv_repo.get(conversation_id)
        if conv:
            conv.updated_at = datetime.utcnow()

        self.conv_repo.increment_unread(conversation_id, sender_id)
        self.db.commit()

        msg = self.msg_repo.get_message_with_details(msg.id)
        return self._build_response(msg)

    def edit_message(
        self, message_id: str, user_id: str, content: str
    ) -> Optional[MessageResponse]:
        msg = self.msg_repo.get(message_id)
        if not msg or msg.sender_id != user_id or msg.is_deleted:
            return None
        msg.content = content
        msg.is_edited = True
        msg.edited_at = datetime.utcnow()
        self.db.commit()
        msg = self.msg_repo.get_message_with_details(message_id)
        return self._build_response(msg)

    def delete_message(self, message_id: str, user_id: str) -> bool:
        msg = self.msg_repo.get(message_id)
        if not msg or msg.sender_id != user_id:
            return False
        msg.is_deleted = True
        msg.deleted_at = datetime.utcnow()
        msg.content = "This message was deleted"
        self.db.commit()
        return True

    def mark_messages_read(self, conversation_id: str, user_id: str) -> None:
        unread_msgs = (
            self.db.query(Message)
            .filter(
                Message.conversation_id == conversation_id,
                Message.sender_id != user_id,
                Message.is_deleted == False,
            )
            .all()
        )
        msg_ids = [m.id for m in unread_msgs]
        if msg_ids:
            self.msg_repo.mark_read(msg_ids, user_id)
        self.conv_repo.reset_unread(conversation_id, user_id)
