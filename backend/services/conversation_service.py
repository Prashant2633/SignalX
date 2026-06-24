from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from uuid import uuid4

from ..repositories.conversation_repo import ConversationRepository
from ..repositories.user_repo import UserRepository
from ..repositories.message_repo import MessageRepository
from ..models.conversation import Conversation, ConversationMember
from ..schemas.conversation import (
    ConversationResponse,
    ConversationMemberResponse,
    GroupSettingsResponse,
)
from ..schemas.user import UserPublicResponse
from ..schemas.message import MessageResponse


class ConversationService:
    def __init__(self, db: Session):
        self.conv_repo = ConversationRepository(db)
        self.user_repo = UserRepository(db)
        self.msg_repo = MessageRepository(db)
        self.db = db

    def _build_response(self, conv: Conversation, current_user_id: str) -> ConversationResponse:
        last_msg = self.conv_repo.get_last_message(conv.id)
        last_message_resp = None
        if last_msg:
            last_message_resp = MessageResponse(
                id=last_msg.id,
                conversation_id=last_msg.conversation_id,
                sender_id=last_msg.sender_id,
                sender=UserPublicResponse.model_validate(last_msg.sender) if last_msg.sender else None,
                content=last_msg.content,
                type=last_msg.type,
                status=last_msg.status,
                is_deleted=last_msg.is_deleted,
                is_edited=last_msg.is_edited,
                created_at=last_msg.created_at,
                reply_to_id=last_msg.reply_to_id,
            )

        members = []
        other_user = None
        current_member = None

        for m in conv.members:
            member_resp = ConversationMemberResponse(
                user_id=m.user_id,
                user=UserPublicResponse.model_validate(m.user) if m.user else None,
                role=m.role,
                joined_at=m.joined_at,
                is_muted=m.is_muted,
                is_archived=m.is_archived,
                is_pinned=m.is_pinned,
                unread_count=m.unread_count,
            )
            members.append(member_resp)

            if conv.type == "direct" and m.user_id != current_user_id and m.user:
                other_user = UserPublicResponse.model_validate(m.user)
            if m.user_id == current_user_id:
                current_member = m

        unread = current_member.unread_count if current_member else 0

        group_settings_resp = None
        if conv.group_settings:
            group_settings_resp = GroupSettingsResponse.model_validate(conv.group_settings)

        return ConversationResponse(
            id=conv.id,
            type=conv.type,
            created_at=conv.created_at,
            updated_at=conv.updated_at,
            members=members,
            group_settings=group_settings_resp,
            last_message=last_message_resp,
            unread_count=unread,
            other_user=other_user,
        )

    def get_user_conversations(self, user_id: str) -> List[ConversationResponse]:
        conversations = self.conv_repo.get_user_conversations(user_id)
        return [self._build_response(c, user_id) for c in conversations]

    def get_conversation(self, conversation_id: str, user_id: str) -> Optional[ConversationResponse]:
        conv = self.conv_repo.get_conversation_with_details(conversation_id)
        if not conv:
            return None
        member = self.conv_repo.get_member(conversation_id, user_id)
        if not member:
            return None
        return self._build_response(conv, user_id)

    def create_direct_conversation(
        self, current_user_id: str, other_user_id: str
    ) -> ConversationResponse:
        existing = self.conv_repo.get_direct_conversation(current_user_id, other_user_id)
        if existing:
            conv = self.conv_repo.get_conversation_with_details(existing.id)
            return self._build_response(conv, current_user_id)

        conv = Conversation(id=str(uuid4()), type="direct")
        self.db.add(conv)
        self.db.flush()

        for uid in [current_user_id, other_user_id]:
            self.db.add(
                ConversationMember(
                    id=str(uuid4()),
                    conversation_id=conv.id,
                    user_id=uid,
                    role="member",
                )
            )

        self.db.commit()
        conv = self.conv_repo.get_conversation_with_details(conv.id)
        return self._build_response(conv, current_user_id)

    def mark_as_read(self, conversation_id: str, user_id: str) -> None:
        self.conv_repo.reset_unread(conversation_id, user_id)
