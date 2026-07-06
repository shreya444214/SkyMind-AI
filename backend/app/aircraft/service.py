"""
Aircraft domain — service layer.
"""

from __future__ import annotations

import math
from datetime import datetime, timezone, timedelta
from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.asynchronous.database import AsyncDatabase

from app.core.exceptions import NotFoundError, ValidationError


def _aircraft_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB aircraft document to a serialisable dict."""
    doc["id"] = str(doc.pop("_id"))
    return doc


def _calculate_wear_indicators(flight_hours: int, cycles: int) -> dict[str, float]:
    """Dynamically compute wear indicators based on flight hours and cycles."""
    engine_wear = min(100.0, round((flight_hours / 20000.0) * 100, 2))
    structural_wear = min(100.0, round((cycles / 8000.0) * 100, 2))
    landing_gear_wear = min(100.0, round((cycles / 6000.0) * 100, 2))
    
    overall_health_score = max(0.0, round(100.0 - (engine_wear + structural_wear + landing_gear_wear) / 3.0, 2))
    
    return {
        "engine_wear": engine_wear,
        "structural_wear": structural_wear,
        "landing_gear_wear": landing_gear_wear,
        "overall_health_score": overall_health_score,
    }


def _generate_alerts(aircraft: dict[str, Any], health: dict[str, float]) -> list[str]:
    """Generate maintenance and health alerts for the aircraft."""
    alerts = []
    
    # Check if maintenance is due soon or overdue
    now = datetime.now(timezone.utc)
    next_due = aircraft.get("next_maintenance_due")
    if next_due:
        if isinstance(next_due, str):
            next_due = datetime.fromisoformat(next_due.replace("Z", "+00:00"))
        
        if next_due < now:
            alerts.append("MAINTENANCE_OVERDUE: Scheduled maintenance window has passed.")
        elif next_due < now + timedelta(days=15):
            alerts.append("MAINTENANCE_DUE_SOON: Scheduled maintenance is required within 15 days.")
            
    # Check health score
    if health["overall_health_score"] < 75.0:
        alerts.append("HIGH_WEAR_WARNING: Aircraft overall health score is low. Inspect airframe.")
        
    if aircraft.get("status") == "maintenance":
        alerts.append("AIRCRAFT_IN_MAINTENANCE: Airframe is currently grounded for service.")
        
    return alerts


def _build_filter(
    model: str | None = None,
    status: str | None = None,
) -> dict[str, Any]:
    """Build a MongoDB filter dict for aircraft."""
    query: dict[str, Any] = {}
    if model:
        # In the DB, the model is stored in the 'type' field
        query["type"] = model
    if status:
        query["status"] = status
    return query


async def get_aircraft_list(
    db: AsyncDatabase,
    *,
    model: str | None = None,
    status: str | None = None,
    page: int = 1,
    limit: int = 20,
) -> dict[str, Any]:
    """List aircraft/airframes with optional filters and pagination."""
    if page < 1:
        page = 1
    if limit < 1 or limit > 100:
        limit = 20

    query = _build_filter(model, status)
    total = await db.aircraft.count_documents(query)
    pages = math.ceil(total / limit) if total else 1
    skip = (page - 1) * limit

    cursor = (
        db.aircraft.find(query)
        .sort("registration", 1)
        .skip(skip)
        .limit(limit)
    )
    aircraft_list = [_aircraft_doc_to_dict(doc) async for doc in cursor]

    return {
        "data": aircraft_list,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


async def get_aircraft_detail(db: AsyncDatabase, aircraft_id: str) -> dict[str, Any]:
    """Fetch lifecycle, health stats, and history for a single airframe."""
    try:
        oid = ObjectId(aircraft_id)
    except Exception as exc:
        raise ValidationError(f"Invalid aircraft ID format: {exc}") from exc

    doc = await db.aircraft.find_one({"_id": oid})
    if not doc:
        raise NotFoundError("Aircraft", aircraft_id)

    aircraft = _aircraft_doc_to_dict(doc)
    
    # Calculate wear indicators
    wear = _calculate_wear_indicators(
        flight_hours=aircraft.get("flight_hours", 0),
        cycles=aircraft.get("cycles", 0)
    )
    aircraft["wear_indicators"] = wear
    
    # Generate alerts
    aircraft["alerts"] = _generate_alerts(aircraft, wear)

    return aircraft


async def create_aircraft(db: AsyncDatabase, data: dict[str, Any]) -> dict[str, Any]:
    """Register a new aircraft in the fleet."""
    existing = await db.aircraft.find_one({"registration": data.get("registration")})
    if existing:
        raise ValidationError(f"Aircraft with registration '{data.get('registration')}' already exists")

    now = datetime.now(timezone.utc)
    data["created_at"] = now
    data["updated_at"] = now
    if "maintenance_history" not in data:
        data["maintenance_history"] = []

    result = await db.aircraft.insert_one(data)
    data["id"] = str(result.inserted_id)
    data.pop("_id", None)
    return data


async def update_aircraft(
    db: AsyncDatabase,
    aircraft_id: str,
    data: dict[str, Any],
) -> dict[str, Any]:
    """Partially update aircraft details."""
    try:
        oid = ObjectId(aircraft_id)
    except Exception as exc:
        raise ValidationError(f"Invalid aircraft ID format: {exc}") from exc

    update_fields = {k: v for k, v in data.items() if v is not None}
    if not update_fields:
        raise ValidationError("No valid fields to update")

    # If updating registration, verify uniqueness
    if "registration" in update_fields:
        existing = await db.aircraft.find_one({"registration": update_fields["registration"], "_id": {"$ne": oid}})
        if existing:
            raise ValidationError(f"Aircraft with registration '{update_fields['registration']}' already exists")

    update_fields["updated_at"] = datetime.now(timezone.utc)

    result = await db.aircraft.find_one_and_update(
        {"_id": oid},
        {"$set": update_fields},
        return_document=True,
    )
    if not result:
        raise NotFoundError("Aircraft", aircraft_id)

    return await get_aircraft_detail(db, aircraft_id)


async def delete_aircraft(db: AsyncDatabase, aircraft_id: str) -> None:
    """Delete an aircraft from the database."""
    try:
        oid = ObjectId(aircraft_id)
    except Exception as exc:
        raise ValidationError(f"Invalid aircraft ID format: {exc}") from exc

    result = await db.aircraft.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise NotFoundError("Aircraft", aircraft_id)
