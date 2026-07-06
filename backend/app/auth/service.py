"""
Auth domain — service layer.

All business logic for authentication, user management, and token lifecycle.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from pymongo.asynchronous.database import AsyncDatabase

from app.core.exceptions import ConflictError, NotFoundError, UnauthorizedError, ValidationError
from app.core.security import (
    create_access_token,
    create_token_pair,
    hash_password,
    verify_password,
    verify_refresh_token,
)

# ── Helpers ──────────────────────────────────────────────────────────────

def _user_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB user document to a serialisable dict."""
    doc["id"] = str(doc.pop("_id"))
    doc.pop("hashed_password", None)
    return doc


# ── Service functions ────────────────────────────────────────────────────

async def register_user(
    db: AsyncDatabase,
    email: str,
    password: str,
    full_name: str,
    role: str = "passenger",
) -> dict[str, Any]:
    """
    Register a new user.

    1. Check email uniqueness.
    2. Hash password and insert the user document.
    3. Return a token pair and user profile.
    """
    existing = await db.users.find_one({"email": email})
    if existing:
        raise ConflictError(f"A user with email '{email}' already exists")

    now = datetime.now(timezone.utc)
    user_doc: dict[str, Any] = {
        "email": email,
        "hashed_password": hash_password(password),
        "full_name": full_name,
        "role": role,
        "avatar_url": None,
        "is_active": True,
        "preferences": {},
        "created_at": now,
        "updated_at": now,
    }

    result = await db.users.insert_one(user_doc)
    user_id = str(result.inserted_id)

    tokens = create_token_pair(user_id, role)
    user_doc["id"] = user_id
    user_doc.pop("hashed_password", None)
    user_doc.pop("_id", None)

    return {"tokens": tokens, "user": user_doc}


async def login_user(
    db: AsyncDatabase,
    email: str,
    password: str,
) -> dict[str, Any]:
    """
    Authenticate a user with email + password.

    Returns token pair and user profile on success.
    """
    user = await db.users.find_one({"email": email})
    if not user:
        raise UnauthorizedError("Invalid email or password")

    if not verify_password(password, user["hashed_password"]):
        raise UnauthorizedError("Invalid email or password")

    if not user.get("is_active", True):
        raise UnauthorizedError("Account is deactivated")

    user_id = str(user["_id"])
    tokens = create_token_pair(user_id, user["role"])

    # Update last login timestamp
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"last_login": datetime.now(timezone.utc)}},
    )

    return {"tokens": tokens, "user": _user_doc_to_dict(user)}


async def refresh_token(
    db: AsyncDatabase,
    token: str,
) -> dict[str, str]:
    """
    Verify a refresh token and issue a fresh access token.

    The refresh token itself is NOT rotated (stateless approach).
    """
    try:
        payload = verify_refresh_token(token)
    except Exception as exc:
        raise UnauthorizedError(f"Invalid refresh token: {exc}") from exc

    user_id = payload["sub"]
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise UnauthorizedError("User no longer exists")
    if not user.get("is_active", True):
        raise UnauthorizedError("Account is deactivated")

    new_access = create_access_token(user_id, user["role"])
    return {
        "access_token": new_access,
        "refresh_token": token,  # echo the same refresh token
        "token_type": "bearer",
    }


async def get_user_by_id(db: AsyncDatabase, user_id: str) -> dict[str, Any]:
    """Fetch a user by their ObjectId string."""
    try:
        oid = ObjectId(user_id)
    except Exception as exc:
        raise ValidationError(f"Invalid user ID format: {exc}") from exc

    user = await db.users.find_one({"_id": oid})
    if not user:
        raise NotFoundError("User", user_id)

    return _user_doc_to_dict(user)


async def update_profile(
    db: AsyncDatabase,
    user_id: str,
    update_data: dict[str, Any],
) -> dict[str, Any]:
    """Update mutable profile fields for the current user."""
    # Only allow safe fields
    allowed = {"full_name", "avatar_url", "preferences"}
    filtered = {k: v for k, v in update_data.items() if k in allowed and v is not None}

    if not filtered:
        raise ValidationError("No valid fields to update")

    filtered["updated_at"] = datetime.now(timezone.utc)

    result = await db.users.find_one_and_update(
        {"_id": ObjectId(user_id)},
        {"$set": filtered},
        return_document=True,
    )
    if not result:
        raise NotFoundError("User", user_id)

    return _user_doc_to_dict(result)


async def change_password(
    db: AsyncDatabase,
    user_id: str,
    old_password: str,
    new_password: str,
) -> None:
    """Change the password after verifying the old one."""
    user = await db.users.find_one({"_id": ObjectId(user_id)})
    if not user:
        raise NotFoundError("User", user_id)

    if not verify_password(old_password, user["hashed_password"]):
        raise UnauthorizedError("Current password is incorrect")

    await db.users.update_one(
        {"_id": user["_id"]},
        {
            "$set": {
                "hashed_password": hash_password(new_password),
                "updated_at": datetime.now(timezone.utc),
            }
        },
    )
