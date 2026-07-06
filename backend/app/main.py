"""
SkyMind AI — FastAPI application entry point.

Creates the app, registers middleware, exception handlers, and routers.
"""

from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.database import lifespan
from app.core.exceptions import register_exception_handlers

# ── Logging ──────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.DEBUG if settings.DEBUG else logging.INFO,
    format="%(asctime)s | %(levelname)-8s | %(name)s | %(message)s",
)
logger = logging.getLogger(__name__)

# ── App factory ──────────────────────────────────────────────────────────
app = FastAPI(
    title=settings.APP_NAME,
    description=(
        "Enterprise Airline Intelligence Platform — "
        "Real-time flight ops, predictive analytics, and AI-driven insights."
    ),
    version=settings.APP_VERSION,
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ─────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Exception handlers ──────────────────────────────────────────────────
register_exception_handlers(app)

# ── Routers ──────────────────────────────────────────────────────────────
from app.auth.router import router as auth_router  # noqa: E402
from app.flights.router import router as flights_router  # noqa: E402
from app.dashboard.router import router as dashboard_router  # noqa: E402
from app.passengers.router import router as passengers_router  # noqa: E402
from app.crew.router import router as crew_router  # noqa: E402
from app.aircraft.router import router as aircraft_router  # noqa: E402
from app.baggage.router import router as baggage_router  # noqa: E402
from app.feedback.router import router as feedback_router  # noqa: E402
from app.import_etl.router import router as import_router  # noqa: E402
from app.simulation.router import router as simulation_router  # noqa: E402
from app.copilot.router import router as copilot_router  # noqa: E402

app.include_router(auth_router)
app.include_router(flights_router)
app.include_router(dashboard_router)
app.include_router(passengers_router)
app.include_router(crew_router)
app.include_router(aircraft_router)
app.include_router(baggage_router)
app.include_router(feedback_router)
app.include_router(import_router)
app.include_router(simulation_router, prefix="/api/v1")
app.include_router(copilot_router, prefix="/api/v1")


# ── Root & health endpoints ──────────────────────────────────────────────

@app.get("/", tags=["System"])
async def root() -> dict[str, str]:
    """API root — basic service info."""
    return {
        "name": "SkyMind AI API",
        "version": settings.APP_VERSION,
        "status": "operational",
    }


@app.get("/health", tags=["System"])
async def health_check() -> dict[str, str | bool]:
    """
    Health-check endpoint for load balancers and monitoring.

    Returns 200 if the service is alive.  Database connectivity is
    implicitly guaranteed by the lifespan startup ping.
    """
    return {
        "status": "healthy",
        "environment": settings.APP_ENV,
        "debug": settings.DEBUG,
    }
