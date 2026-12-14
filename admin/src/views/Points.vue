<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api/request'

const list = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try { list.value = await api.get('/points') }
  finally { loading.value = false }
}
onMounted(load)

async function del(row) {
  await ElMessageBox.confirm(`确定删除"${row.name}"？`, '提示', { type: 'warning' })
  await api.delete(`/points/${row.id}`)
  ElMessage.success('已删除')
  await load()
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>点位地图管理</h2>
      <el-button type="primary">
        <el-icon><Plus /></el-icon> 新增点位（占位）
      </el-button>
    </div>
    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="name" label="名称" width="160" />
      <el-table-column label="类型" width="120">
        <template #default="{ row }">
          <el-tag size="small">{{ row.type === 'village' ? '自然村' : row.type === 'culture' ? '文化' : row.type === 'camera' ? '摄像头' : '停车场' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="village" label="所属村" width="120" />
      <el-table-column label="坐标" width="180">
        <template #default="{ row }">{{ row.lng }}, {{ row.lat }}</template>
      </el-table-column>
      <el-table-column prop="icon" label="图标" width="100" />
      <el-table-column label="可见" width="80">
        <template #default="{ row }">
          {{ row.visible ? '✓' : '✗' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small">编辑</el-button>
          <el-button link type="danger" size="small" @click="del(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
