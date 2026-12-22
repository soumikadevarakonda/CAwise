# CAWise — Implementation Plan

> Status: **Phase 1A (UI foundation) and Phase 1B (FastAPI backend: clients, tasks, dashboard summary) complete — 2026-11-26.**
> Backend stack: **Python FastAPI + SQLAlchemy 2 + Pydantic v2 + MySQL 8 + Alembic** (replaces the earlier Spring Boot plan; see §0.6).
> Architecture reference: [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) (section numbers below refer to it as `PS §n`).

## Progress at a glance

| Phase | Scope | Status |
|---|---|---|
| **1A** | Frontend foundation: shell, design system, navigation, all module pages with demo data | ✅ **Complete** |
| **1B** | FastAPI backend foundation + clients, tasks and dashboard-summary APIs on MySQL (Alembic, seed data, pytest) | ✅ **Complete** |
| 2 | Authentication & user management | ⏳ Not started |
| 3 | Client management: connect UI to API, extended client fields | ◐ Basic client CRUD API done in 1B; UI still on demo data |
| 4 | Services & engagements | ⏳ Not started |
| 5 | Tasks, compliance & calendar | ◐ Basic task CRUD/status API done in 1B; compliance generation not started |
| 6 | Documents & AI document intelligence | ⏳ Not started |
| 7 | Invoices & payments (+ firm profile) | ⏳ Not started |
| 8 | AI practice assistant | ⏳ Not started |
| 9 | Dashboard analytics, notifications, reports | ◐ `/api/dashboard/summary` done in 1B; rest not started |
| 10 | Integration testing, polish, deployment | ⏳ Not started |

> Sequencing change: at the project owner's request, clients, tasks and the dashboard summary were built (1B) **before** authentication (Phase 2); those endpoints are unauthenticated until Phase 2 adds JWT.
>
> Phases 2–9 below still describe the **full** feature work. Phase 1A built their *screens* with demo data;
> each later phase replaces that module's `src/demo/*` usage with real API calls and wires up the
> "preview only" actions. UI components built in 1A are reused, not rebuilt.

---

## 0. Starting Point & Ground Rules

### 0.1 Repository state at planning time (2026-11-26)

| Item | State |
|---|---|
| Repository `d:\Projects\CAWise` | **Empty.** No source, no config, not a git repository. *(After Phase 1A: git initialised; `frontend/` implemented; capstone review documents added by the team in the root.)* |
| Existing functionality to preserve | None — greenfield. |
| Node.js / npm | v24.18 / 11.16 — ✅ ready for the frontend |
| Git | 2.55 — ✅ (repo initialised in Phase 1A, branch `main`, nothing committed yet) |
| Docker | 29.7 installed (daemon not running; not required) |
| MySQL | Server **8.0.46** running as Windows service `MySQL80` — ✅ databases `cawise` and `cawise_test` and user `cawise` created in 1B |
| Python | **3.14.6** — ✅ backend virtual environment in `backend/.venv` |
| Windows Smart App Control | **On** — blocks Rolldown's native binary (frontend pinned to Vite 7, PS §2.4) and the `alembic.exe`/`uvicorn.exe` launchers (run them as `python -m …`) |

### 0.2 Implementation rules (apply to every phase)

1. **One owner per feature** — follow the ownership table in PS §6. A module's repository is used only by that module; other modules call its service.
2. **Reuse before create** — check `components/common`, `lib/`, `common/` before adding anything. A component used by two features moves to `components/common`.
3. **Consistent API contracts** — PS §9 conventions: `{items,total,page,size}` lists, the `{error:{code,message,details}}` envelope, `/options` endpoints, Pydantic schemas. Any contract change updates PS §9 in the same change.
4. **Shared types** — frontend enums in `types/enums.ts`, module types in `features/*/types.ts`, named identically to backend Pydantic schemas/enums.
5. **No duplicate entities** — aggregator modules (Dashboard, Calendar, Reports, Assistant) own no tables.
6. **Realistic demo data** — `backend/scripts/seed_demo_data.py` (idempotent) is extended in each phase with Indian-context data (names, PAN/GSTIN formats, states, real compliance types).
7. **AI optional** — every AI feature must work in `mock` mode and degrade gracefully on Gemini failure.
8. **Secrets via environment only** — no keys in code, YAML defaults, tests or the Postman collection.
9. **One design system** — every page uses `AppShell`, `PageHeader`, `DataTable`, `StatusBadge`, shared form patterns.
10. **No new dependency** beyond PS §2 without a written justification in the PR/commit.
11. **Scope discipline** — nothing from PS §17 (out of scope) is built.

### 0.3 Definition of Done (every phase)

- Backend: `python -m pytest` green against the `cawise_test` MySQL database.
- Frontend `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` all pass.
- New Alembic revision applies cleanly on an empty DB **and** on the previous phase's DB (`python -m alembic upgrade head`).
- Endpoints visible and documented in Swagger UI (`/docs`).
- Demo seed script updated; app usable end-to-end with seeded data.
- Every new page has loading, empty and error states and works at 1280 px and 768 px widths.
- PROJECT_STRUCTURE.md updated if anything diverged from the plan.

### 0.4 Sequencing notes (adjustments to the requested order)

The requested phase order is kept. Four small, technically motivated adjustments:

| Adjustment | Reason |
|---|---|
| **Firm profile (Settings) backend + "Firm" tab built in Phase 7**, not Phase 9 | Invoices need the firm's state code (CGST/SGST vs IGST), GSTIN, bank details and invoice prefix. |
| **Domain events are published from Phase 4 onward; listeners for notifications are added in Phase 9** | Publishing an event is a one-line addition when the feature is written; retro-fitting later risks missing triggers. Without listeners, events are harmless no-ops. |
| **AI provider core (`ai/core`) built in Phase 6** and reused in Phase 8 | Document intelligence is the first AI consumer; the assistant reuses the same client, config and mock fallback. |
| **Client profile KPI strip (`/api/dashboard/clients/{id}/overview`) built in Phase 9** | It aggregates engagements, tasks, documents and invoices, which only all exist after Phase 7. Earlier phases show the client profile tabs without the KPI strip. |

### 0.5 Phase dependency graph

```
P1 Setup ─► P2 Auth ─► P3 Clients ─► P4 Services/Engagements ─► P5 Tasks/Compliance/Calendar
                                                                   │
                                     ┌─────────────────────────────┤
                                     ▼                             ▼
                               P6 Documents + AI Doc        P7 Invoices/Payments (+ Firm profile)
                                     │   (ai/core)                 │
                                     └──────────────┬──────────────┘
                                                    ▼
                                        P8 AI Practice Assistant
                                                    ▼
                                P9 Dashboard · Notifications · Reports · Settings
                                                    ▼
                                P10 Integration testing · Polish · Deployment prep
```

P6 and P7 are independent of each other and may be swapped or run in parallel if two developers are available.

