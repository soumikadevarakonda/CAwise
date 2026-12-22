"""Front matter and Chapters 1–3 of the CAWise capstone report."""

STUDENT = "Soumika Devarakonda"
SID = "2300031525"
TITLE = "CAWise – AI-Powered CA Practice Management"


def front_matter(r):
    # ---------------------------------------------------------------- abstract
    r.front_title("Structured Abstract")
    r.p(
        "Chartered Accountant (CA) practices in India coordinate clients, statutory deadlines under GST, "
        "income-tax, TDS and company law, client documents, fee billing and staff work across spreadsheets, "
        "messaging applications, e-mail and paper registers. This fragmentation makes it difficult for a partner "
        "to see what is due, what is blocked and what is unpaid, and it consumes professional time in repetitive "
        "follow-up. This individual capstone project presents **CAWise**, a practice-management platform for CA "
        "firms built around three pillars: practice management (clients, engagements, tasks, compliance calendar, "
        "documents, invoices, reports), AI document intelligence (structured extraction from client documents with "
        "human verification) and an AI practice assistant (natural-language questions answered from firm data)."
    )
    r.p(
        "The project produced (i) an architecture and data design for a modular FastAPI back end with MySQL "
        "and a backend-managed Google Gemini integration — 14 tables with one owning module each, 82 REST "
        "endpoints and a ten-phase plan; (ii) a reviewer-ready React 19 and TypeScript front end (Phase 1A) "
        "covering all thirteen pages with clearly labelled demonstration data; and (iii) the first back-end "
        "increment (Phase 1B): a FastAPI, SQLAlchemy, Alembic and MySQL 8 service for clients, tasks, a dashboard "
        "summary and a health check (13 endpoints). Authentication, the remaining modules, connecting the front "
        "end to the API and live AI integration are **not yet implemented**; AI screens show sample outputs and a "
        "rule-based demonstration responder."
    )
    r.p(
        "Verification recorded 36 of 36 front-end tests and 18 of 18 back-end API tests passing, zero lint and "
        "type-check errors, a successful production build, and a browser sweep of 18 routes at desktop (1440 px) "
        "and mobile (390 px) widths with no console errors or horizontal overflow; median first contentful paint "
        "on a local production build was 176–356 ms. Six defects were found and fixed. No user study, live AI "
        "accuracy, API performance or business-impact measurement has been performed; these, with the remaining "
        "back-end modules, form the future work."
    )
    r.p(
        "**Keywords:** practice management; chartered accountants; compliance management; GST; document "
        "intelligence; large language models; human-in-the-loop AI; React; FastAPI.",
        space_after=0,
    )

    # ---------------------------------------------------------------- glance
    r.front_title("Project at a Glance")
    r.callout([
        "**Problem →** CA firms manage clients, recurring statutory deadlines, documents, billing and staff work in disconnected tools, which limits visibility and increases manual follow-up.",
        "**Users →** Partner/administrator, manager and staff (article assistant) of a CA firm.",
        "**Inputs →** Client master data (PAN, GSTIN, constitution), engagements, statutory compliance rules, client documents, invoices and payments.",
        "**Core idea →** One workspace in which client, engagement, compliance task, document and invoice records are linked, with AI used for document extraction and natural-language questions, always under human verification.",
        "**Implemented (Phase 1A) →** React 19 + TypeScript + Vite single-page application: application shell, design system, dashboard, client management, services, engagements, tasks (list and board), compliance calendar, documents, AI document intelligence (UI), invoices, AI assistant (UI with demo responder), reports with CSV export, notifications and settings — using static demonstration data.",
        "**Implemented (Phase 1B) →** Python FastAPI back end with SQLAlchemy 2, Pydantic v2, Alembic and MySQL 8: client CRUD with PAN/GSTIN validation, task CRUD with status updates and derived overdue state, dashboard summary from the database, health check, seed script and Swagger documentation — 13 endpoints, 2 tables.",
        "**Designed, not yet implemented →** JWT authentication and role-based access, the remaining 12 tables and their endpoints, compliance-task generation, document storage, Gemini document extraction, the tool-based assistant, and connecting the front end to the API.",
        "**Measured evidence →** Front end: 36/36 tests passed; 0 lint/type errors; 18 routes × 2 viewports with 0 console errors; median FCP 176–356 ms (local build). Back end: 18/18 API tests passed against MySQL. 6 defects found and fixed.",
        "**Boundary →** The front end still shows sample data and is not yet connected to the API; the API is unauthenticated and for local use only. No production deployment, live AI accuracy, user study or business-impact claim.",
    ])

    # ---------------------------------------------------------- contribution
    r.front_title("Individual Contribution and Responsible AI-Tool Disclosure")
    r.h2("1. Individual Contribution")
    r.p(
        f"CAWise is an individual capstone project. All project responsibilities — problem identification, "
        f"requirement definition, architecture approval, implementation direction, verification and "
        f"documentation — were carried by the student."
    )
    r.table(
        ["Student", "University ID", "Role"],
        [[STUDENT, SID, "Sole developer and author: concept, requirements, design decisions, implementation direction and review, verification, report"]],
        "Project ownership.",
        widths=[4.2, 3.2, 8.2],
        size=11,
    )
    r.h2("2. Responsible AI-Tool Disclosure")
    r.p(
        "Generative AI tools were used as supplementary assistants. Their use is disclosed below. The student "
        "retained responsibility for project decisions, acceptance of generated work, verification and final "
        "submission."
    )
    r.table(
        ["AI tool", "Purpose", "Areas of assistance", "Human verification"],
        [
            ["ChatGPT (OpenAI)", "Technical assistance and project documentation", "Concept clarification, architecture discussions, debugging support, content organisation and report preparation", "Suggestions reviewed, validated and adapted by the student"],
            ["Claude (Anthropic)", "Development and programming assistance", "Generation of the architecture and implementation-plan documents, the Phase 1A front-end source code and the Phase 1B FastAPI back-end source code from the student’s written specifications; debugging; project structuring; report drafting", "Generated code and documents reviewed by the student; automated tests and browser checks executed and their results recorded in this report"],
        ],
        "Responsible AI-tool disclosure.",
        widths=[2.9, 3.2, 5.6, 4.0],
    )
    r.p(
        "To keep this disclosure accurate: a substantial share of the planning documents and of the Phase 1A and "
        "Phase 1B source code was generated by Claude in response to detailed specifications written by the student "
        "(module list, ownership boundaries, technology stack, design direction, scope restrictions and review "
        "requirements). [TO CONFIRM: describe any code, design or testing work you performed manually so it can be "
        "credited here.]"
    )

    # ----------------------------------------------------------------- TOC etc
    r.front_title("Table of Contents", in_toc=False)
    r.toc('TOC \\o "1-2" \\h \\z \\u')
    r.front_title("List of Figures")
    r.toc('TOC \\h \\z \\c "Figure"')
    r.front_title("List of Tables")
    r.toc('TOC \\h \\z \\c "Table"')

    r.front_title("List of Abbreviations and Acronyms")
    abbr = [
        ("AI", "Artificial Intelligence"), ("API", "Application Programming Interface"), ("ARN", "Acknowledgement Reference Number"),
        ("CA", "Chartered Accountant"), ("CGST / SGST / IGST", "Central / State / Integrated Goods and Services Tax"),
        ("CSV", "Comma-Separated Values"), ("DPDP", "Digital Personal Data Protection (Act, 2023)"), ("FCP", "First Contentful Paint"),
        ("FY", "Financial Year"), ("GST", "Goods and Services Tax"), ("GSTIN", "GST Identification Number"),
        ("ICAI", "Institute of Chartered Accountants of India"), ("IST", "Indian Standard Time"), ("ITR", "Income Tax Return"), ("JSON", "JavaScript Object Notation"),
        ("JWT", "JSON Web Token"), ("LLM", "Large Language Model"), ("OCR", "Optical Character Recognition"),
        ("ORM", "Object-Relational Mapping"), ("PAN", "Permanent Account Number"), ("RBAC", "Role-Based Access Control"), ("REST", "Representational State Transfer"),
        ("ROC", "Registrar of Companies"), ("RPA", "Robotic Process Automation"), ("SAC", "Services Accounting Code"),
        ("SDG", "Sustainable Development Goal"), ("SPA", "Single-Page Application"), ("TAN", "Tax Deduction Account Number"),
        ("TDS", "Tax Deducted at Source"), ("UI / UX", "User Interface / User Experience"), ("WCAG", "Web Content Accessibility Guidelines"),
    ]
    for a, d in abbr:
        r.p(f"**{a}** – {d}", space_after=0)


