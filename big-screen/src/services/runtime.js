/**
 * 前端统一请求封装 - 含离线兜底
 * =============================
 * 所有运行模块页面都走：
 *   import { runtimeApi } from '@/services/runtime'
 *   const { data, meta } = await runtimeApi.cameras.list()
 *
 * 后端可用 → 真实请求
 * 后端不可用（超时/断网） → 自动返回本地 mock + 标记 meta.fallback = true
 *
 * 这样：
 *   1. 一期全走后端 mock（后端 service 内部决定）
 *   2. 后续后端切 real，前端零改动
 *   3. 真的断网了也能跑，显示灰底"离线模式"提示
 */
import axios from 'axios'
import * as mockRun from '@/data/run.js'

const api = axios.create({
  baseURL: '/api',
  timeout: 8000,
})

// ========== 离线兜底缓存 ==========
const fallbackCache = new Map()
const OFFLINE_KEY = 'offline_mode'

function setOffline(flag) {
  try { localStorage.setItem(OFFLINE_KEY, flag ? '1' : '0') } catch {}
}
function isOffline() {
  try { return localStorage.getItem(OFFLINE_KEY) === '1' } catch { return false }
}

// ========== 拦截器：失败自动兜底 ==========
api.interceptors.response.use(
  (res) => {
    setOffline(false) // 通了 → 清离线标记
    return res
  },
  (err) => {
    // 标记离线，然后走兜底
    setOffline(true)
    return Promise.reject(err)
  }
)

// ========== 兜底数据源（一期来自本地 mock 文件）==========
const fallbackMock = {
  cameras: mockRun.cameras || [],
  drones: mockRun.droneMissions || [],
  issues: mockRun.droneIssues || [],
  parking: mockRun.parking || null,
  events: mockRun.events || [],
  home: mockRun.homeStats || null,
}

function wrapFallback(data) {
  return {
    data,
    meta: {
      source: 'mock',
      fallback: true,
      updatedAt: new Date().toISOString(),
    },
  }
}

// ========== 统一请求函数 ==========
async function safeGet(url, fallbackKey) {
  try {
    const res = await api.get(url)
    return {
      data: res.data,
      meta: {
        source: 'mock', // 一期后端内部是 mock，后续可改 /api/health 感知
        fallback: isOffline(),
        updatedAt: new Date().toISOString(),
      },
    }
  } catch (e) {
    console.warn(`[fallback] GET ${url} 失败，使用本地 mock:`, e.message)
    const cached = fallbackCache.get(fallbackKey) || fallbackMock[fallbackKey] || null
    return wrapFallback(cached)
  }
}

// ========== 运行模块统一导出 ==========
export const runtimeApi = {
  cameras: {
    list: () => safeGet('/cameras', 'cameras'),
    one: (id) => safeGet(`/cameras/${id}`, 'cameras'),
  },
  drones: {
    list: () => safeGet('/drones', 'drones'),
    one: (id) => safeGet(`/drones/${id}`, 'drones'),
  },
  droneIssues: {
    list: () => safeGet('/drone-issues', 'issues'),
  },
  parking: {
    status: () => safeGet('/parking', 'parking'),
  },
  events: {
    list: (params) => safeGet(params ? `/events?${new URLSearchParams(params)}` : '/events', 'events'),
    stats: () => safeGet('/events/stats', 'events'),
  },
}

export { api, isOffline, setOffline }
