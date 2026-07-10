"""
C2 Phantom | 2026
config.py — Settings from environment / .env
"""

from functools import lru_cache
from pathlib import Path
from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict

_PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent
_ENV_FILE = _PROJECT_ROOT / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=_ENV_FILE, env_file_encoding="utf-8",
        case_sensitive=False, extra="ignore",
    )

    APP_NAME: str = "C2 Phantom"
    APP_VERSION: str = "1.0.0"
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    RELOAD: bool = True
    DATABASE_PATH: Path = Path("data/phantom.db")

    AES_KEY: str = Field(default="phantom-c2-32byte-key-change-me!", min_length=32, max_length=32)
    XOR_KEY: str = Field(default="phantom-c2-xor-key-change-me", min_length=8)
    BEACON_AUTH_TOKEN: str = Field(default="phantom-beacon-auth-token-change-me", min_length=8)

    CORS_ORIGINS: list[str] = [
        "http://localhost", "http://localhost:48430", "http://localhost:48432",
    ]
    LOG_LEVEL: str = "INFO"


@lru_cache
def get_settings() -> Settings:
    return Settings()

settings = get_settings()
