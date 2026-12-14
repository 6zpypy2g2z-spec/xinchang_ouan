<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api/request'
import { loadAMap, getMapConfig } from '../utils/amap'

// ========== 状态 ==========
const list = ref([])
const loading = ref(false)
const mapLoading = ref(true)
const mapError = ref('')     // 地图加载失败的原因（顶部 banner 用）
const mapCfg = ref(null)

const selectedId = ref(null)          // 当前选中的点位 id
const editing = ref(null)             // { id, name, type, village, lng, lat, icon, ref_article_id, sort, visible }
const saving = ref(false)
const creating = ref(false)           // 是否处于"新建中"模式

// 筛选
const typeFilter = ref('')
const searchKey = ref('')

// 关联文章下拉
const articles = ref([])
const articleLoading = ref(false)

// ========== AMap 实例 ==========
let AMap = null
let map = null
const markers = ref([])    // 当前渲染的所有 marker

// ========== 类型定义 ==========
const TYPE_OPTIONS = [
  { value: 'village', label: '自然村', color: '#c9a84c', icon: '村' },
  { value: 'culture', label: '文化点位', color: '#b83232', icon: '文' },
  { value: 'camera', label: '摄像头', color: '#3a6a8c', icon: '视' },
  { value: 'parking', label: '停车场', color: '#8c6a3a', icon: '停' },
  { value: 'drone', label: '无人机', color: '#4a7a5a', icon: '巡' },
]

function typeLabel(v) {
  return TYPE_OPTIONS.find(t => t.value === v)?.label || v
}
function typeColor(v) {
  return TYPE_OPTIONS.find(t => t.value === v)?.color || '#666'
}
function typeIconText(v) {
  return TYPE_OPTIONS.find(t => t.value === v)?.icon || '●'
}

// ========== 数据加载 ==========
async function load() {
  loading.value = true
  try {
    const params = {}
    if (typeFilter.value) params.type = typeFilter.value
    const all = await api.get('/points', { params })
    const kw = searchKey.value.trim()
    list.value = kw ? all.filter(p => p.name.includes(kw) || (p.village || '').includes(kw)) : all
  } finally {
    loading.value = false
  }
}

async function loadArticles() {
  articleLoading.value = true
  try {
    articles.value = await api.get('/articles', { params: { limit: 500 } })
  } finally {
    articleLoading.value = false
  }
}

// ========== 地图初始化 ==========
async function initMap() {
  try {
    AMap = await loadAMap()
    mapCfg.value = await getMapConfig()
    const { center, zoom, style } = mapCfg.value.amap

    await nextTick()
    const container = document.getElementById('admin-amap')
    if (!container) return

    map = new AMap.Map(container, {
      zoom,
      center,
      mapStyle: style || 'amap://styles/normal',
      viewMode: '2D',
    })

    // 控件
    AMap.plugin(['AMap.Scale', 'AMap.ToolBar'], () => {
      map.addControl(new AMap.Scale({ position: 'LB' }))
      map.addControl(new AMap.ToolBar({ position: 'RB' }))
    })

    // 地图点击 → 新建模式
    map.on('click', (e) => {
      if (creating.value) {
        editing.value.lng = parseFloat(e.lnglat.getLng().toFixed(6))
        editing.value.lat = parseFloat(e.lnglat.getLat().toFixed(6))
        // 更新临时 marker 位置
        updateCreatingMarker()
      }
    })

    mapLoading.value = false
    renderMarkers()
  } catch (e) {
    mapError.value = e.message || '地图加载失败'
    mapLoading.value = false
  }
}

// ========== Marker 渲染 ==========
let creatingMarker = null

function renderMarkers() {
  if (!AMap || !map) return
  // 清旧 marker
  markers.value.forEach(m => map.remove(m))
  markers.value = []

  list.value.forEach(p => {
    if (creating.value && p.id === editing.value?.id) return // 新建中跳过（用 creatingMarker）
    const mk = createMarker(p)
    map.add(mk)
    markers.value.push(mk)
  })

  // 选中高亮
  highlightSelected()
}

