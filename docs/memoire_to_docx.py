"""Convert MEMOIRE markdown to Word (.docx) with ESIG formatting."""
import re
import sys
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor


def set_cell_shading(cell, color_hex: str) -> None:
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), color_hex)
    cell._tc.get_or_add_tcPr().append(shading)


def configure_document(doc: Document) -> None:
    section = doc.sections[0]
    section.top_margin = Cm(2.5)
    section.bottom_margin = Cm(2.5)
    section.left_margin = Cm(3)
    section.right_margin = Cm(2)

    normal = doc.styles["Normal"]
    normal.font.name = "Times New Roman"
    normal.font.size = Pt(13)
    pf = normal.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    pf.space_after = Pt(6)
    pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    for level in range(1, 5):
        style = doc.styles[f"Heading {level}"]
        style.font.name = "Times New Roman"
        style.font.bold = True
        style.font.color.rgb = RGBColor(0, 0, 0)
        style.paragraph_format.line_spacing_rule = WD_LINE_SPACING.DOUBLE
        style.paragraph_format.space_before = Pt(12)
        style.paragraph_format.space_after = Pt(6)
        if level == 1:
            style.font.size = Pt(14)
        elif level == 2:
            style.font.size = Pt(13)
        else:
            style.font.size = Pt(13)


def add_inline_formatting(paragraph, text: str, default_bold=False):
    if default_bold:
        run = paragraph.add_run(text)
        run.bold = True
        run.font.name = "Times New Roman"
        run.font.size = Pt(13)
        return

    parts = re.split(r"(\*\*[^*]+\*\*)", text)
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        else:
            run = paragraph.add_run(part)
        run.font.name = "Times New Roman"
        run.font.size = Pt(13)


def add_paragraph(doc, text: str, style=None, center=False, bold=False):
    p = doc.add_paragraph(style=style)
    if center:
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif style is None:
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
    add_inline_formatting(p, text, default_bold=bold)
    return p


def parse_table_row(line: str) -> list[str]:
    return [c.strip() for c in line.strip().strip("|").split("|")]


def is_table_separator(line: str) -> bool:
    return bool(re.match(r"^\|[\s\-:|]+\|$", line.strip()))


def add_table(doc, rows: list[list[str]], caption: str | None = None):
    if not rows:
        return
    if caption:
        p = doc.add_paragraph()
        run = p.add_run(caption)
        run.bold = True
        run.font.name = "Times New Roman"
        run.font.size = Pt(13)

    num_cols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=num_cols)
    table.style = "Table Grid"

    for i, row_data in enumerate(rows):
        for j in range(num_cols):
            cell_text = row_data[j] if j < len(row_data) else ""
            cell = table.rows[i].cells[j]
            cell.text = ""
            p = cell.paragraphs[0]
            clean = re.sub(r"\*\*([^*]+)\*\*", r"\1", cell_text)
            add_inline_formatting(p, clean, default_bold=(i == 0))
            for run in p.runs:
                run.font.size = Pt(11)

    source = doc.add_paragraph()
    srun = source.add_run("Source : Elaboration personnelle")
    srun.italic = True
    srun.font.name = "Times New Roman"
    srun.font.size = Pt(11)
    doc.add_paragraph()


def convert_md_to_docx(md_path: Path, docx_path: Path):
    content = md_path.read_text(encoding="utf-8")
    lines = content.splitlines()
    doc = Document()
    configure_document(doc)

    i = 0
    table_buffer: list[list[str]] = []
    pending_caption: str | None = None

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith("Tableau ") and stripped.endswith("**"):
            pending_caption = stripped.strip("*")
            i += 1
            continue

        if stripped.startswith("|") and not is_table_separator(stripped):
            table_buffer.append(parse_table_row(stripped))
            i += 1
            if i < len(lines) and is_table_separator(lines[i].strip()):
                i += 1
            continue

        if table_buffer:
            add_table(doc, table_buffer, pending_caption)
            table_buffer = []
            pending_caption = None

        if is_table_separator(stripped):
            i += 1
            continue

        if stripped == "[[PAGE_BREAK]]":
            doc.add_page_break()
            i += 1
            continue

        if stripped == "---":
            doc.add_paragraph()
            i += 1
            continue

        if stripped.startswith("# "):
            doc.add_heading(stripped[2:].strip(), level=0)
            i += 1
            continue

        if stripped.startswith("## "):
            title = stripped[3:].strip()
            if title.startswith("CHAPITRE") or title.startswith("PARTIE") or title.startswith("CONCLUSION"):
                doc.add_page_break()
            doc.add_heading(title, level=1)
            i += 1
            continue

        if stripped.startswith("### "):
            doc.add_heading(stripped[4:].strip(), level=2)
            i += 1
            continue

        if stripped.startswith("#### "):
            doc.add_heading(stripped[5:].strip(), level=3)
            i += 1
            continue

        if re.match(r"^\d+\.\s", stripped):
            text = re.sub(r"^\d+\.\s", "", stripped)
            p = doc.add_paragraph(style="List Number")
            add_inline_formatting(p, text)
            i += 1
            continue

        if stripped.startswith("- "):
            p = doc.add_paragraph(style="List Bullet")
            add_inline_formatting(p, stripped[2:])
            i += 1
            continue

        if stripped.startswith("*") and stripped.endswith("*") and not stripped.startswith("**"):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            run = p.add_run(stripped.strip("*"))
            run.italic = True
            run.font.name = "Times New Roman"
            run.font.size = Pt(13)
            i += 1
            continue

        if not stripped:
            i += 1
            continue

        add_paragraph(doc, stripped)
        i += 1

    if table_buffer:
        add_table(doc, table_buffer, pending_caption)

    doc.save(docx_path)
    print(f"Created: {docx_path}")


if __name__ == "__main__":
    base = Path(__file__).parent
    md = base / "MEMOIRE-TONTINEPRO.md"
    out = base / "MEMOIRE-TONTINEPRO.docx"
    if len(sys.argv) > 1:
        md = Path(sys.argv[1])
    if len(sys.argv) > 2:
        out = Path(sys.argv[2])
    convert_md_to_docx(md, out)
