# Demo data (Phase 1A only)

Everything in this folder is **static, fictional sample data** used to preview the CAWise UI
before the Spring Boot backend exists. Names, PAN/GSTIN values and amounts are made up and only
follow the official formats.

Rules:
- Pages read demo data only through these modules, never inline.
- Derived views (calendar, dashboard counts, client workspace tabs) are computed from the same
  source arrays — mirroring the module ownership rules in `PROJECT_STRUCTURE.md` §6.
- When a module's API is built (Phase 2+), its demo file is replaced by `features/<module>/api.ts`
  + React Query hooks and then deleted.
