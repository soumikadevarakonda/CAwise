"""Chapters 4–6 of the CAWise capstone report."""
FIG = "figures/"


def chapter4(r):
    r.chapter(4, "System Architecture, Data Design and Engineering Decisions")
    r.h2("4.1 Conceptual architecture from Review 1")
    r.p(
        "Review 1 presented CAWise as three solutions over one connected practice: practice management, document "
        "intelligence and an AI practice assistant, supported by an application layer and a data layer "
        "(Figure 1). This conceptual view was refined into the concrete architecture below; some conceptual "
        "elements, such as OCR-based missing-document detection and drafting client communications, are retained "
        "as future work."
    )
    r.figure(FIG + "review1-architecture.png", "CAWise conceptual architecture presented at Review 1.", width_cm=13.0)
    r.h2("4.2 Architecture alternatives")
    r.table(
        ["Alternative", "Advantages", "Disadvantages", "Decision"],
        [
            ["Microservices per module", "Independent scaling and deployment", "Operational overhead, distributed transactions and data duplication — disproportionate for one firm", "Rejected"],
            ["Low-code / spreadsheet automation", "Fast to start", "Weak data integrity, access control and AI integration", "Rejected"],
            ["Modular monolith (FastAPI) + SPA (React)", "One deployable, transactional consistency, clear module boundaries, simple operations", "Requires discipline to keep modules decoupled", "Selected"],
        ],
        "Architecture alternatives considered.",
        widths=[3.6, 3.8, 5.6, 2.6],
    )
    r.h2("4.3 Selected architecture")
    r.p(
        "CAWise uses a React single-page application and a single FastAPI back end organised by feature "
        "(Figure 2). Each module owns its model, schema, repository, service and router; other modules may call "
        "its service but never its repository. Dashboard, calendar, reports and the AI assistant are read-only "
        "aggregators that own no tables. Side effects across modules — for example, generating compliance tasks "
        "when an engagement becomes active, or creating notifications — will use a small in-process event "
        "dispatcher. The back end was originally designed for Spring Boot and changed to FastAPI before "
        "implementation, without altering this architecture (Section 5.9)."
    )
    r.figure(FIG + "diag-arch.png", "System architecture showing implemented (Phases 1A–1B) and designed components.")
    r.h2("4.4 Module ownership and boundaries")
    r.table(
        ["Module", "Owns", "Must not"],
        [
            ["Authentication & users", "users; login; own profile and password", "—"],
            ["Clients", "clients; client status; relationship manager", "Own engagements, tasks, documents or invoices"],
            ["Services & engagements", "services, engagements", "Create tasks directly (publishes an event instead)"],
            ["Tasks & compliance", "compliance_types, tasks, task_comments; compliance generation", "Store calendar events or “overdue” flags"],
            ["Calendar", "Nothing — projection of task and invoice due dates", "Duplicate deadlines"],
            ["Documents", "documents; storage metadata; verification; persisting AI results", "—"],
            ["AI document intelligence", "Nothing — stateless extraction service", "Keep its own repository"],
            ["Invoices & payments", "invoices, line items, payments, invoice sequences", "Change engagement status"],
            ["AI assistant", "Nothing — chat orchestration over read-only tools", "Write business data"],
            ["Notifications", "notifications (message + entity reference)", "Copy business records"],
            ["Dashboard, reports", "Nothing — aggregations", "Store metric snapshots"],
            ["Settings", "firm_profile", "—"],
        ],
        "Module ownership rules.",
        widths=[3.8, 6.4, 5.4],
    )
    r.p(
        "The Phase 1A front end follows the same rule: each module’s table and detail drawer is built once in its "
        "feature folder and reused by the client profile tabs, and the calendar is computed from the task and "
        "invoice data rather than stored separately."
    )
    r.h2("4.5 Data design")
    r.p(
        "The designed MySQL schema has 14 tables (Figure 3). Primary keys are BIGINT identities; money uses "
        "DECIMAL(14,2); enumerations are stored as strings; AI output is stored as JSON on the document row. "
        "Important constraints include a unique PAN per client, a unique (client, service, financial year) per "
        "engagement, and a unique (engagement, compliance type, period) per task so that compliance generation is "
        "idempotent. Invoice numbers follow the pattern prefix/FY/sequence (for example MIA/2026-27/0130) and are "
        "assigned only when an invoice is issued, under a row lock, to keep numbering gap-free."
    )
    r.figure(FIG + "diag-er.png", "Designed data model: tables, keys and relationships (to be implemented in Phases 2–9).")
    r.h2("4.6 Compliance due-date model")
    r.p(
        "Each compliance type stores a frequency, a due day and a month offset from the end of the period. For "
        "example, GSTR-3B for monthly filers is due on the 20th of the following month (offset 1), and the "
        "non-audit income-tax return is due on 31 July (offset 4 from the March year end). Exceptions such as "
        "government extensions are handled by editing the generated task’s due date. Table 13 lists the ten "
        "compliance types configured in the prototype (TDS 24Q and 26Q share one row)."
    )
    r.table(
        ["Compliance type", "Authority", "Frequency", "Due rule"],
        [
            ["GSTR-1 (monthly)", "GST", "Monthly", "11th of next month"],
            ["GSTR-3B (monthly)", "GST", "Monthly", "20th of next month"],
            ["GSTR-9 annual return", "GST", "Annual", "31 December after FY end"],
            ["TDS return 24Q / 26Q", "TDS", "Quarterly", "31st of month after quarter"],
            ["Advance tax instalment", "Income tax", "Quarterly", "15 Jun / Sep / Dec / Mar"],
            ["ITR (non-audit)", "Income tax", "Annual", "31 July"],
            ["Tax audit report (3CD)", "Income tax", "Annual", "30 September"],
            ["AOC-4", "ROC", "Annual", "30 days from AGM"],
            ["MGT-7", "ROC", "Annual", "60 days from AGM"],
        ],
        "Compliance types configured in the prototype (simplified rules).",
        widths=[4.6, 2.8, 2.6, 5.6],
    )
    r.h2("4.7 AI integration architecture")
    r.p(
        "AI is accessed only from the back end through an `AiProvider` interface with two implementations: a "
        "Gemini provider (REST calls with a JSON response schema for extraction and function calling for the "
        "assistant) and a deterministic mock provider used when no API key is configured. Document intelligence "
        "is stateless: it receives file bytes and a category hint and returns detected type, summary, fields with "
        "confidence and warnings; the document module persists the result and runs PAN/GSTIN cross-checks "
        "(Figure 4). The assistant receives a role-filtered set of read-only tools, executes them through owning "
        "services as the current user, and is limited to four tool rounds (Figure 5)."
    )
    r.figure(FIG + "diag-docflow.png", "AI document intelligence workflow with mandatory human verification.")
    r.figure(FIG + "diag-assist.png", "AI practice assistant workflow using read-only tools.")
    r.h2("4.8 Authentication, authorisation and security boundaries")
    r.p(
        "Login issues an HS256-signed JWT carrying the user identifier and role [15]. Authorisation is enforced in "
        "three layers: URL rules, method-level role checks and ownership rules in services (for example, staff "
        "may change only their own tasks), implemented as FastAPI dependencies. Errors already use one JSON error envelope (Section 5.9). Trust boundaries: the "
        "browser is untrusted (all rules are re-checked on the server); the AI service receives only documents "
        "the firm allows and never receives credentials; uploaded files are stored under random names to prevent "
        "path manipulation. Authentication and authorisation are designed and will be implemented in Phase 2."
    )
    r.h2("4.9 Technology selection and trade-offs")
    r.table(
        ["Area", "Choice", "Rationale / trade-off"],
        [
            ["UI framework", "React 19 + TypeScript (strict)", "Component model and type safety; large ecosystem"],
            ["Build tool", "Vite 7.3", "Fast dev server and builds; Vite 8 was blocked by Windows Smart App Control (Section 5.10)"],
            ["Styling", "Tailwind CSS v4 + shadcn/ui (Radix)", "Design tokens in CSS variables; accessible primitives copied into the codebase"],
            ["Charts", "Recharts", "Declarative charts; shared tooltip and palette"],
            ["Routing", "React Router with lazy routes", "Nested layout route for the shell; per-page code splitting"],
            ["Back end", "FastAPI (Python) modular back end; SQLAlchemy 2; Pydantic v2", "Simple to build and run, automatic OpenAPI documentation and request validation; no JDK needed; module discipline required"],
            ["Database", "MySQL 8.0 + Alembic", "Relational integrity; reviewable, versioned migrations"],
            ["AI", "Gemini via provider interface", "Multimodal extraction and function calling; mock fallback avoids hard dependency"],
            ["Testing", "Vitest + Testing Library; Playwright-driven Edge checks; pytest + TestClient", "Fast unit/route tests, real-browser verification, and API tests against a real MySQL test database"],
        ],
        "Technology choices and trade-offs.",
        widths=[2.8, 4.6, 8.2],
    )


