# CAWise capstone report — source and build

| File | Purpose |
|---|---|
| `CAWise_Capstone_Final_Report.docx` / `.pdf` | Complete generated report (59 pages: cover, title, declaration, certificate, acknowledgements, then the body) |
| `CAWise_Report_Evidence_Checklist.md` | Placeholders, unverified items and evidence for every claim |
| `build_report.py` | Entry point (python-docx) |
| `rpt.py` | Layout helpers modelled on the KL University reference report |
| `content_cover.py` | Pages 1–5 (cover, title page, declaration, certificate, acknowledgements); guide name set here |
| `content_front.py`, `content_mid.py`, `content_end.py` | Report text |
| `figures-src/` | HTML source and render script for the architecture, data-model and workflow diagrams |
| `export_pdf.ps1` | Opens the DOCX in Microsoft Word, updates TOC/lists/page numbers, exports the PDF |
| `figures/` | KL University logo (`kl-logo.jpg`, taken from the student's own front pages), screenshots, diagrams and `perf.json` measurements used in the report |

Rebuild (Windows, Microsoft Word installed):

```powershell
cd docs\report
python -m pip install --user python-docx   # once
python build_report.py
powershell -ExecutionPolicy Bypass -File .\export_pdf.ps1
```

Editing directly in Word is fine too — but changes are lost if `build_report.py` is run again, so pick one route.
