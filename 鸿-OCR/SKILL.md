---
name: 鸿-OCR
description: 【鸿-OCR】批量识别扫描件/照片文字（macOS 原生 Vision 引擎，支持中英文混排）。适用于案件材料照片、扫描版 PDF、微信导出的 jpg 图片等需要提取文字的场景。当用户说"识别这些图片/扫描件""提取材料文字""扫描版PDF转文字""批量OCR"时触发。
display_name: "鸿-OCR（扫描件批量识别）"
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
- 已装二进制：$HOME/.workbuddy/binaries/python/envs/default/bin/python（仅用于后续文本处理，OCR 本身不需 Python）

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
$HOME/.workbuddy/binaries/python/envs/default/bin/python -c "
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
$HOME/.workbuddy/binaries/python/envs/default/bin/python - <<'EOF'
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

## 抢救 .doc / OLE 里的"打不开"扫描图

**症状**：老式 `.doc`（WPS/Word 生成、正文只有扫描图）——
- `textutil -convert txt` 只吐出 1 字节；
- Vision OCR 对抽出的 jpg 报 `[无法读取图像]`；
- `sips -s format png` 报 `Error: Cannot extract image from file`；
- `djpeg` 报 `Corrupt JPEG data: … / Unsupported marker type 0xNN`。

**根因**：这些 jpg 的 **APP1(EXIF) 段长度字段被写坏**，解码器按声明长度跳过后落在非标记字节上直接放弃。图像数据本身是好的。

**处理步骤**

```bash
# 1. 先把 .doc 复制到 /tmp（原文件常是只读）
cp "<xxx.doc>" /tmp/x.doc

# 2. 提取 + 重建 JPEG：剥离 APPn，从第一个 DQT 起重组
$HOME/.workbuddy/binaries/python/envs/default/bin/python - <<'PY'
import re, struct, os
data = open('/tmp/x.doc','rb').read()
starts = [m.start() for m in re.finditer(b'\xff\xd8\xff', data)]
os.makedirs('/tmp/recover', exist_ok=True)
for i, s in enumerate(starts):
    nxt = starts[i+1] if i+1 < len(starts) else len(data)
    seg = data[s:nxt]
    p = re.search(b'\xff\xdb', seg).start()          # 跳过被写坏的 APPn，从 DQT 起
    body, sos_end = b'', None
    while p < len(seg) - 4:
        if seg[p] != 0xFF: break
        mk = seg[p+1]
        if mk == 0xDA:                                # SOS
            ln = struct.unpack('>H', seg[p+2:p+4])[0]
            body += seg[p:p+2+ln]; sos_end = p+2+ln; break
        if 0xC0 <= mk <= 0xFE and mk not in (0xD8, 0xD9):
            ln = struct.unpack('>H', seg[p+2:p+4])[0]
            body += seg[p:p+2+ln]; p += 2+ln; continue
        break
    if sos_end is None: 
        print(f'p{i:02d} 未找到 SOS'); continue
    e = seg.rfind(b'\xff\xd9')
    open(f'/tmp/recover/p{i:02d}.jpg','wb').write(b'\xff\xd8' + body + seg[sos_end:e] + b'\xff\xd9')
    print(f'p{i:02d} 重建 {len(seg)} -> {len(body)+ (e-sos_end)} 字节')
PY

# 3. djpeg 解码为 BMP（比 sips 宽容），再转 PNG
cd /tmp/recover && for f in *.jpg; do djpeg -bmp -outfile "${f%.jpg}.bmp" "$f"; done
for f in *.bmp; do sips -s format png "$f" --out "${f%.bmp}.png" >/dev/null; done

# 4. OCR
cd /tmp/recover && bash ~/.workbuddy/skills/鸿-OCR/scripts/ocr.sh *.png
```

**要点**
- 依赖 Homebrew 的 `djpeg`（libjpeg-turbo，`brew install jpeg-turbo`）；只用 sips 会失败。
- `pymupdf` 可用 `page.get_pixmap(dpi=500, clip=Rect(...))` **只渲染某一行区域**复核文号、金额，比整页 OCR 准得多。
- 若日志出现 `premature end of data segment`：说明 **该页图像在 doc 里已被截断，底部若干行永久缺失**。此时应把已恢复内容交付，并请用户重新导出 PDF/原件补该页——不要凭上下文硬猜缺失数字。
- 交付前必须说明"哪几页完整、哪几页缺尾"。

## 踩坑记录

- 语言必须显式设 `["zh-Hans", "en-US"]`，否则中文识别退化为英文、结果全是乱码。
- `recognitionLevel` 用 `.accurate`；`.fast` 对中文小字几乎不可用。
- Vision 返回的 observation 顺序不保证，必须按 boundingBox 的 midY 排序（本脚本已内置，容差 0.012）。
- 未装 Xcode Command Line Tools 时 `swiftc` 不可用，需先 `xcode-select --install`。
