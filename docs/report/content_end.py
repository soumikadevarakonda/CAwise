"""Chapters 7–10, references and appendices of the CAWise capstone report."""
import json
from content_front import STUDENT, SID


def chapter7(r):
    r.chapter(7, "Results, Performance Evaluation and Discussion")
    r.h2("7.1 Evaluation environment and protocol")
    r.p(
        "All measurements were taken on 26 November 2026 on the development machine running Windows 11 "
        "(build 26300), Node.js 24.18.0 and npm 11.16.0, using headless Microsoft Edge (Chromium) driven by "
        "Playwright. Page-load metrics were collected from the **production build** served locally with "
        "`vite preview`; each of ten routes was loaded five times in a fresh browser context (cold cache) at "
        "1440 × 900 pixels, and the median of each metric is reported. No network throttling was applied and the "
        "server ran on the same machine, so the figures represent best-case local conditions, not internet "
        "deployment. Back-end tests were run on 27 November 2026 with Python 3.14.6 and pytest 9.2 against a local "
        "MySQL 8.0.46 test database. [TO CONFIRM: processor model and RAM of the development machine.]"
    )
    r.h2("7.2 Functional results")
    r.p(
        "All thirteen sidebar destinations and the client profile are implemented and reachable; every action "
        "control either performs a real client-side function (filtering, sorting, tab switching, drawers, "
        "calendar navigation, CSV export, notification read state, form validation, demo assistant replies) or "
        "shows an explicit preview-only message. The front-end suite passed 36 of 36 tests and the browser sweep "
        "found no console errors or layout overflow after the fixes in Table 19. On the back end, all 13 Phase 1B "
        "endpoints are reachable through Swagger UI, and the API suite passed 18 of 18 tests covering create, "
        "read, update and delete operations, uniqueness of PAN and GSTIN, validation errors, the derived overdue "
        "state, unlinking of tasks when a client is deleted, and dashboard counts read from MySQL."
    )
    r.h2("7.3 Page-load performance")
    perf = json.load(open("figures/perf.json", encoding="utf-8"))
    names = {"/dashboard": "Dashboard", "/clients": "Clients", "/clients/2": "Client profile", "/tasks": "Tasks",
             "/calendar": "Calendar", "/documents": "Documents", "/document-intelligence": "Doc intelligence",
             "/invoices": "Invoices", "/assistant": "AI assistant", "/reports": "Reports"}
    rows = [[names[x["route"]], f'{x["fcp"]:.0f}', f'{x["dcl"]:.0f}', f'{x["load"]:.0f}', f'{x["transferKB"]:.0f}', str(x["requests"])] for x in perf]
    r.table(
        ["Route", "FCP (ms)", "DOMContentLoaded (ms)", "Load (ms)", "Transferred (KB)", "Requests"],
        rows,
        "Median page-load metrics per route (5 cold loads each, local production build).",
        widths=[3.6, 1.9, 3.1, 1.9, 2.8, 2.0],
    )
    fcps = [x["fcp"] for x in perf]
    r.p(
        f"Median first contentful paint ranged from {min(fcps):.0f} ms to {max(fcps):.0f} ms. Routes that "
        "include charts transfer the most data (about 0.5 MB) because the chart library is the largest vendor "
        "chunk. Client-side search on the client list updated the table within 58–85 ms of typing, as measured "
        "by the browser script (this includes automation overhead)."
    )
    r.h2("7.4 Build output")
    r.table(
        ["Chunk", "Minified (KB)", "Gzip (KB)", "Contents"],
        [
            ["vendor-charts", "453.6", "126.4", "Recharts and its dependencies"],
            ["vendor-react", "320.2", "101.9", "React, React DOM, React Router"],
            ["vendor-ui", "175.1", "54.4", "Radix primitives, command palette, toasts"],
            ["vendor (other)", "88.0", "32.6", "date-fns and smaller libraries"],
            ["index (app shell)", "57.2", "18.0", "Shell, navigation, shared code"],
            ["vendor-icons", "29.4", "9.5", "Lucide icons used"],
            ["CSS", "118.6", "18.8", "Tailwind output and Inter font faces"],
        ],
        "Production build output (Vite 7.3.8; build time ≈ 5.5 s).",
        widths=[3.4, 2.6, 2.2, 7.4],
    )
    r.p(
        "Each page is a separate lazily loaded chunk of 4–38 KB. The chart chunk is the clearest optimisation "
        "target; routes without charts already avoid it."
    )
    r.h2("7.5 UI and usability evaluation")
    r.p(
        "Usability was evaluated qualitatively against the design brief and usability heuristics [20]: one "
        "navigation and page-header pattern on every page; status always shown with both colour and text; "
        "consistent empty, loading and error states; breadcrumbs and URL-synchronised filters; keyboard-operable "
        "dialogs and menus. Responsive behaviour was verified at 390 px. **No study with CA professionals has "
        "been conducted**, so task-completion time, satisfaction or error rates are not reported. [TO CONFIRM: "
        "add any feedback received from the guide or reviewers at Review 1 or later reviews.]"
    )
    r.h2("7.6 Results against objectives")
    r.table(
        ["Objective", "Result", "Status"],
        [
            ["O1 Problem and gap analysis", "Verified literature, solution-category comparison and gap statement", "Achieved"],
            ["O2 Architecture and design", "11 modules with single ownership, 14 tables, 82 endpoints, AI and security design, 10-phase plan", "Achieved (documented)"],
            ["O3 Front end for all modules", "13 pages, shared design system, 36/36 tests, 0 console errors, responsive; not yet connected to the API", "Achieved with demo data"],
            ["O4 Back end and persistence", "FastAPI + MySQL back end for clients, tasks, dashboard and health (13 endpoints, 18/18 tests); authentication and other modules pending", "Partially achieved"],
            ["O5 Live AI with oversight", "Interfaces and human-verification UX prototyped; Gemini not integrated", "Partially achieved (design + UI)"],
        ],
        "Achievement against objectives.",
        widths=[4.2, 8.4, 3.0],
    )
    r.h2("7.7 Discussion")
    r.p(
        "The results show that the information architecture of a CA practice — client-centred records, "
        "derived deadlines, verification-gated AI — can be expressed as a coherent, fast and responsive interface, "
        "and that a single derived data layer keeps every screen consistent (for example, the dashboard’s "
        "overdue count, the sidebar badge, the calendar and the assistant all compute from the same tasks). The "
        "verification process was valuable: the real-browser sweep caught a crash that unit tests missed, and a "
        "code review of the back end caught a breach of the module-ownership rule. Phase 1B shows that the same "
        "rules — validated identifiers, derived overdue state, single ownership — carry over unchanged to a "
        "persistent FastAPI and MySQL back end. The main limitation is that the two halves are not yet connected, "
        "and the most important claims of the full project — secured multi-user operation, correct compliance "
        "generation, extraction accuracy and assistant correctness — remain to be demonstrated."
    )
    r.h2("7.8 Limitations of the evaluation")
    r.bullets([
        "Measurements are local, unthrottled and on one machine; they do not represent internet latency.",
        "Demo data is small (24 clients); performance with thousands of records is untested.",
        "No AI accuracy, user-satisfaction or business-impact measurement has been performed.",
        "API response times and behaviour under concurrent load were not measured; back-end tests check correctness only.",
        "Accessibility was reviewed against guidelines but not audited with assistive technologies.",
    ])


