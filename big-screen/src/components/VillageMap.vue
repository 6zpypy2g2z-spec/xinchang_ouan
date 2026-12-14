<script setup>
import { computed, ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import { contentApi } from '@/services/content'
import * as mockPoints from '../data/points'
import { loadAMap, getMapConfig } from '@/utils/amap'

const props = defineProps({
  scale: { type: Number, default: 1 },
  containerId: { type: String, default: 'bigscreen-amap' }
})
const emit = defineEmits(['point-click'])

const allPoints = ref([])
const mapLoading = ref(true)
const mapError = ref('')        // 有值则启用 SVG fallback
const AMapRef = ref(null)
const mapCfg = ref(null)

// 状态
const villages = computed(() => allPoints.value.filter(p => p.type === 'village'))
const cultures = computed(() => allPoints.value.filter(p => p.type === 'culture'))
const devices = computed(() => allPoints.value.filter(p => ['camera', 'parking', 'drone'].includes(p.type)))

// AMap 实例
let AMap = null
let map = null
const markers = ref([])

// ===== 数据加载 =====
async function load() {
  try {
    allPoints.value = await contentApi.points()
  } catch {
    allPoints.value = mockPoints.points || []
  }
}

// ===== 地图初始化 =====
async function initAMap() {
  try {
    AMap = await loadAMap()
    mapCfg.value = await getMapConfig()
    const { center, zoom, style } = mapCfg.value.amap

    await nextTick()
    const container = document.getElementById(props.containerId)
    if (!container) return

    map = new AMap.Map(container, {
      zoom,
      center,
      mapStyle: style || 'amap://styles/normal',
      viewMode: '2D',
    })

    // 大屏：加 ToolBar（触摸友好的缩放/平移按钮）+ Scale
    AMap.plugin(['AMap.Scale', 'AMap.ToolBar'], () => {
      map.addControl(new AMap.Scale({ position: 'LB' }))
      map.addControl(new AMap.ToolBar({ position: 'RB' }))
    })

    renderMarkers()
    mapLoading.value = false
  } catch (e) {
    mapError.value = e.message || '地图不可用'
    mapLoading.value = false
  }
}

function renderMarkers() {
  if (!AMap || !map) return
  markers.value.forEach(m => map.remove(m))
  markers.value = []

  const renderList = [
    ...villages.value.map(p => ({ ...p, category: 'village' })),
    ...cultures.value.map(p => ({ ...p, category: 'culture' })),
    ...devices.value.map(p => ({ ...p, category: 'device' })),
  ]

  renderList.forEach(p => {
    if (p.lng == null || p.lat == null) return
    const content = buildMarkerHTML(p)
    // 先把 content 插在一个临时 div 里算出真实宽高，再传给 Marker
    const tmp = document.createElement('div')
    tmp.className = 'bigscreen-map-root'
    tmp.style.position = 'absolute'
    tmp.style.visibility = 'hidden'
    tmp.style.top = '-9999px'
    tmp.innerHTML = content
    document.body.appendChild(tmp)
    const w = tmp.scrollWidth
    const h = tmp.scrollHeight
    document.body.removeChild(tmp)

    const mk = new AMap.Marker({
      position: [p.lng, p.lat],
      anchor: 'bottom-center',
      offset: new AMap.Pixel(0, -h),
      content,
      size: new AMap.Size(w, h),     // ← 关键：显式告诉 AMap marker 尺寸
      cursor: 'pointer',
      zIndex: p.category === 'culture' ? 150 : p.category === 'village' ? 120 : 100,
    })
    mk.on('click', () => emit('point-click', p))
    map.add(mk)
    markers.value.push(mk)
  })
}

function buildMarkerHTML(p) {
  const cat = p.category
  const name = p.name || '未命名'
  // inline style 尺寸 = 绕过 AMap wrapper 的高度限制
  const pillStyle = 'display:flex;align-items:center;gap:10px;padding:6px 14px 6px 6px;background:rgba(255,255,255,0.96);border-radius:28px;border:2px solid #c9a84c;box-shadow:0 3px 10px rgba(0,0,0,0.25),0 0 0 2px rgba(255,255,255,0.6);cursor:pointer;min-height:56px;min-width:160px;font-family:"Songti SC","STSong",serif;'
  const icStyle = 'width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:17px;font-weight:700;flex-shrink:0;box-shadow:inset 0 2px 4px rgba(0,0,0,0.2),0 1px 2px rgba(0,0,0,0.15);'
  const textStyle = 'display:flex;flex-direction:column;gap:2px;line-height:1.2;'
  const nameStyle = 'font-size:16px;font-weight:700;color:#2c2825;white-space:nowrap;'
  const subStyle = 'font-size:11px;color:#8a8075;letter-spacing:1px;'

  if (cat === 'village') {
    const icBg = 'background:radial-gradient(circle at 35% 30%,#dbbf6a,#a88d2e);border:2px solid #2c2825;'
    return `<div class="mk-touch mk-village" style="${pillStyle}border-color:#c9a84c">
      <div class="mk-ic" style="${icStyle}${icBg}">${name[0]}</div>
      <div class="mk-text" style="${textStyle}">
        <div class="mk-name" style="${nameStyle}">${name}</div>
        <div class="mk-sub" style="${subStyle}">自然村</div>
      </div></div>`
  } else if (cat === 'culture') {
    const icBg = 'background:linear-gradient(135deg,#c04040,#8e2525);border:2px solid #c9a84c;'
    return `<div class="mk-touch mk-culture" style="${pillStyle}border-color:#a83232">
      <div class="mk-ic" style="${icStyle}${icBg}">文</div>
      <div class="mk-text" style="${textStyle}">
        <div class="mk-name" style="${nameStyle}color:#8e2525">${name}</div>
        <div class="mk-sub" style="${subStyle}">文物点</div>
      </div></div>`
  } else {
    const isCam = p.type === 'camera'
    const isPark = p.type === 'parking'
    const icon = isCam ? '视' : isPark ? '停' : '巡'
    const sub = isCam ? '摄像头' : isPark ? '停车场' : '无人机'
    const icBg = isCam ? 'background:linear-gradient(135deg,#6b90a4,#3f5f70)'
              : isPark ? 'background:linear-gradient(135deg,#c98446,#8f5622)'
              : 'background:linear-gradient(135deg,#8da080,#5a6b50)'
    const brdCol = isCam ? '#6b90a4' : isPark ? '#c98446' : '#8da080'
    const nmCol = isCam ? '#3f5f70' : isPark ? '#8f5622' : '#5a6b50'
    return `<div class="mk-touch mk-device" style="${pillStyle}border-color:${brdCol}">
      <div class="mk-ic" style="${icStyle}${icBg}">${icon}</div>
      <div class="mk-text" style="${textStyle}">
        <div class="mk-name" style="${nameStyle}color:${nmCol}">${name}</div>
        <div class="mk-sub" style="${subStyle}">${sub}</div>
      </div></div>`
  }
}

// ===== SVG fallback（原自绘地图）=====
const mapWidth = 900
const mapHeight = 560
const lngRange = [120.855, 120.90]
const latRange = [29.535, 29.562]

function toXY(lng, lat) {
  const x = ((lng - lngRange[0]) / (lngRange[1] - lngRange[0])) * mapWidth
  const y = ((latRange[1] - lat) / (latRange[1] - latRange[0])) * mapHeight
  return { x, y }
}
const villageXY = computed(() => villages.value.map(v => ({ ...v, ...toXY(v.lng, v.lat) })))
const cultureXY = computed(() => cultures.value.map(p => ({ ...p, ...toXY(p.lng, p.lat) })))
const deviceXY = computed(() => devices.value.map(p => ({ ...p, ...toXY(p.lng, p.lat) })))

// ===== 生命周期 =====
onMounted(async () => {
  await load()
  await initAMap()
})
onBeforeUnmount(() => {
  if (map) map.destroy()
})

watch(allPoints, () => renderMarkers(), { deep: false })
</script>

<template>
  <div class="map-container" @click.stop>
    <!-- AMap 渲染 -->
    <div v-if="!mapError" class="amap-stage">
      <div :id="containerId" class="amap-box bigscreen-map-root"></div>
      <div v-if="mapLoading" class="amap-loading">地图加载中...</div>
    </div>

    <!-- SVG 兜底（AMap 不可用时渲染原自绘地图） -->
    <div v-else
      class="map-scaler"
      :style="props.scale !== 1 ? { transform: `scale(${props.scale})`, transformOrigin: 'center center' } : {}"
    >
      <svg
        viewBox="0 0 900 560"
        preserveAspectRatio="xMidYMid meet"
        class="village-map"
      >
        <defs>
          <pattern id="paper-tex" patternUnits="userSpaceOnUse" width="4" height="4">
            <rect width="4" height="4" fill="#f5f1e8"/>
            <circle cx="1" cy="1" r="0.4" fill="#e8dfc8" opacity="0.5"/>
          </pattern>
          <linearGradient id="water-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#a8c8d8"/>
            <stop offset="100%" stop-color="#8aa8b8"/>
          </linearGradient>
          <linearGradient id="land-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e8e0c8"/>
            <stop offset="100%" stop-color="#d8cfbd"/>
          </linearGradient>
        </defs>

        <rect width="900" height="560" fill="url(#paper-tex)"/>

        <path
          d="M 80 60 L 200 50 L 350 80 L 500 70 L 650 90 L 780 80 L 830 150 L 850 280 L 820 400 L 750 480 L 600 510 L 450 520 L 300 500 L 180 470 L 100 400 L 70 280 L 60 160 Z"
          fill="url(#land-gradient)" stroke="#b5a888" stroke-width="2"
        />

        <path
          d="M 60 380 Q 200 360 380 390 Q 550 420 720 400 Q 820 390 850 420 L 850 560 L 60 560 Z"
          fill="url(#water-gradient)" opacity="0.7"
        />
        <path
          d="M 60 400 Q 200 380 380 410 Q 550 440 720 420 Q 820 410 850 440"
          fill="none" stroke="#6b9eb8" stroke-width="1.5" opacity="0.5"
        />

        <path d="M 380 200 Q 400 280 420 360" fill="none" stroke="#8aa8b8" stroke-width="3" stroke-dasharray="6,3" opacity="0.6"/>

        <ellipse cx="150" cy="420" rx="40" ry="25" fill="#c8d8b8" opacity="0.6"/>
        <ellipse cx="280" cy="430" rx="30" ry="20" fill="#c8d8b8" opacity="0.5"/>

        <path d="M 600 50 Q 650 40 720 55 Q 780 50 780 80 L 720 85 L 650 70 Z" fill="#a8b5a0" opacity="0.4"/>

        <!-- 自然村 -->
        <g
          v-for="v in villageXY" :key="v.id"
          class="village-marker" style="cursor:pointer"
          @click.stop="emit('point-click', v)"
        >
          <circle :cx="v.x" :cy="v.y" r="10" fill="var(--color-gold)" stroke="var(--color-ink)" stroke-width="2" opacity="0.9"/>
          <circle :cx="v.x" :cy="v.y" r="4" fill="var(--color-ink)"/>
          <text :x="v.x + 18" :y="v.y - 6" font-family="var(--font-title)" font-size="15" font-weight="700" fill="var(--color-ink)"
            stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke fill" class="village-label">{{ v.name }}</text>
          <text :x="v.x + 18" :y="v.y + 12" font-size="11" fill="#7a6e5c" stroke="#fff" stroke-width="2" stroke-linejoin="round" paint-order="stroke fill">自然村</text>
        </g>

        <!-- 文化点位 -->
        <g
          v-for="p in cultureXY" :key="p.id"
          :transform="`translate(${p.x}, ${p.y})`"
          class="point-marker culture-marker"
          @click.stop="emit('point-click', p)"
        >
          <rect x="-10" y="-10" width="20" height="20" fill="var(--color-vermilion)" stroke="var(--color-gold)" stroke-width="1.5"/>
          <text x="0" y="4" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">文</text>
          <text x="0" y="-20" text-anchor="middle" font-size="12" fill="var(--color-vermilion)" font-weight="700" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke fill" class="point-label">{{ p.name }}</text>
        </g>

        <!-- 设备点位 -->
        <g
          v-for="p in deviceXY" :key="p.id"
          :transform="`translate(${p.x}, ${p.y})`"
          class="point-marker device-marker"
          @click.stop="emit('point-click', p)"
        >
          <polygon points="0,-11 -10,8 10,8" :fill="p.type === 'camera' ? 'var(--color-water)' : p.type === 'parking' ? 'var(--color-ochre)' : 'var(--color-lotus)'" stroke="var(--color-ink)" stroke-width="1"/>
          <text x="0" y="2" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">{{ p.type === 'camera' ? '视' : p.type === 'parking' ? '停' : '巡' }}</text>
          <text x="0" y="26" text-anchor="middle" font-size="12" :fill="p.type === 'camera' ? 'var(--color-water)' : p.type === 'parking' ? 'var(--color-ochre)' : 'var(--color-lotus)'" font-weight="700" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke fill" class="point-label">{{ p.name }}</text>
        </g>

        <!-- 图例 -->
        <g transform="translate(720, 480)">
          <rect x="0" y="0" width="160" height="70" fill="var(--color-surface)" stroke="var(--color-border)" opacity="0.95"/>
          <text x="10" y="18" font-size="12" fill="var(--color-ink)" font-weight="600">图例</text>
          <circle cx="16" cy="34" r="6" fill="var(--color-gold)" stroke="var(--color-ink)" stroke-width="1"/>
          <text x="28" y="38" font-size="11" fill="var(--color-text-secondary)">自然村</text>
          <rect x="10" y="46" width="12" height="12" fill="var(--color-vermilion)" stroke="var(--color-gold)"/>
          <text x="28" y="56" font-size="11" fill="var(--color-text-secondary)">文化点位</text>
          <polygon points="16,46 10,58 22,58" fill="var(--color-water)"/>
          <text x="28" y="56" font-size="11" fill="var(--color-text-secondary)">设备点位</text>
        </g>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.map-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

/* ===== AMap 样式 ===== */
.amap-stage {
  width: 100%;
  height: 100%;
  position: relative;
  border-radius: 4px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0,0,0,0.08);
}
.amap-box {
  width: 100%;
  height: 100%;
}
.amap-loading {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #909399;
  font-size: 14px;
  background: #e8ecf1;
}

