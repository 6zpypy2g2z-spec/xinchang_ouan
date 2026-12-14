import api from './index'

// 通用 helper：尝试从 API 取数据，失败则返回 fallback
async function fetchWithFallback(url, fallback) {
  try {
    const res = await api.get(url)
    return res
  } catch (e) {
    return fallback
  }
}

// 首页数据
export async function fetchHome() {
  return fetchWithFallback('/home', null)
}
export async function fetchHomeStats() {
  return fetchWithFallback('/home-stats', null)
}
export async function fetchHomeTimeline() {
  return fetchWithFallback('/home-timeline', null)
}
export async function fetchPoints() {
  return fetchWithFallback('/points', null)
}

// 文化数据
export async function fetchCategories() {
  return fetchWithFallback('/categories', null)
}
export async function fetchArticles(params) {
  const qs = params ? '?' + new URLSearchParams(params).toString() : ''
  return fetchWithFallback('/articles' + qs, null)
}
export async function fetchArticle(id) {
  return fetchWithFallback(`/articles/${id}`, null)
}
export async function fetchPersons() {
  return fetchWithFallback('/persons', null)
}

// 运行数据
export async function fetchCameras() {
  return fetchWithFallback('/cameras', null)
}
export async function fetchDrones() {
  return fetchWithFallback('/drones', null)
}
export async function fetchParking() {
  return fetchWithFallback('/parking', null)
}
export async function fetchEvents() {
  return fetchWithFallback('/events', null)
}

export { fetchWithFallback }
