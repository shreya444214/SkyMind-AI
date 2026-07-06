"""
Auth domain — FastAPI dependencies for authentication and authorisation.

- get_current_user:  extracts + verifies the JWT from the Authorization header.
- require_role:      functional dependency that checks the user's role.
- RoleChecker:       callable class for inline RBAC in route definitions.
"""

from __future__ import annotations

from typing import Any

import jwt
from fastapi import Depends, Request
from pymongo.asynchronous.database import AsyncDatabase

from app.auth import service as auth_service
from app.core.database import get_database
from app.core.exceptions import ForbiddenError, UnauthorizedError
from app.core.security import verify_access_token


async def get_current_user(
    request: Request,
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """
    Extract the Bearer token from the Authorization header, verify it,
    and return the full user document (without the hashed password).
    """
    auth_header: str | None = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise UnauthorizedError("Missing or malformed Authorization header")

    token = auth_header.removeprefix("Bearer ").strip()
    if not token:
        raise UnauthorizedError("Empty bearer token")

    try:
        payload = verify_access_token(token)
    except jwt.ExpiredSignatureError:
        raise UnauthorizedError("Access token has expired")
    except jwt.InvalidTokenError as exc:
        raise UnauthorizedError(f"Invalid access token: {exc}")

    user_id: str | None = payload.get("sub")
    if not user_id:
        raise UnauthorizedError("Token payload missing 'sub' claim")

    user = await auth_service.get_user_by_id(db, user_id)
    if not user.get("is_active", True):
        raise UnauthorizedError("Account is deactivated")

    return user


def require_role(*allowed_roles: str):
    """
    Dependency factory — returns a dependency that asserts the
    authenticated user has one of the specified roles.

    Usage:
        @router.get("/admin", dependencies=[Depends(require_role("admin"))])
    """

    async def _role_dependency(
        current_user: dict[str, Any] = Depends(get_current_user),
    ) -> dict[str, Any]:
        if current_user["role"] not in allowed_roles:
            raise ForbiddenError(
                f"Role '{current_user['role']}' is not authorised. "
                f"Required: {', '.join(allowed_roles)}"
            )
        return current_user

    return _role_dependency


class RoleChecker:
    """
    Callable dependency class for cleaner RBAC declarations.

    Usage in route decorator:
        @router.get(
            "/ops",
            dependencies=[Depends(RoleChecker(["admin", "operations_manager"]))],
        )
    """

    def __init__(self, allowed_roles: list[str]) -> None:
        self.allowed_roles = allowed_roles

    async def __call__(
        self,
        current_user: dict[str, Any] = Depends(get_current_user),
    ) -> dict[str, Any]:
        if current_user["role"] not in self.allowed_roles:
            raise ForbiddenError(
                f"Role '{current_user['role']}' is not authorised. "
                f"Required: {', '.join(self.allowed_roles)}"
            )
        return current_user
