#!/bin/bash
# 通过 SSH 把技能装机包部署到另一台 Mac（一键完成传输 + 安装 + 校验）。
#
# 前提：目标机器已打开「系统设置 → 通用 → 共享 → 远程登录」，且本机公钥已加入其
#       ~/.ssh/authorized_keys。
#
# 用法：
#   bash deploy_via_ssh.sh <用户名@IP> [密钥路径]
# 例：
#   bash deploy_via_ssh.sh lihong@192.168.1.20

HOST="${1:-}"
KEY="${2:-$HOME/Library/Application Support/wb-deploy/id_ed25519}"
HERE="$(cd "$(dirname "$0")" && pwd)"

# 找装机包：优先取脚本同级目录下的 skills/，否则往上找
PKG=""
for cand in "$HERE/装机包" "$HERE" "$HERE/../../技能装机包" "$HOME/WorkBuddy/技能装机包"; do
  [ -d "$cand/skills" ] && { PKG="$cand"; break; }
done

if [ -z "$HOST" ]; then
  echo "用法：bash deploy_via_ssh.sh <用户名@IP> [密钥路径]"
  exit 1
fi
if [ ! -f "$KEY" ]; then
  echo "找不到密钥：$KEY"
  exit 1
fi
if [ -z "$PKG" ]; then
  echo "找不到装机包（需要含 skills/ 的目录）。"
  exit 1
fi

SSHOPT=(-i "$KEY" -o BatchMode=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=8)

echo "目标主机：$HOST"
echo "使用密钥：$KEY"
echo "装机包　：$PKG"
echo

echo "[1/4] 测试连通性并检查远端环境"
if ! ssh "${SSHOPT[@]}" "$HOST" 'echo "[远端] 用户=$(whoami)  主机=$(hostname)"; if [ -d "$HOME/.workbuddy" ]; then echo "[远端] ~/.workbuddy 存在，可以部署"; else echo "[远端] ~/.workbuddy 不存在 —— 请先在那台机器上启动一次 WorkBuddy"; exit 9; fi'; then
  echo
  echo "连接失败或远端环境不满足。常见原因："
  echo "  · 目标机没开「远程登录」（系统设置 → 通用 → 共享）"
  echo "  · 公钥没加进目标机的 ~/.ssh/authorized_keys"
  echo "  · IP 或用户名不对"
  exit 1
fi
echo

echo "[2/4] 传输装机包"
rsync -az --delete -e "ssh -i '$KEY' -o BatchMode=yes -o StrictHostKeyChecking=accept-new" \
  "$PKG/skills" "$HOST:~/wb-deploy-tmp/" || { echo "传输失败"; exit 1; }
echo "      → 已传到 ~/wb-deploy-tmp/skills"
echo

echo "[3/4] 远端安装"
ssh "${SSHOPT[@]}" "$HOST" 'bash -s' <<'REMOTE'
SRC="$HOME/wb-deploy-tmp/skills"
DST="$HOME/.workbuddy/skills"
STAMP="$(date +%Y%m%d-%H%M%S)"
FAIL=0

if [ -d "$DST" ]; then
  cp -R "$DST" "$HOME/.workbuddy/skills.bak-$STAMP" \
    && echo "  备份：~/.workbuddy/skills.bak-$STAMP"
else
  mkdir -p "$DST"
  echo "  目标目录原不存在，已新建（无需备份）"
fi

cp -R "$SRC"/* "$DST"/ || { echo "  复制失败"; exit 1; }
echo "  已复制"

find "$DST" \( -name "__pycache__" -o -name ".DS_Store" \) -exec rm -rf {} + 2>/dev/null
find "$DST" -name "*.pyc" -delete 2>/dev/null
echo "  已清缓存"
REMOTE
echo

echo "[4/4] 校验"
ssh "${SSHOPT[@]}" "$HOST" 'bash -s' <<'REMOTE'
SRC="$HOME/wb-deploy-tmp/skills"
DST="$HOME/.workbuddy/skills"
FAIL=0
for d in "$SRC"/*/; do
  n="$(basename "$d")"
  if [ -f "$DST/$n/SKILL.md" ]; then
    echo "  [OK] $n"
  else
    echo "  [!!] $n 缺少 SKILL.md"
    FAIL=$((FAIL+1))
  fi
done
echo
echo "  技能目录总数：$(ls -d "$DST"/*/ 2>/dev/null | wc -l | tr -d ' ')"
echo "  校验失败：$FAIL"
rm -rf "$HOME/wb-deploy-tmp"
echo "  已清理临时目录"
REMOTE

echo
echo ">>> 部署完成。请在那台机器上【完全退出 WorkBuddy 再重新打开】，技能才会加载。"
