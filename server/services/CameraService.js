/**
 * 摄像头接入 Service
 * =====================
 * 统一返回结构：
 *   { data: Camera[], meta: { source, updatedAt, platform? } }
 *   Camera = {
 *     id, name, group, village, status: 'online'|'offline'|'error',
 *     streamUrl, snapshotUrl, pointId, lastOnlineAt,
 *     // 对接真实平台时可能新增字段：
 *     bitrate?, resolution?, codec?, ptzSupported?,
 *   }
 *
 * 一期 mock：全部数据来自 SQLite cameras 表
 * 后续 real：改为调用真实视频监控平台 HTTP API
 */
const axios = require('axios')
const BaseService = require('./BaseService')

class CameraService extends BaseService {
  constructor(db) {
    super('camera', db)
  }

  // ===== 获取摄像头列表 =====
  async getList(params = {}) {
    if (this.useReal()) return this.getFromReal()
    return this.getFromMock(params)
  }

  // ===== 单个摄像头 =====
  async getOne(id) {
    if (this.useReal()) return this.getOneReal(id)
    const row = this.db.prepare('SELECT * FROM cameras WHERE id = ?').get(id)
    return this.wrap(row, 'mock')
  }

  // ========== mock 路径 ==========
  getFromMock(params) {
    let sql = 'SELECT * FROM cameras WHERE 1=1'
    const q = []
    if (params.groupName) { sql += ' AND group_name = ?'; q.push(params.groupName) }
    if (params.village) { sql += ' AND village = ?'; q.push(params.village) }
    if (params.status) { sql += ' AND status = ?'; q.push(params.status) }
    sql += ' ORDER BY group_name, name'
    const rows = this.db.prepare(sql).all(...q)
    return this.wrap(rows, 'mock')
  }

  // ========== real 路径（预留，对接时实现）==========
  async getFromReal() {
    try {
      const { baseUrl, auth, fields } = this.conf.platform
      const headers = auth.type === 'bearer'
        ? { Authorization: `Bearer ${auth.token}` }
        : { [auth.type.toUpperCase()]: auth.token }

      const res = await axios.get(`${baseUrl}/devices`, { headers, timeout: 5000 })
      const items = res.data.data || res.data || []

      // 字段映射：真实平台字段 → 统一结构
      const transformed = items.map(d => ({
        id: d[fields.id],
        name: d[fields.name],
        status: this.mapStatus(d[fields.onlineStatus]),
        streamUrl: d[fields.streamUrl] || '',
        snapshotUrl: d[fields.snapshotUrl] || '',
        // 以下字段真实平台可能不提供，保持 mock 值或为空
        group_name: d.group || '',
        village: d.village || '',
        point_id: d.pointId || '',
        last_online_at: d.lastSeen || '',
      }))

      // 同步一份到 DB 供后台查看
      this.syncToDb(transformed)

      return this.wrap(transformed, 'real', baseUrl)
    } catch (e) {
      console.warn(`[CameraService] 真实平台不可用，回退 mock: ${e.message}`)
      return this.getFromMock()
    }
  }

  async getOneReal(id) {
    const list = await this.getFromReal()
    const one = list.data.find(c => c.id === id)
    return this.wrap(one, one ? 'real' : 'mock')
  }

  // 映射状态到统一格式
  mapStatus(raw) {
    // 对接真实平台时按实际情况调整
    const s = String(raw).toLowerCase()
    if (['online', 'online', 'true', '1', 'ok', 'running'].includes(s)) return 'online'
    if (['offline', 'false', '0', 'stopped'].includes(s)) return 'offline'
    if (['error', 'fault', 'alarm'].includes(s)) return 'error'
    return 'offline'
  }

  // 同步真实数据到 DB（后台仍然需要可编辑的快照）
  syncToDb(list) {
    const upsert = this.db.prepare(`
      INSERT INTO cameras (id, name, group_name, village, status, stream_url, snapshot_url, last_online_at)
      VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET
        name=excluded.name, group_name=excluded.group_name, village=excluded.village,
        status=excluded.status, stream_url=excluded.stream_url,
        snapshot_url=excluded.snapshot_url, last_online_at=excluded.last_online_at
    `)
    const tx = this.db.transaction(items => items.forEach(c => upsert.run(
      c.id, c.name, c.group_name, c.village, c.status,
      c.stream_url || c.streamUrl || '', c.snapshot_url || c.snapshotUrl || '',
      c.last_online_at || new Date().toISOString()
    )))
    tx(list)
  }

  // ========== 后台写入 ==========
  // 一期：直接写 DB
  // 后续：如果 useReal=true，写 DB 后可能还要同步推送到真实平台（视平台是否支持）
  async update(id, data) {
    const fields = []
    const values = []
    for (const [k, v] of Object.entries(data)) {
      if (['name', 'group_name', 'village', 'status', 'stream_url', 'snapshot_url', 'point_id', 'last_online_at'].includes(k)) {
        fields.push(`${k} = ?`)
        values.push(v)
      }
    }
    values.push(id)
    this.db.prepare(`UPDATE cameras SET ${fields.join(', ')} WHERE id = ?`).run(...values)
    // TODO: real 模式下 → 调用真实平台 PATCH 接口推送变更
    return { ok: true }
  }

  async create(data) {
    const id = data.id || require('uuid').v4()
    this.db.prepare(`INSERT INTO cameras
      (id, name, group_name, village, status, stream_url, snapshot_url, point_id, last_online_at)
      VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(id, data.name, data.group_name, data.village,
        data.status || 'online', data.stream_url || '', data.snapshot_url || '',
        data.point_id || '', data.last_online_at || '')
    return { id }
  }

  async remove(id) {
    this.db.prepare('DELETE FROM cameras WHERE id = ?').run(id)
    return { ok: true }
  }
}

module.exports = CameraService