function createMarker(p) {
  const isSelected = p.id === selectedId.value
  const opts = {
    position: [p.lng, p.lat],
    anchor: 'bottom-center',
    offset: new AMap.Pixel(0, -6),
    cursor: 'pointer',
    zIndex: isSelected ? 200 : 100,
  }
  if (AMap.Marker.prototype.setLabel) {
    // 2.0 用 setLabel 或直接 content 方式
  }
  const mk = new AMap.Marker(opts)
  // 自定义 content（HTML），保留大屏同款视觉语义
  const html = buildMarkerHTML(p, isSelected)
  mk.setContent(html)

  mk.on('click', () => {
    if (creating.value) return
    selectedId.value = p.id
    editing.value = { ...p }
    highlightSelected()
  })

  mk.setDraggable(true)
  mk.on('dragend', (e) => {
    const lng = parseFloat(e.lnglat.getLng().toFixed(6))
    const lat = parseFloat(e.lnglat.getLat().toFixed(6))
    if (editing.value && editing.value.id === p.id) {
      editing.value.lng = lng
      editing.value.lat = lat
    } else if (creatingMarker && creating.value) {
      editing.value.lng = lng
      editing.value.lat = lat
    }
  })

  return mk
}

function buildMarkerHTML(p, selected) {
  const color = typeColor(p.type)
  const label = typeLabel(p.type)
  const text = typeIconText(p.type)
  const shadow = selected ? 'box-shadow:0 0 0 3px rgba(200,80,80,0.4), 0 4px 12px rgba(0,0,0,0.4);' : 'box-shadow:0 2px 6px rgba(0,0,0,0.3);transform:scale(' + (selected ? 1.25 : 1) + ');'
  return `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer;transition:transform 0.2s;">
      <div style="
        width:36px;height:36px;border-radius:50%;
        background:${color};color:#fff;font-size:14px;font-weight:700;
        display:flex;align-items:center;justify-content:center;
        border:2px solid #fff;${shadow}
      ">${text}</div>
      <div style="
        position:absolute;top:-26px;white-space:nowrap;
        font-size:12px;font-weight:700;color:#2c3e50;
        background:rgba(255,255,255,0.92);padding:2px 8px;border-radius:3px;
        border:1px solid #ddd;pointer-events:none;
      ">${p.name}</div>
    </div>
  `
}

function highlightSelected() {
  markers.value.forEach((mk, i) => {
    const p = list.value[i]
    const isSel = p?.id === selectedId.value
    mk.setContent(buildMarkerHTML(p, isSel))
    mk.setOptions({ zIndex: isSel ? 200 : 100 })
  })
}

function updateCreatingMarker() {
  if (!AMap || !map || !creating.value) return
  if (!creatingMarker) {
    creatingMarker = new AMap.Marker({
      position: [editing.value.lng, editing.value.lat],
      anchor: 'bottom-center',
      offset: new AMap.Pixel(0, -6),
      cursor: 'crosshair',
      zIndex: 300,
      draggable: true,
    })
    creatingMarker.setContent(`
      <div style="
        width:32px;height:32px;border-radius:50%;
        background:#e74c3c;color:#fff;font-size:14px;font-weight:700;
        display:flex;align-items:center;justify-content:center;
        border:2px solid #fff;box-shadow:0 0 0 4px rgba(231,76,60,0.3), 0 4px 12px rgba(0,0,0,0.4);
        animation:pulse 1.5s infinite;
      ">+</div>
      <style>@keyframes pulse{0%,100%{transform:scale(1);}50%{transform:scale(1.1);}}</style>
    `)
    creatingMarker.on('dragend', (e) => {
      editing.value.lng = parseFloat(e.lnglat.getLng().toFixed(6))
      editing.value.lat = parseFloat(e.lnglat.getLat().toFixed(6))
    })
    map.add(creatingMarker)
  } else {
    creatingMarker.setPosition([editing.value.lng, editing.value.lat])
  }
}

