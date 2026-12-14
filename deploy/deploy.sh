#!/bin/bash
# ============================================================================
# 藕岸村 - 发布脚本（在服务器应用目录执行）
# 用法: cd /opt/xinouan && sudo bash deploy.sh
# ============================================================================
set -e

APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$APP_DIR"

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; NC='\033[0m'
ok()  { echo -e "${GREEN}✅${NC} $*"; }
info(){ echo -e "${BLUE}ℹ️${NC} $*"; }
warn(){ echo -e "${YELLOW}⚠️${NC} $*"; }

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  🚀 藕岸村 · 一键发布"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# ---------- 1. 后端 ----------
info "后端依赖安装 ..."
cd "$APP_DIR/server"
npm ci --omit=dev --no-audit --no-fund 2>/dev/null || npm install --omit=dev --no-audit --no-fund
ok "后端依赖 OK"

# 迁移 database 权限
mkdir -p logs uploads/images uploads/video uploads/audio
chmod -R 755 logs uploads 2>/dev/null || true

# ---------- 2. 大屏 ----------
info "大屏构建 ..."
cd "$APP_DIR/big-screen"
npm ci --no-audit --no-fund 2>/dev/null || npm install --no-audit --no-fund
npm run build 2>&1 | tail -3
ok "大屏构建 OK"

# ---------- 3. 后台 ----------
info "后台构建 ..."
cd "$APP_DIR/admin"
npm ci --no-audit --no-fund 2>/dev/null || npm install --no-audit --no-fund
npm run build 2>&1 | tail -3
ok "后台构建 OK"

# ---------- 4. PM2 重启 ----------
info "PM2 启动 ..."
cd "$APP_DIR/server"

if pm2 describe xinouan >/dev/null 2>&1; then
  pm2 reload xinouan
else
  pm2 start ecosystem.config.js --only xinouan-digital-culture
  pm2 save
fi

sleep 3

# ---------- 5. 验证 ----------
echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
curl -s http://127.0.0.1:3000/api/health | python3 -m json.tool 2>/dev/null || echo "健康检查失败"
echo ""
curl -s -o /dev/null -w "  大屏首页: HTTP %{http_code}\n" http://127.0.0.1:3000/
curl -s -o /dev/null -w "  管理后台: HTTP %{http_code}\n" http://127.0.0.1:3000/admin/
curl -s -o /dev/null -w "  API 列表: HTTP %{http_code}\n" "http://127.0.0.1:3000/api/articles?category=heritage"

echo ""
echo -e "${GREEN}🎉 发布完成！${NC}"
echo ""
pm2 status
