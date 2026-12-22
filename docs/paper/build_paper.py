"""Builds the CAWise IDP research paper (DOCX). Run from docs/paper:  python build_paper.py
Then: powershell -ExecutionPolicy Bypass -File export_pdf.ps1
"""
from docx.shared import Cm, Inches

from ieee import Paper

REFS = {
    "januszewski2024": "A. Januszewski and J. Kujawski, “Process automation in accounting firms. A survey insight from practice in Poland,” in *Proc. 32nd Int. Conf. Information Systems Development (ISD 2024)*, Gdańsk, Poland, 2024, doi: 10.62036/ISD.2024.91.",
    "huangvas2019": "F. Huang and M. A. Vasarhelyi, “Applying robotic process automation (RPA) in auditing: A framework,” *Int. J. Accounting Information Systems*, vol. 35, Art. no. 100433, 2019.",
    "cgst": "Government of India, *Central Goods and Services Tax Rules, 2017*, Rule 46 (Tax invoice).",
    "smith2007": "R. Smith, “An overview of the Tesseract OCR engine,” in *Proc. 9th Int. Conf. Document Analysis and Recognition (ICDAR)*, Curitiba, Brazil, 2007, pp. 629–633.",
    "katti2018": "A. R. Katti, C. Reisswig, C. Guder, S. Brarda, S. Bickel, J. Höhne, and J. B. Faddoul, “Chargrid: Towards understanding 2D documents,” in *Proc. Conf. Empirical Methods in Natural Language Processing (EMNLP)*, Brussels, Belgium, 2018, pp. 4459–4469, doi: 10.18653/v1/D18-1476.",
    "xu2020": "Y. Xu, M. Li, L. Cui, S. Huang, F. Wei, and M. Zhou, “LayoutLM: Pre-training of text and layout for document image understanding,” in *Proc. 26th ACM SIGKDD Int. Conf. Knowledge Discovery & Data Mining*, 2020, pp. 1192–1200, doi: 10.1145/3394486.3403172.",
    "huang2022": "Y. Huang, T. Lv, L. Cui, Y. Lu, and F. Wei, “LayoutLMv3: Pre-training for document AI with unified text and image masking,” in *Proc. 30th ACM Int. Conf. Multimedia (MM ’22)*, Lisboa, Portugal, 2022, doi: 10.1145/3503161.3548112.",
    "kim2022": "G. Kim *et al.*, “OCR-free document understanding transformer,” in *Proc. European Conf. Computer Vision (ECCV)*, 2022; arXiv:2111.15664.",
    "jaume2019": "G. Jaume, H. K. Ekenel, and J.-P. Thiran, “FUNSD: A dataset for form understanding in noisy scanned documents,” in *Proc. Int. Conf. Document Analysis and Recognition Workshops (ICDARW)*, Sydney, Australia, 2019, doi: 10.1109/ICDARW.2019.10029.",
    "huang2019": "Z. Huang *et al.*, “ICDAR2019 competition on scanned receipt OCR and information extraction,” in *Proc. Int. Conf. Document Analysis and Recognition (ICDAR)*, Sydney, Australia, 2019, doi: 10.1109/ICDAR.2019.00244.",
    "park2019": "S. Park, S. Shin, B. Lee, J. Lee, J. Surh, M. Seo, and H. Lee, “CORD: A consolidated receipt dataset for post-OCR parsing,” in *Workshop on Document Intelligence at NeurIPS*, 2019.",
    "brown2020": "T. B. Brown *et al.*, “Language models are few-shot learners,” in *Advances in Neural Information Processing Systems*, vol. 33, 2020, pp. 1877–1901.",
    "gemini": "Google, “Structured output,” *Gemini API documentation*, ai.google.dev. [TO CONFIRM: access date]",
    "ji2023": "Z. Ji *et al.*, “Survey of hallucination in natural language generation,” *ACM Computing Surveys*, vol. 55, no. 12, Art. no. 248, 2023, doi: 10.1145/3571730.",
    "mosqueira2023": "E. Mosqueira-Rey, E. Hernández-Pereira, D. Alonso-Ríos, J. Bobes-Bascarán, and Á. Fernández-Leal, “Human-in-the-loop machine learning: A state of the art,” *Artificial Intelligence Review*, vol. 56, no. 4, pp. 3005–3054, 2023, doi: 10.1007/s10462-022-10246-w.",
    "manning2008": "C. D. Manning, P. Raghavan, and H. Schütze, *Introduction to Information Retrieval*. Cambridge, U.K.: Cambridge Univ. Press, 2008.",
    "cohen1960": "J. Cohen, “A coefficient of agreement for nominal scales,” *Educational and Psychological Measurement*, vol. 20, no. 1, pp. 37–46, 1960.",
    "efron1993": "B. Efron and R. J. Tibshirani, *An Introduction to the Bootstrap*. New York, NY, USA: Chapman & Hall, 1993.",
    "dpdp": "Government of India, *The Digital Personal Data Protection Act, 2023* (No. 22 of 2023).",
}
ORDER: list[str] = []


