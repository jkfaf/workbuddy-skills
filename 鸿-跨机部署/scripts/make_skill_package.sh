#!/bin/bash
# 把本机 ~/.workbuddy/skills 的全部技能打成一个可移植的装机包。
# 用法：bash make_skill_package.sh "/输出目录/技能装机包"

set -uo pipefail

OUT="${1:-}"
if [ -z "$OUT" ]; then
  echo "用法：bash make_skill_package.sh \"<输出目录>\""
  exit 1
fi

SRC="$HOME/.workbuddy/skills"
[ -d "$SRC" ] || { echo "错误：$SRC 不存在。"; exit 1; }

echo "[1/5] 准备输出目录 $OUT"
rm -rf "$OUT"
mkdir -p "$OUT/skills"

echo "[2/5] 复制技能（跳过状态文件）"
n=0
for d in "$SRC"/*/; do
  [ -d "$d" ] || continue
  cp -R "$d" "$OUT/skills/"
  n=$((n+1))
done
echo "      → 复制 $n 个技能"

echo "[3/5] 清理包内缓存"
find "$OUT/skills" \( -name "__pycache__" -o -name ".DS_Store" \) -exec rm -rf {} + 2>/dev/null
find "$OUT/skills" -name "*.pyc" -delete 2>/dev/null

echo "[4/5] 生成一键安装脚本"
cat > "$OUT/安装到本机.command" <<'INSTALLER'
#!/bin/bash
# WorkBuddy 技能装机脚本：把随包的 skills/ 复制进 ~/.workbuddy/skills/
# 只碰 skills 目录，不动案件材料、不动 ~/.workbuddy 下其它文件。
set -uo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$HERE/skills"
DST="$HOME/.workbuddy/skills"
STAMP="$(date +%Y%m%d-%H%M%S)"
BAK="$HOME/.workbuddy/skills.bak-$STAMP"

echo "=========================================="
echo "  WorkBuddy 技能装机"
echo "=========================================="
echo "源目录：$SRC"
echo "目标目录：$DST"
echo

if [ ! -d "$SRC" ]; then
  echo "错误：找不到随包的 skills/ 目录。请确认本脚本与 skills/ 在同一层。"
  read -n 1 -s -r -p "按任意键退出..."; exit 1
fi

if [ ! -d "$HOME/.workbuddy" ]; then
  echo "错误：$HOME/.workbuddy 不存在。请先启动一次 WorkBuddy 再运行本脚本。"
  read -n 1 -s -r -p "按任意键退出..."; exit 1
fi

echo "[1/4] 备份现有技能"
if [ -d "$DST" ]; then
  cp -R "$DST" "$BAK" && echo "      → $BAK"
else
  mkdir -p "$DST"; BAK="（无）"; echo "      → 目标目录原不存在，已新建"
fi

echo "[2/4] 复制技能文件"
cp -R "$SRC"/* "$DST"/ || { echo "复制失败，已中止。"; read -n 1 -s -r -p "按任意键退出..."; exit 1; }

echo "[3/4] 清理缓存文件"
find "$DST" \( -name "__pycache__" -o -name ".DS_Store" \) -exec rm -rf {} + 2>/dev/null
find "$DST" -name "*.pyc" -delete 2>/dev/null

echo "[4/4] 校验各技能 SKILL.md"
FAIL=0
for d in "$SRC"/*/; do
  nm="$(basename "$d")"
  if [ -f "$DST/$nm/SKILL.md" ]; then
    echo "      [OK] $nm"
  else
    echo "      [!!] $nm 缺少 SKILL.md"; FAIL=$((FAIL+1))
  fi
done

echo
echo "------------------------------------------"
echo "技能目录数：$(ls -d "$DST"/*/ 2>/dev/null | wc -l | tr -d ' ')"
echo "校验失败：$FAIL"
echo "备份位置：$BAK"
echo "------------------------------------------"
echo
echo ">>> 必须做最后一步：完全退出 WorkBuddy，再重新打开。"
echo "    技能只在启动时加载，不重启不会生效。"
echo
read -n 1 -s -r -p "按任意键关闭本窗口..."
INSTALLER
chmod +x "$OUT/安装到本机.command"

echo "[5/5] 写 README"
cat > "$OUT/README.md" <<'README'
# WorkBuddy 技能装机包

## 怎么装

1. 确认目标机器**已经启动过至少一次 WorkBuddy**（否则 `~/.workbuddy` 还不存在）。
2. 双击 `安装到本机.command`。
   - 双击没反应或被 Gatekeeper 拦下，先执行：
     ```bash
     xattr -dr com.apple.quarantine "/路径/技能装机包"
     chmod +x "/路径/技能装机包/安装到本机.command"
     ```
   - 或直接在终端跑：`bash "/路径/技能装机包/安装到本机.command"`
3. **完全退出 WorkBuddy 再重新打开**（这一步最容易漏，技能只在启动时加载）。

## 脚本做什么

备份现有 `~/.workbuddy/skills` → 复制 → 清理缓存 → 逐个校验 `SKILL.md`。
不碰案件材料、`~/Documents`、`~/Desktop`，也不动 `~/.workbuddy` 下除 `skills` 以外的任何文件。

回滚：把 `~/.workbuddy/skills.bak-<时间戳>` 改名回 `skills`。

## 怎么验

```bash
ls ~/.workbuddy/skills/
```

在 WorkBuddy 里打出任一技能名（如「鸿-格式」），能触发即成功。
README
echo "      → $OUT/README.md"

echo
echo "完成：$OUT"
du -sh "$OUT"
