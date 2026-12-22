# CAWise IDP research paper

| File | Purpose |
|---|---|
| `CAWise_IDP_Research_Paper.docx` / `.pdf` | The paper (8 pages, IEEE-style two-column, US Letter) |
| `figures/fig1_architecture.svg` … `fig5_dataflow.svg` | Editable vector diagrams (open in a browser, Inkscape or draw.io) |
| `figures/*.png` | High-resolution renders (4× scale, ≈ 400 dpi at print size) used in the DOCX |
| `References_Verification_Checklist.md` | Status of every citation and remaining actions |
| `Experiments_And_Evidence_Required.md` | Work needed before results can be reported |
| `Conference_Abstract.md` | ~150-word abstract for submission forms |
| `make_figures.py` | Generates the SVG diagrams |
| `render_figures.mjs` | Renders SVG → PNG with Microsoft Edge (needs `playwright-core`) |
| `ieee.py`, `build_paper.py` | Paper layout helpers and text; equations are native Word (OMML) and stay editable |
| `export_pdf.ps1` | Updates fields in Word and exports the PDF |

Rebuild:

```powershell
cd docs\paper
python make_figures.py
node render_figures.mjs <path-to-playwright-core>   # only if diagrams changed
python build_paper.py
powershell -ExecutionPolicy Bypass -File .\export_pdf.ps1
```

Editing the DOCX directly in Word is fine, but re-running `build_paper.py` overwrites it.
