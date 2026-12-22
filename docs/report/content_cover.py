"""Pages 1–5 of the CAWise capstone report: cover, title page, student declaration, certificate and
acknowledgements. Text follows the student's own front pages; the faculty guide is Dr. Sripath Roy Koganti."""
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.shared import Cm, Pt, RGBColor

from rpt import NAVY, BLUE

STUDENT = "Soumika Devarakonda"
SID = "2300031525"
TITLE = "CAWISE – AI-POWERED CA PRACTICE MANAGEMENT"
GUIDE = "Dr. Sripath Roy Koganti"
GUIDE_DESIGNATION = "Assistant Professor"
DEPT = "Department of Experiential Learning and Global Engagement"
DEPT_SHORT = "Department of EL&GE"
YEAR = "Academic Year 2026–2027"
LOGO = "figures/kl-logo.jpg"
BLACK = RGBColor(0, 0, 0)


def _line(r, text, size=12, bold=False, italic=False, color=None, before=0, after=0, align="center"):
    p = r.doc.add_paragraph()
    p.alignment = {"center": WD_ALIGN_PARAGRAPH.CENTER, "left": WD_ALIGN_PARAGRAPH.LEFT}[align]
    pf = p.paragraph_format
    pf.space_before, pf.space_after, pf.line_spacing = Pt(before), Pt(after), 1.15
    if text:
        run = p.add_run(text)
        run.font.size, run.bold, run.italic = Pt(size), bold, italic
        run.font.color.rgb = color or BLACK
    return p


def _logo(r, width_cm):
    p = r.doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.space_after = Pt(10)
    p.add_run().add_picture(LOGO, width=Cm(width_cm))


def _institution(r):
    _line(r, "KONERU LAKSHMAIAH EDUCATION FOUNDATION", 13, True, color=NAVY)
    _line(r, "(DEEMED TO BE UNIVERSITY)", 12, True)
    _line(r, "DEPARTMENT OF EXPERIENTIAL LEARNING AND GLOBAL ENGAGEMENT", 11, True)


def _body(r, text, before=0, after=10):
    p = r.p(text)
    p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(before), Pt(after)
    return p


def _signature(r, label, before=0):
    p = r.doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(before)
    lab = p.add_run(label)
    lab.bold = True
    p.add_run(" ____________________")
    return p


