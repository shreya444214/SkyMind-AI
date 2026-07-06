"""
Dashboard domain — service layer.

Aggregates data from multiple collections (flights, bookings, feedback,
weather, maintenance) to build KPI dashboards.
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Any

from pymongo.asynchronous.database import AsyncDatabase


# ── Helpers ──────────────────────────────────────────────────────────────

def _today_range() -> tuple[datetime, datetime]:
    """Return (start, end) of today in UTC."""
    now = datetime.now(timezone.utc)
    start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    end = now.replace(hour=23, minute=59, second=59, microsecond=999999)
    return start, end


async def _count_by_status(db: AsyncDatabase, query: dict[str, Any] | None = None) -> dict[str, int]:
    """Count flights grouped by status."""
    pipeline: list[dict[str, Any]] = []
    if query:
        pipeline.append({"$match": query})
    pipeline.append({"$group": {"_id": "$status", "count": {"$sum": 1}}})

    breakdown: dict[str, int] = {
        "scheduled": 0,
        "boarding": 0,
        "departed": 0,
        "in_flight": 0,
        "landed": 0,
        "cancelled": 0,
        "delayed": 0,
    }
    async for doc in db.flights.aggregate(pipeline):
        status = doc["_id"]
        if status in breakdown:
            breakdown[status] = doc["count"]
    return breakdown


# ── Service functions ────────────────────────────────────────────────────

async def get_executive_dashboard(db: AsyncDatabase) -> dict[str, Any]:
    """
    Build the executive dashboard.

    Aggregates:
    - Flight KPIs (total, on-time %, avg delay)
    - Revenue from bookings
    - Passenger count
    - Customer satisfaction from feedback
    - Maintenance alert count
    - Status breakdown
    - Revenue and delay trends (last 7 days)
    """
    # ── Total flights ────────────────────────────────────────────────
    total_flights = await db.flights.count_documents({})

    # ── On-time & delay stats ────────────────────────────────────────
    delayed_count = await db.flights.count_documents({"status": "delayed"})
    cancelled_count = await db.flights.count_documents({"status": "cancelled"})
    on_time = total_flights - delayed_count - cancelled_count
    on_time_pct = round((on_time / total_flights * 100), 1) if total_flights else 0.0

    # Average delay (only delayed flights)
    avg_delay_pipeline = [
        {"$match": {"delay_minutes": {"$gt": 0}}},
        {"$group": {"_id": None, "avg": {"$avg": "$delay_minutes"}}},
    ]
    avg_delay = 0.0
    async for doc in db.flights.aggregate(avg_delay_pipeline):
        avg_delay = round(doc.get("avg", 0), 1)

    # ── Revenue from bookings ────────────────────────────────────────
    revenue_pipeline = [
        {"$group": {"_id": None, "total": {"$sum": "$total_price"}}},
    ]
    revenue = 0.0
    async for doc in db.bookings.aggregate(revenue_pipeline):
        revenue = round(doc.get("total", 0), 2)

    # ── Passenger count ──────────────────────────────────────────────
    passenger_count = await db.passengers.count_documents({})

    # ── Customer satisfaction ────────────────────────────────────────
    sat_pipeline = [
        {"$group": {"_id": None, "avg": {"$avg": "$rating"}}},
    ]
    satisfaction = 0.0
    async for doc in db.feedback.aggregate(sat_pipeline):
        satisfaction = round(doc.get("avg", 0), 1)

    # ── Maintenance alerts ───────────────────────────────────────────
    maint_alerts = await db.maintenance.count_documents(
        {"status": {"$in": ["open", "in_progress"]}}
    )

    # ── Fuel consumption (estimate from flights) ─────────────────────
    fuel_pipeline = [
        {"$group": {"_id": None, "total": {"$sum": "$fuel_consumption"}}},
    ]
    fuel = 0.0
    async for doc in db.flights.aggregate(fuel_pipeline):
        fuel = round(doc.get("total", 0), 1)

    # ── Status breakdown ─────────────────────────────────────────────
    status_breakdown = await _count_by_status(db)

    # ── Revenue trend (last 7 days) ──────────────────────────────────
    now = datetime.now(timezone.utc)
    seven_days_ago = now - timedelta(days=7)
    rev_trend_pipeline = [
        {"$match": {"booking_date": {"$gte": seven_days_ago}}},
        {
            "$group": {
                "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$booking_date"}},
                "revenue": {"$sum": "$total_price"},
                "bookings": {"$sum": 1},
            }
        },
        {"$sort": {"_id": 1}},
    ]
    revenue_trend: list[dict[str, Any]] = []
    async for doc in db.bookings.aggregate(rev_trend_pipeline):
        revenue_trend.append({
            "date": doc["_id"],
            "revenue": round(doc["revenue"], 2),
            "bookings": doc["bookings"],
        })

    # ── Delay trend (last 7 days) ────────────────────────────────────
    delay_trend_pipeline = [
        {"$match": {"departure.scheduled": {"$gte": seven_days_ago}, "delay_minutes": {"$gt": 0}}},
        {
            "$group": {
                "_id": {"$dateToString": {"format": "%Y-%m-%d", "date": "$departure.scheduled"}},
                "average_delay": {"$avg": "$delay_minutes"},
                "total_delayed": {"$sum": 1},
            }
        },
        {"$sort": {"_id": 1}},
    ]
    delay_trend: list[dict[str, Any]] = []
    async for doc in db.flights.aggregate(delay_trend_pipeline):
        delay_trend.append({
            "date": doc["_id"],
            "average_delay": round(doc["average_delay"], 1),
            "total_delayed": doc["total_delayed"],
        })

    return {
        "kpis": {
            "total_flights": total_flights,
            "on_time_percentage": on_time_pct,
            "revenue": revenue,
            "passenger_count": passenger_count,
            "average_delay": avg_delay,
            "fuel_consumption": fuel,
            "customer_satisfaction": satisfaction,
            "maintenance_alerts": maint_alerts,
        },
        "status_breakdown": status_breakdown,
        "revenue_trend": revenue_trend,
        "delay_trend": delay_trend,
    }


async def get_operations_dashboard(db: AsyncDatabase) -> dict[str, Any]:
    """
    Build the operations dashboard focused on today's flights.

    Includes today's counts, weather alerts, and recent delays.
    """
    start, end = _today_range()
    today_query = {"departure.scheduled": {"$gte": start, "$lte": end}}

    total_today = await db.flights.count_documents(today_query)
    delayed_today = await db.flights.count_documents({**today_query, "status": "delayed"})
    cancelled_today = await db.flights.count_documents({**today_query, "status": "cancelled"})
    in_flight = await db.flights.count_documents({"status": "in_flight"})
    on_time_today = total_today - delayed_today - cancelled_today

    # Status breakdown for today
    status_breakdown = await _count_by_status(db, today_query)

    # Recent delays (last 10)
    recent_delays: list[dict[str, Any]] = []
    cursor = (
        db.flights.find({"status": "delayed"})
        .sort("departure.scheduled", -1)
        .limit(10)
    )
    async for doc in cursor:
        recent_delays.append({
            "flight_number": doc.get("flight_number"),
            "departure": doc.get("departure", {}).get("airport_code"),
            "arrival": doc.get("arrival", {}).get("airport_code"),
            "delay_minutes": doc.get("delay_minutes", 0),
            "delay_reason": doc.get("delay_reason", "Unknown"),
        })

    # Weather alerts
    weather_alerts: list[dict[str, Any]] = []
    async for doc in db.weather.find().limit(20):
        severity = "low"
        wind = doc.get("wind_speed", 0)
        vis = doc.get("visibility", 10)
        if wind > 40 or vis < 2:
            severity = "high"
        elif wind > 25 or vis < 5:
            severity = "medium"

        weather_alerts.append({
            "airport_code": doc.get("airport_code", ""),
            "condition": doc.get("condition", ""),
            "temperature": doc.get("temperature", 0),
            "wind_speed": wind,
            "visibility": vis,
            "severity": severity,
        })

    return {
        "total_flights_today": total_today,
        "delayed_flights": delayed_today,
        "cancelled_flights": cancelled_today,
        "on_time_flights": on_time_today,
        "in_flight_count": in_flight,
        "weather_alerts": weather_alerts,
        "status_breakdown": status_breakdown,
        "recent_delays": recent_delays,
    }


async def get_flight_status_breakdown(db: AsyncDatabase) -> dict[str, int]:
    """Return a count of flights per status across all time."""
    return await _count_by_status(db)
