"""
Crew domain — Pydantic schemas.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class CrewBase(BaseModel):
    employee_id: str = Field(..., examples=["QR1234"])
    first_name: str = Field(..., examples=["Jane"])
    last_name: str = Field(..., examples=["Smith"])
    email: str = Field(..., examples=["jane.smith@example.com"])
    role: str = Field(..., examples=["pilot", "cabin_crew"])
    position: str = Field(..., examples=["Captain", "Cabin Manager"])
    nationality: str = Field(..., examples=["Qatari"])
    base: str = Field(default="DOH", examples=["DOH"])
    certifications: list[str] = Field(default_factory=list, examples=[["A350 Type Rating", "ATPL"]])
    total_flight_hours: int = Field(default=0, ge=0)
    duty_hours_this_month: int = Field(default=0, ge=0)
    max_duty_hours: int = Field(default=100, ge=0)
    status: str = Field(default="available", examples=["available", "on_duty", "off_duty", "on_leave"])
    seniority_years: int = Field(default=1, ge=0)
    languages: list[str] = Field(default_factory=list, examples=[["English", "Arabic"]])


class CrewCreate(CrewBase):
    pass


class CrewUpdate(BaseModel):
    first_name: str | None = None
    last_name: str | None = None
    email: str | None = None
    role: str | None = None
    position: str | None = None
    nationality: str | None = None
    base: str | None = None
    certifications: list[str] | None = None
    total_flight_hours: int | None = None
    duty_hours_this_month: int | None = None
    max_duty_hours: int | None = None
    status: str | None = None
    seniority_years: int | None = None
    languages: list[str] | None = None


class CrewStatusUpdate(BaseModel):
    status: str = Field(..., examples=["available", "on_duty", "off_duty", "on_leave"])


class CrewResponse(CrewBase):
    id: str
    created_at: datetime | None = None
    updated_at: datetime | None = None

    model_config = {"from_attributes": True}


class CrewDutySchedule(BaseModel):
    id: str
    employee_id: str
    flight_number: str
    departure: str
    arrival: str
    departure_time: datetime
    arrival_time: datetime
    status: str

    model_config = {"from_attributes": True}


class CrewListResponse(BaseModel):
    success: bool = True
    data: list[CrewResponse]
    total: int
    page: int
    limit: int
    pages: int