def chapter1(r):
    r.chapter(1, "Project Context, Problem Definition and Objectives")
    r.h2("1.1 Project identity")
    r.p(
        f"The capstone project, titled **“{TITLE}”**, develops a unified practice-management workspace for "
        "Chartered Accountant firms in India. It is undertaken as an individual project in the Department of "
        "Computer Science and Engineering, Koneru Lakshmaiah Education Foundation (KL University), as part of the "
        "Bachelor of Technology (B.Tech) programme for the Academic Year 2026–2027."
    )
    r.bullets([
        f"**Student:** {STUDENT} – {SID}",
        "**Project type:** Individual capstone project",
        "**Domain:** AI-Driven Language Technologies",
        "**Team name:** KL-GLUG-04",
        "**Faculty guide:** Dr. Sripath Roy Koganti, Assistant Professor, Department of Experiential Learning and Global Engagement",
    ])
    r.p(
        "An earlier Review 1 abstract referred to the concept as “CA Connect”; the project name used consistently "
        "from Review 1 onwards and in this report is **CAWise**."
    )

    r.h2("1.2 Background and problem context")
    r.p(
        "A CA practice delivers recurring statutory services — GST returns, income-tax returns, TDS returns, tax "
        "audits, statutory audits and Registrar of Companies (ROC) filings — alongside bookkeeping and advisory "
        "work. Each service generates deadlines fixed by statute: for example, monthly GSTR-1 and GSTR-3B returns "
        "under the CGST framework, quarterly TDS statements, the annual return of income under the Income-tax "
        "Act, 1961, and annual filings such as AOC-4 and MGT-7 under the Companies Act, 2013 [12]–[14]. A firm "
        "with even a few dozen clients therefore tracks hundreds of dated obligations per year, each depending on "
        "documents that must be collected from the client and verified."
    )
    r.p(
        "In practice these activities are spread across spreadsheets, accounting software, government portals, "
        "messaging applications and e-mail. The Review 1 analysis identified five recurring pain points: scattered "
        "client information, constant deadline follow-ups, manual document collection and verification, pending "
        "invoices and retainers, and repeated reminders to clients. Studies of accounting firms similarly report "
        "high volumes of electronic and scanned documents and continued manual handling despite automation "
        "tools [1], and reviews of AI and RPA in accounting stress the need for human oversight, accuracy and "
        "trust when automating professional work [2]–[4]."
    )

    r.h2("1.3 Stakeholders and operating context")
    r.table(
        ["Stakeholder", "Role in the firm", "Primary needs from CAWise"],
        [
            ["Partner / firm owner (Admin)", "Owns client relationships, signs off filings and fees", "Firm-wide visibility of deadlines, overdue work, receivables and staff workload; user and firm administration"],
            ["Manager", "Runs engagements and allocates work", "Client and engagement records, task allocation and review, invoices"],
            ["Staff / article assistant", "Prepares returns and collects documents", "Own task list, client information, document upload"],
            ["Clients (indirect)", "Provide documents and pay fees", "Timely filings and clear requests (no client portal in scope)"],
        ],
        "Stakeholders and their needs.",
        widths=[3.8, 4.6, 7.2],
    )
    r.p(
        "The operating context is a small-to-medium CA firm using a web browser on desktop and occasionally on a "
        "mobile phone. The MVP is single-tenant: one deployment serves one firm."
    )

    r.h2("1.4 Problem statement and project goal")
    r.p(
        "**Problem statement:** CA firms lack a single, client-centred view that links client master data, "
        "service engagements, statutory compliance deadlines, documents and billing. Fragmentation causes missed "
        "or late follow-ups, duplicated data entry, poor visibility of team workload and receivables, and manual "
        "reading of client documents. General-purpose AI tools can help, but only if they work from the firm’s "
        "own records and keep a professional in control of every decision."
    )
    r.p(
        "**Project goal:** Design and build a practice-management platform in which each business record has one "
        "owning module, compliance tasks and the calendar are derived from engagements rather than maintained "
        "twice, and AI capabilities (document extraction and a practice assistant) assist but never replace "
        "human verification — delivered first as a polished, navigable front end and subsequently as a full-stack "
        "application."
    )

    r.h2("1.5 Scope, assumptions and constraints")
    r.p(
        "**In scope (designed):** eleven modules — authentication and users, dashboard and analytics, clients, "
        "services and engagements, tasks and compliance, compliance calendar, documents and AI document "
        "intelligence, invoices and payments, AI practice assistant, notifications, and reports and settings."
    )
    r.p(
        "**Implemented in this submission:** the complete front end of these modules with static demonstration "
        "data (Phase 1A), and the first back-end increment — clients, tasks, dashboard summary and health check — "
        "as a FastAPI service with MySQL (Phase 1B). **Out of scope for the MVP:** multi-tenancy, a client portal, e-mail/SMS/WhatsApp "
        "delivery, direct integration with GST, income-tax, TRACES or MCA portals, payment gateways, time "
        "tracking and native mobile applications."
    )
    r.p(
        "**Assumptions and constraints:** a single modular FastAPI back end (no microservices); MySQL with Alembic migrations; AI through a "
        "backend-managed Gemini API key; the application must remain usable if the AI service is unavailable; "
        "secrets only in environment variables; fictional demonstration data only (no real client data)."
    )

    r.h2("1.6 Objectives and measurable criteria")
    r.table(
        ["ID", "Objective", "Measurable criterion / evidence"],
        [
            ["O1", "Analyse the operational problems of CA practices and existing solution categories, and identify the gap.", "Literature and solution comparison with a stated gap (Chapter 2)."],
            ["O2", "Design a unified architecture with clear module ownership, data model, API contracts, security and AI integration.", "Architecture and planning documents: module ownership table, 14-table data model, endpoint inventory, phased plan (Chapters 3–4)."],
            ["O3", "Implement a polished, navigable, responsive front end for all modules using one design system.", "All routes render; lint, type-check, tests and build pass; no console errors at desktop and mobile widths (Chapters 5–7)."],
            ["O4", "Implement the back end: persistence, authentication, role-based access and real workflows.", "Running FastAPI service with MySQL, JWT login and module endpoints (Phase 1B delivered clients, tasks and dashboard; Phases 2–7 planned)."],
            ["O5", "Integrate AI document intelligence and an AI practice assistant with human oversight and a fallback when AI is unavailable.", "Gemini extraction stored on documents; tool-based assistant answers from firm data; mock provider fallback (planned Phases 6 and 8)."],
        ],
        "Project objectives and measurable criteria.",
        widths=[1.0, 7.2, 7.4],
    )

    r.h2("1.7 Expected outcomes")
    r.p(
        "The expected outcome of the full project is a working practice-management application. The outcome of "
        "this submission is narrower: a verified front-end prototype and a complete, internally consistent design "
        "for the remaining work. Benefits such as reduced follow-up effort or fewer missed deadlines are "
        "**intended** benefits; they have not been measured with real users."
    )

    r.h2("1.8 Sustainable Development Goal relevance")
    r.p(
        "The project relates indirectly to **SDG 8 (Decent Work and Economic Growth)**, through productivity of "
        "small professional firms, and **SDG 16 (Peace, Justice and Strong Institutions)**, through accurate and "
        "timely statutory compliance. This is thematic alignment only; no SDG indicator has been measured."
    )

    r.h2("1.9 Feasibility, ethics, privacy and security considerations")
    r.p(
        "CAWise is a software-only system with no hardware dependency. Its principal ethical concern is client "
        "data: PAN, GSTIN, bank statements and identity documents are personal or confidential information, and "
        "India’s Digital Personal Data Protection Act, 2023 applies to their processing [11]. The design therefore "
        "masks PAN/GSTIN in lists, keeps the AI key on the server, excludes Aadhaar from AI processing by default, "
        "provides a switch to disable sending documents to the AI service, and requires a human to verify every "
        "AI extraction. All data in the prototype is fictional. AI output is labelled and accompanied by a "
        "“verify before relying” notice, reflecting known risks of hallucination in language models [10]."
    )

    r.h2("1.10 Report organisation")
    r.p(
        "Chapter 2 reviews existing solutions and the gap. Chapter 3 specifies requirements and acceptance "
        "criteria. Chapter 4 presents the architecture, data design and engineering decisions. Chapter 5 describes "
        "the implementation. Chapter 6 covers verification and reliability, and Chapter 7 the measured results. "
        "Chapter 8 discusses outcomes and feasibility, Chapter 9 the project execution and individual "
        "contribution, and Chapter 10 the conclusions and future work."
    )


