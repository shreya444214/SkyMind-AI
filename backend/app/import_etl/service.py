"""
Data Import & ETL domain — service layer.
"""

from __future__ import annotations

import csv
import io
import math
from datetime import datetime, timezone
from typing import Any

from bson import ObjectId
from pymongo.asynchronous.database import AsyncDatabase

from app.core.exceptions import ValidationError, NotFoundError

# Schema imports
from app.flights.schemas import FlightCreate
from app.passengers.schemas import PassengerCreate
from app.crew.schemas import CrewCreate
from app.aircraft.schemas import AircraftCreate
from app.baggage.schemas import BaggageCreate
from app.feedback.schemas import FeedbackCreate

SCHEMA_MAP: dict[str, Any] = {
    "flights": FlightCreate,
    "passengers": PassengerCreate,
    "crew": CrewCreate,
    "aircraft": AircraftCreate,
    "baggage": BaggageCreate,
    "feedback": FeedbackCreate,
}

COLLECTION_MAP: dict[str, str] = {
    "flights": "flights",
    "passengers": "passengers",
    "crew": "crew",
    "aircraft": "aircraft",
    "baggage": "baggage",
    "feedback": "feedback",
}


def parse_csv_preview(file_bytes: bytes) -> dict[str, Any]:
    """Read CSV headers and first 5 rows for column mapping preview."""
    try:
        text = file_bytes.decode("utf-8-sig", errors="ignore")
    except Exception as exc:
        raise ValidationError(f"Failed to decode file content: {exc}")

    f = io.StringIO(text)
    reader = csv.reader(f)
    try:
        headers = next(reader)
    except StopIteration:
        return {"headers": [], "preview_rows": []}

    headers = [h.strip() for h in headers if h.strip()]
    preview_rows: list[dict[str, str]] = []

    for _ in range(5):
        try:
            row = next(reader)
            row_dict = {}
            for i, h in enumerate(headers):
                row_dict[h] = row[i].strip() if i < len(row) else ""
            preview_rows.append(row_dict)
        except StopIteration:
            break

    return {"headers": headers, "preview_rows": preview_rows}


def _set_nested_field(d: dict[str, Any], key: str, val: Any) -> None:
    """Helper to convert dot-notation keys (e.g. 'departure.airport_code') to nested dictionaries."""
    parts = key.split(".")
    current = d
    for part in parts[:-1]:
        if part not in current:
            current[part] = {}
        current = current[part]
    current[parts[-1]] = val


def _parse_value(val: str, target_type: Any) -> Any:
    """Attempt cleaning, casing, and standard type/timezone parsing for values."""
    if not val or val.strip() == "":
        return None

    val_str = val.strip()

    # Timezone parsing & datetime conversions
    if "datetime" in str(target_type) or target_type is datetime:
        for fmt in (
            "%Y-%m-%dT%H:%M:%S%z",
            "%Y-%m-%d %H:%M:%S%z",
            "%Y-%m-%dT%H:%M:%S.%f%z",
            "%Y-%m-%d %H:%M:%S",
            "%Y-%m-%dT%H:%M:%S",
            "%Y-%m-%d",
        ):
            try:
                dt = datetime.strptime(val_str, fmt)
                if dt.tzinfo is None:
                    dt = dt.replace(tzinfo=timezone.utc)
                return dt
            except ValueError:
                continue
        # Fallback to dateutil/pydantic parsing if possible
        return val_str

    # Boolean conversions
    if target_type is bool or "bool" in str(target_type):
        return val_str.lower() in ("true", "1", "yes", "y", "t")

    # Numeric conversions
    if target_type is int or "int" in str(target_type):
        try:
            return int(val_str)
        except ValueError:
            pass
    if target_type is float or "float" in str(target_type):
        try:
            return float(val_str)
        except ValueError:
            pass

    # List conversion (e.g., certifications, languages)
    if "list" in str(target_type) or "List" in str(target_type):
        # Splits comma-separated values
        return [item.strip() for item in val_str.split(",") if item.strip()]

    return val_str


