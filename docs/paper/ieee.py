"""IEEE-inspired two-column layout helpers for python-docx, with native (editable) Word equations."""
import re

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_TAB_ALIGNMENT, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Inches, Pt, RGBColor

NAVY = RGBColor(0x1F, 0x38, 0x64)
TEAL = RGBColor(0x0F, 0x6E, 0x6E)
TEXT = RGBColor(0x11, 0x11, 0x11)
FONT = "Times New Roman"
COL_W = Inches(3.5)
ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]
INLINE = re.compile(r"(\*\*.+?\*\*|\*[^*]+?\*|\[TO CONFIRM[^\]]*\]|[A-Za-zŷρτ]_\{[^}]+\})")
SUBSCRIPT = re.compile(r"^([A-Za-zŷρτ])_\{([^}]+)\}$")
M = "http://schemas.openxmlformats.org/officeDocument/2006/math"


def _set_cols(section, n, space_in=0.25):
    sectpr = section._sectPr
    for old in sectpr.findall(qn("w:cols")):
        sectpr.remove(old)
    cols = OxmlElement("w:cols")
    cols.set(qn("w:num"), str(n))
    cols.set(qn("w:space"), str(int(space_in * 1440)))
    sectpr.append(cols)


def _fonts(style, name, size):
    style.font.name = name
    style.font.size = Pt(size)
    rpr = style.element.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts")
        rpr.append(rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), name)
    for a in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
        if rf.get(qn(a)) is not None:
            del rf.attrib[qn(a)]


