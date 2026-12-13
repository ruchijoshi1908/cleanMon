"""Supabase JWT verification and private evidence storage persistence."""

import logging
from datetime import datetime
from uuid import UUID

from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError

logger = logging.getLogger(__name__)
EVIDENCE_BUCKET = "evidence-images"


def verify_bearer_token(
    authorization: str | None,
    db_manager: SupabaseManager | None = None,
) -> UUID:
    """Verify Supabase JWT and return authenticated user UUID."""
    if not authorization or not authorization.lower().startswith("bearer "):
        raise AppError(401, "UNAUTHORIZED", "Missing or invalid Authorization header.")

    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise AppError(401, "UNAUTHORIZED", "Empty bearer token.")

    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured for authentication.")

    try:
        user_resp = client.auth.get_user(token)
        if not user_resp or not user_resp.user:
            raise AppError(401, "UNAUTHORIZED", "Invalid or expired access token.")
        return UUID(user_resp.user.id)
    except AppError:
        raise
    except Exception as exc:
        logger.warning("Token verification failed: %s", type(exc).__name__)
        raise AppError(401, "UNAUTHORIZED", "Invalid or expired access token.") from exc


def store_private_evidence(
    evidence_id: UUID,
    uploader_id: UUID,
    clean_jpeg_bytes: bytes,
    latitude: float,
    longitude: float,
    waste_type: str,
    confidence: float,
    inference_latency_ms: float,
    captured_at: datetime,
    db_manager: SupabaseManager | None = None,
) -> str:
    """Upload clean image to private bucket and insert evidence row.

    Cleans up uploaded object if DB insertion fails.
    """
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    storage_path = f"{uploader_id}/{evidence_id}.jpg"
    try:
        client.storage.from_(EVIDENCE_BUCKET).upload(
            path=storage_path,
            file=clean_jpeg_bytes,
            file_options={"content-type": "image/jpeg"},
        )
    except Exception as exc:
        logger.error("Evidence storage upload failed: %s", type(exc).__name__)
        raise AppError(502, "EVIDENCE_UPLOAD_FAILED", "Failed to store evidence image.") from exc

    try:
        client.table("evidence").insert(
            {
                "id": str(evidence_id),
                "uploader_id": str(uploader_id),
                "storage_path": storage_path,
                "latitude": latitude,
                "longitude": longitude,
                "ai_waste_type": waste_type,
                "ai_confidence": round(confidence, 4),
                "inference_latency_ms": round(inference_latency_ms, 2),
                "captured_at": captured_at.isoformat(),
            }
        ).execute()
    except Exception as exc:
        logger.error("Evidence DB insert failed (%s); cleaning up storage.", type(exc).__name__)
        try:
            client.storage.from_(EVIDENCE_BUCKET).remove([storage_path])
        except Exception:  # noqa: BLE001
            logger.warning("Orphaned evidence cleanup failed for %s", storage_path)
        raise AppError(
            502, "EVIDENCE_PERSISTENCE_FAILED", "Failed to record evidence metadata."
        ) from exc

    return storage_path