def chapter2(r):
    r.chapter(2, "Literature Review, Existing Solutions and Identified Gap")
    r.h2("2.1 Review approach and evidence boundary")
    r.p(
        "The review combines the Review 1 literature study with additional peer-reviewed work on document "
        "understanding and language-model agents, and with primary legal sources for the compliance domain. "
        "Every cited item was checked for existence. Three sources listed in the Review 1 literature document "
        "could not be verified and are therefore not cited (see the evidence checklist). Commercial products are "
        "discussed by category rather than by vendor, because their feature sets change frequently and were not "
        "independently tested."
    )
    r.h2("2.2 Automation in accounting practice")
    r.p(
        "Januszewski and Kujawski surveyed 24 Polish accounting firms at the end of 2023 and reported that roughly "
        "70% of client documents arrive electronically while close to 80% of paper documents still require OCR "
        "scanning, illustrating that document intake remains a major manual activity [1]. A systematic review of "
        "AI and robotic process automation (RPA) in auditing and accounting, covering 2016–2022, groups benefits "
        "into monetary, reporting-quality, operational and customer categories and challenges into ethical, "
        "regulatory, societal and technical categories, and notes that practitioners remain cautious because of "
        "job-loss and trust concerns [2]. Huang and Vasarhelyi propose a framework for applying RPA in auditing, "
        "emphasising structured, rule-based tasks [3], and Kokina and Davenport discuss how AI changes audit work "
        "while professional judgement remains central [4]. Rikhardsson and Yigitbasioglu find that business "
        "intelligence and analytics are under-connected with management-accounting practice [5]."
    )
    r.p(
        "Together these studies support three design principles for CAWise: automate structured, repetitive "
        "steps; keep a professional in the loop for judgement; and make the state of work visible."
    )
    r.h2("2.3 Document understanding")
    r.p(
        "Document-understanding research moved from template-based OCR to models that jointly use text and "
        "layout. LayoutLM pre-trains on text and 2-D position to extract fields from forms and receipts [6], and "
        "Donut performs OCR-free document understanding with an end-to-end transformer [7]. Current multimodal "
        "language models, such as those available through the Google Gemini API, accept PDF and image input and "
        "can return output conforming to a JSON schema [18], which allows category-specific extraction (for "
        "example PAN, GSTIN, assessment year or bank balances) without training a custom model. The trade-off is "
        "that outputs are probabilistic and must be validated."
    )
    r.h2("2.4 Conversational AI and professional assistants")
    r.p(
        "Retrieval-augmented generation grounds a model’s answer in retrieved documents [8]. ReAct interleaves "
        "reasoning with actions such as tool calls [9], and Toolformer shows that language models can learn when "
        "to call external tools [17]. For a practice assistant, the relevant pattern is function calling over the "
        "firm’s own records: the model selects read-only tools (for example, list overdue tasks), the application "
        "executes them with the user’s permissions, and the model composes an answer from the results. Surveys "
        "of hallucination in natural-language generation [10] motivate restricting factual answers to tool output "
        "and labelling AI content clearly."
    )
    r.h2("2.5 Existing solution categories")
    r.table(
        ["Category", "Typical strengths", "Limitations for a CA practice"],
        [
            ["Spreadsheets and messaging apps", "Flexible, familiar, no cost", "No linkage between client, deadline, document and fee; manual reminders; no access control or audit trail"],
            ["Accounting / ledger software", "Strong bookkeeping, GST-ready invoicing for the business itself", "Designed for one entity’s books, not for managing a portfolio of client engagements and statutory deadlines"],
            ["Return-filing utilities", "Prepare and file specific returns", "Task-specific; do not provide firm-wide workload, documents or billing"],
            ["Generic task / project tools", "Assignments, boards, reminders", "No knowledge of PAN/GSTIN, financial years, statutory due dates, SAC codes or GST invoicing"],
            ["Practice-management platforms", "Client records, workflows, billing in one place", "Many are built for other jurisdictions; India-specific compliance calendars and AI assistance vary; not independently evaluated here"],
            ["Standalone AI tools (chat, OCR)", "Powerful general extraction and Q&A", "Not grounded in firm records; copying client data into external tools raises privacy concerns"],
        ],
        "Qualitative comparison of existing solution categories.",
        widths=[3.9, 5.0, 6.7],
    )
    r.p(
        "The comparison is qualitative and based on the general characteristics of each category; it is not a "
        "benchmark of specific products."
    )
    r.h2("2.6 Identified gap")
    r.p(
        "The literature demonstrates value in automating individual activities — document capture, RPA, "
        "analytics — but these are usually studied in isolation [1]–[5]. The gap addressed by CAWise is an "
        "**integrated, India-specific, client-centred workspace** in which (a) compliance deadlines are derived "
        "from engagements and shown on a calendar without duplicate records, (b) document extraction feeds a "
        "human verification step and PAN/GSTIN cross-checks against the client master, and (c) an assistant "
        "answers practice questions only from the firm’s own data and never writes records."
    )
    r.h2("2.7 Positioning and design consequences")
    r.p(
        "CAWise does not claim novel AI models. Its contribution is the integration and the engineering "
        "discipline around it: single ownership of every record, derived (not stored) states such as “overdue”, "
        "an AI provider abstraction with a deterministic fallback, and conservative human-in-the-loop policies. "
        "These consequences shape the requirements in Chapter 3."
    )


