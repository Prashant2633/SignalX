from pydantic import BaseModel, field_validator
from typing import Optional


class RegisterRequest(BaseModel):
    phone: str

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        cleaned = "".join(filter(str.isdigit, v.replace("+", "").replace("-", "").replace(" ", "")))
        if len(cleaned) < 7 or len(cleaned) > 15:
            raise ValueError("Invalid phone number format")
        return v


class RegisterResponse(BaseModel):
    message: str
    phone: str


class VerifyOTPRequest(BaseModel):
    phone: str
    otp: str


class SetupProfileRequest(BaseModel):
    display_name: str
    username: str
    bio: Optional[str] = None
    avatar: Optional[str] = None


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    is_profile_complete: bool
    user: dict


class RefreshTokenRequest(BaseModel):
    refresh_token: str
