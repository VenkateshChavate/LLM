"""Authentication API Endpoints"""

from fastapi import APIRouter, HTTPException, status, Depends
from models.schemas import UserCreate, UserLogin, TokenResponse, RefreshTokenRequest
from auth.auth_service import (
    register_user, authenticate_user,
    create_access_token, create_refresh_token, decode_token
)
from db.database import get_db
import logging

router = APIRouter()
logger = logging.getLogger(__name__)


def _build_profile(user: dict) -> dict:
    return {
        "id": user["_id"],
        "email": user["email"],
        "full_name": user.get("full_name"),
        "username": user.get("username"),
        "avatar_url": user.get("avatar_url"),
        "role": user.get("role", "user"),
        "is_active": user.get("is_active", True),
        "created_at": user.get("created_at"),
        "preferences": user.get("preferences", {}),
        "memory_enabled": user.get("memory_enabled", True),
        "ai_model": user.get("ai_model", "llama-3.3-70b-versatile"),
        "theme": user.get("theme", "dark"),
    }


@router.post("/register", response_model=TokenResponse)
async def register(data: UserCreate):
    """Register a new user account."""
    try:
        user = await register_user(data.email, data.password, data.full_name)
        access_token = create_access_token(user["_id"], user["email"])
        refresh_token = create_refresh_token(user["_id"])
        return {
            "access_token": access_token,
            "refresh_token": refresh_token,
            "token_type": "bearer",
            "user": _build_profile(user),
        }
    except ValueError as e:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(e))


@router.post("/login", response_model=TokenResponse)
async def login(data: UserLogin):
    """Login with email and password."""
    user = await authenticate_user(data.email, data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    access_token = create_access_token(user["_id"], user["email"])
    refresh_token = create_refresh_token(user["_id"])
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "user": _build_profile(user),
    }


@router.post("/refresh")
async def refresh_token(data: RefreshTokenRequest):
    """Refresh access token using refresh token."""
    payload = decode_token(data.refresh_token)
    if not payload or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    db = get_db()
    user = await db.users.find_one({"_id": payload["sub"], "is_active": True})
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    access_token = create_access_token(user["_id"], user["email"])
    new_refresh_token = create_refresh_token(user["_id"])
    return {
        "access_token": access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer",
    }


@router.post("/logout")
async def logout():
    """Logout (client should discard tokens)."""
    return {"message": "Logged out successfully"}
