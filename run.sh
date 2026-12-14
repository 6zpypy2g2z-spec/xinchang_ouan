#!/bin/bash
# 藕岸村数字文化项目 - 一键启动
# 在自己的 Mac 终端里运行一次即可，服务会一直在后台

# 加载 nvm（确保找到 node）
export PATH="/Users/zhanghong/.nvm/versions/node/v20.20.2/bin:$PATH"

# 清理旧进程
PID=$(lsof -ti:3000 2>/dev/null)
if [ -n "$PID" ]; then
  echo "清理旧进程 PID=$PID"
  kill $PID 2>/dev/null
  sleep 1
fi

# 确保 dist 存在
BIG_SCREEN="/Users/zhanghong/Documents/编程/xinouan/big-screen/dist"
ADMIN="/Users/zhanghong/Documents/编程/xinouan/admin/dist"
if [ ! -d "$BIG_SCREEN" ] || [ ! -d "$ADMIN" ]; then
  echo "首次运行，正在构建前端..."
  cd /Users/zhanghong/Documents/编程/xinouan/big-screen && npm run build 2>&1 | tail -3
  cd /Users/zhanghong/Documents/编程/xinouan/admin && npm run build 2>&1 | tail -3
fi

# 启动服务（脱离终端）
SERVER_DIR="/Users/zhanghong/Documents/编程/xinouan/server"
cd "$SERVER_DIR"
nohup /Users/zhanghong/.nvm/versions/node/v20.20.2/bin/node index.js \
  > /tmp/xinouan-server.log 2>&1 &
disown

sleep 3

if curl -s http://localhost:3000/api/health > /dev/null 2>&1; then
  echo ""
  echo "========================================="
  echo "  ✅ 藕岸村服务启动成功！"
  echo ""
  echo "  🖥️  大屏:  http://localhost:3000/"
  echo "  ⚙️  后台:  http://localhost:3000/admin/"
  echo "  📡  API:   http://localhost:3000/api/health"
  echo ""
  echo "  后台账号: admin / admin123"
  echo "  日志文件: /tmp/xinouan-server.log"
  echo "========================================="
else
  echo "❌ 启动失败，查看日志："
  tail -20 /tmp/xinouan-server.log
fi
