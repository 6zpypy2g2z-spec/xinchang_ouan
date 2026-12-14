#!/bin/bash
# =======================================================================
# 藕岸村数字文化展厅 - 运维管理脚本
# 用法: ./serve.sh {start|stop|restart|status|logs|install|uninstall|health}
# =======================================================================

set -e

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
SERVER_DIR="$PROJECT_DIR/server"
LOG_DIR="$SERVER_DIR/logs"
PLIST_NAME="com.xinouan.digital-culture.plist"
PLIST_PATH="$SERVER_DIR/$PLIST_NAME"
LAUNCH_AGENT_DIR="$HOME/Library/LaunchAgents"
LAUNCH_AGENT_PATH="$LAUNCH_AGENT_DIR/$PLIST_NAME"
PORT=3000
PID_FILE="$LOG_DIR/xinouan.pid"
HEALTH_URL="http://localhost:$PORT/api/health"

export PATH="/Users/zhanghong/.nvm/versions/node/v20.20.2/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

# ---------- 颜色 ----------
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

ok()  { echo -e "${GREEN}✅${NC} $*"; }
err() { echo -e "${RED}❌${NC} $*"; }
info(){ echo -e "${BLUE}ℹ️${NC} $*"; }
warn(){ echo -e "${YELLOW}⚠️${NC} $*"; }

# ---------- 公共 ----------
mkdir -p "$LOG_DIR"

# 当前运行 PID（优先 launchd）
get_pid() {
  # 优先用端口查（最准确）
  local pid
  pid=$(lsof -ti:PORT 2>/dev/null | head -1)
  if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
    echo "$pid"
    return
  fi
  # 再查 pid 文件
  if [ -f "$PID_FILE" ]; then
    pid=$(cat "$PID_FILE" 2>/dev/null || true)
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
      echo "$pid"
      return
    fi
  fi
  # 最后查 node index.js 进程
  pgrep -f "node.*xinouan/server/index" | head -1
}

