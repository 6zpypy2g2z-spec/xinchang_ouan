#!/bin/bash
# 双击此文件即可启动藕岸村项目
# 或者在终端执行: bash run.command

export PATH="/Users/zhanghong/.nvm/versions/node/v20.20.2/bin:$PATH"
kill $(lsof -ti:3000) 2>/dev/null
sleep 1

cd "$(dirname "$0")"
SERVER="$(pwd)/server"
BIGSCREEN="$(pwd)/big-screen/dist"
ADMIN="$(pwd)/admin/dist"

if [ ! -d "$BIGSCREEN" ]; then
  echo "首次运行，构建大屏..."
  (cd big-screen && npm run build 2>&1 | tail -3)
fi
if [ ! -d "$ADMIN" ]; then
  echo "首次运行，构建后台..."
  (cd admin && npm run build 2>&1 | tail -3)
fi

echo "🚀 启动中..."
cd "$SERVER"
node index.js

# Ctrl+C 可停止
