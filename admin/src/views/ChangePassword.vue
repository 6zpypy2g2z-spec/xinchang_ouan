<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'
import api from '../api/request'

const router = useRouter()
const userStore = useUserStore()

const form = ref({ oldPassword: '', newPassword: '', confirmPassword: '' })
const loading = ref(false)

async function handleSubmit() {
  if (!form.value.oldPassword || !form.value.newPassword) {
    return ElMessage.warning('请填写所有字段')
  }
  if (form.value.newPassword.length < 6) {
    return ElMessage.warning('新密码至少 6 位')
  }
  if (form.value.newPassword !== form.value.confirmPassword) {
    return ElMessage.warning('两次输入的新密码不一致')
  }
  if (form.value.oldPassword === form.value.newPassword) {
    return ElMessage.warning('新密码不能跟旧密码一样')
  }

  loading.value = true
  try {
    await api.post('/auth/change-password', {
      oldPassword: form.value.oldPassword,
      newPassword: form.value.newPassword,
    })
    ElMessage.success('密码已更新，请重新登录')
    userStore.logout()
    router.push('/login')
  } catch (e) {
    ElMessage.error(e.response?.data?.error || '修改失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-title">🔐 修改默认密码</div>
      <div class="login-sub" style="color:#e6a23c">
        检测到你正在使用默认密码，为了安全必须立即修改
      </div>
      <el-form :model="form" @submit.prevent="handleSubmit" size="large" style="margin-top:20px">
        <el-form-item>
          <el-input v-model="form.oldPassword" type="password" placeholder="当前密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-input v-model="form.newPassword" type="password" placeholder="新密码（至少 6 位）" show-password />
        </el-form-item>
        <el-form-item>
          <el-input v-model="form.confirmPassword" type="password" placeholder="再输一次新密码" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width:100%" :loading="loading" @click="handleSubmit">确认修改</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>
