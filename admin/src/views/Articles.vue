<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api/request'

const router = useRouter()

const categories = ref([])
const list = ref([])
const loading = ref(false)

const filters = ref({ categoryCode: '', status: '' })

async function loadList() {
  loading.value = true
  try {
    const params = {}
    if (filters.value.categoryCode) params.categoryCode = filters.value.categoryCode
    if (filters.value.status) params.status = filters.value.status
    list.value = await api.get('/articles', { params })
  } finally { loading.value = false }
}

onMounted(async () => {
  categories.value = await api.get('/categories/all')
  await loadList()
})

async function toggleStatus(row) {
  const newStatus = row.status === 'online' ? 'offline' : 'online'
  await api.put(`/articles/${row.id}`, { status: newStatus })
  row.status = newStatus
  ElMessage.success(newStatus === 'online' ? '已上架' : '已下架')
}

async function deleteItem(row) {
  await ElMessageBox.confirm(`确定删除"${row.title}"？`, '提示', { type: 'warning' })
  await api.delete(`/articles/${row.id}`)
  ElMessage.success('删除成功')
  await loadList()
}

function getCategoryName(code) {
  const c = categories.value.find(c => c.code === code)
  return c?.name || code
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>文化内容管理</h2>
      <el-button type="primary" @click="$router.push('/articles/new')">
        <el-icon><Plus /></el-icon> 新增条目
      </el-button>
    </div>

    <div style="display:flex;gap:12px;margin-bottom:16px">
      <el-select v-model="filters.categoryCode" placeholder="全部栏目" clearable style="width:160px">
        <el-option v-for="c in categories" :key="c.code" :label="c.name" :value="c.code" />
      </el-select>
      <el-select v-model="filters.status" placeholder="全部状态" clearable style="width:120px">
        <el-option label="上架" value="online" />
        <el-option label="下架" value="offline" />
      </el-select>
      <el-button type="primary" @click="loadList">查询</el-button>
      <el-button @click="filters={categoryCode:'',status:''};loadList()">重置</el-button>
    </div>

    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column label="排序" prop="sort" width="70" align="center" />
      <el-table-column prop="title" label="标题" min-width="180">
        <template #default="{ row }">
          <div>{{ row.title }}</div>
          <div v-if="row.subtitle" style="font-size:12px;color:#999">{{ row.subtitle }}</div>
        </template>
      </el-table-column>
      <el-table-column label="栏目" width="120">
        <template #default="{ row }">{{ getCategoryName(row.category_code) }}</template>
      </el-table-column>
      <el-table-column prop="summary" label="摘要" show-overflow-tooltip min-width="200" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }">
          <el-tag :type="row.status === 'online' ? 'success' : 'info'" size="small">
            {{ row.status === 'online' ? '上架' : '下架' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="updated_at" label="更新时间" width="170" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" size="small" @click="$router.push(`/articles/${row.id}/edit`)">编辑</el-button>
          <el-button link :type="row.status === 'online' ? 'warning' : 'success'" size="small" @click="toggleStatus(row)">
            {{ row.status === 'online' ? '下架' : '上架' }}
          </el-button>
          <el-button link type="danger" size="small" @click="deleteItem(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>
