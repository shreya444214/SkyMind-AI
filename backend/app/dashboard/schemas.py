"""
Dashboard domain — Pydantic schemas for KPIs and analytics.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, Field


# ── KPI models ───────────────────────────────────────────────────────────

class DashboardKPIs(BaseModel):
    """Executive-level key performance indicators."""

    total_flights: int = 0
    on_time_percentage: float = 0.0
    revenue: float = 0.0
    passenger_count: int = 0
    average_delay: float = 0.0
    fuel_consumption: float = 0.0
    customer_satisfaction: float = 0.0
    maintenance_alerts: int = 0


class FlightStatusBreakdown(BaseModel):
    """Count of flights grouped by status."""

    scheduled: int = 0
    boarding: int = 0
    departed: int = 0
    in_flight: int = 0
    landed: int = 0
    cancelled: int = 0
    delayed: int = 0


class RevenueTrendPoint(BaseModel):
    """A single data point in a revenue time series."""

    date: str
    revenue: float
    bookings: int


class DelayTrendPoint(BaseModel):
    """A single data point in a delay time series."""

    date: str
    average_delay: float
    total_delayed: int


class WeatherAlert(BaseModel):
    """Summary weather alert for a station."""

    airport_code: str
    condition: str
    temperature: float
    wind_speed: float
    visibility: float
    severity: str = "low"  # low, medium, high


class OperationsDashboard(BaseModel):
    """Operations-focused dashboard data."""

    total_flights_today: int = 0
    delayed_flights: int = 0
    cancelled_flights: int = 0
    on_time_flights: int = 0
    in_flight_count: int = 0
    weather_alerts: list[WeatherAlert] = Field(default_factory=list)
    status_breakdown: FlightStatusBreakdown = Field(default_factory=FlightStatusBreakdown)
    recent_delays: list[dict[str, Any]] = Field(default_factory=list)


class ExecutiveDashboard(BaseModel):
    """Executive dashboard combining KPIs, trends, and breakdowns."""

    kpis: DashboardKPIs = Field(default_factory=DashboardKPIs)
    status_breakdown: FlightStatusBreakdown = Field(default_factory=FlightStatusBreakdown)
    revenue_trend: list[RevenueTrendPoint] = Field(default_factory=list)
    delay_trend: list[DelayTrendPoint] = Field(default_factory=list)