def chapter3(r):
    r.chapter(3, "Requirements Specification and Acceptance Criteria")
    r.h2("3.1 Actors and use cases")
    r.p(
        "**Admin (partner)** manages users, the firm profile, the service catalogue and compliance types, and has "
        "full access. **Manager** manages clients, engagements, tasks, documents and invoices. **Staff** view "
        "clients, work on their assigned tasks and upload documents. Key use cases are: onboard a client; create "
        "an engagement for a financial year; generate and track compliance tasks; upload and verify documents; "
        "raise a GST invoice and record payments; ask the assistant about deadlines, clients or receivables; and "
        "review dashboards and reports."
    )
    r.h2("3.2 Functional requirements")
    r.p("Status values: **Implemented (UI)** – present in the Phase 1A front end with demo data; **Implemented (API)** – present in the Phase 1B FastAPI back end; **Designed** – specified in the architecture, not yet built. The front end is not yet connected to the API.")
    r.table(
        ["ID", "Requirement", "Status"],
        [
            ["FR-01", "Application shell with grouped navigation, global search, notifications and user menu on every page", "Implemented (UI)"],
            ["FR-02", "Dashboard with KPIs, revenue trend, task completion, upcoming deadlines, activity and AI insights", "Implemented (UI); client and task counts implemented (API)"],
            ["FR-03", "Client list with search, status/entity/manager filters and masked PAN/GSTIN", "Implemented (UI)"],
            ["FR-04", "Client profile with Overview, Engagements, Tasks, Documents and Invoices tabs", "Implemented (UI)"],
            ["FR-05", "Create/edit clients with PAN/GSTIN format validation and persistence", "Implemented (UI validation; API with validation and MySQL persistence)"],
            ["FR-06", "Service catalogue and engagements (client × service × financial year)", "Implemented (UI); persistence designed"],
            ["FR-07", "Tasks in list and board views; overdue derived from due date and status", "Implemented (UI); CRUD, status change and overdue filter implemented (API)"],
            ["FR-08", "Automatic generation of statutory compliance tasks from active engagements", "Designed"],
            ["FR-09", "Calendar projected from task and invoice due dates (no separate event store)", "Implemented (UI)"],
            ["FR-10", "Document upload, categorisation and verification workflow", "UI implemented; storage designed"],
            ["FR-11", "AI extraction of document fields with PAN/GSTIN cross-check and human verification", "UI with sample results; Gemini integration designed"],
            ["FR-12", "GST invoices with CGST+SGST or IGST, sequential FY numbering and payment tracking", "Preview UI implemented; issuing/payments designed"],
            ["FR-13", "AI assistant answering from firm data via read-only tools", "Chat UI + rule-based demo responder; Gemini tools designed"],
            ["FR-14", "Notifications for assignments, due dates, AI results and payments", "In-memory UI implemented; event generation designed"],
            ["FR-15", "Reports (revenue, receivables aging, compliance status, staff productivity) with CSV export", "Implemented (UI, real CSV export of demo data)"],
            ["FR-16", "JWT login, role-based access and user management", "Designed (settings UI present)"],
        ],
        "Functional requirements and implementation status.",
        widths=[1.5, 9.6, 4.5],
    )
    r.h2("3.3 Non-functional requirements")
    r.table(
        ["Quality", "Requirement", "Acceptance criterion"],
        [
            ["Usability & visual quality", "One design system (navy sidebar, indigo accent, violet only for AI); consistent page headers", "Every route uses AppShell and PageHeader; shared components only"],
            ["Responsiveness", "Usable on desktop and mobile", "No horizontal overflow at 1440 px and 390 px"],
            ["Reliability", "No runtime errors during navigation", "0 console errors/warnings across all routes"],
            ["Maintainability", "Typed, linted, modular code", "0 TypeScript and lint errors; feature folders mirror back-end modules"],
            ["Performance", "Fast first render", "Route code-splitting; FCP measured per route"],
            ["Honesty of demo", "Never imply a backend that does not exist", "Demo-data badge on every page; preview-only messages on backend actions"],
            ["Security & privacy", "Secrets in environment variables; masked identifiers; AI key server-side", "Design review; no secrets in source"],
            ["AI safety", "Human verification; app usable without AI", "AI never sets verification status; mock provider fallback (designed)"],
        ],
        "Non-functional requirements.",
        widths=[3.3, 6.4, 5.9],
    )
    r.h2("3.4 Software and hardware requirements")
    r.table(
        ["Item", "Requirement / version used"],
        [
            ["Client", "Modern Chromium, Firefox or Safari browser; 390 px minimum width"],
            ["Front end (implemented)", "Node.js ≥ 20.19 (developed on 24.18), npm 11; React 19.3, TypeScript 7.0, Vite 7.3, Tailwind CSS 4.3, React Router 8.5, Recharts 3.11"],
            ["Back end (implemented)", "Python ≥ 3.11 (developed on 3.14.6); FastAPI 0.165, Uvicorn 0.54, SQLAlchemy 2.1, Pydantic 2.14, PyMySQL 1.2, Alembic 1.20; pytest 9 + httpx for API tests"],
            ["Database (implemented)", "MySQL 8.0 (developed on 8.0.46) with Alembic migrations; separate test database"],
            ["AI (designed)", "Google Gemini API (backend-managed key); mock provider for offline use"],
            ["Development machine", "Windows 11, Microsoft Edge for automated browser checks"],
        ],
        "Software and hardware requirements.",
        widths=[4.2, 11.4],
    )
    r.h2("3.5 Data requirements")
    r.p(
        "Clients carry a legal name, constitution (entity type), PAN (unique), optional GSTIN that must embed the "
        "PAN, GST state code, contact details, status and relationship manager. Engagements are unique per client, "
        "service and financial year. Tasks reference a client and optionally an engagement and a compliance type "
        "with a period (for example 2026-10, 2026-Q3 or FY2025-26). Documents carry category, verification status "
        "and AI fields. Invoices hold line items with SAC codes and GST rates, tax totals and payments. Money is "
        "stored as fixed-point decimals; “overdue” is always derived and never stored."
    )
    r.h2("3.6 API and interface requirements")
    r.p(
        "The designed REST API uses the base path `/api`, JSON bodies, a common pagination envelope "
        "(`items`, `total`, `page`, `size`), a single JSON error envelope (`code`, `message`, field-level "
        "`details`) that serves the same purpose as RFC 9457 problem details [16], and JWT bearer authentication "
        "[15]. It documents 82 endpoints across authentication, users, clients, services, engagements, tasks, "
        "compliance types, calendar, documents, invoices, payments, assistant, dashboard, notifications, reports "
        "and settings (Appendix B). Thirteen of them — health, clients, tasks and the dashboard summary — are "
        "implemented in Phase 1B and documented automatically by FastAPI’s OpenAPI schema (Swagger UI at `/docs`). "
        "The front end still reads typed demonstration data whose shapes mirror these contracts."
    )
    r.h2("3.7 Security, privacy and access control")
    r.table(
        ["Capability", "Admin", "Manager", "Staff"],
        [
            ["Users, firm profile, service catalogue, compliance types", "Yes", "—", "—"],
            ["Create/edit clients", "Yes", "Yes", "View"],
            ["Engagements; create/assign tasks", "Yes", "Yes", "—"],
            ["Update task status / comment", "Yes", "Yes", "Own tasks"],
            ["Upload documents / request AI analysis", "Yes", "Yes", "Yes"],
            ["Verify or reject documents", "Yes", "Yes", "—"],
            ["Invoices, payments, reports", "Yes", "Yes", "—"],
            ["AI assistant", "Yes", "Yes", "Yes (no billing tools)"],
        ],
        "Designed role-permission matrix.",
        widths=[8.2, 2.2, 2.2, 3.0],
    )
    r.p(
        "Additional requirements: bcrypt password hashing; HS256-signed tokens; server-side authorisation as the "
        "source of truth; upload type and size validation; masking of identifiers in lists; protection against "
        "the OWASP Top 10 risk categories [19]."
    )
    r.h2("3.8 Usability and accessibility")
    r.p(
        "The interface follows established usability heuristics — visibility of system status, consistency, error "
        "prevention and recognition rather than recall [20] — and targets WCAG 2.2 practices such as visible focus "
        "indicators, keyboard-operable menus and dialogs, labelled icon buttons and colour that is never the only "
        "carrier of meaning [21]. The chart palette was checked with a colour-vision-deficiency validator (Chapter 5)."
    )
    r.h2("3.9 Acceptance matrix")
    r.table(
        ["Objective", "Acceptance evidence", "Status in this submission"],
        [
            ["O1", "Chapter 2 comparison and gap", "Addressed"],
            ["O2", "PROJECT_STRUCTURE.md and IMPLEMENTATION_PLAN.md; Chapters 3–4", "Designed and documented"],
            ["O3", "Phase 1A front end; tests, build and browser sweep (Chapters 5–7)", "Achieved for the front end with demo data"],
            ["O4", "Running API, database and authentication", "Partially achieved: FastAPI + MySQL for clients, tasks and dashboard (Phase 1B); authentication and other modules pending (Phases 2–7)"],
            ["O5", "Live Gemini extraction and tool-based assistant", "UX prototyped; integration not yet implemented (Phases 6, 8)"],
        ],
        "Objective-to-evidence acceptance matrix.",
        widths=[2.2, 8.0, 5.4],
    )
