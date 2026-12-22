"""Builds the complete CAWise_Capstone_Final_Report.docx (cover pages included). Run from docs/report/:  python build_report.py
Then run export_pdf.ps1 to update fields (TOC, lists, page numbers) and export the PDF with Microsoft Word.
"""
from rpt import Report
from content_cover import cover_pages, acknowledgements
from content_front import front_matter, chapter1, chapter2, chapter3
from content_mid import chapter4, chapter5, chapter6
from content_end import chapter7, chapter8, chapter9, chapter10, references, appendices

r = Report()
cover_pages(r)
r.main_section()
acknowledgements(r)
front_matter(r)
for ch in (chapter1, chapter2, chapter3, chapter4, chapter5, chapter6, chapter7, chapter8, chapter9, chapter10):
    ch(r)
references(r)
appendices(r)
r.save("CAWise_Capstone_Final_Report.docx")
print(f"saved: {r.fig_no} figures, {r.tab_no} tables")
