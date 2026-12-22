from datetime import timedelta

from app.core.config import today_local
from conftest import client_payload


def _task(**overrides) -> dict:
    data = {
        "title": "GSTR-3B filing",
        "description": "Monthly return",
        "due_date": (today_local() + timedelta(days=10)).isoformat(),
        "priority": "HIGH",
        "status": "TODO",
    }
    data.update(overrides)
    return data


def test_create_task_linked_to_client_and_update_status(client):
    cid = client.post("/api/clients", json=client_payload()).json()["id"]
    res = client.post("/api/tasks", json=_task(client_id=cid))
    assert res.status_code == 201, res.text
    task = res.json()
    assert task["client_name"] == "Sharma Traders"
    assert task["is_overdue"] is False

    patched = client.patch(f"/api/tasks/{task['id']}/status", json={"status": "IN_PROGRESS"})
    assert patched.status_code == 200
    assert patched.json()["status"] == "IN_PROGRESS"

    replaced = client.put(f"/api/tasks/{task['id']}", json=_task(title="GSTR-3B filing · Nov", client_id=None, priority="LOW"))
    assert replaced.status_code == 200
    assert replaced.json()["client_id"] is None and replaced.json()["priority"] == "LOW"

    assert client.delete(f"/api/tasks/{task['id']}").status_code == 204
    assert client.get(f"/api/tasks/{task['id']}").status_code == 404


def test_overdue_is_derived_from_due_date_and_status(client):
    past = (today_local() - timedelta(days=3)).isoformat()
    overdue = client.post("/api/tasks", json=_task(title="Late return", due_date=past)).json()
    assert overdue["is_overdue"] is True

    done = client.patch(f"/api/tasks/{overdue['id']}/status", json={"status": "COMPLETED"}).json()
    assert done["is_overdue"] is False  # completed tasks are never overdue

    due_today = client.post("/api/tasks", json=_task(title="Due today", due_date=today_local().isoformat())).json()
    assert due_today["is_overdue"] is False


def test_filter_tasks_by_status_priority_and_overdue(client):
    past = (today_local() - timedelta(days=2)).isoformat()
    client.post("/api/tasks", json=_task(title="Overdue high", due_date=past, priority="HIGH"))
    client.post("/api/tasks", json=_task(title="Future low", priority="LOW"))
    client.post("/api/tasks", json=_task(title="Finished", status="COMPLETED", due_date=past))

    assert client.get("/api/tasks").json()["total"] == 3
    assert client.get("/api/tasks", params={"priority": "LOW"}).json()["items"][0]["title"] == "Future low"
    assert client.get("/api/tasks", params={"status": "COMPLETED"}).json()["total"] == 1
    overdue = client.get("/api/tasks", params={"overdue": "true"}).json()
    assert [t["title"] for t in overdue["items"]] == ["Overdue high"]


def test_invalid_task_requests(client):
    bad = client.post("/api/tasks", json=_task(title="  ", priority="URGENT", due_date="not-a-date"))
    assert bad.status_code == 422
    fields = {d["field"] for d in bad.json()["error"]["details"]}
    assert {"title", "priority", "due_date"} <= fields

    unknown_client = client.post("/api/tasks", json=_task(client_id=999999))
    assert unknown_client.status_code == 422
    assert unknown_client.json()["error"]["details"][0]["field"] == "client_id"

    assert client.patch("/api/tasks/999999/status", json={"status": "TODO"}).status_code == 404
    assert client.patch("/api/tasks/1/status", json={"status": "DONE"}).status_code == 422


def test_deleting_client_keeps_its_tasks_unlinked(client):
    cid = client.post("/api/clients", json=client_payload()).json()["id"]
    tid = client.post("/api/tasks", json=_task(client_id=cid)).json()["id"]
    assert client.delete(f"/api/clients/{cid}").status_code == 204
    task = client.get(f"/api/tasks/{tid}").json()
    assert task["client_id"] is None and task["client_name"] is None


def test_dashboard_summary_counts_from_database(client):
    empty = client.get("/api/dashboard/summary").json()
    assert empty["total_clients"] == 0 and empty["total_tasks"] == 0

    client.post("/api/clients", json=client_payload())
    client.post("/api/clients", json=client_payload(client_name="Neha Gupta", pan_number="CKLPG4410H", gstin=None, status="INACTIVE"))
    past = (today_local() - timedelta(days=1)).isoformat()
    client.post("/api/tasks", json=_task(title="Todo future"))
    client.post("/api/tasks", json=_task(title="Todo overdue", due_date=past))
    client.post("/api/tasks", json=_task(title="Doing overdue", status="IN_PROGRESS", due_date=past))
    client.post("/api/tasks", json=_task(title="Done late", status="COMPLETED", due_date=past))

    s = client.get("/api/dashboard/summary").json()
    assert s == {
        "total_clients": 2,
        "active_clients": 1,
        "inactive_clients": 1,
        "total_tasks": 4,
        "pending_tasks": 2,
        "in_progress_tasks": 1,
        "completed_tasks": 1,
        "overdue_tasks": 2,
        "as_of": today_local().isoformat(),
    }
