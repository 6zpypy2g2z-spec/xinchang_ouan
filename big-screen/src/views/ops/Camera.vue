<script setup>
import { computed, ref, onMounted } from 'vue'
import { runtimeApi, isOffline } from '@/services/runtime'
import { cameraGroups } from '../../data/run'

const activeGroup = ref(cameraGroups[0]?.name || '')
const selectedCam = ref(null)
const cameras = ref([])
const offline = ref(false)

async function load() {
  const { data, meta } = await runtimeApi.cameras.list()
  cameras.value = data || []
  offline.value = !!meta.fallback
}
onMounted(load)

const onlineCount = computed(() => cameras.value.filter(c => c.status === 'online').length)
const offlineCount = computed(() => cameras.value.filter(c => c.status !== 'online').length)

function selectGroup(name) { activeGroup.value = name }
function selectCam(c) { selectedCam.value = c }
</script>

<template>
  <div class="cam-page">
    <!-- 头部统计 -->
    <div class="cam-header">
      <h1 class="cam-title">视频监控</h1>
      <div class="cam-stats">
        <div class="cs-item online">
          <div class="cs-num">{{ onlineCount }}</div>
          <div class="cs-label">在线</div>
        </div>
        <div class="cs-item offline">
          <div class="cs-num">{{ offlineCount }}</div>
          <div class="cs-label">离线/异常</div>
        </div>
        <div class="cs-item total">
          <div class="cs-num">{{ cameras.length }}</div>
          <div class="cs-label">总计{{ offline ? '（离线）' : '' }}</div>
        </div>
      </div>
    </div>

    <div class="cam-body">
      <!-- 分组侧栏 -->
      <div class="cam-groups">
        <div
          v-for="g in cameraGroups"
          :key="g.name"
          class="cg-item"
          :class="{ active: activeGroup === g.name }"
          @click="selectGroup(g.name)"
        >
          <span class="cg-name">{{ g.name }}</span>
          <span class="cg-count">{{ g.cameras.length }}</span>
        </div>
      </div>

      <!-- 画面网格 -->
      <div class="cam-grid">
        <div
          v-for="c in cameras.filter(cam => {
            const g = cameraGroups.find(gr => gr.name === activeGroup)
            return g ? g.cameras.some(x => x.id === cam.id) : false
          })"
          :key="c.id"
          class="cam-tile"
          :class="{ offline: c.status !== 'online', selected: selectedCam?.id === c.id }"
          @click="selectCam(c)"
        >
          <div class="ct-screen">
            <template v-if="c.status === 'online'">
              <div class="placeholder-video">
                <div class="pv-inner">
                  <div class="pv-icon">▶</div>
                  <div class="pv-label">模拟画面</div>
                </div>
              </div>
              <div class="ct-osd">
                <div class="osd-time">2026-12-12 09:12:30</div>
                <div class="osd-logo">藕岸村监控</div>
              </div>
            </template>
            <template v-else-if="c.status === 'offline'">
              <div class="offline-screen">
                <div class="offline-icon">⚠</div>
                <div>设备离线</div>
                <div class="offline-sub">上次在线 {{ c.lastOnlineAt }}</div>
              </div>
            </template>
            <template v-else>
              <div class="error-screen">
                <div class="offline-icon">✕</div>
                <div>设备异常</div>
              </div>
            </template>
          </div>
          <div class="ct-info">
            <div class="ct-name">{{ c.name }}</div>
            <div class="ct-meta">
              <span class="ct-village">{{ c.village }}</span>
              <span class="ct-status" :class="c.status">{{
                c.status === 'online' ? '● 在线' : c.status === 'offline' ? '● 离线' : '● 异常'
              }}</span>
            </div>
          </div>
        </div>

        <div v-if="cameras.filter(cam => {
          const g = cameraGroups.find(gr => gr.name === activeGroup)
          return g ? g.cameras.some(x => x.id === cam.id) : false
        }).length === 0" class="empty-tip">
          该分组暂无摄像头
        </div>
      </div>
    </div>

    <!-- 放大预览 -->
    <div v-if="selectedCam" class="cam-preview" @click.self="selectedCam = null">
      <div class="preview-card">
        <div class="pc-title">{{ selectedCam.name }}</div>
        <div class="pc-screen">
          <div class="placeholder-video large">
            <div class="pv-inner">
              <div class="pv-icon">▶</div>
              <div class="pv-label">模拟实时画面</div>
            </div>
          </div>
        </div>
        <div class="pc-info">
          <div><span class="pc-label">分组：</span>{{ selectedCam.group }}</div>
          <div><span class="pc-label">所属自然村：</span>{{ selectedCam.village }}</div>
          <div><span class="pc-label">状态：</span>
            <span class="ct-status" :class="selectedCam.status">{{
              selectedCam.status === 'online' ? '在线' : selectedCam.status === 'offline' ? '离线' : '异常'
            }}</span>
          </div>
          <div><span class="pc-label">最后在线：</span>{{ selectedCam.lastOnlineAt }}</div>
        </div>
        <button class="pc-close" @click="selectedCam = null">关闭</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cam-page {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}
