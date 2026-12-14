import { createApp } from 'vue'
import router from './router'
import './styles/theme.css'
import App from './App.vue'

// ======== 1920×1080 基准 · 整体等比缩放 ========
// 设计基准：1920×1080（16:9）
// 3840×2160 → scale 2.0
// 1920×1080 → scale 1.0
// 2560×1440 → scale 1.333
// 其他 16:9 → 自动等比
// 非 16:9 → contain 模式（留黑边）

const DESIGN_W = 1920
const DESIGN_H = 1080

function applyScale() {
  const w = window.innerWidth
  const h = window.innerHeight
  const scale = Math.min(w / DESIGN_W, h / DESIGN_H)

  const wrapper = document.getElementById('screen-wrapper')
  const canvas = document.getElementById('screen-canvas')
  if (!wrapper || !canvas) return

  // wrapper 填满窗口
  wrapper.style.width = w + 'px'
  wrapper.style.height = h + 'px'

  // canvas 固定 1920×1080，整体 scale
  canvas.style.width = DESIGN_W + 'px'
  canvas.style.height = DESIGN_H + 'px'
  canvas.style.transform = `scale(${scale})`
  canvas.style.transformOrigin = '0 0'

  // 居中偏移（contain 模式）
  const offsetX = (w - DESIGN_W * scale) / 2
  const offsetY = (h - DESIGN_H * scale) / 2
  canvas.style.position = 'absolute'
  canvas.style.left = offsetX + 'px'
  canvas.style.top = offsetY + 'px'

  // 背景（给非 16:9 留黑边用）
  wrapper.style.background = '#000'
}

// 启动前先注入 wrapper/canvas 结构（如果 index.html 没有）
function ensureStructure() {
  let wrapper = document.getElementById('screen-wrapper')
  let canvas = document.getElementById('screen-canvas')
  if (!wrapper) {
    wrapper = document.createElement('div')
    wrapper.id = 'screen-wrapper'
    document.body.appendChild(wrapper)
  }
  if (!canvas) {
    canvas = document.createElement('div')
    canvas.id = 'screen-canvas'
    // 把 #app 搬进 canvas
    const app = document.getElementById('app')
    if (app && app.parentNode === document.body) {
      canvas.appendChild(app)
    }
    wrapper.appendChild(canvas)
  }
}

ensureStructure()
applyScale()
window.addEventListener('resize', applyScale)
window.addEventListener('orientationchange', applyScale)

const app = createApp(App)
app.use(router)
app.mount('#app')
