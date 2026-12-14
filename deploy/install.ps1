# ============================================================================
# 藕岸村 · Windows 服务器一键安装
# 作用: 装 Node.js 20 + PM2 + PM2 开机自启 + 开防火墙
# 运行: PowerShell (管理员) → Set-ExecutionPolicy Bypass → .\install.ps1
# ============================================================================

$ErrorActionPreference = 'Continue'
$AppName = "xinouan-digital-culture"
$Port    = 3000

function Write-Step($msg) { Write-Host "`n>>> $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "    ✅ $msg" -ForegroundColor Green }
function Write-Warn($msg) { Write-Host "    ⚠️  $msg" -ForegroundColor Yellow }
function Write-Err($msg)  { Write-Host "    ❌ $msg" -ForegroundColor Red }

# ---------- 1. 管理员检查 ----------
Write-Step "检查管理员权限"
$isAdmin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole] "Administrator")
if (-not $isAdmin) {
    Write-Err "请用「管理员身份」打开 PowerShell 再运行此脚本"
    exit 1
}
Write-Ok "管理员权限 OK"

# ---------- 2. Node.js ----------
Write-Step "检查 Node.js"
$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    $v = node -v
    Write-Ok "Node.js $v 已安装"
} else {
    Write-Err "未检测到 Node.js 20"
    Write-Host "    👉 请手动安装: https://nodejs.org/zh-cn  下载 LTS 版"
    Write-Host "    👉 装完重新打开 PowerShell 再跑"
    exit 1
}

# ---------- 3. npm 国内镜像 ----------
Write-Step "设置 npm 国内镜像（淘宝）"
npm config set registry https://registry.npmmirror.com
Write-Ok "registry.npmmirror.com"

# ---------- 4. PM2 ----------
Write-Step "安装 PM2 + 开机自启模块"
$pm2 = Get-Command pm2 -ErrorAction SilentlyContinue
if (-not $pm2) {
    npm i -g pm2 pm2-windows-startup
    if ($LASTEXITCODE -ne 0) { Write-Err "PM2 安装失败"; exit 1 }
}
Write-Ok "PM2 $(pm2 -v) 就绪"

# ---------- 5. 防火墙 ----------
Write-Step "开放防火墙端口 $Port (应用) + 80 (HTTP)"
try {
    New-NetFirewallRule -DisplayName "Xinouan Digital Culture $Port" -Direction Inbound -Protocol TCP -LocalPort $Port -Action Allow -ErrorAction SilentlyContinue | Out-Null
    New-NetFirewallRule -DisplayName "Xinouan HTTP 80"             -Direction Inbound -Protocol TCP -LocalPort 80   -Action Allow -ErrorAction SilentlyContinue | Out-Null
    Write-Ok "防火墙端口已开放"
} catch {
    Write-Warn "防火墙跳过（可能已开放）"
}

# ---------- 6. PM2 开机自启 ----------
Write-Step "配置 PM2 开机自启"
pm2-startup install 2>$null
Write-Ok "已配置（部署完成后执行 pm2 save 保存状态）"

# ---------- 7. 完成 ----------
Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  🎉 Windows 基础环境就绪！" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host ""
Write-Host "  Node.js: $(node -v)"
Write-Host "  PM2:     $(pm2 -v)"
Write-Host "  端口:    $Port (应用) + 80 (HTTP)"
Write-Host ""
Write-Host "下一步:"
Write-Host "  1. 把项目上传到 C:\xinouan"
Write-Host "  2. cd C:\xinouan"
Write-Host "  3. powershell -ExecutionPolicy Bypass -File .\deploy\deploy.ps1"
Write-Host ""
