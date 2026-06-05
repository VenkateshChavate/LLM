"""
SearXNG Search Service
Queries SearXNG instance and returns ranked, deduplicated results
"""

import aiohttp
import hashlib
import json
import logging
from typing import List, Optional
from urllib.parse import quote, urlparse
from datetime import datetime, timedelta

from core.config import settings
from db.database import get_db

logger = logging.getLogger(__name__)


def _get_domain(url: str) -> str:
    try:
        return urlparse(url).netloc.replace("www.", "")
    except Exception:
        return ""


def _get_favicon(url: str) -> str:
    domain = _get_domain(url)
    return f"https://www.google.com/s2/favicons?domain={domain}&sz=32"


async def search_web(
    query: str,
    max_results: int = 8,
    freshness: Optional[str] = None,
) -> List[dict]:
    """
    Search the web using SearXNG.
    Returns list of deduplicated, ranked search results.
    """
    db = get_db()

    # Check cache first
    query_hash = hashlib.md5(f"{query}:{max_results}".encode()).hexdigest()
    cached = await db.search_cache.find_one({"query_hash": query_hash})
    if cached:
        logger.info(f"Search cache hit for: {query}")
        return cached["results"]

    results = []
    try:
        params = {
            "q": query,
            "format": "json",
            "engines": "google,bing,duckduckgo,brave",
            "language": "en",
            "time_range": freshness or "",
            "safesearch": "0",
        }

        async with aiohttp.ClientSession(
            timeout=aiohttp.ClientTimeout(total=10)
        ) as session:
            async with session.get(
                f"{settings.SEARXNG_URL}/search",
                params=params,
                headers={"User-Agent": "PerplexityClone/1.0"},
            ) as response:
                if response.status == 200:
                    data = await response.json(content_type=None)
                    raw_results = data.get("results", [])

                    seen_domains = set()
                    for r in raw_results:
                        domain = _get_domain(r.get("url", ""))
                        if domain in seen_domains:
                            continue
                        seen_domains.add(domain)

                        results.append({
                            "title": r.get("title", ""),
                            "url": r.get("url", ""),
                            "snippet": r.get("content", ""),
                            "domain": domain,
                            "favicon": _get_favicon(r.get("url", "")),
                            "published_date": r.get("publishedDate", ""),
                            "score": r.get("score", 0),
                        })

                        if len(results) >= max_results:
                            break
    except Exception as e:
        logger.error(f"SearXNG search error: {e}")
        # Fallback: return empty results, AI will use training knowledge
        return []

    # Cache results for 30 minutes
    if results:
        await db.search_cache.update_one(
            {"query_hash": query_hash},
            {
                "$set": {
                    "query_hash": query_hash,
                    "query": query,
                    "results": results,
                    "expires_at": datetime.utcnow() + timedelta(minutes=30),
                }
            },
            upsert=True,
        )

    return results
