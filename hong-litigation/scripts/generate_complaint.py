#!/usr/bin/env python3
"""
根据案件信息JSON批量生成起诉状/仲裁申请书（docx）。

用法:
    python generate_complaint.py <案件信息JSON路径> <输出目录>

案件信息JSON格式:
[
    {
        "filename": "张三_民事起诉状.docx",
        "doc_type": "起诉状",          // "起诉状" 或 "仲裁申请书"
        "court": "武汉市江岸区人民法院",  // 受理机构
        "plaintiff": {
            "name": "武汉三鑫天地游乐开发有限公司",
            "address": "湖北省武汉市江岸区上海路8号",
            "credit_code": "91420102744772513N",
            "legal_rep": "张伍苹",
            "legal_rep_title": "该公司执行董事",
            "phone": "027-82353166"
        },
        "defendant": {
            "name": "张三",
            "gender": "男",
            "birth": "1970年1月1日",
            "ethnicity": "汉族",
            "address": "武汉市XX区XX路XX号",
            "id_number": "420102000000000000",
            "phone": ""
        },
        "contract": {
            "name": "门面租赁合同",
            "sign_date": "2016年",
            "premises": "武汉市江岸区张公堤堤角段"武汉堤角花鸟宠物大世界"A1区123号",
            "lease_start": "2016年9月28日",
            "lease_end": "2017年9月27日",
            "rent_standard": "6300元/月",
            "deposit": 5000
        },
        "owed_amount": "243890",
        "owed_date": "2026年7月27日",
        "ongoing_rent": "6300元/月"
    }
]

依赖:
    pip install python-docx
"""

import json
import sys
import os
from docx import Document
from docx.shared import Pt, Cm, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn

# ============ 格式常量 ============
FONT_NAME = 'Times New Roman'
TITLE_SIZE = 18
BODY_SIZE = 14
FIRST_LINE_INDENT = Cm(0.74)  # 约2字符（14pt）
LINE_SPACING = Pt(28)         # 固定值28磅
PAGE_MARGIN = Cm(2.54)        # 上下左右各2.54cm

# ============ 辅助函数 ============

def set_run_font(run, size=BODY_SIZE, bold=False):
    """设置run的字体（同时设置西文和东亚字体）"""
    run.font.name = FONT_NAME
    run.font.size = Pt(size)
    run.font.bold = bold
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = rPr.makeelement(qn('w:rFonts'), {})
        rPr.insert(0, rFonts)
    rFonts.set(qn('w:eastAsia'), FONT_NAME)
    rFonts.set(qn('w:ascii'), FONT_NAME)
    rFonts.set(qn('w:hAnsi'), FONT_NAME)

def add_paragraph(doc, text, bold=False, alignment=WD_ALIGN_PARAGRAPH.JUSTIFY,
                  first_indent=True, size=BODY_SIZE, space_after=Pt(0)):
    """添加一个格式化段落"""
    para = doc.add_paragraph()
    para.alignment = alignment
    pf = para.paragraph_format
    if first_indent:
        pf.first_line_indent = FIRST_LINE_INDENT
    pf.line_spacing = LINE_SPACING
    pf.space_before = Pt(0)
    pf.space_after = space_after

    run = para.add_run(text)
    set_run_font(run, size=size, bold=bold)
    return para

def setup_document(doc):
    """设置文档全局格式（页边距、默认样式）"""
    for section in doc.sections:
        section.top_margin = PAGE_MARGIN
        section.bottom_margin = PAGE_MARGIN
        section.left_margin = PAGE_MARGIN
        section.right_margin = PAGE_MARGIN

    style = doc.styles['Normal']
    font = style.font
    font.name = FONT_NAME
    font.size = Pt(BODY_SIZE)
    rPr = style._element.get_or_add_rPr()
    rFonts = rPr.find(qn('w:rFonts'))
    if rFonts is None:
        rFonts = rPr.makeelement(qn('w:rFonts'), {})
        rPr.insert(0, rFonts)
    rFonts.set(qn('w:eastAsia'), FONT_NAME)

# ============ 文书生成 ============

