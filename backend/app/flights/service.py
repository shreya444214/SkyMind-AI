"""
Flights domain — service layer.

Business logic for CRUD operations, filtering, pagination, and timeline.
"""

from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.asynchronous.database import AsyncDatabase

from app.core.exceptions import NotFoundError, ValidationError


# ── Helpers ──────────────────────────────────────────────────────────────

def _flight_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB flight document to a serialisable dict."""
    doc["id"] = str(doc.pop("_id"))
    if "aircraft_id" in doc and doc["aircraft_id"] and isinstance(doc["aircraft_id"], ObjectId):
        doc["aircraft_id"] = str(doc["aircraft_id"])
    return doc


def _build_filter(
    status: str | None = None,
    departure: str | None = None,
    arrival: str | None = None,
    date: str | None = None,
) -> dict[str, Any]:
    """Build a MongoDB filter dict from optional query parameters."""
    query: dict[str, Any] = {}
    if status:
        query["status"] = status
    if departure:
        query["departure.airport_code"] = departure.upper()
    if arrival:
        query["arrival.airport_code"] = arrival.upper()
    if date:
        try:
            day = datetime.strptime(date, "%Y-%m-%d").replace(tzinfo=timezone.utc)
            next_day = day.replace(hour=23, minute=59, second=59)
            query["departure.scheduled"] = {"$gte": day, "$lte": next_day}
        except ValueError:
            pass  # silently ignore invalid date format
    return query


# ── Service functions ────────────────────────────────────────────────────

async def get_flights(
    db: AsyncDatabase,
    *,
    status: str | None = None,
    departure: str | None = None,
    arrival: str | None = None,
    date: str | None = None,
    page: int = 1,
    limit: int = 20,
) -> dict[str, Any]:
    """
    List flights with optional filters and pagination.

    Returns a dict with data, total, page, limit, pages.
    """
    if page < 1:
        page = 1
    if limit < 1 or limit > 100:
        limit = 20

    query = _build_filter(status, departure, arrival, date)
    total = await db.flights.count_documents(query)
    pages = math.ceil(total / limit) if total else 1
    skip = (page - 1) * limit

    cursor = (
        db.flights.find(query)
        .sort("departure.scheduled", DESCENDING)
        .skip(skip)
        .limit(limit)
    )
    flights = [_flight_doc_to_dict(doc) async for doc in cursor]

    return {
        "data": flights,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


async def get_flight(db: AsyncDatabase, flight_id: str) -> dict[str, Any]:
    """Fetch a single flight by its ID."""
    try:
        oid = ObjectId(flight_id)
    except Exception as exc:
        raise ValidationError(f"Invalid flight ID format: {exc}") from exc

    doc = await db.flights.find_one({"_id": oid})
    if not doc:
        raise NotFoundError("Flight", flight_id)

    return _flight_doc_to_dict(doc)


async def create_flight(db: AsyncDatabase, data: dict[str, Any]) -> dict[str, Any]:
    """Insert a new flight document."""
    now = datetime.now(timezone.utc)
    data["created_at"] = now
    data["updated_at"] = now

    # Convert nested Pydantic datetimes (already done by .model_dump())
    result = await db.flights.insert_one(data)
    data["id"] = str(result.inserted_id)
    data.pop("_id", None)
    return data


async def update_flight(
    db: AsyncDatabase,
    flight_id: str,
    data: dict[str, Any],
) -> dict[str, Any]:
    """Partially update a flight."""
    try:
        oid = ObjectId(flight_id)
    except Exception as exc:
        raise ValidationError(f"Invalid flight ID format: {exc}") from exc

    # Remove None values
    update_fields = {k: v for k, v in data.items() if v is not None}
    if not update_fields:
        raise ValidationError("No valid fields to update")

    update_fields["updated_at"] = datetime.now(timezone.utc)

    result = await db.flights.find_one_and_update(
        {"_id": oid},
        {"$set": update_fields},
        return_document=True,
    )
    if not result:
        raise NotFoundError("Flight", flight_id)

    return _flight_doc_to_dict(result)


async def delete_flight(db: AsyncDatabase, flight_id: str) -> None:
    """Delete a flight by its ID."""
    try:
        oid = ObjectId(flight_id)
    except Exception as exc:
        raise ValidationError(f"Invalid flight ID format: {exc}") from exc

    result = await db.flights.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise NotFoundError("Flight", flight_id)


async def get_flight_timeline(db: AsyncDatabase, flight_id: str) -> list[dict[str, Any]]:
    """
    Build a timeline of events for a flight.

    In a production system this would query an events collection.
    Here we synthesise it from the flight document's status and timestamps.
    """
    flight = await get_flight(db, flight_id)

    timeline: list[dict[str, Any]] = []

    # Scheduled
    dep_sched = flight.get("departure", {}).get("scheduled")
    if dep_sched:
        ts = dep_sched if isinstance(dep_sched, datetime) else datetime.fromisoformat(str(dep_sched))
        timeline.append({
            "timestamp": ts,
            "event": "Flight scheduled",
            "details": f"Flight {flight.get('flight_number')} scheduled for departure",
        })

    # Gate assignment
    gate = flight.get("departure", {}).get("gate")
    if gate and dep_sched:
        ts = dep_sched if isinstance(dep_sched, datetime) else datetime.fromisoformat(str(dep_sched))
        timeline.append({
            "timestamp": ts,
            "event": "Gate assigned",
            "details": f"Gate {gate} assigned",
        })

    # Status-based events
    status = flight.get("status", "")
    if status in ("boarding", "departed", "in_flight", "landed"):
        timeline.append({
            "timestamp": datetime.now(timezone.utc),
            "event": f"Status: {status.replace('_', ' ').title()}",
            "details": f"Flight is currently {status.replace('_', ' ')}",
        })

    if status == "delayed":
        timeline.append({
            "timestamp": datetime.now(timezone.utc),
            "event": "Flight delayed",
            "details": f"Delayed by {flight.get('delay_minutes', 0)} min — {flight.get('delay_reason', 'N/A')}",
        })

    if status == "cancelled":
        timeline.append({
            "timestamp": datetime.now(timezone.utc),
            "event": "Flight cancelled",
            "details": flight.get("delay_reason", "No reason provided"),
        })

    # Actual departure / arrival
    dep_actual = flight.get("departure", {}).get("actual")
    if dep_actual:
        ts = dep_actual if isinstance(dep_actual, datetime) else datetime.fromisoformat(str(dep_actual))
        timeline.append({
            "timestamp": ts,
            "event": "Departed",
            "details": f"Departed from {flight.get('departure', {}).get('airport_code', '?')}",
        })

    arr_actual = flight.get("arrival", {}).get("actual")
    if arr_actual:
        ts = arr_actual if isinstance(arr_actual, datetime) else datetime.fromisoformat(str(arr_actual))
        timeline.append({
            "timestamp": ts,
            "event": "Landed",
            "details": f"Landed at {flight.get('arrival', {}).get('airport_code', '?')}",
        })

    # Sort chronologically
    timeline.sort(key=lambda e: e["timestamp"])
    return timeline
