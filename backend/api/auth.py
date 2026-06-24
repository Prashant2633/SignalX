from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database.base import get_db
from ..services.auth_service import AuthService
from ..schemas.auth import (
    RegisterRequest,
    RegisterResponse,
    VerifyOTPRequest,
    SetupProfileRequest,
    RefreshTokenRequest,
)
from ..api.deps import get_current_user
from ..models.user import User

router = APIRouter()


@router.post("/register", response_model=RegisterResponse)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """Step 1: Enter phone number to receive OTP."""
    service = AuthService(db)
    return await service.register(request.phone)


@router.post("/verify-otp")
async def verify_otp(request: VerifyOTPRequest, db: Session = Depends(get_db)):
    """Step 2: Verify OTP (use 123456 for demo) and receive JWT tokens."""
    service = AuthService(db)
    result = await service.verify_otp(request.phone, request.otp)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP or phone number",
        )
    return result


@router.post("/setup-profile")
async def setup_profile(
    request: SetupProfileRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Step 3: Complete profile setup after OTP verification."""
    service = AuthService(db)
    try:
        result = await service.setup_profile(current_user.id, request)
        if not result:
            raise HTTPException(status_code=404, detail="User not found")
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/refresh")
async def refresh_token(request: RefreshTokenRequest, db: Session = Depends(get_db)):
    """Refresh access token using refresh token."""
    service = AuthService(db)
    result = await service.refresh_tokens(request.refresh_token)
    if not result:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token"
        )
    return result


@router.get("/me")
async def get_me(current_user: User = Depends(get_current_user)):
    """Get current authenticated user."""
    return {
        "id": current_user.id,
        "phone": current_user.phone,
        "username": current_user.username,
        "display_name": current_user.display_name,
        "avatar": current_user.avatar,
        "bio": current_user.bio,
        "is_online": current_user.is_online,
        "last_seen": current_user.last_seen,
        "is_profile_complete": current_user.is_profile_complete,
        "created_at": current_user.created_at,
    }
