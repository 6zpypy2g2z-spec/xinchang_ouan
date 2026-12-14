/**
 * 大屏高德地图 JS API 动态加载器
 * - 单例 Promise
 * - Key 从后端 /api/config/map 获取
 * - 失败时 reject，让调用方 fallback 到自绘 SVG
 */

let loadPromise = null

export function loadAMap() {
  if (loadPromise) return loadPromise

  loadPromise = (async () => {
    let cfg
    try {
      const res = await fetch('/api/config/map')
      cfg = await res.json()
    } catch (e) {
      throw new Error('地图配置接口不可用')
    }

    const key = cfg?.amap?.key
    const sec = cfg?.amap?.securityJsCode
    const ver = cfg?.amap?.version || '1.4.15'

    if (!key) throw new Error('AMap key 未配置')

    if (sec) window._AMapSecurityConfig = { securityJsCode: sec }

    if (window.AMap) return window.AMap

    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.type = 'text/javascript'
      script.async = true
      script.src = `https://webapi.amap.com/maps?v=${ver}&key=${key}`
      script.onerror = () => { loadPromise = null; reject(new Error('AMap 脚本加载失败')) }
      script.onload = () => {
        if (window.AMap) resolve(window.AMap)
        else { loadPromise = null; reject(new Error('AMap 初始化失败')) }
      }
      document.head.appendChild(script)
    })
  })()

  return loadPromise
}

export async function getMapConfig() {
  const res = await fetch('/api/config/map')
  return res.json()
}
