# ============================================================================
# 藕岸村数字文化展厅 · 阿里云部署文档
# ============================================================================
#
# 一、服务器要求
#   · 阿里云 ECS，建议 2核2G 起步（2核4G 流畅）
#   · 系统: Ubuntu 22.04 LTS / Debian 12 / CentOS 7+
#   · 地域: 国内选杭州/上海/深圳，海外选香港新加坡
#   · 安全组必须开放: 22(SSH) / 80(HTTP) / 443(HTTPS可选)
#
# ============================================================================
# 二、一键部署（推荐）
# ============================================================================
#
# ① 登录服务器
ssh root@your-server-ip
#
# ② 把本地项目打包上传（在你本地 mac 上执行）
cd /Users/zhanghong/Documents/编程/xinouan
zip -r xinouan.zip . \
  -x 'node_modules/*' '.git/*' 'big-screen/node_modules/*' 'admin/node_modules/*' \
     'server/uploads/*' 'server/logs/*' 'server/*.db'
#
scp xinouan.zip root@your-server-ip:/tmp/
scp deploy/*.sh root@your-server-ip:/tmp/
#
# ③ 服务器上执行
ssh root@your-server-ip
mkdir -p /opt/xinouan
unzip /tmp/xinouan.zip -d /opt/xinouan
#
# ④ 安装基础环境（Node.js 20 + PM2 + Nginx + 防火墙）
sudo bash /tmp/install.sh
#
# ⑤ 发布（依赖安装 + 构建 + PM2 启动 + 健康检查）
cd /opt/xinouan && sudo bash deploy.sh
#
# ⑥ 验证
curl http://127.0.0.1:3000/api/health
# 浏览器打开 http://your-server-ip/
#         后台 http://your-server-ip/admin/   admin / admin123
#
# ============================================================================
# 三、如果有域名 + HTTPS（强烈推荐商用）
# ============================================================================
#
# 1. 域名 DNS 解析 A 记录 → 服务器 IP
# 2. 服务器上装 certbot:
#    apt install -y certbot python3-certbot-nginx
#    certbot --nginx -d your-domain.com
#    # 按提示操作，自动写 HTTPS 配置 + HTTP→HTTPS 跳转
#
# ============================================================================
# 四、运维常用命令
# ============================================================================
#
# # 查看状态
# pm2 status                         # PM2 进程
# pm2 logs xinouan                   # 实时日志
# pm2 monit                          # 监控面板
#
# # 重启 / 重载
# pm2 reload xinouan                 # 零停机重载
# pm2 restart xinouan                # 重启
#
# # 更新代码
# cd /opt/xinouan && git pull        # 如果用 git
# sudo bash deploy.sh                # 一键重发
#
# # 备份数据库
# cp /opt/xinouan/server/db/database.sqlite \
#    /opt/xinouan/server/db/backup-$(date +%F).sqlite
#
# # 查看运行时长、内存
# curl http://127.0.0.1:3000/api/health | python3 -m json.tool
#
# # 开机自启
# pm2 save && pm2 startup            # 已在 install.sh 里处理
#
# ============================================================================
# 五、数据目录说明
# ============================================================================
#
# /opt/xinouan/server/db/database.sqlite   数据库
# /opt/xinouan/server/uploads/images/      上传的图片
# /opt/xinouan/server/uploads/videos/      上传的视频
# /opt/xinouan/server/logs/                PM2 + crash 日志
#
# 升级时以上三个目录务必保留！
#
# ============================================================================
# 六、常见问题
# ============================================================================
#
# Q: PM2 启动后 pm2 save + pm2 startup 怎么用？
# A: deploy.sh 已经帮你跑了 pm2 save，启动提示里会输出一条命令（形如：
#    sudo env PATH=$PATH:/usr/bin /usr/lib/node_modules/pm2/bin/pm2 startup
#    systemd -u root --hp /root），复制执行一次就行。
#
# Q: 上传大视频 / 图片 413 Request Entity Too Large?
# A: nginx 配置里已经设 client_max_body_size 100M，Express body 设 20mb +
#    multer 50MB 上限。如需更大改 deploy/nginx-xinouan.conf 和
#    server/index.js 的 limit 参数。
#
# Q: SQLite 并发写入安全吗？
# A: 商用单机访问量（<100并发）完全够用。如果日活超 1 万，迁移到 MySQL/Postgres。
#    本项目已准备好 SQL 兼容层，换库改动极小。
#
# Q: 如何升级到 HTTPS？
# A: 见第三节 certbot 命令。3 条命令搞定，免费 Let's Encrypt 证书。
