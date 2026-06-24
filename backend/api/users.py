from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List

from ..database.base import get_db
from ..api.deps import get_current_user
from ..models.user import User
from ..services.user_service import UserService
from ..schemas.user import UserPublicResponse, UserUpdateRequest, UserResponse

router = APIRouter()


@router.get("/search", response_model=List[UserPublicResponse])
async def search_users(
    q: str = Query(..., min_length=1, description="Search by username, name or phone"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return UserService(db).search_users(q, current_user.id)


@router.get("/me", response_model=UserResponse)
async def get_my_profile(current_user: User = Depends(get_current_user)):
    return current_user


@router.put("/me", response_model=UserResponse)
async def update_profile(
    data: UserUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    try:
        return UserService(db).update_user(current_user.id, data)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{user_id}", response_model=UserPublicResponse)
async def get_user(
    user_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    user = UserService(db).get_user(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
