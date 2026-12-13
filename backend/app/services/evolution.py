"""Idempotent server-controlled monster evolution engine."""

from app.schemas.common import EvolutionStage

MUTANT_MIN_HOURS = 24.0
MUTANT_MIN_SEVERITY = 60.0
TITAN_MIN_HOURS = 72.0
TITAN_MIN_SEVERITY = 80.0


def evaluate_evolution_stage(
    current_stage: str,
    unresolved_hours: float,
    severity: float,
    is_severe_mixed_raid: bool = False,
) -> EvolutionStage:
    """Evaluate target evolution stage (spawnling -> mutant -> titan)."""
    if (
        (unresolved_hours >= TITAN_MIN_HOURS and severity >= TITAN_MIN_SEVERITY)
        or is_severe_mixed_raid
        or current_stage == EvolutionStage.TITAN.value
    ):
        return EvolutionStage.TITAN

    if (
        unresolved_hours >= MUTANT_MIN_HOURS
        or severity >= MUTANT_MIN_SEVERITY
        or current_stage == EvolutionStage.MUTANT.value
    ):
        return EvolutionStage.MUTANT

    return EvolutionStage.SPAWNLING
