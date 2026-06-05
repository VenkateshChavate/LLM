"""Export API - chat download as JSON, Markdown, TXT"""
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import Response
from auth.dependencies import require_auth
from db.database import get_db
import json

router = APIRouter()


async def _get_conv_messages(db, conversation_id: str, user_id: str):
    conv = await db.conversations.find_one({"_id": conversation_id, "user_id": user_id})
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    messages = await db.messages.find(
        {"conversation_id": conversation_id}, sort=[("created_at", 1)]
    ).to_list(200)
    return conv, messages


@router.post("/json")
async def export_json(body: dict, user: dict = Depends(require_auth)):
    db = get_db()
    conv, messages = await _get_conv_messages(db, body["conversation_id"], user["_id"])
    data = {
        "title": conv.get("title"),
        "created_at": str(conv.get("created_at")),
        "messages": [
            {"role": m["role"], "content": m["content"], "created_at": str(m.get("created_at"))}
            for m in messages
        ],
    }
    return Response(
        content=json.dumps(data, indent=2),
        media_type="application/json",
        headers={"Content-Disposition": f'attachment; filename="chat.json"'},
    )


@router.post("/markdown")
async def export_markdown(body: dict, user: dict = Depends(require_auth)):
    db = get_db()
    conv, messages = await _get_conv_messages(db, body["conversation_id"], user["_id"])
    md = f"# {conv.get('title', 'Conversation')}\n\n"
    for m in messages:
        role = "**You**" if m["role"] == "user" else "**Assistant**"
        md += f"{role}\n\n{m['content']}\n\n---\n\n"
    return Response(
        content=md,
        media_type="text/markdown",
        headers={"Content-Disposition": f'attachment; filename="chat.md"'},
    )


@router.post("/txt")
async def export_txt(body: dict, user: dict = Depends(require_auth)):
    db = get_db()
    conv, messages = await _get_conv_messages(db, body["conversation_id"], user["_id"])
    txt = f"{conv.get('title', 'Conversation')}\n{'='*50}\n\n"
    for m in messages:
        role = "You" if m["role"] == "user" else "Assistant"
        txt += f"{role}:\n{m['content']}\n\n"
    return Response(
        content=txt,
        media_type="text/plain",
        headers={"Content-Disposition": f'attachment; filename="chat.txt"'},
    )
