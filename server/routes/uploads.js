const express = require('express')
const multer = require('multer')
const path = require('path')
const fs = require('fs')
const { v4: uuidv4 } = require('uuid')
const db = require('../db/database')

const router = express.Router()

const uploadDir = path.join(__dirname, '..', 'uploads')
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const type = file.mimetype.startsWith('image') ? 'images'
               : file.mimetype.startsWith('audio') ? 'audio'
               : 'video'
    const dir = path.join(uploadDir, type)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    cb(null, dir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    cb(null, `${Date.now()}_${uuidv4().slice(0, 8)}${ext}`)
  }
})

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
})

// 上传
router.post('/', upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '无文件' })

  const type = req.file.mimetype.startsWith('image') ? 'image'
             : req.file.mimetype.startsWith('audio') ? 'audio'
             : 'video'

  const id = uuidv4()
  const url = `/uploads/${type}s/${req.file.filename}`
  db.prepare(`INSERT INTO assets (id, type, name, url, file_name, size) VALUES (?,?,?,?,?,?)`)
    .run(id, type, req.file.originalname, url, req.file.filename, req.file.size)

  res.json({
    id,
    type,
    name: req.file.originalname,
    url,
    size: req.file.size,
  })
})

// 列表
router.get('/', (req, res) => {
  const { type } = req.query
  let sql = 'SELECT * FROM assets WHERE 1=1'
  const params = []
  if (type) { sql += ' AND type = ?'; params.push(type) }
  sql += ' ORDER BY uploaded_at DESC'
  res.json(db.prepare(sql).all(...params))
})

// 删除
router.delete('/:id', (req, res) => {
  const a = db.prepare('SELECT * FROM assets WHERE id = ?').get(req.params.id)
  if (a) {
    const filePath = path.join(uploadDir, '..', a.url)
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
    db.prepare('DELETE FROM assets WHERE id = ?').run(req.params.id)
  }
  res.json({ ok: true })
})

module.exports = router