### 0.6 Backend stack change (2026-11-26)

The backend is implemented in **Python FastAPI** instead of Java Spring Boot (project decision: simpler to build,
run and explain; no JDK needed). Equivalents used throughout this plan:

| Earlier plan | Now |
|---|---|
| Spring Boot app, controllers, DTO records | FastAPI app, routers, Pydantic schemas |
| JPA entities / Spring Data repositories | SQLAlchemy 2 models / repository classes |
| Flyway `V<n>__*.sql` | Alembic revisions in `backend/alembic/versions/` |
| Spring Security + JWT resource server | PyJWT + bcrypt + FastAPI dependencies (`get_current_user`, `require_role`) |
| Spring application events, `@Async`, `@Scheduled` | small in-process event dispatcher, FastAPI `BackgroundTasks`, scheduled scripts |
| JUnit + Testcontainers | pytest + TestClient against the `cawise_test` MySQL database |
| springdoc Swagger UI | FastAPI built-in `/docs` |

---

## Phase 1A — Reviewer-Ready UI Foundation ✅ COMPLETE

**Objective:** A polished, navigable, stable CAWise front end for the Capstone 1 review, using clearly labelled static demo data. No backend, auth, database or live AI.

**Delivered**

| Area | What exists |
|---|---|
| Setup | Git repo; `frontend/` with React 19, Vite 7, TypeScript 7 (strict), Tailwind CSS v4, shadcn/ui (Radix), React Router, Recharts, Lucide, date-fns, sonner; oxlint; Vitest + Testing Library; root `.gitignore`, `.editorconfig`, `.gitattributes`, README |
| Design system | Tokens in `index.css` (navy sidebar, soft-grey workspace, indigo primary, violet reserved for AI, semantic status colours, colour-blind-validated chart palette), self-hosted Inter Variable, tabular numerals |
| Shell | `AppShell`, collapsible navy `Sidebar` (persisted), grouped nav with overdue badge and AI markers, `Topbar`, Ctrl K `GlobalSearch` (clients + pages), `NotificationBell` (state shared with the Notifications page), `UserMenu`, `MobileNav` (sheet), `PageHeader` with automatic breadcrumbs, route-level code splitting, `ErrorBoundary` + root error page, 404 page |
| Shared components | `KpiCard` (with sparkline), `ChartCard` + `ChartTooltip`, `StatusBadge` + `status.ts`, `DataTable` (sorting, pagination, empty state), `EmptyState`, `ErrorState`, `LoadingState`, `ConfirmDialog` (controlled/uncontrolled), `SearchInput`, `FileDropzone`, `DetailList`, `CurrencyText`, `DateText`, `UserAvatar`, `AiBadge`, `DemoDataBadge`, `PhaseNotice` |
| Pages | Dashboard (KPIs, monthly revenue, task completion, upcoming compliance deadlines, AI daily insights, recent activity, team workload, outstanding receivables) · Clients list + client profile (5 tabs) · Services · Engagements · Tasks (list + board + drawer) · Calendar (month grid, agenda, filters) · Documents (+ upload dialog, detail drawer) · AI Document Intelligence · Invoices (+ GST invoice preview drawer) · AI Assistant (chat UI, demo responder) · Reports (4 reports, real CSV export) · Notifications · Settings (profile, firm, team, compliance types) |
| Demo data | `src/demo/` — 24 clients, 7 team members, 8 services, 10 compliance types, 59 engagements, 32 tasks, 12 documents, 21 invoices with correct CGST/SGST vs IGST, notifications; `selectors.ts` derives every aggregate so numbers agree across screens |
| Honesty rules | Every page shows a **Demo data** badge; backend-dependent actions show a "preview only — nothing was saved; becomes functional in Phase N" toast; AI screens state they show sample outputs |

**Verification (2026-11-26)**

| Check | Result |
|---|---|
| `npm run lint` (oxlint) | ✅ 0 warnings, 0 errors |
| `npm run typecheck` | ✅ 0 errors |
| `npm run test` | ✅ 36 tests passed (formatters, validators, client filters, GST maths, overdue derivation, calendar projection, status mapping, assistant responder, every route renders, client tabs, search filtering, notification read state) |
| `npm run build` | ✅ success, no warnings (vendor chunks split) |
| Browser sweep (Edge, headless) | ✅ 18 routes × desktop 1440 px and mobile 390 px: every page renders its `h1`, **0 console errors/warnings**, **0 horizontal overflow**. Interactions checked: Ctrl K search → client, bell, user menu toast, status-tab filter, client form validation, task drawer, board view, calendar navigation, assistant replies, invoice drawer, sidebar collapse, mobile navigation |

**Bugs found and fixed during verification:** the command palette crashed the shell (cmdk items lacked a `<Command>` root in the current shadcn `CommandDialog`); mobile client filters overflowed by 57 px; the logo gradient disappeared in the mobile drawer (duplicate SVG `id`); dashboard deadline groups ignored already-filed returns.

**Known limitations (intentional for 1A)**
- No persistence: creates, edits, uploads and payments are previews.
- No authentication or roles: the shell shows a fixed sample admin user; role-based hiding arrives in Phase 2.
- AI features are simulated (sample extraction results; rule-based assistant).
- Task, document, invoice and engagement details open in drawers for now (PS §4 note).
- Demo dates are fixed around Nov–Dec 2026; "overdue" / "in N days" labels are computed from the real current date, so they shift after the review.

---

## Phase 1B — FastAPI Backend Foundation, Clients, Tasks & Dashboard Summary ✅ COMPLETE

**Objective:** A working, simple backend on MySQL that the review can demonstrate, with three modules.

**Delivered**

| Area | What exists |
|---|---|
| Stack | Python 3.14, FastAPI 0.165, Uvicorn 0.54, SQLAlchemy 2.1, Pydantic 2.14, PyMySQL 1.2, Alembic 1.20, python-dotenv, pytest 9 + httpx (versions pinned in `backend/requirements.txt`) |
| Structure | `app/core` (config, database, exceptions), `models`, `schemas`, `repositories`, `services`, `routers`; router → service → repository → database (PS §5.1) |
| Database | MySQL 8.0.46; Alembic revision `0001` creates `clients` and `tasks` (unique PAN/GSTIN, FK `tasks.client_id → clients.id ON DELETE SET NULL`, CHECK constraints, indexes) |
| Clients | `GET/POST /api/clients`, `GET/PUT/DELETE /api/clients/{id}`; search + status/type filters; PAN, GSTIN (must embed PAN), e-mail and Indian mobile validation; duplicate PAN/GSTIN → 409 |
| Tasks | `GET/POST /api/tasks`, `GET/PUT/DELETE /api/tasks/{id}`, `PATCH /api/tasks/{id}/status`; filters status, priority, client, overdue; `is_overdue` derived (due before today in IST and not COMPLETED), never stored |
| Dashboard | `GET /api/dashboard/summary` — eight counts computed from the database on each request |
| Health | `GET /api/health` — app info, IST server time, database ping latency; 503 when the database is down |
| Cross-cutting | One JSON error envelope; CORS for the Vite dev origin; timestamps stored UTC, returned in IST; Swagger UI at `/docs`; Vite dev proxy now targets port 8000 |
| Demo data | `python -m scripts.seed_demo_data`: 10 fictional clients and 11 tasks; re-running adds nothing |

