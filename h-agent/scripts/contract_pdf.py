#!/usr/bin/env python3
"""从鸿-代理合同 DOCX 导出 PDF，检查原模板字体、字号和 PDF 嵌入字体。"""
import argparse
from collections import Counter
import os
from pathlib import Path
import re
import subprocess
import sys
from tempfile import TemporaryDirectory
from xml.sax.saxutils import escape
from zipfile import ZipFile

from lxml import etree
from pypdf import PdfReader

W = "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
HAN = re.compile(r"[㐀-鿿]")
LATIN = re.compile(r"[A-Za-z0-9]")
FANG = {"FangSong", "FangS-SC"}
TIMES = {"TimesNewRomanPSMT", "TimesNewRomanPS-BoldMT"}


def check_docx(path):
    with ZipFile(path) as z:
        body = etree.fromstring(z.read("word/document.xml")).find(W + "body")
    expected = Counter()
    for index, paragraph in enumerate(body.iter(W + "p")):
        # 标题、文号、正文。空白、制表符和勾选框沿用原模板。
        size = (26, 12, 14)[min(index, 2)]
        for run in paragraph.iter(W + "r"):
            text = "".join(t.text or "" for t in run.iter(W + "t"))
            if not (HAN.search(text) or LATIN.search(text)):
                continue
            expected.update((size, c) for c in text if HAN.match(c) or LATIN.match(c))
            if index == 0:
                bold = run.find(W + "rPr/" + W + "b")
                if bold is None or bold.get(W + "val") in ("0", "false", "off"):
                    raise ValueError("请保留原模板标题加粗。")
            fonts = run.find(W + "rPr/" + W + "rFonts")
            sz = run.find(W + "rPr/" + W + "sz")
            if (fonts is None or sz is None or sz.get(W + "val") != str(size * 2)
                    or (HAN.search(text) and fonts.get(W + "eastAsia") != "仿宋")
                    or (LATIN.search(text) and fonts.get(W + "ascii") != "Times New Roman")):
                raise ValueError(f"DOCX 第 {index+1} 段应为仿宋、Times New Roman，{size} 磅。请恢复模板格式。")
    return expected


def font_env(tmp):
    env = os.environ.copy()
    wps = Path("/Applications/wpsoffice.app/Contents/Resources/office6/fonts")
    if sys.platform != "darwin" or not (wps / "FangS-SC.ttf").is_file():
        return env
    dirs = [Path("/System/Library/Fonts/Supplemental"), Path("/Library/Fonts"),
            Path.home() / "Library/Fonts"]
    # 只为本次转换加载 WPS 仿宋-简，不安装字体或修改全局别名。
    alias = ""
    if not any((d / "simfang.ttf").is_file() for d in dirs):
        dirs.append(wps)
        alias = ('<match target="pattern"><test name="family"><string>仿宋</string></test>'
                 '<edit name="family" mode="prepend" binding="strong">'
                 '<string>FangS-SC</string></edit></match>')
    config = tmp / "fonts.conf"
    paths = "".join(f"<dir>{escape(str(d))}</dir>" for d in dirs if d.is_dir())
    config.write_text(f"<fontconfig>{paths}<cachedir>{escape(str(tmp / 'cache'))}</cachedir>"
                      f"{alias}</fontconfig>", encoding="utf-8")
    env["FONTCONFIG_FILE"] = str(config)
    return env


def embedded(font):
    if "/DescendantFonts" in font:
        font = font["/DescendantFonts"][0].get_object()
    if "/FontDescriptor" not in font:
        return False
    return any(key in font["/FontDescriptor"] for key in ("/FontFile", "/FontFile2", "/FontFile3"))


def check_pdf(path, expected):
    actual = Counter()
    seen = set()
    reader = PdfReader(path)
    for page_no, page in enumerate(reader.pages, 1):
        def visit(text, cm, tm, font, size):
            name = str((font or {}).get("/BaseFont", "")).split("+")[-1].lstrip("/")
            # 页码和符号不套用正文字体规则。
            if (size <= 11 and tm[5] < 72) or name == "Wingdings2":
                return
            if not (HAN.search(text) or LATIN.search(text)):
                return
            if ((HAN.search(text) and name not in FANG)
                    or (LATIN.search(text) and name not in TIMES)
                    or not embedded(font) or size not in (12, 14, 26)):
                raise ValueError(f"PDF 第 {page_no} 页字体、字号或嵌入异常：{name} {size:g} 磅")
            actual.update((size, c) for c in text if HAN.match(c) or LATIN.match(c))
            seen.add((name, size))

        page.extract_text(visitor_text=visit)
    # 自动编号可能额外生成文字，原有汉字和英文数字不能少或变号。
    if expected - actual:
        raise ValueError("导出后有文字缺失或字号变化，请核对原稿和字体。")
    if not all(any(name in FANG and pt == size for name, pt in seen) for size in (26, 14)):
        raise ValueError("PDF 缺少可验证的仿宋标题或正文。")
    return ", ".join(sorted({name for name, _ in seen}))


def export(source, output):
    if source.suffix.lower() != ".docx" or output.suffix.lower() != ".pdf":
        raise ValueError("请输入 DOCX 源文件和 PDF 输出路径。")
    if output.exists():
        raise FileExistsError("目标文件已存在，请另存。")
    expected = check_docx(source)
    with TemporaryDirectory() as folder:
        tmp = Path(folder).resolve()
        subprocess.run(["soffice", "-env:UserInstallation=" + (tmp / "profile").as_uri(),
                        "--headless", "--convert-to", "pdf", "--outdir", str(tmp),
                        str(source.resolve())], env=font_env(tmp), check=True, timeout=120)
        pdf = tmp / (source.stem + ".pdf")
        fonts = check_pdf(pdf, expected)
        data = pdf.read_bytes()
        with output.open("xb") as dest:
            dest.write(data)
        return fonts


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    try:
        print("已核验嵌入字体", export(args.source, args.output))
    except (OSError, ValueError, subprocess.SubprocessError) as exc:
        parser.exit(2, str(exc) + "\n")