def chapter8(r):
    r.chapter(8, "Outcomes, Impact, Sustainability and Feasibility")
    r.h2("8.1 Planned versus achieved outcomes")
    r.table(
        ["Planned outcome", "Achieved in this submission"],
        [
            ["Unified practice-management workspace", "Complete, navigable front end with demo data; first FastAPI + MySQL back-end increment (clients, tasks, dashboard); the two are not yet connected"],
            ["Compliance tasks generated from engagements", "Due-date model and generation designed; tasks displayed in UI and stored through the task API"],
            ["AI document intelligence with human verification", "Workflow designed; review UI with sample outputs and mismatch flags"],
            ["AI practice assistant over firm data", "Tool-based design; chat UI with rule-based demo responder"],
            ["GST invoicing and receivables tracking", "Invoice and aging UI with correct CGST/SGST/IGST arithmetic on demo data"],
            ["Role-based multi-user operation", "Permission matrix designed; not implemented"],
        ],
        "Planned versus achieved outcomes.",
        widths=[6.6, 9.0],
    )
    r.h2("8.2 Expected benefits to CA professionals")
    r.p(
        "If completed as designed, CAWise is expected to give partners a single view of overdue and upcoming "
        "statutory work, workload and receivables; reduce manual re-entry by deriving tasks and calendar entries "
        "from engagements; speed up document review by pre-extracting key fields while keeping a person "
        "responsible; and shorten the time to answer routine practice questions. These are **expected** effects; "
        "no productivity or error-rate improvement has been measured, and a pilot with a real firm would be "
        "required to quantify them."
    )
    r.h2("8.3 Data privacy and responsible AI")
    r.p(
        "Client documents contain personal data protected under the DPDP Act, 2023 [11]. The design limits "
        "exposure by processing AI requests only on the server, allowing AI document processing to be disabled, "
        "excluding Aadhaar by default, masking identifiers, and storing AI results alongside — not instead of — "
        "human verification. Before real client data is used, the firm should confirm the AI provider’s data-use "
        "terms, obtain appropriate consent and document a retention policy. The assistant is designed to be "
        "read-only and to state that its output is not tax advice."
    )
    r.h2("8.4 Sustainable Development Goal relevance")
    r.p(
        "Relevance to SDG 8 (productivity of small professional firms) and SDG 16 (accurate, timely statutory "
        "compliance) is thematic. No SDG indicator has been measured."
    )
    r.h2("8.5 Technical and economic feasibility")
    r.p(
        "Technical feasibility is supported by the working front end and by the use of mainstream, well-documented "
        "technologies for the remaining layers. The back-end toolchain — Python, MySQL 8 and the FastAPI stack — "
        "is installed, configured and exercised by an automated test suite on the development machine, so the "
        "remaining work is implementation rather than setup. Economically, the stack is open "
        "source; recurring costs would be hosting and AI usage, which depend on document volume and the chosen "
        "Gemini model and have not been estimated. [TO CONFIRM: add a cost estimate if required by the guide.]"
    )
    r.h2("8.6 Operational considerations and sustainability")
    r.p(
        "Operating the full system requires backups of the database and document store, monitoring, key "
        "management for the AI API and secrets, and updates to compliance rules when the law changes. The "
        "software has no hardware lifecycle; its environmental footprint is limited to hosting and AI inference, "
        "which have not been measured, so no environmental benefit is claimed."
    )
    r.h2("8.7 Future adoption pathway")
    r.p(
        "A realistic path to adoption is: complete Phases 2–10; run a controlled pilot with one CA firm using "
        "consented data; measure follow-up effort, missed deadlines and extraction accuracy; then consider "
        "multi-tenancy and integrations with government portals."
    )