def c(*keys):
    """IEEE citation numbered by first appearance."""
    nums = []
    for k in keys:
        assert k in REFS, k
        if k not in ORDER:
            ORDER.append(k)
        nums.append(ORDER.index(k) + 1)
    nums.sort()
    if len(nums) > 2 and nums == list(range(nums[0], nums[-1] + 1)):
        return f"[{nums[0]}]–[{nums[-1]}]"
    return ", ".join(f"[{n}]" for n in nums)


FIG = "figures/"
P = Paper("CAWise · Intelligent Document Processing for Chartered Accountant Workflows · Preprint")
d = P.doc

# =========================================================================== title (one column)
P.title(
    "An Intelligent Document Processing Framework for Automated Information Extraction and Validation in Chartered Accountant Workflows",
    "Soumika Devarakonda",
    ["Department of Computer Science and Engineering", "Koneru Lakshmaiah Education Foundation (KL University), Vaddeswaram, Andhra Pradesh, India"],
    "Framework paper: the architecture and evaluation protocol are proposed; no experimental results are reported.",
)
P.two_columns()

P.abstract(
    "Chartered Accountant (CA) practices transcribe large volumes of invoices and receipts into accounting and tax workflows, a step that is "
    "slow and error-prone when done manually. Optical character recognition (OCR) alone recovers text but not meaning, while large language "
    "models (LLMs) can map text to fields but may produce fluent yet unsupported values. This paper proposes a hybrid intelligent document "
    "processing (IDP) framework for CA workflows that combines OCR, schema-guided LLM extraction, deterministic accounting validation and "
    "risk-based human-in-the-loop verification. The framework extracts nine invoice fields required for Indian Goods and Services Tax (GST) "
    "work, checks them with format and arithmetic rules, and routes each record either to one-step confirmation or to field-level review; "
    "no financial record is finalised without a named reviewer. We formalise the validation and routing functions, describe the integration "
    "with the CAWise practice-management platform, and define a reproducible evaluation protocol comparing OCR with rules, OCR with an LLM, "
    "and the full hybrid pipeline using field-level precision, recall and F1-score, exact-match accuracy, schema validity, review rate and "
    "processing time. The framework is presented as a design with a user-interface prototype; experiments are specified but not yet executed, "
    "and result tables are deliberately left empty.",
    "Intelligent document processing, optical character recognition, large language models, information extraction, human-in-the-loop, invoice processing, GST, accounting automation",
)

# =========================================================================== I. Introduction
P.section("Introduction")
P.para(
    "Accounting work begins with documents. A CA firm receives purchase and sales invoices, expense receipts and bank documents from many "
    "clients, and the values on those documents feed bookkeeping, GST returns and audit working papers. A survey of accounting firms reports "
    "that a large share of incoming documents is already electronic, yet most paper documents still require OCR before their contents can be "
    f"used {c('januszewski2024')}. Automating such rule-based clerical steps is an established goal in accounting and auditing practice "
    f"{c('huangvas2019')}, but the cost of an error is high: a single mistyped GSTIN or tax amount can propagate into a statutory return."
)
P.para(
    "Two families of techniques address the problem. Classical OCR pipelines convert images to text and then apply templates or regular "
    "expressions, which works well for fixed layouts but degrades when vendors use different invoice designs. Recent LLMs can read noisy text "
    "and return structured fields with little task-specific engineering, but their outputs are probabilistic and can contain values that do "
    "not appear in the document. For financial records, neither approach is acceptable on its own without verification."
)
P.para(
    "This paper proposes a hybrid framework that assigns each concern to the technique best suited to it: OCR for text recovery, a "
    "schema-guided LLM for mapping text to fields, deterministic rules for checks that can be stated exactly (formats, tax arithmetic, "
    "statutory constraints), and a human reviewer for final acceptance. The contributions are:"
)
P.bullets([
    "a layered IDP architecture for invoices and receipts in Indian CA workflows, with explicit validation and human-review paths (Section IV);",
    "a formal validation function for GST invoice fields and a risk-routing rule that decides the depth of human review (Sections IV-C, IV-D);",
    "an integration design with the CAWise practice-management platform, stating clearly what is implemented and what is proposed (Section VI);",
    "a reproducible evaluation protocol with baselines, metrics and empty result templates for future experiments (Section VII).",
])

