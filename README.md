   # CAWise

AI-powered practice management for Chartered Accountant firms in India — clients, engagements,
statutory compliance, documents, GST invoicing and firm analytics in one workspace.

> **Current status: Phase 1A (frontend) + Phase 1B (FastAPI backend) complete.**
> The frontend is complete and navigable using **static demo data** (marked “Demo data” in the UI).
> The backend serves **clients, tasks and a dashboard summary** from MySQL (`/docs` for Swagger UI); the UI is not yet wired to it.
> No authentication or live AI yet. See [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md).

## Documentation

| Document | Contents |
|---|---|
| [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) | Architecture, module ownership, routes, database design, API contracts, design system |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Phased delivery plan and what is completed vs deferred |

## Run the backend (FastAPI)

Requirements: Python 3.11+ and MySQL 8. Full instructions: [backend/README.md](backend/README.md).

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env                 # set DB_PASSWORD; run scripts/setup_mysql.sql once as MySQL root
python -m alembic upgrade head
python -m scripts.seed_demo_data       # optional fictional data
python -m uvicorn app.main:app --reload --port 8000
```

Swagger UI: <http://localhost:8000/docs> · Health: <http://localhost:8000/api/health> · Tests: `python -m pytest`

## Run the frontend

Requirements: **Node.js 20.19+ or 22.12+** (developed on Node 24) and npm.

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>.

| Command | Purpose |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run lint` | Lint (oxlint) |
| `npm run typecheck` | TypeScript project check |
| `npm run test` | Unit + routing tests (Vitest, jsdom) |
| `npm run build` | Type-check and production build to `frontend/dist` |
| `npm run preview` | Serve the production build locally |

### Things to try in the demo

- **Ctrl K** — global search across clients (by name, code, PAN, city) and pages.
- **Clients** — search, status tabs, entity-type and manager filters; open a client to switch between
  Overview / Engagements / Tasks / Documents / Invoices tabs; reveal masked PAN/GSTIN.
- **Tasks** — list and Kanban board views, overdue-only toggle, task detail drawer.
- **Calendar** — month navigation; deadlines are projected from tasks and invoices.
- **Doc Intelligence** — sample AI extraction with a PAN-mismatch alert.
- **AI Assistant** — suggested prompts answered by a rule-based demo responder over the sample data.
- **Reports** — every report exports a real CSV of the data shown.
- Actions that need the backend (save, upload, issue invoice, …) show an honest
  “preview only — nothing was saved” message naming the phase that enables them.

## Repository layout

```
CAWise/
├── PROJECT_STRUCTURE.md
├── IMPLEMENTATION_PLAN.md
├── frontend/           React 19 + Vite 7 + TypeScript + Tailwind CSS v4 + shadcn/ui
│   └── src/
│       ├── app/        router, providers, error pages
│       ├── components/ ui (shadcn primitives) · layout (shell) · common (shared building blocks)
│       ├── features/   one folder per module (dashboard, clients, tasks, …)
│       ├── demo/       Phase 1A static sample data (replaced by API calls from Phase 2)
│       ├── lib/        formatting, validators, constants, helpers
│       └── types/      shared enums
└── backend/            FastAPI + SQLAlchemy + MySQL API (clients, tasks, dashboard summary)
```

## Troubleshooting (Windows)

**“An Application Control policy has blocked this file” / “Cannot find native binding” from Vite.**
Windows Smart App Control can block very new native Node binaries. The project is pinned to the
Vite 7 toolchain (Rollup + esbuild), whose binaries are not blocked on the development machine.
If you still see this after `npm install`, delete `frontend/node_modules` and reinstall.

**`alembic` / `uvicorn` “Permission denied”.** Smart App Control may block the generated `.exe` launchers; run them as
modules instead: `python -m alembic …`, `python -m uvicorn …`, `python -m pytest`.
