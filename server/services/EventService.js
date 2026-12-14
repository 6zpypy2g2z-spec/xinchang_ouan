/**
 * 事件告警 Service
 * =====================
 * Event = {
 *   id, module: 'camera'|'drone'|'parking',
 *   category, pointName, level: 'normal'|'warning'|'info',
 *   status: 'pending'|'doing'|'done',
 *   occurredAt, note,
 * }
 *
 * 事件来源：
 *   一期：直接写 DB（摄像头/无人机/道闸异常时人工或系统写入）
 *   后续：可接入各真实平台的告警推送 / webhook
 */
const axios = require('axios')
const BaseService = require('./BaseService')

class EventService extends BaseService {
  constructor(db) { super('events', db) }

  async getList(filter = {}) {
    let sql = 'SELECT * FROM events WHERE 1=1'
    const q = []
    if (filter.module) { sql += ' AND module = ?'; q.push(filter.module) }
    if (filter.status) { sql += ' AND status = ?'; q.push(filter.status) }
    if (filter.level) { sql += ' AND level = ?'; q.push(filter.level) }
    sql += ' ORDER BY occurred_at DESC'
    return this.wrap(this.db.prepare(sql).all(...q), 'mock')
  }

  async getStats() {
    const all = this.db.prepare('SELECT module, status FROM events').all()
    const stats = {
      total: all.length,
      pending: all.filter(e => e.status === 'pending').length,
      doing: all.filter(e => e.status === 'doing').length,
      done: all.filter(e => e.status === 'done').length,
      byModule: {
        camera: all.filter(e => e.module === 'camera').length,
        drone: all.filter(e => e.module === 'drone').length,
        parking: all.filter(e => e.module === 'parking').length,
      }
    }
    return this.wrap(stats, 'mock')
  }

  async create(data) {
    const id = data.id || require('uuid').v4()
    this.db.prepare(`INSERT INTO events
      (id, module, category, point_name, level, status, occurred_at, note)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(id, data.module, data.category, data.point_name,
        data.level || 'normal', data.status || 'pending',
        data.occurred_at, data.note || '')
    return { id }
  }

  async update(id, data) {
    const fs = [], vs = []
    for (const [k, v] of Object.entries(data)) {
      if (['module', 'category', 'point_name', 'level', 'status', 'occurred_at', 'note'].includes(k)) {
        fs.push(`${k} = ?`); vs.push(v)
      }
    }
    vs.push(id)
    if (fs.length) this.db.prepare(`UPDATE events SET ${fs.join(', ')} WHERE id = ?`).run(...vs)
    return { ok: true }
  }

  async remove(id) {
    this.db.prepare('DELETE FROM events WHERE id = ?').run(id)
    return { ok: true }
  }

  /**
   * 后续对接：从真实摄像头平台拉取告警推送
   * 预留 webhook 入口：
   *   POST /api/events/webhook/camera   (摄像头告警推送)
   *   POST /api/events/webhook/drone    (无人机隐患推送)
   *   POST /api/events/webhook/parking  (道闸异常推送)
   */
  async handleWebhook(module, payload) {
    const mapping = {
      camera: {
        module: 'camera',
        category: payload.type || '安防告警',
        point_name: payload.deviceName || payload.deviceId || '未知点位',
        level: payload.level === 'high' ? 'warning' : 'normal',
      },
      drone: {
        module: 'drone',
        category: '巡检隐患',
        point_name: payload.location || '巡检区域',
        level: payload.severity === 'high' ? 'warning' : 'normal',
      },
      parking: {
        module: 'parking',
        category: payload.type || '停车异常',
        point_name: payload.location || '停车场',
        level: 'normal',
      },
    }
    const base = mapping[module] || { module, category: '未知', point_name: '', level: 'info' }
    return this.create({
      ...base,
      occurred_at: payload.time || new Date().toISOString(),
      note: payload.detail || payload.message || '',
    })
  }
}

module.exports = EventService
