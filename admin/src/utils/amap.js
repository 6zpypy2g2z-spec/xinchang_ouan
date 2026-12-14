/**
 * 高德地图 JS API 动态加载器
 * - 单例 Promise，避免重复加载
 * - Key / securityJsCode 从后端 /api/config/map 获取
 */

let loadPromise = null

export function loadAMap() {
  if (loadPromise) return loadPromise

  loadPromise = (async () => {
    // 1. 拿配置
    let cfg = null
    try {
      const res = await fetch('/api/config/map')
      cfg = await res.json()
    } catch (e) {
      throw new Error('无法加载地图配置，请确认后端运行正常')
    }

    const key = cfg?.amap?.key
    const sec = cfg?.amap?.securityJsCode
    const ver = cfg?.amap?.version || '1.4.15'

    if (!key) {
      throw new Error('未配置高德地图 Key，请在服务器环境变量设置 AMAP_KEY 和 AMAP_SECURITY_CODE')
    }

    // 2. 设置安全密钥（2.0 版 2021 年后强制要求；1.4 版可选）
    if (sec) {
      window._AMapSecurityConfig = { securityJsCode: sec }
    }

    // 3. 动态加载 AMap JS
    if (window.AMap) return window.AMap

    return new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.type = 'text/javascript'
      script.async = true
      const pluginStr = ver.startsWith('2')
        ? 'AMap.MarkerCluster,AMap.Geocoder,AMap.AutoComplete,AMap.PlaceSearch'
        : 'AMap.MarkerCluster,AMap.Geocoder,AMap.AutoComplete,AMap.PlaceSearch,AMap.Scale,AMap.ToolBar'
      script.src = `https://webapi.amap.com/maps?v=${ver}&key=${key}&plugin=${pluginStr}`

      script.onerror = () => {
        loadPromise = null
        reject(new Error('高德地图脚本加载失败，请检查网络'))
      }
      script.onload = () => {
        if (window.AMap) resolve(window.AMap)
        else {
          loadPromise = null
          reject(new Error('高德地图初始化失败'))
        }
      }
      document.head.appendChild(script)
    })
  })()

  return loadPromise
}

/** 获取后端地图配置（不含 key 校验） */
export async function getMapConfig() {
  const res = await fetch('/api/config/map')
  return res.json()
}
