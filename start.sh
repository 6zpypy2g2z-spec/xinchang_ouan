#!/usr/bin/env bash
# 藕岸村项目 - 一键启动脚本
# 端口只占用 3000，同时 serve 大屏 + 后台 + API

set -e

# 加载 nvm（如果有的话）
if [ -s "$HOME/.nvm/nvm.sh" ]; then
  export NVM_DIR="$HOME/.nvm"
  . "$NVM_DIR/nvm.sh"
fi

ROOT="$(cd "$(dirname "$0")" && pwd)"
SERVER="$ROOT/server"
BIGSCREEN="$ROOT/big-screen"
ADMIN="$ROOT/admin"

echo "========================================"
echo "  藕岸村数字文化大屏 - 启动脚本"
echo "========================================"

# 1. 清理旧进程
if lsof -ti:3000 >/dev/null 2>&1; then
  echo "⚠️  端口 3000 被占用，正在释放..."
  kill $(lsof -ti:3000) 2>/dev/null || true
  sleep 1
fi

# 2. 检查 dist 是否存在，没有则构建
NEED_BUILD=0
[ ! -d "$BIGSCREEN/dist" ] && NEED_BUILD=1 && echo "📦 大屏 dist 不存在，需要构建"
[ ! -d "$ADMIN/dist" ] && NEED_BUILD=1 && echo "📦 后台 dist 不存在，需要构建"

if [ "$NEED_BUILD" = "1" ]; then
  echo "🔨 开始构建前端..."
  cd "$BIGSCREEN" && npx vite build
  cd "$ADMIN" && npx vite build
  echo "✅ 构建完成"
fi

# 3. 安装依赖（如果缺失）
if [ ! -d "$SERVER/node_modules" ]; then
  echo "📦 server 依赖不存在，正在安装..."
  cd "$SERVER" && npm install
fi

# 4. 启动后端
cd "$SERVER"
# 注意：不再删除 DB！seed.js 已幂等，只在表空时插种子数据
# 如需完全重置数据，执行: bash server/reset-db.sh

echo ""
echo "🚀 启动服务器..."
echo ""

node index.js
