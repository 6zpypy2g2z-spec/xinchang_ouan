<script setup>
import { ref, computed, onMounted } from 'vue'
import { runtimeApi } from '@/services/runtime'

const droneMissions = ref([])
const offline = ref(false)
const selectedMission = ref(null)

onMounted(async () => {
  const { data, meta } = await runtimeApi.drones.list()
  droneMissions.value = data || []
  offline.value = !!meta.fallback
  if (droneMissions.value.length) selectedMission.value = droneMissions.value[0]
})

const allIssues = computed(() => droneMissions.value.flatMap(m => m.issues || []))
const pendingCount = computed(() => allIssues.value.filter(i => (i.handle_status || i.handleStatus) === 'pending').length)

function selectMission(m) { selectedMission.value = m }
</script>

<template>
  <div class="drone-page">
    <div class="dp-header">
      <h1 class="dp-title">无人机巡检</h1>
      <div class="dp-stats">
        <div class="ds-item">
          <div class="ds-num">{{ droneMissions.length }}</div>
          <div class="ds-label">巡检任务{{ offline ? '（离线）' : '' }}</div>
        </div>
        <div class="ds-item warn">
          <div class="ds-num">{{ pendingCount }}</div>
          <div class="ds-label">待处理隐患</div>
        </div>
      </div>
    </div>

    <div class="dp-body">
      <!-- 左：任务列表 -->
      <div class="dp-missions">
        <div
          v-for="m in droneMissions"
          :key="m.id"
          class="mission-card"
          :class="{ active: selectedMission?.id === m.id }"
          @click="selectMission(m)"
        >
          <div class="mc-head">
            <div class="mc-name">{{ m.name }}</div>
            <div class="mc-status" :class="m.status">
              {{ m.status === 'flying' ? '巡检中' : m.status === 'standby' ? '待命' : '已返航' }}
            </div>
          </div>
          <div class="mc-info">
            <span>周期：{{ m.cycle }}</span>
            <span v-if="m.issues.length">隐患：{{ m.issues.length }} 条</span>
          </div>
        </div>
      </div>

      <!-- 中：航线与画面 -->
      <div class="dp-map">
        <div class="dm-placeholder">
          <div class="dm-inner">
            <div class="dm-icon">✈</div>
            <div class="dm-label">实时航拍占位</div>
            <div class="dm-tip">一期 mock · 后续接入无人机平台</div>
          </div>
        </div>
        <div class="dm-route">
          <div class="route-title">巡检范围</div>
          <div class="route-scope">{{ selectedMission?.scope }}</div>
        </div>
      </div>

      <!-- 右：隐患清单 -->
      <div class="dp-issues">
        <div class="di-header">
          <span>隐患清单</span>
          <span class="di-count">{{ allIssues.length }} 条</span>
        </div>
        <div class="di-list">
          <div
            v-for="iss in selectedMission?.issues || []"
            :key="iss.id"
            class="issue-item"
          >
            <div class="ii-level" :class="iss.handleStatus"></div>
            <div class="ii-body">
              <div class="ii-top">
                <span class="ii-loc">{{ iss.location }}</span>
                <span class="ii-cat">{{ iss.category }}</span>
              </div>
              <div class="ii-time">{{ iss.reportedAt }}</div>
            </div>
            <div class="ii-status" :class="iss.handleStatus">
              {{ iss.handleStatus === 'pending' ? '待处理' : iss.handleStatus === 'doing' ? '整改中' : '已闭环' }}
            </div>
          </div>
          <div v-if="!selectedMission?.issues?.length" class="di-empty">
            暂无隐患记录
          </div>
        </div>

        <div class="di-history">
          <button class="dh-btn">航迹回放</button>
          <button class="dh-btn">历史航拍存档</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.drone-page {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}
