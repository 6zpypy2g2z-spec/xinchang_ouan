<script setup>
import { useRoute, useRouter } from 'vue-router'
import { categories } from '../data/categories'

const route = useRoute()
const router = useRouter()

const mainTabs = [
  { code: 'home',    label: '首页',          icon: '村' },
  { code: 'culture', label: '文化记忆',      icon: '文' },
  { code: 'ops',     label: '乡村运行',      icon: '运' },
]

const activeMain = () => {
  if (route.path === '/') return 'home'
  if (route.path.startsWith('/culture')) return 'culture'
  if (route.path.startsWith('/ops')) return 'ops'
  return 'home'
}

const goMain = (code) => {
  if (code === 'home') router.push('/')
  else if (code === 'culture') router.push('/culture/heritage')
  else if (code === 'ops') router.push('/ops/events')
}

const subTabs = computed(() => {
  if (activeMain() === 'culture') {
    return categories.map(c => ({ code: c.code, label: c.name, path: `/culture/${c.code}` }))
  }
  if (activeMain() === 'ops') {
    return [
      { code: 'camera',  label: '视频监控', path: '/ops/camera' },
      { code: 'drone',   label: '无人机',   path: '/ops/drone' },
      { code: 'parking', label: '停车道闸', path: '/ops/parking' },
      { code: 'events',  label: '事件总览', path: '/ops/events' },
    ]
  }
  return []
})

const activeSub = computed(() => route.path)
</script>

<template>
  <div class="nav-tabs">
    <div class="main-tabs">
      <button
        v-for="t in mainTabs"
        :key="t.code"
        class="main-tab"
        :class="{ active: activeMain() === t.code }"
        @click="goMain(t.code)"
      >
        <span class="mt-icon">{{ t.icon }}</span>
        <span class="mt-label">{{ t.label }}</span>
      </button>
    </div>
    <div class="sub-tabs" v-if="subTabs.length">
      <button
        v-for="t in subTabs"
        :key="t.code"
        class="sub-tab"
        :class="{ active: activeSub === t.path }"
        @click="$router.push(t.path)"
      >{{ t.label }}</button>
    </div>
  </div>
</template>

<script>
import { computed } from 'vue'
export default { name: 'NavTabs' }
</script>

<style scoped>
.nav-tabs {
  display: flex;
  align-items: center;
  gap: 0;
  width: 100%;
  justify-content: center;
  flex-wrap: nowrap;
}
.main-tabs {
  display: flex;
  gap: 2px;
  padding-right: 12px;
  border-right: 2px solid var(--color-border);
  margin-right: 12px;
  flex-shrink: 0;
}
.main-tab {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 10px 16px;
  font-size: 15px;
  letter-spacing: 1px;
  color: var(--color-text-secondary);
  border: 1px solid transparent;
  transition: all 0.2s;
  white-space: nowrap;
}
.main-tab:hover { color: var(--color-ink); background: var(--color-paper-dark); }
.main-tab.active {
  color: #fff;
  background: var(--color-lotus);
  border-color: var(--color-lotus);
}
.mt-icon {
  width: 30px; height: 30px;
  display: flex; align-items: center; justify-content: center;
  background: rgba(0,0,0,0.1);
  font-family: var(--font-title);
  font-size: 16px;
}
.main-tab.active .mt-icon { background: rgba(255,255,255,0.2); }

.sub-tabs {
  display: flex;
  gap: 0;
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  white-space: nowrap;
  scrollbar-width: thin;
  scrollbar-color: var(--color-border) transparent;
}
.sub-tab {
  padding: 10px 14px;
  font-size: 15px;
  color: var(--color-text-secondary);
  letter-spacing: 1px;
  border: 1px solid transparent;
  transition: all 0.2s;
  flex-shrink: 0;
  white-space: nowrap;
}
.sub-tab:hover { color: var(--color-ink); background: var(--color-paper-dark); }
.sub-tab.active {
  color: var(--color-lotus);
  border-bottom: 2px solid var(--color-lotus);
  font-weight: 600;
}
/* 滚动条美化 */
.sub-tabs::-webkit-scrollbar { height: 3px; }
.sub-tabs::-webkit-scrollbar-track { background: transparent; }
.sub-tabs::-webkit-scrollbar-thumb { background: var(--color-border); }
</style>
