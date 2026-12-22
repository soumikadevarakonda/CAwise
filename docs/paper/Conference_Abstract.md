# Short Abstract (≈150 words)

**An Intelligent Document Processing Framework for Automated Information Extraction and Validation in Chartered Accountant Workflows**

Soumika Devarakonda — Department of CSE, KL University, India

Chartered Accountant (CA) firms manually transcribe invoices and receipts into accounting and GST workflows, a slow
and error-prone step. OCR recovers text but not meaning, while large language models (LLMs) map text to fields but
can produce unsupported values. We propose a hybrid framework that combines OCR, schema-guided LLM extraction,
deterministic GST-aware validation and risk-based human-in-the-loop verification for nine invoice fields. We
formalise a validation function covering required fields, formats, tax arithmetic and the CGST/SGST–IGST rule, and a
routing rule that sends failed or low-confidence records to field-level review while others receive one-step
confirmation; no record is finalised without a reviewer. The design integrates with the CAWise practice-management
platform, whose review interface is prototyped. We define a reproducible protocol comparing OCR with rules, OCR with
an LLM and the full pipeline using field-level F1, exact-match accuracy, schema validity, review rate and processing
time. Experiments are proposed; no results are reported.

**Keywords:** intelligent document processing, OCR, large language models, human-in-the-loop, GST invoices
