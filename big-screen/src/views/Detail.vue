<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { contentApi } from '@/services/content'
import { getArticleById } from '../data/articles'
import { persons, categoryLabels } from '../data/persons'

const route = useRoute()
const router = useRouter()

const { type, id } = route.params

const data = ref(null)
const category = ref(null)

async function load() {
  if (type === 'article') {
    data.value = await contentApi.article(id)
    if (!data.value) data.value = getArticleById(id) || null
    if (data.value?.categoryCode) {
      const cats = await contentApi.categories()
      category.value = cats.find(c => c.code === data.value.categoryCode)
    }
  } else if (type === 'person') {
    const ps = await contentApi.persons()
    data.value = ps.find(p => p.id === id) || (persons || []).find(p => p.id === id) || null
  }
}
onMounted(load)
watch(() => route.params, load)

function goBack() {
  if (type === 'article' && data.value) {
    router.push(`/culture/${data.value.categoryCode}`)
  } else {
    router.back()
  }
}

function isHtml(str) {
  return typeof str === 'string' && /<[a-z][\s\S]*>/i.test(str)
}
function fixImgUrl(url) {
  if (!url) return ''
  if (url.startsWith('http')) return url
  return url
}
</script>

<template>
  <div class="detail-page" v-if="data">
    <!-- 顶栏 -->
    <header class="dp-header">
      <div class="dp-crumb">
        <span @click="router.push('/')">首页</span>
        <template v-if="category">
          <span class="sep">›</span>
          <span @click="goBack">{{ category.name }}</span>
        </template>
        <span class="sep">›</span>
        <span class="current">{{ data.title || data.name }}</span>
      </div>
      <button class="dp-back" @click="goBack">← 返回</button>
    </header>

    <!-- 全文容器 -->
    <div class="dp-scroll">
      <!-- 文章详情 -->
      <template v-if="type === 'article'">
        <article class="article">
          <!-- 大图横幅 -->
          <div class="a-hero" v-if="data.photo_old || data.photo_new">
            <img
              v-if="data.photo_new"
              :src="fixImgUrl(data.photo_new)"
              class="a-hero-img"
            />
            <img
              v-else
              :src="fixImgUrl(data.photo_old)"
              class="a-hero-img"
            />
          </div>

          <!-- 标题区 -->
          <div class="a-head">
            <div class="a-seal">印</div>
            <h1 class="a-title">{{ data.title }}</h1>
            <p v-if="data.subtitle" class="a-subtitle">{{ data.subtitle }}</p>
            <div class="a-meta" v-if="data.build_year || data.structure || data.location?.village">
              <span v-if="data.build_year" class="am-chip">
                <span class="am-ic">年</span>{{ data.build_year }}
              </span>
              <span v-if="data.structure" class="am-chip">
                <span class="am-ic">构</span>{{ data.structure }}
              </span>
              <span v-if="data.location?.village" class="am-chip">
                <span class="am-ic">址</span>{{ data.location.village }}
              </span>
            </div>
          </div>

          <!-- 原址/复建对比 -->
          <div v-if="data.photo_old && data.photo_new" class="a-compare">
            <div class="ac-item">
              <img :src="fixImgUrl(data.photo_old)" />
              <div class="ac-caption">原址旧影</div>
            </div>
            <div class="ac-divider">
              <span>對 比</span>
            </div>
            <div class="ac-item">
              <img :src="fixImgUrl(data.photo_new)" />
              <div class="ac-caption">复建新貌</div>
            </div>
          </div>

          <!-- 正文 -->
          <div class="a-body rich-text">
            <template v-if="isHtml(data.body)">
              <div v-html="data.body"></div>
            </template>
            <template v-else>
              <p>{{ data.body }}</p>
            </template>
          </div>

          <!-- 视频（支持 .mp4 / 流式） -->
          <div v-if="data.video_url" class="a-video">
            <div class="av-title">
              <span class="av-bar"></span>
              <span class="av-label">視 頻 展 示</span>
              <span class="av-bar"></span>
            </div>
            <div class="av-frame">
              <video
                :src="fixImgUrl(data.video_url)"
                :poster="(data.photo_new || data.photo_old) ? fixImgUrl(data.photo_new || data.photo_old) : ''"
                controls
                preload="metadata"
                playsinline
                class="av-player"
              ></video>
            </div>
          </div>

          <!-- 楹联 -->
          <div v-if="data.couplet" class="a-couplet">
            <div class="couplet-ornament">❖</div>
            <div class="couplet-text">{{ data.couplet }}</div>
            <div class="couplet-ornament">❖</div>
          </div>

          <!-- 出处 -->
          <div v-if="data.source" class="a-source">
            <span class="as-label">出 处</span>
            <span class="as-line"></span>
            <span class="as-val">{{ data.source }}</span>
          </div>
        </article>
      </template>

      <!-- 人物详情 -->
      <template v-else-if="type === 'person'">
        <div class="person-detail">
          <div class="pd-hero">
            <div class="pd-avatar">{{ data.name[0] }}</div>
            <div class="pd-info">
              <h1 class="pd-name">{{ data.name }}</h1>
              <p class="pd-title">{{ data.title }}</p>
              <span class="pd-tag">{{ categoryLabels[data.category] }}</span>
            </div>
          </div>

          <section class="pd-section">
            <h2>生平简介</h2>
            <p>{{ data.bio }}</p>
          </section>

          <section class="pd-section">
            <h2>主要事迹</h2>
            <p>{{ data.deeds }}</p>
          </section>

          <section v-if="data.works" class="pd-section">
            <h2>代表作品 / 荣誉</h2>
            <p>{{ data.works }}</p>
          </section>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.detail-page {
  width: 100%;
  height: 100%;
  padding: 16px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* ===== 顶栏 ===== */
.dp-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 24px;
  background: #fdfbf3;
  border: 1px solid var(--color-border);
  margin-bottom: 14px;
  flex-shrink: 0;
}
.dp-crumb {
  font-size: 15px;
  color: var(--color-text-secondary);
  letter-spacing: 1px;
}
.dp-crumb span { cursor: pointer; transition: color 0.2s; }
.dp-crumb span:hover { color: var(--color-vermilion); }
.dp-crumb .sep { margin: 0 10px; color: var(--color-gold); cursor: default; }
.dp-crumb .current { color: var(--color-ink); font-weight: 600; cursor: default; }
.dp-crumb .current:hover { color: var(--color-ink); }
.dp-back {
  padding: 10px 20px;
  background: #f4efe2;
  font-size: 15px;
  transition: all 0.2s;
  border: 1px solid var(--color-border);
  letter-spacing: 2px;
}
.dp-back:hover { background: var(--color-vermilion); color: #fff; border-color: var(--color-vermilion); }

.dp-scroll {
  flex: 1;
  overflow-y: auto;
}

/* ===== 文章 ===== */
.article {
  max-width: none;
  margin: 0 auto;
  background: #fdfbf3;
  border: 1px solid var(--color-border);
  position: relative;
}
.article::before, .article::after {
  content: '';
  position: absolute;
  width: 18px; height: 18px;
  border: 1px solid var(--color-gold);
  pointer-events: none;
}
.article::before { top: 4px; left: 4px; border-right: none; border-bottom: none; }
.article::after { bottom: 4px; right: 4px; border-left: none; border-top: none; }

/* 大图 */
.a-hero {
  width: 100%;
  height: clamp(260px, 22vw, 480px);
  overflow: hidden;
  border-bottom: 1px solid var(--color-border);
}
.a-hero-img {
  width: 100%; height: 100%;
  object-fit: cover;
  display: block;
}

/* 标题区 */
.a-head {
  padding: 36px clamp(40px, 6vw, 120px) 20px;
  text-align: center;
  position: relative;
}
.a-seal {
  position: absolute;
  top: 20px;
  right: 20px;
  width: 48px; height: 48px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 22px;
  font-weight: 700;
  box-shadow: 1px 1px 0 rgba(168,50,50,0.3);
}
.a-title {
  font-family: var(--font-title);
  font-size: 40px;
  font-weight: 700;
  color: var(--color-ink);
  letter-spacing: 8px;
  margin-bottom: 8px;
}
.a-subtitle {
  font-size: 16px;
  color: var(--color-text-secondary);
  letter-spacing: 2px;
  margin-bottom: 14px;
}
.a-meta {
  display: flex;
  justify-content: center;
  gap: 14px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--color-border-light);
}
.am-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  font-size: 13px;
  color: var(--color-text-secondary);
  background: #f7f2e5;
  border: 1px solid var(--color-border-light);
}
.am-ic {
  display: inline-flex;
  width: 20px; height: 20px;
  align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 11px;
}

