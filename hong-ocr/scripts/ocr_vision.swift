import Foundation
import Vision
import CoreGraphics
import ImageIO

// 用法: ocr_vision <图片路径...>
// 输出: 每个文件一段 "===FILE: <path>===" 后接识别文本（按视觉顺序：上→下、左→右）

func recognize(path: String) -> String {
    let url = URL(fileURLWithPath: path)
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else {
        return "[无法读取图像]"
    }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = ["zh-Hans", "en-US"]
    if #available(macOS 13.0, *) {
        request.automaticallyDetectsLanguage = false
    }
    let handler = VNImageRequestHandler(cgImage: cg, options: [:])
    do {
        try handler.perform([request])
    } catch {
        return "[识别失败: \(error)]"
    }
    guard let obs = request.results else { return "" }
    let sorted = obs.sorted { a, b in
        let ay = a.boundingBox.midY, by = b.boundingBox.midY
        if abs(ay - by) > 0.012 { return ay > by }
        return a.boundingBox.minX < b.boundingBox.minX
    }
    return sorted.compactMap { $0.topCandidates(1).first?.string }.joined(separator: "\n")
}

let args = Array(CommandLine.arguments.dropFirst())
if args.isEmpty {
    FileHandle.standardError.write("用法: ocr_vision <图片路径...>\n".data(using: .utf8)!)
    exit(1)
}
for p in args {
    print("===FILE: \(p)===")
    print(recognize(path: p))
    print("===END===")
}
