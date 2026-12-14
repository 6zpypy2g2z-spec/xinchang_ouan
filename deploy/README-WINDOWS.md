# ============================================================================
# 藕岸村数字文化展厅 · Windows 服务器部署指南
# 适用: Windows Server 2016 / 2019 / 2022 （推荐 2022）
# 非服务器版 Windows 10/11 也能跑（用于内网演示）
# ============================================================================
#
# 一、环境准备（首次部署要装 4 个东西）
# ---------------------------------------------------------------------------
#
# 1. Node.js 20 LTS
#    下载: https://nodejs.org/zh-cn
#    装完 PowerShell 执行: node -v   # 应显示 v20.x.x
#
# 2. PM2（进程守护，崩溃自动重启 + 开机自启）
#    PowerShell: npm i -g pm2 pm2-windows-startup
#
# 3. （可选）Nginx for Windows —— 商用推荐，内网演示可跳过
#    下载: http://nginx.org/en/download.html   Stable 版
#    解压到 C:\nginx
#
# 4. Git（可选，用于 pull 更新）
#    下载: https://git-scm.com/download/win
#
#
# 二、一键安装（双击 install.ps1 或 PowerShell 执行）
# ---------------------------------------------------------------------------
#
#    以管理员身份运行 PowerShell，然后:
#
#    cd C:\path\to\xinouan\deploy
#    powershell -ExecutionPolicy Bypass -File .\install.ps1
#
#    脚本会自动装 Node 20 + PM2 + PM2 开机自启 + 开防火墙端口
#
#
# 三、商用环境变量（第一次部署必须配）
# ---------------------------------------------------------------------------
#
#    现在启动服务器前，必须配两个东西：
#
#    1. JWT_SECRET —— 商用必需，没配 server/index.js 直接 crash
#       deploy.ps1 会自动生成一个随机的写到系统环境变量，备份好
#
#    2. AMAP_KEY + AMAP_SECURITY_CODE —— 高德地图 JS API Key
#       去 https://console.amap.com/dev/key/app 申请
#       → 创建应用 → 添加 Key → 平台选「Web端(JS API)」
#       → 安全密钥 securityJsCode 也在应用详情页拿
#       → 控制台「域名白名单」加上你的服务器 IP / 域名
#
#    然后 PowerShell（管理员）执行：
#
#       [Environment]::SetEnvironmentVariable("AMAP_KEY", "7c847db7852715fcbdddeebe89772689", "Machine")
#       [Environment]::SetEnvironmentVariable("AMAP_SECURITY_CODE", "你的安全密钥", "Machine")
#
#    ⚠️  setenv Machine 级别的环境变量，要重开 PowerShell 才会生效！
#
#
# 四、代码上传
# ---------------------------------------------------------------------------
#
#    # 方式 A: Git（推荐，更新最方便）
#    git clone <你的仓库URL> C:\xinouan
#
#    # 方式 B: zip 包
#    # 本地打包（mac 上执行）
#    zip -r xinouan.zip . -x "node_modules/*" ".git/*" "**/node_modules/*" "server/uploads/*" "server/db/*.sqlite"
#    # 用远程桌面 / WinSCP / pscp 传到服务器 C:\xinouan，解压
#
#    # 方式 C: 直接在 Mac 上远程推送（有 SSH 的话）
#    pscp -r -P 22 * Administrator@你的IP:C:/xinouan/
#
#
# 五、一键发布
# ---------------------------------------------------------------------------
#
#    PowerShell（管理员）:
#
#    cd C:\xinouan
#    powershell -ExecutionPolicy Bypass -File .\deploy\deploy.ps1
#
#    做的事:
#      server    → npm ci --omit=dev
#      big-screen→ npm ci + npm run build
#      admin     → npm ci + npm run build
#      PM2       → reload / start ecosystem.config.js
#      健康检查 → curl http://127.0.0.1:3000/api/health
#
#
# 六、验证
# ---------------------------------------------------------------------------
#
#    浏览器打开:
#      大屏: http://服务器IP/
#      后台: http://服务器IP/admin/
#
#    首次登录:
#      账号 admin   密码 admin123
#      账号 editor  密码 edit123
#      ⚠️  商用强制首登改密！登录后会跳到「修改默认密码」页面
#
#    PM2 状态:
#      pm2 status
#      pm2 logs xinouan-digital-culture
#
#
# 七、Nginx for Windows（可选，商用推荐）
# ---------------------------------------------------------------------------
#
# 把 deploy\nginx-xinouan.conf 复制到 C:\nginx\conf\conf.d\xinouan.conf
# 改两行:
#    server_name localhost;
#    proxy_pass http://127.0.0.1:3000;
#
# 然后:
#    cd C:\nginx
#    start nginx        # 启动
#    nginx -s reload    # 重载
#    nginx -t           # 检查配置
#
# 开防火墙 80 端口后，外网直接访问。
#
#
# 八、运维常用
# ---------------------------------------------------------------------------
#
#    pm2 status                        # 看进程
#    pm2 logs                          # 实时日志
#    pm2 reload xinouan-digital-culture   # 零停机重发
#    pm2 restart xinouan-digital-culture   # 重启
#    pm2 monit                         # 监控面板
#    pm2 save                          # 保存状态
#    pm2-startup install               # 开机自启（已在 install.ps1 里）
#
#    # 查看 SQLite
#    sqlite3 C:\xinouan\server\db\database.sqlite
#
#    # 备份
#    copy C:\xinouan\server\db\database.sqlite C:\xinouan\backup-20261214.sqlite
#
#
# 九、数据目录（升级时必须保留）
# ---------------------------------------------------------------------------
#
#    C:\xinouan\server\db\database.sqlite   ← 所有文章、用户、上传记录
#    C:\xinouan\server\uploads\images\      ← 上传的图片
#    C:\xinouan\server\uploads\videos\      ← 上传的视频
#    C:\xinouan\server\logs\                ← PM2 + crash 日志
#
# ============================================================================
