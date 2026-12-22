"""Formatting helpers for the CAWise capstone report (python-docx).

Layout follows the KL University HCRF reference report: Times New Roman body,
navy centred chapter titles, blue numbered section headings, a running header,
"Page N" footer, numbered table/figure captions (SEQ fields) and Word-generated
table of contents / lists of figures and tables.
"""
import re
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_COLOR_INDEX
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

NAVY = RGBColor(0x1F, 0x38, 0x64)
BLUE = RGBColor(0x2E, 0x74, 0xB5)
GREY = RGBColor(0x59, 0x59, 0x59)
BODY_FONT = "Times New Roman"
HEADER_TEXT = "KL UNIVERSITY  |  CAPSTONE FINAL REPORT  |  CAWISE – AI-POWERED CA PRACTICE MANAGEMENT"
HEADER_FRONT = "KL UNIVERSITY  |  CAPSTONE FINAL REPORT"
FIRST_PAGE_NUMBER = 1  # cover = page 1 (unnumbered); title, declaration, certificate, acknowledgements = 2–5

PLACEHOLDER_RE = re.compile(r"(\*\*.+?\*\*|\[TO CONFIRM[^\]]*\]|`[^`]+`)")


class Report:
    def __init__(self):
        self.doc = Document()
        self._setup_page()
        self._setup_styles()
        self._setup_header_footer()
        self.fig_no = 0
        self.tab_no = 0
        self._first_block = True

    # ------------------------------------------------------------------ setup
    def _setup_page(self):
        s = self.doc.sections[0]
        s.page_height, s.page_width = Cm(29.7), Cm(21.0)
        s.top_margin, s.bottom_margin = Cm(2.4), Cm(2.2)
        s.left_margin, s.right_margin = Cm(2.8), Cm(2.4)
        s.header_distance, s.footer_distance = Cm(1.1), Cm(1.0)
        pg = OxmlElement("w:pgNumType")
        pg.set(qn("w:start"), str(FIRST_PAGE_NUMBER))
        s._sectPr.append(pg)

    def _font(self, style, name, size, bold=None, color=None):
        style.font.name = name
        style.font.size = Pt(size)
        rpr = style.element.get_or_add_rPr()
        rfonts = rpr.find(qn("w:rFonts"))
        if rfonts is None:
            rfonts = OxmlElement("w:rFonts")
            rpr.append(rfonts)
        for attr in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
            rfonts.set(qn(attr), name)
        # Heading styles inherit theme fonts (Calibri Light) unless these overrides are removed.
        for attr in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
            if rfonts.get(qn(attr)) is not None:
                del rfonts.attrib[qn(attr)]
        if bold is not None:
            style.font.bold = bold
        if color is not None:
            style.font.color.rgb = color

    def _setup_styles(self):
        st = self.doc.styles
        normal = st["Normal"]
        self._font(normal, BODY_FONT, 12)
        pf = normal.paragraph_format
        pf.line_spacing = 1.5
        pf.space_after = Pt(6)
        pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

        h1 = st["Heading 1"]
        self._font(h1, BODY_FONT, 18, True, NAVY)
        h1.font.italic = False
        h1.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        h1.paragraph_format.space_before = Pt(0)
        h1.paragraph_format.space_after = Pt(18)
        h1.paragraph_format.line_spacing = 1.35
        h1.paragraph_format.keep_with_next = True

        h2 = st["Heading 2"]
        self._font(h2, BODY_FONT, 14, True, BLUE)
        h2.paragraph_format.space_before = Pt(12)
        h2.paragraph_format.space_after = Pt(6)
        h2.paragraph_format.line_spacing = 1.15
        h2.paragraph_format.keep_with_next = True

        h3 = st["Heading 3"]
        self._font(h3, BODY_FONT, 12, True, NAVY)
        h3.paragraph_format.space_before = Pt(6)
        h3.paragraph_format.space_after = Pt(3)
        h3.paragraph_format.keep_with_next = True

        cap = st["Caption"]
        self._font(cap, BODY_FONT, 11, False, RGBColor(0, 0, 0))
        cap.font.italic = False
        cap.paragraph_format.space_before = Pt(3)
        cap.paragraph_format.space_after = Pt(10)
        cap.paragraph_format.line_spacing = 1.0
        cap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT

        for name in ("List Bullet", "List Number"):
            self._font(st[name], BODY_FONT, 12)
            st[name].paragraph_format.line_spacing = 1.4
            st[name].paragraph_format.space_after = Pt(3)
            st[name].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

        # Word's built-in names are lowercase ("toc 1", "table of figures").
        for name, ind in (("toc 1", 0), ("toc 2", 0.6), ("table of figures", 0)):
            try:
                toc = st[name]
            except KeyError:
                toc = st.add_style(name, 1)
            self._font(toc, BODY_FONT, 11.5)
            toc.paragraph_format.left_indent = Cm(ind)
            toc.paragraph_format.space_before = Pt(0)
            toc.paragraph_format.space_after = Pt(2)
            toc.paragraph_format.line_spacing = 1.0

    def _setup_header_footer(self):
        """Section 1 = cover pages: no header/footer on the cover, short header on pages 2–4."""
        s = self.doc.sections[0]
        s.different_first_page_header_footer = True
        self._write_header(s.header, HEADER_FRONT, centered=True)
        self._write_footer(s.footer)

    def _write_header(self, header, text, centered=False):
        hp = header.paragraphs[0]
        hp.alignment = WD_ALIGN_PARAGRAPH.CENTER if centered else WD_ALIGN_PARAGRAPH.LEFT
        r = hp.add_run(text)
        r.font.name, r.font.size, r.font.bold = "Calibri", Pt(8), True
        r.font.color.rgb = GREY
        if not centered:
            self._bottom_border(hp)

    def _write_footer(self, footer):
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        r = fp.add_run("Page ")
        r.font.name, r.font.size, r.font.color.rgb = BODY_FONT, Pt(10), GREY
        self._field(fp, "PAGE", "2", size=13)

    def main_section(self):
        """New page + section with the report running header; page numbers continue."""
        sec = self.doc.add_section(WD_SECTION.NEW_PAGE)
        sp = sec._sectPr
        for tag in ("w:pgNumType", "w:titlePg"):
            for el in sp.findall(qn(tag)):
                sp.remove(el)
        sec.different_first_page_header_footer = False
        sec.header.is_linked_to_previous = False
        self._write_header(sec.header, HEADER_TEXT)
        sec.footer.is_linked_to_previous = True
        self._first_block = True

    @staticmethod
    def _bottom_border(p):
        ppr = p._p.get_or_add_pPr()
        bdr = OxmlElement("w:pBdr")
        b = OxmlElement("w:bottom")
        for k, v in (("w:val", "single"), ("w:sz", "4"), ("w:space", "4"), ("w:color", "A6A6A6")):
            b.set(qn(k), v)
        bdr.append(b)
        ppr.append(bdr)

    # --------------------------------------------------------------- fields
    def _field(self, paragraph, instr, placeholder="", size=None, bold=False):
        def run_with(el):
            r = OxmlElement("w:r")
            if size or bold:
                rpr = OxmlElement("w:rPr")
                if bold:
                    rpr.append(OxmlElement("w:b"))
                if size:
                    sz = OxmlElement("w:sz")
                    sz.set(qn("w:val"), str(size * 2 if size < 20 else size))
                    rpr.append(sz)
                r.append(rpr)
            r.append(el)
            paragraph._p.append(r)

        b = OxmlElement("w:fldChar")
        b.set(qn("w:fldCharType"), "begin")
        b.set(qn("w:dirty"), "true")
        run_with(b)
        it = OxmlElement("w:instrText")
        it.set(qn("xml:space"), "preserve")
        it.text = f" {instr} "
        run_with(it)
        sep = OxmlElement("w:fldChar")
        sep.set(qn("w:fldCharType"), "separate")
        run_with(sep)
        t = OxmlElement("w:t")
        t.text = placeholder
        run_with(t)
        e = OxmlElement("w:fldChar")
        e.set(qn("w:fldCharType"), "end")
        run_with(e)

    # ------------------------------------------------------------- blocks
    def page_break(self):
        self.doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    def _new_page_heading(self, text, style="Heading 1", new_page=True):
        p = self.doc.add_paragraph(style=style)
        if not new_page:
            p.paragraph_format.space_before = Pt(18)
        if new_page and not self._first_block:
            p.paragraph_format.page_break_before = True
        self._first_block = False
        return p

    def front_title(self, text, in_toc=True, new_page=True):
        p = self._new_page_heading(text, "Heading 1" if in_toc else "Normal", new_page)
        r = p.add_run(text.upper())
        if not in_toc:
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r.font.size, r.font.bold, r.font.color.rgb = Pt(18), True, NAVY
            p.paragraph_format.space_after = Pt(18)
        return p

    def chapter(self, number, title):
        p = self._new_page_heading(title)
        p.add_run(f"CHAPTER {number}")
        p.add_run().add_break(WD_BREAK.LINE)
        p.add_run(title.upper())

    def h2(self, text):
        self.doc.add_paragraph(text, style="Heading 2")

    def h3(self, text):
        self.doc.add_paragraph(text, style="Heading 3")

    def _rich(self, p, text, size=None, bold_all=False):
        for part in PLACEHOLDER_RE.split(text):
            if not part:
                continue
            if part.startswith("**") and part.endswith("**"):
                r = p.add_run(part[2:-2])
                r.bold = True
            elif part.startswith("[TO CONFIRM"):
                r = p.add_run(part)
                r.font.highlight_color = WD_COLOR_INDEX.YELLOW
                r.bold = True
            elif part.startswith("`") and part.endswith("`"):
                r = p.add_run(part[1:-1])
                r.font.name = "Consolas"
                r.font.size = Pt((size or 12) - 1.5)
            else:
                r = p.add_run(part)
            if size:
                r.font.size = Pt(size) if not (part.startswith("`")) else r.font.size
            if bold_all:
                r.bold = True
        return p

    def p(self, text, align=None, size=None, space_after=None, italic=False):
        para = self.doc.add_paragraph()
        self._rich(para, text, size)
        if align == "center":
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        if space_after is not None:
            para.paragraph_format.space_after = Pt(space_after)
        if italic:
            for r in para.runs:
                r.italic = True
        return para

    def bullets(self, items, numbered=False):
        for it in items:
            para = self.doc.add_paragraph(style="List Number" if numbered else "List Bullet")
            self._rich(para, it)

    def callout(self, lines):
        """Shaded box with a blue left rule (used for 'Project at a glance')."""
        t = self.doc.add_table(rows=1, cols=1)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        cell = t.rows[0].cells[0]
        self._shade(cell, "EEF3FA")
        tcpr = cell._tc.get_or_add_tcPr()
        borders = OxmlElement("w:tcBorders")
        for side in ("top", "bottom", "right"):
            el = OxmlElement(f"w:{side}")
            el.set(qn("w:val"), "nil")
            borders.append(el)
        left = OxmlElement("w:left")
        for k, v in (("w:val", "single"), ("w:sz", "24"), ("w:color", "2E74B5")):
            left.set(qn(k), v)
        borders.append(left)
        tcpr.append(borders)
        cell.paragraphs[0].text = ""
        first = True
        for line in lines:
            para = cell.paragraphs[0] if first else cell.add_paragraph()
            first = False
            para.paragraph_format.line_spacing = 1.2
            para.paragraph_format.space_after = Pt(5)
            para.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            self._rich(para, line, size=11)
        self.doc.add_paragraph().paragraph_format.space_after = Pt(2)

    @staticmethod
    def _shade(cell, hex_fill):
        tcpr = cell._tc.get_or_add_tcPr()
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear")
        shd.set(qn("w:color"), "auto")
        shd.set(qn("w:fill"), hex_fill)
        tcpr.append(shd)

    def caption(self, kind, text):
        para = self.doc.add_paragraph(style="Caption")
        if kind == "Figure":
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = para.add_run(f"{kind} ")
        self.fig_no += kind == "Figure"
        self.tab_no += kind == "Table"
        self._field(para, f"SEQ {kind} \\* ARABIC", str(self.fig_no if kind == "Figure" else self.tab_no))
        para.add_run(f". {text}")
        return para

    def table(self, headers, rows, caption, widths=None, size=10, header_fill="E2EAF4"):
        t = self.doc.add_table(rows=1, cols=len(headers))
        t.style = "Table Grid"
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        self._table_borders(t)
        for i, h in enumerate(headers):
            c = t.rows[0].cells[i]
            self._shade(c, header_fill)
            c.paragraphs[0].text = ""
            self._cell_para(c.paragraphs[0], h, size, bold=True)
        self._repeat_header(t.rows[0])
        for row in rows:
            cells = t.add_row().cells
            for i, val in enumerate(row):
                cells[i].paragraphs[0].text = ""
                self._cell_para(cells[i].paragraphs[0], str(val), size)
        if len(rows) <= 10:  # keep short tables on one page
            for row in t.rows[:-1]:
                for c in row.cells:
                    for para in c.paragraphs:
                        para.paragraph_format.keep_with_next = True
        for row in t.rows:
            trpr = row._tr.get_or_add_trPr()
            cs = OxmlElement("w:cantSplit")
            trpr.append(cs)
        if widths:
            for row in t.rows:
                for i, w in enumerate(widths):
                    row.cells[i].width = Cm(w)
        self.caption("Table", caption)
        return t

    def _cell_para(self, para, text, size, bold=False):
        para.paragraph_format.line_spacing = 1.05
        para.paragraph_format.space_after = Pt(1)
        para.paragraph_format.space_before = Pt(1)
        para.alignment = WD_ALIGN_PARAGRAPH.LEFT
        self._rich(para, text, size=size, bold_all=bold)

    @staticmethod
    def _repeat_header(row):
        trpr = row._tr.get_or_add_trPr()
        el = OxmlElement("w:tblHeader")
        el.set(qn("w:val"), "true")
        trpr.append(el)

    @staticmethod
    def _table_borders(t):
        tblpr = t._tbl.tblPr
        borders = OxmlElement("w:tblBorders")
        for side in ("top", "left", "bottom", "right", "insideH", "insideV"):
            el = OxmlElement(f"w:{side}")
            for k, v in (("w:val", "single"), ("w:sz", "4"), ("w:color", "9FB3CC")):
                el.set(qn(k), v)
            borders.append(el)
        tblpr.append(borders)

    def figure(self, path, caption, width_cm=14.0):
        para = self.doc.add_paragraph()
        para.alignment = WD_ALIGN_PARAGRAPH.CENTER
        para.paragraph_format.keep_with_next = True
        para.paragraph_format.space_after = Pt(0)
        para.paragraph_format.line_spacing = 1.0  # 1.5 spacing would add half the image height again
        para.add_run().add_picture(path, width=Cm(width_cm))
        self.caption("Figure", caption)

    def figure_pair(self, left, right, caption, width_cm=4.3):
        t = self.doc.add_table(rows=1, cols=2)
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        for cell, img in zip(t.rows[0].cells, (left, right)):
            pp = cell.paragraphs[0]
            pp.alignment = WD_ALIGN_PARAGRAPH.CENTER
            pp.paragraph_format.line_spacing = 1.0
            pp.paragraph_format.space_after = Pt(0)
            pp.paragraph_format.keep_with_next = True  # keep the caption with the images
            pp.add_run().add_picture(img, width=Cm(width_cm))
        self.caption("Figure", caption)

    def code(self, text):
        para = self.doc.add_paragraph()
        para.paragraph_format.line_spacing = 1.0
        para.alignment = WD_ALIGN_PARAGRAPH.LEFT
        para.paragraph_format.left_indent = Cm(0.4)
        ppr = para._p.get_or_add_pPr()
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear")
        shd.set(qn("w:fill"), "F3F5F9")
        ppr.append(shd)
        lines = text.strip("\n").split("\n")
        for i, line in enumerate(lines):
            r = para.add_run(line)
            r.font.name, r.font.size = "Consolas", Pt(8.5)
            if i < len(lines) - 1:
                r.add_break(WD_BREAK.LINE)

    def toc(self, instr, placeholder="Right-click and choose Update Field to build this list."):
        para = self.doc.add_paragraph()
        self._field(para, instr, placeholder)

    def save(self, path):
        self.doc.save(path)