def chapter5(r):
    r.chapter(5, "System Implementation, Integration and Deployment")
    r.h2("5.1 Implementation overview")
    r.p(
        "Implementation so far covers **Phase 1A**, the reviewer-ready front-end foundation, and **Phase 1B**, "
        "the first back-end increment (Section 5.9). The front-end code base contains 95 TypeScript source files (7,181 lines excluding the 25 generated shadcn/ui primitives), "
        "organised into application wiring, shared layout and common components, eleven feature folders that "
        "mirror the back-end modules, a demonstration-data layer, utilities and tests. Table 15 summarises the "
        "status of every module."
    )
    r.table(
        ["Module", "Implemented in Phase 1A", "Pending"],
        [
            ["Shell & navigation", "Collapsible navy sidebar, grouped navigation, global search (Ctrl K), notification bell, user menu, mobile drawer, breadcrumbs, error and 404 pages", "Role-based menu filtering (Phase 2)"],
            ["Dashboard", "4 KPIs, revenue chart, task-completion chart, compliance deadlines, AI daily insights, activity, workload, receivables", "Client/task counts API done (1B); connect UI, live aggregates (Phase 9)"],
            ["Clients", "List with search/filters, masked identifiers, new-client form with PAN/GSTIN validation, 5-tab profile", "CRUD API done (1B); connect UI (Phase 3)"],
            ["Services & engagements", "Catalogue cards with linked compliances; engagements table with progress", "CRUD, activation events (Phase 4)"],
            ["Tasks & calendar", "List and board views, filters, detail drawer, month calendar with agenda and filters", "Task CRUD/status API done (1B); generation, connect UI (Phase 5)"],
            ["Documents & AI intelligence", "Document list, upload dialog with drag-and-drop validation, detail drawer, extraction-result screen with flags", "Storage and Gemini (Phase 6)"],
            ["Invoices", "Invoice list with filters, GST invoice preview (CGST+SGST / IGST)", "Issue, numbering, payments (Phase 7)"],
            ["AI assistant", "Chat interface, suggested prompts, reference links, rule-based demo responder", "Gemini with tools (Phase 8)"],
            ["Reports, notifications, settings", "4 reports with CSV export; notification inbox; profile, firm, team and compliance settings", "Back-end data and saving (Phases 2, 7, 9)"],
        ],
        "Module implementation status (front end, with back-end progress).",
        widths=[3.3, 8.2, 4.1],
    )
    r.h2("5.2 Front-end structure")
    r.code(
        "frontend/src/\n"
        "├── app/                router (lazy routes), providers, 404 and root error pages\n"
        "├── components/ui/      shadcn/ui primitives (Radix-based)\n"
        "├── components/layout/  AppShell, Sidebar, Topbar, MobileNav, PageHeader, GlobalSearch, ...\n"
        "├── components/common/  DataTable, KpiCard, ChartCard, StatusBadge, EmptyState, FileDropzone, ...\n"
        "├── features/           dashboard, clients, engagements, tasks, calendar, documents,\n"
        "│                       invoices, assistant, reports, notifications, settings\n"
        "├── demo/               static demo data + selectors (removed module-by-module as APIs land)\n"
        "├── lib/                format (INR, dates, masking), validators, constants, download\n"
        "└── types/              shared enums mirroring the planned back-end enums"
    )
    r.p(
        "All pages render inside one `AppShell` route with a Suspense boundary and an error boundary, so a "
        "failing page never blanks the navigation. Shared components are used everywhere: for example, one "
        "`StatusBadge` maps every status in the system (TODO, OVERDUE, PAID, VERIFIED, …) to one of six tones."
    )
    r.h2("5.3 Design system")
    r.p(
        "Design tokens are defined once as CSS variables: a deep-navy sidebar (#0B1437), a soft-grey workspace "
        "(#F6F7FB), indigo as the primary accent (#4F46E5), violet reserved exclusively for AI features (#7C3AED) "
        "and semantic success, warning, danger and information colours. Typography uses the self-hosted Inter "
        "variable font with tabular numerals for amounts. The categorical chart palette (indigo, sky, amber, "
        "emerald) was checked with a colour-vision-deficiency validator: all lightness, chroma, CVD-separation and "
        "normal-vision checks passed, and the remaining low-contrast warning is mitigated by legends, tooltips and "
        "tables. Figures 6 and 7 show the resulting dashboard."
    )
    r.figure(FIG + "dashboard-top.png", "Dashboard: greeting, KPIs, monthly revenue chart and AI daily insights.")
    r.figure(FIG + "dashboard-lower.png", "Dashboard: task completion, upcoming compliance deadlines, activity, workload and receivables.")
    r.h2("5.4 Demonstration data layer")
    r.p(
        "Because the front end is not yet connected to the API, it reads typed, fictional data from `src/demo/`: a fictional "
        "firm (“Mehta Iyer & Associates”, Pune), 7 team members, 24 clients across nine constitutions and eight "
        "states with format-valid PAN and GSTIN values, 8 services, 10 compliance types, 59 engagements, 32 tasks, "
        "12 documents, 21 invoices and 8 notifications. A `selectors.ts` module derives every aggregate — overdue "
        "tasks, upcoming deadline groups, receivables and aging — so the dashboard, calendar, reports and "
        "assistant always agree. Every page shows a “Demo data” badge, and actions that would require the back "
        "end show a “preview only — nothing was saved” message naming the phase that will enable them."
    )
    r.h2("5.5 Client management")
    r.p(
        "The client list (Figure 8) supports search by name, code, PAN, GSTIN or city, status tabs with counts, "
        "entity-type and relationship-manager filters, sortable columns and pagination. Search text and status "
        "are stored in the URL so filtered views survive refresh. PAN and GSTIN are masked (for example "
        "AAB•••••4K). The new-client form validates PAN and GSTIN formats and checks that the GSTIN embeds the "
        "PAN. The client profile (Figure 9) shows identifiers with a reveal toggle, KPIs and five tabs that reuse "
        "the engagement, task, document and invoice tables owned by their modules."
    )
    r.code(
        "export const PAN_REGEX   = /^[A-Z]{5}[0-9]{4}[A-Z]$/\n"
        "export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/\n"
        "// client form: GSTIN must contain the client's PAN (characters 3–12)\n"
        "if (gstin && pan && gstin.slice(2, 12) !== pan) next.gstin = \"GSTIN must contain the client's PAN\""
    )
    r.figure(FIG + "clients.png", "Client list with search, status tabs, filters and masked PAN/GSTIN.")
    r.figure(FIG + "client-profile.png", "Client profile with identifiers, KPIs and module tabs.")
    r.h2("5.6 Tasks, compliance and calendar")
    r.p(
        "Tasks are shown as a sortable table or as a five-column board (To do, In progress, Waiting on client, "
        "Under review, Completed) with filters for compliance authority, assignee and overdue only (Figure 10). "
        "“Overdue” is computed from the due date and status at render time, never stored. The calendar "
        "(Figure 11) projects task and unpaid-invoice due dates onto a month grid with an agenda panel and "
        "category filters; it holds no records of its own, mirroring the designed ownership rule."
    )
    r.code(
        "export function isOverdue(task, now = new Date()) {\n"
        "  if (task.status === \"COMPLETED\" || task.status === \"CANCELLED\") return false\n"
        "  return differenceInCalendarDays(parseISO(task.dueDate), now) < 0\n"
        "}"
    )
    r.figure(FIG + "tasks-board.png", "Task board grouped by status with priority, due date and assignee.")
    r.figure(FIG + "calendar.png", "Compliance calendar projected from task and invoice due dates.")
    r.h2("5.7 Documents and AI document intelligence")
    r.p(
        "The documents page lists files with category, uploader, AI-analysis status and verification status, and "
        "an upload dialog validates file type (PDF, PNG, JPG, WEBP) and size (10 MB) before accepting a file. The "
        "AI document intelligence page (Figure 12) presents the designed pipeline and, for each analysed document, "
        "a stylised preview, the AI summary, extracted fields with confidence bars and cross-check flags — for "
        "example, a director’s PAN card whose PAN does not match the company’s PAN. **These results are "
        "fictional sample outputs**; no document is sent to an AI service in Phase 1A."
    )
    r.figure(FIG + "doc-intel.png", "AI document intelligence screen with extracted fields and a PAN-mismatch flag (sample output).")
    r.h2("5.8 AI practice assistant, invoices and reports")
    r.p(
        "The assistant page (Figure 13) provides suggested prompts, a chat thread, links to referenced records and "
        "a disclaimer. In Phase 1A, answers are produced by a **rule-based demonstration responder** that matches "
        "keywords (overdue, due this week, outstanding, documents, workload, client names) and computes answers "
        "from the demo data; it is labelled “Demo mode” and is not a language model. The invoice preview "
        "(Figure 14) shows a GST tax invoice with CGST and SGST for an intra-state client or IGST for an "
        "inter-state client, computed at 18% from line items with SAC codes. Reports cover revenue by service, "
        "receivables aging, compliance status and staff productivity; each exports a real CSV file (UTF-8 with "
        "byte-order mark for Excel) of the data on screen (Figure 15)."
    )
    r.figure(FIG + "assistant.png", "AI practice assistant interface with demo-mode answers and record links.")
    r.figure(FIG + "invoice-sheet.png", "GST invoice preview for an intra-state client (CGST + SGST).")
    r.figure(FIG + "reports.png", "Receivables aging report with CSV export.")
    r.h2("5.9 Back-end implementation (Phase 1B)")
    r.p(
        "The architecture was first designed for a Java Spring Boot back end. Before implementation it was "
        "changed to **Python FastAPI**, because FastAPI is simpler to build, run and explain within the "
        "capstone, needs no JDK, and keeps every architectural decision unchanged: one modular back end, MySQL, "
        "REST/JSON, versioned migrations and generated OpenAPI documentation. Phase 1B implements the first "
        "increment of that back end: health, clients, tasks and the dashboard summary."
    )
    r.code(
        "backend/\n"
        "├── app/\n"
        "│   ├── main.py          create_app(): CORS, error handlers, routers; Swagger UI at /docs\n"
        "│   ├── core/            settings from .env, database session, error envelope, today_local()\n"
        "│   ├── models/          SQLAlchemy tables: Client, Task (+ enums)\n"
        "│   ├── schemas/         Pydantic requests/responses: PAN, GSTIN, mobile validation; Page[T]\n"
        "│   ├── repositories/    SQL only, used only by the owning module's service\n"
        "│   ├── services/        business rules: duplicate PAN/GSTIN, client check, overdue\n"
        "│   └── routers/         HTTP only: health, clients, tasks, dashboard\n"
        "├── alembic/             migration 0001_create_clients_and_tasks\n"
        "├── scripts/             seed_demo_data.py (10 fictional clients, 11 tasks; idempotent)\n"
        "└── tests/               pytest + TestClient against the cawise_test MySQL database"
    )
    r.p(
        "**Layering.** Every request passes router → service → repository → database. Routers contain no SQL or "
        "business rules; repositories contain no rules; and a module’s repository is used only by its own "
        "service. The dashboard service therefore obtains its counts through `ClientService` and "
        "`TaskService`, the same ownership rule the front end follows (Section 4.4)."
    )
    r.p(
        "**Data model.** Alembic revision 0001 creates two tables. `clients` holds name, type (individual, company, "
        "partnership, LLP), e-mail, mobile, PAN (unique), optional GSTIN (unique), address and status. `tasks` holds "
        "title, description, an optional `client_id`, due date, priority and status; its foreign key uses "
        "`ON DELETE SET NULL`, so deleting a client keeps its tasks but unlinks them. Both tables carry "
        "`created_at`/`updated_at` stored in UTC and returned in Indian Standard Time (+05:30). These tables are a "
        "deliberately simpler first version of the designed `clients` and `tasks` (Appendix A); later phases "
        "extend them with further migrations."
    )
    r.p(
        "**Validation and errors.** Pydantic schemas reject malformed PAN, GSTIN and mobile numbers and require "
        "the GSTIN to contain the client’s PAN, mirroring the front-end validators. Every error, whether a "
        "validation failure, a missing record or a duplicate PAN, uses one JSON envelope, for example "
        "`{\"error\": {\"code\": \"NOT_FOUND\", \"message\": \"Client 7 was not found\", \"details\": []}}`, "
        "with status codes 404, 409, 422 or 503. List endpoints return `{items, total, page, size}`."
    )
    r.p(
        "**Derived overdue state.** As in the front end, “overdue” is never stored: a task is overdue when its due "
        "date is before today in the Asia/Kolkata timezone and it is not completed. The service applies this rule "
        "to each task, and the repository uses the same condition for filtering and counting."
    )
    r.table(
        ["Method", "Endpoint", "Purpose", "Responses"],
        [
            ["GET", "/api/health", "Application and database status", "200; 503 if MySQL is unreachable"],
            ["GET", "/api/clients", "List with search, status and type filters, pagination", "200"],
            ["GET", "/api/clients/{id}", "Get one client", "200; 404"],
            ["POST", "/api/clients", "Create a client", "201; 409 duplicate PAN/GSTIN; 422"],
            ["PUT", "/api/clients/{id}", "Replace a client", "200; 404; 409; 422"],
            ["DELETE", "/api/clients/{id}", "Delete; the client’s tasks are kept and unlinked", "204; 404"],
            ["GET", "/api/tasks", "List with status, priority, client and overdue filters", "200"],
            ["GET", "/api/tasks/{id}", "Get one task (includes is_overdue)", "200; 404"],
            ["POST", "/api/tasks", "Create a task, optionally linked to a client", "201; 422 (incl. unknown client)"],
            ["PUT", "/api/tasks/{id}", "Replace a task", "200; 404; 422"],
            ["PATCH", "/api/tasks/{id}/status", "Change only the status", "200; 404; 422"],
            ["DELETE", "/api/tasks/{id}", "Delete a task", "204; 404"],
            ["GET", "/api/dashboard/summary", "Client and task counts, incl. overdue, from the database", "200"],
        ],
        "Implemented REST endpoints (Phase 1B; documented at /docs).",
        widths=[1.6, 4.4, 6.0, 3.6],
        size=9,
    )
    r.p(
        "**Configuration and security in Phase 1B.** Database credentials are read from `backend/.env`, which is "
        "excluded from version control; the application connects as a dedicated MySQL user rather than root; "
        "SQLAlchemy issues parameterised queries; and CORS admits only the front-end development origin. The "
        "endpoints are **not yet authenticated** and are intended for local development and review only; JWT "
        "authentication is the next phase. The front end has not yet been switched from demonstration data to "
        "these endpoints."
    )
    r.h2("5.10 Build, toolchain and deployment")
    r.p(
        "The front end is built with `npm run build` (TypeScript project check followed by a Vite production "
        "build). Vendor code is split into long-lived chunks for React, UI primitives, charts and icons, and every "
        "page is lazy-loaded. Two toolchain issues shaped the implementation: (1) Windows Smart App Control on the "
        "development machine blocked the native binary of Rolldown, the bundler used by Vite 8, so the project "
        "was pinned to Vite 7.3 (Rollup and esbuild), whose binaries load normally; (2) the current shadcn/ui "
        "command-dialog component did not include the root element required by its list items, which crashed the "
        "shell when global search was opened — this was found in browser testing and fixed. Deployment is "
        "currently local (`npm run dev` or `npm run preview`); containerised deployment of the full stack is "
        "planned for Phase 10. Responsive layouts are shown in Figure 16. The back end runs locally with "
        "`python -m alembic upgrade head`, `python -m scripts.seed_demo_data` and `python -m uvicorn "
        "app.main:app --reload`; the same Smart App Control policy blocks the generated `alembic.exe` and "
        "`uvicorn.exe` launchers, so all back-end tools are run as Python modules (Appendix C)."
    )
    r.figure_pair(FIG + "mobile-dashboard.png", FIG + "mobile-nav.png", "Mobile layout (390 px): dashboard and navigation drawer.")


