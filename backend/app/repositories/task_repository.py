"""Data access for tasks. The overdue condition is expressed in SQL so filters and counts agree with the API."""
from datetime import date

from sqlalchemy import ColumnElement, and_, func, select
from sqlalchemy.orm import Session

from app.models.task import Task, TaskPriority, TaskStatus


def overdue_condition(today: date) -> ColumnElement[bool]:
    return and_(Task.due_date < today, Task.status != TaskStatus.COMPLETED)


class TaskRepository:
    def __init__(self, db: Session):
        self.db = db

    def get(self, task_id: int) -> Task | None:
        return self.db.get(Task, task_id)

    def list(
        self,
        *,
        status: TaskStatus | None,
        priority: TaskPriority | None,
        client_id: int | None,
        overdue_on: date | None,
        offset: int,
        limit: int,
    ) -> tuple[list[Task], int]:
        stmt = select(Task)
        if status:
            stmt = stmt.where(Task.status == status)
        if priority:
            stmt = stmt.where(Task.priority == priority)
        if client_id:
            stmt = stmt.where(Task.client_id == client_id)
        if overdue_on:
            stmt = stmt.where(overdue_condition(overdue_on))
        total = self.db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
        rows = self.db.scalars(stmt.order_by(Task.due_date, Task.id).offset(offset).limit(limit)).unique().all()
        return list(rows), total

    def add(self, task: Task) -> Task:
        self.db.add(task)
        self.db.flush()
        return task

    def delete(self, task: Task) -> None:
        self.db.delete(task)

    def count_by_status(self) -> dict[TaskStatus, int]:
        rows = self.db.execute(select(Task.status, func.count()).group_by(Task.status)).all()
        return {status: count for status, count in rows}

    def count_overdue(self, today: date) -> int:
        return self.db.scalar(select(func.count()).select_from(Task).where(overdue_condition(today))) or 0
