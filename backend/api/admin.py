"""Admin API Endpoints"""
from fastapi import APIRouter, Depends
from auth.dependencies import require_admin
from db.database import get_db

router = APIRouter()

@router.get("/stats")
async def get_stats(user: dict = Depends(require_admin)):
    db = get_db()
    users_count = await db.users.count_documents({})
    conversations_count = await db.conversations.count_documents({})
    messages_count = await db.messages.count_documents({})
    return {
        "users": users_count,
        "conversations": conversations_count,
        "messages": messages_count,
    }

@router.get("/users")
async def list_users(skip: int = 0, limit: int = 50, user: dict = Depends(require_admin)):
    db = get_db()
    users = await db.users.find({}, {"password_hash": 0}).skip(skip).limit(limit).to_list(limit)
    for u in users:
        u["id"] = u.pop("_id")
        u["created_at"] = str(u.get("created_at", ""))
    return {"users": users}
