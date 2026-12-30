#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""hong-agency / 代理材料三件套生成器

用途
    基于 assets/ 下的通用模板（纯占位符，不含任何真实当事人信息），
    以「占位符替换 + 条件勾选」方式生成：
      1-委托代理合同.docx
      2-授权委托书.docx
      3-律师事务所函.docx

用法
    python3 generate.py --check '<JSON>'                   # 预检：列出缺失字段（不生成文件，退出码 2）
    python3 generate.py --out <输出目录> --case '<JSON>'    # 生成三份材料并自检
    python3 generate.py --out <目录> --case-file case.json
    python3 generate.py --out <目录> --case '<JSON>' --blank
                                                           # --blank：仅放行「可手填」项
                                                           # （受理法院、律师费金额/条款），
                                                           # 以空白待填形式出稿；当事人、案由、
                                                           # 阶段、承办律师、律所名仍不得缺。

    JSON 字段见 references/schema.json；律所固定信息读 config/firm.json
    （首次使用：cp config/firm.example.json config/firm.json，填好律所信息，只需一次）。

自检
    生成后回读三份 docx 校验：占位符残留、对方当事人缺失、案由重复、
    勾选项数量、所函抬头格式、代理阶段残留、受委托人栏位与律师人数是否一致。
"""
import json
import os
import re
import sys

SKILL_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(SKILL_DIR, 'assets')
CONFIG_PATH = os.path.join(SKILL_DIR, 'config', 'firm.json')
EMPTY_BLANK = '\u3000\u3000\u3000\u3000'

STAGE_OPTIONS = ['一审', '二审', '再审', '执行', '仲裁', '非诉（专项/协商）']
FEE_MODES = {
    'fixed': '固定金额（勾选第三条1.(1)，填金额）',
    'result': '结果挂钩/风险代理（勾选第三条1.(2)，填自撰条款）',
    'both': '固定金额＋结果挂钩并存（两项均勾选）',
}
FIXED_KEYS = ('fixed', 'amount', 'both')
RESULT_KEYS = ('result', 'risk', 'clause', 'both')
# --blank 模式下允许留空待手填的项（不影响抬头与主体一致性判断）
SOFT_KEYS = ('court', 'fee_amount', 'fee_clauses')


# ---------------------------------------------------------------- 依赖自举
def _bootstrap_docx():
    """python-docx 缺失时，在技能目录内建 .venv 装好后重新执行自己。

    依次尝试官方源与国内镜像，单次限时 180 秒；全部失败则给出手工安装指引。
    """
    import subprocess
    venv = os.path.join(SKILL_DIR, '.venv')
    py = os.path.join(venv, 'bin', 'python')

    def has_docx(p):
        return subprocess.run([p, '-c', 'import docx'],
                              stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0

    if not os.path.exists(py):
        sys.stderr.write('[setup] 首次运行：创建 .venv ...\n')
        subprocess.run([sys.executable, '-m', 'venv', venv], check=True)

    if not has_docx(py):
        sys.stderr.write('[setup] 安装依赖 python-docx ...\n')
        indexes = ([], ['-i', 'https://pypi.tuna.tsinghua.edu.cn/simple'],
                   ['-i', 'https://mirrors.aliyun.com/pypi/simple'])
        for extra in indexes:
            try:
                r = subprocess.run([py, '-m', 'pip', 'install', '--disable-pip-version-check',
                                    '--no-input', '-q', 'python-docx'] + extra, timeout=180)
            except subprocess.TimeoutExpired:
                continue
            if r.returncode == 0 and has_docx(py):
                break

    if not has_docx(py):
        sys.stderr.write(
            '\n依赖安装失败。请手动执行以下命令后重试：\n'
            f'  "{py}" -m pip install python-docx -i https://pypi.tuna.tsinghua.edu.cn/simple\n'
            '或将 python-docx 安装到当前 python3 环境：pip3 install python-docx\n')
        sys.exit(5)
    os.execv(py, [py, os.path.abspath(__file__)] + sys.argv[1:])


try:
    import docx  # noqa: F401
except ImportError:
    _bootstrap_docx()

from docx import Document  # noqa: E402
from docx.oxml.ns import qn  # noqa: E402


# ---------------------------------------------------------------- 工具
def s(v):
    return '' if v is None else str(v).strip()


def load_config():
    if not os.path.exists(CONFIG_PATH):
        sys.stderr.write(
            '\n缺少配置文件 config/firm.json\n'
            '首次使用请执行：\n'
            f'  cp "{os.path.join(SKILL_DIR, "config", "firm.example.json")}" "{CONFIG_PATH}"\n'
            '然后填写律所名称、地址、电话、收款账户、收费依据等固定信息（只需填一次）。\n')
        sys.exit(4)
    with open(CONFIG_PATH, encoding='utf-8') as f:
        return json.load(f)


def normalize_case(case):
    """兼容两种写法：client 为对象，或 client_name/client_address/client_phone 平铺。"""
    c = case.get('client')
    if isinstance(c, dict):
        name = s(c.get('name'))
        addr = s(c.get('address'))
        phone = s(c.get('phone'))
    else:
        name = s(c) or s(case.get('client_name'))
        addr = s(case.get('client_address'))
        phone = s(case.get('client_phone'))
    case = dict(case)
    case['client_name'] = name
    case['client_address'] = addr or s(case.get('client_address'))
    case['client_phone'] = phone or s(case.get('client_phone'))
    case['opponent'] = s(case.get('opponent'))
    case['case_type'] = s(case.get('case_type'))
    case['court'] = s(case.get('court'))
    case['stage'] = s(case.get('stage'))
    case['fee_mode'] = s(case.get('fee_mode')).lower()
    return case


def lawyers_of(case):
    out = []
    for item in case.get('lawyers') or []:
        if isinstance(item, str):
            out.append({'name': item.strip(), 'phone': '', 'authority': ''})
        elif isinstance(item, dict):
            out.append({'name': s(item.get('name')), 'phone': s(item.get('phone')),
                        'authority': s(item.get('authority'))})
    return [x for x in out if x['name']]


def is_arbitration(case):
    return ('仲裁' in case['stage']) or ('仲裁委员会' in case['court'])


PERMISSION_ITEMS = {
    '1': '变更或者放弃诉讼请求',
    '2': '承认诉讼请求',
    '3': '提起诉讼和反诉',
    '4': '进行调解或者和解',
    '5': '提起上诉',
    '6': '申请执行',
    '7': '代为收取执行标的',
    '8': '代为领取法律文书',
}


def permission_items(case, cfg):
    """第二条特别授权事项的勾选集合。

    默认：受委托人权限为"特别授权"时勾选 1~8 项；"一般代理"时不勾。
    可用 case["permission_items"] = [1,2,3] 精确指定（如未授权上诉、申请执行）。
    """
    custom = case.get('permission_items')
    if isinstance(custom, list) and custom:
        return [str(x) for x in custom]
    default_auth = s(case.get('permission')) or s(cfg.get('default_permission')) or '特别授权'
    auths = [(l['authority'] or default_auth) for l in lawyers_of(case)] or [default_auth]
    return list(PERMISSION_ITEMS) if any('特别授权' in a for a in auths) else []


# ---------------------------------------------------------------- 替换引擎
def replace_para(para, old, new):
    """字符级属性映射替换：保留每个字符原有格式（下划线填空线、字体、字号）。"""
    runs = para.runs
    if not runs:
        return False
    full = ''.join(r.text for r in runs)
    if old not in full:
        return False
    cmap = []
    for i, r in enumerate(runs):
        cmap.extend([i] * len(r.text))
    start = full.index(old)
    end = start + len(old)
    anchor = cmap[start] if cmap else 0
    newfull = full[:start] + new + full[end:]
    newmap = cmap[:start] + [anchor] * len(new) + cmap[end:]
    buf = [''] * len(runs)
    for ch, ri in zip(newfull, newmap):
        buf[ri] += ch
    for r, t in zip(runs, buf):
        r.text = t
    return True


def apply_tokens(doc, mapping):
    paras = list(doc.paragraphs)
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                paras.extend(cell.paragraphs)
    for para in paras:
        for old, new in mapping:
            # 同一段可能多次出现同一占位符（如所函"本所接受【委托人】委托"与"你院受理【委托人】…"）
            while replace_para(para, old, new):
                pass


def drop_paragraphs(doc, pred):
    n = 0
    for para in list(doc.paragraphs):
        if pred(para.text):
            para._element.getparent().remove(para._element)
            n += 1
    return n


def append_plain_run(para, text):
    """在段末追加一个不成加粗的值 run（标签加粗、内容不加粗）。"""
    # 去掉段末原有的空格占位（模板中「电  话： 」等）
    for prev in reversed(para.runs):
        if prev.text.endswith(' '):
            prev.text = prev.text.rstrip(' ')
        elif prev.text:
            break
    r = para.add_run(text)
    first = para.runs[0]
    r.font.size = first.font.size
    r.font.bold = False
    r.font.name = first.font.name
    rPr = r._element.get_or_add_rPr()
    src = first._element.find(qn('w:rPr'))
    src_fonts = src.find(qn('w:rFonts')) if src is not None else None
    if src_fonts is not None:
        rf = rPr.find(qn('w:rFonts'))
        if rf is None:
            rf = rPr.makeelement(qn('w:rFonts'), {})
            rPr.insert(0, rf)
        for k in ('w:ascii', 'w:hAnsi', 'w:eastAsia', 'w:cs', 'w:hint'):
            v = src_fonts.get(qn(k))
            if v:
                rf.set(qn(k), v)
    return r


def set_para_text(para, text):
    """整段改写，保留首 run 的格式。"""
    if not para.runs:
        para.add_run(text)
        return
    para.runs[0].text = text
    for r in para.runs[1:]:
        r.text = ''


def tidy_doc(doc):
    """收尾清理：入参里已带"律师"后缀时，避免出现"张三律师 律师"。"""
    for para in doc.paragraphs:
        full = ''.join(r.text for r in para.runs)
        if not full:
            continue
        new = re.sub(r'律师[\s\u3000]+律师', '律师', full)
        new = new.replace('律师律师', '律师')
        if new != full:
            para.runs[0].text = new
            for r in para.runs[1:]:
                r.text = ''


# ---------------------------------------------------------------- 占位符取值
def collect_tokens(case, cfg):
    import datetime
    names = [l['name'] for l in lawyers_of(case)]
    fixed = case['fee_mode'] in FIXED_KEYS

    mapping = {
        '【年份】': s(case.get('year')) or s(cfg.get('year')) or str(datetime.date.today().year),
        '【文号】': s(case.get('doc_no')) or s(cfg.get('doc_no')) or EMPTY_BLANK,
        '【委托人】': case['client_name'] or EMPTY_BLANK,
        '【对方当事人】': case['opponent'] or EMPTY_BLANK,
        '【案由】': case['case_type'] or EMPTY_BLANK,
        '【代理阶段】': case['stage'] or '一审',
        '【代理律师】': '、'.join(names) if names else EMPTY_BLANK,
        '【受理法院】': case['court'] or '\u3000' * 12,
        '【律所名称】': s(cfg.get('name')),
        '【律所地址】': s(cfg.get('address')),
        '【律所电话】': s(cfg.get('phone')),
        '【银行账号】': s(cfg.get('bank_account')),
        '【开户行】': s(cfg.get('bank_name')),
        '【收费依据】': s(cfg.get('fee_basis')) or '《律师服务收费管理办法》及本所所在地律师服务收费指导价标准',
        '【仲裁机构】': s(cfg.get('arbitration_body')) or EMPTY_BLANK,
        '【支付天数】': s(case.get('payment_days')) or '5',
        '【律师费】': (s(case.get('fee_amount')) or '\u3000' * 4) if fixed else EMPTY_BLANK,
        '【律师费大写】': (s(case.get('fee_amount_cn')) or '\u3000' * 6) if fixed else EMPTY_BLANK,
    }

    ls = lawyers_of(case)
    default_auth = s(case.get('permission')) or s(cfg.get('default_permission')) or '特别授权'
    for i in (0, 1):
        if i < len(ls):
            mapping[f'【律师{i+1}】'] = ls[i]['name']
            mapping[f'【律师{i+1}电话】'] = ls[i]['phone'] or EMPTY_BLANK
            mapping[f'【律师{i+1}权限】'] = ls[i]['authority'] or default_auth
        else:
            mapping[f'【律师{i+1}】'] = EMPTY_BLANK
            mapping[f'【律师{i+1}电话】'] = EMPTY_BLANK
            mapping[f'【律师{i+1}权限】'] = EMPTY_BLANK

    # 长键优先，避免 【律师1】 抢先匹配 【律师1电话】
    return sorted(mapping.items(), key=lambda kv: -len(kv[0]))


# ---------------------------------------------------------------- 三份文件
def process_contract(case, cfg, out_dir, tokens):
    doc = Document(os.path.join(ASSETS, 'contract_template.docx'))
    fixed = case['fee_mode'] in FIXED_KEYS
    result = case['fee_mode'] in RESULT_KEYS

    for para in doc.paragraphs:
        if fixed:
            replace_para(para, '□（1）根据', '☑（1）根据')
        if result:
            replace_para(para, '□（2）双方约定', '☑（2）双方约定')

    # 未选用结果挂钩方式时，删除该项下的「即：①、」「②、」空行
    if not result:
        drop_paragraphs(doc, lambda t: t.strip().startswith(('即：①', '②、')))

    # 第二条特别授权具体事项勾选（与授权委托书列明的权限保持一致）
    for num in permission_items(case, cfg):
        frag = PERMISSION_ITEMS[num]
        for para in doc.paragraphs:
            if frag in para.text:
                replace_para(para, '□（' + num, '☑（' + num)
                break

    apply_tokens(doc, tokens)

    # 甲方地址、电话（模板为空白填空栏）
    for para in doc.paragraphs:
        t = para.text
        if t.startswith('地  址：') and not t[len('地  址：'):].strip() and case['client_address']:
            append_plain_run(para, case['client_address'])
        elif t.startswith('电  话：') and not t[len('电  话：'):].strip() and case['client_phone']:
            append_plain_run(para, case['client_phone'])

    # 结果挂钩/风险代理条款写入 ① ② 两行
    clauses = [s(x) for x in (case.get('fee_clauses') or []) if s(x)]
    if result and clauses:
        if len(clauses) > 2:
            print('  [提示] 收费条款最多两条，多余内容已忽略')
        for idx, key in enumerate(('即：①', '②、')):
            clause = clauses[idx] if idx < len(clauses) else ''
            for para in doc.paragraphs:
                if para.text.strip().startswith(key):
                    prefix = key if key.endswith('、') else key + '、'
                    set_para_text(para, (prefix + clause).rstrip())
                    break

    tidy_doc(doc)
    out = os.path.join(out_dir, '1-委托代理合同.docx')
    doc.save(out)
    return out


def process_authorization(case, cfg, out_dir, tokens):
    doc = Document(os.path.join(ASSETS, 'authorization_template.docx'))
    names = [l['name'] for l in lawyers_of(case)]

    # 律师人数不足两人：删除第二受委托人槽位（受委托人／电话／代理权限三行）
    if len(names) < 2:
        drop_paragraphs(doc, lambda t: '【律师2' in t)

    apply_tokens(doc, tokens)

    if is_arbitration(case):
        for para in doc.paragraphs:
            for old, new in (('委托诉讼代理人', '委托代理人'),
                             ('诉讼请求', '仲裁请求'),
                             ('提起反诉或反请求', '提出反请求或者反申请')):
                replace_para(para, old, new)

    tidy_doc(doc)
    out = os.path.join(out_dir, '2-授权委托书.docx')
    doc.save(out)
    return out


def process_letter(case, cfg, out_dir, tokens):
    doc = Document(os.path.join(ASSETS, 'letter_template.docx'))
    apply_tokens(doc, tokens)
    if is_arbitration(case):
        for para in doc.paragraphs:
            replace_para(para, '你院受理', '你会受理')
    tidy_doc(doc)
    out = os.path.join(out_dir, '3-律师事务所函.docx')
    doc.save(out)
    return out


# ---------------------------------------------------------------- 预检
def check_fields(case, cfg):
    missing, notice = [], []
    if not case['client_name']:
        missing.append(('委托人全称', 'client.name'))
    if not case['opponent']:
        missing.append(('对方当事人全称', 'opponent'))
    if not case['case_type']:
        missing.append(('案由（例：民间借贷纠纷）', 'case_type'))
    if not s(case.get('stage')):
        missing.append(('代理阶段（可选：' + ' / '.join(STAGE_OPTIONS) + '）', 'stage'))
    if not case['court']:
        missing.append(('受理法院（或仲裁委员会）全称', 'court'))

    ls = lawyers_of(case)
    if not ls:
        missing.append(('承办律师姓名', 'lawyers[].name'))
    else:
        for i, l in enumerate(ls):
            if not l['phone']:
                missing.append((f'第{i+1}位受委托人 {l["name"]} 的联系电话', 'lawyers[].phone'))
        if len(ls) > 2:
            notice.append('授权委托书模板只有两个受委托人位置，第 3 位及以后的律师不会出现')

    if not s(case.get('fee_mode_raw')):
        pass
    mode = case['fee_mode']
    if mode in FIXED_KEYS and not s(case.get('fee_amount')):
        missing.append(('固定律师费金额（阿拉伯数字）', 'fee_amount'))
    if mode in FIXED_KEYS and not s(case.get('fee_amount_cn')):
        notice.append('律师费大写金额未填（可自动换算，或留空手写）')
    if mode in RESULT_KEYS and not [x for x in (case.get('fee_clauses') or []) if s(x)]:
        missing.append(('结果挂钩/风险代理收费条款（fee_clauses，1~2 条）', 'fee_clauses'))
    if mode not in FIXED_KEYS + RESULT_KEYS:
        missing.append(('收费方式（fixed 固定金额 / result 结果挂钩 / both 两者并用）', 'fee_mode'))

    if not case['client_address']:
        notice.append('委托人地址未填（合同相应栏留空待手填）')
    if not case['client_phone']:
        notice.append('委托人电话未填（合同相应栏留空待手填）')
    if not s(cfg.get('name')):
        missing.append(('律所名称（config/firm.json → name）', 'config.name'))
    if not s(cfg.get('bank_account')) or not s(cfg.get('bank_name')):
        notice.append('律所收款账户未在 config/firm.json 配齐')
    if not s(cfg.get('arbitration_body')):
        notice.append('合同第八条仲裁机构未配置（config/firm.json → arbitration_body），将留空待填')
    return missing, notice


# ---------------------------------------------------------------- 自检
def doc_lines(path):
    d = Document(path)
    parts = [p.text for p in d.paragraphs]
    for t in d.tables:
        for row in t.rows:
            for c in row.cells:
                parts.append(c.text)
    return parts


def self_check(paths, case, cfg):
    issues = []
    stage = case['stage'] or '一审'
    opponent = case['opponent']
    case_type = case['case_type']
    court = case['court']
    n_law = len(lawyers_of(case))
    mode = case['fee_mode']

    for path in paths:
        name = os.path.basename(path)
        lines = doc_lines(path)
        body = '\n'.join(lines)

        left = re.findall(r'【[^】]*】', body)
        if left:
            issues.append(('ERROR', f'{name}: 占位符未替换 {sorted(set(left))}'))
        if (case_type and (case_type * 2) in body) or '纠纷纠纷' in body:
            issues.append(('ERROR', f'{name}: 案由重复出现（{case_type}）'))
        if opponent and opponent not in body:
            issues.append(('ERROR', f'{name}: 未出现对方当事人「{opponent}」'))
        if stage != '一审' and '一审' in body:
            bad = next(l.strip() for l in lines if '一审' in l)
            issues.append(('WARN', f'{name}: 阶段为「{stage}」但残留「一审」：{bad[:40]}'))
        if case_type and body.count(case_type) < 1:
            issues.append(('ERROR', f'{name}: 未出现案由「{case_type}」'))

        if name.endswith('授权委托书.docx'):
            main = [l for l in lines if '现委托上列受委托人' in l]
            if not main:
                issues.append(('ERROR', f'{name}: 缺少「现委托上列受委托人…」主句'))
            elif opponent and opponent not in main[0]:
                issues.append(('ERROR', f'{name}: 授权主句未含对方当事人'))
            elif case_type and case_type not in main[0]:
                issues.append(('ERROR', f'{name}: 授权主句未含案由'))
            if body.count('受委托人：') != n_law:
                issues.append(('ERROR',
                               f'{name}: 受委托人栏位 {body.count("受委托人：")} 个，与律师人数 {n_law} 不符'))
            if EMPTY_BLANK in body:
                issues.append(('WARN', f'{name}: 有留空项（律师电话／权限），需手填后交付'))

        if name.endswith('律师事务所函.docx'):
            head = [l for l in lines if l.strip().endswith('：')]
            if not head:
                issues.append(('ERROR', f'{name}: 找不到抬头行'))
            else:
                h = head[0]
                if h != h.lstrip() and court:
                    issues.append(('ERROR', f'{name}: 抬头未顶格（行首多出空格）：{h!r}'))
                if h.rstrip() != h.rstrip() + '' and h != h.rstrip():
                    issues.append(('WARN', f'{name}: 抬头冒号前多出空格'))
                if not court:
                    issues.append(('WARN', f'{name}: 受理机关为空，抬头需手填'))
                elif h.strip() != court + '：':
                    issues.append(('ERROR', f'{name}: 抬头「{h.strip()}」与受理法院「{court}：」不一致'))

        if name.endswith('委托代理合同.docx'):
            n_fixed = 1 if mode in FIXED_KEYS else 0
            n_result = 1 if mode in RESULT_KEYS else 0
            if body.count('☑（1）根据') != n_fixed:
                issues.append(('ERROR', f'{name}: 律师费第(1)项勾选状态与收费方式不符'))
            if body.count('☑（2）双方约定') != n_result:
                issues.append(('ERROR', f'{name}: 律师费第(2)项勾选状态与收费方式不符'))
            n_perm = len(permission_items(case, cfg))
            total = n_fixed + n_result + n_perm
            if body.count('☑（') != total:
                issues.append(('ERROR',
                               f'{name}: 勾选项合计 {body.count("☑（")} 个，应为 {total} 个（收费 {n_fixed + n_result} ＋ 权限 {n_perm}）'))
            for cl in (case.get('fee_clauses') or []):
                if s(cl) and s(cl)[:12] not in body:
                    issues.append(('ERROR', f'{name}: 收费条款未写入：{s(cl)[:20]}…'))
    return issues


# ---------------------------------------------------------------- main
def parse_args(argv):
    opt = {'check': False, 'out': '', 'case': '', 'blank': False}
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in ('-h', '--help'):
            print(__doc__)
            sys.exit(0)
        elif a == '--blank':
            opt['blank'] = True
        elif a == '--check':
            opt['check'] = True
            if i + 1 < len(argv) and not argv[i + 1].startswith('--'):
                opt['case'] = argv[i + 1]
                i += 1
        elif a == '--out':
            opt['out'] = argv[i + 1]
            i += 1
        elif a == '--case':
            opt['case'] = argv[i + 1]
            i += 1
        elif a == '--case-file':
            with open(argv[i + 1], encoding='utf-8') as f:
                opt['case'] = f.read()
            i += 1
        i += 1
    return opt


def main():
    opt = parse_args(sys.argv[1:])
    if not opt['case']:
        sys.stderr.write('缺少案件 JSON：--case \'<JSON>\' 或 --case-file <路径>\n')
        return 1
    raw = json.loads(opt['case'])
    case = normalize_case(raw)
    case['fee_mode_raw'] = raw.get('fee_mode')
    cfg = load_config()

    missing, notice = check_fields(case, cfg)
    if opt['check']:
        print(json.dumps({
            'missing': [{'label': m[0], 'key': m[1]} for m in missing],
            'notice': notice,
            'stage_options': STAGE_OPTIONS,
            'fee_modes': FEE_MODES,
        }, ensure_ascii=False, indent=2))
        return 2 if missing else 0

    if missing:
        hard = [m for m in missing if m[1] not in SOFT_KEYS]
        soft = [m for m in missing if m[1] in SOFT_KEYS]
        if hard or not opt['blank']:
            print('以下信息缺失，须先向承办律师/委托人确认，不得臆造：')
            for label, key in (hard + soft if not opt['blank'] else hard):
                print(f'  - {label}（{key}）')
            print('\n补齐后重新生成。' if not opt['blank'] else '\n以上属硬缺项，--blank 亦不放行。')
            return 2
        for label, key in soft:
            print(f'  [留空待手填] {label}')
    for n in notice:
        print(f'  [提醒] {n}')

    if not opt['out']:
        sys.stderr.write('缺少输出目录：--out <目录>\n')
        return 1
    os.makedirs(opt['out'], exist_ok=True)

    tokens = collect_tokens(case, cfg)
    paths = [
        process_contract(case, cfg, opt['out'], tokens),
        process_authorization(case, cfg, opt['out'], tokens),
        process_letter(case, cfg, opt['out'], tokens),
    ]
    for p in paths:
        print('生成:', p)

    issues = self_check(paths, case, cfg)
    errors = [x for x in issues if x[0] == 'ERROR']
    warns = [x for x in issues if x[0] == 'WARN']
    print('\n自检：' + ('全部通过' if not errors else f'{len(errors)} 项错误'))
    for level, msg in errors + warns:
        print(f'  [{level}] {msg}')
    if not issues:
        print('  [PASS] 当事人、案由、勾选项、抬头、受委托人栏位均一致')
    return 3 if errors else 0


if __name__ == '__main__':
    sys.exit(main())
