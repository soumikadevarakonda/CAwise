from sqlalchemy import text


def test_app_starts_and_docs_available(client):
    assert client.get("/docs").status_code == 200
    schema = client.get("/openapi.json").json()
    assert "/api/clients" in schema["paths"]
    assert "/api/dashboard/summary" in schema["paths"]


def test_health_reports_database_up(client):
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["database"]["status"] == "up"
    assert body["timezone"] == "Asia/Kolkata"
    assert body["server_time"].endswith("+05:30")


def test_database_connectivity(db_session):
    assert db_session.execute(text("SELECT 1")).scalar() == 1
    tables = {row[0] for row in db_session.execute(text("SHOW TABLES"))}
    assert {"clients", "tasks", "alembic_version"} <= tables


def test_cors_allows_frontend_origin(client):
    res = client.options(
        "/api/clients",
        headers={"Origin": "http://localhost:5173", "Access-Control-Request-Method": "GET"},
    )
    assert res.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_unknown_route_is_json_404(client):
    res = client.get("/api/does-not-exist")
    assert res.status_code == 404
    assert res.headers["content-type"].startswith("application/json")
