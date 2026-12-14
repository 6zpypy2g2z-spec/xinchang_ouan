<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import VillageMap from '../components/VillageMap.vue'
import { contentApi } from '@/services/content'
import * as mockRun from '../data/run'
import { useRouter } from 'vue-router'

const router = useRouter()
const homeConfig = ref({ siteTitle: '藕溪八百年 · 一脉藕岸村' })
const homeStats = ref([])
const homeTimeline = ref([])
const points = ref([])
const showMapModal = ref(false)
const cameras = ref([])
const events = ref([])

function openMap() { showMapModal.value = true }
function closeMap() { showMapModal.value = false }
function onModalPointClick(p) {
  showMapModal.value = false
  setTimeout(() => onMapPointClick(p), 120)
}
function onEsc(e) { if (e.key === 'Escape') closeMap() }
onMounted(() => document.addEventListener('keydown', onEsc))
onUnmounted(() => document.removeEventListener('keydown', onEsc))

async function load() {
  const home = await contentApi.home()
  homeConfig.value = home.config || mockRun.homeConfig || {}
  homeStats.value = home.stats?.length ? home.stats : (mockRun.homeStats || [])
  homeTimeline.value = home.timeline?.length ? home.timeline : (mockRun.homeTimeline || [])
  points.value = await contentApi.points()
  cameras.value = mockRun.cameras || []
  events.value = mockRun.events || []
}
onMounted(load)

function onMapPointClick(p) {
  if (p.ref_article_id) router.push(`/detail/article/${p.ref_article_id}`)
  else if (p.refArticleId) router.push(`/detail/article/${p.refArticleId}`)
  else if (p.type === 'camera') router.push('/ops/camera')
  else if (p.type === 'parking') router.push('/ops/parking')
}

const activeEra = ref(0)
</script>

