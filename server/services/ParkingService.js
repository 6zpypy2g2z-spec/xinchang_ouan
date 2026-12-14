/**
 * 停车道闸 Service
 * =====================
 * Parking = {
 *   id, name, total, available, used,
 *   entryBarrier, exitBarrier, // 'online'|'offline'
 *   records: ParkingRecord[],
 *   alerts: string[],
 * }
 * ParkingRecord = { time, gate: 'entry'|'exit', plate, type: 'visitor'|'resident' }
 */
const axios = require('axios')
const BaseService = require('./BaseService')

class ParkingService extends BaseService {
  constructor(db) { super('parking', db) }

  async get() {
    if (this.useReal()) return this.getFromReal()
    return this.getFromMock()
  }

  getFromMock() {
    const p = this.db.prepare('SELECT * FROM parking LIMIT 1').get()
    if (!p) return this.wrap(null, 'mock')
    p.records = this.db.prepare('SELECT * FROM parking_records WHERE parking_id = ? ORDER BY time DESC LIMIT 20')
      .all(p.id)
    // 兜底：实时计算 available
    p.available = p.total - p.used
    p.alerts = []
    return this.wrap(p, 'mock')
  }

  async getFromReal() {
    try {
      const { baseUrl, auth } = this.conf.platform
      const headers = auth.type === 'token'
        ? { Authorization: `Bearer ${auth.token}` }
        : { [auth.type.toUpperCase()]: auth.token }
      const res = await axios.get(`${baseUrl}/status`, { headers, timeout: 5000 })
      const d = res.data.data || res.data
      const f = this.conf.platform.fields
      const parking = {
        id: d.id || 'pk01',
        name: d.name || '藕岸主停车场',
        total: d[f.totalSpots] || d.total || 0,
        available: d[f.available] != null ? d[f.available] : 0,
        used: (d[f.totalSpots] || d.total || 0) - (d[f.available] != null ? d[f.available] : 0),
        entry_barrier: this.mapBarrier(d[f.barrierStatus]?.entry || d.entryBarrier),
        exit_barrier: this.mapBarrier(d[f.barrierStatus]?.exit || d.exitBarrier),
        records: (d[f.recentRecords] || d.records || []).map(r => ({
          time: r.time, gate: r.gate, plate: r.plate, type: r.type || 'visitor',
        })),
        alerts: d.alerts || [],
      }
      return this.wrap(parking, 'real', baseUrl)
    } catch (e) {
      console.warn(`[ParkingService] 真实平台不可用，回退 mock: ${e.message}`)
      return this.getFromMock()
    }
  }

  mapBarrier(raw) {
    if (!raw) return 'online'
    const s = String(raw).toLowerCase()
    if (['open', 'online', 'ok', 'running', 'normal'].some(x => s.includes(x))) return 'online'
    return 'offline'
  }

  async update(id, data) {
    const fs = [], vs = []
    for (const [k, v] of Object.entries(data)) {
      if (['name', 'total', 'available', 'used', 'entry_barrier', 'exit_barrier'].includes(k)) {
        fs.push(`${k} = ?`); vs.push(v)
      }
    }
    vs.push(id)
    if (fs.length) this.db.prepare(`UPDATE parking SET ${fs.join(', ')} WHERE id = ?`).run(...vs)
    return { ok: true }
  }

  async addRecord(data) {
    const id = data.id || require('uuid').v4()
    this.db.prepare(`INSERT INTO parking_records (id, parking_id, time, gate, plate, type)
      VALUES (?,?,?,?,?,?)`).run(id, data.parking_id || 'pk01', data.time, data.gate, data.plate, data.type || 'visitor')
    // 实时更新计数
    if (data.gate === 'entry') {
      this.db.prepare('UPDATE parking SET used = used + 1 WHERE id = ?').run(data.parking_id || 'pk01')
    } else {
      this.db.prepare('UPDATE parking SET used = MAX(0, used - 1) WHERE id = ?').run(data.parking_id || 'pk01')
    }
    return { id }
  }

  async removeRecord(id) {
    this.db.prepare('DELETE FROM parking_records WHERE id = ?').run(id)
    return { ok: true }
  }
}

module.exports = ParkingService
