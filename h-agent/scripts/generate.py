#!/usr/bin/env python3
"""鸿-代理：复制用户原模板，仅定点编辑 document.xml，其余部件逐字节保留。"""
import argparse
from copy import deepcopy
from datetime import datetime, timezone, timedelta
from decimal import Decimal, InvalidOperation
import json
from pathlib import Path
import re
from zipfile import ZipFile
from lxml import etree as E

W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'
NS = {'w': W}
XML_SPACE = '{http://www.w3.org/XML/1998/namespace}space'
ROOT = Path(__file__).resolve().parents[1]
BLANK = '        '


def text(p):
    return ''.join(p.xpath('.//w:t/text()', namespaces=NS))


def splice(p, start, end, value):
    nodes = p.findall('.//w:t', NS)
    if not nodes:
        run = E.SubElement(p, '{'+W+'}r')
        node = E.SubElement(run, '{'+W+'}t')
        node.text = value
        node.set(XML_SPACE, 'preserve')
        return
    offset = 0
    inserted = False
    for node in nodes:
        original = node.text or ''
        stop = offset + len(original)
        if not inserted and offset <= start <= stop:
            prefix = original[:start-offset]
            suffix = original[max(0, end-offset):] if end <= stop else ''
            node.text = prefix + value + suffix
            node.set(XML_SPACE, 'preserve')
            inserted = True
        elif inserted and offset < end:
            node.text = original[max(0, end-offset):] if end < stop else ''
        offset = stop
    if not inserted:
        raise ValueError('模板文字定位失败')


def replace(p, old, new):
    raw = text(p)
    if old not in raw:
        raise ValueError('模板槽位已变动：'+old)
    start = raw.index(old)
    splice(p, start, start+len(old), new)


def between(p, left, right, value):
    raw = text(p)
    start = raw.index(left)+len(left)
    end = raw.index(right, start)
    splice(p, start, end, value)


def box(p, checked):
    symbols = p.findall('.//w:sym', NS)
    if symbols:
        symbols[0].set('{'+W+'}char', '0052' if checked else '00A3')
    elif '□' in text(p) or '☑' in text(p):
        glyph = '□' if '□' in text(p) else '☑'
        if checked:
            node = next(n for n in p.findall('.//w:t', NS) if glyph in (n.text or ''))
            # 用与原模板第一框一致的符号，避免 Unicode 勾选框被渲染成 Emoji。
            if not (node.text or '').startswith(glyph):
                raise ValueError('复选框槽位位置已改变')
            node.text = node.text[1:]
            symbol = E.Element('{'+W+'}sym')
            symbol.set('{'+W+'}font', 'Wingdings 2')
            symbol.set('{'+W+'}char', '0052')
            node.getparent().insert(node.getparent().index(node),symbol)
        elif glyph != '□':
            replace(p,glyph,'□')
    else:
        raise ValueError('找不到原模板复选框')


def rmb(value):
    """人民币大写，支持0到万亿元以下、精确到分。"""
    amount = Decimal(str(value))
    if amount < 0 or amount >= Decimal('1000000000000') or amount != amount.quantize(Decimal('.01')):
        raise ValueError('金额须非负、少于一万亿元，最多两位小数')
    digits = '零壹贰叁肆伍陆柒捌玖'
    def group(n):
        result = ''; zero = False
        for base, unit in [(1000,'仟'),(100,'佰'),(10,'拾'),(1,'')]:
            q,n = divmod(n,base)
            if q:
                if zero and result: result += '零'
                result += digits[q]+unit;zero=False
            elif result:zero=True
        return result
    yuan = int(amount); parts=[]
    for unit,base in [('亿',100000000),('万',10000),('',1)]:
        q,yuan = divmod(yuan,base)
        if q:
            if parts and (q<1000 or (base==1 and int(amount)%100000000<10000)):
                if not parts[-1].endswith('零'): parts.append('零')
            parts.append(group(q)+unit)
    result = ''.join(parts) or '零'
    result += '元'
    cents=int((amount-int(amount))*100);jiao,fen=divmod(cents,10)
    if not cents:return result+'整'
    if jiao:result+=digits[jiao]+'角'
    elif fen and int(amount):result+='零'
    if fen:result+=digits[fen]+'分'
    return result


