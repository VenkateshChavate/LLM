"""
Web Scraping Service
Async content extraction from URLs using aiohttp + BeautifulSoup
"""

import aiohttp
import asyncio
import logging
from typing import List, Optional
from bs4 import BeautifulSoup
import re

logger = logging.getLogger(__name__)

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-US,en;q=0.5",
}

SKIP_TAGS = ["script", "style", "nav", "footer", "header", "aside", "form", "iframe"]


def _clean_text(text: str) -> str:
    """Clean extracted text."""
    text = re.sub(r"\s+", " ", text)
    text = re.sub(r"\n{3,}", "\n\n", text)
    return text.strip()


async def scrape_url(url: str, max_chars: int = 3000) -> Optional[str]:
    """
    Scrape and extract main content from a URL.
    Returns cleaned text content or None on failure.
    """
    try:
        async with aiohttp.ClientSession(
            timeout=aiohttp.ClientTimeout(total=8),
            headers=HEADERS,
        ) as session:
            async with session.get(url, allow_redirects=True, ssl=False) as response:
                if response.status != 200:
                    return None

                content_type = response.headers.get("content-type", "")
                if "html" not in content_type:
                    return None

                html = await response.text(errors="ignore")

        soup = BeautifulSoup(html, "html.parser")

        # Remove boilerplate tags
        for tag in soup(SKIP_TAGS):
            tag.decompose()

        # Try to find main content
        main = (
            soup.find("article")
            or soup.find("main")
            or soup.find(class_=re.compile(r"(content|article|post|entry)", re.I))
            or soup.find("body")
        )

        if not main:
            return None

        text = _clean_text(main.get_text(separator=" "))
        return text[:max_chars] if len(text) > max_chars else text

    except Exception as e:
        logger.debug(f"Scrape failed for {url}: {e}")
        return None


async def scrape_urls(urls: List[str], max_workers: int = 4) -> List[Optional[str]]:
    """Scrape multiple URLs concurrently."""
    semaphore = asyncio.Semaphore(max_workers)

    async def scrape_with_semaphore(url: str):
        async with semaphore:
            return await scrape_url(url)

    tasks = [scrape_with_semaphore(url) for url in urls]
    return await asyncio.gather(*tasks, return_exceptions=False)