# =========================================================================== II. Related work
P.section("Related Work")
P.subsection("OCR and Layout-Aware Document Understanding")
P.para(
    f"Tesseract popularised open-source line-based OCR {c('smith2007')}. Later work treated documents as two-dimensional objects: Chargrid "
    f"encodes a page as a character grid and was evaluated on invoice field extraction {c('katti2018')}, while LayoutLM and its successors "
    f"pre-train transformers jointly on text and layout, with LayoutLMv3 adding unified text and image masking {c('xu2020', 'huang2022')}. "
    f"Donut removes the external OCR step and reads the image end to end {c('kim2022')}. Public datasets such as FUNSD for forms, SROIE and "
    f"CORD for receipts have made key-information extraction measurable {c('jaume2019', 'huang2019', 'park2019')}; the SROIE organisers noted "
    "that key-information extraction remained difficult relative to text recognition."
)
P.subsection("LLM-Based Information Extraction")
P.para(
    f"Large language models can perform extraction from instructions and a few examples without task-specific training {c('brown2020')}. "
    "Current model APIs can additionally constrain responses to a JSON schema, which makes outputs machine-parseable "
    f"{c('gemini')}. Schema compliance, however, guarantees structure, not truth: surveys of hallucination in natural-language generation "
    f"document outputs that are fluent but unsupported by the source {c('ji2023')}. Extraction systems therefore need independent checks."
)
P.subsection("Validation and Human-in-the-Loop Systems")
P.para(
    "Human-in-the-loop machine learning covers settings in which people supervise, correct or teach a model, ranging from active learning to "
    f"interactive machine learning and machine teaching {c('mosqueira2023')}. In accounting, statutory rules also provide a strong, "
    f"inexpensive signal: Rule 46 of the CGST Rules prescribes the particulars of a tax invoice {c('cgst')}, so missing or inconsistent "
    "particulars can be detected deterministically before a human looks at the record."
)

# =========================================================================== III. Problem
P.section("Problem Statement and Research Gap")
P.para(
    "Table I summarises the difficulties of manual and template-based processing observed in CA document handling. The common thread is that "
    "errors are discovered late — during return preparation or audit — rather than at the point of entry."
)
P.table(
    "Challenges in Traditional Accounting Document Processing",
    ["Activity", "Typical error", "Impact"],
    [
        ["Manual data entry", "Transposed digits in amounts, GSTIN or invoice number", "Wrong input-tax credit; reconciliation mismatches"],
        ["Template OCR", "Fields missed when the vendor layout changes", "Silent gaps; repeated template maintenance"],
        ["Tax split", "CGST/SGST used instead of IGST (or vice versa)", "Incorrect tax liability in returns"],
        ["Arithmetic", "Total ≠ taxable value + taxes", "Discrepancies found only at review or audit"],
        ["Duplicates", "Same invoice entered twice", "Overstated expenses or credit"],
        ["Traceability", "No link between value and source document", "Slow audit; weak evidence trail"],
    ],
    [2.1, 3.3, 3.3],
)
P.para(
    "**Problem statement.** Given a scanned or digital invoice or receipt, produce a structured record of the fields needed for accounting "
    "and GST work such that (i) every value is either verified by rules and confirmed by a person, or explicitly corrected by a person; "
    "(ii) uncertain or inconsistent records are surfaced for review instead of being silently accepted; and (iii) the review effort is "
    "concentrated on records that need it."
)
P.para(
    "**Research gap.** Prior work evaluates text recognition and field extraction largely as model-centred tasks on public receipt and form "
    f"datasets {c('huang2019', 'park2019', 'jaume2019')}. Less attention has been paid to the surrounding process in a professional setting: "
    "domain validation specific to Indian GST invoices, routing policies that decide how much human effort a record needs, and integration "
    "with the downstream practice workflow. We study three questions:"
)
P.bullets([
    "**RQ1:** Does adding schema-guided LLM extraction to OCR improve field-level accuracy over OCR with rules on heterogeneous CA invoices?",
    "**RQ2:** How many extraction errors that would otherwise reach the verified record are caught by deterministic validation?",
    "**RQ3:** Can risk-based routing reduce reviewer effort while keeping the error rate of verified records near zero?",
])