<template>
  <div class="home-page">
    <!-- ===== 左主区：地图 ===== -->
    <div class="main-area">
      <!-- 地图卡片 · 装裱 -->
      <div class="frame-card map-frame clickable" @click="openMap">
        <div class="frame-outer">
          <div class="frame-inner">
            <!-- 顶部横幅题签 -->
            <div class="banner">
              <span class="banner-ornament">◆</span>
              <span class="banner-text">村 域 地 图</span>
              <span class="banner-ornament">◆</span>
              <span class="map-hint">点击放大 ▸</span>
            </div>
            <div class="map-stage">
              <VillageMap @point-click="onMapPointClick" />
              <!-- 右上印章 -->
              <div class="seal seal-map">
                <span>藕岸村</span>
                <span>印</span>
              </div>
              <!-- 下方注释 -->
              <div class="caption">
                <span class="cap-line"></span>
                <span class="cap-text">标注 自然村 · 文物点 · 设施点位</span>
                <span class="cap-line"></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部：今日概览信息条 -->
      <div class="today-bar">
        <div class="tb-item">
          <span class="tb-mark">◆</span>
          <span class="tb-label">今日浏览</span>
          <span class="tb-value">128</span>
          <span class="tb-unit">人次</span>
        </div>
        <div class="tb-divider"></div>
        <div class="tb-item">
          <span class="tb-mark ok">●</span>
          <span class="tb-label">设备在线</span>
          <span class="tb-value">8</span>
          <span class="tb-unit">/ 9</span>
        </div>
        <div class="tb-divider"></div>
        <div class="tb-item">
          <span class="tb-mark warn">▲</span>
          <span class="tb-label">待处理</span>
          <span class="tb-value">3</span>
          <span class="tb-unit">条</span>
        </div>
        <div class="tb-divider"></div>
        <div class="tb-item">
          <span class="tb-mark">◆</span>
          <span class="tb-label">节气</span>
          <span class="tb-value">大雪</span>
        </div>
        <div class="tb-divider"></div>
        <div class="tb-poem">
          <span class="tp-quote">「</span>
          <span class="tp-text">梅须逊雪三分白，雪却输梅一段香</span>
          <span class="tp-quote">」</span>
          <span class="tp-src">—— 卢钺《雪梅》</span>
        </div>
      </div>
    </div>

    <!-- ===== 右侧信息区 ===== -->
    <div class="side-area">
      <!-- 数字编录 -->
      <div class="frame-card stats-frame">
        <div class="card-head">
          <span class="ch-mark">数</span>
          <div class="head-text">
            <div class="head-title">村情数录</div>
            <div class="head-sub">Village Statistics</div>
          </div>
        </div>
        <div class="stats-matrix">
          <div v-for="(s, i) in homeStats" :key="s.label" class="stat-unit" :style="{ animationDelay: i * 0.05 + 's' }">
            <div class="su-num">
              <span class="su-digit">{{ s.value }}</span>
              <span class="su-unit">{{ s.unit }}</span>
            </div>
            <div class="su-label">{{ s.label }}</div>
            <span class="su-seal">印</span>
          </div>
        </div>
      </div>

      <!-- 编年脉络 -->
      <div class="frame-card timeline-frame">
        <div class="card-head">
          <span class="ch-mark">史</span>
          <div class="head-text">
            <div class="head-title">编年脉络</div>
            <div class="head-sub">Chronicle</div>
          </div>
        </div>
        <div class="chronicle">
          <div
            v-for="(t, i) in homeTimeline"
            :key="i"
            class="tc-row"
            :class="{ current: i === activeEra }"
            @click="activeEra = i"
          >
            <div class="tc-era">
              <span class="era-text">{{ t.era }}</span>
            </div>
            <div class="tc-vert"></div>
            <div class="tc-body">
              <div class="tc-event">{{ t.event }}</div>
              <div class="tc-desc">{{ t.description || t.desc }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 匾额入口 -->
      <div class="frame-card entry-frame">
        <div class="card-head">
          <span class="ch-mark">入</span>
          <div class="head-text">
            <div class="head-title">便捷入口</div>
            <div class="head-sub">Quick Access</div>
          </div>
        </div>
        <div class="plaque-row">
          <button class="plaque-btn p1" @click="$router.push('/culture/heritage')">
            <span class="pb-top">古 村 溯 源</span>
            <span class="pb-bot">探访千年聚落</span>
          </button>
          <button class="plaque-btn p2" @click="$router.push('/culture/architecture')">
            <span class="pb-top">古 建 寻 踪</span>
            <span class="pb-bot">寻觅台门庙宇</span>
          </button>
          <button class="plaque-btn p3" @click="$router.push('/culture/redmemory')">
            <span class="pb-top">红 色 记 忆</span>
            <span class="pb-bot">传承斗争精神</span>
          </button>
          <button class="plaque-btn p4" @click="$router.push('/ops/events')">
            <span class="pb-top">运 行 事 务</span>
            <span class="pb-bot">巡查村内运行</span>
          </button>
        </div>
      </div>

      <!-- 运行概览 -->
      <div class="frame-card ops-frame">
        <div class="card-head">
          <span class="ch-mark">运</span>
          <div class="head-text">
            <div class="head-title">乡村运行</div>
            <div class="head-sub">Village Operation</div>
          </div>
          <button class="head-more" @click="$router.push('/ops/camera')">查看全部 ▸</button>
        </div>
        <div class="ops-body">
          <!-- 左：摄像头 2×2 缩略图 -->
          <div class="ops-cameras">
            <div
              v-for="(cam, i) in cameras.slice(0, 4)"
              :key="cam.id"
              class="ocam"
              :class="{ offline: cam.status !== 'online' }"
              @click="$router.push('/ops/camera')"
            >
              <div class="ocam-screen">
                <div class="ocam-scan"></div>
                <div class="ocam-osd">
                  <span>{{ cam.name }}</span>
                  <span class="ocam-status" :class="cam.status">{{ cam.status === 'online' ? '● LIVE' : '○ 离线' }}</span>
                </div>
              </div>
              <div class="ocam-cap">{{ cam.village || '藕岸村' }}</div>
            </div>
          </div>
          <!-- 右：设备状态 + 事件列表 -->
          <div class="ops-right">
            <div class="ops-status">
              <div class="os-row">
                <span class="os-label">摄像头</span>
                <span class="os-val"><b>8</b>/9</span>
              </div>
              <div class="os-row">
                <span class="os-label">停车泊位</span>
                <span class="os-val"><b>42</b>/60</span>
              </div>
              <div class="os-row">
                <span class="os-label">无人机</span>
                <span class="os-val ok">● 在线</span>
              </div>
            </div>
            <div class="ops-alerts">
              <div class="oa-title">
                <span>今日事件</span>
                <span class="oa-count">{{ events.length }}</span>
              </div>
              <div class="oa-list">
                <div
                  v-for="e in events.slice(0, 3)"
                  :key="e.id"
                  class="oa-item"
                  :class="e.level"
                  @click="$router.push('/ops/events')"
                >
                  <span class="oa-tag">{{ e.type }}</span>
                  <span class="oa-text">{{ e.title }}</span>
                  <span class="oa-time">{{ e.time }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== 地图全屏弹窗 ===== -->
    <Teleport to="body">
      <div
        v-if="showMapModal"
        class="map-modal"
        @click.self="closeMap"
      >
        <div class="modal-card">
          <div class="modal-banner">
            <span class="mb-line"></span>
            <span class="mb-title">村 域 地 图 · 全 景</span>
            <span class="mb-line"></span>
            <button class="modal-close" @click="closeMap">✕ 关闭</button>
          </div>
          <div class="modal-body">
            <VillageMap :scale="1.4" @point-click="onModalPointClick" />
          </div>
          <div class="modal-foot">
            <span class="mf-text">点击地图上的点位 · 可跳转对应详情页</span>
            <span class="mf-keys">ESC / 点击空白处关闭</span>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
/* ========== 背景 ========== */
.home-page {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 1fr 480px;
  gap: 20px;
  padding: 18px;
  overflow: hidden;
  background:
    repeating-linear-gradient(45deg, transparent 0 40px, rgba(180,150,100,0.03) 40px 41px),
    linear-gradient(180deg, #f6f1e6 0%, #efe8d7 50%, #eae2cd 100%);
  position: relative;
}
/* 四角回纹装饰 */
.home-page::before, .home-page::after {
  content: '';
  position: absolute;
  width: 60px; height: 60px;
  pointer-events: none;
  opacity: 0.25;
}
.home-page::before { top: 10px; left: 10px; border-top: 3px solid var(--color-gold); border-left: 3px solid var(--color-gold); }
.home-page::after { bottom: 10px; right: 10px; border-bottom: 3px solid var(--color-gold); border-right: 3px solid var(--color-gold); }

/* ========== 通用卡片框 ========== */
.frame-card {
  background: #fdfbf3;
  border: 1px solid var(--color-border);
  box-shadow: 2px 2px 0 rgba(44,40,37,0.05);
  position: relative;
}
/* 装裱角 */
.frame-card::before, .frame-card::after {
  content: '';
  position: absolute;
  width: 16px; height: 16px;
  border: 1px solid var(--color-gold);
  pointer-events: none;
  opacity: 0.7;
}
.frame-card::before { top: 4px; left: 4px; border-right: none; border-bottom: none; }
.frame-card::after { bottom: 4px; right: 4px; border-left: none; border-top: none; }
.frame-card > .frame-outer {
  padding: 10px;
}
.frame-card > .frame-outer > .frame-inner {
  border: 1px solid var(--color-border);
  padding: 0;
  position: relative;
}

/* ========== 布局 ========== */
.main-area {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.side-area {
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
}
.side-area .frame-card {
  background: #fdfbf3;
}

/* ========== 地图卡 ========== */
.map-frame { flex: 1; }
.banner {
  height: 44px;
  background: linear-gradient(180deg, #e8dfc8 0%, #dcd2bb 100%);
  color: var(--color-ink);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  font-family: var(--font-title);
  border-bottom: 1px solid var(--color-gold);
}
.banner-ornament {
  font-size: 13px;
  color: var(--color-vermilion);
}
.banner-text {
  font-size: 22px;
  letter-spacing: 14px;
  padding-left: 14px;
  font-weight: 700;
  color: var(--color-ink);
}
.map-stage {
  position: relative;
  padding: 10px;
  background: #fdfbf3;
  min-height: 0;
}
.map-stage :deep(svg) {
  width: 100%;
  height: auto;
  display: block;
}
/* 印章 */
.seal {
  position: absolute;
  font-family: var(--font-title);
  background: var(--color-vermilion);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  line-height: 1;
  transform: rotate(-5deg);
  opacity: 0.85;
  box-shadow: inset 0 0 0 2px rgba(255,255,255,0.3);
}
.seal-map {
  top: 14px;
  right: 14px;
  width: 54px; height: 54px;
  font-size: 14px;
  gap: 2px;
}
.seal-map span:first-child { font-size: 15px; letter-spacing: 1px; }
.seal-map span:last-child { font-size: 16px; font-weight: 900; }

/* 底部注释 */
.caption {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 10px;
  background: var(--color-paper-dark);
  font-size: 11px;
  color: var(--color-ink-light);
  letter-spacing: 2px;
}
.cap-line { flex: 1; height: 1px; background: var(--color-border); }

/* ========== 卡头（共通） ========== */
.card-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  background: linear-gradient(180deg, #e8dfc8 0%, #ddd2ba 100%);
  color: var(--color-ink);
  border-bottom: 1px solid var(--color-gold);
  position: relative;
}
.ch-mark {
  width: 26px; height: 26px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}
.head-text { flex: 1; min-width: 0; }
.head-title {
  font-family: var(--font-title);
  font-size: 17px;
  letter-spacing: 4px;
  font-weight: 700;
  color: var(--color-ink);
}
.head-sub {
  font-size: 10px;
  color: var(--color-gold);
  letter-spacing: 2px;
  margin-top: 1px;
  opacity: 0.85;
}

/* ========== 数字编录 ========== */
.stats-frame .frame-outer { padding: 0; }
.stats-frame .frame-outer .frame-inner { border: none; padding: 0; }
.stats-matrix {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0;
  border-top: 1px solid var(--color-border);
  border-left: 1px solid var(--color-border);
}
.stat-unit {
  position: relative;
  padding: 16px 12px 14px;
  text-align: center;
  background: #fdfbf3;
  border-right: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
  transition: background 0.2s;
  animation: unitIn 0.4s ease both;
}
@keyframes unitIn {
  from { opacity: 0; transform: scale(0.92); }
  to { opacity: 1; transform: scale(1); }
}
.stat-unit:hover { background: rgba(201,168,76,0.08); }
.su-num {
  display: flex;
  align-items: baseline;
  justify-content: center;
  gap: 2px;
}
.su-digit {
  font-family: var(--font-title);
  font-size: 34px;
  font-weight: 900;
  color: var(--color-vermilion);
  line-height: 1;
  letter-spacing: -1px;
}
.su-unit {
  font-size: 13px;
  color: var(--color-gold);
  font-weight: 600;
  letter-spacing: 1px;
}
.su-label {
  font-size: 12px;
  color: var(--color-ink-light);
  letter-spacing: 3px;
  margin-top: 6px;
}
.su-seal {
  position: absolute;
  bottom: 6px;
  right: 8px;
  width: 16px; height: 16px;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 10px;
  display: flex; align-items: center; justify-content: center;
  opacity: 0.5;
}

/* ========== 编年脉络 ========== */
.timeline-frame .frame-outer { padding: 0; }
.timeline-frame .frame-outer .frame-inner { border: none; padding: 0; }
.chronicle {
  padding: 4px 0;
  background: #fdfbf3;
}
.tc-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 10px 12px;
  cursor: pointer;
  transition: background 0.2s;
  position: relative;
}
.tc-row:hover { background: rgba(201,168,76,0.06); }
.tc-row.current { background: rgba(168,50,50,0.06); }
.tc-era {
  flex-shrink: 0;
  width: 70px;
  text-align: center;
  padding: 5px 4px;
  background: #e8dfc8;
  color: var(--color-ink);
  border: 1px solid var(--color-border);
  position: relative;
}
.tc-row.current .tc-era {
  background: var(--color-vermilion);
  color: #fff;
  border-color: var(--color-vermilion);
}
.era-text {
  font-family: var(--font-title);
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
}
.tc-vert {
  position: absolute;
  left: 85px;
  top: 0;
  width: 1px;
  height: 100%;
  background: var(--color-border);
  z-index: 0;
}
.tc-row:last-child .tc-vert { height: 50%; }
.tc-body { flex: 1; min-width: 0; padding-left: 4px; position: relative; z-index: 1; }
.tc-event {
  font-family: var(--font-title);
  font-size: 15px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 2px;
}
.tc-desc {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  line-height: 1.7;
}

/* ========== 匾额入口 ========== */
.entry-frame .frame-outer { padding: 0; }
.entry-frame .frame-outer .frame-inner { border: none; padding: 10px; background: #fdfbf3; }
.plaque-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
}
.plaque-btn {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 14px 8px;
  border: 1px solid var(--color-border);
  cursor: pointer;
  font-family: var(--font-title);
  transition: all 0.25s;
  background: #fdfbf3;
  color: var(--color-ink);
  overflow: hidden;
}
.plaque-btn:hover {
  transform: translateY(-2px);
  border-color: var(--color-gold);
  box-shadow: 0 4px 0 var(--color-gold);
}
.plaque-btn.p1 { border-color: var(--color-lotus); color: var(--color-lotus); }
.plaque-btn.p2 { border-color: var(--color-ochre); color: var(--color-ochre); }
.plaque-btn.p3 { border-color: var(--color-vermilion); color: var(--color-vermilion); }
.plaque-btn.p4 { border-color: var(--color-water); color: var(--color-water); }
.plaque-btn:hover.p1 { background: var(--color-lotus); color: #fff; }
.plaque-btn:hover.p2 { background: var(--color-ochre); color: #fff; }
.plaque-btn:hover.p3 { background: var(--color-vermilion); color: #fff; }
.plaque-btn:hover.p4 { background: var(--color-water); color: #fff; }

.pb-top {
  font-size: 17px;
  font-weight: 900;
  letter-spacing: 4px;
}
.pb-bot {
  font-size: 11px;
  letter-spacing: 2px;
  font-family: var(--font-body);
  opacity: 0.7;
}
.plaque-btn:hover .pb-bot { opacity: 1; }

/* ========== 响应式 ========== */
@media (max-width: 1400px) {
  .home-page { grid-template-columns: 1fr 420px; padding: 12px; gap: 12px; }
  .banner-text { font-size: 18px; letter-spacing: 10px; }
  .su-digit { font-size: 32px; }
}

/* ========== 地图点击态 ========== */
.map-frame.clickable {
  cursor: pointer;
  transition: box-shadow 0.25s, transform 0.25s;
}
.map-frame.clickable:hover {
  box-shadow: 0 6px 24px rgba(168,50,50,0.18);
}
.map-frame.clickable:active { transform: scale(0.995); }
.map-hint {
  margin-left: auto;
  font-size: 12px;
  color: var(--color-gold);
  letter-spacing: 3px;
  padding: 4px 12px;
  border: 1px solid var(--color-gold);
  background: rgba(255,255,255,0.4);
}

/* ========== 地图弹窗 ========== */
.map-modal {
  position: fixed;
  inset: 0;
  background: rgba(20,18,15,0.75);
  backdrop-filter: blur(4px);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: modalFade 0.2s ease;
}
@keyframes modalFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
.modal-card {
  width: min(1200px, 94vw);
  height: min(800px, 92vh);
  background: #fdfbf3;
  border: 2px solid var(--color-gold);
  box-shadow: 0 20px 60px rgba(0,0,0,0.4), inset 0 0 0 6px #fdfbf3, inset 0 0 0 7px var(--color-gold);
  display: flex;
  flex-direction: column;
  animation: modalIn 0.25s ease;
}
@keyframes modalIn {
  from { transform: scale(0.94); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
.modal-banner {
  height: 56px;
  flex-shrink: 0;
  background: linear-gradient(180deg, #e8dfc8 0%, #dcd2bb 100%);
  border-bottom: 2px solid var(--color-gold);
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 0 16px;
}
.mb-line { flex: 1; height: 1px; background: var(--color-gold); }
.mb-title {
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 12px;
  color: var(--color-ink);
}
.modal-close {
  padding: 8px 20px;
  border: 1px solid var(--color-vermilion);
  background: transparent;
  color: var(--color-vermilion);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  letter-spacing: 2px;
  font-family: var(--font-title);
}
.modal-close:hover {
  background: var(--color-vermilion);
  color: #fff;
}
.modal-body {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 18px;
  overflow: hidden;
}
.modal-body :deep(.village-map) {
  max-width: 100%;
  max-height: 100%;
}
.modal-foot {
  height: 40px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 18px;
  border-top: 1px solid var(--color-border);
  background: #f4efe2;
  font-size: 12px;
  color: var(--color-text-muted);
  letter-spacing: 2px;
}
.mf-keys { opacity: 0.6; }

/* ========== 今日概览信息条 ========== */
.today-bar {
  height: 58px;
  margin-top: 14px;
  background: linear-gradient(90deg, #f4efe2 0%, #f8f3e8 50%, #f4efe2 100%);
  border: 1px solid var(--color-border);
  border-top: 2px solid var(--color-gold);
  display: flex;
  align-items: center;
  padding: 0 18px;
  gap: 18px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
}
.tb-item {
  display: flex;
  align-items: baseline;
  gap: 6px;
  white-space: nowrap;
}
.tb-mark {
  color: var(--color-gold);
  font-size: 10px;
  margin-right: 2px;
}
.tb-mark.ok { color: var(--color-success); }
.tb-mark.warn { color: var(--color-warning); }
.tb-label {
  font-size: 12px;
  color: var(--color-text-secondary);
  letter-spacing: 2px;
}
.tb-value {
  font-family: var(--font-title);
  font-size: 20px;
  font-weight: 700;
  color: var(--color-vermilion);
  line-height: 1;
}
.tb-unit {
  font-size: 11px;
  color: var(--color-text-muted);
  letter-spacing: 1px;
}
.tb-divider {
  width: 1px;
  height: 24px;
  background: linear-gradient(180deg, transparent, var(--color-border) 30%, var(--color-border) 70%, transparent);
}
.tb-poem {
  flex: 1;
  display: flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 6px;
  overflow: hidden;
}
.tp-quote {
  font-family: var(--font-title);
  font-size: 16px;
  color: var(--color-gold);
  opacity: 0.7;
}
.tp-text {
  font-family: var(--font-title);
  font-size: 14px;
  font-weight: 500;
  color: var(--color-ink);
  letter-spacing: 2px;
}
.tp-src {
  font-size: 11px;
  color: var(--color-text-muted);
  letter-spacing: 1px;
  margin-left: 8px;
}

/* ========== 运行概览 ========== */
.head-more {
  margin-left: auto;
  font-size: 12px;
  color: var(--color-vermilion);
  background: transparent;
  border: 1px solid var(--color-vermilion);
  padding: 4px 12px;
  cursor: pointer;
  letter-spacing: 1px;
  font-family: inherit;
  transition: all 0.18s;
}
.head-more:hover {
  background: var(--color-vermilion);
  color: #fff;
}
.ops-frame .head-more { margin-top: 0; }

.ops-body {
  display: flex;
  gap: 12px;
  padding: 12px;
}
.ops-cameras {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
  min-width: 0;
}
.ocam {
  cursor: pointer;
  transition: transform 0.2s;
}
.ocam:hover { transform: translateY(-2px); }
.ocam-screen {
  position: relative;
  width: 100%;
  aspect-ratio: 16/10;
  background: #1a2a2a;
  border: 1px solid #3a4a4a;
  overflow: hidden;
}
.ocam-screen::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    linear-gradient(135deg, rgba(168,200,180,0.25) 0%, transparent 50%),
    linear-gradient(315deg, rgba(139,168,184,0.2) 0%, transparent 50%);
}
.ocam-scan {
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
  animation: scanMove 3s linear infinite;
}
@keyframes scanMove {
  0% { top: 0; }
  100% { top: 100%; }
}
.ocam-osd {
  position: absolute;
  left: 6px; right: 6px; bottom: 4px;
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: rgba(255,255,255,0.85);
  font-family: monospace;
  text-shadow: 0 1px 2px rgba(0,0,0,0.6);
}
.ocam-status.live { color: #5ec85e; }
.ocam-status.offline { color: #c85e5e; }
.ocam.offline .ocam-screen {
  background: #2a2020;
  opacity: 0.7;
}
.ocam-cap {
  font-size: 11px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  letter-spacing: 1px;
  text-align: center;
}

.ops-right {
  width: 180px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ops-status {
  background: #f8f3e8;
  border: 1px solid var(--color-border);
  padding: 10px 12px;
}
.os-row {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: 12px;
  padding: 3px 0;
  letter-spacing: 1px;
}
.os-label { color: var(--color-text-secondary); }
.os-val {
  font-family: var(--font-title);
  color: var(--color-ink);
  font-weight: 600;
}
.os-val b { color: var(--color-vermilion); font-weight: 700; }
.os-val.ok { color: var(--color-success); }

.ops-alerts {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.oa-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--color-text-secondary);
  letter-spacing: 2px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 6px;
}
.oa-count {
  font-family: var(--font-title);
  background: var(--color-vermilion);
  color: #fff;
  font-size: 11px;
  padding: 1px 8px;
  letter-spacing: 0;
}
.oa-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow: hidden;
}
.oa-item {
  display: grid;
  grid-template-columns: 36px 1fr 38px;
  gap: 6px;
  align-items: center;
  padding: 5px 6px;
  font-size: 11px;
  cursor: pointer;
  transition: background 0.18s;
  border-left: 2px solid transparent;
}
.oa-item:hover { background: rgba(201,168,76,0.08); }
.oa-item.warn { border-left-color: var(--color-warning); }
.oa-item.info { border-left-color: var(--color-water); }
.oa-item.danger { border-left-color: var(--color-danger); }
.oa-tag {
  text-align: center;
  font-size: 10px;
  padding: 1px 0;
  border: 1px solid var(--color-border);
  color: var(--color-text-secondary);
  letter-spacing: 1px;
}
.oa-item.warn .oa-tag { border-color: var(--color-warning); color: var(--color-warning); }
.oa-item.info .oa-tag { border-color: var(--color-water); color: var(--color-water); }
.oa-item.danger .oa-tag { border-color: var(--color-danger); color: var(--color-danger); }
.oa-text {
  color: var(--color-ink);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.oa-time {
  color: var(--color-text-muted);
  font-family: monospace;
  font-size: 10px;
  text-align: right;
}
</style>
