const express = require('express')
const router = express.Router()
const db = require('../db/database')

// 整合的首页数据（大屏用）
router.get('/', (req, res) => {
  const config = {}
  db.prepare('SELECT * FROM home_config').all().forEach(c => {
    config[c.key] = c.value
  })

  res.json({
    config,
    stats: db.prepare('SELECT * FROM home_stats ORDER BY sort').all(),
    timeline: db.prepare('SELECT * FROM home_timeline ORDER BY sort').all(),
  })
})

// 配置
router.get('/home-config', (req, res) => {
  const rows = db.prepare('SELECT * FROM home_config').all()
  const obj = {}
  rows.forEach(r => { obj[r.key] = r.value })
  res.json(obj)
})

router.put('/home-config', (req, res) => {
  const update = db.prepare(`INSERT INTO home_config (key, value, updated_at) VALUES (?,?,CURRENT_TIMESTAMP) 
    ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=CURRENT_TIMESTAMP`)
  const entries = Object.entries(req.body)
  const tx = db.transaction(() => {
    entries.forEach(([k, v]) => update.run(k, v))
  })
  tx()
  res.json({ ok: true })
})

// 首页统计
router.get('/home-stats', (req, res) => {
  res.json(db.prepare('SELECT * FROM home_stats ORDER BY sort').all())
})

router.put('/home-stats', (req, res) => {
  const { id, label, value, unit, sort } = req.body
  db.prepare(`UPDATE home_stats SET label=?, value=?, unit=?, sort=? WHERE id=?`)
    .run(label, value, unit, sort, id)
  res.json({ ok: true })
})

// 时间轴
router.get('/home-timeline', (req, res) => {
  res.json(db.prepare('SELECT * FROM home_timeline ORDER BY sort').all())
})

router.post('/home-timeline', (req, res) => {
  const { v4: uuidv4 } = require('uuid')
  const id = req.body.id || uuidv4()
  db.prepare(`INSERT INTO home_timeline (id, era, event, description, sort) VALUES (?,?,?,?,?)`)
    .run(id, req.body.era, req.body.event, req.body.description, req.body.sort || 0)
  res.json({ id })
})

router.put('/home-timeline/:id', (req, res) => {
  const a = db.prepare('SELECT * FROM home_timeline WHERE id = ?').get(req.params.id)
  if (!a) return res.status(404).json({ error: 'not found' })
  db.prepare(`UPDATE home_timeline SET era=?, event=?, description=?, sort=? WHERE id=?`)
    .run(req.body.era ?? a.era, req.body.event ?? a.event,
      req.body.description ?? a.description, req.body.sort ?? a.sort,
      req.params.id)
  res.json({ ok: true })
})

router.delete('/home-timeline/:id', (req, res) => {
  db.prepare('DELETE FROM home_timeline WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

module.exports = router
