/**
 * 无人机巡检 Service
 * =====================
 * 统一返回：
 *   Mission = {
 *     id, name, scope, cycle, status, liveUrl,
 *     issues: Issue[],
 *     battery?, flightPhase?, // real 时增加
 *     telemetry?,             // real 时增加
 *   }
 *   Issue = {
 *     id, location, category, photo, reportedAt, handleStatus, note
 *   }
 *   status: 'flying' | 'standby' | 'returned'
 *   handleStatus: 'pending' | 'doing' | 'done'
 */
const axios = require('axios')
const BaseService = require('./BaseService')

class DroneService extends BaseService {
  constructor(db) { super('drone', db) }

  async getList() {
    if (this.useReal()) return this.getFromReal()

    // mock：DB
    const drones = this.db.prepare('SELECT * FROM drones ORDER BY id').all()
    drones.forEach(d => {
      d.issues = this.db.prepare('SELECT * FROM drone_issues WHERE drone_id = ? ORDER BY reported_at DESC').all(d.id)
    })
    return this.wrap(drones, 'mock')
  }

  async getOne(id) {
    const d = this.db.prepare('SELECT * FROM drones WHERE id = ?').get(id)
    if (d) d.issues = this.db.prepare('SELECT * FROM drone_issues WHERE drone_id = ?').all(id)
    return this.wrap(d, this.useReal() ? 'real' : 'mock')
  }

  async getIssues(filter = {}) {
    let sql = 'SELECT * FROM drone_issues WHERE 1=1'
    const q = []
    if (filter.droneId) { sql += ' AND drone_id = ?'; q.push(filter.droneId) }
    if (filter.handleStatus) { sql += ' AND handle_status = ?'; q.push(filter.handleStatus) }
    sql += ' ORDER BY reported_at DESC'
    return this.wrap(this.db.prepare(sql).all(...q), 'mock')
  }

  async getFromReal() {
    try {
      const { baseUrl, auth } = this.conf.platform
      const headers = auth.type === 'apikey'
        ? { [auth.key]: auth.token }
        : { Authorization: `Bearer ${auth.token}` }
      const res = await axios.get(`${baseUrl}/missions`, { headers, timeout: 5000 })
      const items = res.data.data || res.data || []
      return this.wrap(items.map(this.transform.bind(this)), 'real', baseUrl)
    } catch (e) {
      console.warn(`[DroneService] 真实平台不可用，回退 mock: ${e.message}`)
      return this.getList()
    }
  }

  transform(raw) {
    const f = this.conf.platform.fields
    return {
      id: raw[f.missionId] || raw.id,
      name: raw.name,
      scope: raw.scope || '',
      cycle: raw.cycle || '',
      status: raw.status || 'standby',
      live_url: raw[f.liveUrl] || '',
      issues: (raw.issues || []).map(i => ({
        id: i.id, location: i.location, category: i.category,
        photo: i.photo, reported_at: i.reportedAt,
        handle_status: i.handleStatus || 'pending', note: i.note || '',
      })),
      // real 专属字段
      battery: raw[f.battery] != null ? raw[f.battery] : null,
      telemetry: raw[f.telemetry] || null,
    }
  }

  async updateMission(id, data) {
    const fs = [], vs = []
    for (const [k, v] of Object.entries(data)) {
      if (['name', 'scope', 'cycle', 'status', 'live_url'].includes(k)) {
        fs.push(`${k} = ?`); vs.push(v)
      }
    }
    vs.push(id)
    if (fs.length) this.db.prepare(`UPDATE drones SET ${fs.join(', ')} WHERE id = ?`).run(...vs)
    return { ok: true }
  }

  async updateIssue(id, data) {
    const fs = [], vs = []
    for (const [k, v] of Object.entries(data)) {
      if (['location', 'category', 'photo', 'reported_at', 'handle_status', 'note'].includes(k)) {
        fs.push(`${k} = ?`); vs.push(v)
      }
    }
    vs.push(id)
    if (fs.length) this.db.prepare(`UPDATE drone_issues SET ${fs.join(', ')} WHERE id = ?`).run(...vs)
    return { ok: true }
  }

  async createIssue(data) {
    const id = data.id || require('uuid').v4()
    this.db.prepare(`INSERT INTO drone_issues
      (id, drone_id, location, category, photo, reported_at, handle_status, note)
      VALUES (?,?,?,?,?,?,?,?)`)
      .run(id, data.drone_id, data.location, data.category || '',
        data.photo || '', data.reported_at || '',
        data.handle_status || 'pending', data.note || '')
    return { id }
  }

  async removeIssue(id) {
    this.db.prepare('DELETE FROM drone_issues WHERE id = ?').run(id)
    return { ok: true }
  }
}

module.exports = DroneService
