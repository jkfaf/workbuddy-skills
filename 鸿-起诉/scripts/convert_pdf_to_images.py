#!/usr/bin/env python3
"""
将扫描版PDF每页转换为PNG图片，供多模态Read工具识别。

用法:
    python convert_pdf_to_images.py <pdf文件夹或文件路径> <输出目录>

示例:
    python convert_pdf_to_images.py "/path/to/cases" "/tmp/pdf_images"
    python convert_pdf_to_images.py "/path/to/cases/张三.pdf" "/tmp/pdf_images/张三"

依赖:
    pip install pymupdf

说明:
    - 扫描版PDF无法通过pdfplumber/PyPDF2提取文本，需转为图片用多模态方式阅读
    - 输出PNG分辨率为200 DPI，适合Read工具识别
    - 如PyMuPDF不可用，可回退使用macOS系统Python + Quartz框架（见脚本末注释）
"""

import os
import sys

def convert_pdf(pdf_path, output_dir, dpi=200):
    """将单个PDF文件转换为PNG图片"""
    import fitz  # PyMuPDF

    os.makedirs(output_dir, exist_ok=True)
    doc = fitz.open(pdf_path)

    for page_num in range(len(doc)):
        page = doc[page_num]
        # 200 DPI: zoom = 200/72 ≈ 2.78
        zoom = dpi / 72.0
        mat = fitz.Matrix(zoom, zoom)
        pix = page.get_pixmap(matrix=mat)
        output_path = os.path.join(output_dir, f"page_{page_num + 1:03d}.png")
        pix.save(output_path)
        print(f"  生成: {output_path}")

    doc.close()
    print(f"完成: {pdf_path} → {len(doc)} 页")

def convert_with_quartz(pdf_path, output_dir, dpi=200):
    """
    回退方案：使用macOS Quartz框架转换PDF（无需安装第三方库）
    需使用系统Python: /opt/homebrew/bin/python3
    """
    import Quartz
    from CoreFoundation import CFURLCreateFromFileSystemPath, kCFURLPOSIXPathStyle

    os.makedirs(output_dir, exist_ok=True)
    url = CFURLCreateFromFileSystemPath(None, pdf_path, kCFURLPOSIXPathStyle, False)
    doc = Quartz.CGPDFDocumentCreateWithURL(url)
    page_count = Quartz.CGPDFDocumentGetNumberOfPages(doc)

    scale = dpi / 72.0
    for i in range(1, page_count + 1):
        page = Quartz.CGPDFDocumentGetPage(doc, i)
        rect = Quartz.CGPDFPageGetBoxRect(page, Quartz.kCGPDFMediaBox)
        width = int(rect.size.width * scale)
        height = int(rect.size.height * scale)

        cs = Quartz.CGColorSpaceCreateDeviceRGB()
        ctx = Quartz.CGBitmapContextCreate(None, width, height, 8, 0, cs, Quartz.kCGImageAlphaPremultipliedLast)
        Quartz.CGContextSetRGBFillColor(ctx, 1, 1, 1, 1)
        Quartz.CGContextFillRect(ctx, Quartz.CGRectMake(0, 0, width, height))
        Quartz.CGContextScaleCTM(ctx, scale, scale)
        Quartz.CGContextDrawPDFPage(ctx, page)

        image = Quartz.CGBitmapContextCreateImage(ctx)
        output_path = os.path.join(output_dir, f"page_{i:03d}.png")
        dest = Quartz.CGImageDestinationCreateWithURL(
            CFURLCreateFromFileSystemPath(None, output_path, kCFURLPOSIXPathStyle, False),
            "public.png", 1, None
        )
        Quartz.CGImageDestinationAddImage(dest, image, None)
        Quartz.CGImageDestinationFinalize(dest)
        print(f"  生成: {output_path}")

    print(f"完成: {pdf_path} → {page_count} 页")

def main():
    if len(sys.argv) < 3:
        print("用法: python convert_pdf_to_images.py <pdf文件夹或文件路径> <输出目录>")
        sys.exit(1)

    input_path = sys.argv[1]
    output_base = sys.argv[2]

    pdf_files = []
    if os.path.isdir(input_path):
        for f in sorted(os.listdir(input_path)):
            if f.lower().endswith('.pdf'):
                pdf_files.append(os.path.join(input_path, f))
    elif input_path.lower().endswith('.pdf'):
        pdf_files.append(input_path)
    else:
        print(f"错误: {input_path} 不是PDF文件或文件夹")
        sys.exit(1)

    if not pdf_files:
        print("未找到PDF文件")
        sys.exit(1)

    print(f"找到 {len(pdf_files)} 个PDF文件\n")

    for pdf_path in pdf_files:
        name = os.path.splitext(os.path.basename(pdf_path))[0]
        output_dir = os.path.join(output_base, name)

        try:
            convert_pdf(pdf_path, output_dir)
        except ImportError:
            print(f"PyMuPDF不可用，尝试macOS Quartz回退方案...")
            convert_with_quartz(pdf_path, output_dir)
        except Exception as e:
            print(f"转换失败 {pdf_path}: {e}")
            print(f"尝试macOS Quartz回退方案...")
            try:
                convert_with_quartz(pdf_path, output_dir)
            except Exception as e2:
                print(f"Quartz也失败: {e2}")

if __name__ == "__main__":
    main()