**Verification (2026-11-26, against MySQL 8.0.46)**

| Check | Result |
|---|---|
| `python -m alembic upgrade head` on `cawise` | ✅ revision `0001 (head)` |
| Seed script run twice | ✅ 10 clients + 11 tasks, then 0 added |
| `python -m pytest` (18 tests, database `cawise_test`) | ✅ 18 passed (1 upstream deprecation warning from Starlette's httpx-based TestClient) |
| Live server smoke test (`python -m uvicorn app.main:app --port 8000`) | ✅ health, list/filter, create 201, duplicate PAN 409, validation 422, delete 204, unknown task 404, request through the Vite proxy 200 |

**Not included (by decision):** authentication, roles, documents, AI, invoices, payment gateway, Redis/Celery, events.
**Frontend:** pages still read `src/demo/`; connecting them to these endpoints is part of Phases 3, 5 and 9.

---

## Phase 1 — Project Setup (superseded)

The original Phase 1 specification (Spring Boot skeleton plus frontend shell) has been fully replaced by
**Phase 1A** (frontend) and **Phase 1B** (FastAPI backend) above. Remaining Phase 1 frontend infrastructure —
an API client (`lib/api-client.ts`), React Query provider and URL-synchronised table state — moves into Phase 3,
where the first page is connected to the API.

---

## Phase 2 — Authentication & User Management

**Objective:** Secure the application with JWT login, role-based access, and admin-managed users.

**Features included**
- Login page, session persistence, logout, protected routes, role-aware navigation.
- Admin bootstrap from env vars; must-change-password flow.
- Own profile & password change (Settings → Profile).
- Admin user management (Settings → Users): list, create, edit role, activate/deactivate, reset password.

**Frontend tasks**
1. `features/auth`: `LoginPage` (split-screen branded design), `AuthContext` (token in localStorage, `me` fetch on load, `hasRole`), `ProtectedRoute` (auth + roles), forced change-password screen.
2. Axios interceptors: attach bearer token; 401 → logout + redirect with `?redirect=`; 403 toast.
3. Sidebar filters items by role; `RoleGuard`; `UserMenu` shows real user + logout.
4. `SettingsPage` with tabs scaffold; Profile tab (`ProfileForm`, `ChangePasswordForm`).
5. `features/users`: `UsersTable` (DataTable, server pagination), `UserFormDialog`, `ResetPasswordDialog`, activate/deactivate with `ConfirmDialog` — shown in Settings → Users (ADMIN only).

**Backend tasks**
1. `models/user.py` (`User`, `Role`), `schemas/user.py`, `repositories/user_repository.py`, `services/user_service.py`, `routers/users.py`.
2. `core/security.py`: bcrypt hashing, PyJWT encode/decode, dependencies `get_current_user` and `require_role(...)`; `services/auth_service.py`, `routers/auth.py` (login, me, update profile, change password).
3. Protect all existing routers (clients, tasks, dashboard) with `get_current_user`; 401/403 in the standard error envelope.
4. Guards: cannot deactivate self or the last active admin; email uniqueness (case-insensitive); password policy (≥ 8 chars, letter + digit).
5. Bootstrap admin from `ADMIN_EMAIL`/`ADMIN_PASSWORD`; seed script adds 1 admin, 2 managers, 4 staff with Indian names.
6. Check that the `bcrypt` wheel loads under Smart App Control before adopting it (fallback: `hashlib.scrypt` from the standard library).

**Database changes:** Alembic revision `0002_users` — `users` table (PS §8.3).

**API dependencies (created):** `/api/auth/login`, `/api/auth/me` (GET/PUT), `/api/auth/me/password`, `/api/users/**`, `/api/users/options`.

**Files/components expected**
- BE: `auth/**`, `user/**`, `common/security/**`, Alembic revision `0002_users`, `scripts/seed_demo_data.py`.
- FE: `features/auth/**`, `features/users/**`, `features/settings/pages/SettingsPage.tsx`, `features/settings/components/(ProfileForm, ChangePasswordForm).tsx`; modified `api-client.ts`, `router.tsx`, `Sidebar.tsx`, `UserMenu.tsx`, `providers.tsx`.

**Dependencies on previous phases:** Phase 1 (shell, api-client, exception handling, security skeleton).

**Testing requirements**
- BE (pytest): login success/invalid password/inactive user; protected endpoint without token → 401 error envelope; STAFF → `/api/users` → 403; create user duplicate email → 409; last-admin guard; JWT role claim mapping.
- BE unit: `TokenService` claims and expiry.
- FE: login form validation; `ProtectedRoute` redirects unauthenticated users and blocks wrong roles; sidebar hides admin items for STAFF.
- Postman: auth folder with a login request that stores the token in a collection variable.

**Completion criteria**
- Unauthenticated access to any page redirects to `/login`; login with seeded accounts works for all three roles with correct navigation.
- Admin can create a STAFF user, who must change password on first login.
- Refreshing the page keeps the session; token expiry or 401 logs out cleanly.

---

## Phase 3 — Client Management & Client Profiles

**Objective:** Complete client master with Indian statutory identifiers, search, filters and a profile page that later modules plug into.

**Features included**
- Client list with search (name, code, PAN, GSTIN), filters (status, entity type, relationship manager), sorting, pagination.
- Create/edit client (sheet form) with PAN/GSTIN/TAN validation, GST state code selection, relationship manager picker.
- Status changes (onboarding → active → inactive → archived).
- Client detail page: header card (name, code, entity type, PAN/GSTIN with copy buttons, status, RM) and tabs: **Overview** (details), plus empty-state placeholders for Engagements / Tasks / Documents / Invoices to be filled in later phases.
- Topbar ⌘K client quick-search.

**Frontend tasks**
1. `features/clients`: `api.ts`, `hooks.ts`, `schemas.ts` (Zod with Indian validators; GSTIN must embed PAN), `types.ts`.
2. `ClientsListPage` (DataTable, FilterBar, URL-synced state via `useTableState`), `ClientFormSheet`, `ClientStatusMenu`.
3. `ClientDetailPage` with `ClientHeaderCard` and tab routing via `?tab=`.
4. `EntityCombobox` in `components/common` (first used for RM picker → `/api/users/options`), Indian states/GST state-code constant list.
5. Command palette in Topbar using `/api/clients/options?q=`.

**Backend tasks**
1. `client` module: `Client` entity + enums, repository with search specification (`q` across name/trade name/code/PAN/GSTIN), `ClientService`, `ClientController`, DTOs (`ClientRequest`, `ClientDto`, `ClientSummaryDto`).
2. Client code generation `CL-0001` (DB-safe: derived from id after insert or a guarded sequence).
3. Validation: `@Pan`, `@Gstin` annotations; GSTIN-contains-PAN and GSTIN state-code-matches-`stateCode` rules; uniqueness of PAN/GSTIN → 409; normalisation (upper-case, trim).
4. Archived clients excluded from `/options` and from default list filter.
5. Seed script: ~30 clients across entity types and states (realistic names, valid-format dummy PAN/GSTIN), assigned RMs.

**Database changes:** Alembic revision extending `clients` (client_code, relationship_manager_id, state_code, entity types) — the basic table exists since 1B.

**API dependencies:** Uses `/api/users/options`. Creates `/api/clients`, `/api/clients/{id}`, `/api/clients/{id}/status`, `/api/clients/options`.

**Files/components expected**
- BE: `client/**`, `common/validation/(Pan, Gstin, validators)`, Alembic revision (clients extension), seed script update.
- FE: `features/clients/**`, `components/common/EntityCombobox.tsx`, `components/common/FilterBar.tsx`, `hooks/useTableState.ts`, `hooks/useDebounce.ts`, `lib/constants.ts` (states), `Topbar.tsx` (command palette).

**Dependencies on previous phases:** P1 (DataTable, form patterns), P2 (auth, users options).

**Testing requirements**
- BE unit: PAN/GSTIN validators (valid, invalid, GSTIN-PAN mismatch, state mismatch).
- BE (pytest): CRUD; search by PAN; duplicate PAN → 409; STAFF create → 403; pagination/sort parameters.
- FE: client schema tests; form shows server field errors; list filters update URL.

**Completion criteria**
- 30 seeded clients searchable and filterable; create/edit with validation feedback both client- and server-side.
- Client profile page renders with tabs; STAFF can view but not edit.
- ⌘K quick-search opens a client profile.

---

## Phase 4 — Services & Engagement Management

**Objective:** Define what the firm offers and which client receives which service for which financial year.

**Features included**
- Service catalogue (default services seeded by migration): list, create/edit (ADMIN), activate/deactivate.
- Engagements: list with filters, create (client × service × FY, fee, billing frequency, manager), edit, status transitions, engagement detail page.
- Client profile → Engagements tab populated.
- `EngagementActivatedEvent` published on activation (consumed in Phase 5).

**Frontend tasks**
1. `features/engagements`: `ServicesPage` (card grid or table with category icons, fee, frequency), `ServiceFormDialog`.
2. `EngagementsListPage`, `EngagementFormSheet` (client & service comboboxes; fee/frequency pre-filled from service, FY selector), `EngagementDetailPage` (summary card; tasks/documents sections as placeholders until P5/P6).
3. Client detail → Engagements tab reusing `EngagementsTable` filtered by `clientId`.
4. Status transition menu with allowed transitions only.

**Backend tasks**
1. `engagement` module: `ServiceOffering` (`services` table), `Engagement`, enums, repositories, `ServiceOfferingService`, `EngagementService`, controllers, DTOs.
2. Allowed status transitions: `PROPOSED→ACTIVE|CANCELLED`, `ACTIVE→ON_HOLD|COMPLETED|CANCELLED`, `ON_HOLD→ACTIVE|CANCELLED`; others → 409 `INVALID_STATUS_TRANSITION`.
3. Unique `(client, service, FY)` → 409; archived/inactive client cannot get new engagements; inactive service cannot be used.
4. Publish `EngagementActivatedEvent(engagementId)` on create-as-ACTIVE or transition to ACTIVE.
5. Seed script: ~45 engagements across clients for FY 2026-27 (GST for GST-registered clients, ITR for individuals, audit + ROC for companies, bookkeeping for some).

**Database changes:** Alembic revision `services_engagements` — `services`, `engagements`; insert default catalogue (GST Return Filing, Income Tax Return Filing, TDS Return Filing, Statutory Audit, Tax Audit, ROC Annual Filing, Bookkeeping & Accounting, Advisory/Consultation).

**API dependencies:** Uses `/api/clients/options`, `/api/users/options`. Creates `/api/services/**`, `/api/engagements/**`, `/api/engagements/options`.

**Files/components expected**
- BE: `engagement/**` (incl. `event/EngagementActivatedEvent`), Alembic revision `services_engagements`, seed script update.
- FE: `features/engagements/**`; modified `ClientDetailPage` (Engagements tab), `router.tsx`.

**Dependencies on previous phases:** P2, P3.

**Testing requirements**
- BE unit: status transition rules.
- BE (pytest): create engagement; duplicate → 409; event published on activation (assert the event was dispatched); STAFF → 403 on engagements.
- FE: engagement form defaults from service; disallowed transitions hidden.

**Completion criteria**
- Admin edits catalogue; manager creates an engagement from a client's profile and sees it in the engagements list and client tab.
- Event is published (verified by test), no consumers yet.

---

## Phase 5 — Tasks, Compliance & Calendar

**Objective:** The operational core — statutory compliance tasks auto-generated from engagements, a task workspace (list + board), collaboration, and a calendar view over deadlines.

**Features included**
- Compliance types catalogue (seeded; ADMIN editable in Settings → Compliance).
- Auto-generation of compliance tasks when an engagement becomes ACTIVE, plus manual "Generate compliance tasks" (idempotent) on the engagement page.
- Tasks: list view and Kanban board, filters (mine, status, priority, client, compliance type, due range, overdue), create/edit ad-hoc tasks, assign/reassign, status changes, filing reference (ARN) capture, comments.
- Derived overdue indicator everywhere.
- Calendar: month grid + agenda list of task due dates; filters (mine, client); click-through to task.
- Client profile → Tasks tab; Engagement detail → tasks section with progress.

**Frontend tasks**
1. `features/tasks`: `TasksPage` (`?view=list|board`), `TasksTable`, `TaskBoard` + `TaskCard` (status columns, change status via menu — drag-and-drop optional only if no extra dependency), `TaskFormSheet`, `TaskStatusSelect`, `TaskDetailPage` (details, `TaskComments`, linked documents placeholder), `GenerateComplianceDialog`, `ComplianceTypesTable` (Settings → Compliance tab).
2. `features/calendar`: `CalendarPage`, `MonthGrid` (date-fns), `CalendarEventChip` (colour by authority/status), `DayEventsPopover`, `AgendaList`; month navigation synced to URL.
3. Client and engagement pages: tasks tabs/sections reusing `TasksTable`.
4. Sidebar "Tasks" badge with my overdue count.

**Backend tasks**
1. `compliance` module: `ComplianceType`, `Task`, `TaskComment`, enums, repositories, services, controllers, DTOs.
2. `DueDateCalculator` (frequency + due_day + offset; clamps to month length) and `ComplianceGenerationService` (periods of FY from engagement start; skips existing via unique key; default assignee = engagement manager unless given).
3. `EngagementActivatedListener` → generate tasks for the engagement's FY (only periods whose due date ≥ engagement start).
4. Task rules: engagement must belong to the task's client; STAFF can change status only on own tasks; `completed_at` maintenance; compliance tasks cannot be hard-deleted (→ CANCELLED); `overdue` computed in DTO mapping with `Clock`.
5. Publish `TaskAssignedEvent`, `TaskStatusChangedEvent`.
6. `calendar` module: `CalendarService` aggregating tasks by due date (invoices added in P7) — no tables; range limit 62 days.
7. Seed script: activate seeded engagements → generated tasks; set realistic mix of statuses (some completed with ARNs, some overdue, some due this week); a few ad-hoc tasks and comments.

**Database changes:** Alembic revision `compliance` — `compliance_types`, `task_comments`, and new task columns (engagement, compliance type, period, assignee, extra statuses); insert default compliance types (GSTR-1 monthly 11th, GSTR-3B monthly 20th, GSTR-9 annual 31 Dec, TDS 24Q/26Q quarterly 31st, ITR non-audit 31 Jul, ITR audit 31 Oct, Tax Audit 3CD 30 Sep, AOC-4 30 Oct, MGT-7 29 Nov, Advance Tax quarterly 15th), each linked to its service by code.

**API dependencies:** Uses clients/users/engagements options. Creates `/api/tasks/**`, `/api/tasks/compliance/generate`, `/api/compliance-types/**`, `/api/calendar/events`.

**Files/components expected**
- BE: `compliance/**`, `calendar/**`, Alembic revision `compliance`, seed script update.
- FE: `features/tasks/**`, `features/calendar/**`; modified `ClientDetailPage`, `EngagementDetailPage`, `SettingsPage` (Compliance tab), `Sidebar.tsx`.

**Dependencies on previous phases:** P2, P3, P4 (engagements + activation event).

**Testing requirements**
- BE unit: `DueDateCalculator` for every seeded compliance type (incl. February clamping, quarter ends, annual offsets); period generation for an FY.
- BE (pytest): activation generates expected task count; re-running generation creates 0 duplicates; STAFF status change on another's task → 403; mismatched engagement/client → 422; overdue flag with a fixed `Clock`; calendar returns events only within range.
- FE: board column grouping; calendar grid places events on correct dates (incl. month boundaries).

**Completion criteria**
- Activating a GST engagement produces 12 GSTR-1 + 12 GSTR-3B tasks with correct due dates; repeat generation is a no-op.
- Staff log in and see only their tasks under "Mine", progress them, add comments and ARN.
- Calendar shows the same deadlines as the task list (single source — tasks table).

---

## Phase 6 — Document Management & AI Document Intelligence

**Objective:** Secure client document repository with verification workflow, enhanced by AI extraction, summaries and PAN/GSTIN cross-checks — fully functional without an API key.

**Features included**
- Upload (drag-and-drop) linked to client and optionally engagement/task; category; FY.
- Document list with filters; detail page with inline preview (PDF/image), metadata edit, download, delete.
- Verification workflow (Pending → Verified/Rejected with note).
- AI analysis: queued on upload (toggle) or on demand; status polling; extracted fields panel; summary; mismatch alerts; retry.
- AI provider abstraction (Gemini / Mock / auto) and `/api/ai/status`.
- Client profile → Documents tab; task detail → linked documents.

**Frontend tasks**
1. `components/common/FileDropzone`, `AiBadge`; `lib/download.ts` (blob download/preview).
2. `features/documents`: `DocumentsPage`, `DocumentsTable`, `UploadDocumentDialog` (client/engagement/task pickers constrained to the selected client), `DocumentDetailPage` (two-column: `DocumentPreview` + `AiExtractionPanel`), `VerificationActions`, `MismatchAlert`, AI status polling (`refetchInterval` while QUEUED/PROCESSING).
3. `components/common/AiProviderNotice` banner (shared with Phase 8) driven by `/api/ai/status`.
4. Embed `DocumentsTable` in client profile and task detail.

**Backend tasks**
1. `common/storage`: `FileStorageService` + `LocalFileStorageService` (UUID names, path-traversal-safe, directory per client).
2. `document` module: `Document` entity + enums, repository, `DocumentService` (upload validation incl. MIME whitelist + magic-byte check, size limit, SHA-256, duplicate warning, metadata edit, delete file+row, streaming download), `DocumentController`, DTOs.
3. `ai/core`: `AiProvider`, `GeminiClient` (httpx, timeouts, single retry), `GeminiAiProvider`, `MockAiProvider` (deterministic, category-aware realistic output), `AiProperties`, `AiProviderConfig` (auto selection), `AiStatusController` (`/api/ai/status`).
4. `ai/document`: `DocumentIntelligenceService`, `ExtractionResult`, per-category JSON response schemas, `prompts/document-extraction.txt`.
5. `DocumentAnalysisService` (async after commit, status transitions, persistence of AI fields) + `DocumentCrossCheckService` (PAN/GSTIN/name vs client). Respect `AI_DOCUMENT_PROCESSING_ENABLED` and `AI_EXCLUDED_CATEGORIES`. Startup recovery of stuck jobs.
6. Publish `DocumentUploadedEvent`, `DocumentAnalysisCompletedEvent`.
7. Seed script: sample documents (generated placeholder PDFs/images bundled under `src/main/resources/demo-docs/`) with pre-filled mock AI results and mixed verification statuses.

**Database changes:** Alembic revision `documents` — `documents` table + indexes.

**API dependencies:** Uses clients/engagements/tasks options. Creates `/api/documents/**`, `/api/documents/{id}/content`, `/api/documents/{id}/analyze`, `/api/documents/{id}/verification`, `/api/ai/status`.

**Files/components expected**
- BE: `common/storage/**`, `document/**`, `ai/core/**`, `ai/document/**`, `resources/prompts/document-extraction.txt`, `resources/demo-docs/**`, Alembic revision `documents`, `AsyncConfig` tuning, seed script update.
- FE: `features/documents/**`, `components/common/(FileDropzone, AiBadge).tsx`, `components/common/AiProviderNotice.tsx` (reused in P8), `lib/download.ts`; modified `ClientDetailPage`, `TaskDetailPage`.

**Dependencies on previous phases:** P3 (clients), P4 (engagements), P5 (tasks).

**Testing requirements**
- BE unit: storage path safety (`../` attempts), MIME/magic-byte validation, cross-check logic, Mock provider output shape, Gemini response parsing using recorded JSON fixtures (no live calls in CI).
- BE (pytest): upload → QUEUED → COMPLETED (mock provider) → fields persisted; Gemini failure (stubbed) → FAILED with error; oversize → 413; disallowed type → 415; STAFF cannot verify → 403; delete removes file.
- Manual: one live Gemini run per category with a real key (sample/dummy documents only), recording latency and extraction quality.
- FE: dropzone rejects oversize/wrong type; AI panel renders all statuses.

**Completion criteria**
- Upload → preview → AI results → verify works end-to-end in **mock mode** and with a **real Gemini key**.
- A PAN card whose PAN differs from the client's shows a mismatch alert.
- Removing the API key and restarting leaves the module fully usable (mock + banner).

---

## Phase 7 — Invoices & Payment Tracking (+ Firm Profile)

**Objective:** GST-compliant invoicing tied to clients and engagements, with payment recording and receivables visibility.

**Features included**
- Firm profile (Settings → Firm, ADMIN): firm details, state, GSTIN, bank/UPI, invoice prefix, payment terms.
- Invoice editor: client picker, line items (add from client's engagements or free text), SAC, GST rate, live tax preview (CGST+SGST vs IGST), notes; save as draft; issue (assigns sequential FY number); cancel; delete draft.
- Invoice detail with print-ready layout (browser print → PDF) and payments section.
- Record payments (mode, UTR, TDS deducted), partial payments, payment reversal (ADMIN).
- Invoice list with status/overdue filters; client profile → Invoices tab.
- Calendar shows invoice due dates (A/M).

**Frontend tasks**
1. `features/settings/components/FirmProfileForm` + Firm tab.
2. `features/invoices`: `InvoicesListPage`, `InvoiceEditorPage` (`InvoiceForm` + `LineItemsEditor` with RHF `useFieldArray` + `TaxSummary` using `/api/invoices/preview-totals`), `InvoiceDetailPage`, `InvoicePrintView` (print stylesheet, firm letterhead, amount in words), `RecordPaymentDialog`, `PaymentsList`.
3. Client profile Invoices tab (A/M only).
4. Calendar: add INVOICE source chips and filter.

**Backend tasks**
1. `settings` module: `FirmProfile`, repository, `FirmProfileService`, `SettingsController`.
2. `billing` module: entities, repositories, `GstCalculator` (intra vs inter-state by firm vs client state code; per-line rounding to 2 dp, HALF_UP), `InvoiceNumberGenerator` (`invoice_sequences` row lock, gap-free), `InvoiceService` (draft CRUD, issue, cancel), `PaymentService` (validate ≤ balance, recompute `amount_paid` + status), controllers, DTOs, amount-in-words helper.
3. Rules: only DRAFT editable/deletable; cancel only when no payments; line engagement must belong to invoice client; overdue derived.
4. Extend `CalendarService` with invoice due dates via `InvoiceService` read method (A/M only).
5. Publish `InvoiceIssuedEvent`, `PaymentRecordedEvent`.
6. Seed script: firm profile ("Mehta & Iyer Associates"-style fictional firm), ~40 invoices across the last 6 months with mixed statuses and payments (needed for dashboard trends in P9).

**Database changes:** Alembic revision `billing_firm_profile` — `firm_profile` (seed row id=1), `invoice_sequences`, `invoices`, `invoice_line_items`, `payments`.

**API dependencies:** Uses clients options, engagements options. Creates `/api/settings/firm`, `/api/invoices/**`, `/api/invoices/preview-totals`, `/api/invoices/{id}/payments/**`. Extends `/api/calendar/events`.

**Files/components expected**
- BE: `settings/**`, `billing/**`, `services/calendar_service.py` (modified), Alembic revision `billing_firm_profile`, seed script update.
- FE: `features/invoices/**`, `features/settings/components/FirmProfileForm.tsx`, modified `SettingsPage`, `ClientDetailPage`, `features/calendar/*`.

**Dependencies on previous phases:** P3, P4, P5 (calendar). Independent of P6.

**Testing requirements**
- BE unit: `GstCalculator` (intra/inter-state, mixed rates, rounding), amount-in-words, invoice number formatting and FY rollover (31 Mar → 1 Apr).
- BE (pytest): concurrent issue of two invoices yields distinct consecutive numbers; edit issued invoice → 409; payment > balance → 422; partial → PARTIALLY_PAID → PAID; reversal restores status; STAFF → 403 on all billing endpoints.
- FE: line item editor totals preview; print view snapshot.

**Completion criteria**
- Manager creates an invoice from a client's engagements, issues it (`CW/2026-27/00NN`), prints it, records partial and full payments; list and client tab reflect balances.
- Intra-state client shows CGST+SGST; inter-state client shows IGST.

---

## Phase 8 — AI Practice Assistant

**Objective:** A conversational assistant that answers practice questions from live data via read-only tools, with a polished chat UI and a useful mock fallback.

**Features included**
- Chat page with suggested prompts, streaming-style typing indicator (non-streamed response), markdown-lite formatting, reference chips linking to records, copy button, clear conversation.
- Role-filtered tools (PS §11.3); general tax Q&A with disclaimer (Gemini mode only).
- Mock mode intent matcher answering the top questions from real data.

**Frontend tasks**
1. `features/assistant`: `AssistantPage` (centered thread, violet accent header), `ChatThread`, `ChatMessage` (user/assistant styles, `AiBadge`, reference chips), `ChatComposer` (Enter to send, Shift+Enter newline, disabled while pending), `SuggestedPrompts`, `AiProviderNotice` reuse.
2. Conversation state in React state mirrored to `sessionStorage`; only last 10 turns sent.
3. Rendering: plain text with safe minimal formatting (bold, bullets, line breaks) implemented without `dangerouslySetInnerHTML`. Add `react-markdown` **only if** this proves insufficient (decision recorded).

**Backend tasks**
1. `ai/assistant`: `AssistantController`, `AssistantService` (system prompt, tool loop max 4 rounds, reference collection), `AssistantToolRegistry` (declarations + role filtering), tool classes calling owning modules' services as the current user, `MockAssistantResponder`.
2. Extend `GeminiClient`/`GeminiAiProvider` with function-calling request/response handling.
3. Tool output shaping: ≤ 20 rows, minimal fields, dates/amounts pre-formatted (₹, DD MMM YYYY).
4. Input limits: message ≤ 2000 chars; ≤ 10 messages; basic per-user rate limit (simple in-memory counter, e.g. 20 requests/min).
5. `prompts/assistant-system.txt`; `/api/assistant/suggestions` by role.

**Database changes:** None.

**API dependencies:** Read methods of client, engagement, compliance, document, billing services; `DashboardService` summary (tool `get_practice_summary` — implement a minimal read method here, reused by P9). Creates `/api/assistant/chat`, `/api/assistant/suggestions`.

**Files/components expected**
- BE: `ai/assistant/**`, `ai/core/*` (function-calling support), `resources/prompts/assistant-system.txt`, small read-method additions to owning services (e.g. `TaskService.findUpcoming`, `InvoiceService.receivablesSummary`).
- FE: `features/assistant/**`.

**Dependencies on previous phases:** P2–P7 (tools read their data), P6 (`ai/core`, `AiProviderNotice`).

**Testing requirements**
- BE unit: tool registry role filtering (STAFF never receives billing tools); tool argument parsing; mock intent matching for each canned intent.
- BE (pytest): chat in mock mode returns data-backed answer with references; Gemini function-call loop tested against recorded fixtures (functionCall → functionResponse → text); loop cap enforced; Gemini failure → graceful 503 `AI_UNAVAILABLE` or mock fallback per design.
- Manual evaluation set (≈ 15 questions, e.g. "Which GSTR-3B returns are overdue?", "What does Sharma Traders owe us?", "Summarise my week") checked for factual correctness against the UI.

**Completion criteria**
- Assistant correctly answers the evaluation set in Gemini mode; mock mode answers the canned intents correctly.
- STAFF asking about invoices receives a polite "not available for your role" response.
- No business data is written by the assistant (verified by code review: tools call read-only methods only).

---

## Phase 9 — Dashboard Analytics, Notifications, Reports & Settings Completion

**Objective:** Turn the accumulated data into insight and timely alerts.

**Features included**
- Role-aware dashboard: KPI tiles, revenue trend (invoiced vs collected), task status donut, compliance progress by type, staff workload, upcoming deadlines, my tasks (STAFF view).
- Client profile KPI strip (`/api/dashboard/clients/{id}/overview`).
- Notifications: event-driven + daily reminders; bell with unread badge and dropdown; notifications page; mark read / all read; click-through to entity.
- Reports page: Revenue, Receivables Aging, Compliance Status, Staff Productivity — table + chart + CSV export, filters.
- Settings completion: review all tabs (Profile, Firm, Users, Compliance) for consistency.

**Frontend tasks**
1. `features/dashboard`: `DashboardPage`, `KpiGrid`, `RevenueTrendChart`, `TaskStatusChart`, `ComplianceProgressChart`, `WorkloadChart`, `UpcomingDeadlines`, `MyTasksWidget`; role-based layout.
2. Client profile KPI strip using `KpiCard`.
3. `features/notifications`: `useUnreadCount` (60 s polling), `NotificationBell` dropdown (latest 8), `NotificationsPage` (filters: all/unread), entity link routing map.
4. `features/reports`: `ReportsPage` with report cards/tabs, filters, `DataTable` + `ChartCard`, CSV download via `lib/download.ts`.

**Backend tasks**
1. `dashboard` module: `DashboardService` (aggregations via owning modules' read/count methods; add efficient count/group-by repository queries **inside** the owning modules), `ClientOverviewService`, controller.
2. `notification` module: entity, repository, `NotificationService`, `NotificationEventListener` for events published since P4 (handlers run after commit), `ReminderScheduler` (daily 08:00 IST: tasks due in ≤ 3 days, overdue tasks, overdue invoices; `dedupe_key` prevents repeats), controller.
3. `report` module: `ReportService` (date-range queries via owning services), CSV output via `CsvWriter` (UTF-8 BOM for Excel), controller.
4. Seed script: generate a realistic notification history.

**Database changes:** Alembic revision `notifications` — `notifications` table + indexes.

**API dependencies:** Read/count methods of all modules. Creates `/api/dashboard/**`, `/api/notifications/**`, `/api/reports/**`.

**Files/components expected**
- BE: `dashboard/**`, `notification/**`, `report/**`, Alembic revision `notifications`, aggregate query methods in `client`, `compliance`, `document`, `billing` repositories/services.
- FE: `features/dashboard/**`, `features/notifications/**`, `features/reports/**`, modified `Topbar`/`NotificationBell`, `ClientDetailPage`.

**Dependencies on previous phases:** P2–P8 (all data sources and events).

**Testing requirements**
- BE (pytest): dashboard numbers match direct DB counts on seeded data; STAFF summary hides financial fields; each event produces the right notification for the right recipient; scheduler run twice on the same day creates no duplicates (fixed `Clock`); report totals reconcile (revenue report total = sum of issued invoice totals in range); CSV content-type and header row.
- FE: charts render empty states; bell count updates after mark-all-read.
- Performance sanity: dashboard endpoints < 300 ms on seeded data.

**Completion criteria**
- Dashboard tells a coherent story with seeded data for each role.
- Assigning a task notifies the assignee within one polling interval; reminders appear after a scheduler run.
- All four reports export CSV that opens correctly in Excel.

---

## Phase 10 — Integration Testing, UI Polish & Deployment Preparation

**Objective:** Production-quality MVP: verified end-to-end flows, consistent polished UI, documented and containerised deployment.

**Features included:** No new features. Hardening, consistency and packaging only.

**Frontend tasks**
1. UI audit against PS §16 on every page: spacing, typography, table density, empty/loading/error states, badge consistency, dialog patterns, focus states, keyboard navigation, responsive behaviour at 1440/1024/768/390 px.
2. Accessibility pass (axe browser extension; labels, contrast, focus order).
3. Performance: route-level code splitting (`React.lazy`) for heavy pages (reports, calendar, invoices, assistant), bundle size check.
4. Playwright smoke suite (optional dependency): login → create client → create & activate engagement → task generated → upload doc + AI (mock) → verify → create & issue invoice → record payment → dashboard reflects it.
5. Production `nginx.conf` (SPA fallback, `/api` reverse proxy, security headers incl. CSP).

**Backend tasks**
1. Security review: role rules on every endpoint (test matrix), upload hardening, no secrets in logs, error messages free of internals, `/docs` and `/openapi.json` disabled or protected in production.
2. Query review: N+1 checks (`selectinload`/`joinedload` on list endpoints), indexes verified with `EXPLAIN` on main lists.
3. Logging: request id MDC, structured log format in prod.
4. `application-prod.yml` finalised; demo seeding disabled in prod.
5. Dockerfiles: backend (`python:3.12-slim` + `uvicorn`), frontend (Node build → Nginx). `docker-compose.yml` full stack (mysql, backend, frontend) with volumes for DB and uploads.

**Database changes:** None (only index additions if review finds gaps → an Alembic index revision).

**API dependencies:** All. Postman collection finalised with folders per module, environment file (no secrets), and test scripts for key flows.

**Files/components expected:** `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`, root `docker-compose.yml` (extended), `README.md` (full setup, env vars, demo accounts, AI modes, troubleshooting), `docs/postman/*`, `frontend/e2e/*` (if Playwright adopted), fixes across modules.

**Dependencies on previous phases:** P1–P9 complete.

**Testing requirements**
- Full backend suite green; role-access matrix test (every endpoint × every role).
- E2E smoke flow passes against docker-compose stack.
- Manual exploratory test script per role (ADMIN/MANAGER/STAFF), with AI in mock and Gemini modes.
- Fresh-machine setup test following only the README.

**Completion criteria**
- `docker compose up` brings up a working, seeded demo from scratch.
- No console errors, no failing tests, no unhandled 500s in the exploratory run.
- UI reviewed and signed off as consistent across all modules.

---

## 11. Consistency Check (documents cross-review)

Checked across both documents; resolved items:

| Check | Result |
|---|---|
| Every table has exactly one owning module | ✅ 14 tables, owners in PS §6. Aggregators (dashboard, calendar, reports, assistant, ai/document) own none. |
| Calendar does not duplicate tasks/deadlines | ✅ `CalendarService` reads tasks (P5) and invoices (P7); no calendar table. |
| AI Document Intelligence has no repository | ✅ Stateless service; results persisted by `DocumentAnalysisService` in the document module. |
| Assistant stores no business data | ✅ No tables; chat history client-side; read-only tools. |
| Notifications don't duplicate records | ✅ Store only message + `entity_type/entity_id` reference. |
| User profile vs Settings overlap | ✅ Profile/password owned by Auth (`/api/auth/me`), rendered inside Settings page. Firm profile owned by Settings. |
| Client overview aggregation vs module direction | ✅ Moved to Dashboard (`/api/dashboard/clients/{id}/overview`) to avoid Client → higher-module dependency. |
| Compliance types vs services | ✅ Owned by Tasks & Compliance; reference `services.id`. Services module unaware of them. |
| Task creation from engagements | ✅ Engagement publishes event; Compliance module creates tasks. |
| Firm profile needed before invoices | ✅ Built in P7 (documented deviation). |
| Migration numbering vs phases | ✅ V1 (P2) … V6 (P7), V7 (P9); P1/P8 none; optional V8 in P10. |
| Overdue state | ✅ Derived everywhere; never stored. |

### Stack feasibility

All features map to standard capabilities of the chosen stack: JWT via PyJWT and FastAPI dependencies; async AI via FastAPI `BackgroundTasks`; scheduled reminders via a scheduled script; GST math with `BigDecimal`; Gemini via REST (`generateContent` with structured output and function calling); calendar, board and print views without heavy libraries. No component requires microservices, queues or WebSockets.

---

## 12. Technical Risks, Missing Dependencies & Simplifications

### 12.1 Risks

| # | Risk | Impact | Mitigation |
|---|---|---|---|
| R1 | **Windows Smart App Control** blocks some executables (`alembic.exe`, `uvicorn.exe`, Rolldown, PyMuPDF) | Commands fail with “Permission denied” / “Application Control policy” | Run tools as `python -m …`; pin Vite 7; test new native dependencies before adopting them (resolved for current stack). |
| R2 | **Sensitive client data sent to Gemini** (PAN, bank statements; DPDP Act 2023) | Legal/privacy exposure | Kill-switch flag, Aadhaar excluded by default, AI badge + consent note in UI, use paid-tier API terms for real data (free tier may use data for product improvement), demo with dummy documents only. |
| R3 | Gemini model names / API surface change; rate limits & latency (5–30 s per document) | AI features break or feel slow | Model id and base URL configurable; async processing with polling; one retry on 429/5xx; mock fallback; recorded-fixture tests so CI never calls Gemini. |
| R4 | LLM extraction errors / hallucinated assistant answers | Wrong data relied upon | AI never verifies documents; cross-check flags; assistant instructed to answer only from tool data; evaluation set in P8; visible disclaimers. |
| R5 | Statutory due-date rules have exceptions and government extensions | Incorrect deadlines | Simple rule model + editable due dates; compliance types editable by admin; documented limitation. |
| R6 | Gap-free invoice numbering under concurrency | Duplicate/missing numbers (GST non-compliance) | Number assigned at *issue* under a row lock on `invoice_sequences`; drafts have no number; concurrency test in P7. |
| R7 | JWT in `localStorage` (XSS) and no server-side revocation | Token theft window | No raw HTML rendering, CSP in prod, 8 h expiry; refresh-token/httpOnly cookie noted as post-MVP. |
| R8 | Single-tenant design | Costly multi-firm retrofit later | Accepted for MVP; if multi-tenancy is likely, decide before Phase 2 (add `firm_id` to root tables from the start). |
| R9 | Local file storage | Lost on container rebuild; not horizontally scalable | Docker volume in P10; `FileStorageService` interface for S3/GCS later. |
| R10 | In-memory async AI queue | Jobs lost on restart | Startup recovery marks stuck docs FAILED with retry; acceptable at MVP scale. |
| R11 | Version churn (Tailwind v4 + shadcn, FastAPI/SQLAlchemy minor versions) | Setup friction, outdated snippets | Pin exact versions in Phase 1 after verifying compatibility; record them in README. |
| R12 | Tests need the local MySQL `cawise_test` database | Backend tests fail if MySQL is stopped | `scripts/setup_mysql.sql` creates it; README documents the setup; tests refuse to run if `TEST_DB_NAME` equals `DB_NAME`. |
| R13 | Windows Smart App Control blocks new native Node binaries (already hit with Rolldown) | Dev server/build fail to start | Pinned to Vite 7; README troubleshooting; test new native dependencies on the dev machine before adopting them. |

### 12.2 Missing dependencies / prerequisites

- **Python 3.11+** with a virtual environment (`backend/.venv`) — ✅ in place.
- MySQL database `cawise` + user (or use docker-compose MySQL service).
- **Gemini API key** from Google AI Studio (optional — mock mode otherwise).
- Docker Desktop only for Phase 10 containerised deployment (not needed for development or tests).
- Decision on Playwright adoption (Phase 10, optional).

### 12.3 Features deliberately simplified

| Feature | MVP simplification |
|---|---|
| Notifications | In-app only, polling (no email/SMS/WebSocket). |
| Invoices PDF | Browser print-to-PDF from a print stylesheet (no PDF library). |
| Recurring billing | Manual invoice creation with "add from engagements" helper. |
| Compliance rules | Frequency + due day + month offset; exceptions handled by editing due dates. |
| Task board | Status change via menu; drag-and-drop only if achievable without new dependency. |
| Assistant | Non-streaming responses; history in session storage; read-only tools. |
| Password recovery | Admin-initiated reset only. |
| Token handling | Single access token, no refresh token. |
| Engagement access | STAFF have no engagement screens (see engagement names on tasks/documents). |
| Activity timeline / audit log | Not built. |

---

## 13. Approval Checklist (for reviewer)

Please confirm or adjust before implementation begins:

1. **Single-tenant** MVP (one firm per deployment) — or multi-tenant from day one?
2. Three roles **ADMIN / MANAGER / STAFF** and the permission matrix in PS §10.3.
3. Additional dependencies in PS §2.2 (notably **TanStack Query**, **TanStack Table**, **Alembic**, **PyJWT/bcrypt** for Phase 2).
4. JWT in `localStorage` without refresh tokens for the MVP.
5. Local disk file storage.
6. Phase adjustments in §0.4 (firm profile in P7, events early/listeners in P9, client KPI strip in P9).
7. Default AI privacy posture (Aadhaar excluded; kill-switch flag).
