"""
PerplexityClone - Enterprise AI Search & Research Platform
Main FastAPI Application Entry Point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from contextlib import asynccontextmanager
import logging

from core.config import settings
from core.logging import setup_logging
from db.database import connect_db, disconnect_db
from api.auth import router as auth_router
from api.user import router as user_router
from api.chat import router as chat_router
from api.search import router as search_router
from api.export import router as export_router
from api.upload import router as upload_router
from api.admin import router as admin_router
from api.shared import router as shared_router

setup_logging()
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan - startup and shutdown events."""
    logger.info("🚀 Starting PerplexityClone API Server...")
    await connect_db()
    logger.info("✅ MongoDB Atlas connected successfully")
    yield
    logger.info("🔌 Shutting down PerplexityClone API Server...")
    await disconnect_db()


app = FastAPI(
    title="PerplexityClone API",
    description="Enterprise AI-powered conversational search engine and research assistant",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    lifespan=lifespan,
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security Middleware
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=settings.ALLOWED_HOSTS,
)

# Register routers
app.include_router(auth_router, prefix="/api/auth", tags=["Authentication"])
app.include_router(user_router, prefix="/api/user", tags=["User Profile"])
app.include_router(chat_router, prefix="/api/chat", tags=["Chat"])
app.include_router(search_router, prefix="/api/search", tags=["Search"])
app.include_router(export_router, prefix="/api/export", tags=["Export"])
app.include_router(upload_router, prefix="/api/upload", tags=["Upload"])
app.include_router(admin_router, prefix="/api/admin", tags=["Admin"])
app.include_router(shared_router, prefix="/api/shared", tags=["Shared Chats"])


@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0", "service": "PerplexityClone API"}
