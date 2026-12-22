# CAWise — Project Structure & Architecture

> Status: **Frontend Phase 1A and backend Phase 1B implemented** (2026-11-26). Everything else is design.
> Companion document: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md)
>
> **Phase 1A note (2026-11-26):** the frontend foundation now exists. Where implementation required a change, this document was updated — see §2.4 for the toolchain decisions and the ⚑ markers in §4 and §7.
>
> **Backend stack change (2026-11-26):** the backend is **Python FastAPI + SQLAlchemy 2 + Pydantic v2 + MySQL** (replacing the earlier Java/Spring Boot design). See §2.5 and §5. ✅ marks what is implemented.

---

## Table of Contents

1. [Project Overview & Objectives](#1-project-overview--objectives)
2. [Technology Stack & Architectural Decisions](#2-technology-stack--architectural-decisions)
3. [Repository Layout](#3-repository-layout)
4. [Frontend Folder Structure](#4-frontend-folder-structure)
5. [Backend Folder Structure](#5-backend-folder-structure)
6. [Module Ownership & Boundaries](#6-module-ownership--boundaries)
7. [Routing & Navigation](#7-routing--navigation)
8. [Database Design](#8-database-design)
9. [REST API Reference](#9-rest-api-reference)
10. [Authentication & Authorization](#10-authentication--authorization)
11. [AI Integration Architecture](#11-ai-integration-architecture)
12. [Document Upload & Processing Flow](#12-document-upload--processing-flow)
13. [Frontend–Backend Integration Flow](#13-frontendbackend-integration-flow)
14. [Environment Variables & Configuration](#14-environment-variables--configuration)
15. [Error Handling & Validation Strategy](#15-error-handling--validation-strategy)
16. [Design System & Reusable UI Components](#16-design-system--reusable-ui-components)
17. [Explicitly Out of Scope (MVP)](#17-explicitly-out-of-scope-mvp)

---

## 1. Project Overview & Objectives

**CAWise** is an AI-assisted practice management platform for Chartered Accountant (CA) firms in India. It replaces spreadsheets, WhatsApp follow-ups and paper registers with one workspace for clients, engagements, statutory compliance, documents, billing and firm analytics.

### Primary users

| Role | Typical person | Primary needs |
|---|---|---|
| `ADMIN` | Partner / firm owner | Full control, users, billing, firm-wide analytics |
| `MANAGER` | Senior / manager | Clients, engagements, task allocation, review, invoices |
| `STAFF` | Article assistant / junior | Own tasks, document collection, client information |

### MVP objectives

1. A polished, consistent, premium fintech-style UI across every module.
2. Complete core workflow: **Client → Engagement (service) → Compliance tasks → Documents → Invoice → Payment**.
3. Automatic generation of statutory compliance tasks (GST, TDS, Income Tax, ROC) from engagements.
4. AI document intelligence (extraction, summary, PAN/GSTIN cross-checks) using Google Gemini.
5. AI practice assistant that answers questions over live firm data (read-only).
6. Role-aware dashboard, notifications and reports.
7. The application stays **fully functional when the AI API is unavailable** (mock provider fallback).

### Single-tenant decision

The MVP is **single-tenant**: one deployment = one CA firm. Firm details live in a single `firm_profile` row. This avoids tenant scoping on every query. Converting to multi-tenant later requires adding `firm_id` to root tables — recorded as a known risk in the implementation plan.

---

## 2. Technology Stack & Architectural Decisions

### 2.1 Stack

| Layer | Technology | Notes |
|---|---|---|
| Frontend framework | React 19 + Vite 7 + TypeScript 7 | SPA, strict TS (see §2.4 for why Vite 7) |
| Styling | Tailwind CSS (v4) + shadcn/ui | shadcn components copied into `components/ui` |
| Routing | React Router | Data-less routes; nested layout routes |
| HTTP | Axios | Single configured instance with interceptors |
| Forms | React Hook Form + Zod (`@hookform/resolvers`) | |
| Charts | Recharts | |
| Icons | Lucide React | |
| Lint | oxlint | Vite template default; `.oxlintrc.json` |
| Backend ✅ | Python 3.11+ (developed on 3.14), FastAPI, Uvicorn | Single modular backend; router → service → repository |
| Validation ✅ | Pydantic v2 | Request/response schemas, PAN/GSTIN/phone validation |
| Persistence ✅ | SQLAlchemy 2 ORM + PyMySQL | Synchronous sessions, one per request |
| Database ✅ | MySQL 8.0 | Alembic migrations |
| Security (planned, Phase 2) | JWT (PyJWT, HS256) + bcrypt password hashing | Stateless; FastAPI dependencies for auth/roles |
| AI | Google Gemini API (REST) | Backend-only; key never reaches browser |
| Backend packaging | `requirements.txt` + virtual environment | `pip install -r requirements.txt` |
| API testing ✅ | pytest + FastAPI TestClient (httpx) against MySQL; Swagger UI at `/docs` | |

### 2.2 Justified additional dependencies

Kept to a minimum. Each addition below removes significant hand-written code or is required by shadcn/ui.

| Dependency | Side | Why |
|---|---|---|
| `@tanstack/react-query` | FE | Server-state caching, loading/error states, cache invalidation after mutations. Prevents re-implementing this in every page. |
| `@tanstack/react-table` | FE | Headless table engine used by shadcn's DataTable pattern (sorting, column visibility). |
| `sonner` | FE | Toast notifications (shadcn's recommended toast). |
| `date-fns` | FE | Date formatting and calendar month-grid calculation (no full calendar library). |
| `cn` (shadcn's official class merger), `class-variance-authority`, `radix-ui`, `cmdk`, `tw-animate-css` | FE | Required by the current shadcn/ui generator (replaces `clsx` + `tailwind-merge`). |
| `@fontsource-variable/inter` | FE | Self-hosted Inter font (no external CDN). |
| `alembic` ✅ | BE | Versioned, reviewable schema migrations. |
| `python-dotenv` ✅ | BE | Loads `backend/.env` for local configuration. |
| `email-validator` ✅ | BE | Enables Pydantic `EmailStr`. |
| `cryptography` ✅ | BE | Required by PyMySQL for MySQL 8's default `caching_sha2_password` authentication. |
| `tzdata` ✅ | BE | IANA timezone data so `Asia/Kolkata` resolves on Windows. |
| `pytest`, `httpx` ✅ | BE test | API tests through FastAPI's TestClient against a separate MySQL test database. |
| `PyJWT`, `bcrypt` (Phase 2) | BE | Token signing and password hashing. |
| Vitest + React Testing Library | FE test | Unit/component tests. |
| Playwright (Phase 10, optional) | FE test | Smoke E2E of the main workflow. |

**Deliberately not used:** async database drivers (synchronous SQLAlchemy is simpler and sufficient), Redis/Celery, Redux/Zustand (React Query + Context suffice), FullCalendar (custom month grid), PDF libraries (invoice printing via print stylesheet), WebSockets (notification polling), message brokers, microservices, a Gemini SDK (plain REST via `httpx` keeps the dependency surface small and the API version explicit).

### 2.3 Key architectural decisions

| # | Decision | Rationale |
|---|---|---|
| AD-1 | **Single modular backend, layered** | One FastAPI app; each module has a model, schema, repository, service and router file (router → service → repository → database). |
| AD-2 | **A module's repository is used only by that module** | Other modules call the owning module's *service* (read methods). Enforces ownership boundaries. |
| AD-3 | **Read-only aggregators** (Dashboard, Calendar, Reports, AI Assistant) own **no tables** | They compose data from owning modules' services. No duplicated business data. |
| AD-4 | **In-process domain events** (a small dispatcher, Phase 4+) for cross-module side-effects | e.g. `TaskAssignedEvent` → Notifications; `EngagementActivatedEvent` → Compliance task generation. Decouples modules without a broker. |
| AD-5 | **Derived states are computed, not stored** | `OVERDUE` for tasks and invoices is derived from `due_date` + status. Avoids stale data and nightly fix-up jobs. |
| AD-6 | **AI behind a provider interface** (`GeminiAiProvider` / `MockAiProvider`) | App works without an API key; demos are deterministic. |
| AD-7 | **Files on local disk behind `FileStorageService`** | Simple for MVP; interface allows S3/GCS later. Only metadata in MySQL. |
| AD-8 | **Alembic migrations, one or more per phase** ✅ | Reviewable schema history; tests build their schema from the same migrations. |
| AD-9 | **One JSON error envelope** ✅ `{"error": {code, message, details[]}}` | One error contract for every endpoint (§15). |
| AD-10 | **Business timezone `Asia/Kolkata`** ✅ | Timestamps stored in UTC and returned in IST (`+05:30`); "today" for overdue checks comes from `today_local()`. |

### 2.4 Toolchain decisions made in Phase 1A

| Decision | Reason |
|---|---|
| **Vite 7.3 (Rollup + esbuild) instead of Vite 8 (Rolldown)** | Windows Smart App Control on the development machine blocks Rolldown's native binary (`An Application Control policy has blocked this file`). Vite 7's binaries load fine. Revisit when Rolldown binaries gain reputation; no code change needed to upgrade. |
| **oxlint instead of ESLint** | Shipped by the current Vite React template; much faster, sufficient rule set (`react`, `typescript`, `oxc`). |
| **`@testing-library/jest-dom` 6 with Vitest 4** | jest-dom 8 requires Vitest 5, which requires Vite 8. |
| **Axios, React Hook Form, Zod, TanStack Query/Table not installed yet** | Phase 1A has no API or persisted forms. They are added in Phase 2/3 when first needed (rule: no unused dependencies). `DataTable` is a lightweight in-house table with the same props it will keep when server pagination arrives. |
| **Static demo data in `src/demo/`** | Single, clearly-labelled source for the UI preview; aggregators (dashboard, calendar, reports, assistant) derive from it via `demo/selectors.ts` exactly as the real aggregators will call owning services. Deleted module-by-module as APIs land. |

### 2.5 Backend technology decision (2026-11-26)

The backend was originally designed for Java/Spring Boot. It is implemented with **Python FastAPI** instead, by
project decision, because it is simpler to build, run and explain for the capstone, needs no JDK, and keeps the same
architecture: one modular backend, MySQL, REST/JSON, OpenAPI documentation and migrations.

| Concern | Choice |
|---|---|
| Web framework | FastAPI + Uvicorn (`python -m uvicorn app.main:app`) |
| ORM / DB driver | SQLAlchemy 2 (sync) + PyMySQL |
| Validation / serialisation | Pydantic v2 |
| Migrations | Alembic (`python -m alembic upgrade head`) |
| Configuration | Environment variables / `backend/.env` via python-dotenv |
| Tests | pytest + TestClient against the `cawise_test` MySQL database |
| API docs | Built-in OpenAPI: `/docs` (Swagger UI) and `/openapi.json` |

Windows note: Smart App Control blocks the generated `alembic.exe` / `uvicorn.exe` launchers on the development machine,
so commands are run as Python modules (`python -m alembic`, `python -m uvicorn`).

---

## 3. Repository Layout

```
CAWise/
├── PROJECT_STRUCTURE.md          # This document
├── IMPLEMENTATION_PLAN.md        # Phased delivery plan
├── README.md                     # Setup & run instructions (Phase 1)
├── .gitignore
├── .editorconfig
├── docker-compose.yml            # MySQL for local dev (Phase 1); full stack (Phase 10)
├── docs/
│   ├── postman/
│   │   └── CAWise.postman_collection.json
│   └── screenshots/              # UI review captures (optional)
├── frontend/                     # React + Vite SPA
└── backend/                      # FastAPI application (Python)
```

---

## 4. Frontend Folder Structure

```
frontend/
├── index.html
├── package.json
├── vite.config.ts                 # @ alias, /api dev proxy → :8000 (FastAPI)
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── components.json                # shadcn/ui config
├── .oxlintrc.json                 # Lint config (oxlint) ⚑
├── .env.example
├── public/
│   └── favicon.svg
└── src/
    ├── main.tsx                   # Root render, providers
    ├── App.tsx                    # <RouterProvider />
    ├── index.css                  # Tailwind import + design tokens (CSS variables)
    │
    ├── app/
    │   ├── router.tsx             # Route tree (see §7), lazy-loaded pages
    │   ├── providers.tsx          # Toaster, TooltipProvider, NotificationsProvider (+ QueryClient, Auth in Phase 2)
    │   ├── NotFoundPage.tsx       # ⚑ 404 inside the shell
    │   ├── RootErrorPage.tsx      # ⚑ last-resort error screen for shell-level failures
    │   └── query-client.ts        # React Query defaults (Phase 2)
    │
    ├── components/
    │   ├── ui/                    # shadcn/ui generated primitives (button, input, dialog, sheet,
    │   │                          #   table, tabs, badge, card, dropdown-menu, select, popover,
    │   │                          #   command, calendar, skeleton, tooltip, avatar, form, ...)
    │   ├── layout/
    │   │   ├── AppShell.tsx       # Sidebar + Topbar + <Outlet/>
    │   │   ├── Sidebar.tsx        # Navy sidebar, role-filtered nav groups, collapse
    │   │   ├── SidebarNavItem.tsx
    │   │   ├── Topbar.tsx         # Global search trigger, NotificationBell, UserMenu
    │   │   ├── MobileNav.tsx      # Sheet-based nav < lg breakpoint
    │   │   ├── PageHeader.tsx     # Title, description, breadcrumbs, primary actions
    │   │   ├── NotificationBell.tsx
    │   │   └── UserMenu.tsx
    │   └── common/
    │       ├── DataTable/         # DataTable, DataTablePagination, DataTableToolbar,
    │       │                      #   DataTableColumnHeader, DataTableRowActions
    │       ├── StatusBadge.tsx    # Single status→colour mapping for all modules
    │       ├── KpiCard.tsx
    │       ├── ChartCard.tsx
    │       ├── EmptyState.tsx
    │       ├── ErrorState.tsx
    │       ├── LoadingState.tsx   # Skeleton presets (table, cards, detail)
    │       ├── ConfirmDialog.tsx
    │       ├── FormDialog.tsx     # Dialog/Sheet wrapper for RHF forms
    │       ├── FileDropzone.tsx
    │       ├── SearchInput.tsx    # Debounced
    │       ├── FilterBar.tsx
    │       ├── EntityCombobox.tsx # Async picker (clients, users, engagements)
    │       ├── DatePicker.tsx
    │       ├── CurrencyText.tsx   # ₹ formatting (en-IN lakh/crore grouping)
    │       ├── DateText.tsx       # Relative / absolute date display
    │       ├── UserAvatar.tsx
    │       ├── RoleGuard.tsx      # Hides UI by role
    │       ├── AiBadge.tsx        # Violet "AI" marker for AI-generated content
    │       ├── AiProviderNotice.tsx # "Demo AI mode" banner (documents + assistant) — Phase 6
    │       ├── DemoDataBadge.tsx  # ⚑ "Demo data" marker on screens using static data (Phase 1A)
    │       ├── PhaseNotice.tsx    # ⚑ "Coming in Phase N" inline banner
    │       ├── DetailList.tsx     # ⚑ label/value grid for drawers and profile cards
    │       ├── status.ts          # ⚑ status → tone/label mapping used by StatusBadge, boards, charts
    │       └── ErrorBoundary.tsx
    │
    ├── features/                  # One folder per backend module (same ownership)
    │   ├── auth/
    │   │   ├── api.ts             # login, me, updateProfile, changePassword
    │   │   ├── AuthContext.tsx    # user, token, login(), logout(), hasRole()
    │   │   ├── ProtectedRoute.tsx # Auth + role gate
    │   │   ├── schemas.ts
    │   │   ├── types.ts
    │   │   └── pages/LoginPage.tsx
    │   ├── users/
    │   │   ├── api.ts, hooks.ts, schemas.ts, types.ts
    │   │   └── components/ (UsersTable, UserFormDialog, ResetPasswordDialog)
    │   ├── clients/
    │   │   ├── api.ts, hooks.ts, schemas.ts, types.ts
    │   │   ├── components/ (ClientsTable, ClientFormSheet, ClientHeaderCard,
    │   │   │                ClientOverviewTab, ClientStatusMenu)
    │   │   └── pages/ (ClientsListPage, ClientDetailPage)
    │   ├── engagements/           # Services catalog + engagements
    │   │   ├── api.ts, hooks.ts, schemas.ts, types.ts
    │   │   ├── components/ (ServiceCatalogTable, ServiceFormDialog, EngagementsTable,
    │   │   │                EngagementFormSheet, EngagementSummaryCard)
    │   │   └── pages/ (ServicesPage, EngagementsListPage, EngagementDetailPage)
    │   ├── tasks/                 # Tasks + compliance types
    │   │   ├── api.ts, hooks.ts, schemas.ts, types.ts
    │   │   ├── components/ (TasksTable, TaskBoard, TaskCard, TaskFormSheet,
    │   │   │                TaskStatusSelect, TaskComments, GenerateComplianceDialog,
    │   │   │                ComplianceTypesTable)
    │   │   └── pages/ (TasksPage, TaskDetailPage)
    │   ├── calendar/
    │   │   ├── api.ts, types.ts
    │   │   ├── components/ (MonthGrid, CalendarEventChip, DayEventsPopover, AgendaList)
    │   │   └── pages/CalendarPage.tsx
    │   ├── documents/
    │   │   ├── api.ts, hooks.ts, schemas.ts, types.ts
    │   │   ├── components/ (DocumentsTable, UploadDocumentDialog, DocumentPreview,
    │   │   │                AiExtractionPanel, VerificationActions, MismatchAlert)
    │   │   └── pages/ (DocumentsPage, DocumentIntelligencePage ⚑, DocumentDetailPage)
    │   ├── invoices/
    │   │   ├── api.ts, hooks.ts, schemas.ts, types.ts
    │   │   ├── components/ (InvoicesTable, InvoiceForm, LineItemsEditor, TaxSummary,
    │   │   │                RecordPaymentDialog, PaymentsList, InvoicePrintView)
    │   │   └── pages/ (InvoicesListPage, InvoiceEditorPage, InvoiceDetailPage)
    │   ├── assistant/
    │   │   ├── api.ts, types.ts
    │   │   ├── components/ (ChatThread, ChatMessage, ChatComposer, SuggestedPrompts,
    │   │   │                ReferenceChips)
    │   │   └── pages/AssistantPage.tsx
    │   ├── dashboard/
    │   │   ├── api.ts, types.ts
    │   │   ├── components/ (KpiGrid, RevenueTrendChart, TaskStatusChart,
    │   │   │                ComplianceProgressChart, WorkloadChart, UpcomingDeadlines,
    │   │   │                MyTasksWidget)
    │   │   └── pages/DashboardPage.tsx
    │   ├── notifications/
    │   │   ├── api.ts, hooks.ts (useUnreadCount polling), types.ts
    │   │   ├── components/ (NotificationList, NotificationItem)
    │   │   └── pages/NotificationsPage.tsx
    │   ├── reports/
    │   │   ├── api.ts, types.ts
    │   │   ├── components/ (ReportCard, RevenueReport, ReceivablesAgingReport,
    │   │   │                ComplianceStatusReport, StaffProductivityReport)
    │   │   └── pages/ReportsPage.tsx
    │   └── settings/
    │       ├── api.ts, schemas.ts, types.ts
    │       ├── components/ (ProfileForm, ChangePasswordForm, FirmProfileForm)
    │       └── pages/SettingsPage.tsx   # Tabs: Profile | Firm | Users | Compliance types
    │
    ├── lib/
    │   ├── api-client.ts          # Axios instance, auth header + 401 + error normalization
    │   ├── api-error.ts           # ApiError class, error envelope → field errors
    │   ├── format.ts              # formatINR, formatDate, formatPeriod, formatFileSize
    │   ├── validators.ts          # PAN / GSTIN / TAN / pincode / mobile regexes (mirror backend)
    │   ├── constants.ts           # Enum label maps, nav config, page sizes
    │   ├── download.ts            # Authenticated blob download helper
    │   └── utils.ts               # cn() helper
    ├── hooks/
    │   ├── useDebounce.ts
    │   ├── useTableState.ts       # page/size/sort/filters ↔ URL search params
    │   └── useDocumentTitle.ts
    ├── types/
    │   ├── api.ts                 # Page<T>, ApiErrorBody, ListParams
    │   └── enums.ts               # Shared enums mirroring backend (Role, TaskStatus, ...)
    ├── demo/                      # ⚑ Phase 1A static sample data + selectors (removed as APIs land)
    └── test/
        └── setup.ts               # Vitest + RTL setup
```

> ⚑ Phase 1A: list/detail interactions use **drawers (Sheets)** — `TaskDetailSheet`, `DocumentDetailSheet`,
> `InvoicePreviewSheet` — owned by their feature and reused by the client profile tabs. Full detail pages
> (`/tasks/:id`, `/documents/:id`, `/invoices/:id`, `/engagements/:id`) arrive with their API phases.

### Frontend folder responsibilities

| Folder | Responsibility |
|---|---|
| `app/` | Composition root: routes, global providers, query client config. No business logic. |
| `components/ui/` | Unmodified-as-possible shadcn primitives. Theming via CSS variables only. |
| `components/layout/` | The single application shell used by every authenticated page. |
| `components/common/` | Cross-module building blocks. **Any component used by 2+ features lives here.** |
| `features/<module>/` | Everything for one module: API calls (`api.ts`), React Query hooks (`hooks.ts`), Zod schemas, TS types, components and pages. A feature may import from `components/`, `lib/`, `types/`, and another feature's `api.ts`/`types.ts` for read-only pickers — never another feature's internal components. |
| `lib/` | Framework-agnostic utilities and the HTTP client. |
| `types/` | Types shared across features (pagination, errors, enums). |

---

## 5. Backend Folder Structure

### 5.1 Implemented (Phase 1B) ✅

```
backend/
├── app/
│   ├── main.py                    # create_app(): CORS, exception handlers, routers; Swagger at /docs
│   ├── core/
│   │   ├── config.py              # Settings from env/.env; database_url(); today_local() in Asia/Kolkata
│   │   ├── database.py            # engine (pool_pre_ping), SessionLocal, Base, TimestampMixin, get_db()
│   │   └── exceptions.py          # AppError/NotFound/Conflict/Unprocessable + JSON error handlers
│   ├── models/                    # SQLAlchemy models (tables)
│   │   ├── __init__.py            # registers all models (used by Alembic and tests)
│   │   ├── client.py              # Client, ClientType, ClientStatus
│   │   └── task.py                # Task, TaskPriority, TaskStatus
│   ├── schemas/                   # Pydantic request/response models
│   │   ├── common.py              # Page[T] envelope; LocalDateTime (UTC → IST serialisation)
│   │   ├── client.py              # PAN / GSTIN / mobile validation; GSTIN must embed PAN
│   │   ├── task.py                # TaskCreate/Update/StatusUpdate/Read (is_overdue derived)
│   │   └── dashboard.py           # DashboardSummary
│   ├── repositories/              # SQL only — no business rules
│   │   ├── client_repository.py
│   │   └── task_repository.py     # overdue_condition() shared by filters and counts
│   ├── services/                  # business rules
│   │   ├── client_service.py      # duplicate PAN/GSTIN → 409; not found → 404
│   │   ├── task_service.py        # client reference check; is_overdue()
│   │   └── dashboard_service.py   # aggregates via ClientService/TaskService (owns no tables)
│   └── routers/                   # HTTP layer
│       ├── health.py              # GET /api/health (DB ping, 503 when down)
│       ├── clients.py             # /api/clients
│       ├── tasks.py               # /api/tasks
│       └── dashboard.py           # /api/dashboard/summary
├── alembic/
│   ├── env.py                     # URL from settings; `-x db=<name>` targets another database
│   └── versions/0001_create_clients_and_tasks.py
├── scripts/
│   ├── seed_demo_data.py          # fictional clients/tasks; idempotent (PAN / title+client)
│   └── setup_mysql.sql            # one-time: databases cawise + cawise_test, user cawise
├── tests/                         # pytest: conftest (migrates cawise_test, empties tables per test)
│   ├── test_health.py
│   ├── test_clients.py
│   └── test_tasks_and_dashboard.py
├── .env.example  alembic.ini  pytest.ini  requirements.txt  README.md
```

### 5.2 Growth pattern for later phases

Each new module adds one file per layer — `models/<module>.py`, `schemas/<module>.py`,
`repositories/<module>_repository.py`, `services/<module>_service.py`, `routers/<module>.py` — plus an Alembic revision.
Planned additions:

| Phase | Files |
|---|---|
| 2 Auth & users | `models/user.py`, `services/auth_service.py`, `core/security.py` (JWT, bcrypt, `get_current_user`, `require_role`), `routers/auth.py`, `routers/users.py` |
| 4 Services & engagements | `models/service.py`, `models/engagement.py`, matching schemas/repositories/services/routers |
| 5 Compliance | `models/compliance_type.py`, task extensions (engagement, compliance type, period, assignee), `services/compliance_generation.py`, `services/calendar_service.py` (no tables) |
| 6 Documents & AI | `models/document.py`, `core/storage.py`, `ai/provider.py` (Gemini via httpx + mock), `ai/document_intelligence.py`, `routers/documents.py` |
| 7 Billing & settings | `models/invoice.py`, `models/payment.py`, `models/firm_profile.py`, `services/gst.py` |
| 8 Assistant | `ai/assistant.py`, `ai/tools.py` (read-only, role-filtered), `routers/assistant.py` |
| 9 Notifications & reports | `models/notification.py`, `services/report_service.py`, `scripts/daily_reminders.py` |

### Backend layer responsibilities

| Layer | Responsibility |
|---|---|
| `routers/` | HTTP only: parameters, status codes, response models. No SQL, no business rules. |
| `services/` | Business rules and transactions (commit). The only place another module may call. |
| `repositories/` | SQLAlchemy queries for one module's tables. **Used only by that module's service.** |
| `models/` | Table definitions and enums. |
| `schemas/` | Request validation and response shapes. Models are never returned directly. |
| `core/` | Configuration, database session, error handling (and later security). |
| `scripts/` | Seed data and operational scripts, kept out of business logic. |

### Module dependency direction (allowed calls)

```
users ◄── clients ◄── engagements ◄── tasks/compliance ◄── documents
  ▲          ▲             ▲                 ▲                  ▲
  └──────────┴──── billing (clients, engagements, settings)

dashboard, calendar, reports, assistant ──► services of the modules above (read methods)
notifications ◄── events from tasks, documents, billing
```

Implemented today: `dashboard_service → client_service, task_service`; `task_service → client_service` (to validate `client_id`).

---

## 6. Module Ownership & Boundaries

| # | Module | Owns (writes) | Tables | Reads from | Must NOT |
|---|---|---|---|---|---|
| 1 | Authentication & User Management | Login, tokens, users, roles, own profile/password | `users` | — | — |
| 2 | Dashboard & Analytics | Nothing | — | All modules' service read methods | Store any metrics/snapshots |
| 3 | Client Management | Client records & profiles, client status, relationship manager | `clients` | users | Own engagements, tasks, docs or invoices (profile tabs are composed from those modules) |
| 4 | Services & Engagements | Service catalogue, engagements (client × service × FY), fees, engagement status | `services`, `engagements` | clients, users | Create tasks directly (publishes `EngagementActivatedEvent`) |
| 5 | Tasks & Compliance | Compliance types, tasks (incl. compliance tasks), statuses, assignees, due dates, comments, compliance generation | `compliance_types`, `tasks`, `task_comments` | clients, engagements, users | Store calendar events or overdue flags |
| 6 | Compliance Calendar | Nothing — presentation only | — | tasks (due dates), invoices (due dates) | Create/duplicate events, tasks or deadlines |
| 7a | Document Management | Uploads, file storage metadata, categories, verification status, persisting AI results | `documents` | clients, engagements, tasks | — |
| 7b | AI Document Intelligence | Stateless extraction/summarisation | — | Receives bytes + metadata from Document Management | Have its own repository or tables |
| 8 | Invoices & Payments | Invoices, line items, payments, invoice numbering, GST computation | `invoices`, `invoice_line_items`, `payments`, `invoice_sequences` | clients, engagements, firm profile | Change engagement status |
| 9 | AI Practice Assistant | Chat orchestration | — (history kept client-side) | Read-only tools over all modules | Persist business data or perform writes |
| 10 | Notifications | Notification inbox per user, reminders | `notifications` | Events from other modules; task/invoice read methods for reminders | Copy business records (stores only a message + entity reference) |
| 11 | Reports & Settings | Reports: none. Settings: firm profile | `firm_profile` | All modules (reports) | Store report snapshots |

**Notes on boundary edge cases**

- *Client profile page* shows engagements/tasks/documents/invoices tabs by calling each owning module's list endpoint with `?clientId=`. The profile KPI strip comes from `GET /api/dashboard/clients/{id}/overview`, served by the Dashboard aggregator (`ClientOverviewService`) so that the Client module never depends on higher modules.
- *User profile & password* belong to Authentication (`/api/auth/me`), even though they appear under the Settings page. *Firm profile* belongs to Settings.
- *Compliance types* belong to Tasks & Compliance. Each compliance type references the service (`service_id`) that produces it, e.g. GSTR-1 and GSTR-3B → "GST Return Filing".
- *Invoice line items* may reference an engagement for traceability; billing never mutates engagements.

---

## 7. Routing & Navigation

### 7.1 Route tree

| Path | Page | Roles | Layout |
|---|---|---|---|
| `/login` | LoginPage | public | Auth (split-screen) |
| `/` | → redirect `/dashboard` | all | — |
| `/dashboard` | DashboardPage (role-aware widgets) | all | AppShell |
| `/clients` | ClientsListPage | all | AppShell |
| `/clients/:clientId` | ClientDetailPage — tabs `overview · engagements · tasks · documents · invoices` (`?tab=`) | all (invoices tab: ADMIN, MANAGER) | AppShell |
| `/services` | ServicesPage (catalogue) | all (edit: ADMIN) | AppShell |
| `/engagements` | EngagementsListPage | ADMIN, MANAGER | AppShell |
| `/engagements/:engagementId` | EngagementDetailPage (details + its tasks, docs) | ADMIN, MANAGER | AppShell |
| `/tasks` | TasksPage — `?view=list\|board`, filters in URL | all | AppShell |
| `/tasks/:taskId` | TaskDetailPage (details, comments, linked docs) | all | AppShell |
| `/calendar` | CalendarPage — month grid + agenda | all | AppShell |
| `/documents` | DocumentsPage | all | AppShell |
| `/documents/:documentId` | DocumentDetailPage (preview + AI panel + verification) | all | AppShell |
| `/document-intelligence` ⚑ | DocumentIntelligencePage — AI extraction results & cross-check flags (`?doc=`). Reads Document Management data; owns nothing. | all | AppShell |
| `/invoices` | InvoicesListPage | ADMIN, MANAGER | AppShell |
| `/invoices/new` | InvoiceEditorPage (create) | ADMIN, MANAGER | AppShell |
| `/invoices/:invoiceId` | InvoiceDetailPage (view, issue, payments, print) | ADMIN, MANAGER | AppShell |
| `/invoices/:invoiceId/edit` | InvoiceEditorPage (draft only) | ADMIN, MANAGER | AppShell |
| `/assistant` | AssistantPage | all | AppShell |
| `/notifications` | NotificationsPage | all | AppShell |
| `/reports` | ReportsPage | ADMIN, MANAGER | AppShell |
| `/settings` | SettingsPage — tabs `profile · firm · users · compliance` | all (firm/users/compliance tabs: ADMIN) | AppShell |
| `*` | NotFoundPage | all | AppShell / standalone |

All AppShell routes are nested under `<ProtectedRoute>`. Role-restricted routes use `<ProtectedRoute roles={[...]}>`; unauthorized users see a 403 state, and the corresponding nav items are hidden.

### 7.2 Sidebar navigation

```
CAWise (logo)
─────────────────
OVERVIEW
  ◻ Dashboard            LayoutDashboard
  ◻ AI Assistant         Sparkles         (violet accent)
PRACTICE
  ◻ Clients              Users
  ◻ Services             Briefcase
  ◻ Engagements          FileSignature    [ADMIN, MANAGER]
  ◻ Tasks                CheckSquare      (badge: my overdue count)
  ◻ Calendar             CalendarDays
  ◻ Documents            FolderOpen
  ◻ Doc Intelligence     ScanText         (violet accent) ⚑
FINANCE                                    [ADMIN, MANAGER]
  ◻ Invoices             Receipt
  ◻ Reports              BarChart3
─────────────────
  ◻ Settings             Settings
  [User card: avatar · name · role]
```

Topbar: page breadcrumbs · global client quick-search (⌘K command palette over `/api/clients?q=`) · notification bell with unread count · user menu (Profile, Settings, Log out).

---

## 8. Database Design

### 8.0 Implemented tables (Alembic revision `0001`) ✅

| Table | Columns | Constraints |
|---|---|---|
| `clients` | id PK, client_name, client_type (`INDIVIDUAL`/`COMPANY`/`PARTNERSHIP`/`LLP`), email, phone, pan_number, gstin (nullable), address, status (`ACTIVE`/`INACTIVE`), created_at, updated_at | UNIQUE pan_number; UNIQUE gstin; CHECK on enums; indexes on client_name, status |
| `tasks` | id PK, title, description, client_id FK (nullable), due_date, priority (`LOW`/`MEDIUM`/`HIGH`), status (`TODO`/`IN_PROGRESS`/`COMPLETED`), created_at, updated_at | FK → clients.id **ON DELETE SET NULL**; CHECK on enums; indexes on client_id, due_date, status |

Relationship: `clients 1 ─ 0..* tasks` (a task may exist without a client). `is_overdue` is computed, not stored.
These are deliberately simpler than the full designs in §8.3; later phases extend them with new Alembic revisions
(e.g. relationship manager and state code on clients; engagement, compliance type, period and assignee on tasks).

### 8.1 Conventions

- MySQL 8.0, InnoDB, `utf8mb4` / `utf8mb4_0900_ai_ci`.
- PK: `id BIGINT AUTO_INCREMENT`. FK columns: `<entity>_id`, indexed.
- `created_at`, `updated_at`: `DATETIME` in UTC, set by SQLAlchemy defaults; the API returns them in IST. Business dates (`due_date`, `invoice_date`): `DATE`.
- Money: `DECIMAL(14,2)` ↔ Python `Decimal`. Rates: `DECIMAL(5,2)`.
- Enums stored as `VARCHAR` with CHECK constraints (SQLAlchemy `Enum(native_enum=False)`).
- Semi-structured AI output: `JSON` column.
- No hard deletes for clients, users, services, engagements, issued invoices — use status fields.

### 8.2 Entity–relationship overview

```
users 1─* clients.relationship_manager_id
users 1─* engagements.manager_id
users 1─* tasks.assignee_id / tasks.created_by
users 1─* documents.uploaded_by / documents.verified_by
users 1─* notifications.recipient_id

clients 1─* engagements *─1 services
services 1─* compliance_types
engagements 1─* tasks *─0..1 compliance_types
clients 1─* tasks
tasks 1─* task_comments

clients 1─* documents
engagements 0..1─* documents
tasks 0..1─* documents

clients 1─* invoices 1─* invoice_line_items *─0..1 engagements
invoices 1─* payments

firm_profile (single row)    invoice_sequences (one row per financial year)
```

### 8.3 Tables

#### `users` — owner: Auth & User Management

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| full_name | VARCHAR(120) | NOT NULL |
| email | VARCHAR(160) | NOT NULL, **UNIQUE** (login id, lower-cased) |
| password_hash | VARCHAR(100) | bcrypt |
| role | VARCHAR(20) | `ADMIN` \| `MANAGER` \| `STAFF` |
| phone | VARCHAR(15) | nullable |
| designation | VARCHAR(80) | e.g. "Senior Associate" |
| active | BOOLEAN | default true; inactive users cannot log in |
| must_change_password | BOOLEAN | true after admin create/reset |
| last_login_at | DATETIME(6) | nullable |
| created_at / updated_at | DATETIME(6) | |

#### `clients` — owner: Client Management

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| client_code | VARCHAR(20) | **UNIQUE**, generated `CL-0001` |
| name | VARCHAR(200) | NOT NULL (legal name) |
| trade_name | VARCHAR(200) | nullable |
| entity_type | VARCHAR(30) | `INDIVIDUAL, HUF, PROPRIETORSHIP, PARTNERSHIP, LLP, PRIVATE_LIMITED, PUBLIC_LIMITED, TRUST, SOCIETY` |
| pan | VARCHAR(10) | NOT NULL, **UNIQUE**, regex-validated |
| gstin | VARCHAR(15) | nullable, **UNIQUE**; chars 3–12 must equal PAN |
| tan | VARCHAR(10) | nullable |
| cin_llpin | VARCHAR(21) | nullable |
| date_of_incorporation_or_birth | DATE | nullable |
| email, phone | VARCHAR | contact |
| contact_person | VARCHAR(120) | nullable |
| address_line1, address_line2, city | VARCHAR | |
| state_code | CHAR(2) | GST state code, drives place of supply |
| pincode | CHAR(6) | |
| status | VARCHAR(20) | `ONBOARDING \| ACTIVE \| INACTIVE \| ARCHIVED` |
| relationship_manager_id | BIGINT | **FK → users.id**, nullable |
| notes | TEXT | |
| created_at / updated_at | DATETIME(6) | |

Indexes: `(status)`, `(name)`, `(relationship_manager_id)`.

#### `services` — owner: Services & Engagements (entity class `ServiceOffering`)

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| code | VARCHAR(30) | **UNIQUE** e.g. `GST_RETURNS`, `ITR_FILING`, `TDS_RETURNS`, `STAT_AUDIT`, `ROC_ANNUAL`, `BOOKKEEPING` |
| name | VARCHAR(120) | NOT NULL |
| category | VARCHAR(20) | `GST, INCOME_TAX, TDS, AUDIT, ROC, ACCOUNTING, ADVISORY, OTHER` |
| description | TEXT | |
| default_fee | DECIMAL(14,2) | |
| billing_frequency | VARCHAR(20) | `ONE_TIME, MONTHLY, QUARTERLY, ANNUAL` |
| sac_code | VARCHAR(8) | default `998221`/`998222` etc. |
| gst_rate | DECIMAL(5,2) | default 18.00 |
| active | BOOLEAN | |
| created_at / updated_at | DATETIME(6) | |

#### `engagements` — owner: Services & Engagements

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| client_id | BIGINT | **FK → clients.id**, NOT NULL |
| service_id | BIGINT | **FK → services.id**, NOT NULL |
| financial_year | CHAR(7) | e.g. `2026-27` |
| title | VARCHAR(200) | default "<Service> FY <fy>" |
| start_date | DATE | NOT NULL |
| end_date | DATE | nullable |
| fee_amount | DECIMAL(14,2) | agreed fee per billing period |
| billing_frequency | VARCHAR(20) | copied from service, overridable |
| status | VARCHAR(20) | `PROPOSED, ACTIVE, ON_HOLD, COMPLETED, CANCELLED` |
| manager_id | BIGINT | **FK → users.id**, nullable |
| notes | TEXT | |
| created_at / updated_at | DATETIME(6) | |

Unique: `(client_id, service_id, financial_year)`.

#### `compliance_types` — owner: Tasks & Compliance

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| code | VARCHAR(30) | **UNIQUE** e.g. `GSTR1_M`, `GSTR3B_M`, `GSTR9`, `TDS_24Q`, `TDS_26Q`, `ITR_NON_AUDIT`, `ITR_AUDIT`, `TAX_AUDIT_3CD`, `AOC4`, `MGT7`, `ADV_TAX` |
| name | VARCHAR(120) | "GSTR-3B (Monthly)" |
| service_id | BIGINT | **FK → services.id** — service that generates it |
| authority | VARCHAR(20) | `GST, INCOME_TAX, TDS, ROC, OTHER` |
| frequency | VARCHAR(20) | `MONTHLY, QUARTERLY, ANNUAL` |
| due_day | TINYINT | day of month |
| due_month_offset | TINYINT | months after period end (GSTR-3B: 1 → 20th of next month; ITR non-audit: 4 → 31 Jul) |
| default_priority | VARCHAR(10) | |
| active | BOOLEAN | |
| created_at / updated_at | DATETIME(6) | |

> Simplification: the rule (frequency + day + offset) covers most statutory dates. Exceptions (e.g. Q4 TDS due 31 May, government extensions) are handled by editing the task's `due_date`.

#### `tasks` — owner: Tasks & Compliance

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| title | VARCHAR(200) | NOT NULL |
| description | TEXT | |
| client_id | BIGINT | **FK → clients.id**, NOT NULL |
| engagement_id | BIGINT | **FK → engagements.id**, nullable (ad-hoc tasks); must belong to same client |
| compliance_type_id | BIGINT | **FK → compliance_types.id**, nullable (null = general task) |
| compliance_period | VARCHAR(10) | `2026-10`, `2026-Q3`, `FY2026-27`; required if compliance_type set |
| status | VARCHAR(20) | `TODO, IN_PROGRESS, WAITING_ON_CLIENT, UNDER_REVIEW, COMPLETED, CANCELLED` |
| priority | VARCHAR(10) | `LOW, MEDIUM, HIGH, URGENT` |
| assignee_id | BIGINT | **FK → users.id**, nullable |
| created_by | BIGINT | **FK → users.id** |
| due_date | DATE | NOT NULL |
| completed_at | DATETIME(6) | set on COMPLETED |
| filing_reference | VARCHAR(60) | ARN / acknowledgement no., nullable |
| created_at / updated_at | DATETIME(6) | |

Unique: `(engagement_id, compliance_type_id, compliance_period)` — makes generation idempotent.
Indexes: `(assignee_id, status)`, `(due_date)`, `(client_id)`.
**Overdue** = `due_date < today(IST) AND status NOT IN (COMPLETED, CANCELLED)` — derived, never stored.

#### `task_comments` — owner: Tasks & Compliance

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | **PK** |
| task_id | BIGINT | **FK → tasks.id** ON DELETE CASCADE |
| author_id | BIGINT | **FK → users.id** |
| body | TEXT | NOT NULL, ≤ 2000 chars |
| created_at | DATETIME(6) | |

#### `documents` — owner: Document Management (AI fields written only via `DocumentAnalysisService`)

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| client_id | BIGINT | **FK → clients.id**, NOT NULL |
| engagement_id | BIGINT | **FK → engagements.id**, nullable |
| task_id | BIGINT | **FK → tasks.id**, nullable |
| category | VARCHAR(30) | `PAN_CARD, AADHAAR, GST_CERTIFICATE, BANK_STATEMENT, FORM_16, FORM_26AS_AIS, PURCHASE_SALES_INVOICE, FINANCIAL_STATEMENT, ITR_ACKNOWLEDGEMENT, OTHER` |
| title | VARCHAR(200) | display name |
| financial_year | CHAR(7) | nullable |
| original_filename | VARCHAR(255) | display only, never used in paths |
| storage_key | VARCHAR(300) | relative path `clients/{clientId}/{uuid}.{ext}`, **UNIQUE** |
| content_type | VARCHAR(100) | whitelisted MIME |
| size_bytes | BIGINT | |
| checksum_sha256 | CHAR(64) | duplicate detection per client |
| verification_status | VARCHAR(20) | `PENDING, VERIFIED, REJECTED` |
| verification_note | VARCHAR(500) | rejection reason / remark |
| verified_by | BIGINT | **FK → users.id**, nullable |
| verified_at | DATETIME(6) | |
| ai_status | VARCHAR(20) | `NOT_REQUESTED, QUEUED, PROCESSING, COMPLETED, FAILED, NOT_SUPPORTED` |
| ai_provider | VARCHAR(20) | `GEMINI` \| `MOCK` |
| ai_detected_type | VARCHAR(30) | category detected by AI |
| ai_summary | TEXT | |
| ai_extracted_data | JSON | `{ fields: [{key,label,value,confidence}], ... }` |
| ai_flags | JSON | cross-check results, e.g. `[{"type":"PAN_MISMATCH","message":...}]` |
| ai_error | VARCHAR(500) | |
| ai_processed_at | DATETIME(6) | |
| uploaded_by | BIGINT | **FK → users.id** |
| created_at / updated_at | DATETIME(6) | |

Indexes: `(client_id, category)`, `(verification_status)`, `(ai_status)`, `(client_id, checksum_sha256)`.

#### `firm_profile` — owner: Settings (single row, `id = 1`)

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | **PK** (always 1) |
| firm_name | VARCHAR(200) | |
| firm_registration_no | VARCHAR(20) | ICAI FRN |
| pan, gstin | VARCHAR | firm's own |
| address_line1, address_line2, city, pincode | VARCHAR | |
| state_code | CHAR(2) | determines CGST+SGST vs IGST |
| email, phone, website | VARCHAR | |
| invoice_prefix | VARCHAR(10) | default `CW` |
| default_payment_terms_days | INT | default 15 |
| bank_name, bank_account_no, bank_ifsc, upi_id | VARCHAR | printed on invoices |
| invoice_footer_note | VARCHAR(500) | |
| updated_at | DATETIME(6) | |

#### `invoice_sequences` — owner: Billing

| Column | Type | Notes |
|---|---|---|
| financial_year | CHAR(7) | **PK** |
| last_number | INT | incremented under `SELECT … FOR UPDATE` when an invoice is issued |

Invoice number format: `{prefix}/{FY}/{NNNN}` → `CW/2026-27/0042` (sequential per FY, assigned at issue, gap-free — GST requirement).

#### `invoices` — owner: Billing

| Column | Type | Constraints / notes |
|---|---|---|
| id | BIGINT | **PK** |
| invoice_number | VARCHAR(30) | **UNIQUE**, null while DRAFT |
| client_id | BIGINT | **FK → clients.id**, NOT NULL |
| invoice_date | DATE | |
| due_date | DATE | |
| status | VARCHAR(20) | `DRAFT, ISSUED, PARTIALLY_PAID, PAID, CANCELLED` (OVERDUE derived) |
| place_of_supply_state_code | CHAR(2) | from client |
| subtotal | DECIMAL(14,2) | sum of taxable line totals |
| cgst_amount, sgst_amount, igst_amount | DECIMAL(14,2) | computed server-side |
| total_amount | DECIMAL(14,2) | |
| amount_paid | DECIMAL(14,2) | maintained by PaymentService |
| notes | VARCHAR(1000) | |
| created_by | BIGINT | **FK → users.id** |
| issued_at, cancelled_at | DATETIME(6) | |
| created_at / updated_at | DATETIME(6) | |

Indexes: `(client_id)`, `(status, due_date)`.

#### `invoice_line_items` — owner: Billing

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | **PK** |
| invoice_id | BIGINT | **FK → invoices.id** ON DELETE CASCADE |
| engagement_id | BIGINT | **FK → engagements.id**, nullable |
| description | VARCHAR(300) | |
| sac_code | VARCHAR(8) | |
| quantity | DECIMAL(10,2) | |
| unit_price | DECIMAL(14,2) | |
| gst_rate | DECIMAL(5,2) | |
| taxable_amount | DECIMAL(14,2) | qty × unit_price |
| sort_order | INT | |

#### `payments` — owner: Billing

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | **PK** |
| invoice_id | BIGINT | **FK → invoices.id** |
| amount | DECIMAL(14,2) | > 0, ≤ outstanding |
| payment_date | DATE | |
| mode | VARCHAR(20) | `UPI, NEFT, RTGS, IMPS, CHEQUE, CASH, CARD, OTHER` |
| reference_number | VARCHAR(60) | UTR / cheque no. |
| tds_deducted | DECIMAL(14,2) | default 0 (client deducted TDS u/s 194J) |
| notes | VARCHAR(500) | |
| recorded_by | BIGINT | **FK → users.id** |
| created_at | DATETIME(6) | |

#### `notifications` — owner: Notifications

| Column | Type | Notes |
|---|---|---|
| id | BIGINT | **PK** |
| recipient_id | BIGINT | **FK → users.id** |
| type | VARCHAR(40) | `TASK_ASSIGNED, TASK_SUBMITTED_FOR_REVIEW, TASK_DUE_SOON, TASK_OVERDUE, DOCUMENT_UPLOADED, DOCUMENT_ANALYSIS_COMPLETED, DOCUMENT_ANALYSIS_FAILED, INVOICE_OVERDUE, PAYMENT_RECEIVED` |
| title | VARCHAR(160) | |
| message | VARCHAR(500) | |
| entity_type | VARCHAR(20) | `TASK, DOCUMENT, INVOICE, CLIENT, ENGAGEMENT` — reference only |
| entity_id | BIGINT | reference only (no FK — loosely coupled) |
| dedupe_key | VARCHAR(120) | **UNIQUE**, nullable — prevents duplicate scheduled reminders (`TASK_DUE_SOON:123:2026-11-26`) |
| read_at | DATETIME(6) | null = unread |
| created_at | DATETIME(6) | |

Index: `(recipient_id, read_at, created_at)`.

---

## 9. REST API Reference

### 9.0 Implemented endpoints (Phase 1B) ✅

| Method | Endpoint | Purpose | Success / errors |
|---|---|---|---|
| GET | `/api/health` | App + database status | 200 `{status:"ok", database:{status:"up", latency_ms}}`; 503 when DB down |
| GET | `/api/clients?search=&status=&client_type=&page=&size=` | List clients | 200 `Page[Client]` |
| GET | `/api/clients/{client_id}` | Get one | 200; 404 |
| POST | `/api/clients` | Create | 201; 409 duplicate PAN/GSTIN; 422 validation |
| PUT | `/api/clients/{client_id}` | Replace | 200; 404; 409; 422 |
| DELETE | `/api/clients/{client_id}` | Delete (tasks kept, unlinked) | 204; 404 |
| GET | `/api/tasks?status=&priority=&client_id=&overdue=&page=&size=` | List tasks | 200 `Page[Task]` |
| GET | `/api/tasks/{task_id}` | Get one | 200; 404 |
| POST | `/api/tasks` | Create | 201; 422 (validation or unknown `client_id`) |
| PUT | `/api/tasks/{task_id}` | Replace | 200; 404; 422 |
| PATCH | `/api/tasks/{task_id}/status` | Change status `{status}` | 200; 404; 422 |
| DELETE | `/api/tasks/{task_id}` | Delete | 204; 404 |
| GET | `/api/dashboard/summary` | Counts from the database | 200 `{total_clients, active_clients, inactive_clients, total_tasks, pending_tasks, in_progress_tasks, completed_tasks, overdue_tasks, as_of}` |

Implemented contracts differ from the full designs below where the Phase 1 data model is simpler (e.g. client
fields, task statuses). The designs below are updated as each phase is implemented.

### 9.1 Conventions

- Base path `/api`. JSON only (except file upload/download and CSV export).
- All endpoints except `POST /api/auth/login`, `GET /api/health` and the OpenAPI docs will require `Authorization: Bearer <jwt>` from Phase 2 (Phase 1B endpoints are not yet authenticated).
- **Lists** accept `page` (1-based), `size` (default 20, max 100) plus module filters, and return ✅:

```json
{ "items": [ ... ], "total": 134, "page": 1, "size": 20 }
```

- **Success** returns the resource directly (no wrapper). `201 Created` for creates, `204 No Content` for deletes.
- **Errors** use the JSON error envelope (see §15).
- Lightweight `/options` endpoints return `[{ "id": 1, "label": "..." }]` for dropdowns/comboboxes.
- Dates `YYYY-MM-DD`; timestamps ISO-8601 with offset, in IST (`2026-11-26T22:01:03+05:30`); money as JSON numbers with 2 decimals.

Role legend: **A** = ADMIN, **M** = MANAGER, **S** = STAFF.

### 9.2 Authentication & Users

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| POST | `/api/auth/login` | public | Log in | `{email, password}` → `{accessToken, expiresAt, user: UserDto}` |
| GET | `/api/auth/me` | A M S | Current user | → `UserDto {id, fullName, email, role, phone, designation, mustChangePassword}` |
| PUT | `/api/auth/me` | A M S | Update own profile | `{fullName, phone, designation}` → `UserDto` |
| PUT | `/api/auth/me/password` | A M S | Change password | `{currentPassword, newPassword}` → 204 |
| GET | `/api/users` | A | List users | `?q&role&active` → `Page<UserDto>` |
| GET | `/api/users/options` | A M S | Assignee pickers | `?role` → `[{id, label, role}]` |
| GET | `/api/users/{id}` | A | Get user | → `UserDto` |
| POST | `/api/users` | A | Create user | `{fullName, email, role, phone, designation, temporaryPassword}` → 201 `UserDto` |
| PUT | `/api/users/{id}` | A | Update user | `{fullName, role, phone, designation}` → `UserDto` |
| PATCH | `/api/users/{id}/status` | A | Activate/deactivate | `{active}` → `UserDto` (cannot deactivate self/last admin) |
| POST | `/api/users/{id}/reset-password` | A | Admin reset | `{temporaryPassword}` → 204 |

### 9.3 Clients

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| GET | `/api/clients` | A M S | List/search | `?q&status&entityType&relationshipManagerId` → `Page<ClientSummaryDto {id, clientCode, name, entityType, pan, gstin, city, status, relationshipManager{id,name}}>` |
| GET | `/api/clients/options` | A M S | Picker | `?q` → `[{id, label, pan}]` |
| GET | `/api/clients/{id}` | A M S | Full profile | → `ClientDto` (all columns + relationshipManager) |
| POST | `/api/clients` | A M | Create | `ClientRequest {name, tradeName, entityType, pan, gstin, tan, cinLlpin, email, phone, contactPerson, addressLine1, addressLine2, city, stateCode, pincode, relationshipManagerId, notes}` → 201 `ClientDto` |
| PUT | `/api/clients/{id}` | A M | Update | `ClientRequest` → `ClientDto` |
| PATCH | `/api/clients/{id}/status` | A M | Change status/archive | `{status}` → `ClientDto` |

### 9.4 Services & Engagements

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| GET | `/api/services` | A M S | Catalogue | `?active&category` → `[ServiceDto {id, code, name, category, description, defaultFee, billingFrequency, sacCode, gstRate, active, complianceTypeCount}]` |
| POST | `/api/services` | A | Create service | `ServiceRequest` → 201 `ServiceDto` |
| PUT | `/api/services/{id}` | A | Update | `ServiceRequest` → `ServiceDto` |
| PATCH | `/api/services/{id}/status` | A | Activate/deactivate | `{active}` → `ServiceDto` |
| GET | `/api/engagements` | A M | List | `?clientId&serviceId&status&financialYear&managerId&q` → `Page<EngagementSummaryDto {id, title, client{id,name}, service{id,name}, financialYear, status, feeAmount, billingFrequency, manager{id,name}, taskProgress{completed,total}}>` |
| GET | `/api/engagements/options` | A M | Picker (invoice lines) | `?clientId` → `[{id, label, feeAmount, sacCode, gstRate}]` |
| GET | `/api/engagements/{id}` | A M | Detail | → `EngagementDto` |
| POST | `/api/engagements` | A M | Create | `{clientId, serviceId, financialYear, title?, startDate, endDate?, feeAmount, billingFrequency, managerId, notes, status: PROPOSED\|ACTIVE}` → 201 `EngagementDto` |
| PUT | `/api/engagements/{id}` | A M | Update | same body (without clientId) → `EngagementDto` |
| PATCH | `/api/engagements/{id}/status` | A M | Transition | `{status}` → `EngagementDto`. Transition to `ACTIVE` publishes `EngagementActivatedEvent`. |

> STAFF see engagement names inside task/document responses but have no engagement endpoints. This is a deliberate simplification.

### 9.5 Tasks & Compliance

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| GET | `/api/tasks` | A M S | List/filter | `?q&status&priority&assigneeId\|mine=true&clientId&engagementId&complianceTypeId&dueFrom&dueTo&overdue=true` → `Page<TaskSummaryDto {id, title, client{id,name}, engagement{id,title}?, complianceType{id,name}?, compliancePeriod, status, priority, assignee{id,name}?, dueDate, overdue, commentCount}>` |
| GET | `/api/tasks/{id}` | A M S | Detail | → `TaskDto` (+ description, createdBy, completedAt, filingReference) |
| POST | `/api/tasks` | A M | Create | `{title, description, clientId, engagementId?, complianceTypeId?, compliancePeriod?, priority, assigneeId?, dueDate}` → 201 `TaskDto` |
| PUT | `/api/tasks/{id}` | A M | Update | same as create → `TaskDto` |
| PATCH | `/api/tasks/{id}/status` | A M S* | Change status | `{status, filingReference?}` → `TaskDto` (*STAFF only on own tasks; cannot set COMPLETED on compliance tasks without passing UNDER_REVIEW) |
| PATCH | `/api/tasks/{id}/assignee` | A M | Reassign | `{assigneeId}` → `TaskDto` |
| DELETE | `/api/tasks/{id}` | A M | Delete (non-compliance tasks only; compliance tasks → CANCELLED) | 204 |
| GET | `/api/tasks/{id}/comments` | A M S | Comments | → `[{id, author{id,name}, body, createdAt}]` |
| POST | `/api/tasks/{id}/comments` | A M S | Add comment | `{body}` → 201 comment |
| POST | `/api/tasks/compliance/generate` | A M | Generate compliance tasks for an engagement (idempotent) | `{engagementId, financialYear, fromPeriod?, toPeriod?, assigneeId?}` → `{created: n, skipped: n, tasks: [TaskSummaryDto]}` |
| GET | `/api/compliance-types` | A M S | List | `?serviceId&active` → `[ComplianceTypeDto]` |
| POST | `/api/compliance-types` | A | Create | `{code, name, serviceId, authority, frequency, dueDay, dueMonthOffset, defaultPriority}` → 201 |
| PUT | `/api/compliance-types/{id}` | A | Update | same → `ComplianceTypeDto` |

### 9.6 Calendar (read-only)

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| GET | `/api/calendar/events` | A M S | Events in a date range, sourced from tasks and invoices | `?from=2026-11-01&to=2026-11-30&sources=TASK,INVOICE&assigneeId&clientId&mine` → `[CalendarEventDto {id: "TASK-123", sourceType: "TASK"\|"INVOICE", sourceId, title, date, status, overdue, priority?, client{id,name}, authority?}]` |

INVOICE events are only returned for A/M. Max range 62 days.

### 9.7 Documents & AI Document Intelligence

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| POST | `/api/documents` | A M S | Upload | `multipart/form-data`: `file`, `clientId`, `category`, `title?`, `financialYear?`, `engagementId?`, `taskId?`, `analyze=true\|false` → 201 `DocumentDto` (+ `duplicateOf?` warning) |
| GET | `/api/documents` | A M S | List | `?q&clientId&engagementId&taskId&category&verificationStatus&aiStatus` → `Page<DocumentSummaryDto {id, title, client{id,name}, category, contentType, sizeBytes, verificationStatus, aiStatus, uploadedBy{id,name}, createdAt}>` |
| GET | `/api/documents/{id}` | A M S | Detail incl. AI results | → `DocumentDto` (+ `ai: {status, provider, detectedType, summary, fields[], flags[], error, processedAt}`) |
| GET | `/api/documents/{id}/content` | A M S | Stream file (preview/download) | `?disposition=inline\|attachment` → binary with `Content-Type` |
| PUT | `/api/documents/{id}` | A M S* | Edit metadata | `{title, category, financialYear, engagementId?, taskId?}` → `DocumentDto` (*uploader only for STAFF) |
| PATCH | `/api/documents/{id}/verification` | A M | Verify / reject | `{status: VERIFIED\|REJECTED, note?}` → `DocumentDto` |
| POST | `/api/documents/{id}/analyze` | A M S | Queue (re-)analysis | → 202 `{aiStatus: "QUEUED"}` |
| DELETE | `/api/documents/{id}` | A M | Delete record + file | 204 (verified documents: ADMIN only) |

### 9.8 Invoices & Payments

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| GET | `/api/invoices` | A M | List | `?q&clientId&status&overdue&from&to` → `Page<InvoiceSummaryDto {id, invoiceNumber, client{id,name}, invoiceDate, dueDate, totalAmount, amountPaid, balanceDue, status, overdue}>` |
| GET | `/api/invoices/{id}` | A M | Detail | → `InvoiceDto` (header, client billing snapshot, lineItems[], tax breakup, payments[], firm details for print) |
| POST | `/api/invoices` | A M | Create draft | `{clientId, invoiceDate, dueDate?, notes, lineItems:[{engagementId?, description, sacCode, quantity, unitPrice, gstRate}]}` → 201 `InvoiceDto` (totals computed server-side) |
| PUT | `/api/invoices/{id}` | A M | Update draft | same → `InvoiceDto` (409 if not DRAFT) |
| POST | `/api/invoices/{id}/issue` | A M | Assign number, lock | → `InvoiceDto` (status ISSUED) |
| POST | `/api/invoices/{id}/cancel` | A | Cancel issued invoice | `{reason}` → `InvoiceDto` (409 if payments exist) |
| DELETE | `/api/invoices/{id}` | A M | Delete draft | 204 |
| POST | `/api/invoices/preview-totals` | A M | Live tax preview while editing (no persistence) | `{clientId, lineItems[]}` → `{subtotal, cgst, sgst, igst, total, taxType: "INTRA"\|"INTER"}` |
| GET | `/api/invoices/{id}/payments` | A M | List payments | → `[PaymentDto]` |
| POST | `/api/invoices/{id}/payments` | A M | Record payment | `{amount, paymentDate, mode, referenceNumber, tdsDeducted, notes}` → 201 `PaymentDto` (invoice status recalculated) |
| DELETE | `/api/invoices/{id}/payments/{paymentId}` | A | Reverse payment | 204 |

### 9.9 AI Practice Assistant

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| POST | `/api/assistant/chat` | A M S | Ask a question | `{messages: [{role: "user"\|"assistant", content}]}` (last ≤ 10 turns) → `{reply, references: [{entityType, entityId, label}], toolsUsed: ["list_tasks"], provider: "GEMINI"\|"MOCK"}` |
| GET | `/api/assistant/suggestions` | A M S | Role-aware starter prompts | → `["Which GST returns are due this week?", ...]` |
| GET | `/api/ai/status` | A M S | Show AI availability banner | → `{provider: "GEMINI"\|"MOCK", configured: bool, documentProcessingEnabled: bool}` |

### 9.10 Dashboard (read-only)

| Method | Endpoint | Roles | Purpose | Response |
|---|---|---|---|---|
| GET | `/api/dashboard/summary` | A M S | KPI tiles | `{activeClients, openTasks, overdueTasks, dueThisWeek, documentsPendingVerification, myOpenTasks, outstandingReceivables*, collectedThisMonth*, overdueInvoices*}` (*null for STAFF) |
| GET | `/api/dashboard/revenue-trend` | A M | Invoiced vs collected | `?months=6` → `[{month: "2026-06", invoiced, collected}]` |
| GET | `/api/dashboard/task-distribution` | A M S | Task status donut | `?scope=firm\|mine` → `[{status, count}]` |
| GET | `/api/dashboard/compliance-progress` | A M | Current-period compliance completion | → `[{complianceType, period, completed, total}]` |
| GET | `/api/dashboard/workload` | A M | Open tasks per staff | → `[{user{id,name}, open, overdue}]` |
| GET | `/api/dashboard/clients/{id}/overview` | A M S | Client profile KPI strip | → `{activeEngagements, openTasks, overdueTasks, pendingDocuments, outstandingAmount*, nextDeadline{taskId,title,dueDate}}` (*null for STAFF) |
| GET | `/api/dashboard/upcoming-deadlines` | A M S | Next N days | `?days=14&mine` → `[TaskSummaryDto]` |

### 9.11 Notifications

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| GET | `/api/notifications` | A M S | Own inbox | `?unreadOnly&page&size` → `Page<NotificationDto {id, type, title, message, entityType, entityId, read, createdAt}>` |
| GET | `/api/notifications/unread-count` | A M S | Bell badge (polled every 60 s) | → `{count}` |
| PATCH | `/api/notifications/{id}/read` | A M S | Mark read | → 204 |
| PATCH | `/api/notifications/read-all` | A M S | Mark all read | → 204 |

### 9.12 Reports & Settings

| Method | Endpoint | Roles | Purpose | Request → Response |
|---|---|---|---|---|
| GET | `/api/reports/revenue` | A M | Revenue by client / service / month | `?from&to&groupBy=CLIENT\|SERVICE\|MONTH&format=json\|csv` → `{rows:[{key,label,invoiced,collected,outstanding}], totals}` or `text/csv` |
| GET | `/api/reports/receivables-aging` | A M | Outstanding by age bucket | `?asOf&format` → `{rows:[{client, current, d1_30, d31_60, d61_90, d90Plus, total}], totals}` |
| GET | `/api/reports/compliance-status` | A M | Filing status by type & period | `?financialYear&authority&format` → `{rows:[{complianceType, period, total, completed, pending, overdue}]}` |
| GET | `/api/reports/staff-productivity` | A M | Completed vs overdue per staff | `?from&to&format` → `{rows:[{user, assigned, completed, completedOnTime, overdue}]}` |
| GET | `/api/settings/firm` | A M S | Firm profile | → `FirmProfileDto` |
| PUT | `/api/settings/firm` | A | Update firm profile | `FirmProfileRequest` → `FirmProfileDto` |

### 9.13 Infrastructure

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` ✅ | App and database health (public) |
| GET | `/docs`, `/openapi.json` ✅ | Swagger UI and OpenAPI schema |

---

## 10. Authentication & Authorization

### 10.1 Authentication (planned, Phase 2 — not implemented yet)

- **Login:** `POST /api/auth/login` verifies the password with **bcrypt** and issues a **JWT (HS256)** signed with `JWT_SECRET` using PyJWT.
- **Claims:** `sub` = user id, `email`, `role`, `name`, `iat`, `exp`. Default lifetime 8 h (`JWT_EXPIRATION_MINUTES`).
- **Validation:** a FastAPI dependency `get_current_user` reads `Authorization: Bearer <token>`, verifies signature and expiry, and loads the user; failures return 401 in the standard error envelope.
- **Stateless:** no server session; no cookies used for auth, so CSRF protection is not required.
- **Inactive users:** `active` checked at login and on each request.
- **First admin:** a seed/bootstrap script creates an ADMIN from `ADMIN_EMAIL` / `ADMIN_PASSWORD` when the `users` table is empty. No public sign-up.

**Frontend token handling:** token stored in `localStorage`, attached by the API client; any `401` clears it and redirects to `/login?redirect=<path>`. *Trade-off:* `localStorage` is XSS-exposed; mitigated by React's escaping, no `dangerouslySetInnerHTML`, and a strict CSP in production.

> Phase 1B endpoints are currently **unauthenticated** by design (local development and review only). They must not be exposed publicly until Phase 2 is complete.

### 10.2 Authorization — three layers

1. **Router dependencies** (coarse): `Depends(require_role("ADMIN"))` on admin routers; `require_role("ADMIN", "MANAGER")` on invoices, reports and engagements.
2. **Service checks** for rules that depend on the action (e.g. only ADMIN may cancel an invoice).
3. **Ownership rules** inside services (e.g. STAFF may update status only of tasks assigned to them).

The frontend mirrors these rules for UX only (`RoleGuard`, `ProtectedRoute`, hidden nav). **The backend is the source of truth.**

### 10.3 Permission matrix

| Capability | ADMIN | MANAGER | STAFF |
|---|:-:|:-:|:-:|
| Manage users, firm profile, service catalogue, compliance types | ✅ | — | — |
| Create/edit clients | ✅ | ✅ | view |
| Engagements | ✅ | ✅ | — |
| Create/assign tasks, generate compliance | ✅ | ✅ | — |
| Update task status / comment | ✅ | ✅ | own tasks |
| Upload documents / request AI analysis | ✅ | ✅ | ✅ |
| Verify / reject / delete documents | ✅ | ✅ | — |
| Invoices & payments | ✅ | ✅ | — |
| Cancel invoice / reverse payment | ✅ | — | — |
| Reports, financial dashboard widgets | ✅ | ✅ | — |
| AI Assistant | ✅ | ✅ | ✅ (tools filtered by role) |

---

## 11. AI Integration Architecture

### 11.1 Components

```
                       ┌──────────────────────────── ai/core ───────────────────────────┐
DocumentAnalysisService│  AiProvider (interface)                                         │
 (document module) ───►│    ├─ generateStructured(prompt, inlineFile?, jsonSchema) → JSON │
                       │    └─ chatWithTools(systemPrompt, messages, toolDeclarations)    │
AssistantService ─────►│  GeminiAiProvider ──► GeminiClient (httpx)                       │
 (ai/assistant)        │                        POST {base}/models/{model}:generateContent│
                       │  MockAiProvider   ──► deterministic demo responses               │
                       └─────────────────────────────────────────────────────────────────┘
```

- **Provider selection** (`AI_PROVIDER`): `gemini` | `mock` | `auto` (default — Gemini if `GEMINI_API_KEY` is set, else Mock). Selected once at startup from settings.
- **GeminiClient:** plain REST call to the Gemini `generateContent` endpoint with `x-goog-api-key` header; configurable model (`GEMINI_MODEL`), connect/read timeouts, one retry on 429/5xx with back-off. Uses `responseMimeType: application/json` + `responseSchema` for structured extraction and **function calling** for the assistant.
- **Failure policy:** any Gemini error raises `AiUnavailableError`. Document analysis marks the document `FAILED` with a readable error; the assistant returns a friendly message plus the Mock responder's data-driven answer where possible. **No core workflow depends on AI succeeding.**
- **Secrets:** API key only in backend env vars; never logged; never sent to the browser.
- **Privacy controls:** `AI_DOCUMENT_PROCESSING_ENABLED` flag (default true) disables sending documents to Gemini; Aadhaar documents are excluded from AI processing by default (`AI_EXCLUDED_CATEGORIES=AADHAAR`). UI shows a violet "AI" badge on all AI-generated content and a "verify before relying" note.

### 11.2 AI Document Intelligence (stateless)

`DocumentIntelligenceService.analyze(content: bytes, mime_type: str, hint: DocumentCategory) -> ExtractionResult`

- Supported MIME types for AI: `application/pdf`, `image/png`, `image/jpeg`, `image/webp`. Others → `NOT_SUPPORTED`.
- File sent inline (base64) — upload limit 10 MB keeps it within inline request limits.
- Prompt (`prompts/document-extraction.txt`) asks for: detected document type, 2–3 sentence summary, category-specific key fields, and warnings. Category field sets:

| Category | Extracted fields |
|---|---|
| PAN_CARD | name, PAN, father's name, date of birth |
| GST_CERTIFICATE | GSTIN, legal name, trade name, registration date, constitution, principal address |
| BANK_STATEMENT | bank, account no. (masked), period, opening/closing balance, total credits/debits |
| FORM_16 | employer, employer TAN, employee PAN, assessment year, gross salary, total TDS |
| FORM_26AS_AIS | PAN, assessment year, total TDS/TCS credit, number of deductors |
| PURCHASE_SALES_INVOICE | supplier, supplier GSTIN, invoice no., date, taxable value, GST, total |
| FINANCIAL_STATEMENT | entity, period, revenue, net profit, total assets |
| OTHER / ITR_ACK | detected type, key dates, key amounts, reference numbers |

- Returns `ExtractionResult {detectedType, summary, fields[{key, label, value, confidence}], warnings[]}` — it **does not persist anything**.
- `DocumentCrossCheckService` (document module) compares extracted PAN/GSTIN/name with the client record and writes `ai_flags` (e.g. `PAN_MISMATCH`, `GSTIN_MISMATCH`, `CATEGORY_MISMATCH`). AI never changes `verification_status` — a human verifies.

### 11.3 AI Practice Assistant (read-only, tool-based)

1. Frontend sends the last ≤ 10 messages to `POST /api/assistant/chat`. History lives in React state/sessionStorage — **no server-side chat tables**.
2. `AssistantService` builds the system prompt (`prompts/assistant-system.txt`: firm context, today's date in IST, user's name/role, "answer only from tool results for firm data; general tax knowledge allowed with a disclaimer; never invent figures").
3. Gemini is called with **function declarations** from `AssistantToolRegistry`, filtered by the user's role:

| Tool | Backed by | Roles |
|---|---|---|
| `search_clients(query)` | ClientService | A M S |
| `get_client_overview(clientId)` | ClientOverviewService | A M S |
| `list_tasks(status?, mine?, overdue?, dueWithinDays?, clientId?, complianceCode?)` | TaskService | A M S |
| `list_upcoming_deadlines(days)` | TaskService | A M S |
| `get_document_status(clientId)` | DocumentService | A M S |
| `list_invoices(status?, overdue?, clientId?)` | InvoiceService | A M |
| `get_receivables_summary()` | InvoiceService / ReportService | A M |
| `get_practice_summary()` | DashboardService | A M |

4. Loop: model returns `functionCall` → backend executes the tool through the owning module's service **as the current user** → returns `functionResponse` → repeat (max 4 rounds) → final text.
5. Response includes `references` (entities touched by tools) rendered as clickable chips (e.g. "Sharma Traders →" opens `/clients/12`).
6. **Mock mode:** `MockAssistantResponder` matches intents by keywords (overdue, due this week, unpaid/outstanding, client name, documents pending) → runs the same tools → returns templated answers. The assistant stays useful without an API key.

Tool results are capped (top 20 rows, minimal fields) to control token usage and data exposure.

---

## 12. Document Upload & Processing Flow

```
User (UploadDocumentDialog)
  │ selects file + client + category (+ engagement/task) ; "Analyze with AI" toggle
  ▼
POST /api/documents (multipart)
  │
  ├─ 1. Validate: size ≤ FILE_MAX_SIZE_MB (10), MIME whitelist (pdf, png, jpg, jpeg, webp, xlsx, csv, docx),
  │              extension matches content (magic-byte sniff), client exists & not ARCHIVED,
  │              engagement/task belong to the same client
  ├─ 2. SHA-256 checksum → if same checksum exists for client → still save, return duplicateOf warning
  ├─ 3. FileStorageService.store() → {STORAGE_ROOT}/clients/{clientId}/{uuid}.{ext}
  ├─ 4. Save `documents` row: verification_status=PENDING,
  │      ai_status = QUEUED (if analyze & supported & enabled) | NOT_SUPPORTED | NOT_REQUESTED
  ├─ 5. Publish DocumentUploadedEvent (→ Notifications: client's relationship manager)
  └─ 6. Return 201 DocumentDto
        │
        ▼  after commit: FastAPI BackgroundTasks (or a small worker thread pool)
DocumentAnalysisService.process(documentId)
  ├─ set ai_status=PROCESSING
  ├─ load bytes via FileStorageService
  ├─ DocumentIntelligenceService.analyze(bytes, mime, category)  ── Gemini or Mock
  ├─ DocumentCrossCheckService.check(result, client) → flags
  ├─ persist ai_* fields, ai_status=COMPLETED  (or FAILED + ai_error)
  └─ publish DocumentAnalysisCompletedEvent (→ Notifications: uploader)

Frontend: DocumentDetailPage polls GET /api/documents/{id} every 3 s while
          ai_status ∈ {QUEUED, PROCESSING} (React Query refetchInterval), then stops.
Reviewer: sees preview + AiExtractionPanel + MismatchAlert → Verify / Reject (with note).
Retry:    POST /api/documents/{id}/analyze re-queues FAILED/COMPLETED documents.
Startup:  documents stuck in QUEUED/PROCESSING (e.g. server restart) are reset to FAILED
          with "Interrupted — retry" so they never hang.
```

**Preview/download:** because the JWT is in a header, files are fetched with Axios as a `Blob` → `URL.createObjectURL` → shown in `<iframe>`/`<img>` (inline) or saved (attachment). Served with `Content-Disposition` using a sanitised original filename and `X-Content-Type-Options: nosniff`.

---

## 13. Frontend–Backend Integration Flow

```
Page component
  └─ feature hook  (features/clients/hooks.ts)   useClients(params) = useQuery(['clients', params], ...)
       └─ feature api (features/clients/api.ts)   getClients(params) → apiClient.get<PageResponse<ClientSummary>>
            └─ lib/api-client.ts (Axios)
                 ├─ baseURL = VITE_API_BASE_URL ('/api' in dev → Vite proxy → http://localhost:8000, FastAPI)
                 ├─ request: Authorization: Bearer <token>
                 └─ response error: {error:{code,message,details}} → ApiError {status, code, message, fieldErrors}
                        ├─ 401 → AuthContext.logout() → /login?redirect=
                        ├─ 403 → toast "You don't have access"
                        └─ others → rethrow to caller (React Query error state / form handler)
```

- **Query keys** per module: `['clients', params]`, `['client', id]`, `['tasks', params]`, … Mutations invalidate related keys (e.g. recording a payment invalidates `['invoice', id]`, `['invoices']`, `['dashboard']`).
- **Shared contract:** TypeScript types in `features/*/types.ts` and `types/enums.ts` mirror backend Pydantic schemas and enums by name. FastAPI's `/openapi.json` is the reference; generating types with `openapi-typescript` is an optional later improvement.
- **URL state:** list filters, pagination and tabs live in URL search params (`useTableState`) so views are shareable and survive refresh.
- **Forms:** RHF + Zod for client-side validation → submit → on `422` map `details[].field` to `setError` → on success toast + invalidate + close dialog/navigate.
- **Polling:** notification unread count (60 s), document AI status (3 s while processing). No WebSockets.
- **CORS:** dev uses the Vite proxy (no CORS). The backend allows the origins in `CORS_ORIGINS` ✅ (default `http://localhost:5173`); production or serves the SPA behind the same origin via Nginx.

---

## 14. Environment Variables & Configuration

### 14.1 Backend (`backend/.env.example` → copied to `backend/.env`, git-ignored)

| Variable | Example | Status | Purpose |
|---|---|---|---|
| `APP_ENV` | `development` | ✅ | Shown in `/api/health` |
| `APP_TIMEZONE` | `Asia/Kolkata` | ✅ | Business clock for "today" and response timestamps |
| `DB_HOST` / `DB_PORT` | `localhost` / `3306` | ✅ | MySQL server |
| `DB_USER` / `DB_PASSWORD` | `cawise` / `••••` | ✅ | Application user (password URL-encoded automatically) |
| `DB_NAME` | `cawise` | ✅ | Application database |
| `TEST_DB_NAME` | `cawise_test` | ✅ | Separate database used by pytest (must differ from `DB_NAME`) |
| `DB_ECHO` | `false` | ✅ | Log SQL statements |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | ✅ | Allowed browser origins |
| `JWT_SECRET`, `JWT_EXPIRATION_MINUTES` | 64+ random chars / `480` | Phase 2 | Token signing |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | | Phase 2 | Bootstrap admin |
| `FILE_STORAGE_PATH`, `FILE_MAX_SIZE_MB` | `./storage`, `10` | Phase 6 | Uploads |
| `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_BASE_URL`, `GEMINI_TIMEOUT_SECONDS` | `auto`, —, … | Phase 6 | AI (key never committed) |
| `AI_DOCUMENT_PROCESSING_ENABLED`, `AI_EXCLUDED_CATEGORIES` | `true`, `AADHAAR` | Phase 6 | AI privacy controls |

Settings are read once at startup by `app/core/config.py`; nothing secret has a default in code.

### 14.2 Frontend (`frontend/.env.example`)

| Variable | Example | Purpose |
|---|---|---|
| `VITE_API_BASE_URL` | `/api` | API base (proxied in dev) |
| `VITE_APP_NAME` | `CAWise` | Branding |
| `VITE_DEV_API_PROXY_TARGET` | `http://localhost:8000` | Used only by `vite.config.ts` (FastAPI port) |

No secrets in frontend env — everything prefixed `VITE_` is public.

### 14.3 Git hygiene

`.gitignore`: `node_modules/`, `dist/`, `.env`, `.env.*` (except `.env.example`), `backend/.venv/`, `__pycache__/`, `.pytest_cache/`, `backend/storage/`, generated `*.local.sql`, IDE folders, `*.log`.

---

## 15. Error Handling & Validation Strategy

### 15.1 Backend error contract ✅

Every error — validation, business rule, not found, database or unexpected — has the same shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "details": [
      { "field": "pan_number", "message": "Invalid PAN format (expected 5 letters, 4 digits, 1 letter, e.g. AABCS1234K)" },
      { "field": "gstin", "message": "GSTIN must contain the client's PAN (characters 3–12)" }
    ]
  }
}
```

| Source | HTTP | `code` | Status |
|---|---|---|---|
| Pydantic request validation (`RequestValidationError`) | 422 | `VALIDATION_ERROR` (+ `details[]`) | ✅ |
| `NotFoundError` | 404 | `NOT_FOUND` | ✅ |
| `ConflictError` (duplicate PAN / GSTIN) | 409 | `CONFLICT` | ✅ |
| `UnprocessableError` (e.g. unknown `client_id`) | 422 | `INVALID_REFERENCE` | ✅ |
| SQLAlchemy `IntegrityError` (last line of defence) | 409 | `CONFLICT` | ✅ |
| SQLAlchemy `OperationalError` (database down) | 503 | `DATABASE_UNAVAILABLE` | ✅ |
| Any other exception | 500 | `INTERNAL_ERROR` (generic message; details only in server log) | ✅ |
| Missing/invalid token; wrong role | 401 / 403 | `UNAUTHENTICATED` / `FORBIDDEN` | Phase 2 |
| Upload too large / wrong type | 413 / 415 | `FILE_TOO_LARGE` / `UNSUPPORTED_FILE_TYPE` | Phase 6 |
| AI provider failure (assistant) | 503 | `AI_UNAVAILABLE` | Phase 8 |

### 15.2 Validation layers

| Layer | Mechanism | Examples |
|---|---|---|
| Frontend form | `lib/validators.ts` (Zod schemas from Phase 2) | PAN `^[A-Z]{5}[0-9]{4}[A-Z]$`, GSTIN `^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$`, mobile `^[6-9][0-9]{9}$` |
| Backend schema ✅ | Pydantic v2 field and model validators (`app/schemas/`) | same regexes; GSTIN must embed PAN; phone normalised from `+91 98220 41536` to `9822041536`; `EmailStr`; enum values; title length |
| Backend service ✅ | Business rules | duplicate PAN/GSTIN → 409; task `client_id` must exist → 422; missing records → 404 |
| Database ✅ | NOT NULL, UNIQUE, FK, CHECK constraints | last line of defence; `IntegrityError` mapped to 409 |

Inputs are normalised server-side: PAN/GSTIN upper-cased and trimmed, names and addresses trimmed, blank descriptions stored as `NULL`.

### 15.3 Frontend error UX

- **Forms:** inline field errors (from Zod or server `errors`), submit button loading state, no double-submit.
- **Mutations:** success/error toasts via `sonner`.
- **Queries:** `LoadingState` skeletons → `ErrorState` with retry → `EmptyState` with a call-to-action.
- **Route-level `ErrorBoundary`** with a friendly fallback; 404 and 403 pages within the shell.
- **AI-specific:** `AiProviderNotice` banner when provider is MOCK ("Demo AI mode — responses are simulated"); failed analyses show the error with a Retry button.

---

## 16. Design System & Reusable UI Components

### 16.1 Design tokens (CSS variables in `index.css`, consumed by Tailwind/shadcn)

| Token | Value | Use |
|---|---|---|
| `--sidebar` | `#0B1437` (deep navy) | Sidebar background |
| `--sidebar-foreground` | `#C7CDE0` | Nav text; active item white |
| `--sidebar-accent` | `#1A2552` | Active/hover nav item background |
| `--background` | `#F6F7FB` (soft grey) | Workspace |
| `--card` | `#FFFFFF` | Cards, tables, dialogs |
| `--border` | `#E4E7EF` | Hairline borders |
| `--foreground` | `#0F172A` | Primary text |
| `--muted-foreground` | `#64748B` | Secondary text |
| `--primary` | `#4F46E5` (indigo-600) | Primary buttons, links, focus rings |
| `--primary-hover` | `#4338CA` | |
| `--ai` | `#7C3AED` (violet-600) | AI features only (assistant, AI badges, extraction panel) |
| `--success` | `#059669` | Completed, Paid, Verified |
| `--warning` | `#D97706` | Due soon, Partially paid, Waiting on client |
| `--danger` | `#DC2626` | Overdue, Rejected, Failed |
| `--info` | `#0284C7` | In progress, Issued |
| `--radius` | `0.625rem` | Cards/inputs; badges full-round |

**Typography:** Inter Variable; tabular numerals (`font-variant-numeric: tabular-nums`) for all amounts and tables. Scale: page title 24/600, section 18/600, body 14/400, caption 12/500.
**Spacing:** 4-px grid; page padding 24–32 px; card padding 20–24 px; 16–24 px gaps.
**Elevation:** borders first; subtle `shadow-sm` on cards, `shadow-lg` only on popovers/dialogs. No heavy gradients (one subtle indigo→violet accent allowed on the assistant header and login panel).
**Responsive:** sidebar fixed ≥ `lg`, collapsible to icons; `< lg` sidebar becomes a Sheet. Tables scroll horizontally with sticky first column on small screens; KPI grid 4 → 2 → 1 columns.
**Accessibility:** WCAG AA contrast, visible focus rings, Radix keyboard support, `aria-label` on icon buttons.

### 16.2 Status → badge mapping (single source: `StatusBadge`)

| Tone | Statuses |
|---|---|
| neutral (slate) | TODO, DRAFT, PROPOSED, NOT_REQUESTED, ONBOARDING, INACTIVE, CANCELLED |
| info (sky) | IN_PROGRESS, ISSUED, QUEUED, PROCESSING |
| warning (amber) | WAITING_ON_CLIENT, UNDER_REVIEW, PARTIALLY_PAID, PENDING (verification), ON_HOLD, due-soon |
| success (emerald) | COMPLETED, PAID, VERIFIED, ACTIVE |
| danger (red) | OVERDUE (derived), REJECTED, FAILED |
| ai (violet) | AI-generated markers |

Priority uses a small coloured dot + label (URGENT red, HIGH amber, MEDIUM indigo, LOW slate).

### 16.3 Reusable components (owner: `components/common`)

| Component | Used by | Description |
|---|---|---|
| `AppShell`, `Sidebar`, `Topbar`, `PageHeader` | every page | Single layout & navigation |
| `DataTable` (+ toolbar, pagination, column header, row actions) | clients, engagements, tasks, documents, invoices, users, reports | Server-side pagination/sort, URL-synced filters, empty/loading states built-in |
| `StatusBadge` | all modules | Status → tone mapping |
| `KpiCard` | dashboard, client overview, reports | Label, value, delta/trend, icon |
| `ChartCard` | dashboard, reports | Card wrapper for Recharts with title, legend, empty state; shared chart palette |
| `FormDialog` / Sheet forms | create/edit flows | RHF wiring, submit/cancel footer, server error mapping |
| `EntityCombobox` | tasks, documents, invoices, engagements | Async searchable picker for clients/users/engagements via `/options` endpoints |
| `DatePicker` | forms, filters | shadcn Calendar in Popover |
| `FileDropzone` | documents | Drag-and-drop, type/size pre-validation, progress |
| `ConfirmDialog` | destructive actions | Consistent wording, danger variant |
| `EmptyState`, `ErrorState`, `LoadingState` | everywhere | Consistent async states |
| `CurrencyText`, `DateText` | everywhere | `₹1,25,000.00` (en-IN), `26 Nov 2026` / "in 3 days" |
| `UserAvatar` | tables, comments, menus | Initials fallback |
| `RoleGuard` | everywhere | Role-based conditional rendering |
| `AiBadge` | documents, assistant | Violet marker for AI content |

### 16.4 Charts

Recharts with a shared categorical order — indigo `#4F46E5` → sky `#0EA5E9` → amber `#F59E0B` → emerald `#10B981` (validated for colour-blind separation; slate `#94A3B8` is the neutral "other" tone, violet `#7C3AED` only for AI visuals). Task/status charts use the status tones with text labels. Every multi-series chart has a legend; values are shown in tooltips/tables because the lighter hues are below 3:1 contrast. Light gridlines, no 3D, INR-formatted axes (₹ L / ₹ Cr abbreviations), consistent tooltip component.

---

## 17. Explicitly Out of Scope (MVP)

- Multi-tenancy / multiple firms per deployment
- Client portal or client logins
- Email / SMS / WhatsApp delivery (notifications are in-app only)
- Password reset by email (admin resets passwords)
- Direct integration with GST, Income Tax, TRACES or MCA portals
- Automatic recurring invoice generation
- Online payment gateway
- Time tracking / timesheets
- Document OCR outside Gemini, document versioning, e-signatures
- Server-side chat history for the AI assistant
- Audit log / activity timeline
- Native mobile apps
