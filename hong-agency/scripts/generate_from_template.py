#!/usr/bin/env python3
"""
基于模板文件复制+文本替换的方式生成代理材料。
保证格式、样式与模板一模一样，只替换案件相关信息。
"""
import os
import shutil
from docx import Document
from docx.oxml.ns import qn

# ============ 路径 ============
BASE_DIR = "~/Documents/工作台/在办案件/2026-民事/202607 花鸟市场"
TEMPLATE_DIR = "~/Documents/工作台/辅具/v3材料库/【1】通用材料/1 主体信息及代理手续/2 代理手续"

CONTRACT_TEMPLATE = os.path.join(TEMPLATE_DIR, "1-1 委托代理合同.docx")
AUTH_TEMPLATE = os.path.join(TEMPLATE_DIR, "1-2授权委托书.docx")
LETTER_TEMPLATE = "/tmp/所函_converted.docx"  # 从.doc转换而来

# ============ 案件信息 ============
CLIENT_NAME = "武汉三鑫天地游乐开发有限公司"
CLIENT_ADDRESS = "湖北省武汉市江岸区上海路8号"
CLIENT_PHONE = "027-82353166"
CASE_TYPE = "排除妨害纠纷"
COURT = "武汉市江岸区人民法院"

DEFENDANTS = ["崔兢轶", "卢钢金", "张淳", "张金都", "王帮红"]

# ============ 文本替换 ============

def replace_in_runs(paragraph, replacements):
    """在段落的runs中做文本替换，保持格式不变"""
    for run in paragraph.runs:
        for old, new in replacements.items():
            if old in run.text:
                run.text = run.text.replace(old, new)

def fix_ea_font(paragraph, font_name='仿宋'):
    """修复东亚字体设置（用于textutil转换后丢失字体信息的情况）"""
    for run in paragraph.runs:
        rPr = run._element.find(qn('w:rPr'))
        if rPr is not None:
            rFonts = rPr.find(qn('w:rFonts'))
            if rFonts is not None:
                if rFonts.get(qn('w:eastAsia')) is None:
                    rFonts.set(qn('w:eastAsia'), font_name)
                if rFonts.get(qn('w:ascii')) is None:
                    rFonts.set(qn('w:ascii'), 'Times New Roman')
                if rFonts.get(qn('w:hAnsi')) is None:
                    rFonts.set(qn('w:hAnsi'), 'Times New Roman')

def process_contract(defendant, output_dir):
    """委托代理合同 — 复制模板，替换当事人、案由等信息"""
    doc = Document(CONTRACT_TEMPLATE)
    
    replacements = {
        "武汉盛鑫仁达机械工程有限公司": CLIENT_NAME,
        "武汉市新洲区宇汇机械设备经营部（个体工商户）": defendant,
        "租赁合同纠纷": CASE_TYPE,
    }
    
    for para in doc.paragraphs:
        # 通用文本替换
        replace_in_runs(para, replacements)
        # 律师费金额清空
        for run in para.runs:
            if "20000" in run.text:
                run.text = run.text.replace("20000 ", "      ")
            if "贰万元整" in run.text:
                run.text = run.text.replace("  贰万元整", "          ")
        
        # 填充甲方地址和电话（模板中为空白）
        for run in para.runs:
            if run.text == "地  址：":
                run.text = f"地  址：{CLIENT_ADDRESS}"
            elif run.text == "电  话： ":
                run.text = f"电  话：{CLIENT_PHONE}"
    
    output_path = os.path.join(output_dir, "委托代理合同.docx")
    doc.save(output_path)
    print(f"  生成: {output_path}")
    return output_path

def process_authorization(defendant, output_dir):
    """授权委托书 — 复制模板，替换当事人、案由等信息"""
    doc = Document(AUTH_TEMPLATE)
    
    replacements = {
        "武汉盛鑫仁达机械工程有限公司": CLIENT_NAME,
        "武汉市新洲区宇汇机械设备经营部（个体工商户）": defendant,
        "租赁合同纠纷": CASE_TYPE,
    }
    
    for para in doc.paragraphs:
        replace_in_runs(para, replacements)
    
    output_path = os.path.join(output_dir, "授权委托书.docx")
    doc.save(output_path)
    print(f"  生成: {output_path}")
    return output_path

def process_letter(defendant, output_dir):
    """律师事务所函 — 复制转换后的模板，替换法院、当事人、案由等信息，修复对齐"""
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.shared import Pt, Cm

    doc = Document(LETTER_TEMPLATE)

    replacements = {
        "武汉盛鑫仁达机械工程有限公司": CLIENT_NAME,
        "武汉市新洲区宇汇机械设备经营部（个体工商户）": defendant,
        "租赁合同纠纷": CASE_TYPE,
        "武汉市东西湖区人民法院": COURT,
    }

    for para in doc.paragraphs:
        replace_in_runs(para, replacements)
        fix_ea_font(para)

    # 清理textutil转换产生的页码残留文字
    for para in doc.paragraphs:
        if para.text.strip().startswith('PAGE'):
            p_element = para._element
            p_element.getparent().remove(p_element)

    # 修复textutil转换丢失的对齐和缩进
    for para in doc.paragraphs:
        text = para.text.strip()
        pf = para.paragraph_format

        if text == "律师事务所函":
            # 标题：居中
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            pf.first_line_indent = None
        elif "湖诚律代字" in text:
            # 文号：右对齐
            para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            pf.first_line_indent = None
        elif "人民法院" in text and "：" in text:
            # 法院称呼：左对齐，无缩进
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = None
        elif text.startswith("你院受理"):
            # 正文：首行缩进
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = Cm(0.74)
        elif text == "特此函告。":
            # 特此函告：首行缩进
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = Cm(0.74)
        elif "湖北诚明律师事务所" in text and "你院" not in text and "受托" not in text:
            # 律所落款：右对齐，去掉前导空格
            para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            pf.first_line_indent = None
            for run in para.runs:
                run.text = run.text.lstrip()
        elif text.startswith("年") and "月" in text and "日" in text:
            # 日期：右对齐
            para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            pf.first_line_indent = None
        elif text.startswith("附："):
            # 附注：左对齐
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = None

    output_path = os.path.join(output_dir, "律师事务所函.docx")
    doc.save(output_path)
    print(f"  生成: {output_path}")
    return output_path

# ============ 主流程 ============

# 先删除旧文件
for defendant in DEFENDANTS:
    old_dir = os.path.join(BASE_DIR, defendant)
    if os.path.exists(old_dir):
        for fname in os.listdir(old_dir):
            if fname.endswith('.docx'):
                os.remove(os.path.join(old_dir, fname))
        print(f"已清理 {defendant} 文件夹中的旧文件")

# 生成新材料
for defendant in DEFENDANTS:
    output_dir = os.path.join(BASE_DIR, defendant)
    os.makedirs(output_dir, exist_ok=True)
    
    print(f"\n{'='*50}")
    print(f"正在生成 {defendant} 的代理材料...")
    print(f"{'='*50}")
    
    process_contract(defendant, output_dir)
    process_authorization(defendant, output_dir)
    process_letter(defendant, output_dir)

print(f"\n{'='*50}")
print("全部五个案件的代理材料已按模板生成完毕！")
print(f"{'='*50}")
