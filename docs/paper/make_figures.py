"""Generates the five technical diagrams for the CAWise IDP paper as editable SVG files.

Run from docs/paper/:  python make_figures.py
PNG versions (for the DOCX) are rendered from these SVGs by render_figures.mjs.
"""
from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).parent / "figures"
OUT.mkdir(exist_ok=True)

NAVY, TEAL, BLUE, GREY, AMBER = "#1F3864", "#0F6E6E", "#2E74B5", "#5B6B82", "#9A5B00"
STYLE = {
    "input": ("#F3F5F9", GREY),
    "process": ("#EAF1FA", BLUE),
    "ai": ("#E8ECF5", NAVY),
    "validate": ("#E3F2F1", TEAL),
    "human": ("#FDF3E7", AMBER),
    "output": ("#EEF6EE", "#2F6B3A"),
    "cawise": ("#FFFFFF", NAVY),
}
FONT = "Arial, Helvetica, sans-serif"
MONO = "Consolas, 'Courier New', monospace"


class SVG:
    def __init__(self, w, h):
        self.w, self.h, self.el = w, h, []

    # --- primitives
    def rect(self, x, y, w, h, fill="#fff", stroke=NAVY, sw=1.2, rx=6, dash=None):
        d = f' stroke-dasharray="{dash}"' if dash else ""
        self.el.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}"{d}/>')

    def text(self, x, y, lines, size=10.5, weight="normal", anchor="middle", fill="#1A2233", italic=False, family=FONT, lh=1.25):
        if isinstance(lines, str):
            lines = [lines]
        style = ' font-style="italic"' if italic else ""
        n = len(lines)
        y0 = y - (n - 1) * size * lh / 2
        tsp = "".join(
            f'<tspan x="{x}" y="{y0 + i * size * lh:.1f}">{escape(t)}</tspan>' for i, t in enumerate(lines)
        )
        self.el.append(
            f'<text xml:space="preserve" font-family="{family}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" '
            f'dominant-baseline="middle" fill="{fill}"{style}>{tsp}</text>'
        )

    def box(self, x, y, w, h, title, sub=None, kind="process", tsize=10.5, ssize=8.8, dash=None, rx=6):
        fill, stroke = STYLE[kind]
        self.rect(x, y, w, h, fill, stroke, 1.3, rx, dash)
        if sub:
            sub_lines = sub if isinstance(sub, list) else [sub]
            th = tsize * 1.25
            sh = ssize * 1.25 * len(sub_lines)
            top = y + (h - th - sh) / 2
            self.text(x + w / 2, top + th / 2, title, tsize, "bold", fill=stroke if kind != "input" else "#33415C")
            self.text(x + w / 2, top + th + sh / 2, sub_lines, ssize, fill="#3B4658")
        else:
            self.text(x + w / 2, y + h / 2, title, tsize, "bold", fill=stroke if kind != "input" else "#33415C")
        return {"x": x, "y": y, "w": w, "h": h, "cx": x + w / 2, "cy": y + h / 2, "r": x + w, "b": y + h}

    def diamond(self, cx, cy, w, h, lines, kind="validate", size=9.5):
        fill, stroke = STYLE[kind]
        pts = f"{cx},{cy - h / 2} {cx + w / 2},{cy} {cx},{cy + h / 2} {cx - w / 2},{cy}"
        self.el.append(f'<polygon points="{pts}" fill="{fill}" stroke="{stroke}" stroke-width="1.3"/>')
        self.text(cx, cy, lines, size, "bold", fill=stroke)
        return {"cx": cx, "cy": cy, "x": cx - w / 2, "r": cx + w / 2, "y": cy - h / 2, "b": cy + h / 2}

    def oval(self, cx, cy, w, h, text, size=9.5):
        self.el.append(f'<rect x="{cx - w / 2}" y="{cy - h / 2}" width="{w}" height="{h}" rx="{h / 2}" fill="{NAVY}" stroke="{NAVY}"/>')
        self.text(cx, cy, text, size, "bold", fill="#FFFFFF")
        return {"cx": cx, "cy": cy, "y": cy - h / 2, "b": cy + h / 2}

    def arrow(self, pts, color=NAVY, dash=False, width=1.3, label=None, lpos=None, lsize=8.5, lanchor="middle"):
        d = "M " + " L ".join(f"{x},{y}" for x, y in pts)
        da = ' stroke-dasharray="5,3"' if dash else ""
        mid = color.strip("#")
        self.el.append(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{width}"{da} marker-end="url(#a{mid})"/>')
        self._markers.add(color)
        if label:
            lx, ly = lpos
            self.text(lx, ly, label, lsize, "normal", lanchor, fill=color, italic=True)

    _markers: set = set()

    def store(self, x, y, w, h, title, sub=None):
        """Data-flow-diagram data store: open-ended rectangle."""
        self.el.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="#F3F5F9" stroke="none"/>')
        self.el.append(f'<path d="M {x + w},{y} L {x},{y} L {x},{y + h} L {x + w},{y + h}" fill="none" stroke="{GREY}" stroke-width="1.3"/>')
        self.el.append(f'<line x1="{x + 26}" y1="{y}" x2="{x + 26}" y2="{y + h}" stroke="{GREY}" stroke-width="1"/>')
        code, name = title
        self.text(x + 13, y + h / 2, code, 9, "bold", fill="#33415C")
        if sub:
            self.text(x + 26 + (w - 26) / 2, y + h / 2, [name, sub], 9, fill="#1A2233")
        else:
            self.text(x + 26 + (w - 26) / 2, y + h / 2, name, 9, "bold", fill="#1A2233")
        return {"x": x, "y": y, "w": w, "h": h, "cx": x + w / 2, "cy": y + h / 2, "r": x + w, "b": y + h}

    def save(self, name):
        markers = "".join(
            f'<marker id="a{c.strip("#")}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">'
            f'<path d="M0,0 L10,5 L0,10 z" fill="{c}"/></marker>'
            for c in sorted(self._markers)
        )
        svg = (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}">'
            f"<defs>{markers}</defs>"
            f'<rect width="{self.w}" height="{self.h}" fill="#FFFFFF"/>' + "".join(self.el) + "</svg>"
        )
        (OUT / f"{name}.svg").write_text(svg, encoding="utf-8")
        SVG._markers = set()
        print("wrote", name)


# --------------------------------------------------------------------------- Figure 1
def fig1_architecture():
    W, H = 700, 300
    s = SVG(W, H)
    cols = ["INPUT", "PROCESSING", "AI EXTRACTION", "VALIDATION", "HUMAN INTERACTION", "OUTPUT"]
    kinds = ["input", "process", "ai", "validate", "human", "output"]
    cw, gap, x0 = 100, 17, 8
    xs = [x0 + i * (cw + gap) for i in range(6)]
    for x, name, k in zip(xs, cols, kinds):
        s.rect(x, 8, cw, 260, "#FAFBFD", "#D5DCE8", 1, 8)
        s.rect(x, 8, cw, 26, STYLE[k][1], STYLE[k][1], 1, 8)
        s.rect(x, 22, cw, 12, STYLE[k][1], STYLE[k][1], 0, 0)
        s.text(x + cw / 2, 21, [name + " LAYER"] if len(name) < 11 else [name], 8.6, "bold", fill="#FFFFFF")
    bw, bh = 88, 50
    Y = [52, 128, 204]

    def B(col, row, title, sub, kind):
        return s.box(xs[col] + 6, Y[row], bw, bh, title, sub, kind, tsize=9.4, ssize=8)

    up = B(0, 0, "Document Upload", ["PDF · JPG · PNG"], "input")
    fv = B(0, 1, "File Validation", ["type · size · hash"], "input")
    pre = B(1, 0, "Preprocessing", ["deskew · denoise", "binarise"], "process")
    ocr = B(1, 1, "OCR Engine", ["tokens + boxes"], "process")
    cls = B(2, 0, "Document", ["Classifier"], "ai")
    llm = B(2, 1, "LLM Field", ["Extraction", "(schema-guided)"], "ai")
    js = B(2, 2, "Structured JSON", ["values + c_k"], "ai")
    sch = B(3, 0, "Schema Check", ["types · required"], "validate")
    fmt = B(3, 1, "Format Rules", ["GSTIN · date", "amount"], "validate")
    con = B(3, 2, "Consistency", ["tax arithmetic", "state rule"], "validate")
    rt = B(4, 0, "Risk Routing", ["V(r) and c_min ≥ τ"], "human")
    dr = B(4, 1, "Detailed Review", ["field correction"], "human")
    qc = B(4, 2, "Quick", ["Confirmation"], "human")
    lg = B(5, 0, "Correction Log", ["audit + feedback"], "output")
    vr = B(5, 1, "Verified Record", ["human-approved"], "output")
    dm = B(5, 2, "CAWise Document", ["Management"], "cawise")

    def down(a, b, color=NAVY, dash=False):
        s.arrow([(a["cx"], a["b"]), (b["cx"], b["y"])], color, dash)

    def hop(a, b):  # last box of column i → first box of column i+1 (elbow through the gap)
        gx = a["r"] + 8.5
        s.arrow([(a["r"], a["cy"]), (gx, a["cy"]), (gx, b["cy"]), (b["x"], b["cy"])])

    down(up, fv); hop(fv, pre); down(pre, ocr); hop(ocr, cls); down(cls, llm); down(llm, js)
    hop(js, sch); down(sch, fmt); down(fmt, con); hop(con, rt)
    # fail / low confidence → detailed review (straight down)
    down(rt, dr, AMBER, True)
    s.text(rt["cx"] + 5, rt["b"] + 13, "fail or c < τ", 7.6, anchor="start", fill=AMBER, italic=True)
    # pass → quick confirmation, routed through the left margin of the human column
    lx = xs[4] + 3
    s.arrow([(rt["x"], rt["b"] - 8), (lx, rt["b"] - 8), (lx, qc["cy"]), (qc["x"], qc["cy"])], TEAL)
    s.text(lx + 6, qc["y"] - 7, "pass", 7.6, anchor="start", fill=TEAL, italic=True)
    # into the verified record
    s.arrow([(dr["r"], dr["cy"]), (vr["x"], vr["cy"])], NAVY)
    gx = qc["r"] + 8.5
    s.arrow([(qc["r"], qc["cy"]), (gx, qc["cy"]), (gx, vr["cy"] + 14), (vr["x"], vr["cy"] + 14)], NAVY)
    down(vr, dm)
    # corrections → log
    s.arrow([(dr["r"], dr["y"] + 10), (gx, dr["y"] + 10), (gx, lg["cy"]), (lg["x"], lg["cy"])], GREY, True)
    # feedback loop to the AI extraction layer, along the band under the headers
    fy = 43
    s.arrow([(lg["cx"], lg["y"]), (lg["cx"], fy), (xs[2] + cw - 1, fy)], GREY, True)
    s.rect(xs[3] + 4, fy - 6, 2 * cw + gap - 8, 12, "#FAFBFD", "none", 0, 2)
    s.text(xs[3] + cw + gap / 2, fy, "feedback to AI layer: prompt & rule refinement", 7.6, fill=GREY, italic=True)
    # legend
    ly = 284
    items = [("process", "processing"), ("ai", "AI extraction"), ("validate", "rule validation"), ("human", "human-in-the-loop"), ("output", "output")]
    lx = 30
    for k, t in items:
        s.rect(lx, ly - 6, 14, 12, STYLE[k][0], STYLE[k][1], 1.2, 2)
        s.text(lx + 19, ly, t, 8.4, anchor="start", fill="#33415C")
        lx += 30 + len(t) * 5.6
    s.arrow([(lx + 4, ly), (lx + 34, ly)], AMBER, dash=True)
    s.text(lx + 40, ly, "uncertain / failed → review", 8.4, anchor="start", fill="#33415C")
    s.save("fig1_architecture")


# --------------------------------------------------------------------------- Figure 2
def fig2_workflow():
    W, H = 350, 600
    s = SVG(W, H)
    cx, bw, bh = 112, 168, 30
    sx, sw = 232, 110

    def P(y, t, kind="process"):
        return s.box(cx - bw / 2, y, bw, bh, t, None, kind, tsize=9.4)

    st = s.oval(cx, 22, 168, 26, "① Upload document")
    d1 = s.diamond(cx, 74, 168, 44, ["② File type & size", "valid?"], "validate", 9)
    rej = s.box(sx, d1["cy"] - 17, sw, 34, "Reject + notify", ["user"], "input", 9, 8.2)
    p3 = P(116, "③ Preprocess image")
    p4 = P(160, "④ OCR text extraction")
    p5 = P(204, "⑤ Classify document", "ai")
    d2 = s.diamond(cx, 270, 168, 44, ["Invoice or", "receipt?"], "validate", 9)
    man = s.box(sx, d2["cy"] - 17, sw, 34, "Manual handling", ["queue"], "human", 9, 8.2)
    p6 = P(312, "⑥ Extract accounting fields", "ai")
    p7 = P(356, "⑦ Validate field formats", "validate")
    p8 = P(400, "⑧ Check missing / inconsistent", "validate")
    d3 = s.diamond(cx, 470, 168, 50, ["All rules pass", "and c_min ≥ τ ?"], "validate", 9)
    rev = s.box(sx, d3["cy"] - 24, sw, 48, "⑨ Detailed review", ["correct fields,", "log changes"], "human", 9, 8.2)
    qc = P(512, "Quick reviewer confirmation", "human")
    out = s.box(cx - bw / 2, 556, bw, 30, "⑩ Verified structured output", None, "output", 9.4)

    s.arrow([(cx, st["b"]), (cx, d1["y"])])
    s.arrow([(d1["r"], d1["cy"]), (rej["x"], d1["cy"])], AMBER, label="No", lpos=(d1["r"] + 12, d1["cy"] - 8), lsize=8.5)
    s.arrow([(cx, d1["b"]), (cx, p3["y"])], label="Yes", lpos=(cx + 15, d1["b"] + 6), lsize=8.5)
    s.arrow([(cx, p3["b"]), (cx, p4["y"])])
    s.arrow([(cx, p4["b"]), (cx, p5["y"])])
    s.arrow([(cx, p5["b"]), (cx, d2["y"])])
    s.arrow([(d2["r"], d2["cy"]), (man["x"], d2["cy"])], AMBER, label="No", lpos=(d2["r"] + 12, d2["cy"] - 8), lsize=8.5)
    s.arrow([(cx, d2["b"]), (cx, p6["y"])], label="Yes", lpos=(cx + 15, d2["b"] + 6), lsize=8.5)
    s.arrow([(cx, p6["b"]), (cx, p7["y"])])
    s.arrow([(cx, p7["b"]), (cx, p8["y"])])
    s.arrow([(cx, p8["b"]), (cx, d3["y"])])
    s.arrow([(d3["r"], d3["cy"]), (rev["x"], d3["cy"])], AMBER, dash=True, label="No", lpos=(d3["r"] + 12, d3["cy"] - 8), lsize=8.5)
    s.arrow([(cx, d3["b"]), (cx, qc["y"])], TEAL, label="Yes", lpos=(cx + 15, d3["b"] + 5), lsize=8.5)
    s.arrow([(cx, qc["b"]), (cx, out["y"])])
    s.arrow([(rev["cx"], rev["b"]), (rev["cx"], out["cy"]), (out["r"], out["cy"])], AMBER)
    s.save("fig2_workflow")


# --------------------------------------------------------------------------- Figure 3
def fig3_extraction():
    W, H = 700, 318
    s = SVG(W, H)
    # (a) input document
    ax, ay, aw, ah = 10, 30, 176, 238
    s.text(ax + aw / 2, 15, "(a) Input document (scanned)", 9, "bold", fill=NAVY)
    s.rect(ax, ay, aw, ah, "#FFFFFF", "#9AA6B8", 1.2, 3)
    s.rect(ax, ay, aw, 26, "#F3F5F9", "#9AA6B8", 0, 3)
    s.text(ax + aw / 2, ay + 13, "TAX INVOICE", 10, "bold", fill="#1A2233")
    rows = [
        ("Sahyadri Office Supplies", True),
        ("GSTIN: 27ABCDE1234F1Z5", False),
        ("Invoice No: INV/26-27/0142", False),
        ("Date: 14-11-2026", False),
        ("Bill to: Sharma Traders, Pune", False),
    ]
    yy = ay + 42
    for t, b in rows:
        s.text(ax + 9, yy, t, 8.6, "bold" if b else "normal", "start", "#1A2233")
        yy += 15
    s.el.append(f'<line x1="{ax + 8}" y1="{yy}" x2="{ax + aw - 8}" y2="{yy}" stroke="#C5CDD9"/>')
    for label, amt in [("A4 paper, 50 reams", "10,000.00"), ("CGST @ 9%", "900.00"), ("SGST @ 9%", "900.00")]:
        yy += 15
        s.text(ax + 9, yy, label, 8.6, anchor="start", fill="#1A2233")
        s.text(ax + aw - 9, yy, amt, 8.6, anchor="end", fill="#1A2233")
    yy += 8
    s.el.append(f'<line x1="{ax + 8}" y1="{yy}" x2="{ax + aw - 8}" y2="{yy}" stroke="#C5CDD9"/>')
    yy += 14
    s.text(ax + 9, yy, "Total (INR)", 8.8, "bold", "start", "#1A2233")
    s.text(ax + aw - 9, yy, "11,800.00", 8.8, "bold", "end", "#1A2233")

    # (b) OCR output
    bx, bw = 204, 156
    s.text(bx + bw / 2, 15, "(b) OCR output", 9, "bold", fill=BLUE)
    s.rect(bx, ay, bw, ah, "#EAF1FA", BLUE, 1.2, 4)
    toks = [
        "TAX INVOICE  [.31,.04]",
        "Sahyadri Office",
        "  Supplies   [.05,.12]",
        "GSTIN: 27ABCDE1234F1Z5",
        "Invoice No: INV/26-27/",
        "  0142       [.05,.20]",
        "Date: 14-11-2026",
        "A4 paper, 50 reams",
        "  10,000.00  [.72,.47]",
        "CGST @ 9%  900.00",
        "SGST @ 9%  900.00",
        "Total (INR) 11,800.00",
    ]
    yy = ay + 16
    for t in toks:
        s.text(bx + 8, yy, t, 8.2, anchor="start", fill="#1A2233", family=MONO)
        yy += 17.6
    # (c) LLM extraction
    cx_, cw_ = 380, 120
    s.text(cx_ + cw_ / 2, 15, "(c) Schema-guided LLM", 9, "bold", fill=NAVY)
    p1 = s.box(cx_, ay + 4, cw_, 56, "Prompt", ["field list + rules", "+ JSON schema"], "ai", 9.4, 8.2)
    p2 = s.box(cx_, ay + 90, cw_, 50, "LLM", ["text + layout cues"], "ai", 9.4, 8.2)
    p3 = s.box(cx_, ay + 170, cw_, 56, "Parser", ["schema-valid JSON", "+ confidence c_k"], "ai", 9.4, 8.2)
    s.arrow([(p1["cx"], p1["b"]), (p2["cx"], p2["y"])])
    s.arrow([(p2["cx"], p2["b"]), (p3["cx"], p3["y"])])
    # (d) JSON
    dx, dw = 518, 174
    s.text(dx + dw / 2, 15, "(d) Structured JSON", 9, "bold", fill=TEAL)
    s.rect(dx, ay, dw, ah, "#F7FAFA", TEAL, 1.2, 4)
    js = [
        "{",
        ' "invoice_number": "INV/26-27/0142",',
        ' "invoice_date": "2026-11-14",',
        ' "vendor_name": "Sahyadri Office',
        '                 Supplies",',
        ' "vendor_gstin": "27ABCDE1234F1Z5",',
        ' "taxable_amount": 10000.00,',
        ' "cgst": 900.00,',
        ' "sgst": 900.00,',
        ' "igst": 0.00,',
        ' "total_amount": 11800.00,',
        ' "confidence": {',
        '   "vendor_gstin": 0.97, ... }',
        "}",
    ]
    yy = ay + 14
    for t in js:
        s.text(dx + 7, yy, t, 7.9, anchor="start", fill="#1A2233", family=MONO)
        yy += 15.6
    # arrows between stages
    s.arrow([(ax + aw + 2, ay + ah / 2), (bx - 2, ay + ah / 2)])
    s.arrow([(bx + bw + 2, ay + ah / 2), (cx_ - 2, ay + ah / 2)])
    s.arrow([(cx_ + cw_ + 2, ay + ah / 2), (dx - 2, ay + ah / 2)])
    s.rect(10, 284, 682, 24, "#F3F5F9", "#D5DCE8", 1, 4)
    s.text(351, 296, "Illustrative example with fictional values (format-valid GSTIN). Not an experimental result.", 8.6, italic=True, fill="#33415C")
    s.save("fig3_extraction")


# --------------------------------------------------------------------------- Figure 4
def fig4_hitl():
    W, H = 350, 430
    s = SVG(W, H)
    cx, bw = 196, 176
    ai = s.box(cx - bw / 2, 12, bw, 52, "AI Extraction", ["fields ŷ_k with confidence", "c_k ∈ [0, 1]"], "ai", 9.6, 8.4)
    # mini confidence bars
    val = s.box(cx - bw / 2, 92, bw, 50, "Rule-Based Validation", ["V(r) ∈ {0, 1}; violated rules", "listed per field"], "validate", 9.6, 8.4)
    d = s.diamond(cx, 186, 176, 50, ["Risk routing", "ρ(r)"], "human", 9.4)
    qc = s.box(cx - 172 / 2 - 4 - 46, 242, 120, 50, "Quick Confirmation", ["low risk: approve", "in one action"], "human", 9, 8.2)
    fc = s.box(cx + 4 - 10, 242, 120, 50, "Field Correction", ["high risk: reviewer", "edits flagged fields"], "human", 9, 8.2)
    vr = s.box(cx - bw / 2, 322, bw, 42, "Verified Record", ["approved by a named reviewer"], "output", 9.6, 8.4)
    log = s.box(cx - bw / 2, 382, bw, 38, "Correction Log", ["original vs corrected value"], "input", 9.2, 8.2)
    s.arrow([(cx, ai["b"]), (cx, val["y"])])
    s.arrow([(cx, val["b"]), (cx, d["y"])])
    s.arrow([(d["x"] + 20, d["cy"] + 10), (qc["cx"], qc["y"])], TEAL, label="ρ = 0", lpos=(qc["cx"] - 22, d["cy"] + 22), lsize=8.2)
    s.arrow([(d["r"] - 20, d["cy"] + 10), (fc["cx"], fc["y"])], AMBER, dash=True, label="ρ = 1", lpos=(fc["cx"] + 30, d["cy"] + 22), lsize=8.2)
    s.arrow([(qc["cx"], qc["b"]), (qc["cx"], vr["y"])])
    s.arrow([(fc["cx"], fc["b"]), (fc["cx"], vr["y"])])
    s.arrow([(cx, vr["b"]), (cx, log["y"])], GREY, dash=True)
    # feedback loop on the left
    s.arrow([(log["x"], log["cy"]), (22, log["cy"]), (22, ai["cy"]), (ai["x"], ai["cy"])], GREY, dash=True)
    s.text(30, 118, ["error analysis,", "prompt & rule", "refinement"], 7.8, anchor="start", fill=GREY, italic=True)
    s.save("fig4_hitl")


# --------------------------------------------------------------------------- Figure 5
def fig5_dataflow():
    W, H = 700, 330
    s = SVG(W, H)
    cl = s.box(8, 22, 82, 44, "Client", ["document source"], "input", 9.4, 8)
    staff = s.box(8, 250, 82, 44, "CA Staff", ["reviewer"], "input", 9.4, 8)
    px = [112, 226, 340, 454]
    names = [("1.0 Ingest", ["& store"]), ("2.0 OCR &", ["classify"]), ("3.0 Extract", ["fields"]), ("4.0 Validate", ["& route"])]
    procs = [s.box(x, 110, 86, 50, t, sub, "process" if i < 2 else ("ai" if i == 2 else "validate"), 9.4, 8.6, rx=14) for i, (x, (t, sub)) in enumerate(zip(px, names))]
    rev = s.box(454, 250, 86, 44, "5.0 Human", ["review"], "human", 9.4, 8.6, rx=14)
    d1 = s.store(112, 200, 112, 30, ("D1", "Document files"))
    d2 = s.store(262, 200, 150, 30, ("D2", "Extraction records"), None)
    d3 = s.store(330, 30, 132, 30, ("D3", "Client master"), None)
    d4 = s.store(250, 270, 150, 30, ("D4", "Audit / correction log"), None)
    dm = s.box(592, 96, 102, 54, "CAWise Document", ["Management", "(verification status)"], "cawise", 9.2, 8.2)
    tk = s.box(592, 196, 102, 54, "CAWise Tasks &", ["Compliance", "(e.g. GST working)"], "cawise", 9.2, 8.2)

    s.arrow([(cl["r"], cl["cy"]), (procs[0]["cx"], cl["cy"]), (procs[0]["cx"], procs[0]["y"])], label="invoice / receipt", lpos=(cl["r"] + 2, cl["cy"] - 9), lanchor="start", lsize=8)
    for a, b, lab in [(procs[0], procs[1], "image"), (procs[1], procs[2], "text + type"), (procs[2], procs[3], "JSON + c_k")]:
        s.arrow([(a["r"], a["cy"]), (b["x"], b["cy"])])
        s.text((a["r"] + b["x"]) / 2, a["y"] - 9, lab, 7.6, fill=NAVY, italic=True)
    s.arrow([(procs[0]["cx"] - 18, procs[0]["b"]), (procs[0]["cx"] - 18, d1["y"])], GREY)
    s.arrow([(procs[2]["cx"], procs[2]["b"]), (procs[2]["cx"], d2["y"])], GREY)
    s.arrow([(d3["cx"], d3["b"]), (d3["cx"], 72), (procs[3]["cx"], 72), (procs[3]["cx"], procs[3]["y"])], GREY, label="GSTIN, state", lpos=(procs[3]["cx"] + 4, 64), lanchor="start", lsize=7.6)
    s.arrow([(procs[3]["cx"], procs[3]["b"]), (rev["cx"], rev["y"])], AMBER, dash=True, label="flagged", lpos=(procs[3]["cx"] + 6, 205), lanchor="start", lsize=7.6)
    s.arrow([(staff["r"], staff["cy"] - 6), (rev["x"], rev["cy"] - 6)], AMBER, label="decisions / corrections", lpos=(200, staff["cy"] - 15), lsize=7.6)
    s.arrow([(rev["x"], rev["cy"] + 8), (d4["r"] + 2, rev["cy"] + 8)], GREY)
    s.arrow([(procs[3]["r"], procs[3]["cy"] - 10), (dm["x"], procs[3]["cy"] - 10)], TEAL, label="confirmed", lpos=(566, procs[3]["cy"] - 19), lsize=7.6)
    s.arrow([(rev["r"], rev["cy"]), (566, rev["cy"]), (566, dm["b"] - 10), (dm["x"], dm["b"] - 10)], NAVY, label="verified", lpos=(562, 236), lanchor="end", lsize=7.6)
    s.arrow([(dm["cx"], dm["b"]), (tk["cx"], tk["y"])], NAVY, label="linked record", lpos=(dm["cx"] + 4, (dm["b"] + tk["y"]) / 2), lanchor="start", lsize=7.6)
    s.text(643, 280, ["Existing CAWise modules", "(UI prototype; backend", "planned)"], 7.8, fill=NAVY, italic=True)
    s.save("fig5_dataflow")


if __name__ == "__main__":
    fig1_architecture()
    fig2_workflow()
    fig3_extraction()
    fig4_hitl()
    fig5_dataflow()
