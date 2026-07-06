"""
Crew domain — API router.
"""

from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Depends, Query
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.crew import service as crew_service
from app.crew.schemas import CrewCreate, CrewResponse, CrewUpdate, CrewStatusUpdate

router = APIRouter(prefix="/api/v1/crew", tags=["Crew"])

# Reusable role checker for admin and ops_manager roles
_authorized_users = RoleChecker(["admin", "operations_manager", "ops_manager"])


@router.get(
    "",
    summary="List crew registry with filters and pagination",
)
async def list_crew(
    role: str | None = Query(None, description="Filter by role (pilot, cabin_crew)"),
    status: str | None = Query(None, description="Filter by status (available, on_duty, off_duty, on_leave)"),
    availability: bool | None = Query(None, description="Filter by availability (True = available, False = others)"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a paginated, filterable list of crew members."""
    result = await crew_service.get_crew(
        db,
        role=role,
        status=status,
        availability=availability,
        page=page,
        limit=limit,
    )
    return {"success": True, **result}


@router.get(
    "/{crew_id}",
    response_model=dict,
    summary="Get a crew member by ID",
)
async def get_crew_member(
    crew_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Retrieve detailed information of a crew member."""
    crew = await crew_service.get_crew_member(db, crew_id)
    return {"success": True, "data": crew}


@router.post(
    "",
    status_code=201,
    summary="Register a new crew member",
)
async def create_crew_member(
    body: CrewCreate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Register a new crew member in the registry."""
    data = body.model_dump(mode="json")
    crew = await crew_service.create_crew_member(db, data)
    return {"success": True, "data": crew}


@router.put(
    "/{crew_id}",
    summary="Update crew member details",
)
async def update_crew_member(
    crew_id: str,
    body: CrewUpdate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Partially update a crew member's profile."""
    data = body.model_dump(mode="json", exclude_unset=True)
    crew = await crew_service.update_crew_member(db, crew_id, data)
    return {"success": True, "data": crew}


@router.put(
    "/{crew_id}/status",
    summary="Update crew member status",
)
async def update_crew_status(
    crew_id: str,
    body: CrewStatusUpdate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Update status for a crew member (e.g. available, on_duty, off_duty, on_leave)."""
    crew = await crew_service.update_crew_status(db, crew_id, body.status)
    return {"success": True, "data": crew}


@router.get(
    "/{crew_id}/schedule",
    summary="Get crew duty schedule",
)
async def get_crew_schedule(
    crew_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Retrieve duty schedule for a specific crew member."""
    schedule = await crew_service.get_crew_duty_schedules(db, crew_id)
    return {"success": True, "data": schedule}


@router.delete(
    "/{crew_id}",
    status_code=200,
    summary="Delete a crew member record",
)
async def delete_crew_member(
    crew_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Delete a crew member from the registry."""
    await crew_service.delete_crew_member(db, crew_id)
    return {"success": True, "message": "Crew member record deleted successfully"}