function removeCreatingMarker() {
  if (creatingMarker && map) {
    map.remove(creatingMarker)
    creatingMarker = null
  }
}

// ========== 操作 ==========
function onRowClick(row) {
  if (creating.value) {
    ElMessageBox.confirm('有未保存的新建点位，确定放弃并切换？', '提示', { type: 'warning' })
      .then(() => {
        cancelCreate()
        doSelect(row)
      }).catch(() => {})
    return
  }
  doSelect(row)
}
function doSelect(row) {
  selectedId.value = row.id
  editing.value = { ...row }
  if (map) {
    map.setZoomAndCenter(16, [row.lng, row.lat])
    highlightSelected()
  }
}

function startCreate() {
  if (creating.value) {
    ElMessage.info('请先完成当前新建或取消')
    return
  }
  selectedId.value = null
  creating.value = true
  editing.value = {
    id: '',
    name: '',
    type: 'village',
    village: '',
    lng: mapCfg.value?.amap?.center?.[0] || 120.87,
    lat: mapCfg.value?.amap?.center?.[1] || 29.55,
    icon: '',
    ref_article_id: '',
    sort: 0,
    visible: 1,
  }
  loadArticles()
  updateCreatingMarker()
  if (map) map.setZoomAndCenter(15, [editing.value.lng, editing.value.lat])
}

function cancelCreate() {
  creating.value = false
  editing.value = null
  selectedId.value = null
  removeCreatingMarker()
  renderMarkers()
}

async function save() {
  if (!editing.value?.name?.trim()) {
    ElMessage.warning('请填写点位名称')
    return
  }
  if (editing.value.lng == null || editing.value.lat == null) {
    ElMessage.warning('经纬度不能为空')
    return
  }
  saving.value = true
  try {
    const payload = {
      name: editing.value.name,
      type: editing.value.type,
      village: editing.value.village || '',
      lng: editing.value.lng,
      lat: editing.value.lat,
      icon: editing.value.icon || '',
      ref_article_id: editing.value.ref_article_id || '',
      sort: editing.value.sort ?? 0,
      visible: editing.value.visible ?? 1,
    }
    if (creating.value) {
      const r = await api.post('/points', payload)
      ElMessage.success('已创建')
      creating.value = false
      removeCreatingMarker()
      selectedId.value = r.id
    } else {
      await api.put(`/points/${editing.value.id}`, payload)
      ElMessage.success('已保存')
    }
    editing.value = null
    await load()
    renderMarkers()
    if (selectedId.value) {
      const row = list.value.find(p => p.id === selectedId.value)
      if (row && map) map.setZoomAndCenter(17, [row.lng, row.lat])
    }
  } catch (e) {
    ElMessage.error(e?.response?.data?.error || '保存失败')
  } finally {
    saving.value = false
  }
}

async function del(row) {
  await ElMessageBox.confirm(`确定删除"${row.name}"？`, '提示', { type: 'warning' })
  await api.delete(`/points/${row.id}`)
  ElMessage.success('已删除')
  if (selectedId.value === row.id) {
    selectedId.value = null
    editing.value = null
  }
  await load()
  renderMarkers()
}

function refreshMap() {
  load()
  renderMarkers()
}

// ========== 搜索框（地点定位）==========
const placeInput = ref('')
let geocoder = null
let keyBad = false   // Key 类型不对，Geocoder 不能用，避免反复调用