/* 对比图 */
.a-compare {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 16px;
  align-items: center;
  margin: 28px clamp(40px, 6vw, 120px);
  padding: 18px;
  background: #f7f2e5;
  border: 1px solid var(--color-border-light);
}
.ac-item { overflow: hidden; }
.ac-item img {
  width: 100%;
  height: 220px;
  object-fit: cover;
  display: block;
  border: 1px solid var(--color-border-light);
}
.ac-caption {
  text-align: center;
  padding: 6px;
  font-size: 13px;
  letter-spacing: 3px;
  color: var(--color-text-secondary);
  background: #ede4d0;
  margin-top: 4px;
}
.ac-divider {
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-title);
  color: var(--color-gold);
  font-size: 14px;
  letter-spacing: 4px;
  writing-mode: vertical-rl;
  height: 100%;
}

/* 正文 */
.a-body {
  padding: 20px clamp(40px, 6vw, 120px) 28px;
}
.rich-text {
  font-size: 17px;
  line-height: 2.2;
  color: var(--color-ink);
}
.rich-text :deep(p) {
  margin-bottom: 16px;
  text-indent: 2em;
}
.rich-text :deep(h1), .rich-text :deep(h2), .rich-text :deep(h3) {
  font-family: var(--font-title);
  font-weight: 700;
  color: var(--color-vermilion);
  letter-spacing: 2px;
  margin: 24px 0 14px;
  text-indent: 0;
}
.rich-text :deep(h1) { font-size: 26px; text-align: center; }
.rich-text :deep(h2) { font-size: 22px; border-bottom: 2px solid var(--color-gold); padding-bottom: 6px; width: fit-content; }
.rich-text :deep(h3) { font-size: 19px; }
.rich-text :deep(img) {
  max-width: 100%;
  margin: 16px auto;
  display: block;
  border: 1px solid var(--color-border);
  box-shadow: 3px 3px 0 rgba(0,0,0,0.06);
}
.rich-text :deep(strong), .rich-text :deep(b) {
  color: var(--color-vermilion);
  font-weight: 700;
}
.rich-text :deep(em) { color: var(--color-lotus); }
.rich-text :deep(blockquote) {
  border-left: 3px solid var(--color-gold);
  padding: 10px 20px;
  margin: 16px 0;
  background: #f7f2e5;
  color: var(--color-text-secondary);
}
.rich-text :deep(ul), .rich-text :deep(ol) {
  padding-left: 2.5em;
  margin: 12px 0;
}
.rich-text :deep(li) { margin-bottom: 8px; text-indent: 0; }
.rich-text :deep(a) { color: var(--color-water); text-decoration: underline; }
.rich-text :deep(hr) {
  border: none;
  border-top: 1px solid var(--color-border-light);
  margin: 24px 0;
}
.rich-text :deep(table) {
  border-collapse: collapse;
  margin: 16px auto;
  width: 100%;
}
.rich-text :deep(td), .rich-text :deep(th) {
  border: 1px solid var(--color-border-light);
  padding: 8px 14px;
  font-size: 15px;
}