def chapter9(r):
    r.chapter(9, "Project Execution, Review-Gate Closure and Individual Contributions")
    r.h2("9.1 Project planning and execution")
    r.p(
        "The project followed a documented, phased approach. Review 1 established the problem, concept, "
        "literature basis and conceptual architecture. The architecture and implementation plan then fixed module "
        "ownership, data design, API contracts and ten implementation phases. Because the immediate milestone was "
        "a review demonstration, the original Phase 1 was split: **Phase 1A** delivered the complete front end "
        "with demonstration data; **Phase 1B** delivered the first back-end increment. The back end was first "
        "planned in Spring Boot and was changed to FastAPI before implementation; the architecture and phase plan "
        "were kept."
    )
    r.table(
        ["Phase", "Scope", "Status"],
        [
            ["Review 1", "Problem, concept, literature review, conceptual architecture, presentation", "Completed [TO CONFIRM: date]"],
            ["Planning", "PROJECT_STRUCTURE.md, IMPLEMENTATION_PLAN.md", "Completed (26 Nov 2026)"],
            ["1A", "Front-end foundation with demo data", "Completed (26 Nov 2026)"],
            ["1B", "FastAPI back end with SQLAlchemy, Alembic and MySQL: clients, tasks, dashboard summary, health; seed script; 18 API tests", "Completed (26 Nov 2026)"],
            ["2–9", "Authentication, connecting the front end to the API, engagements, compliance generation, documents + AI, invoices, assistant, analytics", "Not started"],
            ["10", "Integration testing, polish, deployment", "Not started"],
        ],
        "Development phases and status.",
        widths=[2.4, 9.4, 3.8],
    )
    r.h2("9.2 Review gates")
    r.table(
        ["Gate", "Purpose", "Evidence available"],
        [
            ["G0 – Initiation", "Problem, scope and objectives", "Abstract and objectives [TO CONFIRM: G0 approval record]"],
            ["R1 – Research review", "Literature and proposed solution", "Review 1 literature review, presentation and architecture diagram"],
            ["PDR – Preliminary design", "Architecture, requirements, data design", "Architecture and implementation-plan documents [TO CONFIRM: PDR outcome]"],
            ["CDR – Critical design", "Implementation readiness and integration", "Phase 1A front end, Phase 1B back end and their verification results [TO CONFIRM: CDR outcome]"],
            ["Final defence", "Completed implementation and evaluation", "This report [TO CONFIRM: date]"],
        ],
        "Review-gate status.",
        widths=[3.6, 4.6, 7.4],
    )
    r.h2("9.3 Challenges, decisions and changes")
    r.bullets([
        "**Scope versus time:** building eleven modules end-to-end was not feasible before the review; the decision was to deliver a complete, honest front end first and defer persistence.",
        "**Tooling block:** Windows Smart App Control blocked Vite 8’s bundler; the toolchain was pinned to Vite 7 instead of weakening operating-system security.",
        "**Component library defect:** the generated command dialog crashed the shell; detected by browser testing and fixed.",
        "**Data consistency:** dashboard deadline groups initially miscounted filed returns; fixed by deriving all aggregates in one selector module.",
        "**Honest demonstration:** demo badges and preview-only messages were added so the prototype is never mistaken for a connected system.",
        "**Back-end technology change:** the Spring Boot design was replaced by FastAPI before implementation, because it is simpler to build, run and explain and needs no JDK; module boundaries, data design and API conventions were kept.",
        "**Blocked launchers:** Smart App Control also blocked the generated `alembic.exe` and `uvicorn.exe` files; all back-end tools are run as `python -m` modules instead of weakening the policy.",
        "**Ownership rule in the back end:** an early version of the dashboard and task services read another module’s repository; found in code review and fixed by adding service read methods.",
    ])
    r.h2("9.4 Risk management")
    r.p(
        "Risks were recorded in the implementation plan with impact and mitigation, including AI privacy, LLM "
        "errors, statutory date exceptions, invoice-numbering concurrency, token storage, single tenancy, local "
        "file storage and toolchain blocking (Table 20 summarises those relevant now)."
    )
    r.h2("9.5 Evidence and reproducibility")
    r.p(
        "Evidence is kept in the project repository: the architecture and plan documents, the front-end and "
        "back-end source and tests, the README with run commands, and this report’s generator with its figures and measured data "
        "(`docs/report/`). Results can be reproduced with `npm run lint`, `npm run typecheck`, `npm run test` and "
        "`npm run build` in the `frontend` folder, and `python -m pytest` in the `backend` folder (MySQL required; "
        "see Appendix C). [TO CONFIRM: repository URL and first commit — the Git "
        "repository is initialised but nothing has been committed yet.]"
    )
    r.h2("9.6 Individual contributions")
    r.p(f"This is an individual project carried out by **{STUDENT} ({SID})**. The student’s documented responsibilities were:")
    r.bullets([
        "**Problem identification and conceptualisation:** defining the CA-practice problem, the three-pillar concept and the Review 1 abstract, literature review, presentation and architecture diagram. [TO CONFIRM: authorship of the Review 1 materials]",
        "**Requirement and scope definition:** specifying the eleven modules, ownership boundaries, technology stack, UI/UX direction, implementation rules and the Phase 1A scope and restrictions.",
        "**Design decisions and approval:** reviewing the architecture and phased plan and approving the phase order and trade-offs.",
        "**Implementation direction and review:** directing AI-assisted generation of the front end and the FastAPI back end, choosing the back-end technology, reviewing the result and requesting verification and corrections.",
        "**Verification and documentation:** running and recording lint, type-check, test, build, browser and API checks; setting up the MySQL databases; preparing this report and the presentation.",
        "[TO CONFIRM: any additional hands-on coding, testing or design work you performed yourself.]",
    ])
    r.h2("9.7 Professional, ethical and AI-tool responsibilities")
    r.p(
        "AI tools were used as disclosed in the front matter. Generated code and documents were treated as drafts "
        "requiring review; all quantitative results in this report come from executed tests and measurements, "
        "and unverifiable literature was excluded. Fictional data was used throughout, and no real client "
        "information was processed. The student accepts responsibility for the accuracy of this report and the "
        "integrity of the submission."
    )