def generate_document(case, output_dir):
    """生成单个案件的起诉状或仲裁申请书"""
    doc = Document()
    setup_document(doc)

    doc_type = case.get('doc_type', '起诉状')
    is_arbitration = (doc_type == '仲裁申请书')

    # 确定称谓
    p_label = '申请人' if is_arbitration else '原告'
    d_label = '被申请人' if is_arbitration else '被告'
    court_label = case.get('court', '')
    fee_label = '仲裁费用' if is_arbitration else '诉讼费用'

    p = case['plaintiff']
    d = case['defendant']
    c = case['contract']

    # === 标题 ===
    title = '仲裁申请书' if is_arbitration else '民事起诉状'
    add_paragraph(doc, title, bold=True, alignment=WD_ALIGN_PARAGRAPH.CENTER,
                  first_indent=False, size=TITLE_SIZE, space_after=Pt(12))

    # === 当事人信息 ===
    plaintiff_text = (
        f"{p_label}：{p['name']}，住所地{p['address']}，"
        f"统一社会信用代码：{p['credit_code']}。"
    )
    add_paragraph(doc, plaintiff_text, bold=True)

    rep_text = f"法定代表人：{p['legal_rep']}，{p.get('legal_rep_title', '该公司执行董事')}。"
    if p.get('phone'):
        rep_text += f"联系方式：{p['phone']}。"
    add_paragraph(doc, rep_text, bold=False)

    defendant_text = (
        f"{d_label}：{d['name']}，{d['gender']}，{d['birth']}出生，"
        f"{d.get('ethnicity', '汉族')}，住{d['address']}，"
        f"公民身份号码{d['id_number']}。"
    )
    if d.get('phone'):
        defendant_text += f"联系方式：{d['phone']}。"
    add_paragraph(doc, defendant_text, bold=True)

    # === 诉讼/仲裁请求 ===
    claim_title = '仲裁请求：' if is_arbitration else '诉讼请求：'
    add_paragraph(doc, claim_title, bold=True)

    owed = case['owed_amount']
    owed_date = case['owed_date']
    ongoing_rent = case.get('ongoing_rent', c.get('rent_standard', ''))

    claims = [
        f"1. 判令{d_label}立即腾退并向{p_label}返还位于{c['premises']}的经营性门面；",
        f"2. 判令{d_label}向{p_label}支付截至{owed_date}止拖欠的房屋占有使用费人民币{owed}元；",
        f"3. 判令{d_label}向{p_label}支付自{owed_date}次日起至实际腾退之日止的房屋占有使用费"
        f"（按合同约定的{ongoing_rent}计算）；",
        f"4. 判令{d_label}向{p_label}支付逾期付款利息"
        f"（以拖欠的房屋占有使用费人民币{owed}元为基数，"
        f"按照同期全国银行间同业拆借中心公布的一年期贷款市场报价利率（LPR）的四倍计算，"
        f"自{owed_date}起算至实际付清之日止）；",
        f"5. 本案{fee_label}由{d_label}承担。",
    ]
    for claim in claims:
        add_paragraph(doc, claim, bold=False)

    # === 事实与理由 ===
    add_paragraph(doc, '事实与理由：', bold=True)

    # 合同签订事实
    fact1 = (
        f"{p_label}与{d_label}于{c['sign_date']}签订《{c['name']}》，"
        f"约定由{d_label}承租{p_label}位于{c['premises']}的经营性门面，"
        f"租赁期限自{c['lease_start']}至{c['lease_end']}止，"
        f"房屋使用费标准为{c['rent_standard']}。"
    )
    add_paragraph(doc, fact1, bold=False)

    # 合同到期后占有使用事实
    fact2 = (
        f"合同签订后，{p_label}依约将房屋交付{d_label}经营使用。"
        f"合同期限届满后，双方未再续签书面租赁合同，"
        f"但{d_label}继续占有、使用该房屋，"
        f"且经{p_label}多次催收，{d_label}至今仍拒不腾退，"
        f"亦未支付合同到期后的房屋占有使用费。"
    )
    add_paragraph(doc, fact2, bold=False)

    # 欠费结算事实
    fact3 = (
        f"经双方结算确认，截至{owed_date}，"
        f"{d_label}累计拖欠房屋占有使用费人民币{owed}元。"
        f"{d_label}的行为已严重侵害{p_label}的合法权益，"
        f"给{p_label}造成重大经济损失。"
    )
    add_paragraph(doc, fact3, bold=False)

    # 法律依据
    law_text = (
        f"根据《中华人民共和国民法典》第七百三十三条、第七百三十四条、"
        f"第五百七十七条、第五百八十四条之规定，"
        f"以及《最高人民法院关于审理城镇房屋租赁合同纠纷案件具体应用法律若干问题的解释》"
        f"（2020修正）第五条之规定，"
        f"租赁期限届满，承租人应当返还租赁物；"
        f"继续占有使用房屋的，应当参照合同约定租金标准支付房屋占有使用费。"
    )
    add_paragraph(doc, law_text, bold=False)

    # 结语
    action = '提起仲裁' if is_arbitration else '提起诉讼'
    court_ref = '贵会' if is_arbitration else '贵院'
    conclusion = (
        f"综上，{d_label}在合同到期后拒不腾退、拒不支付房屋占有使用费的行为已构成违约，"
        f"{p_label}为维护自身合法权益，特依据合同约定及相关法律规定，"
        f"向{court_ref}{action}，恳请依法支持{p_label}的全部{'仲裁' if is_arbitration else '诉讼'}请求。"
    )
    add_paragraph(doc, conclusion, bold=False)

    # === 落款 ===
    add_paragraph(doc, '此致', bold=False, first_indent=False)
    add_paragraph(doc, court_label, bold=False, first_indent=False)

    # 空行
    doc.add_paragraph()

    signer = f"{p_label}：{p['name']}（盖章）"
    add_paragraph(doc, signer, bold=False, alignment=WD_ALIGN_PARAGRAPH.RIGHT,
                  first_indent=False)

    # 日期（左对齐，与模板一致）
    add_paragraph(doc, '2026年7月20日', bold=False,
                  alignment=WD_ALIGN_PARAGRAPH.RIGHT, first_indent=False)

    # === 保存 ===
    output_path = os.path.join(output_dir, case['filename'])
    doc.save(output_path)
    print(f"生成: {output_path}")
    return output_path

def main():
    if len(sys.argv) < 3:
        print("用法: python generate_complaint.py <案件信息JSON路径> <输出目录>")
        sys.exit(1)

    json_path = sys.argv[1]
    output_dir = sys.argv[2]

    os.makedirs(output_dir, exist_ok=True)

    with open(json_path, 'r', encoding='utf-8') as f:
        cases = json.load(f)

    if isinstance(cases, dict):
        cases = [cases]

    print(f"共 {len(cases)} 个案件\n")

    for case in cases:
        generate_document(case, output_dir)

    print(f"\n全部完成，输出目录: {output_dir}")

if __name__ == "__main__":
    main()
