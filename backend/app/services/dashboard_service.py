"""Dashboard summary: every number is counted from the database on request (nothing hard-coded or cached).

The dashboard owns no tables; it asks the client and task services for counts."""
from sqlalchemy.orm import Session

from app.core.config import today_local
from app.models.client import ClientStatus
from app.models.task import TaskStatus
from app.schemas.dashboard import DashboardSummary
from app.services.client_service import ClientService
from app.services.task_service import TaskService


class DashboardService:
    def __init__(self, db: Session):
        self.clients = ClientService(db)
        self.tasks = TaskService(db)

    def summary(self) -> DashboardSummary:
        today = today_local()
        clients = self.clients.status_counts()
        tasks = self.tasks.status_counts()
        return DashboardSummary(
            total_clients=sum(clients.values()),
            active_clients=clients.get(ClientStatus.ACTIVE, 0),
            inactive_clients=clients.get(ClientStatus.INACTIVE, 0),
            total_tasks=sum(tasks.values()),
            pending_tasks=tasks.get(TaskStatus.TODO, 0),
            in_progress_tasks=tasks.get(TaskStatus.IN_PROGRESS, 0),
            completed_tasks=tasks.get(TaskStatus.COMPLETED, 0),
            overdue_tasks=self.tasks.overdue_count(today),
            as_of=today,
        )