/* 视频 */
.a-video {
  margin: 16px clamp(40px, 6vw, 120px) 28px;
  padding: 20px;
  background: #f4efe2;
  border: 1px solid var(--color-border-light);
}
.av-title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 14px;
  margin-bottom: 16px;
}
.av-bar {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--color-gold), transparent);
}
.av-label {
  font-family: var(--font-title);
  font-size: 18px;
  font-weight: 700;
  letter-spacing: 6px;
  color: var(--color-vermilion);
}
.av-frame {
  position: relative;
  border: 2px solid var(--color-gold);
  background: #000;
  aspect-ratio: 16 / 9;
  overflow: hidden;
}
.av-frame::before,
.av-frame::after {
  content: '';
  position: absolute;
  width: 14px; height: 14px;
  border: 1px solid var(--color-gold);
  pointer-events: none;
  z-index: 2;
}
.av-frame::before { top: 4px; left: 4px; border-right: none; border-bottom: none; }
.av-frame::after  { bottom: 4px; right: 4px; border-left: none; border-top: none; }
.av-player {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: contain;
  background: #000;
}
.av-player::-webkit-media-controls-panel {
  background: rgba(0,0,0,0.6);
}

/* 楹联 */
.a-couplet {
  margin: 28px clamp(40px, 6vw, 120px) 20px;
  padding: 24px 40px;
  background: linear-gradient(180deg, #f4efe2 0%, #ede4d0 100%);
  border-top: 2px solid var(--color-gold);
  border-bottom: 2px solid var(--color-gold);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
}
.couplet-ornament {
  color: var(--color-gold);
  font-size: 22px;
}
.couplet-text {
  font-family: var(--font-title);
  font-size: 28px;
  color: var(--color-vermilion);
  letter-spacing: 10px;
  text-align: center;
  font-weight: 700;
}

/* 出处 */
.a-source {
  margin: 0 clamp(40px, 6vw, 120px) 40px;
  padding-top: 14px;
  border-top: 1px dashed var(--color-border-light);
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  font-size: 13px;
  color: var(--color-text-muted);
  letter-spacing: 2px;
}
.as-label {
  font-family: var(--font-title);
  color: var(--color-gold);
  font-size: 14px;
}
.as-line {
  width: 40px;
  height: 1px;
  background: var(--color-gold);
}
.as-val { color: var(--color-text-secondary); }

/* ===== 人物详情 ===== */
.person-detail {
  max-width: none;
  margin: 0 auto;
  background: #fdfbf3;
  border: 1px solid var(--color-border);
  position: relative;
}
.person-detail::before, .person-detail::after {
  content: '';
  position: absolute;
  width: 18px; height: 18px;
  border: 1px solid var(--color-gold);
  pointer-events: none;
}
.person-detail::before { top: 4px; left: 4px; border-right: none; border-bottom: none; }
.person-detail::after { bottom: 4px; right: 4px; border-left: none; border-top: none; }

.pd-hero {
  display: flex;
  gap: 28px;
  padding: 36px clamp(40px, 6vw, 120px);
  background: linear-gradient(135deg, #ede4d0 0%, #fdfbf3 100%);
  border-bottom: 1px solid var(--color-border);
}
.pd-avatar {
  width: 110px; height: 110px;
  display: flex; align-items: center; justify-content: center;
  background: var(--color-vermilion);
  color: #fff;
  font-family: var(--font-title);
  font-size: 52px;
  font-weight: 700;
  border: 3px solid var(--color-gold);
  flex-shrink: 0;
}
.pd-info { display: flex; flex-direction: column; justify-content: center; }
.pd-name {
  font-family: var(--font-title);
  font-size: 36px;
  font-weight: 700;
  letter-spacing: 4px;
  color: var(--color-ink);
}
.pd-title {
  font-size: 16px;
  color: var(--color-text-secondary);
  margin-top: 6px;
}
.pd-tag {
  display: inline-block;
  margin-top: 10px;
  padding: 5px 16px;
  background: var(--color-lotus);
  color: #fff;
  font-size: 14px;
  letter-spacing: 2px;
  width: fit-content;
}

.pd-section {
  padding: 26px clamp(40px, 6vw, 120px);
  border-bottom: 1px solid var(--color-border-light);
}
.pd-section:last-child { border-bottom: none; }
.pd-section h2 {
  font-family: var(--font-title);
  font-size: 20px;
  color: var(--color-vermilion);
  letter-spacing: 4px;
  margin-bottom: 14px;
  padding-bottom: 8px;
  border-bottom: 2px solid var(--color-gold);
  width: fit-content;
}
.pd-section p {
  font-size: 17px;
  line-height: 2.1;
  text-indent: 2em;
}
</style>
