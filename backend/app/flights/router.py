"""
Flights domain — API router.

All flight routes are mounted under /api/v1/flights.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends, Query
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.flights import service as flight_service
from app.flights import live_service
from app.flights.schemas import FlightCreate, FlightResponse, FlightUpdate

router = APIRouter(prefix="/api/v1/flights", tags=["Flights"])

# Reusable role checkers
_admin_or_ops = RoleChecker(["admin", "operations_manager"])

# ── Live Global ADS-B Aircraft Tracking ─────────────────────────────────

@router.get(
    "/live",
    summary="Get live global aircraft tracking positions worldwide",
)
async def get_live_flights() -> dict[str, Any]:
    """Return live aircraft state vectors with global positions, speed, heading, and altitude."""
    live_data = await live_service.fetch_live_opensky_flights()
    return {"success": True, "count": len(live_data), "data": live_data}


# ── Live Aviation Weather & Flight Safety Index ─────────────────────────

@router.get(
    "/weather/live",
    summary="Get live METAR & flight safety assessment index for an airport",
)
async def get_live_weather(
    airport: str = Query("DOH", description="3-letter airport IATA code, e.g. DOH, DXB, LHR, JFK, SIN, DEL")
) -> dict[str, Any]:
    """Return real-time METAR weather conditions and Flight Safety Index (Good / Caution / Disruption)."""
    weather_info = await live_service.fetch_live_airport_weather(airport)
    return {"success": True, "data": weather_info}


# ── List flights ─────────────────────────────────────────────────────────

@router.get(
    "",
    summary="List flights with filters and pagination",
)
async def list_flights(
    status: str | None = Query(None, description="Filter by status"),
    departure: str | None = Query(None, description="Departure airport code"),
    arrival: str | None = Query(None, description="Arrival airport code"),
    date: str | None = Query(None, description="Date (YYYY-MM-DD)"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    _current_user: dict[str, Any] = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a paginated, filterable list of flights."""
    result = await flight_service.get_flights(
        db,
        status=status,
        departure=departure,
        arrival=arrival,
        date=date,
        page=page,
        limit=limit,
    )
    return {"success": True, **result}


# ── Get single flight ───────────────────────────────────────────────────

@router.get(
    "/{flight_id}",
    response_model=dict,
    summary="Get a flight by ID",
)
async def get_flight(
    flight_id: str,
    _current_user: dict[str, Any] = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Retrieve a single flight's full details."""
    flight = await flight_service.get_flight(db, flight_id)
    return {"success": True, "data": flight}


# ── Create flight ───────────────────────────────────────────────────────

@router.post(
    "",
    status_code=201,
    summary="Create a new flight",
)
async def create_flight(
    body: FlightCreate,
    _current_user: dict[str, Any] = Depends(_admin_or_ops),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Create a new flight (admin / operations_manager only)."""
    data = body.model_dump(mode="json")
    flight = await flight_service.create_flight(db, data)
    return {"success": True, "data": flight}


# ── Update flight ───────────────────────────────────────────────────────

@router.put(
    "/{flight_id}",
    summary="Update a flight",
)
async def update_flight(
    flight_id: str,
    body: FlightUpdate,
    _current_user: dict[str, Any] = Depends(_admin_or_ops),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Partially update a flight (admin / operations_manager only)."""
    data = body.model_dump(mode="json", exclude_unset=True)
    flight = await flight_service.update_flight(db, flight_id, data)
    return {"success": True, "data": flight}


# ── Delete flight ───────────────────────────────────────────────────────

@router.delete(
    "/{flight_id}",
    status_code=200,
    summary="Delete a flight",
)
async def delete_flight(
    flight_id: str,
    _current_user: dict[str, Any] = Depends(_admin_or_ops),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Delete a flight (admin / operations_manager only)."""
    await flight_service.delete_flight(db, flight_id)
    return {"success": True, "message": "Flight deleted successfully"}


# ── Flight timeline ─────────────────────────────────────────────────────

@router.get(
    "/{flight_id}/timeline",
    summary="Get flight event timeline",
)
async def get_flight_timeline(
    flight_id: str,
    _current_user: dict[str, Any] = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a chronological timeline of events for a flight."""
    timeline = await flight_service.get_flight_timeline(db, flight_id)
    return {"success": True, "data": timeline}
