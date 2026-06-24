from sqlalchemy.orm import Session
from typing import Optional

from .base import BaseRepository
from ..models.group import GroupSettings
from ..models.conversation import ConversationMember


class GroupRepository(BaseRepository[GroupSettings]):
    def __init__(self, db: Session):
        super().__init__(GroupSettings, db)

    def get_by_conversation(self, conversation_id: str) -> Optional[GroupSettings]:
        return (
            self.db.query(GroupSettings)
            .filter(GroupSettings.conversation_id == conversation_id)
            .first()
        )

    def is_admin(self, conversation_id: str, user_id: str) -> bool:
        member = (
            self.db.query(ConversationMember)
            .filter(
                ConversationMember.conversation_id == conversation_id,
                ConversationMember.user_id == user_id,
                ConversationMember.role == "admin",
            )
            .first()
        )
        return member is not None
