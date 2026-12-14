<script setup>
import { ref, onMounted } from 'vue'
import VillageMap from '../components/VillageMap.vue'
import { contentApi } from '@/services/content'
import * as mockRun from '../data/run'
import { useRouter } from 'vue-router'

const router = useRouter()
const homeConfig = ref({ siteTitle: '藕溪八百年 · 一脉藕岸村' })
const homeStats = ref([])
const homeTimeline = ref([])
const points = ref([])

async function load() {
  const home = await contentApi.home()
  homeConfig.value = home.config || mockRun.homeConfig || {}
  homeStats.value = home.stats?.length ? home.stats : (mockRun.homeStats || [])
  homeTimeline.value = home.timeline?.length ? home.timeline : (mockRun.homeTimeline || [])
  points.value = await contentApi.points()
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
      <div class="frame-card map-frame">
        <div class="frame-outer">
          <div class="frame-inner">
            <!-- 顶部横幅题签 -->
            <div class="banner">
              <span class="banner-ornament">◆</span>
              <span class="banner-text">村 域 地 图</span>
              <span class="banner-ornament">◆</span>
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
    </div>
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
  top: 16px;
  right: 16px;
  width: 68px; height: 68px;
  font-size: 16px;
  gap: 4px;
}
.seal-map span:first-child { font-size: 18px; letter-spacing: 2px; }
.seal-map span:last-child { font-size: 20px; font-weight: 900; }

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
  width: 32px; height: 32px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 16px;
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
  font-size: 38px;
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
</style>
