<script setup>
import { computed, ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { contentApi } from '@/services/content'
import * as mockCats from '@/data/categories'
import * as mockArts from '@/data/articles'

const route = useRoute()
const router = useRouter()

const props = defineProps({
  categoryCode: { type: String, required: true },
  subTitle: { type: String, default: '' }
})

const category = ref(null)
const articles = ref([])
const selectedId = ref(null)

async function load() {
  try {
    const cats = await contentApi.categories()
    category.value = cats.find(c => c.code === props.categoryCode)
  } catch {}
  if (!category.value) category.value = (mockCats.categories || []).find(c => c.code === props.categoryCode)

  articles.value = await contentApi.articles(props.categoryCode)
  if (!articles.value?.length) {
    articles.value = (mockArts.getArticlesByCategory?.(props.categoryCode)) || []
  }

  // 自动选中第一条 — 避免右侧空白
  if (articles.value?.length && !selectedId.value) {
    selectedId.value = articles.value[0].id
  }
}

onMounted(load)
watch(() => props.categoryCode, () => {
  selectedId.value = null  // 切换栏目时重置，load 里再选第一条
  load()
})
const selectedArticle = computed(() => {
  if (!selectedId.value) return null
  return articles.value.find(a => a.id === selectedId.value)
})

function selectArticle(id) {
  selectedId.value = selectedId.value === id ? null : id
}

function goDetail(id) {
  router.push(`/detail/article/${id}`)
}

// 判断 body 是否为富文本 HTML
function isHtml(str) {
  return typeof str === 'string' && /<[a-z][\s\S]*>/i.test(str)
}

// 把相对路径 URL 补成全路径
function fixImgUrl(url) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return url
}
</script>