# =========================================================================== IV. Framework
P.section("Proposed Framework")
P.subsection("Design Principles")
P.bullets([
    "**Separation of concerns:** recognition, interpretation, validation and acceptance are distinct stages with inspectable outputs.",
    "**Deterministic where possible:** anything that can be checked exactly (format, arithmetic, statutory rules) is checked by code, not by a model.",
    "**Human authority:** the system proposes; a named reviewer disposes. Confidence affects review depth, never whether review happens.",
    "**Traceability:** every verified value keeps a link to the source document, the extracted value and any correction.",
])
P.para(
    "Fig. 1 shows the resulting six-layer architecture and Table II lists its components together with their implementation status in CAWise."
)
P.one_column()
P.figure(FIG + "fig1_architecture.png",
         "Overall architecture of the proposed framework. Documents pass through input, processing, AI extraction and validation layers. "
         "Records that fail validation or carry low confidence are routed to detailed review; others receive quick confirmation. "
         "Corrections are logged and feed prompt and rule refinement.", Inches(7.0))
P.table(
    "Functional Components of the Proposed Framework",
    ["Module", "Input", "Processing", "Output", "Status in CAWise"],
    [
        ["Ingestion", "PDF/JPG/PNG file, client", "Type and size check, checksum for duplicates", "Stored file + metadata", "Upload UI prototype; storage proposed"],
        ["Preprocessing", "Page image", "Deskew, denoise, binarise, page split", "Normalised image", "Proposed"],
        ["OCR", "Normalised image", "Text recognition with word boxes", "Tokens with coordinates", "Proposed"],
        ["Classification", "OCR text", "Invoice / receipt / other", "Document type", "Proposed"],
        ["LLM extraction", "OCR text, schema, rules", "Schema-guided prompting; JSON parsing", "Field values ŷ_{k}, confidence c_{k}", "Proposed (provider design documented)"],
        ["Validation", "JSON record, client master", "Required, format, tax and GST-state rules (Eqs. 1–3)", "V(r), list of violations", "Proposed"],
        ["Routing", "V(r), c_{k}", "Risk rule ρ(r) (Eq. 4)", "Quick / detailed review", "Proposed"],
        ["Review UI", "Record, document preview, flags", "Confirm or correct fields", "Verified record, correction log", "UI prototype with sample data"],
        ["Integration", "Verified record", "Link to client, document and task", "Status in document management", "UI prototype; backend proposed"],
    ],
    [2.3, 3.0, 4.4, 3.3, 4.6],
)
P.two_columns()

P.subsection("Extraction Schema")
P.para(
    "For invoices the target schema contains nine fields: invoice number, invoice date, vendor name, vendor GSTIN, taxable amount, CGST, "
    "SGST, IGST and total amount. These are a subset of the particulars that Rule 46 requires on a tax invoice "
    f"{c('cgst')} and the values a CA needs for purchase registers and GST reconciliation. Receipts use the same schema with GST fields "
    "allowed to be empty. Dates are normalised to ISO 8601 and amounts to two-decimal numbers. Fig. 3 illustrates the transformation from a "
    "scanned page to structured JSON with fictional values."
)

