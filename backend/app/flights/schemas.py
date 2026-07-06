"""
Flights domain — Pydantic schemas for flight management.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum
from typing import Any

from pydantic import BaseModel, Field


# ── Enums ────────────────────────────────────────────────────────────────

class FlightStatus(str, Enum):
    """All possible flight statuses."""

    SCHEDULED = "scheduled"
    BOARDING = "boarding"
    DEPARTED = "departed"
    IN_FLIGHT = "in_flight"
    LANDED = "landed"
    CANCELLED = "cancelled"
    DELAYED = "delayed"


# ── Nested models ────────────────────────────────────────────────────────

class AirportPoint(BaseModel):
    """Departure or arrival point details."""

    airport_code: str = Field(..., min_length=3, max_length=4, examples=["DOH"])
    airport_name: str = Field(..., examples=["Hamad International Airport"])
    gate: str | None = Field(None, examples=["A12"])
    terminal: str | None = Field(None, examples=["1"])
    scheduled: datetime
    actual: datetime | None = None


# ── Request / Response schemas ───────────────────────────────────────────

class FlightBase(BaseModel):
    """Shared fields between create and response."""

    flight_number: str = Field(..., examples=["QR101"])
    airline: str = Field(default="Qatar Airways", examples=["Qatar Airways"])
    aircraft_id: str | None = None
    departure: AirportPoint
    arrival: AirportPoint
    status: FlightStatus = FlightStatus.SCHEDULED
    delay_minutes: int = 0
    delay_reason: str | None = None
    passengers_count: int = Field(default=0, ge=0)
    capacity: int = Field(default=300, ge=1)


class FlightCreate(FlightBase):
    """Schema for creating a new flight."""

    pass


class FlightUpdate(BaseModel):
    """Schema for partial flight updates — all fields optional."""

    flight_number: str | None = None
    airline: str | None = None
    aircraft_id: str | None = None
    departure: AirportPoint | None = None
    arrival: AirportPoint | None = None
    status: FlightStatus | None = None
    delay_minutes: int | None = None
    delay_reason: str | None = None
    passengers_count: int | None = None
    capacity: int | None = None


class FlightResponse(FlightBase):
    """Flight as returned by the API."""

    id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class FlightTimelineEvent(BaseModel):
    """A single event in a flight's timeline."""

    timestamp: datetime
    event: str
    details: str | None = None


class FlightListResponse(BaseModel):
    """Paginated flight list."""

    success: bool = True
    data: list[FlightResponse]
    total: int
    page: int
    limit: int
    pages: int
