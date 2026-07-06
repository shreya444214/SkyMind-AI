"""
Data Import & ETL domain — Pydantic schemas.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from pydantic import BaseModel, Field


class UploadPreviewResponse(BaseModel):
    headers: list[str] = Field(..., description="CSV columns/headers found")
    preview_rows: list[dict[str, str]] = Field(..., description="First 5 rows mapped to header keys")


class ImportQualityReport(BaseModel):
    total_rows: int = Field(..., ge=0)
    valid_rows: int = Field(..., ge=0)
    invalid_rows: int = Field(..., ge=0)
    duplicate_rows: int = Field(..., ge=0)
    errors: list[str] = Field(default_factory=list, description="Validation/parse error details")


class ImportProcessResponse(BaseModel):
    success: bool = True
    import_id: str
    dataset_type: str
    quality_report: ImportQualityReport


class ImportLogResponse(BaseModel):
    id: str
    dataset_type: str
    total_rows: int
    valid_rows: int
    invalid_rows: int
    duplicate_rows: int
    user_id: str
    status: str
    errors: list[str] = []
    created_at: datetime

    model_config = {"from_attributes": True}