is_running() {
  local pid
  pid=$(get_pid)
  [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null
}

# ---------- 子命令 ----------
cmd_install() {
  info "安装 launchd 守护服务 ..."

  # 复制 plist
  mkdir -p "$LAUNCH_AGENT_DIR"
  cp "$PLIST_PATH" "$LAUNCH_AGENT_PATH"

  # 卸载旧的
  launchctl unload "$LAUNCH_AGENT_PATH" 2>/dev/null || true

  # 加载
  launchctl load -w "$LAUNCH_AGENT_PATH"

  sleep 2
  cmd_status
}

cmd_uninstall() {
  info "卸载 launchd 守护服务 ..."
  if [ -f "$LAUNCH_AGENT_PATH" ]; then
    launchctl unload "$LAUNCH_AGENT_PATH" 2>/dev/null || true
    rm "$LAUNCH_AGENT_PATH"
    ok "已移除 $LAUNCH_AGENT_PATH"
  else
    warn "plist 未安装"
  fi
}

cmd_start() {
  if is_running; then
    warn "已在运行中 (PID $(get_pid))"
    return
  fi
  info "启动服务 ..."

  if [ -f "$LAUNCH_AGENT_PATH" ]; then
    launchctl unload "$LAUNCH_AGENT_PATH" 2>/dev/null || true
    launchctl load -w "$LAUNCH_AGENT_PATH"
  else
    # 兜底：直接 node 起
    cd "$SERVER_DIR"
    nohup node index.js >> "$LOG_DIR/stdout.log" 2>> "$LOG_DIR/stderr.log" &
    echo $! > "$PID_FILE"
  fi

  # 等待就绪
  for i in $(seq 1 20); do
    sleep 0.5
    if curl -s -o /dev/null "$HEALTH_URL"; then
      ok "启动成功（第 $((i*500)) ms）"
      return
    fi
  done
  err "启动超时，看日志: tail -f $LOG_DIR/stderr.log"
}

cmd_stop() {
  info "停止服务 ..."

  if [ -f "$LAUNCH_AGENT_PATH" ]; then
    launchctl unload "$LAUNCH_AGENT_PATH" 2>/dev/null || true
  fi

  local pid
  pid=$(get_pid)
  if [ -n "$pid" ]; then
    kill "$pid" 2>/dev/null || true
    sleep 1
    # 强杀兜底
    kill -9 "$pid" 2>/dev/null || true
  fi
  rm -f "$PID_FILE"

  # 兜底清理
  pkill -f "node.*xinouan/server/index" 2>/dev/null || true

  ok "已停止"
}

cmd_restart() {
  cmd_stop
  sleep 1
  cmd_start
}

cmd_status() {
  echo ""
  echo "=========================================="
  echo "   藕岸村数字文化展厅 · 服务状态"
  echo "=========================================="
  echo ""

  local pid
  pid=$(get_pid)

  if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
    ok "进程运行中  PID=$pid"
  else
    err "进程未运行"
  fi

  if lsof -ti:$PORT >/dev/null 2>&1; then
    ok "端口 $PORT 监听中"
  else
    err "端口 $PORT 未监听"
  fi

  local http_code
  http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$HEALTH_URL" || echo "000")
  if [ "$http_code" = "200" ]; then
    ok "健康检查 HTTP 200"
    curl -s "$HEALTH_URL" | python3 -m json.tool 2>/dev/null | sed 's/^/     /'
  else
    err "健康检查 HTTP $http_code"
  fi

  echo ""
  echo "--- launchd ---"
  if [ -f "$LAUNCH_AGENT_PATH" ]; then
    ok "守护已安装: $PLIST_NAME"
    launchctl list | grep -q "$PLIST_NAME" && ok "launchd 加载中" || warn "launchd 未加载"
  else
    warn "守护未安装 (./serve.sh install)"
  fi

  echo ""
  echo "--- 资源 ---"
  echo "日志: $LOG_DIR/"
  echo "磁盘: $(df -h "$SERVER_DIR" | tail -1 | awk '{print $4, "free"}')"

  if [ -n "$pid" ]; then
    echo "内存: $(ps -p "$pid" -o rss= 2>/dev/null | awk '{printf "%.1f MB", $1/1024}')"
    echo "运行: $(ps -p "$pid" -o etime= 2>/dev/null | tr -d ' ')"
  fi
  echo ""
}

cmd_logs() {
  local lines=${1:-100}
  info "最近 $lines 行日志 (Ctrl+C 退出 tail)"
  echo "========== STDOUT =========="
  tail -n "$lines" "$LOG_DIR/stdout.log" 2>/dev/null || warn "无 stdout 日志"
  echo ""
  echo "========== STDERR =========="
  tail -n "$lines" "$LOG_DIR/stderr.log" 2>/dev/null || warn "无 stderr 日志"
}

cmd_health() {
  info "健康检查详情 ..."
  echo ""

  # 1. API
  local http_code
  http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "$HEALTH_URL")
  echo -n "  API /health           → HTTP $http_code  "
  [ "$http_code" = "200" ] && ok "OK" || err "FAIL"

  # 2. 静态资源
  http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "http://localhost:$PORT/uploads/images/arch_temple_new.jpg")
  echo -n "  静态图片              → HTTP $http_code  "
  [ "$http_code" = "200" ] && ok "OK" || err "FAIL"

  # 3. 大屏
  http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "http://localhost:$PORT/")
  echo -n "  大屏首页              → HTTP $http_code  "
  [ "$http_code" = "200" ] && ok "OK" || err "FAIL"

  # 4. 后台
  http_code=$(curl -s -o /dev/null -w "%{http_code}" --max-time 3 "http://localhost:$PORT/admin/")
  echo -n "  管理后台              → HTTP $http_code  "
  [ "$http_code" = "200" ] && ok "OK" || err "FAIL"

  # 5. 数据库
  echo -n "  SQLite                → "
  NODE_BIN="$(which node || echo '/Users/zhanghong/.nvm/versions/node/v20.20.2/bin/node')"
  if "$NODE_BIN" -e "const db=require('$SERVER_DIR/db/database'); console.log('OK, articles=' + db.prepare('SELECT COUNT(*) FROM articles').get()['COUNT(*)']);" 2>&1; then
    ok "OK"
  else
    err "FAIL"
  fi

  # 6. 磁盘
  echo -n "  磁盘空间              → "
  local free
  free=$(df -k "$SERVER_DIR" | tail -1 | awk '{print $4}')
  if [ "$free" -gt 1048576 ]; then
    ok "$((free/1024)) MB free"
  else
    warn "$((free/1024)) MB free (low)"
  fi
}

cmd_help() {
  cat <<EOF
藕岸村数字文化展厅 - 运维脚本

用法: ./serve.sh <命令>

  install      安装系统级守护服务 (launchd)，开机自启、崩溃自动重启
  uninstall    卸载守护服务
  start        启动服务
  stop         停止服务
  restart      重启服务
  status       查看运行状态
  logs [N]     查看最近 N 行日志 (默认 100)
  health       全链路健康检查

生产部署推荐:
  1. ./serve.sh install     # 一次性安装守护
  2. ./serve.sh status      # 确认运行
  3. 以后机器启动服务自动起来
     崩溃后系统 5 秒内自动拉起

访问入口:
  大屏: http://localhost:$PORT/
  后台: http://localhost:$PORT/admin/   admin / admin123
EOF
}

# ---------- dispatch ----------
case "${1:-help}" in
  install)   cmd_install ;;
  uninstall) cmd_uninstall ;;
  start)     cmd_start ;;
  stop)      cmd_stop ;;
  restart)   cmd_restart ;;
  status)    cmd_status ;;
  logs)      cmd_logs "${2:-100}" ;;
  health)    cmd_health ;;
  help|--help|-h) cmd_help ;;
  *)         echo "未知命令: $1"; cmd_help; exit 1 ;;
esac
