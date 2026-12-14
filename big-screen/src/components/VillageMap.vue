<script setup>
import { computed, ref, onMounted } from 'vue'
import { contentApi } from '@/services/content'
import * as mockPoints from '../data/points'

const props = defineProps({
  scale: { type: Number, default: 1 }
})
const emit = defineEmits(['point-click'])

// 地图视图尺寸
const mapWidth = 900
const mapHeight = 560

const allPoints = ref([])

async function load() {
  // 先从后端
  allPoints.value = await contentApi.points()
  // 兜底本地
  if (!allPoints.value?.length) {
    allPoints.value = mockPoints.points || []
  }
}
onMounted(load)

// 按 type 分组
const villages = computed(() => allPoints.value.filter(p => p.type === 'village'))
const cultures = computed(() => allPoints.value.filter(p => p.type === 'culture'))
const devices = computed(() => allPoints.value.filter(p => ['camera', 'parking', 'drone'].includes(p.type)))

// 把经纬度映射到 SVG 坐标（简单线性映射，实际是示意性底图）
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

// 悬停高亮
const hoverPoint = ref(null)

function onPointClick(p) {
  emit('point-click', p)
}
</script>

<template>
  <div class="map-container">
    <div
      class="map-scaler"
      :style="props.scale !== 1 ? { transform: `scale(${props.scale})`, transformOrigin: 'center center' } : {}"
    >
    <svg
      :width="mapWidth"
      :height="mapHeight"
      viewBox="0 0 900 560"
      class="village-map"
    >
      <!-- 背景纹理：宣纸效果 -->
      <defs>
        <pattern id="paper-tex" patternUnits="userSpaceOnUse" width="4" height="4">
          <rect width="4" height="4" fill="#f5f1e8"/>
          <circle cx="1" cy="1" r="0.4" fill="#e8dfc8" opacity="0.5"/>
        </pattern>
        <!-- 水域渐变 -->
        <linearGradient id="water-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#a8c8d8"/>
          <stop offset="100%" stop-color="#8aa8b8"/>
        </linearGradient>
        <!-- 陆地渐变 -->
        <linearGradient id="land-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e8e0c8"/>
          <stop offset="100%" stop-color="#d8cfbd"/>
        </linearGradient>
      </defs>

      <!-- 整体背景 -->
      <rect width="900" height="560" fill="url(#paper-tex)"/>

      <!-- 村域边界（不规则多边形示意） -->
      <path
        d="M 80 60 L 200 50 L 350 80 L 500 70 L 650 90 L 780 80 L 830 150 L 850 280 L 820 400 L 750 480 L 600 510 L 450 520 L 300 500 L 180 470 L 100 400 L 70 280 L 60 160 Z"
        fill="url(#land-gradient)"
        stroke="#b5a888"
        stroke-width="2"
      />

      <!-- 黄泽江（曲线穿过村域南部） -->
      <path
        d="M 60 380 Q 200 360 380 390 Q 550 420 720 400 Q 820 390 850 420 L 850 560 L 60 560 Z"
        fill="url(#water-gradient)"
        opacity="0.7"
      />
      <path
        d="M 60 400 Q 200 380 380 410 Q 550 440 720 420 Q 820 410 850 440"
        fill="none"
        stroke="#6b9eb8"
        stroke-width="1.5"
        opacity="0.5"
      />

      <!-- 古渠 -->
      <path
        d="M 380 200 Q 400 280 420 360"
        fill="none"
        stroke="#8aa8b8"
        stroke-width="3"
        stroke-dasharray="6,3"
        opacity="0.6"
      />

      <!-- 荷塘示意 -->
      <ellipse cx="150" cy="420" rx="40" ry="25" fill="#c8d8b8" opacity="0.6"/>
      <ellipse cx="280" cy="430" rx="30" ry="20" fill="#c8d8b8" opacity="0.5"/>

      <!-- 山林区域 -->
      <path
        d="M 600 50 Q 650 40 720 55 Q 780 50 780 80 L 720 85 L 650 70 Z"
        fill="#a8b5a0"
        opacity="0.4"
      />

      <!-- 自然村标注（大圆点） -->
      <g
        v-for="v in villageXY"
        :key="v.id"
        class="village-marker"
        style="cursor:pointer"
        @click.stop="onPointClick(v)"
      >
        <circle :cx="v.x" :cy="v.y" r="10" fill="var(--color-gold)" stroke="var(--color-ink)" stroke-width="2" opacity="0.9"/>
        <circle :cx="v.x" :cy="v.y" r="4" fill="var(--color-ink)"/>
        <text
          :x="v.x + 14" :y="v.y - 8"
          font-family="var(--font-title)" font-size="16" font-weight="600"
          fill="var(--color-ink)"
          class="village-label"
        >{{ v.name }}</text>
        <text
          :x="v.x + 14" :y="v.y + 12"
          font-size="11"
          fill="var(--color-text-secondary)"
        >自然村</text>
      </g>

      <!-- 文化点位（方形图标） -->
      <g
        v-for="p in cultureXY"
        :key="p.id"
        :transform="`translate(${p.x}, ${p.y})`"
        class="point-marker culture-marker"
        @click.stop="onPointClick(p)"
        @mouseenter="hoverPoint = p.id"
        @mouseleave="hoverPoint = null"
      >
        <rect x="-10" y="-10" width="20" height="20" fill="var(--color-vermilion)" stroke="var(--color-gold)" stroke-width="1.5" :class="{ glow: hoverPoint === p.id }"/>
        <text x="0" y="4" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">文</text>
        <text x="0" y="-16" text-anchor="middle" font-size="11" fill="var(--color-vermilion)" font-weight="600" class="point-label">{{ p.name }}</text>
      </g>

      <!-- 设备点位（三角图标） -->
      <g
        v-for="p in deviceXY"
        :key="p.id"
        :transform="`translate(${p.x}, ${p.y})`"
        class="point-marker device-marker"
        @click.stop="onPointClick(p)"
        @mouseenter="hoverPoint = p.id"
        @mouseleave="hoverPoint = null"
      >
        <polygon points="0,-11 -10,8 10,8" :fill="p.type === 'camera' ? 'var(--color-water)' : 'var(--color-ochre)'" stroke="var(--color-ink)" stroke-width="1" :class="{ glow: hoverPoint === p.id }"/>
        <text x="0" y="2" text-anchor="middle" font-size="9" fill="#fff" font-weight="700">{{ p.type === 'camera' ? '视' : '停' }}</text>
        <text x="0" y="22" text-anchor="middle" font-size="11" fill="var(--color-water)" font-weight="600" class="point-label">{{ p.name }}</text>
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
.village-map {
  max-width: 100%;
  max-height: 100%;
}
.point-marker { cursor: pointer; transition: transform 0.15s; }
.point-marker:hover { transform: scale(1.2); }
.glow { filter: drop-shadow(0 0 6px rgba(0,0,0,0.3)); }
.point-label {
  opacity: 0.85;
  pointer-events: none;
  font-family: var(--font-body);
}
.culture-marker .point-label { font-size: 11px; }
.device-marker .point-label { font-size: 11px; }
</style>
