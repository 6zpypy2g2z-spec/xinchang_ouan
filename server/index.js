const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const { seed } = require('./db/seed')

// ========== 商用级错误保护 ==========
const LOG_DIR = path.join(__dirname, 'logs')
if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true })

const crashLog = (err, type) => {
  const line = `[${new Date().toISOString()}] [${type}] ${err?.message || err}\n${err?.stack || ''}\n${'='.repeat(60)}\n`
  fs.appendFileSync(path.join(LOG_DIR, 'crash.log'), line)
  console.error(`💥 ${type}:`, err?.message || err)
}

// 捕获进程级未处理异常 —— 不让进程静默挂掉
process.on('uncaughtException', (err) => {
  crashLog(err, 'uncaughtException')
  // 不退出，express 可能还活着，给请求一个返回
  try { process.send?.({ type: 'crash', msg: err.message }) } catch {}
})

process.on('unhandledRejection', (reason, promise) => {
  crashLog(reason, 'unhandledRejection')
})

// 优雅关闭
let isShuttingDown = false
const shutdown = (signal) => {
  if (isShuttingDown) return
  isShuttingDown = true
  console.log(`\n📡 收到 ${signal}，优雅关闭中...`)
  const server = app.locals.server
  if (server) {
    server.close(() => {
      console.log('✅ HTTP 服务已关闭')
      process.exit(0)
    })
    // 超时强杀
    setTimeout(() => {
      console.log('⏰ 超时，强杀')
      process.exit(1)
    }, 5000)
  } else {
    process.exit(0)
  }
}
process.on('SIGTERM', () => shutdown('SIGTERM'))
process.on('SIGINT',  () => shutdown('SIGINT'))
process.on('SIGHUP',  () => shutdown('SIGHUP'))

// ========== Express 应用 ==========
const app = express()
const PORT = process.env.PORT || 3000
const ROOT = path.join(__dirname, '..')

// 中间件
app.use(cors())
app.use(express.json({ limit: '20mb' }))

// 请求日志（简单 access log）
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const ms = Date.now() - start
    if (ms > 500 || res.statusCode >= 400) {
      console.log(`[${res.statusCode}] ${req.method} ${req.url} (${ms}ms)`)
    }
  })
  next()
})

// 静态资源
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '1h',
  fallthrough: true,
}))

// API 路由
app.use('/api/auth',     require('./routes/auth'))
app.use('/api',          require('./routes/content'))
app.use('/api',          require('./routes/ops'))
app.use('/api/home',     require('./routes/home'))
app.use('/api/uploads',  require('./routes/uploads'))

app.get('/api/health', (req, res) => {
  const config = require('./config/runtime')
  const mem = process.memoryUsage()
  res.json({
    ok: true,
    time: new Date().toISOString(),
    uptime: process.uptime(),
    version: '1.0.0',
    pid: process.pid,
    memory: {
      rss: Math.round(mem.rss / 1024 / 1024) + 'MB',
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024) + 'MB',
    },
    runtime: {
      camera:  config.camera.useRealPlatform  ? 'real' : 'mock',
      drone:   config.drone.useRealPlatform    ? 'real' : 'mock',
      parking: config.parking.useRealPlatform  ? 'real' : 'mock',
      events:  config.events.useRealPlatform   ? 'real' : 'mock',
    },
  })
})

// 前端静态
const bigScreenDist = path.join(ROOT, 'big-screen', 'dist')
const adminDist     = path.join(ROOT, 'admin', 'dist')

if (fs.existsSync(adminDist)) {
  app.use('/admin', express.static(adminDist))
  app.use('/admin', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next()
    res.sendFile(path.join(adminDist, 'index.html'))
  })
}

if (fs.existsSync(bigScreenDist)) {
  app.use(express.static(bigScreenDist))
  app.use((req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) return next()
    res.sendFile(path.join(bigScreenDist, 'index.html'))
  })
}

// 错误处理
app.use((err, req, res, next) => {
  crashLog(err, `HTTP ${res.statusCode || 500}`)
  res.status(500).json({ error: err.message || '服务器错误' })
})

// 种子
try {
  seed()
} catch (e) {
  crashLog(e, 'seed init')
  console.error('⚠️ 种子初始化失败（不影响服务启动）:', e.message)
}

// ========== 启动 ==========
const server = app.listen(PORT, () => {
  app.locals.server = server
  console.log(`\n🚀 藕岸村 - 单端口部署（Port ${PORT}）`)
  console.log(`   大屏:   http://localhost:${PORT}/`)
  console.log(`   后台:   http://localhost:${PORT}/admin/`)
  console.log(`   API:    http://localhost:${PORT}/api`)
  console.log(`   PID:    ${process.pid}  |  Uptime: 0s`)
  console.log(`   启动时间: ${new Date().toLocaleString()}\n`)
})

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`💥 端口 ${PORT} 被占用，请先 kill: lsof -ti:${PORT} | xargs kill`)
    process.exit(1)
  }
  crashLog(err, 'server.error')
  process.exit(1)
})
