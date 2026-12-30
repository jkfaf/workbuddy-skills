#!/usr/bin/env python3
"""
鸿-格式 · analysis 格式生成器（法律检索报告 / 法律分析意见）

用法:
    python generate_analysis_doc.py <JSON路径> <输出.docx路径>

与 lawsuit / defense 的差异:
- 无"此致 + 受理机构"，无当事人信息栏；改为「标题 + 副标题 + 引言 + 分节正文 + 落款」
- 正文由 sections 数组驱动，每节 title 自动加粗；节内段落不再识别小标题
- 支持 tables 附表（法条对照表 / 项目认定表 / 类案对照表）

格式规格（承继 lawsuit / defense）:
- 页边距: 上下2.54cm，左右3.17cm
- 标题: 仿宋/Times New Roman 22pt 加粗 居中，1.5倍行距，段后12磅
- 副标题: 14pt 居中，段后12磅
- 正文: 仿宋/Times New Roman 14pt，行距固定值20磅，首行缩进0.99cm
- 落款: 右对齐，无首行缩进
- 附表: 12pt，表头加粗居中跨页重复，列宽合计 14.66cm
"""

import json
import sys
import os

from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml.ns import qn

# ============ 格式常量 ============
FONT_LATIN = 'Times New Roman'
FONT_EA = '仿宋'
TITLE_SIZE = 22          # 二号
BODY_SIZE = 14           # 四号
FIRST_LINE_INDENT = Cm(0.99)
LINE_SPACING = Pt(20)
A4_WIDTH_CM = 21.0
MARGIN_LR_CM = 3.17
USABLE_WIDTH_CM = A4_WIDTH_CM - MARGIN_LR_CM * 2


def set_run_font(run, size=BODY_SIZE, bold=False):
    run.font.name = FONT_LATIN
    run.font.size = Pt(size)
    run.font.bold = bold
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = rPr.makeelement(qn('w:rFonts'), {})
        rPr.insert(0, rFonts)
    rFonts.set(qn('w:eastAsia'), FONT_EA)
    rFonts.set(qn('w:ascii'), FONT_LATIN)
    rFonts.set(qn('w:hAnsi'), FONT_LATIN)


def add_para(doc, alignment=WD_ALIGN_PARAGRAPH.LEFT, first_indent=True,
             space_after=Pt(0)):
    para = doc.add_paragraph()
    para.alignment = alignment
    pf = para.paragraph_format
    if first_indent:
        pf.first_line_indent = FIRST_LINE_INDENT
    pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    pf.line_spacing = LINE_SPACING
    pf.space_before = Pt(0)
    pf.space_after = space_after
    return para


def add_text(doc, text, bold=False, alignment=WD_ALIGN_PARAGRAPH.LEFT,
             first_indent=True):
    para = add_para(doc, alignment=alignment, first_indent=first_indent)
    run = para.add_run(text)
    set_run_font(run, bold=bold)
    return para


def add_spacer(doc, pts=12):
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    pf.line_spacing = Pt(pts)
    pf.space_before = Pt(0)
    pf.space_after = Pt(0)
    pf.first_line_indent = Cm(0)
    return p


def add_table(doc, spec, size=12):
    """插入表格。spec = {"title", "headers", "rows", "widths"}，widths 合计须 14.66cm。"""
    if spec.get('title'):
        p = add_text(doc, spec['title'], bold=True)
        p.paragraph_format.space_after = Pt(6)
        p.paragraph_format.space_before = Pt(6)

    headers = spec['headers']
    rows = spec.get('rows', [])
    ncol = len(headers)
    table = doc.add_table(rows=1, cols=ncol)
    table.style = 'Table Grid'
    table.autofit = False

    tblPr = table._tbl.tblPr
    layout = tblPr.find(qn('w:tblLayout'))
    if layout is None:
        layout = tblPr.makeelement(qn('w:tblLayout'), {})
        tblPr.append(layout)
    layout.set(qn('w:type'), 'fixed')

    default_w = round(USABLE_WIDTH_CM / ncol, 2)
    widths = spec.get('widths') or [default_w] * ncol
    if len(widths) != ncol:
        widths = [default_w] * ncol
    for i, w in enumerate(widths):
        table.columns[i].width = Cm(w)

    def fill(cell, text, bold=False, center=False):
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER if center else WD_ALIGN_PARAGRAPH.LEFT
        pf = p.paragraph_format
        pf.first_line_indent = Cm(0)
        pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
        pf.line_spacing = Pt(16)
        pf.space_before = Pt(0)
        pf.space_after = Pt(0)
        run = p.add_run(text)
        set_run_font(run, size=size, bold=bold)

    for i, h in enumerate(headers):
        fill(table.rows[0].cells[i], h, bold=True, center=True)

    trPr = table.rows[0]._tr.get_or_add_trPr()
    if trPr.find(qn('w:tblHeader')) is None:
        trPr.append(trPr.makeelement(qn('w:tblHeader'), {}))

    for r in rows:
        cells = table.add_row().cells
        for i in range(ncol):
            fill(cells[i], r[i] if i < len(r) else '')

    for row in table.rows:
        for i, cell in enumerate(row.cells):
            cell.width = Cm(widths[i])

    add_spacer(doc, 12)
    return table


def setup_document(doc):
    for section in doc.sections:
        section.top_margin = Cm(2.54)
        section.bottom_margin = Cm(2.54)
        section.left_margin = Cm(3.17)
        section.right_margin = Cm(3.17)
    style = doc.styles['Normal']
    style.font.name = FONT_LATIN
    style.font.size = Pt(BODY_SIZE)
    rPr = style._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = rPr.makeelement(qn('w:rFonts'), {})
        rPr.insert(0, rFonts)
    rFonts.set(qn('w:eastAsia'), FONT_EA)


def build_doc(data):
    doc = Document()
    setup_document(doc)

    # === 标题 ===
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    pf = p.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
    pf.space_after = Pt(12)
    run = p.add_run(data['title'])
    set_run_font(run, size=TITLE_SIZE, bold=True)

    # === 副标题（可选） ===
    if data.get('subtitle'):
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        pf = p.paragraph_format
        pf.line_spacing_rule = WD_LINE_SPACING.ONE_POINT_FIVE
        pf.space_after = Pt(12)
        run = p.add_run(data['subtitle'])
        set_run_font(run, size=BODY_SIZE, bold=False)

    # === 引言（可选） ===
    for t in data.get('lead', []):
        add_text(doc, t)

    # === 分节正文 ===
    for sec in data.get('sections', []):
        if sec.get('title'):
            add_text(doc, sec['title'], bold=True)
        for para in sec.get('paras', []):
            add_text(doc, para)

    # === 落款 ===
    add_spacer(doc, 20)
    if data.get('signer'):
        add_text(doc, data['signer'], alignment=WD_ALIGN_PARAGRAPH.RIGHT,
                 first_indent=False)
    if data.get('date'):
        add_text(doc, data['date'], alignment=WD_ALIGN_PARAGRAPH.RIGHT,
                 first_indent=False)

    # === 附表（可选） ===
    for spec in data.get('tables', []):
        add_table(doc, spec)

    return doc


def main():
    if len(sys.argv) < 3:
        print('用法: python generate_analysis_doc.py <JSON路径> <输出.docx路径>')
        sys.exit(1)

    json_path, output_path = sys.argv[1], sys.argv[2]
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    doc = build_doc(data)
    doc.save(output_path)
    print(f'生成: {output_path}')


if __name__ == '__main__':
    main()
