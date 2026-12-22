"""Test setup: runs against a separate MySQL database (TEST_DB_NAME, default cawise_test).

The schema is created with the real Alembic migration, so the migration itself is tested too.
Tables are emptied before every test, so tests are independent.
"""
import pytest
from alembic import command
from alembic.config import Config
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import sessionmaker

from app.core.config import BACKEND_DIR, settings
from app.core.database import build_engine, get_db
from app.main import app

TEST_URL = settings.database_url(settings.test_db_name)


@pytest.fixture(scope="session")
def engine():
    if settings.test_db_name == settings.db_name:
        pytest.exit("TEST_DB_NAME must differ from DB_NAME — tests delete all rows.", returncode=2)
    eng = build_engine(TEST_URL)
    with eng.connect() as conn:
        conn.execute(text("SELECT 1"))
    cfg = Config(str(BACKEND_DIR / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND_DIR / "alembic"))
    cfg.cmd_opts = type("Opts", (), {"x": [f"db={settings.test_db_name}"]})()
    command.upgrade(cfg, "head")
    yield eng
    eng.dispose()


@pytest.fixture()
def db_session(engine):
    with engine.begin() as conn:
        conn.execute(text("DELETE FROM tasks"))
        conn.execute(text("DELETE FROM clients"))
    TestingSession = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    session = TestingSession()
    yield session
    session.close()


@pytest.fixture()
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


def client_payload(**overrides) -> dict:
    data = {
        "client_name": "Sharma Traders",
        "client_type": "INDIVIDUAL",
        "email": "accounts@example.com",
        "phone": "+91 98220 41536",
        "pan_number": "bqkps4821l",
        "gstin": "27BQKPS4821L1ZK",
        "address": "Shop 14, Market Yard, Pune 411037",
    }
    data.update(overrides)
    return data
