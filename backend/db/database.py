"""
MongoDB Atlas Database Connection
Uses Motor async driver for non-blocking database operations
"""

import motor.motor_asyncio
from pymongo import ASCENDING, DESCENDING, TEXT
import logging
from core.config import settings

logger = logging.getLogger(__name__)

client: motor.motor_asyncio.AsyncIOMotorClient = None
db: motor.motor_asyncio.AsyncIOMotorDatabase = None


async def connect_db():
    """Connect to MongoDB Atlas."""
    global client, db
    client = motor.motor_asyncio.AsyncIOMotorClient(
        settings.MONGODB_URI,
        serverSelectionTimeoutMS=5000,
        connectTimeoutMS=10000,
        socketTimeoutMS=10000,
    )
    db = client[settings.MONGODB_DB_NAME]
    await create_indexes()
    logger.info(f"Connected to MongoDB: {settings.MONGODB_DB_NAME}")


async def disconnect_db():
    """Disconnect from MongoDB Atlas."""
    global client
    if client:
        client.close()
        logger.info("MongoDB connection closed")


async def create_indexes():
    """Create MongoDB indexes for performance optimization."""
    # Users collection
    await db.users.create_index([("email", ASCENDING)], unique=True)
    await db.users.create_index([("username", ASCENDING)], unique=True, sparse=True)
    await db.users.create_index([("created_at", DESCENDING)])

    # Conversations collection
    await db.conversations.create_index([("user_id", ASCENDING)])
    await db.conversations.create_index([("updated_at", DESCENDING)])
    await db.conversations.create_index([("share_id", ASCENDING)], sparse=True)
    await db.conversations.create_index([("title", TEXT)])

    # Messages collection
    await db.messages.create_index([("conversation_id", ASCENDING)])
    await db.messages.create_index([("created_at", ASCENDING)])

    # Sessions collection
    await db.sessions.create_index([("token", ASCENDING)], unique=True)
    await db.sessions.create_index([("expires_at", ASCENDING)], expireAfterSeconds=0)

    # Search cache collection
    await db.search_cache.create_index([("query_hash", ASCENDING)], unique=True)
    await db.search_cache.create_index([("expires_at", ASCENDING)], expireAfterSeconds=0)

    logger.info("MongoDB indexes created successfully")


def get_db() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    """Get database instance."""
    return db