class Paper:
    def __init__(self, running_head):
        self.doc = Document()
        s = self.doc.sections[0]
        s.page_width, s.page_height = Inches(8.5), Inches(11)
        s.top_margin, s.bottom_margin = Inches(0.75), Inches(0.9)
        s.left_margin = s.right_margin = Inches(0.625)
        s.header_distance, s.footer_distance = Inches(0.35), Inches(0.4)
        normal = self.doc.styles["Normal"]
        _fonts(normal, FONT, 10)
        pf = normal.paragraph_format
        pf.space_after, pf.space_before, pf.line_spacing = Pt(0), Pt(0), 1.0
        pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        _fonts(self.doc.styles["Heading 1"], FONT, 10)
        _fonts(self.doc.styles["Heading 2"], FONT, 10)
        self.sec_no = 0
        self.sub_no = 0
        self.fig_no = 0
        self.tab_no = 0
        self.eq_no = 0
        self._header_footer(s, running_head)

    # ------------------------------------------------------------------ page furniture
    def _header_footer(self, s, running_head):
        hp = s.header.paragraphs[0]
        hp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = hp.add_run(running_head)
        r.font.size, r.font.color.rgb, r.font.small_caps = Pt(8), NAVY, True
        r.font.name = FONT
        ppr = hp._p.get_or_add_pPr()
        bdr = OxmlElement("w:pBdr")
        b = OxmlElement("w:bottom")
        for k, v in (("w:val", "single"), ("w:sz", "4"), ("w:space", "3"), ("w:color", "1F3864")):
            b.set(qn(k), v)
        bdr.append(b)
        ppr.append(bdr)
        fp = s.footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        self._field(fp, "PAGE", "1", 9)

    def _field(self, p, instr, placeholder, size=None):
        def run(el):
            r = OxmlElement("w:r")
            if size:
                rpr = OxmlElement("w:rPr")
                sz = OxmlElement("w:sz")
                sz.set(qn("w:val"), str(size * 2))
                rpr.append(sz)
                r.append(rpr)
            r.append(el)
            p._p.append(r)

        for kind, text in (("begin", None), (None, instr), ("separate", None), (None, placeholder), ("end", None)):
            if kind:
                el = OxmlElement("w:fldChar")
                el.set(qn("w:fldCharType"), kind)
            elif text == instr:
                el = OxmlElement("w:instrText")
                el.set(qn("xml:space"), "preserve")
                el.text = f" {instr} "
            else:
                el = OxmlElement("w:t")
                el.text = text
            run(el)

    # ------------------------------------------------------------------ layout sections
    def two_columns(self):
        sec = self.doc.add_section(WD_SECTION.CONTINUOUS)
        _set_cols(sec, 2)

    def one_column(self):
        sec = self.doc.add_section(WD_SECTION.CONTINUOUS)
        _set_cols(sec, 1)

    # ------------------------------------------------------------------ text
    def _rich(self, p, text, size=None, color=None):
        for part in INLINE.split(text):
            if not part:
                continue
            if part.startswith("**"):
                r = p.add_run(part[2:-2]); r.bold = True
            elif part.startswith("[TO CONFIRM"):
                r = p.add_run(part); r.bold = True
                from docx.enum.text import WD_COLOR_INDEX
                r.font.highlight_color = WD_COLOR_INDEX.YELLOW
            elif SUBSCRIPT.match(part):
                base, sub = SUBSCRIPT.match(part).groups()
                rb = p.add_run(base); rb.italic = True
                rs = p.add_run(sub); rs.font.subscript = True; rs.italic = len(sub) == 1
                for rr in (rb, rs):
                    if size:
                        rr.font.size = Pt(size)
                    if color is not None:
                        rr.font.color.rgb = color
                continue
            elif part.startswith("*"):
                r = p.add_run(part[1:-1]); r.italic = True
            else:
                r = p.add_run(part)
            if size:
                r.font.size = Pt(size)
            if color is not None:
                r.font.color.rgb = color
        return p

    def title(self, text, authors, affiliation, note=None):
        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_after = Pt(10)
        r = p.add_run(text)
        r.font.size, r.font.color.rgb = Pt(22), NAVY
        p.paragraph_format.line_spacing = 1.05
        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(authors)
        r.font.size = Pt(11)
        for line in affiliation:
            p = self.doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(line)
            r.font.size, r.italic = Pt(9.5), True
        if note:
            p = self.doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            self._rich(p, note, 8.5, TEAL)
        self.doc.paragraphs[-1].paragraph_format.space_after = Pt(14)

    def abstract(self, text, keywords):
        p = self.doc.add_paragraph()
        r = p.add_run("Abstract—")
        r.bold, r.italic, r.font.size = True, True, Pt(9)
        self._rich(p, text, 9)
        for run in p.runs[1:]:
            run.bold = True
        p.paragraph_format.space_after = Pt(6)
        p = self.doc.add_paragraph()
        r = p.add_run("Index Terms—")
        r.bold, r.italic, r.font.size = True, True, Pt(9)
        r = p.add_run(keywords)
        r.bold, r.font.size = True, Pt(9)
        p.paragraph_format.space_after = Pt(8)

    def section(self, title):
        self.sub_no = 0
        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(8)
        p.paragraph_format.space_after = Pt(4)
        p.paragraph_format.keep_with_next = True
        label = f"{ROMAN[self.sec_no]}. " if title not in ("References", "Acknowledgment", "Declaration of Generative AI Use") else ""
        if label:
            self.sec_no += 1
        r = p.add_run(label + title)
        r.font.small_caps, r.font.size, r.font.color.rgb = True, Pt(10), NAVY
        r.bold = True

    def subsection(self, title):
        p = self.doc.add_paragraph()
        p.paragraph_format.space_before = Pt(5)
        p.paragraph_format.space_after = Pt(2)
        p.paragraph_format.keep_with_next = True
        r = p.add_run(f"{chr(65 + self.sub_no)}. {title}")
        r.italic, r.font.color.rgb = True, TEAL
        self.sub_no += 1

    def para(self, text, indent=True):
        p = self.doc.add_paragraph()
        if indent:
            p.paragraph_format.first_line_indent = Inches(0.14)
        self._rich(p, text)
        return p

    def bullets(self, items, numbered=False):
        for i, it in enumerate(items, 1):
            p = self.doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.22)
            p.paragraph_format.first_line_indent = Inches(-0.14)
            p.paragraph_format.space_after = Pt(1)
            self._rich(p, (f"{i}) " if numbered else "• ") + it)

    # ------------------------------------------------------------------ equations (OMML)
    @staticmethod
    def _m(tag, **attrs):
        el = OxmlElement(f"m:{tag}")
        for k, v in attrs.items():
            el.set(qn(f"m:{k}"), v)
        return el

    def r(self, text, italic=None):
        run = self._m("r")
        if italic is False:
            rpr = self._m("rPr")
            sty = self._m("sty", val="p")
            rpr.append(sty)
            run.append(rpr)
        t = self._m("t")
        t.text = text
        t.set(qn("xml:space"), "preserve")
        run.append(t)
        return run

    def frac(self, num, den):
        f = self._m("f")
        n, d = self._m("num"), self._m("den")
        for el in num:
            n.append(el)
        for el in den:
            d.append(el)
        f.append(n); f.append(d)
        return f

    def sub(self, base, subs):
        s = self._m("sSub")
        e, b = self._m("e"), self._m("sub")
        for el in base:
            e.append(el)
        for el in subs:
            b.append(el)
        s.append(e); s.append(b)
        return s

    def nary(self, char, lower, upper, body):
        n = self._m("nary")
        pr = self._m("naryPr")
        ch = self._m("chr", val=char)
        pr.append(ch)
        n.append(pr)
        for tag, content in (("sub", lower), ("sup", upper), ("e", body)):
            el = self._m(tag)
            for c in content:
                el.append(c)
            n.append(el)
        return n

    def cases(self, rows):
        """Left brace with stacked rows, e.g. [[...'1, if ...'], [...'0, otherwise']]."""
        d = self._m("d")
        dpr = self._m("dPr")
        dpr.append(self._m("begChr", val="{"))
        dpr.append(self._m("endChr", val=""))
        d.append(dpr)
        e = self._m("e")
        arr = self._m("eqArr")
        for row in rows:
            re_ = self._m("e")
            # alignment point before the first run so that rows are left-aligned
            first = row[0]
            if first.tag == qn("m:r"):
                rpr = first.find(qn("m:rPr"))
                if rpr is None:
                    rpr = self._m("rPr")
                    first.insert(0, rpr)
                rpr.insert(0, self._m("aln"))
            for el in row:
                re_.append(el)
            arr.append(re_)
        e.append(arr)
        d.append(e)
        return d

    def equation(self, parts):
        """Centered equation in the current column with a right-aligned number."""
        self.eq_no += 1
        p = self.doc.add_paragraph()
        p.paragraph_format.space_before = Pt(3)
        p.paragraph_format.space_after = Pt(3)
        p.alignment = WD_ALIGN_PARAGRAPH.LEFT
        ts = p.paragraph_format.tab_stops
        ts.add_tab_stop(COL_W // 2, WD_TAB_ALIGNMENT.CENTER)
        ts.add_tab_stop(COL_W - Pt(2), WD_TAB_ALIGNMENT.RIGHT)
        p.add_run("\t")
        omath = self._m("oMath")
        for el in parts:
            omath.append(el)
        p._p.append(omath)
        p.add_run(f"\t({self.eq_no})")
        return self.eq_no

    # ------------------------------------------------------------------ figures & tables
    def figure(self, path, caption, width, framed=False):
        self.fig_no += 1
        if framed:
            t = self.doc.add_table(rows=1, cols=1)
            t.alignment = WD_TABLE_ALIGNMENT.CENTER
            cell = t.rows[0].cells[0]
            cell.width = COL_W
            trpr = t.rows[0]._tr.get_or_add_trPr()
            trpr.append(OxmlElement("w:cantSplit"))
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            p.paragraph_format.space_before = Pt(4)
            p.paragraph_format.first_line_indent = Pt(0)
            p.add_run().add_picture(path, width=width)
            c = cell.add_paragraph()
            c.paragraph_format.space_before = Pt(3)
            c.paragraph_format.first_line_indent = Pt(0)
            c.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
            r = c.add_run(f"Fig. {self.fig_no}. ")
            r.font.size, r.bold, r.font.color.rgb = Pt(8), True, NAVY
            self._rich(c, caption, 8)
            spacer = self.doc.add_paragraph()
            spacer.paragraph_format.space_after = Pt(4)
            return self.fig_no
        p = self.doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(6)
        p.paragraph_format.keep_with_next = True
        p.add_run().add_picture(path, width=width)
        c = self.doc.add_paragraph()
        c.paragraph_format.space_before = Pt(3)
        c.paragraph_format.space_after = Pt(8)
        c.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        r = c.add_run(f"Fig. {self.fig_no}. ")
        r.font.size, r.bold, r.font.color.rgb = Pt(8), True, NAVY
        self._rich(c, caption, 8)
        return self.fig_no

    def table(self, title, headers, rows, widths_cm, size=7.5, note=None):
        self.tab_no += 1
        cap = self.doc.add_paragraph()
        cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
        cap.paragraph_format.space_before = Pt(6)
        cap.paragraph_format.keep_with_next = True
        r = cap.add_run(f"TABLE {ROMAN[self.tab_no - 1]}")
        r.font.size, r.font.color.rgb = Pt(8), NAVY
        r.add_break(WD_BREAK.LINE)
        r2 = cap.add_run(title)
        r2.font.size, r2.font.small_caps, r2.font.color.rgb = Pt(8), True, NAVY
        cap.paragraph_format.space_after = Pt(3)
        t = self.doc.add_table(rows=1, cols=len(headers))
        t.alignment = WD_TABLE_ALIGNMENT.CENTER
        tblpr = t._tbl.tblPr
        borders = OxmlElement("w:tblBorders")
        for side, sz, color in (("top", "10", "1F3864"), ("bottom", "10", "1F3864"), ("insideH", "2", "B8C2D6")):
            el = OxmlElement(f"w:{side}")
            for k, v in (("w:val", "single"), ("w:sz", sz), ("w:color", color)):
                el.set(qn(k), v)
            borders.append(el)
        for side in ("left", "right", "insideV"):
            el = OxmlElement(f"w:{side}")
            el.set(qn("w:val"), "nil")
            borders.append(el)
        tblpr.append(borders)
        for i, h in enumerate(headers):
            cell = t.rows[0].cells[i]
            self._shade(cell, "E8ECF5")
            cp = cell.paragraphs[0]
            cp.alignment = WD_ALIGN_PARAGRAPH.LEFT
            rr = cp.add_run(h)
            rr.bold, rr.font.size, rr.font.color.rgb = True, Pt(size), NAVY
        trpr = t.rows[0]._tr.get_or_add_trPr()
        th = OxmlElement("w:tblHeader"); th.set(qn("w:val"), "true"); trpr.append(th)
        for row in rows:
            cells = t.add_row().cells
            for i, v in enumerate(row):
                cp = cells[i].paragraphs[0]
                cp.alignment = WD_ALIGN_PARAGRAPH.LEFT
                self._rich(cp, str(v), size)
        for row in t.rows:
            trpr = row._tr.get_or_add_trPr()
            cs = OxmlElement("w:cantSplit"); trpr.append(cs)
            for i, w in enumerate(widths_cm):
                row.cells[i].width = Cm(w)
                for cp in row.cells[i].paragraphs:
                    cp.paragraph_format.first_line_indent = Pt(0)
        if note:
            n = self.doc.add_paragraph()
            n.paragraph_format.space_before = Pt(2)
            self._rich(n, note, 7)
        spacer = self.doc.add_paragraph()
        spacer.paragraph_format.space_after = Pt(4)
        return self.tab_no

    @staticmethod
    def _shade(cell, fill):
        tcpr = cell._tc.get_or_add_tcPr()
        shd = OxmlElement("w:shd")
        shd.set(qn("w:val"), "clear"); shd.set(qn("w:color"), "auto"); shd.set(qn("w:fill"), fill)
        tcpr.append(shd)

    def references(self, refs):
        for i, ref in enumerate(refs, 1):
            p = self.doc.add_paragraph()
            p.paragraph_format.left_indent = Inches(0.28)
            p.paragraph_format.first_line_indent = Inches(-0.28)
            p.paragraph_format.space_after = Pt(1.5)
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            self._rich(p, f"[{i}]\t{ref}", 8)
            p.paragraph_format.tab_stops.add_tab_stop(Inches(0.28))

    def save(self, path):
        self.doc.save(path)
