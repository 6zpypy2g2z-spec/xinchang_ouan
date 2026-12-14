<script setup>
import { ref, computed, onMounted } from 'vue'
import { runtimeApi } from '@/services/runtime'

const events = ref([])
const offline = ref(false)

onMounted(async () => {
  const { data, meta } = await runtimeApi.events.list()
  events.value = data || []
  offline.value = !!meta.fallback
})

// 筛选
const filterModule = ref('all')
const filterStatus = ref('all')

const filteredEvents = computed(() => {
  return events.value.filter(e => {
    if (filterModule.value !== 'all' && e.module !== filterModule.value) return false
    if (filterStatus.value !== 'all' && e.status !== filterStatus.value) return false
    return true
  })
})

// 统计
const stats = computed(() => ({
  total: events.value.length,
  pending: events.value.filter(e => e.status === 'pending').length,
  doing: events.value.filter(e => e.status === 'doing').length,
  done: events.value.filter(e => e.status === 'done').length,
}))

const moduleLabels = {
  camera: '视频监控',
  drone: '无人机巡检',
  parking: '停车道闸',
}
const levelLabels = {
  normal: '普通',
  warning: '警告',
  info: '提示',
}
</script>

<template>
  <div class="ev-page">
    <!-- 头部统计 -->
    <div class="ev-header">
      <h1 class="ev-title">事件总览</h1>
      <div class="ev-stats">
        <div class="es-item total">
          <div class="es-num">{{ stats.total }}</div>
          <div class="es-label">全部</div>
        </div>
        <div class="es-item pending">
          <div class="es-num">{{ stats.pending }}</div>
          <div class="es-label">待处理</div>
        </div>
        <div class="es-item doing">
          <div class="es-num">{{ stats.doing }}</div>
          <div class="es-label">整改中</div>
        </div>
        <div class="es-item done">
          <div class="es-num">{{ stats.done }}</div>
          <div class="es-label">已闭环</div>
        </div>
      </div>
    </div>

    <!-- 筛选 -->
    <div class="ev-filters">
      <div class="filter-group">
        <span class="fg-label">模块</span>
        <div class="fg-btns">
          <button
            class="fg-btn"
            :class="{ active: filterModule === 'all' }"
            @click="filterModule = 'all'"
          >全部</button>
          <button
            v-for="(label, key) in moduleLabels"
            :key="key"
            class="fg-btn"
            :class="{ active: filterModule === key }"
            @click="filterModule = key"
          >{{ label }}</button>
        </div>
      </div>
      <div class="filter-group">
        <span class="fg-label">状态</span>
        <div class="fg-btns">
          <button
            class="fg-btn"
            :class="{ active: filterStatus === 'all' }"
            @click="filterStatus = 'all'"
          >全部</button>
          <button
            class="fg-btn"
            :class="{ active: filterStatus === 'pending' }"
            @click="filterStatus = 'pending'"
          >待处理</button>
          <button
            class="fg-btn"
            :class="{ active: filterStatus === 'doing' }"
            @click="filterStatus = 'doing'"
          >整改中</button>
          <button
            class="fg-btn"
            :class="{ active: filterStatus === 'done' }"
            @click="filterStatus = 'done'"
          >已闭环</button>
        </div>
      </div>
    </div>

    <!-- 事件列表 -->
    <div class="ev-list">
      <div
        v-for="e in filteredEvents"
        :key="e.id"
        class="ev-card"
        :class="[`level-${e.level}`, `status-${e.status}`]"
      >
        <div class="ec-level"></div>
        <div class="ec-body">
          <div class="ec-top">
            <div class="ec-module">
              <span class="em-icon" :class="e.module">
                {{ e.module === 'camera' ? '视' : e.module === 'drone' ? '巡' : '停' }}
              </span>
              <span>{{ moduleLabels[e.module] }}</span>
            </div>
            <div class="ec-time">{{ e.occurredAt }}</div>
          </div>
          <div class="ec-title">
            <span class="et-cat">{{ e.category }}</span>
            <span class="et-point">{{ e.pointName }}</span>
          </div>
          <div v-if="e.note" class="ec-note">{{ e.note }}</div>
        </div>
        <div class="ec-status" :class="e.status">
          <span class="es-dot"></span>
          {{ e.status === 'pending' ? '待处理' : e.status === 'doing' ? '整改中' : '已闭环' }}
        </div>
      </div>

      <div v-if="filteredEvents.length === 0" class="empty-state">
        <div class="es-icon">✓</div>
        <p>当前筛选条件下暂无事件</p>
      </div>
    </div>

    <div class="ev-footer">
      数据更新于 2026-12-12 09:12
    </div>
  </div>
