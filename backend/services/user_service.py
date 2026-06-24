from sqlalchemy.orm import Session
from typing import Optional, List

from ..repositories.user_repo import UserRepository
from ..models.user import User
from ..schemas.user import UserPublicResponse, UserUpdateRequest
from datetime import datetime


class UserService:
    def __init__(self, db: Session):
        self.user_repo = UserRepository(db)

    def get_user(self, user_id: str) -> Optional[User]:
        return self.user_repo.get(user_id)

    def search_users(self, query: str, current_user_id: str) -> List[UserPublicResponse]:
        users = self.user_repo.search_users(query, current_user_id)
        return [UserPublicResponse.model_validate(u) for u in users]

    def update_user(self, user_id: str, data: UserUpdateRequest) -> Optional[User]:
        user = self.user_repo.get(user_id)
        if not user:
            return None
        if data.display_name is not None:
            user.display_name = data.display_name
        if data.username is not None:
            existing = self.user_repo.get_by_username(data.username)
            if existing and existing.id != user_id:
                raise ValueError("Username already taken")
            user.username = data.username
        if data.bio is not None:
            user.bio = data.bio
        if data.avatar is not None:
            user.avatar = data.avatar
        user.updated_at = datetime.utcnow()
        self.user_repo.save()
        return user