def fixed_amount(value):
    s=str(value).strip().replace(',','').replace('，','').replace(' ','')
    s=re.sub(r'^(固定收费|固定|收费|人民币|￥|¥)[:：]?', '', s)
    scale=Decimal(1)
    if s.endswith('万元'):s=s[:-2];scale=Decimal(10000)
    elif s.endswith('万'):s=s[:-1];scale=Decimal(10000)
    elif s.endswith('元'):s=s[:-1];scale=Decimal(1)
    amount=Decimal(s)*scale
    rmb(amount)
    return format(amount,'f').rstrip('0').rstrip('.') if '.' in format(amount,'f') else format(amount,'f')


def prepare(data):
    if not isinstance(data,dict):raise ValueError('输入须为对象')
    d=deepcopy(data)
    for key in ['client','opponent','case_type','stage','court']:
        if not isinstance(d.get(key,''),str):raise ValueError(key+'须为文字')
        d[key]=d.get(key,'').strip()
    d['year']=str(d.get('year') or datetime.now(timezone(timedelta(hours=8))).year)
    if not re.fullmatch(r'\d{4}',d['year']):raise ValueError('年份格式错误')
    d['agents']=d.get('agents',[])
    if not isinstance(d['agents'],list):raise ValueError('agents须为数组')
    seen=set()
    for a in d['agents']:
        if not isinstance(a,dict) or not isinstance(a.get('name'),str) or not a['name'].strip():
            raise ValueError('每位律师须提供姓名')
        a['name']=a['name'].strip();a['phone']=str(a.get('phone','')).strip()
        if a['name'] in seen:raise ValueError('律师重复，请核对')
        seen.add(a['name'])
        a['authority']=a.get('authority','特别授权')
        if a['authority'] not in ['一般授权','特别授权']:raise ValueError('不支持的代理权限')
        if a['phone'] and not re.fullmatch(r'[+\d()（）\-转分机\s]{7,30}',a['phone']):
            raise ValueError('电话含异常字符，请核对')
    fee=d.get('fee',{})
    if not isinstance(fee,dict):raise ValueError('fee须为对象')
    mode=fee.get('mode','blank')
    if mode not in ['fixed','result','mixed','blank']:raise ValueError('收费类型错误')
    d['fee']=fee;d['fee']['mode']=mode
    if mode in ['fixed','mixed']:
        if 'amount_yuan' in fee:
            amount=Decimal(str(fee['amount_yuan']));rmb(amount);fee['amount_yuan']=format(amount,'f')
        else:fee['amount_yuan']=fixed_amount(fee['input'])
        fee['amount_cn']=rmb(fee['amount_yuan'])
    if mode in ['result','mixed']:
        if not isinstance(fee.get('terms'),str) or not fee['terms'].strip():raise ValueError('结果收费须提供约定文字')
        fee['terms']=fee['terms'].strip()
    d['arbitration']=('仲裁' in d['stage']) or d.get('procedure_type')=='arbitration'
    d['is_labor']=d['stage']=='劳动仲裁'
    d['names']='、'.join(a['name'] for a in d['agents']) or BLANK
    d['case']=(d['client'] or BLANK)+'与'+(d['opponent'] or BLANK)+(d['case_type'] or BLANK)
    d['stage_text']=d['stage'] or BLANK
    return d


