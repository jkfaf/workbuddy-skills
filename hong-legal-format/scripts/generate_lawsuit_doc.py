#!/usr/bin/env python3
"""
鸿-格式 · lawsuit 格式生成器（起诉状/上诉状/仲裁申请书）

用法:
    python generate_lawsuit_doc.py <文书JSON路径> <输出.docx路径>

JSON 结构见 SKILL.md 第 5 节或 references/lawsuit_example.json。

格式规格（源自刘丹案《格式模板.docx》，2026-08 解析定稿）:
- 页边距: 上下2.54cm，左右3.17cm
- 标题: 仿宋/Times New Roman 22pt 加粗 居中，1.5倍行距，段后12磅
- 正文: 仿宋/Times New Roman 14pt，行距固定值20磅，首行缩进0.99cm（2字符）
- 当事人标签加粗（名称不加粗）；"诉讼请求：""事实与理由："等加粗
- 此致（缩进）；受理机构顶格；具状人/日期右对齐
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
        if party.get('rep'):
            add_text(doc, party['rep'])

    # === 请求 ===
    if data.get('claims'):
        add_text(doc, data['claims_title'], bold=True)
        for c in data['claims']:
            add_text(doc, c)

    # === 事实与理由 ===
    if data.get('facts'):
        add_text(doc, data['facts_title'], bold=True)
        for f in data['facts']:
            # 小标题（以中文数字+顿号开头，如"一、""二、"）加粗
            add_text(doc, f, bold=bool(re.match(r'^[一二三四五六七八九十]+、', f)))

    # === 落款 ===
    add_text(doc, '此致')
    add_text(doc, data['court'], first_indent=False)

    doc.add_paragraph()  # 空行

    add_text(doc, data['signer'], alignment=WD_ALIGN_PARAGRAPH.RIGHT)
    add_text(doc, data.get('date', '　　年　　月　　日'),
             alignment=WD_ALIGN_PARAGRAPH.RIGHT)

    # === 附件（可选） ===
    if data.get('attachments'):
        add_text(doc, '附：', bold=True, first_indent=False)
        for a in data['attachments']:
            add_text(doc, a)

    return doc


def main():
    if len(sys.argv) < 3:
        print('用法: python generate_lawsuit_doc.py <文书JSON路径> <输出.docx路径>')
        sys.exit(1)

    json_path, output_path = sys.argv[1], sys.argv[2]
    with open(json_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    doc = build_doc(data)
    doc.save(output_path)
    print(f'生成: {output_path}')


if __name__ == '__main__':
    main()
