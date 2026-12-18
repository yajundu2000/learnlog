#!/usr/bin/env bash
# ============================================
# 部署到 GitHub Pages
# 用法：bash deploy.sh
#
# 已知约束（2026-12 实测）：
#   若环境里装了 GitHub App 连接器，gh auth login 走的是 App 授权通道，
#   拿到的是 ghu_ token。这类 token：
#     - 能读/推已授权的仓库 ✅
#     - 不能创建新仓库 ❌ (Resource not accessible by integration)
#     - 不能创建 Pages 站点 ❌ (同上)
#   因此本脚本假设仓库已在 GitHub 网页端建好。
# ============================================
set -uo pipefail

REPO_NAME="${REPO_NAME:-learnlog}"
SITE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SITE_DIR"

GH_BIN="$HOME/.local/bin/gh"
command -v gh >/dev/null 2>&1 || GH_BIN="$HOME/.local/bin/gh"

echo "==> 当前 git 状态"
git status --short --branch
git log --oneline -3

echo ""
echo "==> 推送"
git push -u origin main

echo ""
echo "==> 检查 Pages 状态"
PAGES_URL="https://${GITHUB_USER:-$(git config user.name)}.github.io/${REPO_NAME}/"

if command -v "$GH_BIN" >/dev/null 2>&1 && "$GH_BIN" auth status >/dev/null 2>&1; then
  STATUS=$("$GH_BIN" api "repos/$(git remote get-url origin | sed 's|.*github.com[:/]||; s|\.git$||')/pages" --jq '.status' 2>/dev/null || echo "未启用")
  echo "  Pages 状态: ${STATUS}"
  if [ "$STATUS" = "built" ]; then
    echo "🎉 站点地址: ${PAGES_URL}"
  fi
else
  echo "  gh 未登录，跳过状态检查"
fi

echo ""
echo "==> 如果 Pages 未启用，请在浏览器完成最后一步："
echo "  1. 打开 https://github.com/$(git remote get-url origin | sed 's|.*github.com[:/]||; s|\.git$||')/settings/pages"
echo "  2. Source 选 'GitHub Actions'"
echo "  3. 等待构建完成，网址为 ${PAGES_URL}"
echo ""
echo "  （本仓库已包含 .github/workflows/deploy.yml，"
echo "    在 Settings → Pages 把 Source 设为 GitHub Actions 后，"
echo "    之后每次 git push 都会自动重新部署。）"
