const express = require('express')
const router = express.Router()
const db = require('../db/database')
const { v4: uuidv4 } = require('uuid')

// ========== 栏目 ==========
router.get('/categories', (req, res) => {
  const list = db.prepare('SELECT * FROM categories WHERE visible = 1 ORDER BY sort').all()
  res.json(list)
})
router.get('/categories/all', (req, res) => {
  const list = db.prepare('SELECT * FROM categories ORDER BY sort').all()
  res.json(list)
})
router.post('/categories', (req, res) => {
  const { id, code, name, type, sort, visible } = req.body
  const newId = id || uuidv4()
  db.prepare(`INSERT INTO categories (id, code, name, type, sort, visible) VALUES (?,?,?,?,?,?)`)
    .run(newId, code, name, type || 'culture', sort || 0, visible ?? 1)
  res.json({ id: newId })
})
router.put('/categories/:id', (req, res) => {
  const { code, name, type, sort, visible } = req.body
  db.prepare(`UPDATE categories SET code=?, name=?, type=?, sort=?, visible=? WHERE id=?`)
    .run(code, name, type, sort, visible, req.params.id)
  res.json({ ok: true })
})
router.delete('/categories/:id', (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ========== 文章 ==========
router.get('/articles', (req, res) => {
  const { categoryCode, status, limit, offset } = req.query
  let sql = 'SELECT * FROM articles WHERE 1=1'
  const params = []
  if (categoryCode) { sql += ' AND category_code = ?'; params.push(categoryCode) }
  if (status) { sql += ' AND status = ?'; params.push(status) }
  sql += ' ORDER BY sort ASC'
  if (limit) { sql += ' LIMIT ?'; params.push(parseInt(limit)) }
  if (offset) { sql += ' OFFSET ?'; params.push(parseInt(offset)) }

  const list = db.prepare(sql).all(...params)
  res.json(list.map(a => ({
    ...a,
    location: a.location ? JSON.parse(a.location) : null,
  })))
})

router.get('/articles/:id', (req, res) => {
  const a = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id)
  if (!a) return res.status(404).json({ error: 'not found' })
  a.location = a.location ? JSON.parse(a.location) : null
  res.json(a)
})

router.post('/articles', (req, res) => {
  const id = req.body.id || uuidv4()
  const loc = req.body.location ? JSON.stringify(req.body.location) : null
  db.prepare(`INSERT INTO articles
    (id, category_code, title, subtitle, summary, body, couplet, source, location, build_year, structure, photo_old, photo_new, video_url, sort, status)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    .run(
      id,
      req.body.category_code,
      req.body.title,
      req.body.subtitle || '',
      req.body.summary || '',
      req.body.body || '',
      req.body.couplet || '',
      req.body.source || '',
      loc,
      req.body.build_year || '',
      req.body.structure || '',
      req.body.photo_old || '',
      req.body.photo_new || '',
      req.body.video_url || '',
      req.body.sort || 0,
      req.body.status || 'online'
    )
  res.json({ id })
})

router.put('/articles/:id', (req, res) => {
  const a = db.prepare('SELECT * FROM articles WHERE id = ?').get(req.params.id)
  if (!a) return res.status(404).json({ error: 'not found' })
  const loc = req.body.location !== undefined ? JSON.stringify(req.body.location) : a.location
  db.prepare(`UPDATE articles SET
    category_code=?, title=?, subtitle=?, summary=?, body=?, couplet=?, source=?,
    location=?, build_year=?, structure=?, photo_old=?, photo_new=?, video_url=?, sort=?, status=?, updated_at=CURRENT_TIMESTAMP
    WHERE id=?`)
    .run(
      req.body.category_code ?? a.category_code,
      req.body.title ?? a.title,
      req.body.subtitle ?? a.subtitle,
      req.body.summary ?? a.summary,
      req.body.body ?? a.body,
      req.body.couplet ?? a.couplet,
      req.body.source ?? a.source,
      loc,
      req.body.build_year ?? a.build_year,
      req.body.structure ?? a.structure,
      req.body.photo_old ?? a.photo_old,
      req.body.photo_new ?? a.photo_new,
      req.body.video_url ?? a.video_url,
      req.body.sort ?? a.sort,
      req.body.status ?? a.status,
      req.params.id
    )
  res.json({ ok: true })
})

router.delete('/articles/:id', (req, res) => {
  db.prepare('DELETE FROM articles WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ========== 人物 ==========
router.get('/persons', (req, res) => {
  const { category, status } = req.query
  let sql = 'SELECT * FROM persons WHERE 1=1'
  const params = []
  if (category) { sql += ' AND category = ?'; params.push(category) }
  if (status) { sql += ' AND status = ?'; params.push(status) }
  sql += ' ORDER BY sort ASC'
  res.json(db.prepare(sql).all(...params))
})

router.post('/persons', (req, res) => {
  const id = req.body.id || uuidv4()
  db.prepare(`INSERT INTO persons
    (id, category, name, title, bio, deeds, works, avatar, sort, status)
    VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .run(id, req.body.category, req.body.name, req.body.title || '',
      req.body.bio || '', req.body.deeds || '', req.body.works || '',
      req.body.avatar || '', req.body.sort || 0, req.body.status || 'online')
  res.json({ id })
})

router.put('/persons/:id', (req, res) => {
  const a = db.prepare('SELECT * FROM persons WHERE id = ?').get(req.params.id)
  if (!a) return res.status(404).json({ error: 'not found' })
  db.prepare(`UPDATE persons SET
    category=?, name=?, title=?, bio=?, deeds=?, works=?, avatar=?, sort=?, status=?
    WHERE id=?`)
    .run(req.body.category ?? a.category, req.body.name ?? a.name,
      req.body.title ?? a.title, req.body.bio ?? a.bio, req.body.deeds ?? a.deeds,
      req.body.works ?? a.works, req.body.avatar ?? a.avatar,
      req.body.sort ?? a.sort, req.body.status ?? a.status, req.params.id)
  res.json({ ok: true })
})

router.delete('/persons/:id', (req, res) => {
  db.prepare('DELETE FROM persons WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

// ========== 点位 ==========
router.get('/points', (req, res) => {
  const { type, village } = req.query
  let sql = 'SELECT * FROM points WHERE 1=1'
  const params = []
  if (type) { sql += ' AND type = ?'; params.push(type) }
  if (village) { sql += ' AND village = ?'; params.push(village) }
  sql += ' ORDER BY sort ASC'
  res.json(db.prepare(sql).all(...params))
})

router.post('/points', (req, res) => {
  const id = req.body.id || uuidv4()
  db.prepare(`INSERT INTO points
    (id, name, type, village, lng, lat, icon, ref_article_id, sort, visible)
    VALUES (?,?,?,?,?,?,?,?,?,?)`)
    .run(id, req.body.name, req.body.type, req.body.village || '',
      req.body.lng, req.body.lat, req.body.icon || '',
      req.body.ref_article_id || '', req.body.sort || 0, req.body.visible ?? 1)
  res.json({ id })
})

router.put('/points/:id', (req, res) => {
  const a = db.prepare('SELECT * FROM points WHERE id = ?').get(req.params.id)
  if (!a) return res.status(404).json({ error: 'not found' })
  db.prepare(`UPDATE points SET
    name=?, type=?, village=?, lng=?, lat=?, icon=?, ref_article_id=?, sort=?, visible=?
    WHERE id=?`)
    .run(req.body.name ?? a.name, req.body.type ?? a.type,
      req.body.village ?? a.village, req.body.lng ?? a.lng, req.body.lat ?? a.lat,
      req.body.icon ?? a.icon, req.body.ref_article_id ?? a.ref_article_id,
      req.body.sort ?? a.sort, req.body.visible ?? a.visible, req.params.id)
  res.json({ ok: true })
})

router.delete('/points/:id', (req, res) => {
  db.prepare('DELETE FROM points WHERE id = ?').run(req.params.id)
  res.json({ ok: true })
})

module.exports = router
