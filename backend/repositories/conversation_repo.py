from sqlalchemy.orm import Session, joinedload
from sqlalchemy import desc
from typing import Optional, List

from .base import BaseRepository
from ..models.conversation import Conversation, ConversationMember
from ..models.message import Message


class ConversationRepository(BaseRepository[Conversation]):
    def __init__(self, db: Session):
        super().__init__(Conversation, db)

    def get_user_conversations(self, user_id: str) -> List[Conversation]:
        member_conv_ids = (
            self.db.query(ConversationMember.conversation_id)
            .filter(ConversationMember.user_id == user_id)
            .subquery()
        )
        return (
            self.db.query(Conversation)
            .filter(Conversation.id.in_(member_conv_ids))
            .options(
                joinedload(Conversation.members).joinedload(ConversationMember.user),
                joinedload(Conversation.group_settings),
            )
            .order_by(desc(Conversation.updated_at))
            .all()
        )

    def get_direct_conversation(self, user1_id: str, user2_id: str) -> Optional[Conversation]:
        user1_convs = (
            self.db.query(ConversationMember.conversation_id)
            .join(Conversation, Conversation.id == ConversationMember.conversation_id)
            .filter(ConversationMember.user_id == user1_id, Conversation.type == "direct")
        )
        user2_convs = (
            self.db.query(ConversationMember.conversation_id)
            .join(Conversation, Conversation.id == ConversationMember.conversation_id)
            .filter(ConversationMember.user_id == user2_id, Conversation.type == "direct")
        )
        shared = user1_convs.intersect(user2_convs).all()
        if shared:
            return self.get(shared[0][0])
        return None

    def get_member(self, conversation_id: str, user_id: str) -> Optional[ConversationMember]:
        return (
            self.db.query(ConversationMember)
            .filter(
                ConversationMember.conversation_id == conversation_id,
                ConversationMember.user_id == user_id,
            )
            .first()
        )

    def get_last_message(self, conversation_id: str) -> Optional[Message]:
        return (
            self.db.query(Message)
            .filter(
                Message.conversation_id == conversation_id,
                Message.is_deleted == False,
            )
            .options(joinedload(Message.sender))
            .order_by(desc(Message.created_at))
            .first()
        )

    def get_conversation_with_details(self, conversation_id: str) -> Optional[Conversation]:
        return (
            self.db.query(Conversation)
            .filter(Conversation.id == conversation_id)
            .options(
                joinedload(Conversation.members).joinedload(ConversationMember.user),
                joinedload(Conversation.group_settings),
            )
            .first()
        )

    def increment_unread(self, conversation_id: str, exclude_user_id: str) -> None:
        (
            self.db.query(ConversationMember)
            .filter(
                ConversationMember.conversation_id == conversation_id,
                ConversationMember.user_id != exclude_user_id,
            )
            .update({"unread_count": ConversationMember.unread_count + 1})
        )
        self.db.commit()

    def reset_unread(self, conversation_id: str, user_id: str) -> None:
        (
            self.db.query(ConversationMember)
            .filter(
                ConversationMember.conversation_id == conversation_id,
                ConversationMember.user_id == user_id,
            )
            .update({"unread_count": 0})
        )
        self.db.commit()