def chapter10(r):
    r.chapter(10, "Conclusions, Contributions, Limitations and Future Work")
    r.h2("10.1 Overall conclusion")
    r.p(
        "CAWise set out to bring the daily operations of a CA practice — clients, engagements, statutory "
        "compliance, documents, billing and AI assistance — into one workspace. This submission delivers a "
        "complete and internally consistent design for that system, a verified, responsive front end for all of "
        "its modules using clearly labelled demonstration data, and a tested first increment of the FastAPI and "
        "MySQL back end for clients, tasks and the dashboard. Authentication, the remaining modules, the "
        "connection between front end and back end, and live AI integration remain to be built."
    )
    r.h2("10.2 Objective-wise achievement")
    r.bullets([
        "**O1 – Achieved:** problem and gap analysis grounded in verified literature.",
        "**O2 – Achieved (documented):** modular architecture, 14-table data model, 82-endpoint API design, AI and security design, phased plan.",
        "**O3 – Achieved with demo data:** 13-page front end; 36/36 tests; 0 console errors at desktop and mobile widths.",
        "**O4 – Partially achieved:** FastAPI + MySQL back end for clients, tasks, dashboard and health (13 endpoints; 18/18 tests); authentication and the remaining modules scheduled for Phases 2–7.",
        "**O5 – Partially achieved:** human-in-the-loop AI interfaces and provider design; Gemini integration pending.",
    ])
    r.h2("10.3 Main contributions")
    r.bullets([
        "An India-specific, client-centred information architecture for CA practice management with single ownership of every record.",
        "A derived-state approach in which compliance deadlines, the calendar, “overdue” status and dashboards are computed from source records rather than duplicated.",
        "A human-in-the-loop AI design: extraction gated by verification and PAN/GSTIN cross-checks, and an assistant restricted to read-only, role-filtered tools with a deterministic fallback.",
        "A verified, accessible and responsive front end with an honest demonstration mode, and a tested FastAPI back end that applies the same validation, ownership and derived-state rules to persistent data.",
    ])
    r.h2("10.4 Limitations")
    r.p(
        "Only two of the fourteen designed tables and 13 of the 82 designed endpoints are implemented; the API is "
        "unauthenticated, and the front end still uses fictional in-memory data rather than the API. No AI "
        "integration is implemented. Performance was measured locally on small data, and API performance was not "
        "measured. No user study, AI-accuracy evaluation, "
        "security test of server controls or business-impact measurement has been performed. The design is "
        "single-tenant and does not integrate with government portals."
    )
    r.h2("10.5 Future work")
    r.bullets([
        "Phase 2: JWT authentication (PyJWT, bcrypt) and role-based access in the FastAPI back end; connect the front end to the existing API.",
        "Phases 3–5: extend the client and task tables, add engagements and automatic compliance-task generation.",
        "Phases 6 and 8: Gemini document extraction and tool-based assistant, with a labelled evaluation set.",
        "Phases 7 and 9: invoicing, payments, notifications and live analytics.",
        "Phase 10: end-to-end tests, accessibility audit, containerised deployment; then a pilot with a CA firm.",
        "Longer term: client portal, reminders by e-mail/WhatsApp, missing-document detection and portal integrations.",
    ])
    r.h2("10.6 Final statement")
    r.p(
        "The project establishes a clear foundation: a design that fits the realities of Indian CA practice and a "
        "working, verified interface that demonstrates how the pieces fit together. Claims about productivity, AI "
        "accuracy or production readiness remain outside the demonstrated evidence and will be tested as the "
        "remaining phases are implemented."
    )


