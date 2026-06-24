from sqlalchemy.orm import Session
from typing import Optional
from uuid import uuid4
from datetime import datetime

from ..repositories.group_repo import GroupRepository
from ..repositories.conversation_repo import ConversationRepository
from ..repositories.user_repo import UserRepository
from ..models.conversation import Conversation, ConversationMember
from ..models.group import GroupSettings
from ..schemas.group import GroupCreate, GroupUpdate


class GroupService:
    def __init__(self, db: Session):
        self.group_repo = GroupRepository(db)
        self.conv_repo = ConversationRepository(db)
        self.user_repo = UserRepository(db)
        self.db = db

    def create_group(self, creator_id: str, data: GroupCreate) -> Conversation:
        conv = Conversation(id=str(uuid4()), type="group")
        self.db.add(conv)
        self.db.flush()

        # Creator is admin
        self.db.add(
            ConversationMember(
                id=str(uuid4()),
                conversation_id=conv.id,
                user_id=creator_id,
                role="admin",
            )
        )
        # Other members
        for uid in data.member_ids:
            if uid != creator_id:
                self.db.add(
                    ConversationMember(
                        id=str(uuid4()),
                        conversation_id=conv.id,
                        user_id=uid,
                        role="member",
                    )
                )
        # Group settings
        self.db.add(
            GroupSettings(
                id=str(uuid4()),
                conversation_id=conv.id,
                name=data.name,
                description=data.description,
                avatar=data.avatar,
                admin_id=creator_id,
            )
        )
        self.db.commit()
        return self.conv_repo.get_conversation_with_details(conv.id)

    def update_group(
        self, conversation_id: str, user_id: str, data: GroupUpdate
    ) -> Optional[GroupSettings]:
        if not self.group_repo.is_admin(conversation_id, user_id):
            raise PermissionError("Only admins can update group settings")
        group = self.group_repo.get_by_conversation(conversation_id)
        if not group:
            return None
        if data.name is not None:
            group.name = data.name
        if data.description is not None:
            group.description = data.description
        if data.avatar is not None:
            group.avatar = data.avatar
        group.updated_at = datetime.utcnow()
        self.db.commit()
        return group

    def add_member(self, conversation_id: str, admin_id: str, user_id: str) -> bool:
        if not self.group_repo.is_admin(conversation_id, admin_id):
            raise PermissionError("Only admins can add members")
        existing = self.conv_repo.get_member(conversation_id, user_id)
        if existing:
            return False
        self.db.add(
            ConversationMember(
                id=str(uuid4()),
                conversation_id=conversation_id,
                user_id=user_id,
                role="member",
            )
        )
        self.db.commit()
        return True

    def remove_member(self, conversation_id: str, admin_id: str, user_id: str) -> bool:
        if admin_id != user_id and not self.group_repo.is_admin(conversation_id, admin_id):
            raise PermissionError("Only admins can remove members")
        member = self.conv_repo.get_member(conversation_id, user_id)
        if not member:
            return False
        self.db.delete(member)
        self.db.commit()
        return True
