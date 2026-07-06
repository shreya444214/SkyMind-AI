"""
Baggage domain — API router.
"""

from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Depends, Query
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.baggage import service as baggage_service
from app.baggage.schemas import BaggageCreate, BaggageResponse, BaggageUpdate, BaggageStatusUpdate

router = APIRouter(prefix="/api/v1/baggage", tags=["Baggage"])

# Reusable role checker for admin and customer support
_authorized_users = RoleChecker(["admin", "customer_support", "support"])


@router.get(
    "",
    summary="List baggage tracking records with filters and pagination",
)
async def list_baggage(
    tag: str | None = Query(None, description="Search by baggage tag number"),
    status: str | None = Query(None, description="Filter by status (e.g. checked_in, loaded, delivered, lost)"),
    flight_id: str | None = Query(None, description="Filter by flight ID"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a paginated, filterable list of baggage records."""
    result = await baggage_service.get_baggage_list(
        db,
        tag=tag,
        status=status,
        flight_id=flight_id,
        page=page,
        limit=limit,
    )
    return {"success": True, **result}


@router.get(
    "/{baggage_id}",
    response_model=dict,
    summary="Get detailed baggage tracking record by ID",
)
async def get_baggage(
    baggage_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Retrieve detailed tracking information for a specific bag."""
    bag = await baggage_service.get_baggage(db, baggage_id)
    return {"success": True, "data": bag}


@router.get(
    "/{baggage_id}/timeline",
    summary="Get baggage scan timeline history",
)
async def get_baggage_timeline(
    baggage_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a chronological sequence of scan events and locations for a bag."""
    timeline = await baggage_service.get_baggage_timeline(db, baggage_id)
    return {"success": True, "data": timeline}


@router.post(
    "",
    status_code=201,
    summary="Create a new baggage tracking record",
)
async def create_baggage(
    body: BaggageCreate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Register a new bag at check-in (creates a tracking log)."""
    data = body.model_dump(mode="json")
    bag = await baggage_service.create_baggage(db, data)
    return {"success": True, "data": bag}


@router.put(
    "/{baggage_id}",
    summary="Update baggage details",
)
async def update_baggage(
    baggage_id: str,
    body: BaggageUpdate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Partially update a bag's registration details."""
    data = body.model_dump(mode="json", exclude_unset=True)
    bag = await baggage_service.update_baggage(db, baggage_id, data)
    return {"success": True, "data": bag}


@router.put(
    "/{baggage_id}/status",
    summary="Update baggage status with a new scan event",
)
async def update_baggage_status(
    baggage_id: str,
    body: BaggageStatusUpdate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Record a scan event, updating the bag's current location and transit status."""
    bag = await baggage_service.update_baggage_status(
        db,
        baggage_id,
        status=body.status,
        last_scan_location=body.last_scan_location
    )
    return {"success": True, "data": bag}


@router.delete(
    "/{baggage_id}",
    status_code=200,
    summary="Delete a baggage record",
)
async def delete_baggage(
    baggage_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Delete a baggage record from the tracking system."""
    await baggage_service.delete_baggage(db, baggage_id)
    return {"success": True, "message": "Baggage tracking record deleted successfully"}