def contract(root,d):
    ps=root.findall('.//w:body/w:p',NS)
    replace(ps[2],'武汉',d['client'] or BLANK)
    replace(ps[8],'武汉  合同纠纷  ',(d['opponent'] or BLANK)+(d['case_type'] or BLANK)+' ')
    between(ps[8],'一案中，聘请乙方的','律师作为',' '+d['names']+' ')
    replace(ps[8],'    一审    ',' '+d['stage_text']+' ')
    between(ps[11],'乙方接受甲方委托，专门委派','律师在',' '+d['names']+' ')
    replace(ps[11],'（甲方全名）与某某 ',d['case']+' ')
    replace(ps[11],'一审',d['stage_text'])
    for i in [12,14,26]:replace(ps[i],'（选择项）','')
    general=any(a['authority']=='一般授权' for a in d['agents'])
    special=any(a['authority']=='特别授权' for a in d['agents'])
    box(ps[13],general);box(ps[14],special)
    # 原模板具体事项复选框不擅自扩大勾选；授权书已有详细说明，合同第2条第3项规定以授权书为准。
    # 若用户逐项指定了合同权限编号，仅勾这些项（1至9）。
    selected=d.get('contract_authority_items',[])
    if not isinstance(selected,list) or any(type(x)!=int or x not in range(1,10) for x in selected):
        raise ValueError('合同权限选项须为1至9的编号列表')
    if selected and not special:raise ValueError('一般授权不能勾选特别授权事项')
    for idx in range(1,10):box(ps[14+idx],idx in selected)
    fee=d['fee'];mode=fee['mode'];fixed=mode in ['fixed','mixed'];result=mode in ['result','mixed']
    box(ps[27],fixed);box(ps[32],result)
    replace(ps[27],'20000',fee['amount_yuan'] if fixed else BLANK)
    replace(ps[27],'贰万元整',fee['amount_cn'] if fixed else BLANK)
    if d.get('payment_days') is not None:
        if not str(d['payment_days']).isdigit():raise ValueError('付款期限格式错误')
        replace(ps[27],' 5 ',' '+str(d['payment_days'])+' ')
    if result:
        between(ps[33],'即：①、',' '*10,' '+fee['terms'])
        # 删除①项余下占位空白；②保留供签署时补充。
        raw=text(ps[33]);pos=raw.find(fee['terms'])+len(fee['terms'])
        splice(ps[33],pos,len(raw),'')
    between(ps[60],'委托人（甲方）：','（签章）',(d['client']+'    ') if d['client'] else ' '*16)
    for i in [1,61,64]:replace(ps[i],'2026',d['year'])
    if d.get('client_address'):splice(ps[3],len(text(ps[3])),len(text(ps[3])),d['client_address'])
    if d.get('client_phone'):splice(ps[4],len(text(ps[4])),len(text(ps[4])),d['client_phone'])
    if d['arbitration']:
        for i in [15,16,17]:
            raw=text(ps[i])
            if '诉讼请求' in raw:replace(ps[i],'诉讼请求','仲裁请求')
            if '提起诉讼和反诉' in text(ps[i]):replace(ps[i],'提起诉讼和反诉','提起仲裁和反请求')
        replace(ps[19],'提起上诉','申请撤销仲裁裁决') if 5 in selected else None
        replace(ps[46],'诉讼','劳动仲裁' if d['is_labor'] else '仲裁')
    # 保留其余全部合同条款、收款账号、原有页眉页脚与签署区。


def auth_block(name_p,phone_p,authority_p,agent):
    between(name_p,'湖北诚明律师事务所','律师',' '+agent['name']+' ')
    raw=text(phone_p);splice(phone_p,len(raw),len(raw),' '+(agent['phone'] or BLANK))
    between(authority_p,'代理人','的代理权限为：',' '+agent['name']+' ')
    replace(authority_p,'特别授权',agent['authority'])


def authorization(root,d):
    ps=root.findall('.//w:body/w:p',NS)
    replace(ps[2],'武汉',d['client'] or BLANK)
    replace(ps[7],'武汉   纠纷',d['case'])
    replace(ps[7],'一审（或者其他情况，二审、劳动仲裁、再审等等）',d['stage_text'])
    replace(ps[7],'诉讼（仲裁、劳动仲裁删除掉【诉讼】）','劳动仲裁' if d['is_labor'] else ('仲裁' if d['arbitration'] else '诉讼'))
    replace(ps[8],'（也可能是特别授权）','')
    replace(ps[13],'诉讼（或者仲裁）','仲裁' if d['arbitration'] else '诉讼')
    replace(ps[13],'（）','')
    replace(ps[13],'反诉（或者反请求）','反请求' if d['arbitration'] else '反诉')
    if d['arbitration']:replace(ps[13],'撤诉','撤回仲裁申请')
    between(ps[10],'委托人：', ' '*8, d['client'] or BLANK)
    raw=text(ps[10]);splice(ps[10],0,len(raw),'委托人：'+(d['client'] or BLANK))
    agents=d['agents'] or [{'name':BLANK,'phone':'','authority':'特别授权'}]
    name_proto=deepcopy(ps[5]);phone_proto=deepcopy(ps[6]);authority_proto=deepcopy(ps[9])
    auth_block(ps[3],ps[4],ps[8],agents[0])
    if len(agents)==1:
        for i in [5,6,9]:ps[i].getparent().remove(ps[i])
    else:
        auth_block(ps[5],ps[6],ps[9],agents[1])
        last_phone=ps[6];last_authority=ps[9]
        for agent in agents[2:]:
            np=deepcopy(name_proto);pp=deepcopy(phone_proto);ap=deepcopy(authority_proto)
            auth_block(np,pp,ap,agent)
            last_phone.addnext(np);np.addnext(pp);last_phone=pp
            last_authority.addnext(ap);last_authority=ap
    if not any(a['authority']=='特别授权' for a in agents):ps[13].getparent().remove(ps[13])
    elif any(a['authority']=='一般授权' for a in agents):
        replace(ps[13],'注明：特别授权指','注明：以下特别授权事项仅适用于标注特别授权的代理人，指')


