#!/usr/bin/env python3
"""
鸿-格式 · defense 格式生成器（民事答辩状 / 劳动人事争议仲裁答辩书 / 答辩意见）

用法:
    python generate_defense_doc.py <答辩状JSON路径> <输出.docx路径>

JSON 结构见 references/defense_example.json。

格式规格（承继 lawsuit 格式，并适配答辩状称谓）:
- 页边距: 上下2.54cm，左右3.17cm
- 标题: 仿宋/Times New Roman 22pt 加粗 居中，1.5倍行距，段后12磅
- 正文: 仿宋/Times New Roman 14pt，行距固定值20磅，首行缩进0.99cm（2字符）
- 当事人标签加粗（名称不加粗）；"答辩请求：""事实与理由："等加粗
- 此致（缩进）；受理机构顶格；答辩人/日期右对齐
- 可选 `tables` 字段：在"附："之后插入表格（法条对照表 / 类案对照表），
  表格字体 12pt 仿宋/Times New Roman，表头加粗居中，行距固定值 16 磅

2026-09-23 对齐 lawsuit 脚本能力：补 `tables` 附表、`rep` 数组分行、
`add_spacer` 受控空行、facts 小标题正则支持"（一）"。
"""

import json
import sys
import os
import re

from docx import Document
from docx.shared import Pt, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.oxml.ns import qn

# ============ 格式常量 ============
FONT_LATIN = 'Times New Roman'
FONT_EA = '仿宋'
TITLE_SIZE = 22          # 二号
BODY_SIZE = 14           # 四号
FIRST_LINE_INDENT = Cm(0.99)   # 2字符（14pt）
LINE_SPACING = Pt(20)    # 固定值20磅
A4_WIDTH_CM = 21.0       # A4 纸宽
MARGIN_LR_CM = 3.17      # 左右页边距
USABLE_WIDTH_CM = A4_WIDTH_CM - MARGIN_LR_CM * 2   # 可用正文宽度 14.66cm


def set_run_font(run, size=BODY_SIZE, bold=False):
    """设置字体：中文仿宋 + 西文Times New Roman（三个rFonts属性必须同时设）"""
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


def add_labeled(doc, label, rest, label_bold=True):
    """标签加粗 + 内容不加粗（同一段落）"""
    para = add_para(doc)
    r1 = para.add_run(label)
    set_run_font(r1, bold=label_bold)
    r2 = para.add_run(rest)
    set_run_font(r2, bold=False)
    return para


def add_spacer(doc, pts=12):
    """受控空行：行距固定值 pts 磅，段前段后 0，无缩进。

    不用 doc.add_paragraph()——那会继承 Normal 样式的 1.08 倍行距 + 8 磅段后，
    在不同渲染器（Word / WPS / 腾讯文档）里留出的空隙大小不一致。
    """
    p = doc.add_paragraph()
    pf = p.paragraph_format
    pf.line_spacing_rule = WD_LINE_SPACING.EXACTLY
    pf.line_spacing = Pt(pts)
    pf.space_before = Pt(0)
    pf.space_after = Pt(0)
    pf.first_line_indent = Cm(0)
    return p


def add_table(doc, spec, size=12):
    """插入表格。spec = {"title": str, "headers": [...], "rows": [[...], ...], "widths": [cm, ...]}

    - 列宽：默认按可用宽度（21cm - 3.17cm×2 = 14.66cm）均分；建议传 widths 显式指定。
    - 布局：tblLayout=fixed + autofit=False，保证各渲染器下宽度一致。
    - 表头行跨页重复（tblHeader），避免长表跨页后无表头。
    - 字体：仿宋/Times New Roman，默认 12pt；表头加粗居中；单元格无缩进、行距固定值 16 磅。
    """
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

    # 固定布局，防止渲染器自行重算列宽
    tblPr = table._tbl.tblPr
    layout = tblPr.find(qn('w:tblLayout'))
    if layout is None:
        layout = tblPr.makeelement(qn('w:tblLayout'), {})
        tblPr.append(layout)
    layout.set(qn('w:type'), 'fixed')

    # 列宽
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

    # 表头跨页重复
    trPr = table.rows[0]._tr.get_or_add_trPr()
    if trPr.find(qn('w:tblHeader')) is None:
        trPr.append(trPr.makeelement(qn('w:tblHeader'), {}))

    for r in rows:
        cells = table.add_row().cells
        for i in range(ncol):
            fill(cells[i], r[i] if i < len(r) else '')

    # 每行单元格宽度与列宽对齐（Word 以单元格 tcW 为准）
    for row in table.rows:
        for i, cell in enumerate(row.cells):
            cell.width = Cm(widths[i])

    add_spacer(doc, 12)  # 表后紧凑空行，仅 12 磅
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

    # === 当事人信息 ===
    for party in data.get('parties', []):
        add_labeled(doc, party['label'], party['text'])
        reps = party.get('rep')
        if reps:
            # rep 可为字符串，也可为字符串数组（如"住所：…""法定代表人：…"分行书写）
            for line in ([reps] if isinstance(reps, str) else reps):
                add_text(doc, line)

    # === 答辩请求 ===
    if data.get('claims'):
        add_text(doc, data['claims_title'], bold=True)
        for c in data['claims']:
            add_text(doc, c)

    # === 事实与理由 ===
    if data.get('facts'):
        add_text(doc, data['facts_title'], bold=True)
        for f in data['facts']:
            # 小标题（"一、""二、"或"（一）""（二）"开头）加粗
            add_text(doc, f, bold=bool(re.match(r'^(?:[一二三四五六七八九十]+、|（[一二三四五六七八九十]+）)', f)))

    # === 落款 ===
    add_text(doc, '此致')
    add_text(doc, data['court'], first_indent=False)

    add_spacer(doc, 20)  # 落款前空一行（固定值 20 磅，与正文行高一致）

    # 落款右对齐且无首行缩进（否则整行左移 0.99cm，贴不到右边距）
    add_text(doc, data['signer'], alignment=WD_ALIGN_PARAGRAPH.RIGHT,
             first_indent=False)
    add_text(doc, data.get('date', '　　年　　月　　日'),
             alignment=WD_ALIGN_PARAGRAPH.RIGHT, first_indent=False)

    # === 附件（可选） ===
    if data.get('attachments'):
        add_text(doc, '附：', bold=True, first_indent=False)
        for a in data['attachments']:
            add_text(doc, a)

    # === 附表（可选）：法条对照表 / 类案对照表 ===
    for spec in data.get('tables', []):
        add_table(doc, spec)

    return doc


def main():
    if len(sys.argv) < 3:
        print('用法: python generate_defense_doc.py <答辩状JSON路径> <输出.docx路径>')
        sys.exit(1)

    json_path, output_path = sys.argv[1], sys.argv[2]
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    doc = build_doc(data)
    doc.save(output_path)
    print(f'生成: {output_path}')


if __name__ == '__main__':
    main()