P.subsection("Validation Function")
P.para(
    "Let a record r contain the fields above, with taxable amount A, taxes C (CGST), S (SGST), I (IGST) and total T. Let s_{v} be the state "
    "code of the vendor (the first two digits of the GSTIN) and s_{p} the place of supply (the client’s state). The tax-arithmetic rule allows a "
    "small rounding tolerance ε (for example ₹1):"
)
r = P.r
P.equation([r("|"), r("T"), r("−"), r("("), r("A"), r("+"), r("C"), r("+"), r("S"), r("+"), r("I"), r(")"), r("|"), r("≤"), r("ε")])
P.para(
    "The GST-state rule requires intra-state supplies to split tax equally between CGST and SGST and inter-state supplies to use IGST only:",
)
P.equation([
    P.sub([r("R")], [r("gst", False)]), r("("), r("r"), r(")"), r("="),
    P.cases([
        [r("C"), r("="), r("S"), r("∧"), r("I"), r("="), r("0"), r(",  "), r("if ", False), P.sub([r("s")], [r("v")]), r("="), P.sub([r("s")], [r("p")])],
        [r("C"), r("="), r("S"), r("="), r("0"), r(",  "), r("otherwise", False)],
    ]),
])
P.para(
    "With R_{req} (all required fields present), R_{fmt} (GSTIN, date and amount formats) and R_{tax} (Eq. 1 holding), the record-level validation "
    "function is the conjunction"
)
P.equation([
    r("V"), r("("), r("r"), r(")"), r("="),
    P.sub([r("R")], [r("req", False)]), r("∧"), P.sub([r("R")], [r("fmt", False)]), r("∧"),
    P.sub([r("R")], [r("tax", False)]), r("∧"), P.sub([r("R")], [r("gst", False)]),
])
P.para(
    "where each term evaluates to 1 when satisfied and 0 otherwise, and every failed term is reported with the affected fields so the "
    "reviewer sees *why* a record was flagged."
)
P.subsection("Risk-Based Routing")
P.para(
    "Each extracted field k carries a confidence c_{k} ∈ [0, 1] (for example the model’s token-level probability or a calibrated score). A record "
    "is routed to detailed review when validation fails or any field is uncertain, given a threshold τ chosen on validation data:"
)
P.equation([
    r("ρ"), r("("), r("r"), r(")"), r("="),
    P.cases([
        [r("1"), r(",  "), r("if ", False), r("V"), r("("), r("r"), r(")"), r("="), r("0"), r(" ∨ "),
         P.sub([r("min", False)], [r("k")]), P.sub([r("c")], [r("k")]), r("<"), r("τ")],
        [r("0"), r(",  "), r("otherwise", False)],
    ]),
])
P.para(
    "Records with ρ(r) = 0 still require a reviewer’s confirmation, but in a single action; records with ρ(r) = 1 open a field-level "
    "correction view with violations highlighted (Fig. 4)."
)
P.para(
    "Table III positions the hybrid design against the two simpler approaches that serve as baselines in Section VII."
)
P.table(
    "Comparison of Document Processing Approaches (Qualitative)",
    ["Aspect", "OCR + rules", "OCR + LLM", "Proposed hybrid"],
    [
        ["Layout variation", "Low tolerance", "High tolerance", "High tolerance"],
        ["Field semantics", "Templates / regex", "Learned from text", "Learned + schema-constrained"],
        ["Structured output", "By construction", "Requires parsing", "Schema-validated"],
        ["Unsupported values", "Rare", "Possible", "Flagged by rules"],
        ["Domain checks", "Ad hoc", "None by default", "Explicit V(r)"],
        ["Human oversight", "Manual re-check", "Not built in", "Risk-based, mandatory"],
        ["Traceability", "Partial", "Partial", "Source link + correction log"],
    ],
    [2.1, 2.1, 2.1, 2.4],
    note="Qualitative comparison based on the characteristics of each approach; not a benchmark.",
)

# =========================================================================== V. Architecture and workflow
P.section("System Architecture and Workflow")
P.para(
    "The architecture in Fig. 1 is organised as six layers. The **input layer** accepts PDF and image files and rejects unsupported types or "
    "oversized files early. The **processing layer** normalises images and runs OCR, producing tokens with coordinates. The **AI extraction "
    "layer** classifies the document and maps tokens to the schema. The **validation layer** applies Eq. (3) and the format rules. The "
    "**human interaction layer** routes records by Eq. (4) and records reviewer decisions. The **output layer** stores verified records, links "
    "them to the CAWise document-management module and keeps a correction log."
)
P.figure(FIG + "fig2_workflow.png",
         "Document processing workflow with decision branches. Invalid files are rejected, unsupported document types go to a manual queue, "
         "and records failing validation or the confidence threshold receive detailed review before output.", Inches(2.75), framed=True)
