"""Geospatial utilities for coordinate validation and Haversine distance."""

import math

from app.core.exceptions import AppError

DEFAULT_NEARBY_RADIUS_M = 1000.0
MAX_NEARBY_RADIUS_M = 5000.0
DUPLICATE_CANDIDATE_RADIUS_M = 30.0
CAPTURE_RADIUS_M = 50.0
MAX_GPS_ACCURACY_M = 50.0
EARTH_RADIUS_M = 6_371_000.0


def validate_coordinates(latitude: float, longitude: float) -> tuple[float, float]:
    """Validate WGS84 coordinates."""
    if not (-90.0 <= latitude <= 90.0) or not (-180.0 <= longitude <= 180.0):
        raise AppError(422, "INVALID_COORDINATES", "Coordinates out of valid WGS84 bounds.")
    return float(latitude), float(longitude)


def haversine_distance_m(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance in metres between two WGS84 points."""
    phi1 = math.radians(lat1)
    phi2 = math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(d_phi / 2.0) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2.0) ** 2
    )
    c = 2.0 * math.atan2(math.sqrt(a), math.sqrt(1.0 - a))
    return round(EARTH_RADIUS_M * c, 2)
