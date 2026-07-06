"""
Customer Feedback domain — API router.
"""

from __future__ import annotations

from typing import Any
from fastapi import APIRouter, Depends, Query
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.feedback import service as feedback_service
from app.feedback.schemas import FeedbackCreate, FeedbackResponse, FeedbackUpdate, SentimentSummaryResponse

router = APIRouter(prefix="/api/v1/feedback", tags=["Customer Feedback"])

# Reusable role checker for admin, support, and ops_manager roles
_authorized_users = RoleChecker([
    "admin", "customer_support", "support",
    "operations_manager", "ops_manager"
])


@router.get(
    "",
    summary="List feedback cards with filters and pagination",
)
async def list_feedback(
    sentiment: str | None = Query(None, description="Filter by sentiment (positive, neutral, negative)"),
    rating: int | None = Query(None, ge=1, le=5, description="Filter by exact rating (1-5)"),
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a paginated, filterable list of customer feedback."""
    result = await feedback_service.get_feedback_list(
        db,
        sentiment=sentiment,
        rating=rating,
        page=page,
        limit=limit,
    )
    return {"success": True, **result}


@router.get(
    "/sentiment-aggregations",
    response_model=dict,
    summary="Get sentiment aggregations and average ratings",
)
async def get_sentiment_summary(
    topic: str | None = Query(None, description="Filter summary statistics by specific topic"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return aggregations including positive/neutral/negative percentage ratios and average rating."""
    summary = await feedback_service.get_sentiment_aggregations(db, topic=topic)
    return {"success": True, "data": summary}


@router.get(
    "/{feedback_id}",
    response_model=dict,
    summary="Get a feedback card by ID",
)
async def get_feedback(
    feedback_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Retrieve detailed details of a feedback record."""
    feedback = await feedback_service.get_feedback(db, feedback_id)
    return {"success": True, "data": feedback}


@router.post(
    "",
    status_code=201,
    summary="Submit a new feedback card",
)
async def create_feedback(
    body: FeedbackCreate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Submit a customer feedback card (rating, review text, etc.)."""
    data = body.model_dump(mode="json")
    feedback = await feedback_service.create_feedback(db, data)
    return {"success": True, "data": feedback}


@router.put(
    "/{feedback_id}",
    summary="Update or reply to a feedback card",
)
async def update_feedback(
    feedback_id: str,
    body: FeedbackUpdate,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Partially update feedback fields or record an official customer support response/reply."""
    data = body.model_dump(mode="json", exclude_unset=True)
    feedback = await feedback_service.update_feedback(db, feedback_id, data)
    return {"success": True, "data": feedback}


@router.delete(
    "/{feedback_id}",
    status_code=200,
    summary="Delete a feedback card",
)
async def delete_feedback(
    feedback_id: str,
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Delete a feedback record from the system."""
    await feedback_service.delete_feedback(db, feedback_id)
    return {"success": True, "message": "Feedback card deleted successfully"}
