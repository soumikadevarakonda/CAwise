"""Application settings, read from environment variables (and backend/.env if present)."""
import os
from dataclasses import dataclass, field
from datetime import date, datetime
from pathlib import Path
from urllib.parse import quote_plus
from zoneinfo import ZoneInfo

from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parents[2]
load_dotenv(BACKEND_DIR / ".env")


def _csv(value: str) -> list[str]:
    return [item.strip() for item in value.split(",") if item.strip()]


@dataclass(frozen=True)
class Settings:
    app_name: str = os.getenv("APP_NAME", "CAWise API")
    app_version: str = "0.1.0"
    environment: str = os.getenv("APP_ENV", "development")
    timezone: str = os.getenv("APP_TIMEZONE", "Asia/Kolkata")

    db_host: str = os.getenv("DB_HOST", "localhost")
    db_port: int = int(os.getenv("DB_PORT", "3306"))
    db_user: str = os.getenv("DB_USER", "cawise")
    db_password: str = os.getenv("DB_PASSWORD", "")
    db_name: str = os.getenv("DB_NAME", "cawise")
    test_db_name: str = os.getenv("TEST_DB_NAME", "cawise_test")
    db_echo: bool = os.getenv("DB_ECHO", "false").lower() == "true"

    cors_origins: list[str] = field(
        default_factory=lambda: _csv(os.getenv("CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"))
    )

    def database_url(self, database: str | None = None) -> str:
        """SQLAlchemy URL for MySQL via PyMySQL. The password is URL-encoded so special characters work."""
        name = database or self.db_name
        return (
            f"mysql+pymysql://{quote_plus(self.db_user)}:{quote_plus(self.db_password)}"
            f"@{self.db_host}:{self.db_port}/{name}?charset=utf8mb4"
        )

    @property
    def tz(self) -> ZoneInfo:
        return ZoneInfo(self.timezone)


settings = Settings()


def today_local() -> date:
    """'Today' in the business timezone (Asia/Kolkata). Used for overdue calculations."""
    return datetime.now(settings.tz).date()
