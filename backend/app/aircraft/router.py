"""
Aircraft domain — API router.
"""

from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Depends, Query
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.aircraft import service as aircraft_service
from app.aircraft.schemas import AircraftCreate, AircraftResponse, AircraftUpdate, AircraftDetailResponse

router = APIRouter(prefix="/api/v1/aircraft", tags=["Aircraft"])

# Reusable role checker for admin, ops_manager, and maintenance staff
_authorized_users = RoleChecker([
    "admin", "operations_manager", "ops_manager",
    "maintenance_engineer", "maint"
])


@router.get(
    "",
    summary="List aircraft fleet with filters and pagination",
)
async def list_aircraft(
    model: str | None = Query(None, description="Filter by aircraft model/type (e.g. A350-900)"),
    status: str | None = Query(None, description="Filter by status (e.g. active, maintenance)"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a paginated, filterable list of all aircraft in the fleet."""
    result = await aircraft_service.get_aircraft_list(
        db,
        model=model,
        status=status,
        page=page,
        limit=limit,
    )
    return {"success": True, **result}


@router.get(
    "/{aircraft_id}",
    response_model=dict,
    summary="Get aircraft lifecycle details and wear stats by ID",
)
async def get_aircraft(
    aircraft_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Retrieve detailed airframe health stats, wear indicators, maintenance logs, and active alerts."""
    aircraft = await aircraft_service.get_aircraft_detail(db, aircraft_id)
    return {"success": True, "data": aircraft}


@router.post(
    "",
    status_code=201,
    summary="Register a new aircraft in the fleet",
)
async def create_aircraft(
    body: AircraftCreate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Add a new aircraft to the registry (fleet management)."""
    data = body.model_dump(mode="json")
    aircraft = await aircraft_service.create_aircraft(db, data)
    return {"success": True, "data": aircraft}


@router.put(
    "/{aircraft_id}",
    summary="Update aircraft specifications or stats",
)
async def update_aircraft(
    aircraft_id: str,
    body: AircraftUpdate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Partially update an aircraft's details or flight records."""
    data = body.model_dump(mode="json", exclude_unset=True)
    aircraft = await aircraft_service.update_aircraft(db, aircraft_id, data)
    return {"success": True, "data": aircraft}


@router.delete(
    "/{aircraft_id}",
    status_code=200,
    summary="Deregister/remove an aircraft from the fleet",
)
async def delete_aircraft(
    aircraft_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Remove an aircraft record from the fleet register."""
    await aircraft_service.delete_aircraft(db, aircraft_id)
    return {"success": True, "message": "Aircraft removed from the registry successfully"}