REFERENCES = [
    "A. Januszewski and J. Kujawski, “Process automation in accounting firms. A survey insight from practice in Poland,” in Proc. 32nd Int. Conf. Information Systems Development (ISD 2024), Gdańsk, Poland, 2024, doi: 10.62036/ISD.2024.91.",
    "“Artificial intelligence and robotic process automation in auditing and accounting: a systematic literature review,” Journal of Applied Accounting Research, 2025. [TO CONFIRM: authors, volume, pages and DOI]",
    "F. Huang and M. A. Vasarhelyi, “Applying robotic process automation (RPA) in auditing: A framework,” International Journal of Accounting Information Systems, vol. 35, Art. 100433, 2019.",
    "J. Kokina and T. H. Davenport, “The emergence of artificial intelligence: How automation is changing auditing,” Journal of Emerging Technologies in Accounting, vol. 14, no. 1, pp. 115–122, 2017.",
    "P. Rikhardsson and O. Yigitbasioglu, “Business intelligence & analytics in management accounting research: Status and future focus,” International Journal of Accounting Information Systems, vol. 29, pp. 37–58, 2018.",
    "Y. Xu, M. Li, L. Cui, S. Huang, F. Wei, and M. Zhou, “LayoutLM: Pre-training of text and layout for document image understanding,” in Proc. 26th ACM SIGKDD Conf. Knowledge Discovery and Data Mining, 2020, pp. 1192–1200.",
    "G. Kim et al., “OCR-free document understanding transformer,” in Proc. European Conf. Computer Vision (ECCV), 2022.",
    "P. Lewis et al., “Retrieval-augmented generation for knowledge-intensive NLP tasks,” in Advances in Neural Information Processing Systems (NeurIPS), vol. 33, 2020.",
    "S. Yao et al., “ReAct: Synergizing reasoning and acting in language models,” in Proc. Int. Conf. Learning Representations (ICLR), 2023.",
    "Z. Ji et al., “Survey of hallucination in natural language generation,” ACM Computing Surveys, vol. 55, no. 12, Art. 248, 2023.",
    "Government of India, The Digital Personal Data Protection Act, 2023 (No. 22 of 2023).",
    "Government of India, The Central Goods and Services Tax Act, 2017, and the Central Goods and Services Tax Rules, 2017.",
    "Government of India, The Income-tax Act, 1961.",
    "Government of India, The Companies Act, 2013.",
    "M. Jones, J. Bradley, and N. Sakimura, “JSON Web Token (JWT),” IETF RFC 7519, May 2015.",
    "M. Nottingham, E. Wilde, and S. Dalal, “Problem details for HTTP APIs,” IETF RFC 9457, Jul. 2023.",
    "T. Schick et al., “Toolformer: Language models can teach themselves to use tools,” in Advances in Neural Information Processing Systems (NeurIPS), vol. 36, 2023.",
    "Google, “Gemini API documentation,” ai.google.dev. [TO CONFIRM: access date]",
    "OWASP Foundation, “OWASP Top 10:2021,” owasp.org.",
    "J. Nielsen, “10 usability heuristics for user interface design,” Nielsen Norman Group, nngroup.com.",
    "W3C, “Web Content Accessibility Guidelines (WCAG) 2.2,” W3C Recommendation, Oct. 2023.",
    "Meta Open Source, “React documentation,” react.dev; Vite, “Vite documentation,” vite.dev; Tailwind Labs, “Tailwind CSS documentation,” tailwindcss.com. [TO CONFIRM: access dates]",
]


