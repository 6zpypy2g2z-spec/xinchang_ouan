/**
 * 大屏内容 API 服务 - 统一封装所有内容相关请求
 * 和 runtime.js 类似，失败自动兜底到本地 mock
 * 统一把后端蛇形字段转成驼峰
 */
import axios from 'axios'
import * as mockArticles from '@/data/articles'
import * as mockCats from '@/data/categories'
import * as mockPersons from '@/data/persons'
import * as mockPoints from '@/data/points'
import * as mockRun from '@/data/run'

const api = axios.create({ baseURL: '/api', timeout: 8000 })

// 蛇形 → 驼峰
function camel(obj) {
  if (obj == null) return obj
  if (Array.isArray(obj)) return obj.map(camel)
  if (typeof obj !== 'object') return obj
  const out = {}
  for (const [k, v] of Object.entries(obj)) {
    const key = k.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase())
    out[key] = camel(v)
  }
  return out
}

function fallback(data, fb) {
  return data || fb
}

export const contentApi = {
  // 整合首页数据
  home: async () => {
    try {
      const res = await api.get('/home/')
      const data = camel(res.data)
      return {
        config: data.config || {},
        stats: data.stats || fallback(camel(mockRun.homeStats), []),
        timeline: (data.timeline || []).map(t => ({
          ...t,
          desc: t.desc || t.description || '',
        })).length ? (data.timeline.map(t => ({
          ...t,
          desc: t.desc || t.description || '',
        }))) : fallback(camel(mockRun.homeTimeline), []),
      }
    } catch {
      return {
        config: camel(mockRun.homeConfig || {}),
        stats: camel(mockRun.homeStats || []),
        timeline: (mockRun.homeTimeline || []).map(t => ({ ...t, desc: t.desc || t.description || '' })),
      }
    }
  },

  // 栏目列表
  categories: async () => {
    try {
      const res = await api.get('/categories')
      return camel(res.data)
    } catch {
      return mockCats.categories || []
    }
  },

  // 文章（按栏目）
  articles: async (categoryCode) => {
    try {
      const res = await api.get('/articles', { params: { categoryCode, status: 'online' } })
      return camel(res.data)
    } catch {
      return mockArticles.getArticlesByCategory?.(categoryCode) || []
    }
  },

  // 文章详情
  article: async (id) => {
    try {
      const res = await api.get(`/articles/${id}`)
      return camel(res.data)
    } catch {
      return mockArticles.getArticleById?.(id) || null
    }
  },

  // 人物
  persons: async () => {
    try {
      const res = await api.get('/persons', { params: { status: 'online' } })
      return camel(res.data)
    } catch {
      return mockPersons.persons || []
    }
  },

  // 点位
  points: async () => {
    try {
      const res = await api.get('/points')
      return camel(res.data)
    } catch {
      return mockPoints.points || []
    }
  },
}
