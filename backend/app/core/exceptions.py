"""
Custom exception classes and global FastAPI exception handlers.

Each domain raises these typed exceptions; the handlers translate them
into consistent JSON error responses with appropriate HTTP status codes.
"""

from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse


# ── Custom exceptions ────────────────────────────────────────────────────

class AppException(Exception):
    """Base application exception."""

    def __init__(self, message: str = "An unexpected error occurred", status_code: int = 500) -> None:
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class NotFoundError(AppException):
    """Resource not found (404)."""

    def __init__(self, resource: str = "Resource", identifier: str = "") -> None:
        detail = f"{resource} not found" if not identifier else f"{resource} '{identifier}' not found"
        super().__init__(message=detail, status_code=404)


class UnauthorizedError(AppException):
    """Authentication failure (401)."""

    def __init__(self, message: str = "Invalid or missing authentication credentials") -> None:
        super().__init__(message=message, status_code=401)


class ForbiddenError(AppException):
    """Insufficient permissions (403)."""

    def __init__(self, message: str = "You do not have permission to perform this action") -> None:
        super().__init__(message=message, status_code=403)


class ValidationError(AppException):
    """Business-logic validation error (422)."""

    def __init__(self, message: str = "Validation error") -> None:
        super().__init__(message=message, status_code=422)


class ConflictError(AppException):
    """Duplicate or conflicting resource (409)."""

    def __init__(self, message: str = "Resource already exists") -> None:
        super().__init__(message=message, status_code=409)


# ── Exception handlers ──────────────────────────────────────────────────

def _error_response(status_code: int, message: str, error_type: str) -> JSONResponse:
    """Build a uniform JSON error response."""
    return JSONResponse(
        status_code=status_code,
        content={
            "success": False,
            "error": {
                "type": error_type,
                "message": message,
            },
        },
    )


async def app_exception_handler(_request: Request, exc: AppException) -> JSONResponse:
    """Handle all AppException subclasses."""
    return _error_response(
        status_code=exc.status_code,
        message=exc.message,
        error_type=type(exc).__name__,
    )


async def generic_exception_handler(_request: Request, exc: Exception) -> JSONResponse:
    """Catch-all for unhandled exceptions — never leak stack traces."""
    return _error_response(
        status_code=500,
        message="An internal server error occurred",
        error_type="InternalServerError",
    )


def register_exception_handlers(app: FastAPI) -> None:
    """Register all custom exception handlers on the FastAPI app."""
    app.add_exception_handler(AppException, app_exception_handler)  # type: ignore[arg-type]
    app.add_exception_handler(Exception, generic_exception_handler)