def chapter6(r):
    r.chapter(6, "Verification, Validation, Security and Operational Reliability")
    r.h2("6.1 Verification strategy")
    r.p(
        "Verification of the implemented front end used four layers: static analysis (oxlint and the TypeScript "
        "compiler in strict mode), automated unit and routing tests (Vitest with Testing Library in a jsdom "
        "environment), a production build, and a scripted real-browser sweep with Microsoft Edge driven by "
        "Playwright. The Phase 1B back end is verified by API tests written with pytest and FastAPI’s TestClient, "
        "which run every request through the real routers, services and a separate MySQL test database "
        "(`cawise_test`) migrated with the same Alembic revision; tables are emptied before each test. Security "
        "testing of authentication and AI-accuracy testing cannot be performed until those components exist; "
        "their planned tests are listed in Section 6.6."
    )
    r.h2("6.2 Automated tests")
    r.table(
        ["Test file", "Tests", "What is verified"],
        [
            ["lib/format.test.ts", "8", "Indian-format currency (₹1,25,000.00), compact lakh/crore values, PAN/GSTIN masking, relative dates, initials, PAN and GSTIN validators"],
            ["demo/demo-data.test.ts", "10", "Client filtering; every demo PAN/GSTIN is format-valid and GSTIN embeds PAN; CGST+SGST vs IGST maths; overdue derivation; calendar creates one event per task; status mapping; assistant responder"],
            ["app/routes.test.tsx", "18", "All 13 sidebar routes render inside the shell; root redirect; client profile tab switching; 404 page; client search filtering; notification read state shared between bell and page"],
            ["Front-end total", "36", "36 passed, 0 failed (Vitest 4.1.12; run duration ≈ 10.5 s)"],
            ["tests/test_health.py", "5", "Application starts and /docs is served; health reports the database as up; database connectivity; CORS allows the front-end origin; unknown routes return the JSON error envelope"],
            ["tests/test_clients.py", "7", "Create, read, update and delete; search and filters; duplicate PAN rejected on create and on update (409); invalid fields return field-level errors (422); GSTIN must contain PAN; missing client returns 404"],
            ["tests/test_tasks_and_dashboard.py", "6", "Task linked to a client and status change; overdue derived from due date and status; filters by status, priority and overdue; invalid requests (422); deleting a client keeps its tasks unlinked; dashboard counts from the database"],
            ["Back-end total", "18", "18 passed, 0 failed (pytest 9.2, MySQL 8.0 test database; run on 27 Nov 2026, ≈ 1.6 s)"],
        ],
        "Automated test suites (front end and back end).",
        widths=[4.0, 1.4, 10.2],
    )
    r.h2("6.3 Real-browser functional verification")
    r.p(
        "A Playwright script drove headless Microsoft Edge through 18 URLs (all sidebar routes plus a client "
        "profile, board view, report tab, settings tab and an unknown route) at 1440 × 900 and 390 × 844 pixels. "
        "For each page it checked that a level-1 heading rendered, recorded every console error, warning and "
        "uncaught exception, and measured horizontal overflow. It then exercised key interactions."
    )
    r.table(
        ["Check", "Result"],
        [
            ["Routes rendered with heading (desktop and mobile)", "36 / 36 page loads"],
            ["Console errors, warnings or uncaught exceptions", "0"],
            ["Horizontal overflow at 390 px", "0 pages (after one fix)"],
            ["Ctrl K global search → open client profile", "Pass"],
            ["Notification bell, user menu, preview-only message", "Pass"],
            ["Client status-tab filter; new-client validation error", "Pass"],
            ["Task drawer, board view, calendar month navigation", "Pass"],
            ["Assistant suggested prompt and typed question", "Pass"],
            ["Invoice drawer; sidebar collapse; mobile navigation", "Pass"],
        ],
        "Browser verification results.",
        widths=[10.0, 5.6],
    )
    r.h2("6.4 Defects found and fixed")
    r.table(
        ["#", "Defect", "Detection", "Fix"],
        [
            ["1", "Opening global search crashed the application shell", "Browser sweep (console error)", "Wrapped command items in the required root component; added a branded root error page"],
            ["2", "Client filter bar overflowed by 57 px on mobile", "Overflow measurement", "Made the status tabs horizontally scrollable"],
            ["3", "Logo disappeared in the mobile drawer", "Screenshot review", "Unique SVG gradient identifiers per logo instance"],
            ["4", "Deadline groups ignored returns already filed (showed 0/1 instead of 2/3)", "Screenshot review against data", "Group all tasks of a deadline before filtering"],
            ["5", "SAC code ran into the amount column in the invoice preview", "Screenshot review", "Column padding and no-wrap amounts"],
            ["6", "Back end: the dashboard and task services queried another module’s repository directly, breaking the ownership rule", "Code review against the architecture rules", "Added read methods to ClientService and TaskService and routed all cross-module reads through them"],
        ],
        "Defects found during verification.",
        widths=[0.7, 5.4, 3.6, 5.9],
    )
    r.h2("6.5 Security, privacy and error handling")
    r.p(
        "The prototype contains no secrets, credentials or real personal data. Identifiers are masked in lists; "
        "assistant output is rendered without injecting HTML (no `dangerouslySetInnerHTML`), which reduces "
        "cross-site scripting risk; uploads are validated for type and size on the client. Runtime failures are "
        "contained by route-level and root error boundaries; empty and loading states are provided for tables and "
        "pages. In the back end, server-side validation, parameterised SQL through SQLAlchemy, a restricted CORS "
        "origin list, secrets in a git-ignored `.env` file and a dedicated database user are implemented, and "
        "unexpected errors return a generic message without internal details. Authentication, authorisation and "
        "AI data controls are designed but not yet implemented — the Phase 1B API is unauthenticated and must "
        "not be exposed publicly — so **no security testing of those controls has been performed**."
    )
    r.h2("6.6 Planned verification for later phases")
    r.bullets([
        "Extend the existing pytest suite (real MySQL test database) to every new module, including role-based 401/403 responses once authentication exists.",
        "Compliance-generation tests: correct due dates for every compliance type, idempotent regeneration.",
        "Invoice tests: GST rounding, sequential numbering under concurrency, payment status transitions.",
        "AI tests: parsing of recorded Gemini responses; extraction accuracy on a labelled set of dummy documents; assistant answers checked against an evaluation question set.",
        "End-to-end smoke test of the full workflow and an endpoint × role access matrix.",
    ])
    r.h2("6.7 Limitations and residual risks")
    r.table(
        ["Risk", "Impact", "Mitigation / status"],
        [
            ["Prototype mistaken for a working system", "Misleading demonstration", "Demo-data badges and preview-only messages on every page"],
            ["Sensitive client data sent to an external AI service", "Privacy and legal exposure (DPDP Act)", "Designed kill-switch, Aadhaar exclusion, server-side key; to be implemented"],
            ["AI extraction or answers are wrong", "Incorrect professional decisions", "Human verification required; answers limited to tool data; disclaimers"],
            ["Statutory dates change (extensions, rule changes)", "Wrong deadlines", "Editable due dates and configurable compliance types"],
            ["Toolchain blocked by OS security policy", "Build or run failure", "Pinned to Vite 7; back-end tools run as python -m modules; documented in README"],
            ["Unauthenticated Phase 1B API exposed beyond the development machine", "Unauthorised access to client data", "Local use only; JWT authentication and roles in Phase 2"],
            ["Single-tenant design", "Costly multi-firm retrofit", "Accepted for MVP; documented decision"],
        ],
        "Residual risks.",
        widths=[4.6, 4.2, 6.8],
    )
