<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../api/request'

const list = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try { list.value = await api.get('/events') }
  finally { loading.value = false }
}
onMounted(load)

async function updateStatus(row) {
  await api.put(`/events/${row.id}`, { status: row.status })
  ElMessage.success('已保存')
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>事件管理</h2>
    </div>
    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="occurred_at" label="时间" width="180" />
      <el-table-column prop="module" label="模块" width="120">
        <template #default="{ row }">
          {{ row.module === 'camera' ? '视频监控' : row.module === 'drone' ? '无人机巡检' : '停车道闸' }}
        </template>
      </el-table-column>
      <el-table-column prop="category" label="类别" width="120" />
      <el-table-column prop="point_name" label="点位" width="140" />
      <el-table-column prop="level" label="级别" width="100">
        <template #default="{ row }">
          <el-tag size="small" :type="row.level === 'warning' ? 'warning' : row.level === 'normal' ? '' : 'info'">
            {{ row.level === 'warning' ? '警告' : row.level === 'normal' ? '普通' : '提示' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="note" label="备注" show-overflow-tooltip />
      <el-table-column label="处置状态" width="140">
        <template #default="{ row }">
          <el-select v-model="row.status" size="small" @change="updateStatus(row)">
            <el-option label="待处理" value="pending" />
            <el-option label="整改中" value="doing" />
            <el-option label="已闭环" value="done" />
          </el-select>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
