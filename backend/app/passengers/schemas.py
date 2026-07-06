"""
Passengers domain — Pydantic schemas.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class PassengerBase(BaseModel):
    first_name: str = Field(..., examples=["John"])
    last_name: str = Field(..., examples=["Doe"])
    email: str = Field(..., examples=["john.doe@example.com"])
    phone: str = Field(..., examples=["+1234567890"])
    passport_number: str = Field(..., examples=["L8901234"])
    nationality: str = Field(..., examples=["American"])
    date_of_birth: datetime = Field(..., examples=["1990-01-01T00:00:00Z"])
    gender: str = Field(..., examples=["male"])
    loyalty_tier: str = Field(default="Bronze", examples=["Bronze"])
    loyalty_miles: int = Field(default=0, ge=0)
    loyalty_id: str | None = Field(default=None, examples=["QR12345678"])
    total_flights: int = Field(default=0, ge=0)
    total_spend: float = Field(default=0.0, ge=0.0)
    preferred_class: str = Field(default="economy", examples=["economy"])
    special_requirements: str | None = Field(default=None, examples=["Vegetarian meal"])


class PassengerCreate(PassengerBase):
    pass


class PassengerUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    phone: str | None = None
    passport_number: str | None = None
    nationality: str | None = None
    date_of_birth: datetime | None = None
    gender: str | None = None
    loyalty_tier: str | None = None
    loyalty_miles: int | None = None
    loyalty_id: str | None = None
    total_flights: int | None = None
    total_spend: float | None = None
    preferred_class: str | None = None
    special_requirements: str | None = None


class PassengerResponse(PassengerBase):
    id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class PassengerBookingHistory(BaseModel):
    id: str
    booking_reference: str
    flight_id: str
    flight_number: str
    cabin_class: str
    seat_number: str | None = None
    status: str
    booking_date: datetime

    model_config = {"from_attributes": True}


class PassengerDetailResponse(PassengerResponse):
    travel_history: list[PassengerBookingHistory] = []


class PassengerListResponse(BaseModel):
    success: bool = True
    data: list[PassengerResponse]
    total: int
    page: int
    limit: int
    pages: int
