"""User Profile API Endpoints"""
from fastapi import APIRouter, Depends, HTTPException
from auth.dependencies import require_auth
from db.database import get_db
from models.schemas import UserUpdate
from datetime import datetime

router = APIRouter()


def _serialize_user(user: dict) -> dict:
    return {
        "id": user["_id"],
        "email": user["email"],
        "full_name": user.get("full_name"),
        "username": user.get("username"),
        "avatar_url": user.get("avatar_url"),
        "role": user.get("role", "user"),
        "is_active": user.get("is_active", True),
        "created_at": user.get("created_at").isoformat() if user.get("created_at") else None,
        "preferences": user.get("preferences", {}),
        "memory_enabled": user.get("memory_enabled", True),
        "ai_model": user.get("ai_model", "llama-3.3-70b-versatile"),
        "theme": user.get("theme", "dark"),
    }


@router.get("/profile")
async def get_profile(user: dict = Depends(require_auth)):
    return _serialize_user(user)


@router.put("/profile")
async def update_profile(data: UserUpdate, user: dict = Depends(require_auth)):
    db = get_db()
    update = {k: v for k, v in data.dict().items() if v is not None}
    update["updated_at"] = datetime.utcnow()
    await db.users.update_one({"_id": user["_id"]}, {"$set": update})
    updated = await db.users.find_one({"_id": user["_id"]})
    return _serialize_user(updated)


@router.get("/memory")
async def get_ai_memory(user: dict = Depends(require_auth)):
    return {"memory": user.get("ai_memory", [])}


@router.delete("/memory")
async def clear_ai_memory(user: dict = Depends(require_auth)):
    db = get_db()
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"ai_memory": []}})
    return {"message": "AI memory cleared"}
