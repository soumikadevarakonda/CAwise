import time
from datetime import datetime

from fastapi import APIRouter, Depends, Response, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db, ping

router = APIRouter(prefix="/api", tags=["Health"])


@router.get("/health", summary="Backend and database health")
def health(response: Response, db: Session = Depends(get_db)) -> dict:
    started = time.perf_counter()
    try:
        ping(db)
        database = {"status": "up", "latency_ms": round((time.perf_counter() - started) * 1000, 2)}
        overall = "ok"
    except Exception as exc:  # report, don't crash: the health check must always answer
        database = {"status": "down", "error": exc.__class__.__name__}
        overall = "degraded"
        response.status_code = status.HTTP_503_SERVICE_UNAVAILABLE
    return {
        "status": overall,
        "app": settings.app_name,
        "version": settings.app_version,
        "environment": settings.environment,
        "timezone": settings.timezone,
        "server_time": datetime.now(settings.tz).isoformat(timespec="seconds"),
        "database": database,
    }
