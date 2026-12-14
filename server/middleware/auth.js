const jwt = require('jsonwebtoken')

const JWT_SECRET = process.env.JWT_SECRET
if (!JWT_SECRET) {
  console.error('❌ 启动失败：必须设置环境变量 JWT_SECRET（随机字符串，用 `openssl rand -base64 48` 生成）')
  process.exit(1)
}

function sign(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  )
}

function auth(req, res, next) {
  // 大屏 API 可以不用鉴权，但管理 API 需要
  const publicPaths = [
    '/api/auth/login',
    '/api/home',
    '/api/articles',
    '/api/categories',
    '/api/persons',
    '/api/points',
    '/api/cameras',
    '/api/drones',
    '/api/drone-issues',
    '/api/parking',
    '/api/parking-records',
    '/api/events',
    '/api/home-config',
    '/api/home-stats',
    '/api/home-timeline',
    '/api/uploads/', // 静态资源
  ]

  if (publicPaths.some(p => req.path.startsWith(p))) {
    return next()
  }

  const authHeader = req.headers.authorization || req.headers['x-auth-token']
  if (!authHeader) {
    // 如果是管理后台写操作，强制鉴权
    return res.status(401).json({ error: '未登录' })
  }

  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch (e) {
    return res.status(401).json({ error: 'token 无效' })
  }
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: '未登录' })
  if (req.user.role !== 'admin') return res.status(403).json({ error: '需管理员权限' })
  next()
}

module.exports = { sign, auth, requireAdmin }
