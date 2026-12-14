<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import api from '../api/request'

const list = ref([])
const loading = ref(false)
const filterType = ref('')

async function load() {
  loading.value = true
  try {
    const params = {}
    if (filterType.value) params.type = filterType.value
    list.value = await api.get('/uploads', { params })
  } finally { loading.value = false }
}

onMounted(load)

function onUpload(res) {
  ElMessage.success('上传成功')
  load()
}

async function del(row) {
  await api.delete(`/uploads/${row.id}`)
  ElMessage.success('已删除')
  await load()
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>素材库</h2>
      <div>
        <el-select v-model="filterType" placeholder="全部类型" clearable style="width:120px;margin-right:12px">
          <el-option label="图片" value="image" />
          <el-option label="音频" value="audio" />
          <el-option label="视频" value="video" />
        </el-select>
        <el-button @click="load">查询</el-button>
        <el-upload
          action="/api/uploads"
          :show-file-list="false"
          :on-success="onUpload"
          :on-error="(e) => ElMessage.error('上传失败: ' + (e?.message || '未知错误'))"
          style="display:inline-block;margin-left:12px"
        >
          <el-button type="primary">
            <el-icon><Upload /></el-icon> 上传
          </el-button>
        </el-upload>
      </div>
    </div>

    <el-empty v-if="!loading && list.length === 0" description="暂无素材" />
    <div v-else style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px">
      <div v-for="row in list" :key="row.id" style="border:1px solid #e8e8e8;padding:10px;text-align:center">
        <div style="height:120px;background:#f5f7fa;display:flex;align-items:center;justify-content:center;margin-bottom:8px">
          <el-icon :size="32" style="color:#999">
            <Picture v-if="row.type==='image'" />
            <VideoPlay v-else-if="row.type==='video'" />
            <Microphone v-else />
          </el-icon>
        </div>
        <div style="font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" :title="row.name">{{ row.name }}</div>
        <div style="font-size:11px;color:#999;margin-bottom:6px">{{ row.type }} · {{ Math.round(row.size/1024) }}KB</div>
        <el-button link type="danger" size="small" @click="del(row)">删除</el-button>
      </div>
    </div>
  </div>
</template>
