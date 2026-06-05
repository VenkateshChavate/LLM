"""
Chat API Endpoints
Handles conversation creation, streaming responses, and chat management
"""

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import StreamingResponse
from typing import Optional, List
from datetime import datetime
import uuid
import json
import logging

from auth.dependencies import require_auth
from db.database import get_db
from models.schemas import MessageCreate, ConversationUpdate
from search.searxng_service import search_web
from scrapers.web_scraper import scrape_urls
from llm.groq_service import stream_completion

router = APIRouter()
logger = logging.getLogger(__name__)


async def _get_or_create_conversation(
    db, user_id: str, conversation_id: Optional[str], first_message: str, mode: str
) -> dict:
    """Get existing conversation or create new one."""
    if conversation_id:
        conv = await db.conversations.find_one({"_id": conversation_id, "user_id": user_id})
        if conv:
            return conv

    # Auto-title from first message
    title = first_message[:60] + "..." if len(first_message) > 60 else first_message
    conv_id = str(uuid.uuid4())
    conv = {
        "_id": conv_id,
        "user_id": user_id,
        "title": title,
        "mode": mode,
        "is_public": False,
        "share_id": None,
        "is_pinned": False,
        "is_archived": False,
        "is_favorite": False,
        "folder": None,
        "tags": [],
        "message_count": 0,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }
    await db.conversations.insert_one(conv)
    return conv


@router.post("/stream")
async def stream_chat(request: MessageCreate, user: dict = Depends(require_auth)):
    """
    Stream AI response with search augmentation.
    Returns SSE stream of tokens with citations.
    """
    db = get_db()
    user_id = user["_id"]

    async def generate():
        try:
            # 1. Get or create conversation
            conv = await _get_or_create_conversation(
                db, user_id, request.conversation_id, request.content, request.mode
            )
            conv_id = conv["_id"]

            # 2. Send conversation ID first
            yield f"data: {json.dumps({'type': 'conversation_id', 'conversation_id': conv_id})}\n\n"

            # 3. Perform web search
            search_results = []
            if request.mode in ["search", "research"]:
                yield f"data: {json.dumps({'type': 'status', 'content': 'Searching the web...'})}\n\n"
                search_results = await search_web(
                    request.content,
                    max_results=8 if request.mode == "research" else 5,
                )

                # 4. Scrape top results for richer content
                if search_results:
                    yield f"data: {json.dumps({'type': 'status', 'content': 'Reading sources...'})}\n\n"
                    urls = [r["url"] for r in search_results[:4]]
                    scraped = await scrape_urls(urls, max_workers=4)
                    for i, content in enumerate(scraped):
                        if content and i < len(search_results):
                            search_results[i]["content"] = content

                # Send sources to frontend
                citations = [
                    {
                        "index": i + 1,
                        "title": r.get("title", ""),
                        "url": r.get("url", ""),
                        "snippet": r.get("snippet", ""),
                        "favicon": r.get("favicon", ""),
                        "domain": r.get("domain", ""),
                    }
                    for i, r in enumerate(search_results)
                ]
                yield f"data: {json.dumps({'type': 'sources', 'sources': citations})}\n\n"

            # 5. Get conversation history for context
            history_cursor = db.messages.find(
                {"conversation_id": conv_id},
                sort=[("created_at", 1)],
                limit=10,
            )
            history = await history_cursor.to_list(length=10)
            messages = [
                {"role": m["role"], "content": m["content"]}
                for m in history
            ]
            messages.append({"role": "user", "content": request.content})

            # 6. Save user message
            user_msg_id = str(uuid.uuid4())
            await db.messages.insert_one({
                "_id": user_msg_id,
                "conversation_id": conv_id,
                "role": "user",
                "content": request.content,
                "citations": [],
                "search_results": [],
                "created_at": datetime.utcnow(),
            })

            # 7. Stream AI response
            yield f"data: {json.dumps({'type': 'status', 'content': 'Generating answer...'})}\n\n"

            full_response = ""
            async for chunk in stream_completion(
                messages=messages,
                search_results=search_results,
                model=request.model or user.get("ai_model"),
                mode=request.mode,
            ):
                # Parse the SSE chunk to extract content for accumulation
                if chunk.startswith("data: "):
                    try:
                        data = json.loads(chunk[6:])
                        if data.get("type") == "token":
                            full_response += data.get("content", "")
                    except Exception:
                        pass
                yield chunk

            # 8. Save assistant message
            if full_response:
                await db.messages.insert_one({
                    "_id": str(uuid.uuid4()),
                    "conversation_id": conv_id,
                    "role": "assistant",
                    "content": full_response,
                    "citations": citations if search_results else [],
                    "search_results": search_results[:5],
                    "model": request.model or user.get("ai_model"),
                    "created_at": datetime.utcnow(),
                })

                # Update conversation metadata
                await db.conversations.update_one(
                    {"_id": conv_id},
                    {
                        "$inc": {"message_count": 2},
                        "$set": {"updated_at": datetime.utcnow()},
                    },
                )

        except Exception as e:
            logger.error(f"Stream error: {e}", exc_info=True)
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@router.get("/history")
async def get_chat_history(
    page: int = 1,
    limit: int = 20,
    search: Optional[str] = None,
    user: dict = Depends(require_auth),
):
    """Get paginated conversation history for the current user."""
    db = get_db()
    skip = (page - 1) * limit

    query = {"user_id": user["_id"], "is_archived": {"$ne": True}}
    if search:
        query["$text"] = {"$search": search}

    cursor = db.conversations.find(
        query,
        sort=[("is_pinned", -1), ("updated_at", -1)],
        skip=skip,
        limit=limit,
    )
    conversations = await cursor.to_list(length=limit)
    total = await db.conversations.count_documents(query)

    # Serialize
    for c in conversations:
        c["id"] = c.pop("_id")
        c["created_at"] = c["created_at"].isoformat() if c.get("created_at") else None
        c["updated_at"] = c["updated_at"].isoformat() if c.get("updated_at") else None

    return {"conversations": conversations, "total": total, "page": page, "limit": limit}