</template>

<style scoped>
.ev-page {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}

.ev-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}
.ev-title {
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 3px;
}
.ev-stats { display: flex; gap: 32px; }
.es-item { text-align: center; }
.es-num { font-family: var(--font-title); font-size: 24px; font-weight: 700; color: var(--color-text); }
.es-item.total .es-num { color: var(--color-water); }
.es-item.pending .es-num { color: var(--color-danger); }
.es-item.doing .es-num { color: var(--color-warning); }
.es-item.done .es-num { color: var(--color-success); }
.es-label { font-size: 14px; color: var(--color-text-secondary); }

.ev-filters {
  display: flex;
  gap: 24px;
  padding: 12px 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  align-items: center;
}
.filter-group {
  display: flex;
  align-items: center;
  gap: 10px;
}
.fg-label {
  font-size: 15px;
  color: var(--color-text-secondary);
  font-weight: 600;
}
.fg-btns { display: flex; gap: 4px; }
.fg-btn {
  padding: 12px 18px;
  font-size: 14px;
  color: var(--color-text-secondary);
  border: 1px solid var(--color-border);
  transition: all 0.2s;
}
.fg-btn:hover { border-color: var(--color-water); color: var(--color-water); }
.fg-btn.active {
  background: var(--color-water);
  color: #fff;
  border-color: var(--color-water);
}

.ev-list {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ev-card {
  display: flex;
  gap: 12px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 16px 20px;
  transition: all 0.2s;
  border-left: 4px solid var(--color-text-muted);
  min-height: 64px;
}
.ev-card:hover { box-shadow: var(--shadow-md); }
.ev-card.level-normal { border-left-color: var(--color-water); }
.ev-card.level-warning { border-left-color: var(--color-warning); }
.ev-card.level-info { border-left-color: var(--color-text-muted); }

.ec-level { width: 4px; flex-shrink: 0; }
.ec-body { flex: 1; min-width: 0; }
.ec-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}
.ec-module {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  font-weight: 600;
  color: var(--color-text);
}
.em-icon {
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-title);
  font-size: 15px;
  color: #fff;
}
.em-icon.camera { background: var(--color-water); }
.em-icon.drone { background: var(--color-lotus); }
.em-icon.parking { background: var(--color-ochre); }
.ec-time {
  font-family: monospace;
  font-size: 14px;
  color: var(--color-text-muted);
}
.ec-title {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 16px;
  margin-bottom: 4px;
}
.et-cat {
  background: var(--color-paper-dark);
  color: var(--color-text-secondary);
  padding: 2px 10px;
  font-size: 14px;
}
.et-point { font-weight: 600; }
.ec-note {
  font-size: 14px;
  color: var(--color-text-secondary);
  background: var(--color-paper-dark);
  padding: 6px 10px;
  margin-top: 6px;
}

.ec-status {
  flex-shrink: 0;
  padding: 10px 20px;
  font-size: 15px;
  display: flex;
  align-items: center;
  gap: 6px;
  height: fit-content;
}
.ec-status.pending { background: #fde8e8; color: var(--color-danger); }
.ec-status.doing { background: #fef3e0; color: var(--color-warning); }
.ec-status.done { background: #e8f3e8; color: var(--color-success); }
.es-dot { width: 8px; height: 8px; border-radius: 50%; }
.ec-status.pending .es-dot { background: var(--color-danger); }
.ec-status.doing .es-dot { background: var(--color-warning); }
.ec-status.done .es-dot { background: var(--color-success); }

.empty-state {
  padding: 80px 20px;
  text-align: center;
  color: var(--color-text-muted);
}
.es-icon {
  width: 80px; height: 80px;
  background: var(--color-paper-dark);
  display: flex; align-items: center; justify-content: center;
  font-size: 40px;
  margin: 0 auto 16px;
  border: 2px dashed var(--color-border);
}

.ev-footer {
  text-align: right;
  font-size: 14px;
  color: var(--color-text-muted);
  padding-top: 4px;
}
</style>