P.para(
    "Fig. 2 gives the step-by-step workflow. Two design choices deserve comment. First, classification precedes extraction so that "
    "documents outside the schema (for example bank statements) are not forced into invoice fields. Second, both branches of the final "
    "decision converge on a human action; the difference is the depth of review, not its presence. This reflects the professional "
    "responsibility of the CA for figures that reach statutory returns."
)
P.para(
    "Fig. 3 traces one illustrative invoice through the pipeline. OCR returns text lines with normalised bounding-box coordinates, which "
    "preserve the spatial cues that separate, for example, a line-item amount from the grand total. The prompt supplies the field list, "
    "short normalisation rules (ISO dates, numeric amounts without separators) and the JSON schema; the parser rejects any response that "
    "does not conform, so malformed outputs count against the schema validity rate rather than reaching validation. Each field carries "
    "a confidence value that the routing rule uses later."
)
P.para(
    "**Failure handling.** Every stage has an explicit failure path that ends in human handling rather than silent acceptance: unreadable "
    "files are rejected at upload, OCR output below a minimum character count is treated as low quality, model time-outs or schema "
    "violations mark the record as unextracted, and any of these states places the document in the manual queue with the reason shown."
)
P.one_column()
P.figure(FIG + "fig3_extraction.png",
         "Intelligent information extraction pipeline on an illustrative invoice: (a) input document, (b) OCR tokens with normalised "
         "coordinates, (c) schema-guided LLM stage and (d) schema-valid JSON with per-field confidence. All values are fictional.", Inches(7.0))
P.two_columns()
P.figure(FIG + "fig4_hitl.png",
         "Human-in-the-loop validation model. Confidence and rule violations determine the review depth ρ(r); every verified record is "
         "approved by a named reviewer, and corrections are logged for error analysis and refinement.", Inches(2.95), framed=True)
P.para(
    "Fig. 4 isolates the human-in-the-loop model. Human verification is particularly important for financial data because errors are "
    "asymmetric: an incorrect tax amount accepted automatically can affect a client’s tax liability, whereas an extra confirmation costs "
    "seconds. The correction log serves two purposes: it is an audit trail, and it is the primary data source for improving prompts and "
    f"rules over time, in the spirit of interactive machine learning {c('mosqueira2023')}."
)

# =========================================================================== VI. Implementation
P.section("Implementation Methodology")
P.subsection("Current State of CAWise")
P.para(
    "CAWise is an individual capstone project implementing a practice-management platform for CA firms. At the time of writing, its "
    "React/TypeScript front end includes a document-management screen, an upload dialog with file-type and size validation, and an "
    "“AI document intelligence” screen that displays extracted fields, per-field confidence bars and PAN/GSTIN mismatch flags. These screens "
    "use **fictional sample data**; no OCR engine or LLM is connected. A FastAPI back end with MySQL currently provides client, task and "
    "dashboard services, but not document storage or extraction. The present paper therefore describes the extraction pipeline as a "
    "**proposed** design whose review interface has been prototyped."
)
P.subsection("Proposed Technology Choices")
P.bullets([
    "**Back end:** extend the existing FastAPI service with a document module (upload endpoint, storage behind an interface, metadata in MySQL) and an extraction module run as a background task.",
    f"**OCR:** Tesseract {c('smith2007')} through a Python wrapper as the baseline engine; a multimodal LLM that accepts images directly is evaluated as an alternative path.",
    f"**LLM extraction:** a hosted model with JSON-schema-constrained output {c('gemini')}; the schema is defined once as a Pydantic model so that the same definition validates responses and documents the API.",
    "**Validation:** pure Python functions implementing R_{req}, R_{fmt}, R_{tax} and R_{gst}, unit-tested independently of any model.",
    "**Review UI:** the existing CAWise screen, extended with editable fields, a document preview and an approve action that records the reviewer and timestamp.",
])
P.one_column()
P.figure(FIG + "fig5_dataflow.png",
         "Proposed data flow. Processes 1.0–5.0 transform an uploaded document into a verified record; data stores hold files (D1), extraction "
         "records with confidence (D2), the client master used for GSTIN and state checks (D3) and the audit/correction log (D4). Verified "
         "records are handed to CAWise document management and linked to compliance tasks.", Inches(7.0))
P.two_columns()
P.subsection("Privacy and Security Considerations")
P.para(
    "Invoices contain personal and commercial data, and India’s Digital Personal Data Protection Act, 2023 governs their processing "
    f"{c('dpdp')}. The design keeps model credentials on the server, sends documents to an external model only when the firm enables it, "
    "stores files under random names, and retains the source link for every verified value. Evaluation will use synthetic documents and "
    "documents shared with consent, with identifying details removed."
)