<template>
  <div class="culture-page">
    <!-- 左侧：条目列表 -->
    <div class="cp-list">
      <div class="cp-header">
        <span class="title-bar"></span>
        <h2 class="cp-title">{{ category?.name }}</h2>
        <span v-if="subTitle" class="cp-sub">{{ subTitle }}</span>
      </div>
      <div class="cp-entries">
        <div
          v-for="a in articles"
          :key="a.id"
          class="entry-card"
          :class="{ selected: selectedId === a.id }"
          @click="selectArticle(a.id)"
        >
          <div class="ec-order">{{ String(a.sort).padStart(2, '0') }}</div>
          <div class="ec-body">
            <div class="ec-title-row">
              <div class="ec-title">{{ a.title }}</div>
              <span v-if="a.video_url" class="ec-video-tag" title="含视频">▶</span>
            </div>
            <div class="ec-subtitle">{{ a.subtitle }}</div>
            <div class="ec-summary">{{ a.summary }}</div>
          </div>
          <div class="ec-arrow">›</div>
        </div>
        <div v-if="!articles.length" class="empty-list">暂无条目</div>
      </div>
    </div>

    <!-- 右侧：详情预览 -->
    <div class="cp-detail">
      <template v-if="selectedArticle">
        <!-- 大图横幅 -->
        <div class="detail-hero" v-if="selectedArticle.photo_old || selectedArticle.photo_new">
          <img
            v-if="selectedArticle.photo_new"
            :src="fixImgUrl(selectedArticle.photo_new)"
            class="hero-img"
          />
          <img
            v-else
            :src="fixImgUrl(selectedArticle.photo_old)"
            class="hero-img"
          />
          <div class="hero-caption">{{ selectedArticle.title }}</div>
          <span v-if="selectedArticle.photo_old && selectedArticle.photo_new" class="hero-badge">复建后</span>
        </div>

        <div class="detail-body-wrap">
          <!-- 标题区 -->
          <div class="detail-header">
            <div class="dh-seal">印</div>
            <div class="dh-text">
              <h3 class="d-title">{{ selectedArticle.title }}</h3>
              <p v-if="selectedArticle.subtitle" class="d-subtitle">{{ selectedArticle.subtitle }}</p>
              <div class="d-meta" v-if="selectedArticle.build_year || selectedArticle.structure || selectedArticle.location?.village">
                <span v-if="selectedArticle.build_year" class="dm-item">
                  <span class="dm-ic">年</span>{{ selectedArticle.build_year }}
                </span>
                <span v-if="selectedArticle.structure" class="dm-item">
                  <span class="dm-ic">构</span>{{ selectedArticle.structure }}
                </span>
                <span v-if="selectedArticle.location?.village" class="dm-item">
                  <span class="dm-ic">址</span>{{ selectedArticle.location.village }}
                </span>
              </div>
            </div>
            <button class="d-full-btn" @click="goDetail(selectedArticle.id)">
              <span>全文</span><span class="arrow">→</span>
            </button>
          </div>

          <!-- 内容区 -->
          <div class="detail-body">
            <!-- 原址/复建对比小图 -->
            <div v-if="selectedArticle.photo_old && selectedArticle.photo_new" class="d-compare">
              <div class="dc-item">
                <img :src="fixImgUrl(selectedArticle.photo_old)" />
                <div class="dc-label">原址旧影</div>
              </div>
              <div class="dc-vs">→</div>
              <div class="dc-item">
                <img :src="fixImgUrl(selectedArticle.photo_new)" />
                <div class="dc-label">复建新貌</div>
              </div>
            </div>

            <!-- 正文：富文本 / 纯文本 -->
            <div class="d-text rich-text">
              <template v-if="isHtml(selectedArticle.body)">
                <div v-html="selectedArticle.body"></div>
              </template>
              <template v-else>
                <p>{{ selectedArticle.body }}</p>
              </template>
            </div>

            <!-- 楹联：中堂样式 -->
            <div v-if="selectedArticle.couplet" class="d-couplet">
              <div class="couplet-scroll">
                <div class="couplet-text">{{ selectedArticle.couplet }}</div>
              </div>
              <div class="couplet-source" v-if="selectedArticle.source">{{ selectedArticle.source }}</div>
            </div>
            <div v-else-if="selectedArticle.source" class="d-source">出 处 · {{ selectedArticle.source }}</div>
          </div>
        </div>
      </template>

      <template v-else>
        <div class="cp-empty">
          <!-- 栏目卡头 -->
          <div class="welcome-header">
            <div class="welcome-seal">藕</div>
            <div class="welcome-text">
              <h1 class="welcome-title">{{ category?.name || '文化记忆' }}</h1>
              <p class="welcome-sub">{{ articles.length }} 条 · 择左栏条目详览</p>
            </div>
          </div>
          <!-- 条目总览卡片 -->
          <div class="welcome-cards">
            <div
              v-for="a in articles"
              :key="a.id"
              class="wc-item"
              @click="selectArticle(a.id)"
            >
              <div class="wc-num">{{ String(a.sort).padStart(2,'0') }}</div>
              <div class="wc-body">
                <div class="wc-title">{{ a.title }}</div>
                <div class="wc-summary">{{ a.summary }}</div>
              </div>
              <div class="wc-go">阅 →</div>
            </div>
          </div>
          <div class="welcome-tip">👆 左栏点击任意条目，右侧即时展示详情</div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.culture-page {
  width: 100%;
  height: 100%;
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 16px;
  padding: 16px;
}

/* ===== 左侧列表 ===== */
.cp-list {
  display: flex;
  flex-direction: column;
  background: #fdfbf3;
  border: 1px solid var(--color-border);
  overflow: hidden;
  position: relative;
}
.cp-list::before, .cp-list::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1px solid var(--color-gold);
  pointer-events: none;
}
.cp-list::before { top: 3px; left: 3px; border-right: none; border-bottom: none; }
.cp-list::after { bottom: 3px; right: 3px; border-left: none; border-top: none; }

