"""Business rules for tasks: client reference checks and the derived 'overdue' flag."""
from datetime import date

from sqlalchemy.orm import Session

from app.core.config import today_local
from app.core.exceptions import NotFoundError, UnprocessableError
from app.models.task import Task, TaskPriority, TaskStatus
from app.repositories.task_repository import TaskRepository
from app.schemas.task import TaskCreate, TaskRead, TaskUpdate
from app.services.client_service import ClientService


def is_overdue(task: Task, today: date) -> bool:
    """Overdue = due before today (Asia/Kolkata) and not completed. Never stored in the database."""
    return task.due_date < today and task.status != TaskStatus.COMPLETED


def to_read(task: Task, today: date | None = None) -> TaskRead:
    today = today or today_local()
    return TaskRead(
        id=task.id,
        title=task.title,
        description=task.description,
        client_id=task.client_id,
        client_name=task.client.client_name if task.client else None,
        due_date=task.due_date,
        priority=task.priority,
        status=task.status,
        is_overdue=is_overdue(task, today),
        created_at=task.created_at,
        updated_at=task.updated_at,
    )


class TaskService:
    def __init__(self, db: Session):
        self.db = db
        self.repo = TaskRepository(db)
        self.clients = ClientService(db)

    def list_tasks(
        self,
        *,
        status: TaskStatus | None,
        priority: TaskPriority | None,
        client_id: int | None,
        overdue: bool | None,
        page: int,
        size: int,
    ) -> tuple[list[TaskRead], int]:
        today = today_local()
        rows, total = self.repo.list(
            status=status,
            priority=priority,
            client_id=client_id,
            overdue_on=today if overdue else None,
            offset=(page - 1) * size,
            limit=size,
        )
        return [to_read(t, today) for t in rows], total

    def get_task(self, task_id: int) -> Task:
        task = self.repo.get(task_id)
        if task is None:
            raise NotFoundError(f"Task {task_id} was not found")
        return task

    def create_task(self, data: TaskCreate) -> Task:
        self._check_client(data.client_id)
        task = self.repo.add(Task(**data.model_dump()))
        self.db.commit()
        self.db.refresh(task)
        return task

    def update_task(self, task_id: int, data: TaskUpdate) -> Task:
        task = self.get_task(task_id)
        self._check_client(data.client_id)
        for field, value in data.model_dump().items():
            setattr(task, field, value)
        self.db.commit()
        self.db.refresh(task)
        return task

    def update_status(self, task_id: int, status: TaskStatus) -> Task:
        task = self.get_task(task_id)
        task.status = status
        self.db.commit()
        self.db.refresh(task)
        return task

    def delete_task(self, task_id: int) -> None:
        task = self.get_task(task_id)
        self.repo.delete(task)
        self.db.commit()

    # Read methods used by the dashboard.
    def status_counts(self) -> dict[TaskStatus, int]:
        return self.repo.count_by_status()

    def overdue_count(self, today: date) -> int:
        return self.repo.count_overdue(today)

    def _check_client(self, client_id: int | None) -> None:
        if client_id is not None and not self.clients.exists(client_id):
            raise UnprocessableError(
                f"Client {client_id} does not exist",
                [{"field": "client_id", "message": "Must refer to an existing client"}],
            )
