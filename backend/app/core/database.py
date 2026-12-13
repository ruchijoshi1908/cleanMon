import logging

from supabase import Client, create_client

from app.core.config import Settings, get_settings

logger = logging.getLogger(__name__)


class SupabaseManager:
    """Lazy-initialized Supabase client manager."""

    def __init__(self, settings: Settings | None = None) -> None:
        self._settings = settings or get_settings()
        self._client: Client | None = None

    @property
    def is_configured(self) -> bool:
        return self._settings.DATABASE_ENABLED and self._settings.supabase_configured

    def get_client(self) -> Client | None:
        """Lazily create and return the Supabase client, or None if not configured."""
        if not self.is_configured:
            return None
        if self._client is None:
            key = (
                self._settings.SUPABASE_SERVICE_ROLE_KEY.strip()
                or self._settings.SUPABASE_ANON_KEY.strip()
            )
            self._client = create_client(self._settings.SUPABASE_URL.strip(), key)
        return self._client

    def check_connectivity(self) -> bool:
        """Verify actual database connectivity without claiming readiness from config alone."""
        if not self.is_configured:
            return False
        try:
            client = self.get_client()
            if client is None:
                return False
            # Lightweight query against a core table to verify live connectivity
            client.table("wards").select("id").limit(1).execute()
            return True
        except Exception as exc:  # noqa: BLE001
            logger.warning("Database connectivity check failed: %s", type(exc).__name__)
            return False


_db_manager: SupabaseManager | None = None


def get_db_manager() -> SupabaseManager:
    """Return singleton SupabaseManager instance."""
    global _db_manager
    if _db_manager is None:
        _db_manager = SupabaseManager()
    return _db_manager
