# CAWise Backend (FastAPI)

Python **FastAPI** + **SQLAlchemy 2** + **Pydantic v2** + **MySQL 8**, organised as
`router → service → repository → database`.

Implemented (Phase 1): **health**, **clients**, **tasks**, **dashboard summary**.
Not yet: authentication, documents, invoices, AI (see `../IMPLEMENTATION_PLAN.md`).

## Folder structure

```
backend/
├── app/
│   ├── main.py              FastAPI app: CORS, error handlers, routers
│   ├── core/                config (.env), database (engine/session), exceptions (JSON errors)
│   ├── models/              SQLAlchemy tables: Client, Task
│   ├── schemas/             Pydantic request/response models + validation
│   ├── repositories/        SQL queries only
│   ├── services/            business rules (duplicate PAN, overdue, counts)
│   └── routers/             HTTP endpoints
├── alembic/                 migrations (versions/0001_create_clients_and_tasks.py)
├── scripts/                 seed_demo_data.py, setup_mysql.sql
├── tests/                   pytest suite (runs against MySQL database cawise_test)
├── .env.example  alembic.ini  pytest.ini  requirements.txt
```

## 1. Install

Requires Python 3.11+ (developed on 3.14) and MySQL 8.

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy .env.example .env          # then set DB_PASSWORD
```

## 2. MySQL setup (one time)

Edit `scripts/setup_mysql.sql`, replace `CHANGE_ME` with the `DB_PASSWORD` from `.env`, and run it as root:

```powershell
& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -e "source scripts/setup_mysql.sql"
```

It creates the databases `cawise` and `cawise_test` and a user `cawise` with rights on both.
Then create the tables and (optionally) load fictional demo data:

```powershell
python -m alembic upgrade head
python -m scripts.seed_demo_data     # safe to run repeatedly
```

## 3. Run

```powershell
python -m uvicorn app.main:app --reload --port 8000
```

- Swagger UI: <http://localhost:8000/docs>
- Health: <http://localhost:8000/api/health>
- The React dev server proxies `/api` to port 8000 (`frontend/vite.config.ts`).

## 4. Test

```powershell
python -m pytest
```

Tests use the separate `cawise_test` database (created by the setup script); every test starts from empty tables.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/health` | App status + database connectivity (503 if the DB is down) |
| GET | `/api/clients?search=&status=&client_type=&page=&size=` | List clients |
| GET | `/api/clients/{id}` | Get a client |
| POST | `/api/clients` | Create (PAN/GSTIN/phone validated; duplicate PAN → 409) |
| PUT | `/api/clients/{id}` | Replace a client |
| DELETE | `/api/clients/{id}` | Delete (its tasks are kept and unlinked) |
| GET | `/api/tasks?status=&priority=&client_id=&overdue=&page=&size=` | List tasks |
| GET | `/api/tasks/{id}` | Get a task |
| POST | `/api/tasks` | Create |
| PUT | `/api/tasks/{id}` | Replace |
| PATCH | `/api/tasks/{id}/status` | Change status only |
| DELETE | `/api/tasks/{id}` | Delete |
| GET | `/api/dashboard/summary` | Counts computed from the database |

Conventions:
- Lists return `{"items": [...], "total": n, "page": p, "size": s}`.
- Errors return `{"error": {"code": "...", "message": "...", "details": [{"field": "...", "message": "..."}]}}`
  with 404 (not found), 409 (duplicate), 422 (validation / unknown client), 503 (database unavailable).
- Timestamps are stored in UTC and returned in Asia/Kolkata time (`+05:30`).
- `is_overdue` is computed (due date before today in IST and status not COMPLETED); it is never stored.