.dp-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}
.dp-title {
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 3px;
}
.dp-stats { display: flex; gap: 28px; }
.ds-item { text-align: center; }
.ds-num { font-family: var(--font-title); font-size: 24px; font-weight: 700; color: var(--color-water); }
.ds-item.warn .ds-num { color: var(--color-warning); }
.ds-label { font-size: 14px; color: var(--color-text-secondary); }

.dp-body {
  flex: 1;
  display: grid;
  grid-template-columns: 300px 1fr 340px;
  gap: 12px;
  overflow: hidden;
}

.dp-missions {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 16px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.mission-card {
  padding: 16px;
  border: 2px solid var(--color-border);
  cursor: pointer;
  transition: all 0.2s;
  min-height: 64px;
}
.mission-card:hover { border-color: var(--color-water); }
.mission-card.active {
  border-color: var(--color-vermilion);
  background: var(--color-paper-dark);
}
.mc-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}
.mc-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--color-ink);
  line-height: 1.3;
}
.mc-status {
  flex-shrink: 0;
  font-size: 13px;
  padding: 2px 8px;
}
.mc-status.flying { background: var(--color-success); color: #fff; }
.mc-status.standby { background: var(--color-text-muted); color: #fff; }
.mc-status.returned { background: var(--color-water); color: #fff; }
.mc-info {
  display: flex;
  gap: 12px;
  margin-top: 8px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.dp-map {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.dm-placeholder {
  flex: 1;
  background: linear-gradient(135deg, #2a3a4a 0%, #1a2a3a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px dashed var(--color-border);
}
.dm-inner {
  text-align: center;
  color: rgba(255,255,255,0.7);
}
.dm-icon { font-size: 48px; margin-bottom: 12px; }
.dm-label { font-size: 18px; letter-spacing: 4px; margin-bottom: 8px; }
.dm-tip { font-size: 13px; opacity: 0.6; }
.dm-route {
  background: var(--color-paper-dark);
  padding: 12px 16px;
}
.route-title {
  font-family: var(--font-title);
  font-size: 14px;
  color: var(--color-text-muted);
  letter-spacing: 4px;
  margin-bottom: 6px;
}
.route-scope {
  font-size: 16px;
  line-height: 1.6;
  color: var(--color-text);
}

.dp-issues {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.di-header {
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid var(--color-border);
  font-size: 16px;
  font-weight: 600;
}
.di-count {
  background: var(--color-vermilion);
  color: #fff;
  padding: 2px 10px;
  font-size: 14px;
}
.di-list {
  flex: 1;
  overflow-y: auto;
  padding: 8px;
}
.issue-item {
  display: flex;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--color-border-light);
}
.issue-item:last-child { border-bottom: none; }
.ii-level {
  width: 4px;
  flex-shrink: 0;
}
.ii-level.pending { background: var(--color-danger); }
.ii-level.doing { background: var(--color-warning); }
.ii-level.done { background: var(--color-success); }
.ii-body { flex: 1; min-width: 0; }
.ii-top {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 4px;
}
.ii-loc { font-size: 15px; font-weight: 600; }
.ii-cat {
  font-size: 13px;
  padding: 1px 6px;
  background: var(--color-paper-dark);
  color: var(--color-text-secondary);
}
.ii-time { font-size: 13px; color: var(--color-text-muted); }
.ii-status {
  font-size: 13px;
  padding: 2px 8px;
  height: fit-content;
}
.ii-status.pending { background: #fde8e8; color: var(--color-danger); }
.ii-status.doing { background: #fef3e0; color: var(--color-warning); }
.ii-status.done { background: #e8f3e8; color: var(--color-success); }
.di-empty {
  padding: 40px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 15px;
}
.di-history {
  display: flex;
  gap: 8px;
  padding: 12px;
  border-top: 1px solid var(--color-border);
}
.dh-btn {
  flex: 1;
  padding: 12px 20px;
  background: var(--color-paper-dark);
  font-size: 14px;
  border: 1px solid var(--color-border);
  transition: all 0.2s;
}
.dh-btn:hover {
  background: var(--color-water);
  color: #fff;
  border-color: var(--color-water);
}
</style>
