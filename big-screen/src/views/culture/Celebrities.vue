<script setup>
import { computed, ref } from 'vue'
import { getArticlesByCategory } from '../../data/articles'
import { getPersonsByCategory, categoryLabels } from '../../data/persons'

const articles = getArticlesByCategory('celebrities')
const categories = ['scholar', 'filial', 'opera', 'villager']
const activeCat = ref('scholar')

const persons = computed(() => getPersonsByCategory(activeCat.value))
const catArticle = computed(() => articles.find(a => a.title.includes(activeCat.value === 'scholar' ? '耕读' : activeCat.value === 'filial' ? '孝德' : '戏曲')))

const selectedPerson = ref(null)
function selectPerson(p) {
  selectedPerson.value = p
}
</script>

<template>
  <div class="celeb-page">
    <div class="cp-tabs">
      <button
        v-for="c in categories"
        :key="c"
        class="cp-tab"
        :class="{ active: activeCat === c }"
        @click="activeCat = c; selectedPerson = null"
      >
        {{ categoryLabels[c] }}
      </button>
    </div>

    <div class="cp-body">
      <!-- 人物卡列表 -->
      <div class="person-list">
        <div
          v-for="p in persons"
          :key="p.id"
          class="person-card"
          :class="{ selected: selectedPerson?.id === p.id }"
          @click="selectPerson(p)"
        >
          <div class="pc-avatar">
            <span>{{ p.name[0] }}</span>
          </div>
          <div class="pc-info">
            <div class="pc-name">{{ p.name }}</div>
            <div class="pc-title">{{ p.title }}</div>
          </div>
        </div>
      </div>

      <!-- 人物详情 -->
      <div class="person-detail">
        <template v-if="selectedPerson">
          <div class="pd-header">
            <div class="pd-avatar-lg">{{ selectedPerson.name[0] }}</div>
            <div class="pd-name-block">
              <h2 class="pd-name">{{ selectedPerson.name }}</h2>
              <p class="pd-title">{{ selectedPerson.title }}</p>
              <span class="pd-tag">{{ categoryLabels[selectedPerson.category] }}</span>
            </div>
          </div>
          <div class="pd-section">
            <h3>生平简介</h3>
            <p>{{ selectedPerson.bio }}</p>
          </div>
          <div class="pd-section">
            <h3>主要事迹</h3>
            <p>{{ selectedPerson.deeds }}</p>
          </div>
          <div v-if="selectedPerson.works" class="pd-section">
            <h3>代表作品</h3>
            <p>{{ selectedPerson.works }}</p>
          </div>
        </template>
        <template v-else>
          <div class="cp-default">
            <div class="df-icon">人</div>
            <p>点击左侧人物卡片查看详情</p>
          </div>
        </template>
      </div>

      <!-- 相关文章 -->
      <div class="cat-article">
        <template v-if="catArticle">
          <div class="ca-title">背景</div>
          <h3 class="ca-h">{{ catArticle.title }}</h3>
          <p class="ca-sum">{{ catArticle.summary }}</p>
          <p class="ca-body">{{ catArticle.body }}</p>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.celeb-page {
  width: 100%;
  height: 100%;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow: hidden;
}
.cp-tabs {
  display: flex;
  gap: 0;
  border-bottom: 2px solid var(--color-border);
}
.cp-tab {
  padding: 12px 28px;
  font-size: 15px;
  letter-spacing: 3px;
  color: var(--color-text-secondary);
  border-bottom: 3px solid transparent;
  margin-bottom: -2px;
  transition: all 0.2s;
  font-family: var(--font-title);
}
.cp-tab:hover { color: var(--color-ink); }
.cp-tab.active {
  color: var(--color-vermilion);
  border-bottom-color: var(--color-vermilion);
  font-weight: 700;
}

.cp-body {
  flex: 1;
  display: grid;
  grid-template-columns: 280px 1fr 320px;
  gap: 14px;
  overflow: hidden;
}

.person-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow-y: auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 10px;
}
.person-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
}
.person-card:hover { background: var(--color-paper-dark); border-color: var(--color-border-light); }
.person-card.selected {
  background: var(--color-vermilion);
  color: #fff;
}
.pc-avatar {
  width: 48px; height: 48px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-gold);
  color: var(--color-vermilion);
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 700;
  flex-shrink: 0;
}
.person-card.selected .pc-avatar { background: var(--color-gold); color: #fff; }
.pc-name { font-size: 15px; font-weight: 700; }
.pc-title { font-size: 12px; color: var(--color-text-secondary); margin-top: 2px; }
.person-card.selected .pc-title { color: rgba(255,255,255,0.85); }

.person-detail {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 24px;
  overflow-y: auto;
}
.pd-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--color-border);
  margin-bottom: 16px;
}
.pd-avatar-lg {
  width: 80px; height: 80px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: var(--color-gold);
  font-family: var(--font-title);
  font-size: 42px;
  font-weight: 700;
  border: 3px solid var(--color-gold);
}
.pd-name {
  font-family: var(--font-title);
  font-size: 28px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 3px;
}
.pd-title { font-size: 14px; color: var(--color-text-secondary); margin-top: 4px; }
.pd-tag {
  display: inline-block;
  margin-top: 6px;
  padding: 2px 10px;
  background: var(--color-paper-dark);
  font-size: 12px;
  color: var(--color-text-secondary);
}
.pd-section { margin-bottom: 18px; }
.pd-section h3 {
  font-family: var(--font-title);
  font-size: 15px;
  color: var(--color-lotus);
  letter-spacing: 2px;
  margin-bottom: 8px;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--color-border-light);
}
.pd-section p {
  font-size: 14px;
  line-height: 1.9;
  text-indent: 2em;
  color: var(--color-text);
}

.cat-article {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  padding: 20px;
  overflow-y: auto;
}
.ca-title {
  font-family: var(--font-title);
  font-size: 12px;
  color: var(--color-text-muted);
  letter-spacing: 4px;
  border-bottom: 2px solid var(--color-gold);
  padding-bottom: 6px;
  margin-bottom: 10px;
}
.ca-h {
  font-family: var(--font-title);
  font-size: 18px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 2px;
  margin-bottom: 8px;
}
.ca-sum { font-size: 13px; color: var(--color-text-secondary); margin-bottom: 12px; }
.ca-body { font-size: 13px; line-height: 1.8; text-indent: 2em; color: var(--color-text); }

.cp-default {
  height: 100%;
  display: flex; flex-direction: column;
  align-items: center; justify-content: center;
  color: var(--color-text-muted);
}
.df-icon {
  width: 80px; height: 80px;
  background: var(--color-paper-dark);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-title);
  font-size: 32px;
  margin-bottom: 16px;
  border: 2px dashed var(--color-border);
}
.cp-default p { font-size: 13px; letter-spacing: 2px; }
</style>
