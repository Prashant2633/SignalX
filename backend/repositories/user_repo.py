from sqlalchemy.orm import Session
from typing import Optional, List

from .base import BaseRepository
from ..models.user import User


class UserRepository(BaseRepository[User]):
    def __init__(self, db: Session):
        super().__init__(User, db)

    def get_by_phone(self, phone: str) -> Optional[User]:
        return self.db.query(User).filter(User.phone == phone).first()

    def get_by_username(self, username: str) -> Optional[User]:
        return self.db.query(User).filter(User.username == username).first()

    def search_users(self, query: str, current_user_id: str, limit: int = 20) -> List[User]:
        return (
            self.db.query(User)
            .filter(
                User.id != current_user_id,
                User.is_profile_complete == True,
                (
                    User.username.ilike(f"%{query}%")
                    | User.display_name.ilike(f"%{query}%")
                    | User.phone.ilike(f"%{query}%")
                ),
            )
            .limit(limit)
            .all()
        )

    def set_online(self, user_id: str, is_online: bool) -> None:
        from datetime import datetime

        user = self.get(user_id)
        if user:
            user.is_online = is_online
            if not is_online:
                user.last_seen = datetime.utcnow()
            self.db.commit()

    def get_multiple(self, user_ids: List[str]) -> List[User]:
        return self.db.query(User).filter(User.id.in_(user_ids)).all()
