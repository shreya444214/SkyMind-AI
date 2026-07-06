"""
Customer Feedback domain — Pydantic schemas.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class FeedbackBase(BaseModel):
    passenger_id: str = Field(..., examples=["60c72b2f9b1d8e2a3c8b4568"])
    flight_id: str = Field(..., examples=["60c72b2f9b1d8e2a3c8b4569"])
    rating: int = Field(..., ge=1, le=5, examples=[5])
    review: str = Field(..., examples=["The service was fantastic and the food was delicious."])
    topic: str = Field(default="service", examples=["service", "baggage", "delay", "food", "comfort"])
    sentiment: str = Field(default="neutral", examples=["positive", "neutral", "negative"])
    cabin_class: str = Field(default="economy", examples=["economy", "business", "first"])
    would_recommend: bool = Field(default=True)
    response_text: str | None = Field(default=None, examples=["Thank you for your feedback. We look forward to welcoming you again."])
    responded_by: str | None = Field(default=None, examples=["60c72b2f9b1d8e2a3c8b4560"])
    responded_at: datetime | None = None


class FeedbackCreate(FeedbackBase):
    pass


class FeedbackUpdate(BaseModel):
    rating: int | None = None
    review: str | None = None
    topic: str | None = None
    sentiment: str | None = None
    cabin_class: str | None = None
    would_recommend: bool | None = None
    response_text: str | None = None
    responded_by: str | None = None
    responded_at: datetime | None = None


class FeedbackResponse(FeedbackBase):
    id: str
    submitted_at: datetime | None = None
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class SentimentSummaryResponse(BaseModel):
    total_count: int
    average_rating: float
    positive_percentage: float
    neutral_percentage: float
    negative_percentage: float


class FeedbackListResponse(BaseModel):
    success: bool = True
    data: list[FeedbackResponse]
    total: int
    page: int
    limit: int
    pages: int