.cam-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
}
.cam-title {
  font-family: var(--font-title);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 3px;
}
.cam-stats { display: flex; gap: 28px; }
.cs-item { text-align: center; }
.cs-num {
  font-family: var(--font-title);
  font-size: 28px;
  font-weight: 700;
}
.cs-label { font-size: 13px; color: var(--color-text-secondary); }
.cs-item.online .cs-num { color: var(--color-success); }
.cs-item.offline .cs-num { color: var(--color-danger); }
.cs-item.total .cs-num { color: var(--color-water); }

.cam-body {
  flex: 1;
  display: grid;
  grid-template-columns: 200px 1fr;
  gap: 12px;
  overflow: hidden;
}
.cam-groups {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 10px;
  overflow-y: auto;
}
.cg-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.2s;
  margin-bottom: 6px;
  min-height: 52px;
}
.cg-item:hover { background: var(--color-paper-dark); }
.cg-item.active {
  background: var(--color-water);
  color: #fff;
  border-color: var(--color-water);
}
.cg-name { font-size: 15px; letter-spacing: 1px; }
.cg-count {
  background: rgba(0,0,0,0.1);
  padding: 3px 12px;
  font-size: 13px;
}
.cg-item.active .cg-count { background: rgba(255,255,255,0.2); }

.cam-grid {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 14px;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  align-content: start;
}
.cam-tile {
  background: var(--color-paper-dark);
  border: 2px solid var(--color-border);
  cursor: pointer;
  transition: all 0.2s;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cam-tile:hover { border-color: var(--color-water); transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.15); }
.cam-tile.selected { border-color: var(--color-vermilion); box-shadow: var(--shadow-lg); }
.cam-tile.offline { opacity: 0.7; }

.ct-screen {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  background: #1a1a1a;
  overflow: hidden;
  flex-shrink: 0;
}
.placeholder-video {
  width: 100%; height: 100%;
  background: linear-gradient(135deg, #2a3a4a 0%, #1a2a3a 100%);
  display: flex; align-items: center; justify-content: center;
}
.pv-inner {
  display: flex; flex-direction: column;
  align-items: center; gap: 10px;
  color: rgba(255,255,255,0.5);
}
.pv-icon { font-size: 42px; }
.pv-label { font-size: 12px; letter-spacing: 2px; }
.ct-osd {
  position: absolute;
  top: 6px; left: 8px; right: 8px;
  display: flex; justify-content: space-between;
  font-size: 12px;
  color: rgba(255,255,255,0.8);
  font-family: monospace;
}
.offline-screen, .error-screen {
  width: 100%; height: 100%;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  gap: 8px;
  color: #fff;
  font-size: 15px;
  background: #3a1a1a;
}
.error-screen { background: #2a1a2a; }
.offline-icon { font-size: 32px; }
.offline-sub { font-size: 11px; opacity: 0.7; }

.ct-info {
  padding: 10px 12px;
  background: var(--color-surface);
}
.ct-name {
  font-size: 14px;
  font-weight: 600;
  color: var(--color-ink);
}
.ct-meta {
  display: flex;
  justify-content: space-between;
  margin-top: 6px;
  font-size: 12px;
}
.ct-village { color: var(--color-text-muted); }
.ct-status { font-weight: 600; }
.ct-status.online { color: var(--color-success); }
.ct-status.offline { color: var(--color-danger); }
.ct-status.error { color: var(--color-warning); }

.empty-tip {
  grid-column: 1 / -1;
  text-align: center;
  padding: 40px;
  color: var(--color-text-muted);
}

/* 预览弹窗 */
.cam-preview {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}
.preview-card {
  background: var(--color-surface);
  width: min(960px, 92vw);
  max-height: 92vh;
  overflow-y: auto;
  border: 2px solid var(--color-border);
}
.pc-title {
  padding: 14px 20px;
  font-size: 16px;
  font-weight: 700;
  background: var(--color-paper-dark);
  border-bottom: 1px solid var(--color-border);
}
.pc-screen { padding: 16px; }
.placeholder-video.large {
  aspect-ratio: 16 / 9;
  width: 100%;
  background: linear-gradient(135deg, #2a3a4a 0%, #1a2a3a 100%);
}
.pc-info {
  padding: 16px 20px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  font-size: 13px;
  border-top: 1px solid var(--color-border);
}
.pc-label { color: var(--color-text-muted); }
.pc-close {
  width: 100%;
  padding: 12px;
  background: var(--color-border-light);
  font-size: 14px;
  transition: background 0.2s;
}
.pc-close:hover { background: var(--color-border); color: #fff; }
</style>
