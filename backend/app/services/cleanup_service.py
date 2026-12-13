"""Cleanup evidence submission, analysis, and independent confirmation."""

from datetime import UTC, datetime
from uuid import UUID

from app.ai.cleanup_analysis import (
    calculate_visible_reduction,
    evaluate_cleanup_confidence,
)
from app.core.database import SupabaseManager, get_db_manager
from app.core.exceptions import AppError
from app.schemas.common import CleanupStatus, HotspotStatus
from app.services.geo_utils import haversine_distance_m
from app.services.restoration_service import restore_hotspot_territory

MAX_CLEANUP_DISTANCE_M = 30.0
MAX_CLEANUP_AGE_SECONDS = 900.0


def submit_cleanup_verification(
    hotspot_id: UUID,
    before_evidence_id: UUID,
    after_evidence_id: UUID,
    latitude: float,
    longitude: float,
    player_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Analyze before/after cleanup evidence and create verification record."""
    if before_evidence_id == after_evidence_id:
        raise AppError(400, "REUSED_EVIDENCE", "After evidence must be distinct from before evidence.")

    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    hs_res = client.table("hotspots").select("*").eq("id", str(hotspot_id)).execute()
    if not hs_res.data:
        raise AppError(404, "HOTSPOT_NOT_FOUND", "Hotspot not found.")
    hs = hs_res.data[0]
    if hs["status"] == HotspotStatus.TERRITORY_RESTORED.value:
        raise AppError(400, "ALREADY_RESTORED", "Hotspot territory is already restored.")

    after_res = client.table("evidence").select("*").eq("id", str(after_evidence_id)).execute()
    if not after_res.data:
        raise AppError(404, "EVIDENCE_NOT_FOUND", "After evidence not found.")
    after_ev = after_res.data[0]
    if str(after_ev.get("uploader_id")) != str(player_id):
        raise AppError(403, "FORBIDDEN", "You do not own the cleanup evidence.")

    before_res = client.table("evidence").select("*").eq("id", str(before_evidence_id)).execute()
    if not before_res.data:
        raise AppError(404, "EVIDENCE_NOT_FOUND", "Before evidence not found.")
    before_ev = before_res.data[0]

    dist = haversine_distance_m(latitude, longitude, hs["latitude"], hs["longitude"])
    if dist > MAX_CLEANUP_DISTANCE_M:
        raise AppError(
            400,
            "GPS_MISMATCH",
            f"Cleanup evidence is {dist}m from hotspot (max {MAX_CLEANUP_DISTANCE_M}m).",
        )

    captured_at = datetime.fromisoformat(after_ev["captured_at"])
    age_s = max(0.0, (datetime.now(UTC) - captured_at).total_seconds())

    before_cov = float(before_ev.get("coverage_percent") or 0.0)
    after_cov = float(after_ev.get("coverage_percent") or 0.0)
    reduction = calculate_visible_reduction(before_cov, after_cov)

    breakdown = evaluate_cleanup_confidence(
        distance_metres=dist,
        scene_similarity_score=75.0,
        visible_reduction_percent=reduction,
        age_seconds=age_s,
    )

    ins = (
        client.table("cleanup_verifications")
        .insert(
            {
                "hotspot_id": str(hotspot_id),
                "before_evidence_id": str(before_evidence_id),
                "after_evidence_id": str(after_evidence_id),
                "submitted_by": str(player_id),
                "status": CleanupStatus.NEEDS_REVIEW.value,
                "ai_confidence": round(breakdown.total_confidence / 100.0, 4),
                "scene_similarity_score": breakdown.scene_score,
                "visible_reduction_percent": reduction,
                "confidence_score": breakdown.total_confidence,
                "analysis_metadata": breakdown.__dict__,
            }
        )
        .execute()
    )

    client.table("hotspots").update(
        {"status": HotspotStatus.CLEANUP_REPORTED.value, "updated_at": datetime.now(UTC).isoformat()}
    ).eq("id", str(hotspot_id)).execute()

    return {
        "verification": ins.data[0],
        "confidence_breakdown": breakdown.__dict__,
        "awaiting_independent_confirmation": True,
    }


def confirm_cleanup_verification(
    verification_id: UUID,
    validator_id: UUID,
    db_manager: SupabaseManager | None = None,
) -> dict:
    """Independently confirm cleanup and trigger atomic territory restoration."""
    mgr = db_manager or get_db_manager()
    client = mgr.get_client()
    if client is None:
        raise AppError(503, "DATABASE_NOT_READY", "Database is not configured.")

    v_res = (
        client.table("cleanup_verifications")
        .select("*")
        .eq("id", str(verification_id))
        .execute()
    )
    if not v_res.data:
        raise AppError(404, "VERIFICATION_NOT_FOUND", "Cleanup verification not found.")
    ver = v_res.data[0]

    if str(ver.get("submitted_by")) == str(validator_id):
        raise AppError(400, "SELF_APPROVAL_NOT_ALLOWED", "Cannot approve your own cleanup claim.")

    dup = (
        client.table("cleanup_confirmations")
        .select("id")
        .eq("verification_id", str(verification_id))
        .eq("validator_id", str(validator_id))
        .execute()
    )
    if dup.data:
        raise AppError(409, "ALREADY_CONFIRMED", "You have already confirmed this cleanup.")

    client.table("cleanup_confirmations").insert(
        {"verification_id": str(verification_id), "validator_id": str(validator_id)}
    ).execute()

    return restore_hotspot_territory(
        hotspot_id=UUID(str(ver["hotspot_id"])),
        verification_id=verification_id,
        claimant_id=UUID(str(ver["submitted_by"])),
        db_manager=mgr,
    )
