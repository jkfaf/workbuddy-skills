#!/bin/bash
# WorkBuddy Skills 跨设备同步脚本
# 用法:
#   ./sync.sh push    - 提交并推送到 GitHub
#   ./sync.sh pull    - 从 GitHub 拉取最新
#   ./sync.sh status  - 查看同步状态
#   ./sync.sh setup   - 首次在新设备上克隆和安装依赖

REPO_URL="https://github.com/jkfaf/workbuddy-skills.git"
SKILLS_DIR="$HOME/.workbuddy/skills"

case "$1" in
  setup)
    echo "=== 首次安装: 克隆仓库 ==="
    if [ -d "$SKILLS_DIR" ]; then
      echo "目录已存在，备份中..."
      mv "$SKILLS_DIR" "${SKILLS_DIR}.bak.$(date +%s)"
    fi
    git clone "$REPO_URL" "$SKILLS_DIR"
    echo ""
    echo "=== 安装 gzh-design-skill 依赖 ==="
    cd "$SKILLS_DIR/gzh-design-skill/assets/doocs-md" 2>/dev/null && {
      pnpm install 2>/dev/null || npm install 2>/dev/null || echo "警告: 依赖安装失败，请手动运行 pnpm install"
    }
    echo ""
    echo "=== 完成! 重启 WorkBuddy 即可使用所有 skill ==="
    ;;

  push)
    cd "$SKILLS_DIR" || exit 1
    git add -A
    if git diff --cached --quiet; then
      echo "没有变更，无需推送"
    else
      git commit -m "sync: $(date '+%Y-%m-%d %H:%M') from $(hostname)"
      git push origin main
      echo "=== 推送完成 ==="
    fi
    ;;

  pull)
    cd "$SKILLS_DIR" || exit 1
    git pull origin main
    echo "=== 拉取完成，重启 WorkBuddy 生效 ==="
    ;;

  status)
    cd "$SKILLS_DIR" || exit 1
    echo "=== 本地状态 ==="
    git status --short
    echo ""
    echo "=== 与远程差异 ==="
    git fetch origin 2>/dev/null
    AHEAD=$(git rev-list --count origin/main..HEAD 2>/dev/null)
    BEHIND=$(git rev-list --count HEAD..origin/main 2>/dev/null)
    echo "领先远程: $AHEAD 个提交"
    echo "落后远程: $BEHIND 个提交"
    ;;

  *)
    echo "WorkBuddy Skills 同步工具"
    echo ""
    echo "用法:"
    echo "  $0 setup   - 首次在新设备上克隆和安装"
    echo "  $0 push    - 提交并推送本地变更"
    echo "  $0 pull    - 拉取远程变更"
    echo "  $0 status  - 查看同步状态"
    ;;
esac