// 本地地名词典（真实经纬度，覆盖藕岸村周边 + 常用地名）
const LOCAL_PLACES = [
  { name: '藕岸村',     alias: ['藕岸', '新藕岸', '老藕岸'],   lnglat: [120.8700, 29.5500] },
  { name: '美桥湾',     alias: ['美桥', '美溪湾'],             lnglat: [120.8680, 29.5520] },
  { name: '孟石家',     alias: ['孟石', '孟家'],               lnglat: [120.8720, 29.5480] },
  { name: '上马石',     alias: ['上马'],                        lnglat: [120.8660, 29.5510] },
  { name: '蟠龙山',     alias: ['蟠龙', '龙山'],               lnglat: [120.8710, 29.5490] },
  { name: '真君大庙',   alias: ['真君庙', '大庙'],             lnglat: [120.8695, 29.5495] },
  { name: '六郎墓群',   alias: ['六郎墓', '六郎'],             lnglat: [120.8705, 29.5515] },
  { name: '文昌阁',     alias: ['文昌'],                        lnglat: [120.8715, 29.5485] },
  { name: '藕溪',       alias: ['藕溪村', '藕溪流域'],          lnglat: [120.8685, 29.5495] },
  { name: '黄泽江',     alias: ['黄泽', '黄泽港'],              lnglat: [120.8670, 29.5505] },
  { name: '新昌',       alias: ['新昌县', '新昌城关', '南明城'], lnglat: [120.9000, 29.4900] },
  { name: '绍兴',       alias: ['绍兴市', '越城', '会稽'],      lnglat: [120.5800, 30.0000] },
  { name: '嵊州',       alias: ['嵊州市', '剡城'],              lnglat: [120.5500, 29.6200] },
]

function initPlaceSearch() {
  if (!AMap || !map) return
  AMap.plugin(['AMap.Geocoder', 'AMap.AutoComplete'], () => {
    try {
      geocoder = new AMap.Geocoder({ city: '全国' })
    } catch (e) {
      console.warn('Geocoder init failed:', e)
    }
  })
}

// 本地词典模糊匹配
function matchLocalPlace(kw) {
  return LOCAL_PLACES.find(p =>
    p.name.includes(kw) || kw.includes(p.name) ||
    p.alias.some(a => a.includes(kw) || kw.includes(a))
  )
}

function flyTo(lng, lat, zoom = 16, label = '') {
  map.setZoomAndCenter(zoom, [lng, lat])
  if (label) {
    const tmp = new AMap.Marker({
      position: [lng, lat],
      offset: new AMap.Pixel(0, -10),
      content: `<div style="display:flex;flex-direction:column;align-items:center;gap:2px;"><div style="width:20px;height:20px;border-radius:50%;background:#e74c3c;border:3px solid #fff;box-shadow:0 0 0 4px rgba(231,76,60,0.3);"></div><div style="font-size:11px;color:#e74c3c;background:rgba(255,255,255,0.9);padding:1px 6px;border:1px solid #e74c3c;white-space:nowrap;">${label}</div></div>`,
      zIndex: 500,
    })
    map.add(tmp)
    setTimeout(() => map.remove(tmp), 4000)
  }
}

async function onPlaceSearch() {
  const kw = placeInput.value.trim()
  if (!kw) return

  // 1. 本地点位表（admin 的 18 条，最准）
  const hit = list.value.find(p =>
    (p.name || '').includes(kw) || (p.village || '').includes(kw)
  )
  if (hit) {
    selectedId.value = hit.id
    editing.value = { ...hit }
    highlightSelected()
    flyTo(hit.lng, hit.lat, 17, hit.name)
    ElMessage.success(`已定位本地点位：${hit.name}`)
    return
  }

  // 2. Geocoder（远程）
  if (geocoder && !keyBad) {
    try {
      geocoder.getLocation(kw, (status, result) => {
        if (status === 'complete' && result.geocodes?.length) {
          const loc = result.geocodes[0].location
          flyTo(loc.lng, loc.lat, 16, result.geocodes[0].formattedAddress?.slice(0, 12))
          ElMessage.success(`已定位：${result.geocodes[0].formattedAddress}`)
        } else if (result === 'USERKEY_PLAT_NOMATCH' || status !== 'complete') {
          // Key 类型不对，标记一下不再反复请求
          keyBad = true
          console.warn('Geocoder Key 类型不匹配:', result)
          fallbackLocal(kw)
        } else {
          fallbackLocal(kw)
        }
      })
      return
    } catch (e) {
      keyBad = true
    }
  }

  fallbackLocal(kw)
}

