<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../api/request'

const parking = ref(null)
const loading = ref(false)

async function load() {
  loading.value = true
  try { parking.value = await api.get('/parking') }
  finally { loading.value = false }
}
onMounted(load)

async function save() {
  await api.put(`/parking/${parking.value.id}`, parking.value)
  ElMessage.success('已保存')
}
</script>

<template>
  <div class="page-card" v-loading="loading">
    <div class="page-header">
      <h2>停车道闸配置</h2>
      <el-button type="primary" @click="save">保存</el-button>
    </div>
    <el-form v-if="parking" :model="parking" label-width="120px" style="max-width:500px">
      <el-form-item label="停车场名称">
        <el-input v-model="parking.name" />
      </el-form-item>
      <el-form-item label="车位总数">
        <el-input-number v-model="parking.total" :min="0" />
      </el-form-item>
      <el-form-item label="已用">
        <el-input-number v-model="parking.used" :min="0" :max="parking.total" />
      </el-form-item>
      <el-form-item label="余位">
        <el-input-number v-model="parking.available" :min="0" />
      </el-form-item>
      <el-form-item label="入口道闸">
        <el-select v-model="parking.entry_barrier">
          <el-option label="在线" value="online" />
          <el-option label="离线" value="offline" />
        </el-select>
      </el-form-item>
      <el-form-item label="出口道闸">
        <el-select v-model="parking.exit_barrier">
          <el-option label="在线" value="online" />
          <el-option label="离线" value="offline" />
        </el-select>
      </el-form-item>
    </el-form>
  </div>
</template>
