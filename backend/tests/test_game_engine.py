from uuid import uuid4

from app.schemas.common import EvolutionStage
from app.services.duplicate_detection import evaluate_duplicate_candidates
from app.services.evolution import evaluate_evolution_stage
from app.services.geo_utils import haversine_distance_m
from app.services.progression import calculate_progression
from app.services.severity import calculate_severity


def test_haversine_distance():
    d_same = haversine_distance_m(12.9716, 77.5946, 12.9716, 77.5946)
    assert d_same == 0.0
    d_near = haversine_distance_m(12.9716, 77.5946, 12.9717, 77.5946)
    assert 5.0 < d_near < 20.0


def test_duplicate_candidate_detection():
    existing_id = uuid4()
    candidates = [
        {
            "id": str(existing_id),
            "latitude": 12.9716,
            "longitude": 77.5946,
            "waste_type": "plastic",
            "status": "monster_spawned",
        }
    ]
    res_dup = evaluate_duplicate_candidates(12.97161, 77.59461, "plastic", candidates)
    assert res_dup.status == "probable_duplicate"
    assert res_dup.existing_hotspot_id == existing_id

    res_new = evaluate_duplicate_candidates(13.05, 77.65, "plastic", candidates)
    assert res_new.status == "new_hotspot"


def test_severity_calculation_bounds():
    sev = calculate_severity(coverage_percent=50.0, waste_type="plastic", confirmation_count=2)
    assert 0.0 <= sev.total_severity <= 100.0
    assert sev.location_sensitivity_available is False
    assert sev.level in ("low", "medium", "high", "critical")


def test_progression_formula():
    p1 = calculate_progression(0)
    assert p1.level == 1
    p2 = calculate_progression(250, xp_earned=50)
    assert p2.level == 2
    assert p2.xp_earned == 50
    assert p2.xp_for_next_level == 250


def test_monster_evolution_stages():
    assert evaluate_evolution_stage("spawnling", 1.0, 30.0) == EvolutionStage.SPAWNLING
    assert evaluate_evolution_stage("spawnling", 25.0, 40.0) == EvolutionStage.MUTANT
    assert evaluate_evolution_stage("mutant", 75.0, 85.0) == EvolutionStage.TITAN