@router.get("/{conversation_id}")
async def get_conversation(conversation_id: str, user: dict = Depends(require_auth)):
    """Get a conversation with all messages."""
    db = get_db()
    conv = await db.conversations.find_one(
        {"_id": conversation_id, "user_id": user["_id"]}
    )
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    messages_cursor = db.messages.find(
        {"conversation_id": conversation_id},
        sort=[("created_at", 1)],
    )
    messages = await messages_cursor.to_list(length=200)

    for m in messages:
        m["id"] = m.pop("_id")
        m["created_at"] = m["created_at"].isoformat() if m.get("created_at") else None

    conv["id"] = conv.pop("_id")
    conv["created_at"] = conv["created_at"].isoformat() if conv.get("created_at") else None
    conv["updated_at"] = conv["updated_at"].isoformat() if conv.get("updated_at") else None
    conv["messages"] = messages

    return conv


@router.put("/{conversation_id}")
async def update_conversation(
    conversation_id: str,
    data: ConversationUpdate,
    user: dict = Depends(require_auth),
):
    """Update conversation metadata (title, pin, archive, etc.)."""
    db = get_db()
    update = {k: v for k, v in data.dict().items() if v is not None}
    if not update:
        raise HTTPException(status_code=400, detail="No fields to update")

    update["updated_at"] = datetime.utcnow()
    result = await db.conversations.update_one(
        {"_id": conversation_id, "user_id": user["_id"]},
        {"$set": update},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"message": "Updated successfully"}


@router.delete("/{conversation_id}")
async def delete_conversation(conversation_id: str, user: dict = Depends(require_auth)):
    """Delete a conversation and all its messages."""
    db = get_db()
    result = await db.conversations.delete_one(
        {"_id": conversation_id, "user_id": user["_id"]}
    )
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await db.messages.delete_many({"conversation_id": conversation_id})
    return {"message": "Conversation deleted"}


@router.post("/share")
async def share_conversation(
    body: dict, user: dict = Depends(require_auth)
):
    """Make a conversation publicly shareable."""
    db = get_db()
    conversation_id = body.get("conversation_id")
    share_id = str(uuid.uuid4()).replace("-", "")[:16]

    result = await db.conversations.update_one(
        {"_id": conversation_id, "user_id": user["_id"]},
        {"$set": {"is_public": True, "share_id": share_id}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"share_id": share_id, "share_url": f"/shared/{share_id}"}
