from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from typing import Optional
from uuid import uuid4

from ..repositories.user_repo import UserRepository
from ..models.user import User
from ..schemas.auth import SetupProfileRequest
from ..auth.jwt import create_access_token, create_refresh_token, decode_refresh_token
from ..config import settings


class AuthService:
    def __init__(self, db: Session):
        self.user_repo = UserRepository(db)
        self.db = db

    async def register(self, phone: str) -> dict:
        """Register or find existing user by phone and issue OTP."""
        user = self.user_repo.get_by_phone(phone)
        if not user:
            user = User(
                id=str(uuid4()),
                phone=phone,
                otp_code=settings.FIXED_OTP,
                otp_expires_at=datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRE_MINUTES),
            )
            self.db.add(user)
        else:
            user.otp_code = settings.FIXED_OTP
            user.otp_expires_at = datetime.utcnow() + timedelta(minutes=settings.OTP_EXPIRE_MINUTES)
        self.db.commit()
        # In production: send real SMS here
        return {"message": "OTP sent successfully. Use 123456 for this demo.", "phone": phone}

    async def verify_otp(self, phone: str, otp: str) -> Optional[dict]:
        """Verify OTP and issue JWT tokens."""
        user = self.user_repo.get_by_phone(phone)
        if not user:
            return None
        if user.otp_code != otp:
            return None
        if user.otp_expires_at and datetime.utcnow() > user.otp_expires_at:
            return None

        # Clear OTP, mark online
        user.otp_code = None
        user.otp_expires_at = None
        user.is_online = True
        user.last_seen = datetime.utcnow()
        self.db.commit()

        token_data = {"sub": user.id, "phone": user.phone}
        return {
            "access_token": create_access_token(token_data),
            "refresh_token": create_refresh_token(token_data),
            "token_type": "bearer",
            "is_profile_complete": user.is_profile_complete,
            "user": {
                "id": user.id,
                "phone": user.phone,
                "username": user.username,
                "display_name": user.display_name,
                "avatar": user.avatar,
                "bio": user.bio,
                "is_profile_complete": user.is_profile_complete,
                "is_online": user.is_online,
                "last_seen": user.last_seen.isoformat() if user.last_seen else None,
            },
        }

    async def setup_profile(self, user_id: str, data: SetupProfileRequest) -> Optional[dict]:
        """Complete user profile after OTP verification."""
        user = self.user_repo.get(user_id)
        if not user:
            return None

        if data.username:
            existing = self.user_repo.get_by_username(data.username)
            if existing and existing.id != user_id:
                raise ValueError("Username already taken")

        user.display_name = data.display_name
        user.username = data.username
        user.bio = data.bio
        user.avatar = data.avatar
        user.is_profile_complete = True
        user.updated_at = datetime.utcnow()
        self.db.commit()

        return {
            "id": user.id,
            "phone": user.phone,
            "username": user.username,
            "display_name": user.display_name,
            "avatar": user.avatar,
            "bio": user.bio,
            "is_profile_complete": user.is_profile_complete,
            "is_online": user.is_online,
            "last_seen": user.last_seen.isoformat() if user.last_seen else None,
        }

    async def refresh_tokens(self, refresh_token: str) -> Optional[dict]:
        """Issue new token pair from valid refresh token."""
        user_id = decode_refresh_token(refresh_token)
        if not user_id:
            return None
        user = self.user_repo.get(user_id)
        if not user:
            return None

        token_data = {"sub": user.id, "phone": user.phone}
        return {
            "access_token": create_access_token(token_data),
            "refresh_token": create_refresh_token(token_data),
            "token_type": "bearer",
        }
