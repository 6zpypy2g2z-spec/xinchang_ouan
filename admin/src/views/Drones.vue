<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../api/request'

const drones = ref([])
const issues = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try {
    drones.value = await api.get('/drones')
    issues.value = await api.get('/drone-issues')
  } finally { loading.value = false }
}
onMounted(load)

async function updateIssue(row) {
  await api.put(`/drone-issues/${row.id}`, { handle_status: row.handle_status })
  ElMessage.success('已保存')
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>无人机巡检任务</h2>
    </div>
    <el-table :data="drones" v-loading="loading" stripe>
      <el-table-column prop="name" label="任务名称" width="200" />
      <el-table-column prop="scope" label="巡检范围" show-overflow-tooltip />
      <el-table-column prop="cycle" label="周期" width="120" />
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag size="small">{{ row.status === 'flying' ? '巡检中' : row.status === 'standby' ? '待命' : '已返航' }}</el-tag>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <div class="page-card">
    <div class="page-header">
      <h2>隐患清单</h2>
    </div>
    <el-table :data="issues" v-loading="loading" stripe>
      <el-table-column prop="location" label="位置" width="180" />
      <el-table-column prop="category" label="类别" width="120" />
      <el-table-column prop="reported_at" label="上报时间" width="180" />
      <el-table-column prop="note" label="备注" show-overflow-tooltip />
      <el-table-column label="处置状态" width="140">
        <template #default="{ row }">
          <el-select v-model="row.handle_status" size="small" @change="updateIssue(row)">
            <el-option label="待处理" value="pending" />
            <el-option label="整改中" value="doing" />
            <el-option label="已闭环" value="done" />
          </el-select>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
