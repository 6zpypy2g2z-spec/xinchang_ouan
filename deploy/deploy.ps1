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
function Write-Err($msg)  { Write-Host "    ❌ $msg" -ForegroundColor Red }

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
Write-Step "PM2 启动 / 重载"
Push-Location "$Root\server"
$existing = pm2 describe $AppName 2>$null
if ($LASTEXITCODE -eq 0) {
    pm2 reload $AppName
} else {
    pm2 start ecosystem.config.js --only $AppName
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
