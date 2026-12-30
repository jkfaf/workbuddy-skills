#!/usr/bin/env python3
"""
鸿-代理：基于模板文件复制+文本替换生成代理材料。
保证格式、样式与模板一模一样，只替换案件相关信息。

用法:
    python generate.py <输出目录> '<JSON>'

JSON 格式:
{
    "client_name": "武汉三鑫天地游乐开发有限公司",
    "client_address": "湖北省武汉市江岸区上海路8号",
    "client_phone": "027-82353166",
    "opponent": "崔兢轶",
    "case_type": "排除妨害纠纷",
    "court": "武汉市江岸区人民法院",
    "lawyers": ["李鸿"],
    "stage": "二审",
    "contract_template": "/path/to/1-1 委托代理合同.docx",
    "auth_template": "/path/to/1-2授权委托书.docx",
    "letter_template": "/path/to/所函_converted.docx"
}

可选字段:
    lawyers  - 代理律师名单，如 ["李鸿"]（默认模板为闵寿池、李鸿两人）
               授权委托书中不在名单内的律师及其电话段落会被整段删除
    stage    - 代理阶段，如 "二审"（默认模板为一审）

替换机制（两层）:
第一层 — 段落级全量替换（replace_in_runs）:
  拼接段落所有 run 文本，在完整字符串中执行精确匹配替换。
  - 原模板委托人名称 → JSON中的 client_name
  - 原模板对方当事人 → JSON中的 opponent
  - 原模板案由 → JSON中的 case_type
  - 原模板法院 → JSON中的 court

第二层 — 上下文替换（replace_paragraph_level）:
  当模板文本被分散存储时（如委托人名称仅"武汉"出现于部分段落），
  通过上下文模式匹配定位段落并追加替换。
  - 甲方地址/电话空白处 → JSON中的 client_address / client_phone
"""
import json
import os
import sys
from docx import Document
from docx.oxml.ns import qn

# ============ 模板中的原始值（用于替换匹配） ============
TEMPLATE_CLIENT = "武汉盛鑫仁达机械工程有限公司"
TEMPLATE_OPPONENT = "武汉市新洲区宇汇机械设备经营部（个体工商户）"
TEMPLATE_CASE_TYPE = "租赁合同纠纷"
TEMPLATE_COURT = "武汉市东西湖区人民法院"

# 律师费金额清空（保留条款结构，金额留空待填）
FEE_REPLACEMENTS = {
    "20000 ": "      ",
    "  贰万元整": "          ",
}

# 模板中的律师组合（用于 lawyers 字段替换）
TEMPLATE_LAWYER_PAIR = "闵寿池、李鸿"
TEMPLATE_LAWYER_REMOVE = "闵寿池"  # lawyers 中不含此人时删除其段落


def build_extra_replacements(case):
    """根据可选字段 lawyers / stage 构建附加替换表"""
    extra = {}
    if case.get("stage"):
        extra["一审"] = case["stage"]
    if case.get("lawyers"):
        extra[TEMPLATE_LAWYER_PAIR] = "、".join(case["lawyers"])
    return extra


def replace_in_runs(paragraph, replacements):
    """在段落的runs中做文本替换，保持格式不变。
    支持跨run替换：当模板文本分散在多个run中时，先拼接全文替换后再分配回各run。"""
    if not paragraph.runs:
        return

    full_text = "".join(run.text for run in paragraph.runs)
    new_text = full_text
    for old, new in replacements.items():
        if old in new_text:
            new_text = new_text.replace(old, new)

    if new_text != full_text:
        # 将替换后的文本放回第一个run，清空其余
        paragraph.runs[0].text = new_text
        for run in paragraph.runs[1:]:
            run.text = ""


def replace_paragraph_level(doc, context_replacements):
    """段落级上下文替换：当模板文本可能被分散或截断时使用。
    context_replacements: [(pattern_fn, replacements_dict), ...]
    pattern_fn 接收段落全文，返回 True 表示应在此段落中应用 replacements_dict。"""
    for para in doc.paragraphs:
        for pattern_fn, reps in context_replacements:
            full = "".join(run.text for run in para.runs)
            if pattern_fn(full):
                new_text = full
                for old, new in reps.items():
                    if old in new_text:
                        new_text = new_text.replace(old, new)
                        break  # 各键为互斥的空格/截断变体，仅应用首个命中项，防止叠加替换
                if new_text != full:
                    para.runs[0].text = new_text
                    for run in para.runs[1:]:
                        run.text = ""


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


