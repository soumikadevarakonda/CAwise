from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.task import TaskPriority, TaskStatus
from app.schemas.common import Page
from app.schemas.task import TaskCreate, TaskRead, TaskStatusUpdate, TaskUpdate
from app.services.task_service import TaskService, to_read

router = APIRouter(prefix="/api/tasks", tags=["Tasks"])

ERRORS = {404: {"description": "Task not found"}, 422: {"description": "Validation error or unknown client_id"}}


def service(db: Session = Depends(get_db)) -> TaskService:
    return TaskService(db)


@router.get("", response_model=Page[TaskRead], summary="List tasks (filter by status, priority, client, overdue)")
def list_tasks(
    status_: TaskStatus | None = Query(None, alias="status"),
    priority: TaskPriority | None = None,
    client_id: int | None = Query(None, gt=0),
    overdue: bool | None = Query(None, description="true = only overdue tasks"),
    page: int = Query(1, ge=1),
    size: int = Query(20, ge=1, le=100),
    svc: TaskService = Depends(service),
):
    items, total = svc.list_tasks(
        status=status_, priority=priority, client_id=client_id, overdue=overdue, page=page, size=size
    )
    return Page[TaskRead](items=items, total=total, page=page, size=size)


@router.get("/{task_id}", response_model=TaskRead, responses=ERRORS, summary="Get a task")
def get_task(task_id: int, svc: TaskService = Depends(service)):
    return to_read(svc.get_task(task_id))


@router.post("", response_model=TaskRead, status_code=status.HTTP_201_CREATED, responses=ERRORS, summary="Create a task")
def create_task(payload: TaskCreate, svc: TaskService = Depends(service)):
    return to_read(svc.create_task(payload))


@router.put("/{task_id}", response_model=TaskRead, responses=ERRORS, summary="Replace a task")
def update_task(task_id: int, payload: TaskUpdate, svc: TaskService = Depends(service)):
    return to_read(svc.update_task(task_id, payload))


@router.patch("/{task_id}/status", response_model=TaskRead, responses=ERRORS, summary="Change only the status")
def update_task_status(task_id: int, payload: TaskStatusUpdate, svc: TaskService = Depends(service)):
    return to_read(svc.update_status(task_id, payload.status))


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT, responses=ERRORS, summary="Delete a task")
def delete_task(task_id: int, svc: TaskService = Depends(service)):
    svc.delete_task(task_id)
