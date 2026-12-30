#!/bin/bash
# 鸿-OCR：编译缓存 OCR 二进制并批量识别图片
# 用法: bash ocr.sh <图片路径...>
set -euo pipefail

SKILL_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$SKILL_DIR/scripts/ocr_vision.swift"
CACHE_DIR="$HOME/.workbuddy/cache"
BIN="$CACHE_DIR/ocr_vision"

if [ "$#" -eq 0 ]; then
    echo "用法: bash ocr.sh <图片路径...> [> 输出.txt]" >&2
    exit 1
fi

mkdir -p "$CACHE_DIR"

# 源码更新或二进制不存在时重新编译
if [ ! -x "$BIN" ] || [ "$SRC" -nt "$BIN" ]; then
    echo "[鸿-OCR] 编译 OCR 引擎（首次约 10-30 秒）..." >&2
    if ! command -v swiftc >/dev/null 2>&1; then
        echo "[鸿-OCR] 错误：未找到 swiftc，请先执行 xcode-select --install" >&2
        exit 1
    fi
    swiftc -O -o "$BIN" "$SRC" >&2
fi

"$BIN" "$@"
