"""
Database connection module using pymongo native async (AsyncMongoClient).

Provides a singleton Database class and a FastAPI lifespan context manager
that handles connection lifecycle (startup/shutdown).
"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import FastAPI
from pymongo import AsyncMongoClient
from pymongo.asynchronous.database import AsyncDatabase

from app.core.config import settings

logger = logging.getLogger(__name__)


class Database:
    """Singleton wrapper around the async MongoDB client."""

    _client: AsyncMongoClient | None = None
    _db: AsyncDatabase | None = None

    @classmethod
    async def connect(cls) -> None:
        """Establish the MongoDB connection and verify it with a ping."""
        if cls._client is not None:
            return

        logger.info("Connecting to MongoDB at %s …", settings.MONGODB_URI[:30] + "…")
        cls._client = AsyncMongoClient(settings.MONGODB_URI)

        # Verify the connection is alive
        await cls._client.admin.command("ping")
        cls._db = cls._client[settings.MONGODB_DB_NAME]
        logger.info("Connected to database '%s'", settings.MONGODB_DB_NAME)

    @classmethod
    async def disconnect(cls) -> None:
        """Close the MongoDB connection gracefully."""
        if cls._client is not None:
            cls._client.close()
            cls._client = None
            cls._db = None
            logger.info("Disconnected from MongoDB")

    @classmethod
    def get_db(cls) -> AsyncDatabase:
        """Return the database instance. Raises if not connected."""
        if cls._db is None:
            raise RuntimeError(
                "Database is not initialized. "
                "Ensure the application lifespan has started."
            )
        return cls._db


# ── FastAPI lifespan ─────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifespan — connect on startup, disconnect on shutdown."""
    await Database.connect()
    yield
    await Database.disconnect()


# ── Dependency ───────────────────────────────────────────────────────────
async def get_database() -> AsyncDatabase:
    """FastAPI dependency that provides the database instance."""
    return Database.get_db()
