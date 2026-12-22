from datetime import date

from pydantic import BaseModel, Field, field_validator

from app.models.task import TaskPriority, TaskStatus
from app.schemas.common import LocalDateTime


class TaskBase(BaseModel):
    title: str = Field(min_length=3, max_length=200, examples=["GSTR-3B filing · Nov 2026"])
    description: str | None = Field(default=None, max_length=2000)
    client_id: int | None = Field(default=None, gt=0, description="Optional link to a client")
    due_date: date = Field(examples=["2026-12-20"])
    priority: TaskPriority = TaskPriority.MEDIUM
    status: TaskStatus = TaskStatus.TODO

    @field_validator("title")
    @classmethod
    def strip_title(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 3:
            raise ValueError("Title must have at least 3 characters")
        return v

    @field_validator("description")
    @classmethod
    def blank_description_to_none(cls, v: str | None) -> str | None:
        if v is None:
            return None
        return v.strip() or None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(TaskBase):
    """PUT replaces the whole task."""


class TaskStatusUpdate(BaseModel):
    status: TaskStatus


class TaskRead(BaseModel):
    id: int
    title: str
    description: str | None
    client_id: int | None
    client_name: str | None = Field(description="Convenience field for display; derived from the linked client")
    due_date: date
    priority: TaskPriority
    status: TaskStatus
    is_overdue: bool = Field(description="Derived: due_date is before today (Asia/Kolkata) and status is not COMPLETED")
    created_at: LocalDateTime
    updated_at: LocalDateTime
