"""
Passengers domain — API router.
"""

from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Depends, Query
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.passengers import service as passenger_service
from app.passengers.schemas import PassengerCreate, PassengerResponse, PassengerUpdate, PassengerDetailResponse

router = APIRouter(prefix="/api/v1/passengers", tags=["Passengers"])

# Reusable role checker for admin, support, and ops_manager roles
_authorized_users = RoleChecker(["admin", "customer_support", "support", "operations_manager", "ops_manager"])


@router.get(
    "",
    summary="List passengers with filters and pagination",
)
async def list_passengers(
    loyalty_tier: str | None = Query(None, description="Filter by loyalty tier"),
    search: str | None = Query(None, description="Search by name, passport, or email"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a paginated, filterable list of passengers."""
    result = await passenger_service.get_passengers(
        db,
        loyalty_tier=loyalty_tier,
        search=search,
        page=page,
        limit=limit,
    )
    return {"success": True, **result}


@router.get(
    "/{passenger_id}",
    response_model=dict,
    summary="Get a passenger by ID (with travel history)",
)
async def get_passenger(
    passenger_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Retrieve detailed passenger details including their booking history."""
    passenger = await passenger_service.get_passenger(db, passenger_id)
    return {"success": True, "data": passenger}


@router.post(
    "",
    status_code=201,
    summary="Create a new passenger",
)
async def create_passenger(
    body: PassengerCreate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Create a new passenger record."""
    data = body.model_dump(mode="json")
    passenger = await passenger_service.create_passenger(db, data)
    return {"success": True, "data": passenger}


@router.put(
    "/{passenger_id}",
    summary="Update passenger details",
)
async def update_passenger(
    passenger_id: str,
    body: PassengerUpdate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Partially update a passenger's details."""
    data = body.model_dump(mode="json", exclude_unset=True)
    passenger = await passenger_service.update_passenger(db, passenger_id, data)
    return {"success": True, "data": passenger}


@router.delete(
    "/{passenger_id}",
    status_code=200,
    summary="Delete a passenger record",
)
async def delete_passenger(
    passenger_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Delete a passenger record from the system."""
    await passenger_service.delete_passenger(db, passenger_id)
    return {"success": True, "message": "Passenger record deleted successfully"}
