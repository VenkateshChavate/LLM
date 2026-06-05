"""
Authentication Service
Handles JWT tokens, password hashing, and session management
"""

from datetime import datetime, timedelta
from typing import Optional
import jwt
import bcrypt
import uuid
import logging

from core.config import settings
from db.database import get_db

logger = logging.getLogger(__name__)


def hash_password(password: str) -> str:
    """Hash a password using bcrypt."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode(), salt).decode()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return bcrypt.checkpw(plain_password.encode(), hashed_password.encode())


def create_access_token(user_id: str, email: str) -> str:
    """Create a JWT access token."""
    expire = datetime.utcnow() + timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": user_id,
        "email": email,
        "exp": expire,
        "iat": datetime.utcnow(),
        "type": "access",
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    """Create a JWT refresh token."""
    expire = datetime.utcnow() + timedelta(days=settings.JWT_REFRESH_TOKEN_EXPIRE_DAYS)
    payload = {
        "sub": user_id,
        "exp": expire,
        "iat": datetime.utcnow(),
        "type": "refresh",
        "jti": str(uuid.uuid4()),
    }
    return jwt.encode(payload, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_token(token: str) -> Optional[dict]:
    """Decode and validate a JWT token."""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        logger.warning("Token expired")
        return None
    except jwt.InvalidTokenError as e:
        logger.warning(f"Invalid token: {e}")
        return None


async def get_current_user(token: str) -> Optional[dict]:
    """Get current user from JWT token."""
    payload = decode_token(token)
    if not payload or payload.get("type") != "access":
        return None

    db = get_db()
    user = await db.users.find_one({"_id": payload["sub"], "is_active": True})
    return user


async def register_user(email: str, password: str, full_name: Optional[str] = None) -> dict:
    """Register a new user."""
    db = get_db()

    # Check if user exists
    existing = await db.users.find_one({"email": email})
    if existing:
        raise ValueError("Email already registered")

    user_id = str(uuid.uuid4())
    user_doc = {
        "_id": user_id,
        "email": email,
        "password_hash": hash_password(password),
        "full_name": full_name or email.split("@")[0],
        "username": None,
        "avatar_url": None,
        "role": "user",
        "is_active": True,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "preferences": {},
        "memory_enabled": True,
        "ai_model": settings.GROQ_MODEL,
        "theme": "dark",
        "ai_memory": [],
    }

    await db.users.insert_one(user_doc)
    return user_doc


async def authenticate_user(email: str, password: str) -> Optional[dict]:
    """Authenticate user with email and password."""
    db = get_db()
    user = await db.users.find_one({"email": email, "is_active": True})
    if not user:
        return None
    if not verify_password(password, user["password_hash"]):
        return None
    return user
