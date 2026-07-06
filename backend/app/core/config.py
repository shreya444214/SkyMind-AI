"""
Application configuration module.

Loads settings from environment variables and .env file using pydantic-settings.
All configuration is centralized here for easy management across environments.
"""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ── MongoDB ──────────────────────────────────────────────────────────
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "skymind"

    # ── JWT ──────────────────────────────────────────────────────────────
    JWT_SECRET_KEY: str = "super-secret-change-me-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── CORS ─────────────────────────────────────────────────────────────
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://localhost:8080",
    ]

    # ── Application ──────────────────────────────────────────────────────
    APP_ENV: str = "development"
    DEBUG: bool = True
    APP_NAME: str = "SkyMind AI API"
    APP_VERSION: str = "1.0.0"

    @property
    def is_production(self) -> bool:
        return self.APP_ENV == "production"


# Singleton — import this instance everywhere
settings = Settings()
