"""Player level progression formula."""

from dataclasses import dataclass

XP_PER_LEVEL = 250


@dataclass
class ProgressionSnapshot:
    level: int
    total_xp: int
    xp_earned: int
    xp_for_next_level: int
    progress_percent: float


def calculate_progression(total_xp: int, xp_earned: int = 0) -> ProgressionSnapshot:
    """Calculate level and progress using level = 1 + floor(total_xp / 250)."""
    safe_xp = max(0, total_xp)
    level = 1 + (safe_xp // XP_PER_LEVEL)
    xp_into_level = safe_xp % XP_PER_LEVEL
    xp_for_next = XP_PER_LEVEL - xp_into_level
    progress = round((xp_into_level / XP_PER_LEVEL) * 100.0, 2)
    return ProgressionSnapshot(
        level=level,
        total_xp=safe_xp,
        xp_earned=max(0, xp_earned),
        xp_for_next_level=xp_for_next,
        progress_percent=progress,
    )
