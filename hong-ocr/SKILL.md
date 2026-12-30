---
name: hong-ocr
description: "批量识别扫描件与照片中的文字，基于 macOS 原生 Vision 引擎，支持中英文混排。适用于案件材料照片、扫描版 PDF、聊天记录截图等需要提取文字的场景。触发词：识别图片、提取文字、扫描件转文字、批量 OCR。"
display_name: "鸿-OCR（英文发布版）"
---

# 鸿-OCR —— 扫描件批量文字识别

> 依托 macOS 原生 Vision 框架（VNRecognizeTextRequest），**不需联网、不需装第三方 OCR**，中文简体识别准确率高于 tesseract。
> 用于案件材料快速建索引 + 定位关键页，再对关键页人工精读核对。

## 适用场景

- 律师收到整批扫描件/照片（如几十张 jpg），需要先摸清每页是什么
- 扫描版 PDF 需要转文字（先转图片再识别，见下）
- 从银行流水、病历、票据中定位关键金额

## 依赖

- macOS + Xcode Command Line Tools（`xcode-select -p` 应指向 `/Library/Developer/CommandLineTools`）
- 已装二进制：~/.workbuddy/binaries/python/envs/default/bin/python（仅用于后续文本处理，OCR 本身不需 Python）

## 用法

```bash
# 一键：编译（首次或源码更新后）+ 识别
bash ~/.workbuddy/skills/鸿-OCR/scripts/ocr.sh <图片路径...> > 输出.txt

# 识别目录下全部 jpg
cd "<材料目录>" && bash ~/.workbuddy/skills/鸿-OCR/scripts/ocr.sh *.jpg > /tmp/ocr_all.txt
```

输出格式：每张图一段，以 `===FILE: 路径===` 开头、`===END===` 结尾，段落按视觉顺序（上→下、左→右）排列。

### 扫描版 PDF 转图片再识别

```bash
# pymupdf 渲染 PDF 每页为 png（200dpi 足够识别）
~/.workbuddy/binaries/python/envs/default/bin/python -c "
import fitz, sys
d = fitz.open(sys.argv[1])
for i, p in enumerate(d):
    p.get_pixmap(dpi=200).save(f'/tmp/pdfpg_{i:03d}.png')
print('pages:', len(d))
" "<文件.pdf>"
cd /tmp && bash ~/.workbuddy/skills/鸿-OCR/scripts/ocr.sh pdfpg_*.png > /tmp/ocr_pdf.txt
```

### 建索引（推荐）：先总览再精读

```bash
~/.workbuddy/binaries/python/envs/default/bin/python - <<'EOF'
import re, os
raw = open('/tmp/ocr_all.txt', encoding='utf-8').read()
blocks = re.split(r'===FILE: (.+?)===\n', raw)
keys = ['仲裁请求','判决','金额','合计','元','身份证','病历','诊断','工资','流水']
for i in range(1, len(blocks), 2):
    name, text = os.path.basename(blocks[i]), blocks[i+1].replace('===END===','')
    head = [l for l in text.split('\n') if l.strip()][:2]
    print(f"{name} | {','.join(k for k in keys if k in text)} | {' / '.join(head)[:80]}")
EOF
```

## 关键约束

1. **OCR 结果只用于定位与建索引，关键数字（金额、日期、文号、身份证号）必须对着原图多模态精读复核**，OCR 对表格、手写、印章文字误识率较高。
2. 图片过大（>4MB）时识别较慢但可用；如超时可分批调用。
3. 中文手写体、竖排文字识别效果差，不要依赖。
4. 一次性传入过多图片（>100 张）建议分批，避免单次运行超时。

## 脚本

- `scripts/ocr_vision.swift` —— Vision OCR 主程序（Swift）
- `scripts/ocr.sh` —— 编译缓存 + 运行封装（编译产物缓存于 `~/.workbuddy/cache/ocr_vision`）

## 踩坑记录

- 语言必须显式设 `["zh-Hans", "en-US"]`，否则中文识别退化为英文、结果全是乱码。
- `recognitionLevel` 用 `.accurate`；`.fast` 对中文小字几乎不可用。
- Vision 返回的 observation 顺序不保证，必须按 boundingBox 的 midY 排序（本脚本已内置，容差 0.012）。
- 未装 Xcode Command Line Tools 时 `swiftc` 不可用，需先 `xcode-select --install`。
