"""
Customer Feedback domain — service layer.
"""

from __future__ import annotations

import math
from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from pymongo import DESCENDING
from pymongo.asynchronous.database import AsyncDatabase

from app.core.exceptions import NotFoundError, ValidationError


def _feedback_doc_to_dict(doc: dict[str, Any]) -> dict[str, Any]:
    """Convert a MongoDB feedback document to a serialisable dict."""
    doc["id"] = str(doc.pop("_id"))
    if "passenger_id" in doc and isinstance(doc["passenger_id"], ObjectId):
        doc["passenger_id"] = str(doc["passenger_id"])
    if "flight_id" in doc and isinstance(doc["flight_id"], ObjectId):
        doc["flight_id"] = str(doc["flight_id"])
    if "responded_by" in doc and isinstance(doc["responded_by"], ObjectId):
        doc["responded_by"] = str(doc["responded_by"])
    return doc


def _build_filter(
    sentiment: str | None = None,
    rating: int | None = None,
) -> dict[str, Any]:
    """Build a MongoDB filter dict for feedback."""
    query: dict[str, Any] = {}
    if sentiment:
        query["sentiment"] = sentiment.lower()
    if rating is not None:
        query["rating"] = rating
    return query


async def get_feedback_list(
    db: AsyncDatabase,
    *,
    sentiment: str | None = None,
    rating: int | None = None,
    page: int = 1,
    limit: int = 20,
) -> dict[str, Any]:
    """List feedback cards with optional filters and pagination."""
    if page < 1:
        page = 1
    if limit < 1 or limit > 100:
        limit = 20

    query = _build_filter(sentiment, rating)
    total = await db.feedback.count_documents(query)
    pages = math.ceil(total / limit) if total else 1
    skip = (page - 1) * limit

    cursor = (
        db.feedback.find(query)
        .sort("submitted_at", DESCENDING)
        .skip(skip)
        .limit(limit)
    )
    feedback_cards = [_feedback_doc_to_dict(doc) async for doc in cursor]

    return {
        "data": feedback_cards,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }


async def get_feedback(db: AsyncDatabase, feedback_id: str) -> dict[str, Any]:
    """Retrieve a single feedback card by ID."""
    try:
        oid = ObjectId(feedback_id)
    except Exception as exc:
        raise ValidationError(f"Invalid feedback ID format: {exc}") from exc

    doc = await db.feedback.find_one({"_id": oid})
    if not doc:
        raise NotFoundError("Feedback", feedback_id)

    return _feedback_doc_to_dict(doc)


async def create_feedback(db: AsyncDatabase, data: dict[str, Any]) -> dict[str, Any]:
    """Submit a new feedback card."""
    # Convert string IDs to ObjectIds
    for field in ("passenger_id", "flight_id", "responded_by"):
        if field in data and data[field]:
            try:
                data[field] = ObjectId(data[field])
            except Exception:
                pass

    now = datetime.now(timezone.utc)
    data["submitted_at"] = now
    data["created_at"] = now
    data["updated_at"] = now

    result = await db.feedback.insert_one(data)
    data["id"] = str(result.inserted_id)
    data.pop("_id", None)
    return _feedback_doc_to_dict(data)


async def update_feedback(
    db: AsyncDatabase,
    feedback_id: str,
    data: dict[str, Any],
) -> dict[str, Any]:
    """Partially update or reply to feedback."""
    try:
        oid = ObjectId(feedback_id)
    except Exception as exc:
        raise ValidationError(f"Invalid feedback ID format: {exc}") from exc

    update_fields = {k: v for k, v in data.items() if v is not None}
    if not update_fields:
        raise ValidationError("No valid fields to update")

    for field in ("passenger_id", "flight_id", "responded_by"):
        if field in update_fields and update_fields[field]:
            try:
                update_fields[field] = ObjectId(update_fields[field])
            except Exception:
                pass

    update_fields["updated_at"] = datetime.now(timezone.utc)

    result = await db.feedback.find_one_and_update(
        {"_id": oid},
        {"$set": update_fields},
        return_document=True,
    )
    if not result:
        raise NotFoundError("Feedback", feedback_id)

    return _feedback_doc_to_dict(result)


async def delete_feedback(db: AsyncDatabase, feedback_id: str) -> None:
    """Delete a feedback card."""
    try:
        oid = ObjectId(feedback_id)
    except Exception as exc:
        raise ValidationError(f"Invalid feedback ID format: {exc}") from exc

    result = await db.feedback.delete_one({"_id": oid})
    if result.deleted_count == 0:
        raise NotFoundError("Feedback", feedback_id)


async def get_sentiment_aggregations(db: AsyncDatabase, topic: str | None = None) -> dict[str, Any]:
    """Calculate sentiment aggregates (average rating, count, sentiment percentages)."""
    match_stage = {}
    if topic:
        match_stage["topic"] = topic

    pipeline: list[dict[str, Any]] = []
    if match_stage:
        pipeline.append({"$match": match_stage})

    pipeline.append({
        "$group": {
            "_id": None,
            "total_count": {"$sum": 1},
            "avg_rating": {"$avg": "$rating"},
            "positive_count": {"$sum": {"$cond": [{"$eq": ["$sentiment", "positive"]}, 1, 0]}},
            "neutral_count": {"$sum": {"$cond": [{"$eq": ["$sentiment", "neutral"]}, 1, 0]}},
            "negative_count": {"$sum": {"$cond": [{"$eq": ["$sentiment", "negative"]}, 1, 0]}}
        }
    })

    cursor = db.feedback.aggregate(pipeline)
    results = await cursor.to_list(length=1)

    if not results:
        return {
            "total_count": 0,
            "average_rating": 0.0,
            "positive_percentage": 0.0,
            "neutral_percentage": 0.0,
            "negative_percentage": 0.0
        }

    res = results[0]
    total = res["total_count"]
    avg_rating = round(res["avg_rating"] or 0.0, 2)
    pos_pct = round((res["positive_count"] / total) * 100, 2) if total else 0.0
    neu_pct = round((res["neutral_count"] / total) * 100, 2) if total else 0.0
    neg_pct = round((res["negative_count"] / total) * 100, 2) if total else 0.0

    return {
        "total_count": total,
        "average_rating": avg_rating,
        "positive_percentage": pos_pct,
        "neutral_percentage": neu_pct,
        "negative_percentage": neg_pct
    }
