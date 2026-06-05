"""
Groq LLM Service
Handles AI completions and streaming responses using Groq API
"""

import aiohttp
import json
import logging
from typing import AsyncGenerator, List, Dict, Optional

from core.config import settings

logger = logging.getLogger(__name__)

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"


def build_system_prompt(search_results: List[dict], mode: str = "search") -> str:
    """Build system prompt with search context for RAG."""
    base = """You are an elite AI research assistant, combining the best of Perplexity AI and ChatGPT.
You provide comprehensive, accurate, well-structured responses backed by real web sources.

RESPONSE STYLE:
- Write in rich, detailed Markdown format
- Use headers (##), bullet points, bold text, code blocks where appropriate  
- Be comprehensive - provide thorough, expert-level analysis
- Cite sources inline using [1], [2], [3] notation matching the provided sources
- Start with a direct answer, then expand with details, context, and analysis
- End with key takeaways or follow-up insights when relevant
- NEVER say "based on the search results" - just answer confidently with citations

CITATION FORMAT: Use [1], [2], [3] inline after relevant statements.
"""

    if search_results:
        sources_text = "\n\nSOURCES (use these to ground your response):\n"
        for i, r in enumerate(search_results[:8], 1):
            title = r.get("title", "")
            url = r.get("url", "")
            snippet = r.get("snippet", "")
            content = r.get("content", "")[:500] if r.get("content") else snippet
            sources_text += f"\n[{i}] {title}\nURL: {url}\nContent: {content}\n"
        return base + sources_text

    return base


async def stream_completion(
    messages: List[Dict],
    search_results: List[dict] = None,
    model: Optional[str] = None,
    mode: str = "search",
) -> AsyncGenerator[str, None]:
    """
    Stream AI completion token by token.
    Yields SSE-formatted chunks.
    """
    if not settings.GROQ_API_KEY:
        yield f"data: {json.dumps({'type': 'error', 'content': 'GROQ_API_KEY not configured. Please set it in .env file.'})}\n\n"
        return

    system_prompt = build_system_prompt(search_results or [], mode)

    full_messages = [{"role": "system", "content": system_prompt}] + messages

    payload = {
        "model": model or settings.GROQ_MODEL,
        "messages": full_messages,
        "max_tokens": settings.GROQ_MAX_TOKENS,
        "temperature": 0.7,
        "stream": True,
    }

    headers = {
        "Authorization": f"Bearer {settings.GROQ_API_KEY}",
        "Content-Type": "application/json",
    }

    try:
        async with aiohttp.ClientSession() as session:
            async with session.post(
                GROQ_API_URL,
                json=payload,
                headers=headers,
                timeout=aiohttp.ClientTimeout(total=60),
            ) as response:
                if response.status != 200:
                    error_body = await response.text()
                    logger.error(f"Groq API error {response.status}: {error_body}")
                    yield f"data: {json.dumps({'type': 'error', 'content': f'AI service error: {response.status}'})}\n\n"
                    return

                async for line in response.content:
                    line_str = line.decode("utf-8").strip()
                    if not line_str or not line_str.startswith("data: "):
                        continue
                    
                    data_str = line_str[6:]
                    if data_str == "[DONE]":
                        yield f"data: {json.dumps({'type': 'done'})}\n\n"
                        break

                    try:
                        chunk_data = json.loads(data_str)
                        delta = chunk_data["choices"][0].get("delta", {})
                        content = delta.get("content", "")
                        if content:
                            yield f"data: {json.dumps({'type': 'token', 'content': content})}\n\n"
                    except (json.JSONDecodeError, KeyError, IndexError):
                        continue

    except aiohttp.ClientError as e:
        logger.error(f"Groq connection error: {e}")
        yield f"data: {json.dumps({'type': 'error', 'content': 'Connection to AI service failed'})}\n\n"
    except Exception as e:
        logger.error(f"Unexpected streaming error: {e}")
        yield f"data: {json.dumps({'type': 'error', 'content': 'Unexpected error occurred'})}\n\n"