def references(r):
    r.front_title("References")
    for i, ref in enumerate(REFERENCES, 1):
        para = r.p(f"[{i}] {ref}", space_after=4)
        para.paragraph_format.line_spacing = 1.2
        para.alignment = 0  # left


def appendices(r):
    r.front_title("Appendix A – Designed Database Tables")
    r.table(
        ["Table", "Owner", "Key columns and constraints"],
        [
            ["users", "Auth", "id PK; email UNIQUE; role ADMIN/MANAGER/STAFF; bcrypt hash; active"],
            ["clients", "Clients", "id PK; client_code UNIQUE; pan UNIQUE; gstin UNIQUE (embeds PAN); state_code; relationship_manager_id FK"],
            ["services", "Engagements", "id PK; code UNIQUE; category; default_fee; billing_frequency; sac_code; gst_rate"],
            ["engagements", "Engagements", "client_id FK; service_id FK; financial_year; UNIQUE(client, service, FY); status; manager_id FK"],
            ["compliance_types", "Compliance", "code UNIQUE; service_id FK; authority; frequency; due_day; due_month_offset"],
            ["tasks", "Compliance", "client_id FK; engagement_id FK?; compliance_type_id FK?; period; status; priority; assignee_id FK; due_date; UNIQUE(engagement, type, period)"],
            ["task_comments", "Compliance", "task_id FK (cascade); author_id FK; body"],
            ["documents", "Documents", "client_id FK; category; storage_key UNIQUE; checksum; verification_status; ai_status; ai_extracted_data JSON; ai_flags JSON"],
            ["firm_profile", "Settings", "single row: firm details, GSTIN, state code, invoice prefix, bank/UPI"],
            ["invoice_sequences", "Billing", "financial_year PK; last_number (row-locked on issue)"],
            ["invoices", "Billing", "invoice_number UNIQUE (on issue); client_id FK; status; subtotal; cgst; sgst; igst; total; amount_paid"],
            ["invoice_line_items", "Billing", "invoice_id FK (cascade); engagement_id FK?; sac_code; quantity; unit_price; gst_rate"],
            ["payments", "Billing", "invoice_id FK; amount; payment_date; mode; reference; tds_deducted"],
            ["notifications", "Notifications", "recipient_id FK; type; entity_type/entity_id (reference); dedupe_key UNIQUE; read_at"],
        ],
        "Designed database tables (clients and tasks implemented in a simpler first form in Phase 1B; the rest not yet implemented).",
        widths=[3.4, 2.6, 9.6],
        size=9.5,
    )

    r.front_title("Appendix B – Designed API Inventory", new_page=False)
    r.p("Base path `/api`; JSON; JWT bearer authentication (planned); one JSON error envelope. The 13 endpoints implemented in Phase 1B are listed in Section 5.9; all others are designed, not implemented.")
    r.table(
        ["Module", "Count", "Representative endpoints"],
        [
            ["Authentication & users", "11", "POST /auth/login · GET /auth/me · PUT /auth/me/password · GET/POST /users · PATCH /users/{id}/status"],
            ["Clients", "6", "GET/POST /clients · GET/PUT /clients/{id} · PATCH /clients/{id}/status · GET /clients/options"],
            ["Services & engagements", "10", "GET/POST /services · GET/POST /engagements · PATCH /engagements/{id}/status"],
            ["Tasks & compliance", "13", "GET/POST /tasks · PATCH /tasks/{id}/status · POST /tasks/compliance/generate · GET /compliance-types"],
            ["Calendar", "1", "GET /calendar/events?from&to"],
            ["Documents & AI", "8", "POST /documents (multipart) · GET /documents/{id}/content · PATCH /documents/{id}/verification · POST /documents/{id}/analyze"],
            ["Invoices & payments", "11", "POST /invoices · POST /invoices/{id}/issue · POST /invoices/preview-totals · POST /invoices/{id}/payments"],
            ["AI assistant", "3", "POST /assistant/chat · GET /assistant/suggestions · GET /ai/status"],
            ["Dashboard", "7", "GET /dashboard/summary · /revenue-trend · /upcoming-deadlines · /clients/{id}/overview"],
            ["Notifications", "4", "GET /notifications · GET /notifications/unread-count · PATCH /notifications/read-all"],
            ["Reports & settings", "6", "GET /reports/revenue · /reports/receivables-aging (JSON or CSV) · GET/PUT /settings/firm"],
            ["Infrastructure", "2", "GET /api/health (implemented) · GET /docs and /openapi.json (FastAPI, implemented)"],
        ],
        "Designed REST API by module (82 endpoints in total).",
        widths=[3.6, 1.3, 10.7],
        size=9.5,
    )

    r.front_title("Appendix C – Installation, Execution and Sample Test Cases", new_page=False)
    r.h3("C.1 Running the front end")
    r.code(
        "cd frontend\n"
        "npm install\n"
        "npm run dev          # http://localhost:5173\n"
        "npm run lint         # oxlint\n"
        "npm run typecheck    # TypeScript project check\n"
        "npm run test         # Vitest: 36 tests\n"
        "npm run build        # production build to frontend/dist\n"
        "npm run preview      # serve the production build"
    )
    r.p("Requirements: Node.js 20.19+ (developed on 24.18) and npm. The front end runs on its own with demonstration data; no back end or API key is needed to view it.")
    r.h3("C.2 Running the back end")
    r.code(
        "cd backend\n"
        "python -m venv .venv\n"
        ".venv\\Scripts\\activate\n"
        "pip install -r requirements.txt\n"
        "copy .env.example .env               # set DB_PASSWORD (never commit .env)\n"
        "python -m alembic upgrade head       # create tables in cawise\n"
        "python -m scripts.seed_demo_data     # optional fictional data\n"
        "python -m uvicorn app.main:app --reload   # http://localhost:8000/docs\n"
        "python -m pytest                     # 18 API tests (uses cawise_test)"
    )
    r.p("Requirements: Python 3.11+ (developed on 3.14.6) and MySQL 8.0 with the `cawise` and `cawise_test` databases and a dedicated user (one-time script `scripts/setup_mysql.sql`). Tools are run as `python -m` modules because Windows Smart App Control blocks the generated launchers.")
    r.h3("C.3 Sample test cases")
    r.table(
        ["ID", "Test case", "Expected result", "Actual"],
        [
            ["TC-01", "Format 125000 as INR", "₹1,25,000.00", "Pass"],
            ["TC-02", "Mask PAN AABCS1234K", "AAB•••••4K", "Pass"],
            ["TC-03", "Validate GSTIN 27AABCS1234K1Z5 / 27AABCS1234K1X5", "valid / invalid", "Pass"],
            ["TC-04", "Search clients for “aafcd7732m” (PAN)", "Only Deccan Agro Foods Pvt Ltd", "Pass"],
            ["TC-05", "Intra-state invoice tax", "CGST + SGST = 18% of subtotal; IGST = 0", "Pass"],
            ["TC-06", "Task due 20 Nov, status Waiting on client, today 26 Nov", "Overdue", "Pass"],
            ["TC-07", "Calendar projection", "One event per task; unique IDs", "Pass"],
            ["TC-08", "Open every sidebar route", "Page heading inside the shell", "Pass (13 routes)"],
            ["TC-09", "Client profile → Invoices tab", "Invoices table shown", "Pass"],
            ["TC-10", "Bell → Mark all read", "Unread count becomes 0 on bell and page", "Pass"],
            ["TC-11", "Assistant: “Summarise Deccan Agro Foods”", "Client summary with link to /clients/2", "Pass"],
            ["TC-12", "API: create a second client with an existing PAN", "409; error code CONFLICT on field pan_number", "Pass"],
            ["TC-13", "API: create a client whose GSTIN does not contain its PAN", "422 with a field-level error", "Pass"],
            ["TC-14", "API: task due 3 days ago, then marked completed", "is_overdue = true, then false after completion", "Pass"],
            ["TC-15", "API: delete a client that has tasks", "204; tasks kept with client_id = null", "Pass"],
            ["TC-16", "API: GET /api/health with MySQL running", "200; database status up", "Pass"],
        ],
        "Sample test cases from the automated suites (TC-01–TC-11 front end, TC-12–TC-16 back end).",
        widths=[1.4, 6.4, 5.6, 2.2],
        size=9.5,
    )
