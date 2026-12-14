<script setup>
import { computed, ref, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import AlertBar from './components/AlertBar.vue'
import NavTabs from './components/NavTabs.vue'

const route = useRoute()

// 视角切换：导览 vs 运行
const viewMode = ref('tour') // 'tour' | 'ops'

const isHome = computed(() => route.path === '/')
const isDetail = computed(() => route.name === 'detail')

// 红色记忆板块切换红色主题
const theme = computed(() => {
  return route.path.startsWith('/culture/redmemory') ? 'red' : ''
})

// 底部时钟
const now = ref(new Date())
let timer = null
function fmt(n) { return String(n).padStart(2, '0') }
const clock = computed(() => {
  const d = now.value
  const weekdays = ['日','一','二','三','四','五','六']
  return `${d.getFullYear()}.${fmt(d.getMonth()+1)}.${fmt(d.getDate())}  星期${weekdays[d.getDay()]}  ${fmt(d.getHours())}:${fmt(d.getMinutes())}:${fmt(d.getSeconds())}`
})
onMounted(() => { timer = setInterval(() => now.value = new Date(), 1000) })
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <div class="app-root" :data-theme="theme">
    <!-- 顶部 -->
    <header class="app-header">
      <div class="header-left">
        <div class="brand">
          <span class="brand-icon">荷</span>
          <div class="brand-text">
            <div class="brand-title">藕溪八百年 · 一脉藕岸村</div>
            <div class="brand-sub">藕岸村数字文化展示大屏</div>
          </div>
        </div>
      </div>
      <div class="header-center">
        <NavTabs v-if="!isDetail" />
      </div>
      <div class="header-right">
        <!-- 视角切换 -->
        <div class="view-switch">
          <button
            class="vs-btn"
            :class="{ active: viewMode === 'tour' }"
            @click="viewMode = 'tour'"
          >文化导览</button>
          <button
            class="vs-btn"
            :class="{ active: viewMode === 'ops' }"
            @click="viewMode = 'ops'"
          >运行管理</button>
        </div>
        <!-- 返回首页（非首页显示）—— 作为顶栏右侧按钮组的一部分 -->
        <button v-if="!isHome" class="back-home" @click="$router.push('/')">
          <span class="bh-icon">⌂</span><span>返回首页</span>
        </button>
      </div>
    </header>

    <!-- 告警条（首页显示） -->
    <AlertBar v-if="isHome" />

    <!-- 主体 -->
    <main class="app-main">
      <router-view />
    </main>

    <!-- 底部信息栏 -->
    <footer class="app-footer">
      <div class="foot-left">
        <span class="foot-label">项目</span>
        <span class="foot-val">藕岸村数字文化展示大屏</span>
      </div>
      <div class="foot-center">
        <span class="fc-sep">◆</span>
        <span class="fc-text">千年古村 · 文脉永续</span>
        <span class="fc-sep">◆</span>
      </div>
      <div class="foot-right">
        <span class="foot-label">运行时</span>
        <span class="foot-val clock">{{ clock }}</span>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.app-root {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--color-paper);
  position: relative;
}

/* 头部 */
.app-header {
  height: 80px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  background: linear-gradient(180deg, var(--color-paper-dark) 0%, var(--color-paper) 100%);
  border-bottom: 2px solid var(--color-border);
  position: relative;
}

/* 装饰线 */
.app-header::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: repeating-linear-gradient(
    90deg,
    var(--color-ochre) 0px, var(--color-ochre) 8px,
    transparent 8px, transparent 16px
  );
  opacity: 0.5;
}

.header-left, .header-right {
  flex-shrink: 0;
}

.header-left {
  min-width: 240px;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
  min-width: 0;
  overflow: hidden;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.brand-icon {
  width: 48px;
  height: 48px;
  background: var(--color-vermilion);
  color: var(--color-gold);
  font-family: var(--font-title);
  font-size: 24px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid var(--color-gold);
  flex-shrink: 0;
}

.brand-text { line-height: 1.25; }
.brand-title {
  font-family: var(--font-title);
  font-size: 20px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 2px;
  white-space: nowrap;
}
.brand-sub {
  font-size: 12px;
  color: var(--color-text-secondary);
  letter-spacing: 1px;
  white-space: nowrap;
}

/* 视角切换 */
.view-switch {
  display: flex;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
}
.vs-btn {
  padding: 12px 22px;
  font-size: 15px;
  letter-spacing: 1px;
  color: var(--color-text-secondary);
  border-right: 1px solid var(--color-border);
  transition: all 0.2s;
  white-space: nowrap;
}
.vs-btn:last-child { border-right: none; }
.vs-btn.active {
  background: var(--color-lotus);
  color: #fff;
}

/* 主体 */
.app-main {
  flex: 1;
  height: 0;
  min-height: 0;
  overflow: hidden;
  position: relative;
}

/* 返回首页 — 顶栏右侧按钮 */
.back-home {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #fff;
  border: 1px solid var(--color-border);
  color: var(--color-ink);
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 1px;
  cursor: pointer;
  margin-left: 14px;
  transition: all 0.18s;
  height: 44px;
  font-family: inherit;
  touch-action: manipulation;
  -webkit-tap-highlight-color: rgba(168,50,50,0.2);
}
.back-home .bh-icon {
  font-size: 18px;
  line-height: 1;
}
.back-home:hover,
.back-home:focus-visible {
  background: var(--color-vermilion);
  color: #fff;
  border-color: var(--color-vermilion);
  transform: translateY(-1px);
  box-shadow: 0 3px 10px rgba(168,50,50,0.25);
  outline: none;
}
.back-home:active {
  transform: translateY(0);
}
.header-right {
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

/* ========== 底部信息栏 ========== */
.app-footer {
  height: 38px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 22px;
  background: linear-gradient(0deg, var(--color-paper-dark) 0%, var(--color-paper) 100%);
  border-top: 2px solid var(--color-border);
  position: relative;
  font-size: 12px;
  letter-spacing: 2px;
}
.app-footer::before {
  content: '';
  position: absolute;
  top: -2px;
  left: 0;
  right: 0;
  height: 2px;
  background: repeating-linear-gradient(
    90deg,
    var(--color-ochre) 0px, var(--color-ochre) 8px,
    transparent 8px, transparent 16px
  );
  opacity: 0.5;
}
.foot-left, .foot-right {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 280px;
}
.foot-right { justify-content: flex-end; }
.foot-label {
  padding: 2px 8px;
  background: var(--color-vermilion);
  color: #fff;
  font-size: 11px;
  font-family: var(--font-title);
  letter-spacing: 2px;
}
.foot-val {
  color: var(--color-text-secondary);
  font-weight: 500;
}
.foot-val.clock {
  font-family: 'SF Mono', Menlo, Consolas, monospace;
  letter-spacing: 1px;
  font-size: 12px;
  color: var(--color-ink);
}
.foot-center {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  justify-content: center;
}
.fc-text {
  font-family: var(--font-title);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 8px;
  color: var(--color-gold);
}
.fc-sep {
  color: var(--color-gold);
  opacity: 0.6;
  font-size: 10px;
}
</style>