// 兜底：本地地名词典
function fallbackLocal(kw) {
  const p = matchLocalPlace(kw)
  if (p) {
    flyTo(p.lnglat[0], p.lnglat[1], 15, p.name)
    ElMessage.success(`已定位（本地词典）：${p.name}`)
  } else {
    ElMessage.warning(`未找到"${kw}"。试试：藕岸村、真君大庙、新昌、绍兴`)
  }
}

// ========== 生命周期 ==========
onMounted(async () => {
  await load()
  await initMap()
  if (map) initPlaceSearch()
})
onBeforeUnmount(() => {
  if (map) map.destroy()
})

watch([typeFilter, searchKey], () => {
  load()
})
watch(list, () => {
  renderMarkers()
}, { deep: false })
</script>

<template>
  <div class="points-page">
    <!-- 顶部 banner：key 未配置 -->
    <div v-if="mapError" class="map-error-banner">
      <el-alert :title="'地图未加载：' + mapError" type="error" :closable="false" show-icon>
        <template #default>
          <span>在服务器上设置环境变量 <code>AMAP_KEY</code> 和 <code>AMAP_SECURITY_CODE</code> 后重启即可。后台表格功能照常可用。</span>
        </template>
      </el-alert>
    </div>

    <!-- 左侧列表 -->
    <div class="side-panel">
      <div class="side-header">
        <h3>点位管理</h3>
        <div class="side-actions">
          <el-button type="primary" size="small" @click="startCreate" :disabled="creating">
            <el-icon><Plus /></el-icon> 新增
          </el-button>
        </div>
      </div>

      <div class="side-filters">
        <el-select v-model="typeFilter" placeholder="全部类型" size="small" clearable style="width:110px">
          <el-option v-for="t in TYPE_OPTIONS" :key="t.value" :label="t.label" :value="t.value" />
        </el-select>
        <el-input v-model="searchKey" size="small" placeholder="搜索名称/村名" clearable style="flex:1">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
      </div>

      <el-table
        :data="list"
        v-loading="loading"
        stripe
        size="small"
        :row-class-name="({ row }) => row.id === selectedId ? 'selected-row' : ''"
        highlight-current-row
        height="calc(100vh - 380px)"
        @row-click="onRowClick"
      >
        <el-table-column label="" width="36">
          <template #default="{ row }">
            <span class="type-dot" :style="{ background: typeColor(row.type) }"></span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="120" show-overflow-tooltip />
        <el-table-column label="类型" width="80">
          <template #default="{ row }">{{ typeLabel(row.type) }}</template>
        </el-table-column>
        <el-table-column prop="village" label="村" width="80" show-overflow-tooltip />
        <el-table-column label="操作" width="60" fixed="right">
          <template #default="{ row }">
            <el-button link type="danger" size="small" @click.stop="del(row)">删</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 编辑/新建表单 -->
      <div class="edit-panel" v-if="editing">
        <div class="edit-header">
          <span>{{ creating ? '新建点位' : '编辑点位' }}</span>
          <el-button v-if="creating" link size="small" @click="cancelCreate">取消</el-button>
        </div>
        <el-form label-width="70px" size="small">
          <el-form-item label="名称">
            <el-input v-model="editing.name" placeholder="点位名称" />
          </el-form-item>
          <el-form-item label="类型">
            <el-select v-model="editing.type" style="width:100%">
              <el-option v-for="t in TYPE_OPTIONS" :key="t.value" :label="t.label" :value="t.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="所属村">
            <el-input v-model="editing.village" placeholder="如：藕岸" />
          </el-form-item>
          <el-form-item label="经度">
            <el-input-number v-model="editing.lng" :precision="6" :step="0.0001" :controls="false" style="width:100%" />
          </el-form-item>
          <el-form-item label="纬度">
            <el-input-number v-model="editing.lat" :precision="6" :step="0.0001" :controls="false" style="width:100%" />
          </el-form-item>
          <el-form-item label="图标名">
            <el-input v-model="editing.icon" placeholder="可选" />
          </el-form-item>
          <el-form-item label="关联文章">
            <el-select v-model="editing.ref_article_id" clearable filterable :loading="articleLoading" placeholder="可选" style="width:100%">
              <el-option v-for="a in articles" :key="a.id" :label="a.title" :value="a.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="排序">
            <el-input-number v-model="editing.sort" :controls="false" style="width:100%" />
          </el-form-item>
          <el-form-item label="可见">
            <el-switch v-model="editing.visible" :active-value="1" :inactive-value="0" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="saving" @click="save" style="width:100%">
              {{ creating ? '创建点位' : '保存修改' }}
            </el-button>
          </el-form-item>
        </el-form>
        <div class="edit-hint" v-if="map && creating">
          <el-icon><InfoFilled /></el-icon> 在地图上点击空白或拖拽标记调整位置
        </div>
      </div>
      <div class="edit-panel edit-empty" v-else>
        <el-empty description="点击左侧点位编辑，或点【新增】在地图上选点" :image-size="60" />
      </div>
    </div>

    <!-- 右侧地图 -->
    <div class="map-area">
      <div class="map-toolbar">
        <el-input v-model="placeInput" placeholder="搜索地点（如：藕岸村）" @keyup.enter="onPlaceSearch" clearable style="max-width:280px">
          <template #prefix><el-icon><Search /></el-icon></template>
        </el-input>
        <el-button size="small" @click="onPlaceSearch">定位</el-button>
        <el-divider direction="vertical" />
        <el-tag size="small" v-if="creating" type="danger">新建模式 - 点击地图选点</el-tag>
        <span v-else class="map-tip">
          <el-icon><InfoFilled /></el-icon> 点击 marker 编辑，拖拽调整坐标
        </span>
        <div style="flex:1" />
        <el-button size="small" @click="refreshMap">
          <el-icon><Refresh /></el-icon> 刷新
        </el-button>
      </div>
      <div id="admin-amap" class="map-container">
        <div v-if="mapLoading" class="map-loading">
          <el-icon class="is-loading" :size="32"><Loading /></el-icon>
          <div>地图加载中...</div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.points-page {
  display: flex;
  gap: 12px;
  padding: 12px;
  height: calc(100vh - 64px);
  box-sizing: border-box;
}
.side-panel {
  width: 380px;
  min-width: 380px;
  background: #fff;
  border-radius: 4px;
  border: 1px solid #ebeef5;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.side-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #ebeef5;
}
.side-header h3 { margin: 0; font-size: 15px; color: #303133; }
.side-filters {
  display: flex;
  gap: 8px;
  padding: 10px 12px;
  border-bottom: 1px solid #ebeef5;
}
.type-dot {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
}
.map-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #fff;
  border-radius: 4px;
  border: 1px solid #ebeef5;
  overflow: hidden;
}
.map-toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-bottom: 1px solid #ebeef5;
  background: #fafbfc;
}
.map-tip { font-size: 12px; color: #909399; display: inline-flex; align-items: center; gap: 4px; }
.map-container {
  flex: 1;
  position: relative;
  background: #e8ecf1;
}
.map-loading {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  color: #909399;
  font-size: 14px;
}
.edit-panel {
  border-top: 1px solid #ebeef5;
  padding: 12px 14px;
  background: #fafbfc;
  max-height: 340px;
  overflow-y: auto;
}
.edit-panel.edit-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 160px;
}
.edit-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 700;
  font-size: 14px;
  margin-bottom: 8px;
  color: #303133;
}
.edit-hint {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #e74c3c;
  margin-top: 8px;
}
.map-error-banner { margin-bottom: 8px; }

:deep(.el-table .selected-row) { background: #fef0f0 !important; }
:deep(.el-table .selected-row td) { background: #fef0f0 !important; }
</style>