def _page_break(r):
    r.doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def cover_pages(r):
    # ------------------------------------------------------------ page 1: cover
    _logo(r, 7.0)
    _institution(r)
    _line(r, "FINAL PROJECT REPORT", 20, True, color=NAVY, before=14)
    _line(r, TITLE, 16, True, before=18)
    _line(r, "Submitted by", 12, before=40)
    _line(r, f"{STUDENT}  |  {SID}", 12, before=2)
    _line(r, "Under the Guidance of", 12, True, before=70)
    _line(r, GUIDE, 12, True, before=2)
    _line(r, GUIDE_DESIGNATION, 12, before=2)
    _line(r, DEPT_SHORT, 12, before=2)
    _line(r, YEAR, 11, italic=True, color=NAVY, before=110, align="left")
    _line(r, "November, 2026", 12, before=4)

    t = r.doc.add_table(rows=1, cols=3)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for cell, w in zip(t.rows[0].cells, (2.4, 11.0, 2.4)):
        cell.width = Cm(w)
    for i in (0, 2):
        r._shade(t.rows[0].cells[i], "E8ECF5")
    mid = t.rows[0].cells[1]
    for i, txt in enumerate((f"Project: {TITLE}",
                             "Team: KL-GLUG-04  |  Domain: AI-Driven Language Technologies")):
        para = mid.paragraphs[0] if i == 0 else mid.add_paragraph()
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        para.paragraph_format.space_after = Pt(2)
        para.paragraph_format.line_spacing = 1.0
        run = para.add_run(txt)
        run.font.size, run.bold, run.font.color.rgb = Pt(8.5), True, NAVY

    # ------------------------------------------------------------ page 2: title page
    _page_break(r)
    _logo(r, 6.2)
    _institution(r)
    _line(r, TITLE, 16, True, before=16)
    _line(r, "A Capstone Project Report submitted in partial fulfilment", 12, before=26)
    _line(r, "of the requirements for the award of the degree of", 12, before=2)
    _line(r, "BACHELOR OF TECHNOLOGY", 13, True, color=NAVY, before=24)
    _line(r, "in", 12, before=4)
    _line(r, "COMPUTER SCIENCE AND ENGINEERING", 13, True, color=NAVY, before=4)
    _line(r, "Submitted by", 12, before=40)
    _line(r, f"{STUDENT} ({SID})", 12, before=2)
    _line(r, "Faculty Guide:", 12, italic=True, color=BLUE, before=60)
    _line(r, GUIDE.upper().replace("DR.", "Dr."), 12, True, before=2)
    _line(r, f"{GUIDE_DESIGNATION}, {DEPT_SHORT}", 12, before=2)
    _line(r, YEAR, 11, italic=True, color=NAVY, before=4)

    # ------------------------------------------------------------ page 3: declaration
    r._first_block = False
    r.front_title("Student Declaration and Originality Statement", in_toc=False)
    _body(r,
          f"I declare that this capstone report titled “{TITLE}” is a record of the individual project work carried "
          f"out by me under the guidance of **{GUIDE}**, {GUIDE_DESIGNATION}, **{DEPT}**. I confirm "
          "that the implementation details, results and claims included in the final submitted version will be "
          "checked against my source code, experiment records and research diary. All external ideas and "
          "materials will be acknowledged through appropriate citations. Any AI-assisted contribution will be "
          "disclosed in the responsible-use statement.")
    _body(r,
          "I understand that this declaration must be signed by me and that the university may require an "
          "originality/plagiarism report.", before=12)
    p = r.p(f"**{STUDENT}** ({SID}):")
    p.paragraph_format.space_before = Pt(30)
    p.paragraph_format.space_after = Pt(2)
    p = r.doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.add_run("Signature ____________________     Date: ____________")

    # ------------------------------------------------------------ page 4: certificate
    r.front_title("Certificate", in_toc=False)
    _body(r,
          f"This is to certify that the capstone project report entitled “{TITLE}” is submitted by the student "
          f"named below, in partial fulfilment of the requirements for the academic project work under the "
          f"**{DEPT}**, Koneru Lakshmaiah Education Foundation (Deemed to be University), during the Academic "
          "Year 2026–2027.")
    _body(r,
          f"The project work was carried out under the guidance of **{GUIDE}**, {GUIDE_DESIGNATION}, **{DEPT}**. "
          "The final certification is subject to verification of the submitted implementation, research diary, "
          "review-gate records and evidence package.", before=6)
    p = r.p(f"**{STUDENT}** ({SID})")
    p.paragraph_format.space_before = Pt(30)

    t = r.doc.add_table(rows=2, cols=2)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    labels = [("Faculty Guide:", "Head of Department:"), ("Date:", "Date:")]
    for ri, row in enumerate(labels):
        for ci, lab in enumerate(row):
            cell = t.rows[ri].cells[ci]
            cell.width = Cm(7.9)
            para = cell.paragraphs[0]
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            para.paragraph_format.space_before = Pt(70 if ri == 0 else 10)
            run = para.add_run(lab)
            run.bold = True
            para.add_run(" _______________" if ri == 0 else " ____________")
    _signature(r, "External Examiner:", before=80)
    p = r.doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.LEFT
    p.paragraph_format.space_before = Pt(10)
    p.add_run("Date:").bold = True
    p.add_run(" ____________")


def acknowledgements(r):
    """Page 5 – first page of the main section (running report header)."""
    r.front_title("Acknowledgements", in_toc=False)
    _body(r,
          f"I express my sincere gratitude to my faculty guide, **{GUIDE}**, {GUIDE_DESIGNATION}, "
          f"**{DEPT}**, for valuable guidance, continuous support and academic encouragement throughout the "
          f"development of the project titled “{TITLE}”.")
    _body(r,
          "I would like to express my heartfelt gratitude to **Dr. T. K. Rama Krishna Rao**, Principal, "
          "College of Engineering; **Dr. S. V. Aswin Kumer**, HoD, EL&GE; and **Dr. P. Gopi Krishna**, Alternate "
          "HoD, for their valuable support, encouragement and administrative guidance throughout the project.",
          before=8)
    _body(r,
          f"I also sincerely acknowledge the **{DEPT}** and Koneru Lakshmaiah Education Foundation "
          "(Deemed to be University) for providing the academic environment in which the capstone work was "
          "undertaken. I thank all faculty members and individuals who provided feedback during project "
          "reviews and evaluation.", before=8)
