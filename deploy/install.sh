#!/bin/bash
# ============================================================================
# 藕岸村数字文化展厅 - 阿里云服务器一键部署脚本
# 适用: Ubuntu 20.04/22.04/24.04  |  Debian 11/12  |  CentOS 7+/8/9
# 使用: sudo bash install.sh
# ============================================================================

set -e

APP_NAME="xinouan-digital-culture"
APP_DIR="/opt/xinouan"
NODE_VERSION="20"
PM2_SERVICE="xinouan"
DOMAIN=""          # 有域名填这里，没有留空
SERVER_IP=""       # 服务器公网 IP

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

info()    { echo -e "${BLUE}ℹ️${NC} $*"; }
ok()      { echo -e "${GREEN}✅${NC} $*"; }
warn()    { echo -e "${YELLOW}⚠️${NC} $*"; }
err()     { echo -e "${RED}❌${NC} $*"; }

# ---------- 0. root 检查 ----------
if [ "$(id -u)" != "0" ]; then
  err "请用 sudo 运行: sudo bash install.sh"
  exit 1
fi

# ---------- 1. OS 检测 ----------
if [ -f /etc/os-release ]; then
  . /etc/os-release
  OS=$ID
  OS_VER=$VERSION_ID
else
  err "无法识别操作系统"
  exit 1
fi
ok "系统: $OS $OS_VER"

# ---------- 2. 基础更新 ----------
info "更新系统包 ..."
if command -v apt >/dev/null 2>&1; then
  apt update -qq && apt upgrade -y -qq
  apt install -y -qq curl wget git build-essential unzip nginx
elif command -v yum >/dev/null 2>&1; then
  yum update -y -q
  yum install -y -q curl wget git gcc gcc-c++ make unzip nginx
  systemctl enable nginx
fi
ok "基础依赖已装"

# ---------- 3. Node.js 20 ----------
if command -v node >/dev/null 2>&1 && [ "$(node -v | sed 's/v//' | cut -d. -f1)" = "$NODE_VERSION" ]; then
  ok "Node.js $(node -v) 已安装"
else
  info "安装 Node.js $NODE_VERSION ..."
  curl -fsSL "https://deb.nodesource.com/setup_${NODE_VERSION}.x" | bash -
  apt install -y -qq nodejs 2>/dev/null || yum install -y -q nodejs
  ok "Node.js $(node -v) 安装完成"
fi

npm config set registry https://registry.npmmirror.com  # 国内镜像

# ---------- 4. PM2 ----------
if command -v pm2 >/dev/null 2>&1; then
  ok "PM2 $(pm2 -v) 已安装"
else
  npm i -g pm2
  ok "PM2 安装完成"
fi

# ---------- 5. 应用目录 ----------
mkdir -p "$APP_DIR"
chown -R "$SUDO_USER:$SUDO_USER" "$APP_DIR"
ok "应用目录 $APP_DIR 已创建"

# ---------- 6. 上传提示 ----------
echo ""
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${YELLOW}  ★ 请在你本地开发机上执行以下命令把代码传到服务器 ★${NC}"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo -e "  ${BLUE}# 方式 A: git pull (推荐)${NC}"
echo -e "  cd $APP_DIR && git clone <你的仓库URL> ."
echo ""
echo -e "  ${BLUE}# 方式 B: scp/rsync${NC}"
echo -e "  rsync -avz --exclude 'node_modules' --exclude '.git' \\"
echo -e "    ./ <user>@<ip>:$APP_DIR/"
echo ""
echo -e "  ${BLUE}# 方式 C: zip 包${NC}"
echo -e "  # 本地: zip -r xinouan.zip . -x 'node_modules/*' '.git/*'"
echo -e "  scp xinouan.zip <user>@<ip>:/tmp/"
echo -e "  unzip /tmp/xinouan.zip -d $APP_DIR"
echo ""
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
info "代码上传完成后，在服务器上执行："
echo ""
echo -e "  cd $APP_DIR"
echo -e "  sudo bash deploy.sh        # 一键安装依赖+构建+启动"
echo ""
info "或者："
echo ""
echo -e "  # 安装依赖"
echo -e "  cd $APP_DIR/server       && npm ci --omit=dev"
echo -e "  cd $APP_DIR/big-screen   && npm ci && npm run build"
echo -e "  cd $APP_DIR/admin        && npm ci && npm run build"
echo -e ""
echo -e "  # 启动"
echo -e "  cd $APP_DIR/server"
echo -e "  pm2 start ecosystem.config.js"
echo -e "  pm2 save"
echo -e "  pm2 startup   # 按提示复制一条命令执行"

