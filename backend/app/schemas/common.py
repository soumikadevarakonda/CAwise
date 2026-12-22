"""Shared schema pieces: list envelope and timestamp formatting."""
from datetime import UTC, datetime
from typing import Annotated, Generic, TypeVar

from pydantic import BaseModel, PlainSerializer

from app.core.config import settings

T = TypeVar("T")


def _to_local_iso(value: datetime) -> str:
    """DB stores naive UTC; the API returns ISO-8601 in Asia/Kolkata, e.g. 2026-11-26T14:05:00+05:30."""
    if value.tzinfo is None:
        value = value.replace(tzinfo=UTC)
    return value.astimezone(settings.tz).isoformat(timespec="seconds")


LocalDateTime = Annotated[datetime, PlainSerializer(_to_local_iso, return_type=str)]


class Page(BaseModel, Generic[T]):
    """Every list endpoint returns this envelope."""

    items: list[T]
    total: int
    page: int
    size: int
