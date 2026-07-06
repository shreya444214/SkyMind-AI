"""
Data Import & ETL domain — API router.
"""

from __future__ import annotations

import json
from typing import Any
from fastapi import APIRouter, Depends, Query, UploadFile, File, Form
from pymongo.asynchronous.database import AsyncDatabase

from app.auth.dependencies import RoleChecker, get_current_user
from app.core.database import get_database
from app.core.exceptions import ValidationError
from app.import_etl import service as import_service
from app.import_etl.schemas import UploadPreviewResponse, ImportProcessResponse, ImportLogResponse

router = APIRouter(prefix="/api/v1/import", tags=["Data Import & ETL"])

# Reusable role checker for admin and data analyst roles
_authorized_users = RoleChecker(["admin", "data_analyst"])


@router.post(
    "/upload-preview",
    response_model=UploadPreviewResponse,
    summary="Preview uploaded CSV columns and first 5 rows",
)
async def upload_preview(
    file: UploadFile = File(..., description="The CSV file to inspect"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
) -> dict[str, Any]:
    """Read the column headers and first 5 rows of a CSV to prepare mapping."""
    if not file.filename or not file.filename.endswith(".csv"):
        raise ValidationError("Only CSV files are supported for preview")

    file_bytes = await file.read()
    preview = import_service.parse_csv_preview(file_bytes)
    return preview


@router.post(
    "/process",
    response_model=ImportProcessResponse,
    summary="Process and import dataset with mapping",
)
async def process_import_data(
    file: UploadFile = File(..., description="The CSV file containing data"),
    dataset_type: str = Form(..., description="Target dataset type (flights, passengers, crew, aircraft, baggage, feedback)"),
    mapping: str = Form(..., description="JSON-serialized dictionary mapping target schema fields to CSV headers"),
    current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """
    Upload a CSV, apply headers mapping, perform casing/timezone cleaning,
    validate against respective schemas, and bulk insert valid rows.
    """
    if not file.filename or not file.filename.endswith(".csv"):
        raise ValidationError("Only CSV files are supported for import processing")

    try:
        mapping_dict = json.loads(mapping)
        if not isinstance(mapping_dict, dict):
            raise ValueError()
    except Exception:
        raise ValidationError("The 'mapping' parameter must be a valid JSON-serialized dictionary.")

    file_bytes = await file.read()
    user_id = str(current_user.get("id") or current_user.get("_id") or "")

    result = await import_service.process_import(
        db=db,
        dataset_type=dataset_type,
        mapping=mapping_dict,
        file_bytes=file_bytes,
        user_id=user_id
    )
    return result


@router.get(
    "/history",
    summary="Retrieve dataset import history logs",
)
async def get_history(
    page: int = Query(1, ge=1, description="Page number"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    _current_user: dict[str, Any] = Depends(_authorized_users),
    db: AsyncDatabase = Depends(get_database),
) -> dict[str, Any]:
    """Return a paginated log of all previously processed dataset imports."""
    result = await import_service.get_import_history(db, page=page, limit=limit)
    return {"success": True, **result}
