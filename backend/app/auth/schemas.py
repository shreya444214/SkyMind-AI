"""
Auth domain — Pydantic schemas for authentication and user management.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, EmailStr, Field, field_validator


# ── Enums ────────────────────────────────────────────────────────────────

class UserRole(str, Enum):
    """All supported RBAC roles."""

    ADMIN = "admin"
    OPERATIONS_MANAGER = "operations_manager"
    DATA_ANALYST = "data_analyst"
    MAINTENANCE_ENGINEER = "maintenance_engineer"
    CUSTOMER_SUPPORT = "customer_support"
    PASSENGER = "passenger"


# ── Request schemas ──────────────────────────────────────────────────────

class UserRegister(BaseModel):
    """Schema for new user registration."""

    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    full_name: str = Field(..., min_length=1, max_length=100)
    role: UserRole = UserRole.PASSENGER

    @field_validator("email")
    @classmethod
    def normalise_email(cls, v: str) -> str:
        return v.lower().strip()


class UserLogin(BaseModel):
    """Schema for login."""

    email: EmailStr
    password: str

    @field_validator("email")
    @classmethod
    def normalise_email(cls, v: str) -> str:
        return v.lower().strip()


class TokenRefresh(BaseModel):
    """Schema to refresh an access token."""

    refresh_token: str


class ChangePassword(BaseModel):
    """Schema for changing the current user's password."""

    old_password: str
    new_password: str = Field(..., min_length=6, max_length=128)


class ProfileUpdate(BaseModel):
    """Schema for profile updates — all fields optional."""

    full_name: str | None = Field(None, min_length=1, max_length=100)
    avatar_url: str | None = None
    preferences: dict[str, Any] | None = None


# ── Response schemas ─────────────────────────────────────────────────────

class UserResponse(BaseModel):
    """Public user representation returned by the API."""

    id: str
    email: str
    full_name: str
    role: UserRole
    avatar_url: str | None = None
    is_active: bool = True
    preferences: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime | None = None

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    """JWT token pair returned after login / register / refresh."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"


class MessageResponse(BaseModel):
    """Simple success message."""

    message: str
    success: bool = True
