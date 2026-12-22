"""CAWise API entry point.  Run:  uvicorn app.main:app --reload   (Swagger UI at /docs)"""
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.core.exceptions import register_exception_handlers
from app.routers import clients, dashboard, health, tasks

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")


def create_app() -> FastAPI:
    app = FastAPI(
        title=settings.app_name,
        version=settings.app_version,
        description="Backend for CAWise — AI-powered practice management for Chartered Accountants. "
        "Phase 1: clients, tasks and dashboard summary.",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allow_headers=["Content-Type", "Authorization"],
    )
    register_exception_handlers(app)
    for module in (health, clients, tasks, dashboard):
        app.include_router(module.router)
    return app


app = create_app()