.cp-header {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 18px 22px;
  border-bottom: 1px solid var(--color-border);
  background: linear-gradient(180deg, #e8dfc8 0%, #ddd2ba 100%);
}
.title-bar { width: 4px; height: 32px; background: var(--color-vermilion); flex-shrink: 0; }
.cp-title {
  font-family: var(--font-title);
  font-size: 24px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 3px;
}
.cp-sub { font-size: 13px; color: var(--color-text-secondary); letter-spacing: 1px; }

.cp-entries {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
}
.entry-card {
  display: flex;
  gap: 16px;
  padding: 20px 18px;
  border: 1px solid var(--color-border-light);
  cursor: pointer;
  transition: all 0.18s ease;
  margin-bottom: 12px;
  min-height: 108px;
  position: relative;
  background: #fff;
  touch-action: manipulation;   /* 触屏优化：禁用双击缩放 */
  -webkit-tap-highlight-color: rgba(168,50,50,0.15);
}
.entry-card:hover,
.entry-card:focus-visible {
  background: #f4efe2;
  border-color: var(--color-gold);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  outline: none;
}
.entry-card:active {
  transform: translateY(0);
  background: #ede4d0;
}
.entry-card.selected {
  background: linear-gradient(135deg, #fbf3df 0%, #f5e9cc 100%);
  border: 1px solid var(--color-gold);
  box-shadow: 0 4px 14px rgba(168,50,50,0.15);
}
.entry-card.selected::before {
  content: '';
  position: absolute;
  left: -1px; top: 0; bottom: 0;
  width: 6px;
  background: var(--color-vermilion);
}
.entry-card.selected::after {
  /* 右上角小金角（选中标记） */
  content: '✓';
  position: absolute;
  top: 8px; right: 12px;
  width: 22px; height: 22px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  border-radius: 50%;
  box-shadow: 0 2px 6px rgba(168,50,50,0.3);
}
.ec-order {
  font-family: var(--font-title);
  font-size: 30px;
  color: var(--color-gold);
  font-weight: 700;
  min-width: 44px;
  flex-shrink: 0;
  letter-spacing: 1px;
}
.entry-card.selected .ec-order { color: var(--color-vermilion); }
.ec-body { flex: 1; min-width: 0; padding-top: 2px; }
.ec-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--color-ink);
  margin-bottom: 6px;
  letter-spacing: 1px;
  line-height: 1.3;
  flex: 1;
  min-width: 0;
}
.entry-card.selected .ec-title {
  color: var(--color-vermilion);
  font-size: 19px;
}
.ec-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
.ec-video-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px; height: 22px;
  background: var(--color-vermilion);
  color: #fff;
  font-size: 12px;
  flex-shrink: 0;
  border-radius: 2px;
  box-shadow: 0 1px 3px rgba(168,50,50,0.25);
}
.ec-subtitle {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-bottom: 4px;
  letter-spacing: 1px;
}
.ec-summary {
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  opacity: 0.85;
}
.ec-arrow {
  display: none;   /* 去掉箭头，太占地方 */
}

.empty-list {
  padding: 40px;
  text-align: center;
  color: var(--color-text-muted);
  font-size: 14px;
  letter-spacing: 2px;
}

/* ===== 右侧详情 ===== */
.cp-detail {
  background: #fdfbf3;
  border: 1px solid var(--color-border);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
}
.cp-detail::before, .cp-detail::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1px solid var(--color-gold);
  pointer-events: none;
  z-index: 2;
}
.cp-detail::before { top: 3px; left: 3px; border-right: none; border-bottom: none; }
.cp-detail::after { bottom: 3px; right: 3px; border-left: none; border-top: none; }

/* 大图横幅 */
.detail-hero {
  position: relative;
  height: 280px;
  overflow: hidden;
  border-bottom: 1px solid var(--color-border);
}
.hero-img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
}
.hero-caption {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  padding: 10px 24px;
  background: linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.6) 100%);
  color: #fff;
  font-family: var(--font-title);
  font-size: 18px;
  letter-spacing: 4px;
}
.hero-badge {
  position: absolute;
  top: 16px; right: 16px;
  padding: 4px 12px;
  background: var(--color-vermilion);
  color: #fff;
  font-size: 13px;
  letter-spacing: 2px;
}

