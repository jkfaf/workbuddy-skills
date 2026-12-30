#!/usr/bin/env python3
"""为五个案件批量生成代理材料"""
import json
import os
import sys

# 添加 skill scripts 目录到路径
SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SCRIPT_DIR)

from generate import generate_contract, generate_authorization, generate_firm_letter

# 案件根目录
BASE_DIR = "~/Documents/工作台/在办案件/2026-民事/202607 花鸟市场"

# 共同信息
COMMON = {
    "year": "2026",
    "client_name": "武汉三鑫天地游乐开发有限公司",
    "client_address": "湖北省武汉市江岸区上海路8号",
    "client_phone": "027-82353166",
    "case_type": "排除妨害纠纷",
    "stage": "一审",
    "court": "武汉市江岸区人民法院",
    "lawyers": "闵寿池、李鸿",
    "lawyer_phones": ["13349921982", "15927260627"],
    "lawyer_authorities": ["特别授权", "一般授权"],
    "fee_cn": "______元整",
    "fee_num": "______",
    "payment_days": "5"
}

# 五个案件
CASES = [
    {"opponent": "崔兢轶"},
    {"opponent": "卢钢金"},
    {"opponent": "张淳"},
    {"opponent": "张金都"},
    {"opponent": "王帮红"},
]

for case_info in CASES:
    case = {**COMMON, **case_info}
    opponent = case_info["opponent"]
    output_dir = os.path.join(BASE_DIR, opponent)

    os.makedirs(output_dir, exist_ok=True)

    print(f"\n{'='*50}")
    print(f"正在生成 {opponent} 的代理材料...")
    print(f"输出目录: {output_dir}")
    print(f"{'='*50}")

    generate_contract(case, output_dir)
    generate_authorization(case, output_dir)
    generate_firm_letter(case, output_dir)

print(f"\n{'='*50}")
print("全部五个案件的代理材料已生成完毕！")
print(f"{'='*50}")