/* ===== SVG fallback ===== */
.map-scaler {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}
.village-map {
  width: 100%; height: 100%;
  max-width: 100%; max-height: 100%;
  display: block;
}
.point-marker { cursor: pointer; transition: transform 0.15s; }
.point-marker:hover { transform: scale(1.2); }
.point-label { opacity: 0.85; pointer-events: none; font-family: var(--font-body); }

/* ===== 以下 marker 样式必须全局（AMap 把 content 插在 .amap-container 里，scoped 到不了） ===== */
</style>

<style>
/* AMap marker 外层 wrapper 必须允许任意尺寸内容 */
.bigscreen-map-root ~ .amap-marker,
.amap-container .amap-marker {
  line-height: 0;
  overflow: visible !important;
}
.bigscreen-map-root ~ .amap-marker-content,
.amap-container .amap-marker-content {
  overflow: visible !important;
  background: transparent !important;
  border: none !important;
}

/* 通用 marker 容器：点按反馈 */
.bigscreen-map-root .amap-marker {
  transform-origin: bottom center;
  transition: transform 0.12s ease;
  -webkit-tap-highlight-color: transparent;
}
.bigscreen-map-root .amap-marker:active {
  transform: scale(0.92);
}

/* ========== 触摸友好 Marker（统一样式：图标 + 名字 + 分类小标） ========== */
.bigscreen-map-root .mk-touch {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px 6px 6px;
  background: rgba(255,255,255,0.96);
  border-radius: 28px;
  border: 2px solid #c9a84c;
  box-shadow: 0 3px 10px rgba(0,0,0,0.25), 0 0 0 2px rgba(255,255,255,0.6);
  cursor: pointer;
  font-family: var(--font-title), serif;
  min-height: 48px;
  min-width: 140px;
}

