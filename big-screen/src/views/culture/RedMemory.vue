<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { getArticlesByCategory } from '../../data/articles'
import { getPersonsByCategory } from '../../data/persons'

const router = useRouter()
const articles = getArticlesByCategory('redmemory')
const persons = getPersonsByCategory() // 所有人物里过滤出红色相关（暂用耕读等）

const selectedId = ref(null)
const selectedArticle = ref(null)

function selectArticle(a) {
  selectedArticle.value = a
  selectedId.value = a.id
}
</script>

<template>
  <div class="red-page">
    <div class="rp-header">
      <div class="rp-title-wrap">
        <span class="rp-seal">红</span>
        <div>
          <h1 class="rp-title">红色记忆</h1>
          <p class="rp-sub">1938年 · 新昌首个农村党支部</p>
        </div>
      </div>
      <div class="rp-ornament"></div>
    </div>

    <div class="rp-body">
      <!-- 左：斗争条目 -->
      <div class="rp-left">
        <div class="section-label">斗争脉络</div>
        <div class="rp-articles">
          <div
            v-for="a in articles"
            :key="a.id"
            class="ra-card"
            :class="{ active: selectedId === a.id }"
            @click="selectArticle(a)"
          >
            <div class="ra-date">{{ a.title.split('·')[0] }}</div>
            <div class="ra-title">{{ a.title.split('·').pop() }}</div>
            <div class="ra-summary">{{ a.summary }}</div>
          </div>
        </div>

        <div class="section-label">老党员事迹</div>
        <div class="rp-placeholder">
          <div class="ph-announcement">
            <div class="ph-title">陈列室预留</div>
            <div class="ph-body">
              <p>吕氏故居拟设新昌首个农村党支部陈列室</p>
              <p class="ph-note">老党员名录及事迹待核实后录入</p>
            </div>
          </div>
        </div>
      </div>

      <!-- 右：详情 -->
      <div class="rp-right">
        <template v-if="selectedArticle">
          <div class="detail-card">
            <h2 class="dc-title">{{ selectedArticle.title }}</h2>
            <p class="dc-sub">{{ selectedArticle.subtitle }}</p>
            <div class="dc-placeholder"></div>
            <p class="dc-text">{{ selectedArticle.body }}</p>
            <div class="dc-source">出处：{{ selectedArticle.source }}</div>
            <button class="dc-btn" @click="router.push(`/detail/article/${selectedArticle.id}`)">查看完整详情 →</button>
          </div>
        </template>
        <template v-else>
          <div class="rp-default">
            <div class="seal-big">党</div>
            <p class="rp-msg">点击左侧条目查看详情</p>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.red-page {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.rp-header {
  background: linear-gradient(90deg, var(--color-vermilion) 0%, #8a2424 100%);
  color: #fff;
  padding: 20px 28px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border: 2px solid var(--color-gold);
}
.rp-title-wrap {
  display: flex;
  align-items: center;
  gap: 20px;
}
.rp-seal {
  width: 64px; height: 64px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-gold);
  color: var(--color-vermilion);
  font-family: var(--font-title);
  font-size: 36px;
  font-weight: 900;
  border: 3px solid #fff;
}
.rp-title {
  font-family: var(--font-title);
  font-size: 32px;
  font-weight: 700;
  letter-spacing: 6px;
}
.rp-sub {
  font-size: 14px;
  letter-spacing: 3px;
  margin-top: 4px;
  opacity: 0.9;
}
.rp-ornament {
  width: 120px; height: 60px;
  background: repeating-linear-gradient(45deg, var(--color-gold) 0, var(--color-gold) 4px, transparent 4px, transparent 8px);
  opacity: 0.3;
}

.rp-body {
  flex: 1;
  display: grid;
  grid-template-columns: 380px 1fr;
  gap: 16px;
  overflow: hidden;
}

.rp-left {
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
}

.section-label {
  font-family: var(--font-title);
  font-size: 17px;
  font-weight: 700;
  color: var(--color-vermilion);
  letter-spacing: 3px;
  padding-bottom: 6px;
  border-bottom: 2px solid var(--color-vermilion);
}

.rp-articles {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ra-card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 18px 18px;
  cursor: pointer;
  transition: all 0.2s;
  border-left: 4px solid transparent;
  min-height: 80px;
}
.ra-card:hover {
  border-color: var(--color-vermilion);
  border-left-color: var(--color-vermilion);
}
.ra-card.active {
  background: var(--color-vermilion);
  border-color: var(--color-vermilion);
  color: #fff;
  border-left-color: var(--color-gold);
}
.ra-date {
  font-family: var(--font-title);
  font-size: 14px;
  color: var(--color-vermilion);
  letter-spacing: 2px;
  margin-bottom: 3px;
}
.ra-card.active .ra-date { color: var(--color-gold); }
.ra-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 5px;
}
.ra-summary {
  font-size: 13px;
  line-height: 1.6;
  opacity: 0.85;
}

.rp-placeholder { }
.ph-announcement {
  background: var(--color-paper-dark);
  border: 1px dashed var(--color-vermilion);
  padding: 16px;
}
.ph-title {
  font-family: var(--font-title);
  font-size: 15px;
  color: var(--color-vermilion);
  font-weight: 700;
  margin-bottom: 8px;
  letter-spacing: 2px;
}
.ph-body p { font-size: 13px; line-height: 1.7; color: var(--color-text-secondary); }
.ph-note { font-size: 12px !important; color: var(--color-text-muted) !important; font-style: italic; }

.rp-right {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  overflow-y: auto;
}
.detail-card { padding: 32px 36px; }
.dc-title {
  font-family: var(--font-title);
  font-size: 28px;
  font-weight: 700;
  color: var(--color-vermilion);
  letter-spacing: 3px;
}
.dc-sub {
  font-size: 15px;
  color: var(--color-text-secondary);
  margin-top: 7px;
  margin-bottom: 18px;
}
.dc-placeholder {
  width: 100%; height: 240px;
  background: linear-gradient(135deg, #a83232 0%, #8a2424 100%);
  margin-bottom: 18px;
  display: flex; align-items: center; justify-content: center;
  color: var(--color-gold);
  font-family: var(--font-title);
  font-size: 26px;
  letter-spacing: 8px;
}
.dc-text {
  font-size: 16px;
  line-height: 2;
  text-indent: 2em;
  color: var(--color-text);
}
.dc-source {
  font-size: 13px;
  color: var(--color-text-muted);
  margin-top: 18px;
  text-align: right;
}
.dc-btn {
  margin-top: 18px;
  padding: 14px 28px;
  background: var(--color-vermilion);
  color: #fff;
  font-size: 16px;
  letter-spacing: 2px;
  transition: all 0.2s;
}
.dc-btn:hover { background: #8a2424; }

.rp-default {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 20px;
}
.seal-big {
  width: 120px; height: 120px;
  background: var(--color-vermilion);
  color: var(--color-gold);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-title);
  font-size: 72px;
  font-weight: 900;
  border: 4px solid var(--color-gold);
}
.rp-msg {
  font-size: 14px;
  color: var(--color-text-muted);
  letter-spacing: 2px;
}
</style>