.detail-body-wrap {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

/* 标题区 */
.detail-header {
  position: relative;
  display: flex;
  gap: 18px;
  align-items: flex-start;
  padding: 24px 28px;
  border-bottom: 1px solid var(--color-border-light);
  background: linear-gradient(180deg, #f4efe2 0%, #fdfbf3 100%);
}
.dh-seal {
  width: 44px; height: 44px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: 1px 1px 0 rgba(168,50,50,0.3);
}
.dh-text { flex: 1; min-width: 0; }
.d-title {
  font-family: var(--font-title);
  font-size: 26px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 3px;
  line-height: 1.3;
}
.d-subtitle {
  font-size: 15px;
  color: var(--color-text-secondary);
  margin-top: 6px;
  letter-spacing: 1px;
}
.d-meta {
  display: flex;
  gap: 18px;
  margin-top: 12px;
  flex-wrap: wrap;
}
.dm-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: var(--color-text-secondary);
}
.dm-ic {
  display: inline-flex;
  width: 22px; height: 22px;
  align-items: center; justify-content: center;
  background: #f4efe2;
  color: var(--color-vermilion);
  font-family: var(--font-title);
  font-size: 12px;
  border: 1px solid var(--color-border-light);
}

.d-full-btn {
  position: absolute;
  top: 24px;
  right: 24px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  font-size: 14px;
  color: var(--color-ink);
  border: 1px solid var(--color-gold);
  background: transparent;
  letter-spacing: 2px;
  transition: all 0.2s;
}
.d-full-btn:hover {
  background: var(--color-vermilion);
  color: #fff;
  border-color: var(--color-vermilion);
}
.d-full-btn .arrow { transition: transform 0.2s; }
.d-full-btn:hover .arrow { transform: translateX(3px); }

/* 正文区 */
.detail-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 对比图 */
.d-compare {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 10px;
  align-items: center;
  padding: 14px;
  background: #f7f2e5;
  border: 1px solid var(--color-border-light);
}
.dc-item {
  position: relative;
  overflow: hidden;
}
.dc-item img {
  width: 100%;
  height: 160px;
  object-fit: cover;
  display: block;
}
.dc-label {
  position: absolute;
  bottom: 0; left: 0; right: 0;
  padding: 4px 10px;
  background: rgba(44,40,37,0.75);
  color: #fff;
  font-size: 12px;
  letter-spacing: 3px;
  text-align: center;
}
.dc-vs {
  font-family: var(--font-title);
  font-size: 20px;
  color: var(--color-gold);
  padding: 0 4px;
}

/* 富文本正文覆盖样式 */
.rich-text {
  font-size: 16px;
  line-height: 2;
  color: var(--color-ink);
}
.rich-text :deep(p) {
  margin-bottom: 14px;
  text-indent: 2em;
}
.rich-text :deep(h1), .rich-text :deep(h2), .rich-text :deep(h3) {
  font-family: var(--font-title);
  font-weight: 700;
  color: var(--color-vermilion);
  letter-spacing: 2px;
  margin: 20px 0 12px;
}
.rich-text :deep(h1) { font-size: 22px; }
.rich-text :deep(h2) { font-size: 19px; }
.rich-text :deep(h3) { font-size: 17px; }
.rich-text :deep(img) {
  max-width: 100%;
  margin: 12px auto;
  display: block;
  border: 1px solid var(--color-border);
  box-shadow: 2px 2px 0 rgba(0,0,0,0.06);
}
.rich-text :deep(strong), .rich-text :deep(b) {
  color: var(--color-vermilion);
  font-weight: 700;
}
.rich-text :deep(em) {
  color: var(--color-lotus);
}
.rich-text :deep(blockquote) {
  border-left: 3px solid var(--color-gold);
  padding: 8px 16px;
  margin: 14px 0;
  background: #f7f2e5;
  color: var(--color-text-secondary);
}
.rich-text :deep(ul), .rich-text :deep(ol) {
  padding-left: 2em;
  margin: 10px 0;
}
.rich-text :deep(li) {
  margin-bottom: 6px;
  text-indent: 0;
}
.rich-text :deep(a) {
  color: var(--color-water);
  text-decoration: underline;
}
.rich-text :deep(hr) {
  border: none;
  border-top: 1px solid var(--color-border-light);
  margin: 20px 0;
}
.rich-text :deep(table) {
  border-collapse: collapse;
  margin: 14px 0;
  width: 100%;
}
.rich-text :deep(td), .rich-text :deep(th) {
  border: 1px solid var(--color-border-light);
  padding: 6px 10px;
  font-size: 14px;
}

/* 楹联 */
.d-couplet {
  margin-top: 4px;
  padding: 18px 28px;
  background: linear-gradient(180deg, #f4efe2 0%, #ede4d0 100%);
  border-top: 2px solid var(--color-gold);
  border-bottom: 2px solid var(--color-gold);
  position: relative;
}
.couplet-text {
  font-family: var(--font-title);
  font-size: 22px;
  color: var(--color-vermilion);
  letter-spacing: 8px;
  text-align: center;
  font-weight: 700;
}
.couplet-source {
  text-align: right;
  margin-top: 10px;
  font-size: 12px;
  color: var(--color-text-muted);
  letter-spacing: 2px;
}
.d-source {
  text-align: right;
  font-size: 13px;
  color: var(--color-text-muted);
  padding-top: 12px;
  border-top: 1px dashed var(--color-border-light);
  letter-spacing: 2px;
}

/* 空态 → 欢迎总览卡 */
.cp-empty {
  flex: 1;
  overflow-y: auto;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  gap: 22px;
  background:
    radial-gradient(ellipse at top right, rgba(201,168,76,0.08), transparent 60%),
    linear-gradient(180deg, #fdfbf3, #f7f2e5);
}

.welcome-header {
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 18px 22px;
  background: linear-gradient(135deg, #f4efe2 0%, #ede4d0 100%);
  border: 1px solid var(--color-gold);
  border-left: 4px solid var(--color-vermilion);
  position: relative;
}
.welcome-header::after {
  content: '';
  position: absolute;
  top: 8px; right: 8px;
  width: 12px; height: 12px;
  border-top: 1px solid var(--color-gold);
  border-right: 1px solid var(--color-gold);
}

.welcome-seal {
  width: 58px; height: 58px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 30px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: 2px 2px 0 rgba(168,50,50,0.2);
}
.welcome-text { flex: 1; min-width: 0; }
.welcome-title {
  font-family: var(--font-title);
  font-size: 30px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 4px;
  line-height: 1.2;
}
.welcome-sub {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  letter-spacing: 2px;
}

.welcome-cards {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.wc-item {
  display: flex;
  gap: 14px;
  padding: 16px 18px;
  background: #fff;
  border: 1px solid var(--color-border-light);
  cursor: pointer;
  transition: all 0.2s;
  align-items: center;
}
.wc-item:hover {
  background: #f9f1dc;
  border-color: var(--color-gold);
  transform: translateX(4px);
}
.wc-num {
  font-family: var(--font-title);
  font-size: 26px;
  color: var(--color-gold);
  font-weight: 700;
  min-width: 40px;
  flex-shrink: 0;
  text-align: center;
}
.wc-body { flex: 1; min-width: 0; }
.wc-title {
  font-size: 17px;
  font-weight: 700;
  color: var(--color-ink);
  margin-bottom: 4px;
  letter-spacing: 1px;
}
.wc-summary {
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.wc-go {
  font-size: 13px;
  color: var(--color-gold);
  letter-spacing: 2px;
  padding: 4px 10px;
  border: 1px solid var(--color-gold);
  flex-shrink: 0;
  transition: all 0.2s;
}
.wc-item:hover .wc-go {
  background: var(--color-vermilion);
  color: #fff;
  border-color: var(--color-vermilion);
}

.welcome-tip {
  text-align: center;
  font-size: 13px;
  color: var(--color-text-muted);
  letter-spacing: 2px;
  padding: 10px;
}
</style>
