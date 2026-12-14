/**
 * Service 基类 - 统一返回结构
 * 所有运行模块 service 都遵循：
 *   1. get()   获取列表/当前状态
 *   2. getItem(id) 获取单个
 *   3. update(...) 后台修改
 *   4. 内部区分 mock / real 两种路径
 *   5. 返回 { data, meta: { source, updatedAt, platform? } }
 *   6. 所有返回给前端的对象字段 → 驼峰命名（与前端 mock 数据结构一致）
 */
const config = require('../config/runtime')

function toCamel(obj) {
  if (obj == null) return obj
  if (Array.isArray(obj)) return obj.map(toCamel)
  if (typeof obj !== 'object') return obj
  const out = {}
  for (const [k, v] of Object.entries(obj)) {
    const camel = k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase())
    out[camel] = toCamel(v)
  }
  return out
}

class BaseService {
  constructor(name, db) {
    this.name = name
    this.db = db
    this.conf = config[name]
  }

  wrap(data, source = 'mock', platform = null) {
    const meta = {
      source,
      updatedAt: new Date().toISOString(),
    }
    if (platform) meta.platform = platform
    // 统一驼峰命名，前端代码不用关心字段风格
    return { data: toCamel(data), meta }
  }

  useReal() {
    return this.conf?.useRealPlatform === true
  }
}

module.exports = BaseService