/* 圆形图标（40px） */
.bigscreen-map-root .mk-touch .mk-ic {
  width: 40px; height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 17px;
  font-weight: 700;
  font-family: var(--font-title), serif;
  flex-shrink: 0;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.2), 0 1px 2px rgba(0,0,0,0.15);
}

/* 文字区 */
.bigscreen-map-root .mk-touch .mk-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  line-height: 1.2;
  flex: 1;
  min-width: 0;
}
.bigscreen-map-root .mk-touch .mk-name {
  font-size: 16px;
  font-weight: 700;
  color: #2c2825;
  white-space: nowrap;
}
.bigscreen-map-root .mk-touch .mk-sub {
  font-size: 11px;
  color: #8a8075;
  letter-spacing: 1px;
}

/* ===== 自然村 ===== */
.bigscreen-map-root .mk-village { border-color: #c9a84c; }
.bigscreen-map-root .mk-village .mk-ic {
  background: radial-gradient(circle at 35% 30%, #dbbf6a, #a88d2e);
  border: 2px solid #2c2825;
}

/* ===== 文化点位 ===== */
.bigscreen-map-root .mk-culture { border-color: #a83232; }
.bigscreen-map-root .mk-culture .mk-ic {
  background: linear-gradient(135deg, #c04040, #8e2525);
  border: 2px solid #c9a84c;
}
.bigscreen-map-root .mk-culture .mk-name { color: #8e2525; }

/* ===== 设备点位 ===== */
.bigscreen-map-root .mk-device.mk-cam   .mk-ic  { background: linear-gradient(135deg, #6b90a4, #3f5f70); }
.bigscreen-map-root .mk-device.mk-cam            { border-color: #6b90a4; }
.bigscreen-map-root .mk-device.mk-cam   .mk-name { color: #3f5f70; }

.bigscreen-map-root .mk-device.mk-park  .mk-ic  { background: linear-gradient(135deg, #c98446, #8f5622); }
.bigscreen-map-root .mk-device.mk-park           { border-color: #c98446; }
.bigscreen-map-root .mk-device.mk-park  .mk-name { color: #8f5622; }

.bigscreen-map-root .mk-device.mk-drone .mk-ic  { background: linear-gradient(135deg, #8da080, #5a6b50); }
.bigscreen-map-root .mk-device.mk-drone          { border-color: #8da080; }
.bigscreen-map-root .mk-device.mk-drone .mk-name { color: #5a6b50; }
</style>
