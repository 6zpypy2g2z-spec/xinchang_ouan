<script setup>
import { ref, onMounted } from 'vue'
import { runtimeApi } from '@/services/runtime'

const parking = ref({ total: 0, available: 0, used: 0, entryBarrier: 'online', exitBarrier: 'online', records: [], alerts: [] })
const offline = ref(false)

onMounted(async () => {
  const { data, meta } = await runtimeApi.parking.status()
  if (data) parking.value = data
  offline.value = !!meta.fallback
})
</script>

<template>
  <div class="park-page">
    <!-- 主统计区 -->
    <div class="pp-stats">
      <div class="ps-card primary">
        <div class="ps-ring">
          <div class="ring-bg"></div>
          <div class="ring-text">
            <div class="rt-num">{{ parking.available }}</div>
            <div class="rt-label">余位</div>
          </div>
        </div>
        <div class="ps-total">
          <div class="ps-label">总车位</div>
          <div class="ps-num">{{ parking.total }}</div>
        </div>
      </div>

      <div class="ps-card">
        <div class="ps-num used">{{ parking.used }}</div>
        <div class="ps-label">已占用</div>
      </div>

      <div class="ps-card barrier">
        <div class="barrier-row">
          <div class="barrier-item" :class="parking.entryBarrier">
            <span class="bi-icon">入</span>
            <div>
              <div class="bi-label">入口道闸</div>
              <div class="bi-status">{{ parking.entryBarrier === 'online' ? '● 在线' : '● 离线' }}</div>
            </div>
          </div>
          <div class="barrier-item" :class="parking.exitBarrier">
            <span class="bi-icon">出</span>
            <div>
              <div class="bi-label">出口道闸</div>
              <div class="bi-status">{{ parking.exitBarrier === 'online' ? '● 在线' : '● 离线' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 进出记录 -->
    <div class="pp-records">
      <div class="pr-header">
        <h2>近期进出记录</h2>
        <span class="pr-meta">{{ parking.lotName }}</span>
      </div>
      <div class="pr-table">
        <div class="pr-row pr-head">
          <span class="col-time">时间</span>
          <span class="col-gate">方向</span>
          <span class="col-plate">车牌</span>
          <span class="col-type">类型</span>
        </div>
        <div v-for="(r, i) in parking.records" :key="i" class="pr-row">
          <span class="col-time">{{ r.time }}</span>
          <span class="col-gate" :class="r.gate">
            {{ r.gate === 'entry' ? '→ 入场' : '← 出场' }}
          </span>
          <span class="col-plate">{{ r.plate }}</span>
          <span class="col-type" :class="r.type">{{ r.type === 'visitor' ? '访客' : '住户' }}</span>
        </div>
      </div>
    </div>

    <!-- 异常提示 -->
    <div class="pp-alerts" v-if="parking.alerts.length">
      <div class="pa-title">异常提示</div>
      <div v-for="(a, i) in parking.alerts" :key="i" class="pa-item">
        <span class="pa-icon">⚠</span>
        {{ a }}
      </div>
    </div>
  </div>
</template>

<style scoped>
.park-page {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 16px;
  overflow: hidden;
}

.pp-stats {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16px;
}
.ps-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 24px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 160px;
}
.ps-card.primary {
  flex-direction: row;
  gap: 24px;
  background: linear-gradient(135deg, var(--color-paper-dark) 0%, var(--color-surface) 100%);
}
.ps-card .ps-num {
  font-family: var(--font-title);
  font-size: 40px;
  font-weight: 700;
  color: var(--color-water);
}
.ps-card.primary .ps-total { text-align: center; }
.ps-card.primary .ps-num { font-size: 32px; }
.ps-card .ps-label {
  font-size: 15px;
  color: var(--color-text-secondary);
  margin-top: 6px;
}
.ps-card .ps-num.used { color: var(--color-vermilion); }

.ps-ring {
  position: relative;
  width: 120px;
  height: 120px;
}
.ring-bg {
  width: 100%; height: 100%;
  border-radius: 50%;
  background: conic-gradient(var(--color-success) 0deg, var(--color-success) 108deg, var(--color-border) 108deg);
  display: flex; align-items: center; justify-content: center;
}
.ring-bg::after {
  content: '';
  position: absolute;
  inset: 10px;
  background: var(--color-surface);
  border-radius: 50%;
}
.ring-text {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 1;
}
.rt-num {
  font-family: var(--font-title);
  font-size: 36px;
  font-weight: 700;
  color: var(--color-success);
}
.rt-label {
  font-size: 14px;
  color: var(--color-text-secondary);
  letter-spacing: 2px;
}

.barrier { padding: 20px; }
.barrier-row {
  width: 100%;
  display: flex;
  gap: 16px;
}
.barrier-item {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  border: 1px solid var(--color-border);
}
.barrier-item.online { border-color: var(--color-success); }
.barrier-item.offline { border-color: var(--color-danger); opacity: 0.7; }
.bi-icon {
  width: 36px; height: 36px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-paper-dark);
  font-family: var(--font-title);
  font-size: 18px;
  font-weight: 700;
}
.bi-label { font-size: 15px; font-weight: 600; }
.bi-status { font-size: 14px; margin-top: 2px; }
.barrier-item.online .bi-status { color: var(--color-success); }
.barrier-item.offline .bi-status { color: var(--color-danger); }

/* 表格 */
.pp-records {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.pr-header {
  padding: 14px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--color-border);
}
.pr-header h2 {
  font-family: var(--font-title);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 2px;
}
.pr-meta { font-size: 14px; color: var(--color-text-muted); }
.pr-table {
  flex: 1;
  overflow-y: auto;
}
.pr-row {
  display: grid;
  grid-template-columns: 180px 120px 180px 80px;
  gap: 12px;
  padding: 16px 20px;
  font-size: 16px;
  border-bottom: 1px solid var(--color-border-light);
  align-items: center;
}
.pr-head {
  background: var(--color-paper-dark);
  font-weight: 700;
  font-size: 15px;
  color: var(--color-text-secondary);
  position: sticky;
  top: 0;
}
.col-time { font-family: monospace; }
.col-gate.entry { color: var(--color-success); }
.col-gate.exit { color: var(--color-vermilion); }
.col-plate { font-family: monospace; font-weight: 600; }
.col-type.visitor {
  background: var(--color-paper-dark);
  padding: 4px 12px;
  font-size: 14px;
  width: fit-content;
}
.col-type.resident {
  background: var(--color-water);
  color: #fff;
  padding: 4px 12px;
  font-size: 14px;
  width: fit-content;
}

.pp-alerts {
  background: #fef0e8;
  border: 1px solid var(--color-warning);
  padding: 12px 16px;
}
.pa-title {
  font-family: var(--font-title);
  font-size: 15px;
  color: var(--color-warning);
  font-weight: 700;
  letter-spacing: 2px;
  margin-bottom: 6px;
}
.pa-item {
  font-size: 15px;
  color: var(--color-text);
  display: flex;
  gap: 6px;
}
.pa-icon { color: var(--color-warning); }
</style>
