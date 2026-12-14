/**
 * 运行模块路由 - 全部改为调用 service 层
 * ============================================
 * 一期 service 内部用 mock（SQLite 种子数据）
 * 后续切换 useRealPlatform=true 即对接真实平台，路由零改动
 */
const express = require('express')
const router = express.Router()
const db = require('../db/database')

const CameraService = require('../services/CameraService')
const DroneService = require('../services/DroneService')
const ParkingService = require('../services/ParkingService')
const EventService = require('../services/EventService')

const cameraSvc = new CameraService(db)
const droneSvc = new DroneService(db)
const parkingSvc = new ParkingService(db)
const eventSvc = new EventService(db)

// ========== 摄像头 ==========
router.get('/cameras', async (req, res) => {
  const r = await cameraSvc.getList(req.query)
  res.json(r.data)
})
router.get('/cameras/:id', async (req, res) => {
  const r = await cameraSvc.getOne(req.params.id)
  res.json(r.data || { error: 'not found' })
})
router.post('/cameras', async (req, res) => {
  const r = await cameraSvc.create(req.body)
  res.json(r)
})
router.put('/cameras/:id', async (req, res) => {
  const r = await cameraSvc.update(req.params.id, req.body)
  res.json(r)
})
router.delete('/cameras/:id', async (req, res) => {
  const r = await cameraSvc.remove(req.params.id)
  res.json(r)
})

// ========== 无人机 ==========
router.get('/drones', async (req, res) => {
  const r = await droneSvc.getList()
  res.json(r.data)
})
router.get('/drones/:id', async (req, res) => {
  const r = await droneSvc.getOne(req.params.id)
  res.json(r.data || { error: 'not found' })
})
router.post('/drones', async (req, res) => {
  const id = req.body.id || require('uuid').v4()
  db.prepare(`INSERT INTO drones (id, name, scope, cycle, status, live_url) VALUES (?,?,?,?,?,?)`)
    .run(id, req.body.name, req.body.scope, req.body.cycle, req.body.status || 'standby', req.body.live_url || '')
  res.json({ id })
})
router.put('/drones/:id', async (req, res) => {
  const r = await droneSvc.updateMission(req.params.id, req.body)
  res.json(r)
})
router.delete('/drones/:id', (req, res) => {
  db.prepare('DELETE FROM drones WHERE id = ?').run(req.params.id)
  db.prepare('DELETE FROM drone_issues WHERE drone_id = ?').run(req.params.id)
  res.json({ ok: true })
})

// 隐患
router.get('/drone-issues', async (req, res) => {
  const r = await droneSvc.getIssues(req.query)
  res.json(r.data)
})
router.post('/drone-issues', async (req, res) => {
  const r = await droneSvc.createIssue(req.body)
  res.json(r)
})
router.put('/drone-issues/:id', async (req, res) => {
  const r = await droneSvc.updateIssue(req.params.id, req.body)
  res.json(r)
})
router.delete('/drone-issues/:id', async (req, res) => {
  const r = await droneSvc.removeIssue(req.params.id)
  res.json(r)
})

// ========== 停车场 ==========
router.get('/parking', async (req, res) => {
  const r = await parkingSvc.get()
  res.json(r.data)
})
router.put('/parking/:id', async (req, res) => {
  const r = await parkingSvc.update(req.params.id, req.body)
  res.json(r)
})

router.post('/parking-records', async (req, res) => {
  const r = await parkingSvc.addRecord(req.body)
  res.json(r)
})
router.delete('/parking-records/:id', async (req, res) => {
  const r = await parkingSvc.removeRecord(req.params.id)
  res.json(r)
})

// ========== 事件 ==========
router.get('/events', async (req, res) => {
  const r = await eventSvc.getList(req.query)
  res.json(r.data)
})
router.get('/events/stats', async (req, res) => {
  const r = await eventSvc.getStats()
  res.json(r.data)
})
router.post('/events', async (req, res) => {
  const r = await eventSvc.create(req.body)
  res.json(r)
})
router.put('/events/:id', async (req, res) => {
  const r = await eventSvc.update(req.params.id, req.body)
  res.json(r)
})
router.delete('/events/:id', async (req, res) => {
  const r = await eventSvc.remove(req.params.id)
  res.json(r)
})

// ========== Webhook 入口（预留给真实平台告警推送）==========
router.post('/events/webhook/camera', async (req, res) => {
  const r = await eventSvc.handleWebhook('camera', req.body)
  res.json({ ok: true, id: r.id })
})
router.post('/events/webhook/drone', async (req, res) => {
  const r = await eventSvc.handleWebhook('drone', req.body)
  res.json({ ok: true, id: r.id })
})
router.post('/events/webhook/parking', async (req, res) => {
  const r = await eventSvc.handleWebhook('parking', req.body)
  res.json({ ok: true, id: r.id })
})

module.exports = router
