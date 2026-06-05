"""
MongoDB Document Models and Pydantic Schemas
"""

from pydantic import BaseModel, EmailStr, Field
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum
import uuid


class UserRole(str, Enum):
    USER = "user"
    ADMIN = "admin"
    PRO = "pro"


class MessageRole(str, Enum):
    USER = "user"
    ASSISTANT = "assistant"
    SYSTEM = "system"


class ConversationMode(str, Enum):
    SEARCH = "search"
    RESEARCH = "research"
    CHAT = "chat"


# ─── User Models ─────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8)
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserProfile(BaseModel):
    id: str
    email: str
    full_name: Optional[str] = None
    username: Optional[str] = None
    avatar_url: Optional[str] = None
    role: UserRole = UserRole.USER
    is_active: bool = True
    created_at: datetime
    preferences: Dict[str, Any] = {}
    memory_enabled: bool = True
    ai_model: str = "llama-3.3-70b-versatile"
    theme: str = "dark"


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    username: Optional[str] = None
    preferences: Optional[Dict[str, Any]] = None
    memory_enabled: Optional[bool] = None
    ai_model: Optional[str] = None
    theme: Optional[str] = None


# ─── Auth Models ─────────────────────────────────────────────────────────────

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserProfile


class RefreshTokenRequest(BaseModel):
    refresh_token: str


# ─── Citation Models ─────────────────────────────────────────────────────────

class Citation(BaseModel):
    index: int
    title: str
    url: str
    snippet: str
    favicon: Optional[str] = None
    domain: Optional[str] = None
    published_date: Optional[str] = None


# ─── Message Models ──────────────────────────────────────────────────────────

class MessageCreate(BaseModel):
    conversation_id: Optional[str] = None
    content: str
    mode: ConversationMode = ConversationMode.SEARCH
    model: Optional[str] = None


class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    conversation_id: str
    role: MessageRole
    content: str
    citations: List[Citation] = []
    search_results: List[Dict] = []
    model: Optional[str] = None
    tokens_used: Optional[int] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    metadata: Dict[str, Any] = {}


# ─── Conversation Models ──────────────────────────────────────────────────────

class Conversation(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    title: str = "New Conversation"
    mode: ConversationMode = ConversationMode.SEARCH
    is_public: bool = False
    share_id: Optional[str] = None
    is_pinned: bool = False
    is_archived: bool = False
    is_favorite: bool = False
    folder: Optional[str] = None
    tags: List[str] = []
    message_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    metadata: Dict[str, Any] = {}


class ConversationUpdate(BaseModel):
    title: Optional[str] = None
    is_pinned: Optional[bool] = None
    is_archived: Optional[bool] = None
    is_favorite: Optional[bool] = None
    folder: Optional[str] = None
    tags: Optional[List[str]] = None


# ─── Search Models ────────────────────────────────────────────────────────────

class SearchResult(BaseModel):
    title: str
    url: str
    snippet: str
    content: Optional[str] = None
    domain: Optional[str] = None
    favicon: Optional[str] = None
    score: float = 0.0
    published_date: Optional[str] = None
