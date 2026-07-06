"""
Dashboard domain — API router.

All dashboard routes are mounted under /api/v1/dashboard.
"""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Depends
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.dashboard import service as dashboard_service

router = APIRouter(prefix="/api/v1/dashboard", tags=["Dashboard"])

# Role restrictions
_executive_roles = RoleChecker(["admin", "operations_manager", "data_analyst"])
_ops_roles = RoleChecker(["admin", "operations_manager"])


@router.get(
    "/executive",
    summary="Executive dashboard with full KPIs and trends",
)
async def executive_dashboard(
    _current_user: dict[str, Any] = Depends(_executive_roles),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """
    High-level executive dashboard.

    Includes KPIs, flight status breakdown, revenue and delay trends.
    Accessible by admin, operations_manager, data_analyst.
    """
    data = await dashboard_service.get_executive_dashboard(db)
    return {"success": True, "data": data}


@router.get(
    "/operations",
    summary="Operations dashboard focused on today's flights",
)
async def operations_dashboard(
    _current_user: dict[str, Any] = Depends(_ops_roles),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """
    Operations dashboard.

    Today's flight counts, delays, cancellations, weather alerts.
    Accessible by admin, operations_manager.
    """
    data = await dashboard_service.get_operations_dashboard(db)
    return {"success": True, "data": data}


@router.get(
    "/kpis",
    summary="Flight status breakdown KPIs",
)
async def kpis(
    _current_user: dict[str, Any] = Depends(get_current_user),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """
    Simple flight-status breakdown available to any authenticated user.
    """
    breakdown = await dashboard_service.get_flight_status_breakdown(db)
    return {"success": True, "data": breakdown}
