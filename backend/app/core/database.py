"""SQLAlchemy engine, session factory and the FastAPI session dependency."""
from collections.abc import Iterator
from datetime import UTC, datetime

from sqlalchemy import DateTime, create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, sessionmaker

from app.core.config import settings


def utc_now() -> datetime:
    """Timestamps are stored in UTC (naive DATETIME columns) and shown in IST by the API schemas."""
    return datetime.now(UTC).replace(tzinfo=None)


class Base(DeclarativeBase):
    pass


class TimestampMixin:
    created_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now, nullable=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=utc_now, onupdate=utc_now, nullable=False)


def build_engine(url: str) -> Engine:
    # pool_pre_ping avoids "MySQL server has gone away" after idle periods.
    return create_engine(url, pool_pre_ping=True, pool_recycle=3600, echo=settings.db_echo)


engine = build_engine(settings.database_url())
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def get_db() -> Iterator[Session]:
    """FastAPI dependency: one session per request, always closed afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ping(db: Session) -> None:
    """Raises if the database cannot execute a trivial query."""
    db.execute(text("SELECT 1"))