def process_contract(case, template_path, output_dir):
    """委托代理合同 — 复制模板，替换当事人、案由等信息"""
    doc = Document(template_path)

    replacements = {
        TEMPLATE_CLIENT: case["client_name"],
        TEMPLATE_OPPONENT: case["opponent"],
        TEMPLATE_CASE_TYPE: case["case_type"],
    }

    # 上下文替换：处理模板中名称被截断的情况
    # 注意：段落中"甲方与武汉…"的"武汉"是对方当事人的截断片段，应替换为对方名称
    context_replacements = [
        # 对方当事人截断片段："甲方与武汉" → "甲方与<对方当事人>"
        (
            lambda t: "甲方与武汉" in t,
            {"甲方与武汉": f"甲方与{case['opponent']}"}
        ),
        # 对方当事人截断片段："乙方接受…在 武汉盛纠纷 一案" → "在 <委托人>与<对方><案由> 一案"
        # （案由已正确替换的段落跳过，防止二次替换导致案由重复）
        (
            lambda t: "乙方接受" in t and case["case_type"] not in t
                      and ("武汉盛纠纷" in t or "武汉盛" in t),
            {
                "武汉盛纠纷": f"{case['client_name']}与{case['opponent']}{case['case_type']}",
                "武汉盛": f"{case['client_name']}与{case['opponent']}",
            }
        ),
        # 委托人名称截断为"武汉"的段落（"委托人（甲方）：武汉"等）
        (
            lambda t: "委托人" in t and case["client_name"] not in t,
            {"武汉": case["client_name"]}
        ),
        # 上下文替换：案由残留文本（"合同纠纷""盛纠纷"等）
        # （案由已正确替换的段落跳过，防止"建设工程施工合同纠纷"等以"合同纠纷"
        #   结尾的案由被二次替换导致重复）
        (
            lambda t: case["case_type"] not in t
                      and ("甲方与" in t or "乙方接受" in t or "合同纠纷" in t or "盛纠纷" in t),
            {
                " 合同纠纷 ": f" {case['case_type']} ",
                "合同纠纷  ": f"{case['case_type']}  ",
                "  合同纠纷": f"  {case['case_type']}",
                "盛纠纷": case['case_type'],
            }
        ),
    ]

    for para in doc.paragraphs:
        replace_in_runs(para, replacements)
        replace_in_runs(para, build_extra_replacements(case))
        # 律师费金额清空
        replace_in_runs(para, FEE_REPLACEMENTS)
        # 填充甲方地址和电话（模板中为空白）
        for run in para.runs:
            if run.text == "地  址：":
                run.text = f"地  址：{case['client_address']}"
            elif run.text == "电  话： ":
                run.text = f"电  话：{case['client_phone']}"

    replace_paragraph_level(doc, context_replacements)

    output_path = os.path.join(output_dir, "委托代理合同.docx")
    doc.save(output_path)
    print(f"  生成: {output_path}")
    return output_path


def process_authorization(case, template_path, output_dir):
    """授权委托书 — 复制模板，替换当事人、案由等信息

    正文标准句式：现委托上列受委托人在委托人与<对方当事人><案由>一案一审程序
    （"委托人"后直接接"与对方当事人"，不重复委托人全称，且必须体现对方当事人）
    """
    import re
    doc = Document(template_path)

    replacements = {
        TEMPLATE_CLIENT: case["client_name"],
        TEMPLATE_OPPONENT: case["opponent"],
        TEMPLATE_CASE_TYPE: case["case_type"],
    }

    # 正文句式修正：委托人武汉<截断案由"纠纷">→ 委托人与<对方当事人><案由>
    auth_main_pattern = re.compile(r'委托人武汉\s*纠纷')

    for para in doc.paragraphs:
        full = "".join(run.text for run in para.runs)
        if not full:
            continue
        new_text = full
        for old, new in replacements.items():
            new_text = new_text.replace(old, new)
        for old, new in build_extra_replacements(case).items():
            new_text = new_text.replace(old, new)
        # 正文主句：替换为"委托人与<对方><案由>一案"，确保对方当事人不丢失
        if auth_main_pattern.search(new_text):
            new_text = auth_main_pattern.sub(
                f"委托人与{case['opponent']}{case['case_type']}", new_text)
        # 其余段落中截断的委托人名称（如"委托人：武汉"）→ 委托人全称
        elif "现委托" not in new_text and "委托人" in new_text \
                and case["client_name"] not in new_text:
            new_text = new_text.replace("武汉", case["client_name"])
        if new_text != full:
            para.runs[0].text = new_text
            for run in para.runs[1:]:
                run.text = ""

    # 仲裁案件措辞适配（受理机关为仲裁委员会时）
    if "仲裁委员会" in case.get("court", ""):
        arb_reps = {"委托诉讼代理人": "委托代理人", "诉讼请求": "仲裁请求"}
        for para in doc.paragraphs:
            replace_in_runs(para, arb_reps)

    # 律师名单处理：按名单顺序替换/删除模板中的两个受委托人槽位（闵寿池、李鸿）
    # - 名单第 i 人替换到第 i 个槽位；与槽位原律师不同时改写姓名并清空原电话待填
    # - 名单不足两slots人数时，多余槽位的受委托人/电话/代理权限段落整段删除
    lawyers = case.get("lawyers") or []
    if lawyers:
        paras = list(doc.paragraphs)

        def _p_text(p):
            return "".join(r.text for r in p.runs)

        def _strip_ws(s):
            return s.replace(" ", "").replace("\u3000", "")

        def _name_pat(name):
            # 名字中允许夹杂空格（如"李  鸿"）
            return re.compile(r"\s*".join(re.escape(ch) for ch in name))

        slots = ["闵寿池", "李鸿"]  # 模板受委托人槽位（顺序）
        slot_paras = {}
        for i, p in enumerate(paras):
            t = _p_text(p)
            for s in slots:
                if t.strip().startswith("受委托人") and s in _strip_ws(t):
                    phone = None
                    if i + 1 < len(paras) and _p_text(paras[i + 1]).strip().startswith("电"):
                        phone = paras[i + 1]
                    perm = None
                    for q in paras:
                        qt = _p_text(q)
                        if qt.strip().startswith("代理人") and s in _strip_ws(qt):
                            perm = q
                            break
                    slot_paras[s] = (p, phone, perm)

        for idx, s in enumerate(slots):
            if s not in slot_paras:
                continue
            p, phone, perm = slot_paras[s]
            if idx < len(lawyers):
                new_name = lawyers[idx]
                if new_name != s:
                    pat = _name_pat(s)
                    for target in (p, perm):
                        if target is None:
                            continue
                        for r in target.runs:
                            r.text = pat.sub(new_name, r.text)
                    # 新律师电话未知，清空原电话待填
                    if phone is not None:
                        for r in phone.runs:
                            r.text = ""
                        phone.runs[0].text = "电  话："
            else:
                for target in (p, phone, perm):
                    if target is not None:
                        target._element.getparent().remove(target._element)

    output_path = os.path.join(output_dir, "授权委托书.docx")
    doc.save(output_path)
    print(f"  生成: {output_path}")
    return output_path


