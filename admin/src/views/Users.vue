<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api/request'

const list = ref([])
const loading = ref(false)
const showAdd = ref(false)
const newUser = ref({ username: '', password: '', role: 'editor', displayName: '' })

async function load() {
  loading.value = true
  try { list.value = await api.get('/auth/users') }
  finally { loading.value = false }
}
onMounted(load)

async function addUser() {
  await api.post('/auth/users', newUser.value)
  showAdd.value = false
  newUser.value = { username: '', password: '', role: 'editor', displayName: '' }
  ElMessage.success('创建成功')
  await load()
}

async function changeRole(row, role) {
  await api.put(`/auth/users/${row.id}`, { role })
  row.role = role
  ElMessage.success('已更新')
}

async function del(row) {
  await ElMessageBox.confirm(`确定删除用户"${row.username}"？`, '提示', { type: 'warning' })
  await api.delete(`/auth/users/${row.id}`)
  ElMessage.success('已删除')
  await load()
}
</script>

<template>
  <div class="page-card">
    <div class="page-header">
      <h2>用户管理</h2>
      <el-button type="primary" @click="showAdd = true">
        <el-icon><Plus /></el-icon> 新增用户
      </el-button>
    </div>
    <el-table :data="list" v-loading="loading" stripe>
      <el-table-column prop="username" label="用户名" width="140" />
      <el-table-column prop="display_name" label="昵称" width="140" />
      <el-table-column label="角色" width="160">
        <template #default="{ row }">
          <el-select v-model="row.role" size="small" @change="changeRole(row, row.role)" :disabled="row.username === 'admin'">
            <el-option label="管理员" value="admin" />
            <el-option label="编辑" value="editor" />
          </el-select>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" width="180" />
      <el-table-column label="操作" width="100">
        <template #default="{ row }">
          <el-button v-if="row.username !== 'admin'" link type="danger" size="small" @click="del(row)">删除</el-button>
          <span v-else style="color:#ccc;font-size:12px">默认账号</span>
        </template>
      </el-table-column>
    </el-table>
  </div>

  <el-dialog v-model="showAdd" title="新增用户" width="400px">
    <el-form :model="newUser" label-width="80px">
      <el-form-item label="用户名"><el-input v-model="newUser.username" /></el-form-item>
      <el-form-item label="密码"><el-input v-model="newUser.password" type="password" /></el-form-item>
      <el-form-item label="昵称"><el-input v-model="newUser.displayName" /></el-form-item>
      <el-form-item label="角色">
        <el-select v-model="newUser.role">
          <el-option label="管理员" value="admin" />
          <el-option label="编辑" value="editor" />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showAdd = false">取消</el-button>
      <el-button type="primary" @click="addUser">确定</el-button>
    </template>
  </el-dialog>
</template>
