# Experiments and Evidence Still Required

The paper is a **framework proposal**. No results are reported and Table IV is intentionally empty. To turn it into
an empirical paper, the following work is required. Nothing below has been done yet.

## 1. Implementation (prerequisite)

| Component | What to build | Evidence to collect |
|---|---|---|
| Document upload & storage | FastAPI endpoint, file storage, `documents` table (Alembic migration) | API tests; screenshot |
| Preprocessing + OCR | Tesseract via Python wrapper (check that native binaries load under Windows Smart App Control) | OCR output samples; character error rate on a small labelled set |
| Classification | Invoice / receipt / other | Confusion matrix on test split |
| LLM extraction | Pydantic schema for the nine fields; schema-constrained calls; response parser | Schema validity rate; logged prompts with model name + version |
| Validation rules | `R_req`, `R_fmt`, `R_tax`, `R_gst` as pure functions | Unit tests (positive and negative cases for every rule) |
| Routing | ρ(r) with configurable τ | Threshold sweep on the validation split |
| Review UI | Editable fields, preview, approve action, correction log | Usability walkthrough; screenshots |

## 2. Dataset

- [ ] Generate synthetic GST invoices (fictional vendors, format-valid GSTINs, intra- and inter-state cases, varied layouts, scan-quality degradations).
- [ ] Collect consented, anonymised real invoices/receipts; record consent and anonymisation steps.
- [ ] Download SROIE and CORD; map their labels to the nine-field schema (document the mapping; GST fields absent).
- [ ] Inject controlled inconsistencies in a subset (wrong total, wrong tax split, malformed GSTIN, missing field) for RQ2.
- [ ] Split train/validation/test by layout family to avoid leakage; freeze the test split.
- [ ] Record final counts per source, layout family and scan quality → fill the [TO CONFIRM] in §VII-A.

## 3. Annotation

- [ ] Written annotation guidelines (normalisation of dates, amounts, names).
- [ ] Two independent annotators; per-field Cohen's κ; adjudication log.

## 4. Experiments (fill Table IV)

| Run | Configuration | Metrics |
|---|---|---|
| E1 | B1 OCR + rules | P, R, F1 per field and micro-averaged; EMA; processing time |
| E2 | B2 OCR + LLM | E1 metrics + schema validity rate |
| E3 | P proposed (before human review) | E2 metrics + error-detection rate + review rate |
| E4 | P proposed (after human review) | Residual error rate; reviewer time per document |
| E5 | Ablations | Without coordinates in the prompt; without each rule; τ sweep |
| E6 | Multimodal alternative | Image sent directly to the LLM instead of OCR text |

For every run record: model name and version, prompt text, OCR engine version and settings, hardware, date,
number of documents, and 95% bootstrap confidence intervals. Keep raw predictions so results can be re-scored.

## 5. Reviewer study (RQ3)

- [ ] Participants (practitioners or trained students), consent, task instructions.
- [ ] Balanced sample of routed and non-routed records; timing; error rate after review.

## 6. Figures that may be added only after experiments

Charts must come from real data: per-field F1 bar chart, review rate vs. τ curve, processing-time distribution.
None are included now by design.

## 7. Evidence that exists today

- CAWise front-end prototype of the document and "AI document intelligence" screens (fictional sample data).
- FastAPI + MySQL backend for clients, tasks and dashboard (no document or AI modules).
- Architecture/design documents: `PROJECT_STRUCTURE.md`, `IMPLEMENTATION_PLAN.md`.
