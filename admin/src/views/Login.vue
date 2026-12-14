<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const form = ref({ username: '', password: '' })
const loading = ref(false)

async function handleLogin() {
  if (!form.value.username || !form.value.password) {
    ElMessage.warning('请填写账号密码')
    return
  }
  loading.value = true
  try {
    const data = await userStore.login(form.value.username, form.value.password)
    if (data.forceChange) {
      ElMessage.warning('首次登录，请先修改默认密码')
      router.push('/change-password')
    } else {
      ElMessage.success('登录成功')
      router.push('/')
    }
  } catch (e) {
    ElMessage.error(e.response?.data?.error || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-title">藕岸村管理后台</div>
      <div class="login-sub">数字文化大屏 · CMS 内容管理系统</div>
      <el-form :model="form" @submit.prevent="handleLogin" size="large">
        <el-form-item>
          <el-input v-model="form.username" placeholder="账号" :prefix-icon="'User'" />
        </el-form-item>
        <el-form-item>
          <el-input v-model="form.password" type="password" placeholder="密码" show-password :prefix-icon="'Lock'" @keyup.enter="handleLogin" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width:100%" :loading="loading" @click="handleLogin">登录</el-button>
        </el-form-item>
      </el-form>
      <div style="text-align:center;color:#bbb;font-size:12px">
        商用环境请立即修改默认密码
      </div>
    </div>
  </div>
</template>