# =========================================================================== VII. Experiments
P.section("Experimental Design and Evaluation Metrics")
P.subsection("Dataset Preparation")
P.para(
    "The proposed corpus combines (i) synthetic Indian GST invoices generated from varied templates with fictional vendors, GSTINs that "
    "satisfy the published format, and both intra- and inter-state tax splits; (ii) consented, anonymised invoices and receipts from practice; "
    f"and (iii) the public SROIE and CORD receipt datasets {c('huang2019', 'park2019')} for comparability on receipt fields. A target of a few "
    "hundred documents, stratified by layout family, scan quality and tax regime, is planned, with a held-out test split that is never used "
    "for prompt or threshold tuning. [TO CONFIRM: final dataset size and sources]"
)
P.subsection("Annotation")
P.para(
    "Two annotators label each document independently with the nine fields using written guidelines (normalisation of dates, amounts and "
    f"names). Agreement is measured with Cohen’s κ {c('cohen1960')} per field; disagreements are adjudicated by a third person. Annotators "
    "also record intentionally injected inconsistencies in the synthetic set (wrong totals, wrong tax split, malformed GSTIN) so that the "
    "error-detection capability of the validation layer can be measured (RQ2)."
)
P.subsection("Configurations")
P.bullets([
    "**B1 — OCR + rules:** Tesseract OCR followed by regular expressions and keyword proximity heuristics for each field.",
    "**B2 — OCR + LLM:** the same OCR text given to the LLM with the JSON schema, without validation or routing.",
    "**P — Proposed:** OCR + LLM + validation (Eq. 3) + routing (Eq. 4) + human verification; measured before and after review.",
])
P.subsection("Metrics")
P.para(
    "A predicted field is correct when its normalised value equals the normalised gold value. Following standard information-retrieval "
    f"definitions {c('manning2008')}, let TP be the number of fields predicted correctly, FP the number of fields predicted with a value "
    "that is wrong or not present in the gold record, and FN the number of gold fields that were missed or predicted wrongly. Then"
)
P.equation([r("P"), r("="), P.frac([r("TP")], [r("TP"), r("+"), r("FP")])])
P.equation([r("R"), r("="), P.frac([r("TP")], [r("TP"), r("+"), r("FN")])])
P.equation([P.sub([r("F")], [r("1")]), r("="), P.frac([r("2"), r("·"), r("P"), r("·"), r("R")], [r("P"), r("+"), r("R")])])
P.para(
    "Document-level exact-match accuracy over N documents counts records in which every field is correct, with ŷ_{i} and y_{i} the predicted and "
    "gold records:"
)
P.equation([
    r("EMA", False), r("="), P.frac([r("1")], [r("N")]),
    P.nary("∑", [r("i"), r("="), r("1")], [r("N")], [r("𝟙"), r("["), P.sub([r("ŷ")], [r("i")]), r("="), P.sub([r("y")], [r("i")]), r("]")]),
])
P.para(
    "Schema validity is the fraction of model responses that parse and conform to the schema, and the review rate is the fraction of records "
    "routed to detailed review:"
)
P.equation([
    r("SVR", False), r("="), P.frac([P.sub([r("N")], [r("valid", False)])], [r("N")]), r(",   "),
    r("RR", False), r("="), P.frac([r("1")], [r("N")]), P.nary("∑", [r("i"), r("="), r("1")], [r("N")], [r("ρ"), r("("), P.sub([r("r")], [r("i")]), r(")")]),
])
P.para(
    f"Confidence intervals for all metrics are obtained by bootstrap resampling of documents {c('efron1993')}. Table IV summarises the "
    "metrics and provides the template in which results will be reported."
)
P.one_column()
P.table(
    "Evaluation Metrics and Result Template (to be completed after experiments)",
    ["Metric", "Definition", "Eq.", "B1 OCR+rules", "B2 OCR+LLM", "P Proposed"],
    [
        ["Precision (field)", "Correct predicted fields / predicted fields", "(5)", "—", "—", "—"],
        ["Recall (field)", "Correct predicted fields / gold fields", "(6)", "—", "—", "—"],
        ["F1-score (field)", "Harmonic mean of precision and recall", "(7)", "—", "—", "—"],
        ["Exact-match accuracy", "Share of documents with all nine fields correct", "(8)", "—", "—", "—"],
        ["Schema validity rate", "Share of outputs that parse and match the schema", "(9)", "n/a", "—", "—"],
        ["Error detection rate", "Injected or real inconsistencies flagged by V(r)", "(3)", "—", "n/a", "—"],
        ["Review rate", "Share of records routed to detailed review", "(9)", "n/a", "n/a", "—"],
        ["Residual error rate", "Wrong fields remaining in verified records", "—", "n/a", "n/a", "—"],
        ["Reviewer time / doc", "Median seconds from open to approve", "—", "n/a", "n/a", "—"],
        ["Processing time / doc", "Median seconds from upload to review-ready", "—", "—", "—", "—"],
    ],
    [3.2, 6.6, 1.1, 2.3, 2.3, 2.3],
    note="“—” marks values to be measured; no results have been obtained yet. “n/a” marks metrics that do not apply to a configuration. "
         "Report means with 95% bootstrap confidence intervals, per-field breakdowns and the number of documents used.",
)
P.two_columns()
P.subsection("Procedure")
P.para(
    "The threshold τ is selected on the validation split to achieve a target residual error rate with the lowest review rate. All "
    "configurations are run on the same test split with fixed model versions, prompts and OCR settings recorded alongside the results. "
    "Reviewer studies use practitioners or trained students working on a balanced sample, timing each review. Real measurements should be "
    "inserted in Table IV only after these runs, together with the dataset composition and environment details."
)

