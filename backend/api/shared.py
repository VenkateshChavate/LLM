"""Shared Chat API"""
from fastapi import APIRouter, HTTPException
from db.database import get_db

router = APIRouter()


@router.get("/{share_id}")
async def get_shared_conversation(share_id: str):
    db = get_db()
    conv = await db.conversations.find_one({"share_id": share_id, "is_public": True})
    if not conv:
        raise HTTPException(status_code=404, detail="Shared conversation not found")

    messages = await db.messages.find(
        {"conversation_id": conv["_id"]},
        sort=[("created_at", 1)]
    ).to_list(length=200)

    for m in messages:
        m["id"] = m.pop("_id")
        m["created_at"] = m["created_at"].isoformat() if m.get("created_at") else None

    conv["id"] = conv.pop("_id")
    conv["created_at"] = conv["created_at"].isoformat() if conv.get("created_at") else None
    conv["updated_at"] = conv["updated_at"].isoformat() if conv.get("updated_at") else None
    conv["messages"] = messages

    return conv
