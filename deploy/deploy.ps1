# ============================================================================
# 藕岸村 · Windows 一键发布
# 运行: PowerShell (管理员) → cd C:\xinouan → .\deploy\deploy.ps1
# ============================================================================

$ErrorActionPreference = 'Stop'
$AppName = "xinouan-digital-culture"
$Port    = 3000
$Root    = Split-Path $PSScriptRoot -Parent

function Write-Step($msg) { Write-Host "`n>>> $msg" -ForegroundColor Cyan }
function Write-Ok($msg)   { Write-Host "    ✅ $msg" -ForegroundColor Green }
function Write-Warn($msg) { Write-Host "    ⚠️  $msg" -ForegroundColor Yellow }
function Write-Err($msg)  { Write-Host "    ❌ $msg" -ForegroundColor Red }

# ---------- 0. 商用环境变量 ----------
Write-Step "商用环境变量检查"

$missing = @()
$envs = @('JWT_SECRET', 'AMAP_KEY', 'AMAP_SECURITY_CODE')
$names = @{
    JWT_SECRET         = 'JWT_SECRET（必需：session 签名密钥）'
    AMAP_KEY           = 'AMAP_KEY（必需：高德地图 JS API Key）'
    AMAP_SECURITY_CODE = 'AMAP_SECURITY_CODE（高德安全密钥，申请 Key 时一并拿到）'
}

foreach ($k in $envs) {
    $val = [Environment]::GetEnvironmentVariable($k, 'Process')
    if (-not $val) {
        $val = [Environment]::GetEnvironmentVariable($k, 'User')
    }
    if (-not $val) {
        $val = [Environment]::GetEnvironmentVariable($k, 'Machine')
    }
    if (-not $val -or $val -eq '') {
        $missing += $k
    } else {
        [Environment]::SetEnvironmentVariable($k, $val, 'Process')  # 注入当前进程供后面用
        Write-Ok "$($names[$k]) = $($val.Substring(0, [Math]::Min(6, $val.Length)))****(已配置)"
    }
}

# JWT_SECRET 自动生成（商用必须）
if ($missing -contains 'JWT_SECRET') {
    Write-Warn "未检测到 JWT_SECRET → 自动生成一个随机密钥（首次部署）"
    # PowerShell 生成 48 字节 base64
    $bytes = New-Object byte[] 48
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    $rng.GetBytes($bytes)
    $jwtSecret = [Convert]::ToBase64String($bytes)

    # 写到系统级环境变量（所有用户可读到）
    [Environment]::SetEnvironmentVariable('JWT_SECRET', $jwtSecret, 'Machine')
    [Environment]::SetEnvironmentVariable('JWT_SECRET', $jwtSecret, 'Process')
    Write-Ok "JWT_SECRET 已生成并写入「系统环境变量」"
    Write-Host "    ⚠️  请立刻把这个备份到安全位置，卸载/重装系统就没了：" -ForegroundColor Yellow
    Write-Host "       $jwtSecret" -ForegroundColor Yellow
    $missing = $missing | Where-Object { $_ -ne 'JWT_SECRET' }
}

# 高德 Key 警告
if ($missing -contains 'AMAP_KEY') {
    Write-Err "未配置 AMAP_KEY → 地图底图加载会失败"
    Write-Host "    在 PowerShell 执行以下命令（管理员）："
    Write-Host '    [Environment]::SetEnvironmentVariable("AMAP_KEY", "你的Key", "Machine")'
    Write-Host '    [Environment]::SetEnvironmentVariable("AMAP_SECURITY_CODE", "你的安全密钥", "Machine")'
    Write-Host '    然后重开 PowerShell 再跑 deploy.ps1'
}

if ($missing.Count -gt 0) {
    Write-Warn "仍有 $($missing.Count) 个环境变量缺失，但继续部署（地图/Geocoder 会有问题）"
}

# ---------- 1. 后端 ----------
Write-Step "后端依赖安装"
Push-Location "$Root\server"
npm ci --omit=dev --no-audit --no-fund 2>$null
if ($LASTEXITCODE -ne 0) {
    npm install --omit=dev --no-audit --no-fund
}
# 确保运行时目录存在
foreach ($d in @('logs','uploads\images','uploads\videos','uploads\audio')) {
    New-Item -ItemType Directory -Force -Path $d | Out-Null
}
Write-Ok "后端依赖 OK"
Pop-Location

# ---------- 2. 大屏 ----------
Write-Step "大屏构建"
Push-Location "$Root\big-screen"
npm ci --no-audit --no-fund 2>$null
if ($LASTEXITCODE -ne 0) { npm install --no-audit --no-fund }
npm run build
Write-Ok "大屏构建 OK"
Pop-Location

# ---------- 3. 后台 ----------
Write-Step "后台构建"
Push-Location "$Root\admin"
npm ci --no-audit --no-fund 2>$null
if ($LASTEXITCODE -ne 0) { npm install --no-audit --no-fund }
npm run build
Write-Ok "后台构建 OK"
Pop-Location

# ---------- 4. PM2 ----------
Write-Step "PM2 启动 / 重载（env_production）"
Push-Location "$Root\server"
$existing = pm2 describe $AppName 2>$null
if ($LASTEXITCODE -eq 0) {
    # 重载时也要带上最新环境变量
    pm2 reload $AppName --update-env
} else {
    pm2 start ecosystem.config.js --only $AppName --env production
}
pm2 save
Pop-Location

Start-Sleep -Seconds 3

# ---------- 5. 验证 ----------
Write-Step "健康检查"
Write-Host ""
try {
    $health = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/api/health" -TimeoutSec 5
    Write-Ok "API /health OK"
    Write-Host "    PID=$($health.pid)  Uptime=$([math]::Round($health.uptime,1))s  RSS=$($health.memory.rss)"
} catch {
    Write-Err "健康检查失败 — 看日志: pm2 logs"
}

try {
    $code = (Invoke-WebRequest -Uri "http://127.0.0.1:$Port/" -UseBasicParsing -TimeoutSec 5).StatusCode
    Write-Ok "大屏首页 HTTP $code"
} catch { Write-Warn "大屏首页失败: $_" }

try {
    $code = (Invoke-WebRequest -Uri "http://127.0.0.1:$Port/admin/" -UseBasicParsing -TimeoutSec 5).StatusCode
    Write-Ok "后台    HTTP $code"
} catch { Write-Warn "后台失败: $_" }

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
Write-Host "  🎉 发布完成！" -ForegroundColor Green
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Green
pm2 status
Write-Host ""
Write-Host "浏览器打开:"
Write-Host "  大屏: http://localhost:$Port/"
Write-Host "  后台: http://localhost:$Port/admin/   admin / admin123"