def process_letter(case, template_path, output_dir):
    """律师事务所函 — 复制转换后的模板，替换法院、当事人、案由等信息，修复对齐"""
    from docx.enum.text import WD_ALIGN_PARAGRAPH
    from docx.shared import Cm

    doc = Document(template_path)

    is_arbitration = "仲裁委员会" in case.get("court", "")

    replacements = {
        TEMPLATE_CLIENT: case["client_name"],
        TEMPLATE_OPPONENT: case["opponent"],
        TEMPLATE_CASE_TYPE: case["case_type"],
        TEMPLATE_COURT: case["court"],
    }
    # 仲裁案件：抬头机关为仲裁委员会，"你院"改"你会"
    if is_arbitration:
        replacements["你院"] = "你会"

    for para in doc.paragraphs:
        replace_in_runs(para, replacements)
        replace_in_runs(para, build_extra_replacements(case))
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
            para.alignment = WD_ALIGN_PARAGRAPH.CENTER
            pf.first_line_indent = None
        elif "湖诚律代字" in text:
            para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            pf.first_line_indent = None
        elif ("人民法院" in text or "仲裁委员会" in text) and "：" in text:
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = None
        elif text.startswith(("你院受理", "你会受理")):
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = Cm(0.74)
        elif text == "特此函告。":
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = Cm(0.74)
        elif "湖北诚明律师事务所" in text and "你院" not in text and "受托" not in text:
            para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            pf.first_line_indent = None
            for run in para.runs:
                run.text = run.text.lstrip()
        elif text.startswith("年") and "月" in text and "日" in text:
            para.alignment = WD_ALIGN_PARAGRAPH.RIGHT
            pf.first_line_indent = None
        elif text.startswith("附："):
            para.alignment = WD_ALIGN_PARAGRAPH.LEFT
            pf.first_line_indent = None

    output_path = os.path.join(output_dir, "律师事务所函.docx")
    doc.save(output_path)
    print(f"  生成: {output_path}")
    return output_path


def main():
    if len(sys.argv) < 3:
        print("用法: python generate.py <输出目录> '<JSON>'")
        sys.exit(1)

    output_dir = sys.argv[1]
    case = json.loads(sys.argv[2])

    os.makedirs(output_dir, exist_ok=True)

    contract_tpl = case.get("contract_template", "")
    auth_tpl = case.get("auth_template", "")
    letter_tpl = case.get("letter_template", "")

    if contract_tpl:
        process_contract(case, contract_tpl, output_dir)
    if auth_tpl:
        process_authorization(case, auth_tpl, output_dir)
    if letter_tpl:
        process_letter(case, letter_tpl, output_dir)

    print(f"\n三份代理材料已生成至: {output_dir}")


if __name__ == "__main__":
    main()
