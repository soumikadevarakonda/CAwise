"""Importing this package registers every model on Base.metadata (used by Alembic and tests)."""
from app.models.client import Client, ClientStatus, ClientType
from app.models.task import Task, TaskPriority, TaskStatus

__all__ = ["Client", "ClientStatus", "ClientType", "Task", "TaskPriority", "TaskStatus"]
