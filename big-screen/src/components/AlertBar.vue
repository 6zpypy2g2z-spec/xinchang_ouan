<script setup>
import { alertSummary } from '../data/run'
</script>

<template>
  <div class="alert-bar">
    <div class="ab-left">
      <span class="dot online"></span>
      <span class="ab-text">设备在线 {{ alertSummary.deviceOnline }}/{{ alertSummary.deviceTotal }}</span>
    </div>
    <div class="ab-center">
      <span class="dot warning"></span>
      <span class="ab-text">待处理事件</span>
      <span class="ab-count">{{ alertSummary.pendingEvents }}</span>
      <span class="ab-text">条</span>
    </div>
    <div class="ab-right">
      <span class="ab-text-muted">更新于 {{ alertSummary.updateTime }}</span>
    </div>
  </div>
</template>

<style scoped>
.alert-bar {
  height: 52px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: var(--color-paper-dark);
  border-bottom: 1px solid var(--color-border-light);
  font-size: 15px;
}
.ab-left, .ab-center, .ab-right {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dot {
  width: 10px; height: 10px;
  border-radius: 50%;
  display: inline-block;
}
.dot.online { background: var(--color-success); box-shadow: 0 0 6px var(--color-success); }
.dot.warning { background: var(--color-warning); box-shadow: 0 0 6px var(--color-warning); animation: blink 1.5s infinite; }
@keyframes blink { 0%,100% { opacity:1 } 50% { opacity:.4 } }
.ab-text { color: var(--color-text-secondary); letter-spacing: 1px; }
.ab-text-muted { color: var(--color-text-muted); font-size: 14px; }
.ab-count {
  background: var(--color-vermilion);
  color: #fff;
  padding: 4px 12px;
  font-weight: 700;
  min-width: 28px;
  text-align: center;
}
</style>
