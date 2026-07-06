"""
Passengers domain — service layer.
"""

from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.asynchronous.database import AsyncDatabase

from app.core.exceptions import NotFoundError, ValidationError


def _passenger_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB passenger document to a serialisable dict."""
    doc["id"] = str(doc.pop("_id"))
    return doc


def _booking_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB booking document to a serialisable dict for passenger travel history."""
    doc["id"] = str(doc.pop("_id"))
    if "passenger_id" in doc and isinstance(doc["passenger_id"], ObjectId):
        doc["passenger_id"] = str(doc["passenger_id"])
    if "flight_id" in doc and isinstance(doc["flight_id"], ObjectId):
        doc["flight_id"] = str(doc["flight_id"])
    return doc


def _build_filter(
    loyalty_tier: str | None = None,
    search: str | None = None,
) -> dict[str, Any]:
    """Build a MongoDB filter dict for passengers."""
    query: dict[str, Any] = {}
    if loyalty_tier:
        query["loyalty_tier"] = loyalty_tier

    if search:
        search_regex = {"$regex": search, "$options": "i"}
        query["$or"] = [
            {"first_name": search_regex},
            {"last_name": search_regex},
            {"email": search_regex},
            {"passport_number": search_regex},
        ]
    return query


async def get_passengers(
    db: AsyncDatabase,
    *,
    loyalty_tier: str | None = None,
    search: str | None = None,
    page: int = 1,
    limit: int = 20,
) -> dict[str, Any]:
    """List passengers with optional filters and pagination."""
    if page < 1:
        page = 1
    if limit < 1 or limit > 100:
        limit = 20

    query = _build_filter(loyalty_tier, search)
    total = await db.passengers.count_documents(query)
    pages = math.ceil(total / limit) if total else 1
    skip = (page - 1) * limit

    cursor = (
        db.passengers.find(query)
        .sort("created_at", DESCENDING)
        .skip(skip)
        .limit(limit)
    )
    passengers = [_passenger_doc_to_dict(doc) async for doc in cursor]

    return {
        "data": passengers,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


async def get_passenger(db: AsyncDatabase, passenger_id: str) -> dict[str, Any]:
    """Fetch a single passenger by ID along with their travel history."""
    try:
        oid = ObjectId(passenger_id)
    except Exception as exc:
        raise ValidationError(f"Invalid passenger ID format: {exc}") from exc

    passenger_doc = await db.passengers.find_one({"_id": oid})
    if not passenger_doc:
        raise NotFoundError("Passenger", passenger_id)

    passenger = _passenger_doc_to_dict(passenger_doc)

    # Fetch travel history from bookings
    bookings_cursor = db.bookings.find({"passenger_id": oid}).sort("booking_date", DESCENDING)
    travel_history = [_booking_doc_to_dict(b) async for b in bookings_cursor]
    passenger["travel_history"] = travel_history

    return passenger


async def create_passenger(db: AsyncDatabase, data: dict[str, Any]) -> dict[str, Any]:
    """Create a new passenger record."""
    # Check for existing email
    existing = await db.passengers.find_one({"email": data.get("email")})
    if existing:
        raise ValidationError(f"Passenger with email '{data.get('email')}' already exists")

    now = datetime.now(timezone.utc)
    data["created_at"] = now
    data["updated_at"] = now

    result = await db.passengers.insert_one(data)
    data["id"] = str(result.inserted_id)
    data.pop("_id", None)
    return data


async def update_passenger(
    db: AsyncDatabase,
    passenger_id: str,
    data: dict[str, Any],
) -> dict[str, Any]:
    """Partially update a passenger record."""
    try:
        oid = ObjectId(passenger_id)
    except Exception as exc:
        raise ValidationError(f"Invalid passenger ID format: {exc}") from exc

    update_fields = {k: v for k, v in data.items() if v is not None}
    if not update_fields:
        raise ValidationError("No valid fields to update")

    # If updating email, check for uniqueness
    if "email" in update_fields:
        existing = await db.passengers.find_one({"email": update_fields["email"], "_id": {"$ne": oid}})
        if existing:
            raise ValidationError(f"Passenger with email '{update_fields['email']}' already exists")

    update_fields["updated_at"] = datetime.now(timezone.utc)

    result = await db.passengers.find_one_and_update(
        {"_id": oid},
        {"$set": update_fields},
        return_document=True,
    )
    if not result:
        raise NotFoundError("Passenger", passenger_id)

    return await get_passenger(db, passenger_id)


async def delete_passenger(db: AsyncDatabase, passenger_id: str) -> None:
    """Delete a passenger by ID."""
    try:
        oid = ObjectId(passenger_id)
    except Exception as exc:
        raise ValidationError(f"Invalid passenger ID format: {exc}") from exc

    result = await db.passengers.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise NotFoundError("Passenger", passenger_id)
