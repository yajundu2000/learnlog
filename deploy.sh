#!/usr/bin/env bash
# ============================================
# 一键推送到 GitHub 并开启 GitHub Pages
# 用法：bash deploy.sh
# 前提：已完成 gh auth login
# ============================================
set -euo pipefail

REPO_NAME="learnlog"
SITE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$SITE_DIR"

echo "==> 检查 GitHub 登录状态"
if ! gh auth status >/dev/null 2>&1; then
  echo "✗ 尚未登录 GitHub。请先执行： gh auth login"
  exit 1
fi
echo "✓ 已登录： $(gh api user --jq .login)"

echo ""
echo "==> 创建远程仓库（已存在则跳过）"
if gh repo view "$REPO_NAME" >/dev/null 2>&1; then
  echo "• 仓库 $REPO_NAME 已存在，直接使用"
else
  gh repo create "$REPO_NAME" --public --source=. --remote=origin --push
  echo "✓ 仓库已创建并完成首次推送"
fi

echo ""
echo "==> 确保远端指向正确"
git remote remove origin 2>/dev/null || true
git remote add origin "https://github.com/$(gh api user --jq .login)/$REPO_NAME.git"
git branch -M main
git push -u origin main
echo "✓ 推送完成"

echo ""
echo "==> 开启 GitHub Pages"
# 通过 API 设置 Pages 源为 main 分支根目录
gh api --method POST "repos/$(gh api user --jq .login)/$REPO_NAME/pages" \
  -f source[branch]=main \
  -f source[path]=/ \
  2>/dev/null || echo "• Pages 可能已配置，跳过"

echo ""
echo "==> 等待构建完成"
for i in $(seq 1 12); do
  sleep 5
  STATUS=$(gh api "repos/$(gh api user --jq .login)/$REPO_NAME/pages" --jq '.status' 2>/dev/null || echo "unknown")
  echo "  [$i] 状态: $STATUS"
  if [ "$STATUS" = "built" ]; then
    URL=$(gh api "repos/$(gh api user --jq .login)/$REPO_NAME/pages" --jq '.html_url')
    echo ""
    echo "🎉 站点已上线： $URL"
    exit 0
  fi
done

echo ""
echo "构建仍在进行，稍后手动查看："
echo "  gh api repos/$(gh api user --jq .login)/$REPO_NAME/pages --jq '.html_url'"
