from datetime import date

from pydantic import BaseModel, Field


class DashboardSummary(BaseModel):
    """All values are counted from the database on every request."""

    total_clients: int
    active_clients: int
    inactive_clients: int
    total_tasks: int
    pending_tasks: int = Field(description="Tasks with status TODO (not started)")
    in_progress_tasks: int
    completed_tasks: int
    overdue_tasks: int = Field(description="Not completed and due before today (Asia/Kolkata)")
    as_of: date = Field(description="The 'today' used for the overdue calculation")
