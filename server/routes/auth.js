const express = require('express')
const router = express.Router()
const db = require('../db/database')
const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')
const { sign } = require('../middleware/auth')

// 登录
router.post('/login', (req, res) => {
  const { username, password } = req.body
  if (!username || !password) return res.status(400).json({ error: '缺少参数' })

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!user) return res.status(401).json({ error: '用户不存在' })

  if (!bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: '密码错误' })
  }

  const token = sign(user)
  res.json({
    token,
    forceChange: !!user.force_change,  // 首登强制改密
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
      displayName: user.display_name,
    }
  })
})

// 强制改密（首登或用户主动）
router.post('/change-password', (req, res) => {
  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ error: '未登录' })
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader
  const jwt = require('jsonwebtoken')
  let payload
  try { payload = jwt.verify(token, process.env.JWT_SECRET) }
  catch (e) { return res.status(401).json({ error: 'token 无效' }) }

  const { oldPassword, newPassword } = req.body
  if (!oldPassword || !newPassword) return res.status(400).json({ error: '旧密码和新密码都要填' })
  if (newPassword.length < 6) return res.status(400).json({ error: '新密码至少 6 位' })

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.id)
  if (!user) return res.status(404).json({ error: '用户不存在' })
  if (!bcrypt.compareSync(oldPassword, user.password)) {
    return res.status(401).json({ error: '旧密码不对' })
  }

  const hash = bcrypt.hashSync(newPassword, 10)
  db.prepare('UPDATE users SET password = ?, force_change = 0 WHERE id = ?').run(hash, user.id)
  res.json({ ok: true, message: '密码已更新' })
})

// 获取当前用户
router.get('/me', (req, res) => {
  // 需要鉴权，这里临时用 header 里的 token 解析
  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ error: '未登录' })
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader
  const jwt = require('jsonwebtoken')
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = db.prepare('SELECT id, username, role, display_name FROM users WHERE id = ?').get(payload.id)
    if (!user) return res.status(404).json({ error: '用户不存在' })
    res.json(user)
  } catch (e) {
    res.status(401).json({ error: 'token 无效' })
  }
})

// 用户管理
router.get('/users', (req, res) => {
  const users = db.prepare('SELECT id, username, role, display_name, created_at FROM users').all()
  res.json(users)
})

router.post('/users', (req, res) => {
  const { username, password, role, displayName } = req.body
  if (!username || !password) return res.status(400).json({ error: '用户名密码必填' })

  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(username)
  if (exists) return res.status(400).json({ error: '用户名已存在' })

  const hash = bcrypt.hashSync(password, 10)
  const id = uuidv4()
  db.prepare('INSERT INTO users (id, username, password, role, display_name) VALUES (?,?,?,?,?)')
    .run(id, username, hash, role || 'editor', displayName || username)
  res.json({ id, username, role, displayName: displayName || username })
})

router.put('/users/:id', (req, res) => {
  const { role, displayName, password } = req.body
  const fields = []
  const values = []
  if (role !== undefined) { fields.push('role = ?'); values.push(role) }
  if (displayName !== undefined) { fields.push('display_name = ?'); values.push(displayName) }
  if (password) { fields.push('password = ?'); values.push(bcrypt.hashSync(password, 10)) }
  if (fields.length === 0) return res.json({ ok: true })
  values.push(req.params.id)
  db.prepare(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`).run(...values)
  res.json({ ok: true })
})

router.delete('/users/:id', (req, res) => {
  // 不允许删除自己
  db.prepare('DELETE FROM users WHERE id = ? AND username != ?').run(req.params.id, 'admin')
  res.json({ ok: true })
})

module.exports = router
