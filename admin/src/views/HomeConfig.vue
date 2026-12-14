<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../api/request'

const form = ref({})
const stats = ref([])
const timeline = ref([])
const newEra = ref({ era: '', event: '', description: '', sort: 0 })

async function load() {
  form.value = await api.get('/home-config')
  stats.value = await api.get('/home-stats')
  timeline.value = await api.get('/home-timeline')
}
onMounted(load)

async function saveConfig() {
  await api.put('/home-config', form.value)
  ElMessage.success('配置已保存')
}

async function saveStat(row) {
  await api.put('/home-stats', row)
  ElMessage.success('统计已保存')
}

async function saveTimeline() {
  await api.post('/home-timeline', newEra.value)
  newEra.value = { era: '', event: '', description: '', sort: 0 }
  await load()
  ElMessage.success('已添加')
}

async function delTimeline(id) {
  await api.delete(`/home-timeline/${id}`)
  await load()
  ElMessage.success('已删除')
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>首页主题配置</h2>
      <el-button type="primary" @click="saveConfig">保存配置</el-button>
    </div>
    <el-form label-width="120px" style="max-width:600px">
      <el-form-item label="站点标题">
        <el-input v-model="form.site_title" />
      </el-form-item>
      <el-form-item label="副标题">
        <el-input v-model="form.site_subtitle" />
      </el-form-item>
    </el-form>
  </div>

  <div class="page-card">
    <div class="page-header">
      <h2>数字卡片</h2>
    </div>
    <el-table :data="stats" stripe>
      <el-table-column prop="label" label="标签" width="140" />
      <el-table-column label="数值" width="160">
        <template #default="{ row }">
          <el-input-number v-model="row.value" @change="saveStat(row)" />
        </template>
      </el-table-column>
      <el-table-column label="单位" width="100">
        <template #default="{ row }">
          <el-input v-model="row.unit" @change="saveStat(row)" size="small" />
        </template>
      </el-table-column>
      <el-table-column label="排序" width="120">
        <template #default="{ row }">
          <el-input-number v-model="row.sort" :min="0" @change="saveStat(row)" size="small" />
        </template>
      </el-table-column>
    </el-table>
  </div>

  <div class="page-card">
    <div class="page-header">
      <h2>村史时间轴</h2>
    </div>
    <el-table :data="timeline" stripe style="margin-bottom:16px">
      <el-table-column prop="era" label="时代" width="100" />
      <el-table-column prop="event" label="事件" width="180" />
      <el-table-column prop="description" label="说明" show-overflow-tooltip />
      <el-table-column prop="sort" label="排序" width="80" />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button link type="danger" size="small" @click="delTimeline(row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <div style="display:flex;gap:8px;align-items:center">
      <el-input v-model="newEra.era" placeholder="时代（如：南宋）" style="width:120px" />
      <el-input v-model="newEra.event" placeholder="事件" style="width:180px" />
      <el-input v-model="newEra.description" placeholder="说明" style="flex:1" />
      <el-input-number v-model="newEra.sort" :min="0" placeholder="排序" />
      <el-button type="primary" @click="saveTimeline">添加时间轴节点</el-button>
    </div>
  </div>
</template>
