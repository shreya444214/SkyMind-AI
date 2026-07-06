"""
Baggage domain — service layer.
"""

from __future__ import annotations

import math
from datetime import datetime, timezone, timedelta
from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.asynchronous.database import AsyncDatabase

from app.core.exceptions import NotFoundError, ValidationError


def _baggage_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB baggage document to a serialisable dict."""
    doc["id"] = str(doc.pop("_id"))
    if "booking_id" in doc and isinstance(doc["booking_id"], ObjectId):
        doc["booking_id"] = str(doc["booking_id"])
    if "passenger_id" in doc and isinstance(doc["passenger_id"], ObjectId):
        doc["passenger_id"] = str(doc["passenger_id"])
    if "flight_id" in doc and isinstance(doc["flight_id"], ObjectId):
        doc["flight_id"] = str(doc["flight_id"])
    return doc


def _build_filter(
    tag: str | None = None,
    status: str | None = None,
    flight_id: str | None = None,
) -> dict[str, Any]:
    """Build a MongoDB filter dict for baggage."""
    query: dict[str, Any] = {}
    if tag:
        # Search by exact tag or tag suffix/prefix
        query["tag_number"] = tag.upper()
    if status:
        query["status"] = status
    if flight_id:
        try:
            query["flight_id"] = ObjectId(flight_id)
        except Exception:
            query["flight_id"] = flight_id
    return query


async def get_baggage_list(
    db: AsyncDatabase,
    *,
    tag: str | None = None,
    status: str | None = None,
    flight_id: str | None = None,
    page: int = 1,
    limit: int = 20,
) -> dict[str, Any]:
    """List baggage with optional filters and pagination."""
    if page < 1:
        page = 1
    if limit < 1 or limit > 100:
        limit = 20

    query = _build_filter(tag, status, flight_id)
    total = await db.baggage.count_documents(query)
    pages = math.ceil(total / limit) if total else 1
    skip = (page - 1) * limit

    cursor = (
        db.baggage.find(query)
        .sort("created_at", DESCENDING)
        .skip(skip)
        .limit(limit)
    )
    bags = [_baggage_doc_to_dict(doc) async for doc in cursor]

    return {
        "data": bags,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


async def get_baggage(db: AsyncDatabase, baggage_id: str) -> dict[str, Any]:
    """Fetch a single baggage record by ID."""
    try:
        oid = ObjectId(baggage_id)
    except Exception as exc:
        raise ValidationError(f"Invalid baggage ID format: {exc}") from exc

    doc = await db.baggage.find_one({"_id": oid})
    if not doc:
        raise NotFoundError("Baggage", baggage_id)

    return _baggage_doc_to_dict(doc)


async def create_baggage(db: AsyncDatabase, data: dict[str, Any]) -> dict[str, Any]:
    """Create a new baggage record."""
    # Convert string IDs to ObjectIds
    for field in ("booking_id", "passenger_id", "flight_id"):
        if field in data and data[field]:
            try:
                data[field] = ObjectId(data[field])
            except Exception:
                pass  # Keep as string if not a valid ObjectId

    # Verify unique tag number
    existing = await db.baggage.find_one({"tag_number": data.get("tag_number")})
    if existing:
        raise ValidationError(f"Baggage with tag number '{data.get('tag_number')}' already exists")

    now = datetime.now(timezone.utc)
    data["created_at"] = now
    data["updated_at"] = now
    if "last_scan_time" not in data or not data["last_scan_time"]:
        data["last_scan_time"] = now

    result = await db.baggage.insert_one(data)
    data["id"] = str(result.inserted_id)
    data.pop("_id", None)
    return _baggage_doc_to_dict(data)


async def update_baggage(
    db: AsyncDatabase,
    baggage_id: str,
    data: dict[str, Any],
) -> dict[str, Any]:
    """Partially update a baggage record."""
    try:
        oid = ObjectId(baggage_id)
    except Exception as exc:
        raise ValidationError(f"Invalid baggage ID format: {exc}") from exc

    update_fields = {k: v for k, v in data.items() if v is not None}
    if not update_fields:
        raise ValidationError("No valid fields to update")

    # Convert IDs to ObjectIds
    for field in ("booking_id", "passenger_id", "flight_id"):
        if field in update_fields and update_fields[field]:
            try:
                update_fields[field] = ObjectId(update_fields[field])
            except Exception:
                pass

    if "tag_number" in update_fields:
        existing = await db.baggage.find_one({"tag_number": update_fields["tag_number"], "_id": {"$ne": oid}})
        if existing:
            raise ValidationError(f"Baggage with tag number '{update_fields['tag_number']}' already exists")

    update_fields["updated_at"] = datetime.now(timezone.utc)

    result = await db.baggage.find_one_and_update(
        {"_id": oid},
        {"$set": update_fields},
        return_document=True,
    )
    if not result:
        raise NotFoundError("Baggage", baggage_id)

    return _baggage_doc_to_dict(result)


async def update_baggage_status(
    db: AsyncDatabase,
    baggage_id: str,
    status: str,
    last_scan_location: str,
) -> dict[str, Any]:
    """Update status and location of a bag with scan timestamp."""
    now = datetime.now(timezone.utc)
    return await update_baggage(
        db,
        baggage_id,
        {
            "status": status,
            "last_scan_location": last_scan_location,
            "last_scan_time": now
        }
    )


async def delete_baggage(db: AsyncDatabase, baggage_id: str) -> None:
    """Delete a baggage record."""
    try:
        oid = ObjectId(baggage_id)
    except Exception as exc:
        raise ValidationError(f"Invalid baggage ID format: {exc}") from exc

    result = await db.baggage.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise NotFoundError("Baggage", baggage_id)


async def get_baggage_timeline(db: AsyncDatabase, baggage_id: str) -> list[dict[str, Any]]:
    """Get a timeline history of scan events for a bag."""
    bag = await get_baggage(db, baggage_id)
    created_at = bag.get("created_at")
    if isinstance(created_at, str):
        created_at = datetime.fromisoformat(created_at.replace("Z", "+00:00"))
        
    last_scan_time = bag.get("last_scan_time")
    if isinstance(last_scan_time, str):
        last_scan_time = datetime.fromisoformat(last_scan_time.replace("Z", "+00:00"))

    events = []
    
    # 1. Checked-in (Always first)
    events.append({
        "timestamp": created_at,
        "location": "Check-in counter",
        "status": "checked_in",
        "description": "Baggage checked in and tagged."
    })
    
    # 2. Loaded (If loaded, in_transit, or delivered)
    status = bag.get("status")
    if status in ("loaded", "in_transit", "delivered"):
        events.append({
            "timestamp": created_at + timedelta(minutes=15),
            "location": "Sorting area",
            "status": "loaded",
            "description": "Baggage sorted and loaded into airline container."
        })
        
    # 3. In Transit (If in_transit or delivered)
    if status in ("in_transit", "delivered"):
        events.append({
            "timestamp": created_at + timedelta(minutes=45),
            "location": "Aircraft hold",
            "status": "in_transit",
            "description": "Baggage loaded onto the aircraft hold and in transit."
        })
        
    # 4. Final state scan (delivered, delayed, lost, etc.)
    if status not in ("checked_in", "loaded", "in_transit"):
        desc_map = {
            "delivered": "Baggage delivered to arrival carousel.",
            "delayed": "Baggage delayed at transit location.",
            "lost": "Baggage reported lost.",
            "found": "Baggage located and stored in holding area."
        }
        events.append({
            "timestamp": last_scan_time,
            "location": bag.get("last_scan_location", "Arrival Airport"),
            "status": status,
            "description": desc_map.get(status, f"Baggage status updated to {status}.")
        })
        
    # Sort chronologically
    events.sort(key=lambda e: e["timestamp"])
    return events