# =========================================================================== VIII. Discussion
P.section("Discussion")
P.para(
    "Table III contrasts the three approaches qualitatively. The expected strength of the hybrid design lies less in raw extraction accuracy "
    "than in *where errors end up*: LLM errors that violate arithmetic or statutory rules are caught before a reviewer sees the record as "
    "routine, and residual errors in rule-consistent records are exposed to a human through confirmation. Whether this translates into "
    "measurable gains is precisely what RQ1–RQ3 are designed to test."
)
P.para(
    "Two tensions remain. Mandatory review limits throughput gains: the framework reduces effort per record rather than removing the "
    "reviewer. And confidence scores from LLMs are not always calibrated, so τ must be validated empirically rather than assumed. The design "
    "treats both as acceptable costs in a domain where correctness outweighs speed."
)

# =========================================================================== IX. Limitations
P.section("Limitations and Future Scope")
P.table(
    "Limitations and Mitigation Strategies",
    ["Limitation", "Mitigation"],
    [
        ["OCR errors on stamps, handwriting, small fonts", "Preprocessing; multimodal path; low-confidence routing"],
        ["Low-quality scans", "Quality check at upload; request rescan; detailed review"],
        ["Inconsistent layouts", "LLM extraction instead of templates; layout-stratified evaluation"],
        ["Hallucinated values", "Schema constraints; V(r) rules; value-in-source check; human approval"],
        ["Missing fields", "R_{req} flags; reviewer completes; never auto-filled"],
        ["Privacy risks", "Server-side keys; opt-in external processing; consent and anonymisation; DPDP compliance"],
    ],
    [3.8, 4.9],
)
P.para(
    "The main limitation of this work is that it is a **framework proposal**: the extraction pipeline is not implemented and no experiments "
    "have been run, so no claim is made about accuracy or efficiency. The schema covers nine invoice fields only; line items, HSN/SAC codes "
    "and multi-page invoices are future work. Future scope includes implementing the pipeline in the CAWise back end, running the protocol "
    "of Section VII, calibrating confidence, extending to bank statements and Form 16, and studying reviewer behaviour over time."
)

# =========================================================================== X. Conclusion
P.section("Conclusion")
P.para(
    "This paper proposed a hybrid intelligent document processing framework for invoices and receipts in Chartered Accountant workflows. "
    "The framework combines OCR, schema-guided LLM extraction, deterministic GST-aware validation and risk-based human verification, and "
    "integrates with the CAWise practice-management platform through a review interface that has been prototyped. We formalised the "
    "validation and routing rules, defined baselines, metrics and a reproducible protocol, and deliberately left result tables empty until "
    "experiments are performed. The intended outcome is not full automation but faster, traceable and verifiable document handling in which "
    "every financial value is accepted by a professional."
)

P.section("Declaration of Generative AI Use")
P.para(
    "Generative AI tools (ChatGPT, OpenAI; Claude, Anthropic) assisted with drafting text, diagram code and the CAWise prototype. The author "
    "reviewed all content, verified the references and is responsible for the work.", indent=False,
)

P.section("References")
P.references([REFS[k] for k in ORDER])
unused = [k for k in REFS if k not in ORDER]
assert not unused, f"uncited references: {unused}"
P.save("CAWise_IDP_Research_Paper.docx")
print(f"saved: {P.fig_no} figures, {P.tab_no} tables, {P.eq_no} equations, {len(ORDER)} references")