# ---------- 7. 配置 Nginx ----------
echo ""
info "配置 Nginx 反向代理 ..."

read -p "请输入服务器公网 IP (回车跳过Nginx): " SERVER_IP || true

if [ -n "$SERVER_IP" ]; then
  read -p "请输入域名 (没有直接回车): " DOMAIN || true

  cat > /etc/nginx/sites-available/xinouan <<NGINX
server {
    listen 80;
    listen [::]:80;
    ${DOMAIN:+server_name $DOMAIN;}
    ${DOMAIN:+server_name $SERVER_IP;}${DOMAIN:-server_name $SERVER_IP;}

    client_max_body_size 100M;
    client_body_timeout 300s;

    # 后端 API 代理
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_read_timeout 300s;
    }

    # 静态资源（图片/视频上传）
    location /uploads/ {
        proxy_pass http://127.0.0.1:3000;
        expires 7d;
        add_header Cache-Control "public, immutable";
    }

    # 大屏 SPA
    location / {
        proxy_pass http://127.0.0.1:3000;
        try_files \$uri \$uri/ /index.html;
    }

    # 后台 SPA
    location /admin/ {
        proxy_pass http://127.0.0.1:3000;
        try_files \$uri \$uri/ /admin/index.html;
    }
}
NGINX

  ln -sf /etc/nginx/sites-available/xinouan /etc/nginx/sites-enabled/
  rm -f /etc/nginx/sites-enabled/default 2>/dev/null

  nginx -t && systemctl reload nginx
  ok "Nginx 已配置 (80 → 127.0.0.1:3000)"
else
  warn "跳过 Nginx 配置 — 服务器直接用 http://IP:3000 访问"
fi

# ---------- 8. 防火墙 ----------
info "开放端口 3000 (应用) + 80 (Nginx) ..."
if command -v ufw >/dev/null 2>&1; then
  ufw allow 3000/tcp 2>/dev/null || true
  ufw allow 80/tcp   2>/dev/null || true
  ufw allow 443/tcp  2>/dev/null || true
  ufw --force enable 2>/dev/null || true
elif command -v firewall-cmd >/dev/null 2>&1; then
  firewall-cmd --permanent --add-port=3000/tcp 2>/dev/null || true
  firewall-cmd --permanent --add-port=80/tcp    2>/dev/null || true
  firewall-cmd --permanent --add-port=443/tcp   2>/dev/null || true
  firewall-cmd --reload 2>/dev/null || true
fi
ok "防火墙已开放"

echo ""
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo -e "${GREEN}  🎉 基础环境就绪！${NC}"
echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "  Node.js: $(node -v)"
echo "  PM2:     $(pm2 -v)"
echo "  Nginx:   $(nginx -v 2>&1 || echo 未装)"
echo "  应用目录: $APP_DIR"
echo ""
info "下一步: 上传代码到 $APP_DIR，然后执行:"
echo "  cd $APP_DIR && sudo bash deploy.sh"
echo ""
info "部署后访问:"
[ -n "$DOMAIN" ]  && echo "  大屏: http://$DOMAIN/"
[ -n "$DOMAIN" ]  && echo "  后台: http://$DOMAIN/admin/   admin / admin123"
[ -n "$SERVER_IP" ] && echo "  或直连: http://$SERVER_IP:3000/"
