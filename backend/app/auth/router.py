"""
Auth domain — API router.

All auth routes are mounted under /api/v1/auth.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends
from pymongo.asynchronous.database import AsyncDatabase

from app.auth import service as auth_service
from app.auth.dependencies import get_current_user
from app.auth.schemas import (
    ChangePassword,
    MessageResponse,
    ProfileUpdate,
    TokenRefresh,
    TokenResponse,
    UserLogin,
    UserRegister,
    UserResponse,
)
from app.core.database import get_database

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])


# ── Public routes ────────────────────────────────────────────────────────

@router.post(
    "/register",
    response_model=dict,
    status_code=201,
    summary="Register a new user",
)
async def register(
    body: UserRegister,
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Create a new user account and return JWT tokens."""
    result = await auth_service.register_user(
        db=db,
        email=body.email,
        password=body.password,
        full_name=body.full_name,
        role=body.role.value,
    )
    return {
        "success": True,
        "data": {
            "user": result["user"],
            "tokens": result["tokens"],
        },
    }


@router.post(
    "/login",
    response_model=dict,
    summary="Log in with email and password",
)
async def login(
    body: UserLogin,
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Authenticate and receive JWT tokens."""
    result = await auth_service.login_user(db, body.email, body.password)
    return {
        "success": True,
        "data": {
            "user": result["user"],
            "tokens": result["tokens"],
        },
    }


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Refresh access token",
)
async def refresh(
    body: TokenRefresh,
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, str]:
    """Exchange a valid refresh token for a new access token."""
    return await auth_service.refresh_token(db, body.refresh_token)


# ── Protected routes ─────────────────────────────────────────────────────

@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get current user profile",
)
async def get_me(
    current_user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    """Return the authenticated user's profile."""
    return current_user


@router.put(
    "/profile",
    response_model=UserResponse,
    summary="Update current user profile",
)
async def update_my_profile(
    body: ProfileUpdate,
    current_user: dict[str, Any] = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Update mutable profile fields (name, avatar, preferences)."""
    updated = await auth_service.update_profile(
        db,
        current_user["id"],
        body.model_dump(exclude_unset=True),
    )
    return updated


@router.post(
    "/change-password",
    response_model=MessageResponse,
    summary="Change password",
)
async def change_password(
    body: ChangePassword,
    current_user: dict[str, Any] = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Change the authenticated user's password."""
    await auth_service.change_password(
        db,
        current_user["id"],
        body.old_password,
        body.new_password,
    )
    return {"message": "Password changed successfully", "success": True}
