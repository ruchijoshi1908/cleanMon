from functools import lru_cache

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Application settings loaded from environment variables and .env."""

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=True,
        extra="ignore",
    )

    APP_NAME: str = "CleanMon GO API"
    APP_VERSION: str = "0.1.0"
    APP_ENV: str = "development"
    HOST: str = "127.0.0.1"
    PORT: int = 8000

    CORS_ORIGINS: list[str] = Field(
        default_factory=lambda: ["http://localhost:5173", "http://127.0.0.1:5173"]
    )

    SUPABASE_URL: str = ""
    SUPABASE_ANON_KEY: str = ""
    SUPABASE_SERVICE_ROLE_KEY: str = ""

    AI_ENABLED: bool = False
    AI_DEVICE: str = "CPU"
    AI_MODEL_PATH: str = ""
    DATABASE_ENABLED: bool = False

    @property
    def supabase_configured(self) -> bool:
        """Return True if Supabase URL and at least one key are provided."""
        return bool(
            self.SUPABASE_URL.strip()
            and (self.SUPABASE_ANON_KEY.strip() or self.SUPABASE_SERVICE_ROLE_KEY.strip())
        )


@lru_cache
def get_settings() -> Settings:
    """Return cached application settings instance."""
    return Settings()
