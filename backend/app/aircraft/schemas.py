"""
Aircraft domain — Pydantic schemas.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class MaintenanceHistoryItem(BaseModel):
    date: datetime
    type: str
    description: str


class WearIndicators(BaseModel):
    engine_wear: float = Field(..., description="Engine wear percentage (0-100)")
    structural_wear: float = Field(..., description="Structural wear percentage (0-100)")
    landing_gear_wear: float = Field(..., description="Landing gear wear percentage (0-100)")
    overall_health_score: float = Field(..., description="Overall health score (0-100)")


class AircraftBase(BaseModel):
    registration: str = Field(..., examples=["A7-ALA"])
    type: str = Field(..., examples=["A350-900"])
    capacity: int = Field(..., ge=1, examples=[283])
    range_nm: int = Field(..., ge=1, examples=[8100])
    airline: str = Field(default="Qatar Airways", examples=["Qatar Airways"])
    status: str = Field(default="active", examples=["active", "maintenance"])
    flight_hours: int = Field(default=0, ge=0)
    cycles: int = Field(default=0, ge=0)
    year_manufactured: int = Field(..., ge=1900)
    last_maintenance: datetime
    next_maintenance_due: datetime


class AircraftCreate(AircraftBase):
    maintenance_history: list[MaintenanceHistoryItem] = Field(default_factory=list)


class AircraftUpdate(BaseModel):
    registration: str | None = None
    type: str | None = None
    capacity: int | None = None
    range_nm: int | None = None
    airline: str | None = None
    status: str | None = None
    flight_hours: int | None = None
    cycles: int | None = None
    year_manufactured: int | None = None
    last_maintenance: datetime | None = None
    next_maintenance_due: datetime | None = None
    maintenance_history: list[MaintenanceHistoryItem] | None = None


class AircraftResponse(AircraftBase):
    id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class AircraftDetailResponse(AircraftResponse):
    wear_indicators: WearIndicators
    maintenance_history: list[MaintenanceHistoryItem] = []
    alerts: list[str] = []


class AircraftListResponse(BaseModel):
    success: bool = True
    data: list[AircraftResponse]
    total: int
    page: int
    limit: int
    pages: int