async def process_import(
    db: AsyncDatabase,
    dataset_type: str,
    mapping: dict[str, str],
    file_bytes: bytes,
    user_id: str,
) -> dict[str, Any]:
    """
    Parse a CSV file, map columns to the target dataset type schema,
    clean inputs, check for duplicate keys, execute bulk insertions,
    and log details of the transaction.
    """
    if dataset_type not in SCHEMA_MAP:
        raise ValidationError(f"Unsupported dataset type: '{dataset_type}'")

    schema_class = SCHEMA_MAP[dataset_type]
    collection_name = COLLECTION_MAP[dataset_type]

    try:
        text = file_bytes.decode("utf-8-sig", errors="ignore")
    except Exception as exc:
        raise ValidationError(f"Failed to decode file: {exc}")

    f = io.StringIO(text)
    reader = csv.DictReader(f)
    
    total_rows = 0
    valid_rows = 0
    invalid_rows = 0
    duplicate_rows = 0
    errors: list[str] = []
    
    docs_to_insert: list[dict[str, Any]] = []
    
    # Track unique/duplicate keys within the file + DB
    # We define keys to verify based on domain
    db_existing_keys: set[str] = set()
    file_seen_keys: set[str] = set()

    # Prefetch existing unique values from DB to optimize checks
    if dataset_type == "passengers":
        db_existing_keys = {
            doc["email"] async for doc in db.passengers.find({}, {"email": 1}) if "email" in doc
        }
    elif dataset_type == "crew":
        db_existing_keys = {
            doc["employee_id"] async for doc in db.crew.find({}, {"employee_id": 1}) if "employee_id" in doc
        }
    elif dataset_type == "aircraft":
        db_existing_keys = {
            doc["registration"] async for doc in db.aircraft.find({}, {"registration": 1}) if "registration" in doc
        }
    elif dataset_type == "baggage":
        db_existing_keys = {
            doc["tag_number"] async for doc in db.baggage.find({}, {"tag_number": 1}) if "tag_number" in doc
        }

    for row_idx, row in enumerate(reader, start=1):
        total_rows += 1
        raw_data: dict[str, Any] = {}
        
        # Map fields
        for target_field, csv_header in mapping.items():
            if not csv_header:
                continue
            
            raw_val = row.get(csv_header, "")
            # Basic cleaning: strip spaces and convert to uppercase for code values
            cleaned_val = raw_val.strip()
            if target_field in ("registration", "tag_number", "employee_id", "departure.airport_code", "arrival.airport_code"):
                cleaned_val = cleaned_val.upper()

            # Attempt parsing types by checking target field types in Pydantic schema
            field_annotation = Any
            parts = target_field.split(".")
            schema_fields = schema_class.model_fields
            
            # Simple traversal of nested field annotations
            for part in parts:
                if part in schema_fields:
                    field_annotation = schema_fields[part].annotation
                    # If it's a nested BaseModel, retrieve its fields
                    if hasattr(field_annotation, "model_fields"):
                        schema_fields = field_annotation.model_fields

            parsed_val = _parse_value(cleaned_val, field_annotation)
            _set_nested_field(raw_data, target_field, parsed_val)

        # Duplicate check logic
        is_duplicate = False
        if dataset_type == "passengers":
            email = raw_data.get("email")
            if email:
                if email in db_existing_keys or email in file_seen_keys:
                    is_duplicate = True
                file_seen_keys.add(email)
        elif dataset_type == "crew":
            emp_id = raw_data.get("employee_id")
            if emp_id:
                if emp_id in db_existing_keys or emp_id in file_seen_keys:
                    is_duplicate = True
                file_seen_keys.add(emp_id)
        elif dataset_type == "aircraft":
            reg = raw_data.get("registration")
            if reg:
                if reg in db_existing_keys or reg in file_seen_keys:
                    is_duplicate = True
                file_seen_keys.add(reg)
        elif dataset_type == "baggage":
            tag = raw_data.get("tag_number")
            if tag:
                if tag in db_existing_keys or tag in file_seen_keys:
                    is_duplicate = True
                file_seen_keys.add(tag)

        if is_duplicate:
            duplicate_rows += 1
            errors.append(f"Row {row_idx}: Duplicate unique identifier detected.")
            continue

        # Validate against schema
        try:
            # Validate schema
            validated_model = schema_class(**raw_data)
            validated_dict = validated_model.model_dump(mode="json")
            
            # Convert nested datetime strings back to datetime objects for MongoDB
            # (DictReader reads strings, schema converts, model_dump(mode="json") turns back to string.
            #  But we want timezone-aware datetime objects inserted into MongoDB!)
            # Let's perform a deep-conversion of datetime strings back to datetime objects
            def parse_datetimes_recursive(d: Any) -> Any:
                if isinstance(d, dict):
                    return {k: parse_datetimes_recursive(v) for k, v in d.items()}
                if isinstance(d, list):
                    return [parse_datetimes_recursive(x) for x in d]
                if isinstance(d, str):
                    # Try converting back to datetime object
                    for fmt in (
                        "%Y-%m-%dT%H:%M:%S%z",
                        "%Y-%m-%d %H:%M:%S%z",
                        "%Y-%m-%dT%H:%M:%S.%f%z",
                        "%Y-%m-%dT%H:%M:%SZ",
                        "%Y-%m-%dT%H:%M:%S",
                    ):
                        try:
                            # Replace Z with UTC offset if needed
                            s = d
                            if s.endswith("Z"):
                                s = s[:-1] + "+00:00"
                            dt = datetime.strptime(s, fmt)
                            if dt.tzinfo is None:
                                dt = dt.replace(tzinfo=timezone.utc)
                            return dt
                        except ValueError:
                            continue
                return d

            validated_dict = parse_datetimes_recursive(validated_dict)

            # Convert ID strings to ObjectIds where applicable
            for oid_field in ("aircraft_id", "booking_id", "passenger_id", "flight_id"):
                if oid_field in validated_dict and validated_dict[oid_field]:
                    try:
                        validated_dict[oid_field] = ObjectId(validated_dict[oid_field])
                    except Exception:
                        pass
                
                # Check nested properties
                if "departure" in validated_dict and isinstance(validated_dict["departure"], dict):
                    if "scheduled" in validated_dict["departure"] and isinstance(validated_dict["departure"]["scheduled"], str):
                        validated_dict["departure"]["scheduled"] = parse_datetimes_recursive(validated_dict["departure"]["scheduled"])
                    if "actual" in validated_dict["departure"] and isinstance(validated_dict["departure"]["actual"], str):
                        validated_dict["departure"]["actual"] = parse_datetimes_recursive(validated_dict["departure"]["actual"])

                if "arrival" in validated_dict and isinstance(validated_dict["arrival"], dict):
                    if "scheduled" in validated_dict["arrival"] and isinstance(validated_dict["arrival"]["scheduled"], str):
                        validated_dict["arrival"]["scheduled"] = parse_datetimes_recursive(validated_dict["arrival"]["scheduled"])
                    if "actual" in validated_dict["arrival"] and isinstance(validated_dict["arrival"]["actual"], str):
                        validated_dict["arrival"]["actual"] = parse_datetimes_recursive(validated_dict["arrival"]["actual"])

            now = datetime.now(timezone.utc)
            validated_dict["created_at"] = now
            validated_dict["updated_at"] = now

            docs_to_insert.append(validated_dict)
            valid_rows += 1

        except Exception as exc:
            invalid_rows += 1
            errors.append(f"Row {row_idx} validation failed: {exc}")

    # Bulk insert if we have valid records
    if docs_to_insert:
        await db[collection_name].insert_many(docs_to_insert)

    # Record the import log
    import_id = ObjectId()
    log_doc = {
        "_id": import_id,
        "dataset_type": dataset_type,
        "total_rows": total_rows,
        "valid_rows": valid_rows,
        "invalid_rows": invalid_rows,
        "duplicate_rows": duplicate_rows,
        "errors": errors[:100],  # cap logged errors
        "user_id": ObjectId(user_id) if ObjectId.is_valid(user_id) else user_id,
        "status": "success" if invalid_rows == 0 and duplicate_rows == 0 else "completed_with_errors",
        "created_at": datetime.now(timezone.utc),
    }
    
    await db.imports.insert_one(log_doc)

    return {
        "import_id": str(import_id),
        "dataset_type": dataset_type,
        "quality_report": {
            "total_rows": total_rows,
            "valid_rows": valid_rows,
            "invalid_rows": invalid_rows,
            "duplicate_rows": duplicate_rows,
            "errors": errors[:50],  # cap API response errors to prevent bloating
        }
    }


async def get_import_history(
    db: AsyncDatabase,
    page: int = 1,
    limit: int = 20,
) -> dict[str, Any]:
    """Retrieve history of all datasets imported via the ETL domain."""
    if page < 1:
        page = 1
    if limit < 1 or limit > 100:
        limit = 20

    total = await db.imports.count_documents({})
    pages = math.ceil(total / limit) if total else 1
    skip = (page - 1) * limit

    cursor = (
        db.imports.find({})
        .sort("created_at", DESCENDING)
        .skip(skip)
        .limit(limit)
    )
    
    history = []
    async for doc in cursor:
        doc["id"] = str(doc.pop("_id"))
        if "user_id" in doc and isinstance(doc["user_id"], ObjectId):
            doc["user_id"] = str(doc["user_id"])
        history.append(doc)

    return {
        "data": history,
        "total": total,
        "page": page,
        "limit": limit,
        "pages": pages,
    }
