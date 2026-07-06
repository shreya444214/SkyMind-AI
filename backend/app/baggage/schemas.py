"""
Baggage domain — Pydantic schemas.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class BaggageTimelineEvent(BaseModel):
    timestamp: datetime
    location: str
    status: str
    description: str


class BaggageBase(BaseModel):
    tag_number: str = Field(..., examples=["QR789012"])
    booking_id: str = Field(..., examples=["60c72b2f9b1d8e2a3c8b4567"])
    passenger_id: str = Field(..., examples=["60c72b2f9b1d8e2a3c8b4568"])
    flight_id: str = Field(..., examples=["60c72b2f9b1d8e2a3c8b4569"])
    weight_kg: float = Field(..., ge=0.1, examples=[23.5])
    baggage_type: str = Field(default="checked", examples=["checked", "carry_on", "special"])
    status: str = Field(default="checked_in", examples=["checked_in", "loaded", "in_transit", "delivered", "delayed", "lost"])
    last_scan_location: str = Field(..., examples=["Check-in counter"])
    last_scan_time: datetime


class BaggageCreate(BaggageBase):
    pass


class BaggageUpdate(BaseModel):
    tag_number: str | None = None
    booking_id: str | None = None
    passenger_id: str | None = None
    flight_id: str | None = None
    weight_kg: float | None = None
    baggage_type: str | None = None
    status: str | None = None
    last_scan_location: str | None = None
    last_scan_time: datetime | None = None


class BaggageStatusUpdate(BaseModel):
    status: str = Field(..., examples=["loaded", "in_transit", "delivered", "delayed", "lost"])
    last_scan_location: str = Field(..., examples=["Sorting area", "Aircraft hold", "Arrival carousel"])


class BaggageResponse(BaggageBase):
    id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class BaggageListResponse(BaseModel):
    success: bool = True
    data: list[BaggageResponse]
    total: int
    page: int
    limit: int
    pages: int
