<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api/request'

const list = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try { list.value = await api.get('/persons') }
  finally { loading.value = false }
}

onMounted(load)

async function toggle(p) {
  const newS = p.status === 'online' ? 'offline' : 'online'
  await api.put(`/persons/${p.id}`, { status: newS })
  p.status = newS
  ElMessage.success('已更新')
}

async function del(p) {
  await ElMessageBox.confirm(`确定删除"${p.name}"？`, '提示', { type: 'warning' })
  await api.delete(`/persons/${p.id}`)
  ElMessage.success('已删除')
  await load()
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>乡贤人物管理</h2>
      <el-button type="primary">
        <el-icon><Plus /></el-icon> 新增人物（后台占位，待确认后接入）
      </el-button>
    </div>
    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="name" label="姓名" width="100" />
      <el-table-column prop="title" label="头衔" width="140" />
      <el-table-column label="类别" width="120">
        <template #default="{ row }">
          <el-tag size="small">{{ row.category === 'scholar' ? '耕读' : row.category === 'filial' ? '孝德' : row.category === 'opera' ? '戏曲' : '当代乡贤' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="bio" label="简介" show-overflow-tooltip min-width="200" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'online' ? 'success' : 'info'" size="small">{{ row.status === 'online' ? '上架' : '下架' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small">编辑</el-button>
          <el-button link :type="row.status === 'online' ? 'warning' : 'success'" size="small" @click="toggle(row)">{{ row.status === 'online' ? '下架' : '上架' }}</el-button>
          <el-button link type="danger" size="small" @click="del(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