def letter(root,d):
    ps=root.findall('.//w:body/w:p',NS)
    replace(ps[1],'2026',d['year'])
    replace(ps[3],'武汉市法院',d['court'] or BLANK)
    # 法院槽位跨多个 run，替换可能落在前导空格 run；统一为正文的字体及字号。
    body_font_run = next(r for r in ps[4].findall('w:r',NS)
                         if r.find('w:rPr/w:rFonts',NS) is not None
                         and r.find('w:rPr/w:rFonts',NS).get('{'+W+'}eastAsia'))
    body_rpr = body_font_run.find('w:rPr',NS)
    for run in ps[3].findall('w:r',NS):
        rp=run.find('w:rPr',NS)
        if rp is None:
            rp=E.Element('{'+W+'}rPr');run.insert(0,rp)
        for tag in ['rFonts','sz','szCs']:
            old=rp.find('w:'+tag,NS)
            if old is not None:rp.remove(old)
            ref=body_rpr.find('w:'+tag,NS)
            if ref is not None:rp.append(deepcopy(ref))
    replace(ps[4],'甲方具体名称与某某什么什么纠纷',d['case'])
    replace(ps[4],'甲方名称',d['client'] or BLANK)
    between(ps[4],'指派','律师为本案',' '+d['names']+' ')
    replace(ps[4],'一审（具体阶段）',d['stage_text'])
    if d['arbitration']:replace(ps[4],'你院','贵委')


def patched(template,d,fn):
    with ZipFile(template) as z:
        root=E.fromstring(z.read('word/document.xml'))
        fn(root,d)
        content=E.tostring(root,encoding='UTF-8',xml_declaration=True,standalone=True)
        return [(info,content if info.filename=='word/document.xml' else z.read(info)) for info in z.infolist()]


def generate(data,outdir):
    d=prepare(data);outdir=Path(outdir)
    jobs=[('contract.docx','1-1 委托代理合同.docx',contract),('authorization.docx','1-2 授权委托书.docx',authorization),('letter.docx','1-3 所函.docx',letter)]
    if any((outdir/name).exists() for _,name,_ in jobs):raise ValueError('目标文件已存在，请选择新目录')
    # 全部模板定位与校验完成后再写，避免参数错误产生半套材料。
    built=[(name,patched(ROOT/'assets'/asset,d,fn)) for asset,name,fn in jobs]
    outdir.mkdir(parents=True,exist_ok=True)
    for name,entries in built:
        with ZipFile(outdir/name,'w') as z:
            for info,content in entries:z.writestr(info,content)
    missing=[label for key,label in [('client','委托人'),('opponent','对方当事人'),('case_type','案由'),('stage','阶段'),('court','受理机构')] if not d[key]]
    if d['fee']['mode']=='blank':missing.append('收费')
    if not d['agents'] or any(not a.get('phone') for a in d['agents']):missing.append('律师姓名或电话')
    return {'files':[str(outdir/name) for _,name,_ in jobs], 'blank_fields':missing,
            'authority_default':'沿用用户原模板特别授权；用户明确一般授权时按其输入调整'}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input_json');parser.add_argument('output_directory')
    args=parser.parse_args()
    try:
        with open(args.input_json,encoding='utf-8') as f:data=json.load(f)
        print(json.dumps(generate(data,args.output_directory),ensure_ascii=False,indent=2))
    except (ValueError,KeyError,InvalidOperation) as error:
        parser.exit(2,str(error)+'\n')

if __name__=='__main__':main()
