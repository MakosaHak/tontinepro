"""Convert RAPPORT-AVANCEMENT.md to Word (.docx)."""
import re
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor
from docx.oxml.ns import qn
from docx.oxml import OxmlElement


def set_cell_shading(cell, color_hex: str) -> None:
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), color_hex)
    cell._tc.get_or_add_tcPr().append(shading)


def add_formatted_paragraph(doc, text: str, style=None, bold=False, center=False):
    p = doc.add_paragraph(style=style)
    if center:
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    add_inline_formatting(p, text, default_bold=bold)
    return p


def add_inline_formatting(paragraph, text: str, default_bold=False):
    if default_bold:
        run = paragraph.add_run(text)
        run.bold = True
        return

    parts = re.split(r"(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))", text)
    for part in parts:
        if not part:
            continue
        if part.startswith("**") and part.endswith("**"):
            run = paragraph.add_run(part[2:-2])
            run.bold = True
        elif part.startswith("`") and part.endswith("`"):
            run = paragraph.add_run(part[1:-1])
            run.font.name = "Consolas"
            run.font.size = Pt(9)
        elif re.match(r"\[[^\]]+\]\([^)]+\)", part):
            match = re.match(r"\[([^\]]+)\]\(([^)]+)\)", part)
            if match:
                label, url = match.groups()
                run = paragraph.add_run(label)
                run.font.color.rgb = RGBColor(0x1A, 0x5C, 0x3A)
                run.underline = True
        else:
            paragraph.add_run(part)


def parse_table_row(line: str) -> list[str]:
    cells = [c.strip() for c in line.strip().strip("|").split("|")]
    return cells


def is_table_separator(line: str) -> bool:
    return bool(re.match(r"^\|[\s\-:|]+\|$", line.strip()))


def add_table(doc, rows: list[list[str]]):
    if not rows:
        return
    num_cols = max(len(r) for r in rows)
    table = doc.add_table(rows=len(rows), cols=num_cols)
    table.style = "Table Grid"
    table.autofit = True

    for i, row_data in enumerate(rows):
        for j in range(num_cols):
            cell_text = row_data[j] if j < len(row_data) else ""
            cell = table.rows[i].cells[j]
            cell.text = ""
            p = cell.paragraphs[0]
            clean = re.sub(r"\*\*([^*]+)\*\*", r"\1", cell_text)
            add_inline_formatting(p, clean, default_bold=(i == 0))
            if i == 0:
                set_cell_shading(cell, "1A5C3A")
                for run in p.runs:
                    run.bold = True
                    run.font.color.rgb = RGBColor(0xFF, 0xFF, 0xFF)
                    run.font.size = Pt(9)
            else:
                for run in p.runs:
                    run.font.size = Pt(9)

    doc.add_paragraph()


def convert_md_to_docx(md_path: Path, docx_path: Path):
    content = md_path.read_text(encoding="utf-8")
    lines = content.splitlines()

    doc = Document()

    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1.2)
    section.right_margin = Inches(1.2)

    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(11)

    i = 0
    table_buffer: list[list[str]] = []

    while i < len(lines):
        line = lines[i]
        stripped = line.strip()

        if stripped.startswith("|") and not is_table_separator(stripped):
            table_buffer.append(parse_table_row(stripped))
            i += 1
            if i < len(lines) and is_table_separator(lines[i].strip()):
                i += 1
            continue

        if table_buffer:
            add_table(doc, table_buffer)
            table_buffer = []

        if is_table_separator(stripped):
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
            doc.add_heading(stripped[3:].strip(), level=1)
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
            text = re.sub(r"\[[^\]]+\]\([^)]+\)", lambda m: m.group(0), text)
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
            run.font.size = Pt(10)
            run.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
            i += 1
            continue

        if not stripped:
            i += 1
            continue

        add_formatted_paragraph(doc, stripped)
        i += 1

    if table_buffer:
        add_table(doc, table_buffer)

    doc.save(docx_path)
    print(f"Created: {docx_path}")


if __name__ == "__main__":
    base = Path(__file__).parent
    convert_md_to_docx(
        base / "RAPPORT-AVANCEMENT.md",
        base / "RAPPORT-AVANCEMENT.docx",
    )
