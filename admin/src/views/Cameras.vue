<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../api/request'

const list = ref([])
const loading = ref(false)

async function load() {
  loading.value = true
  try { list.value = await api.get('/cameras') }
  finally { loading.value = false }
}
onMounted(load)

async function updateStatus(row) {
  await api.put(`/cameras/${row.id}`, { status: row.status })
  ElMessage.success('已保存')
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>摄像头配置</h2>
      <el-button type="primary">
        <el-icon><Plus /></el-icon> 新增摄像头（占位）
      </el-button>
    </div>
    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="name" label="名称" width="160" />
      <el-table-column prop="group_name" label="分组" width="140" />
      <el-table-column prop="village" label="自然村" width="120" />
      <el-table-column label="状态" width="140">
        <template #default="{ row }">
          <el-select v-model="row.status" size="small" @change="updateStatus(row)">
            <el-option label="在线" value="online" />
            <el-option label="离线" value="offline" />
            <el-option label="异常" value="error" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="last_online_at" label="最后在线" width="180" />
    </el-table>
  </div>
</template>
