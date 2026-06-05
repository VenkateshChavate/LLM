"""Search API"""
from fastapi import APIRouter, Depends
from auth.dependencies import require_auth
from search.searxng_service import search_web

router = APIRouter()


@router.post("")
async def search(body: dict, user: dict = Depends(require_auth)):
    query = body.get("query", "")
    if not query:
        return {"results": []}
    results = await search_web(query, max_results=10)
    return {"results": results}
