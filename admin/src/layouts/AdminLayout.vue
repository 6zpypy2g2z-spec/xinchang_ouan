<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../stores/user'
import { RouterView } from 'vue-router'
import { ElMessageBox } from 'element-plus'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const menus = [
  { path: '/dashboard', title: '控制台', icon: 'Odometer' },
  { path: '/articles', title: '文化内容', icon: 'Reading' },
  { path: '/persons', title: '乡贤人物', icon: 'User' },
  { path: '/home', title: '首页配置', icon: 'House' },
  { path: '/points', title: '点位地图', icon: 'Location' },
  { path: '/assets', title: '素材库', icon: 'Picture' },
  {
    path: '/ops', title: '运行管理', icon: 'Monitor',
    children: [
      { path: '/cameras', title: '摄像头' },
      { path: '/drones', title: '无人机' },
      { path: '/parking', title: '停车道闸' },
      { path: '/events', title: '事件管理' },
    ]
  },
]

function handleCommand(cmd) {
  if (cmd === 'preview') {
    window.open('http://localhost:5173', '_blank')
  } else if (cmd === 'logout') {
    ElMessageBox.confirm('确认退出登录？', '提示', { type: 'warning' }).then(() => {
      userStore.logout()
      router.push('/login')
    }).catch(() => {})
  }
}

function isActive(path) {
  if (route.path === path) return true
  if (path !== '/dashboard' && route.path.startsWith(path)) return true
  return false
}
</script>

<template>
  <div class="admin-layout">
    <aside class="sidebar">
      <div class="sidebar-logo">
        藕岸村管理后台
        <span class="sub">数字文化大屏 · CMS</span>
      </div>
      <el-menu
        :default-active="route.path"
        router
        background-color="#2c3e50"
        text-color="#b0bec5"
        active-text-color="#fff"
      >
        <template v-for="m in menus" :key="m.path">
          <el-menu-item v-if="!m.children" :index="m.path">
            <el-icon><component :is="m.icon" /></el-icon>
            <span>{{ m.title }}</span>
          </el-menu-item>
          <el-sub-menu v-else :index="m.path">
            <template #title>
              <el-icon><component :is="m.icon" /></el-icon>
              <span>{{ m.title }}</span>
            </template>
            <el-menu-item v-for="c in m.children" :key="c.path" :index="c.path">
              {{ c.title }}
            </el-menu-item>
          </el-sub-menu>
        </template>
        <el-menu-item v-if="userStore.isAdmin" index="/users">
          <el-icon><UserFilled /></el-icon>
          <span>用户管理</span>
        </el-menu-item>
      </el-menu>
    </aside>

    <div class="main-area">
      <div class="topbar">
        <div class="page-title">{{ route.meta.title || '' }}</div>
        <div class="user-info">
          <el-button size="small" @click="handleCommand('preview')">
            <el-icon><View /></el-icon>
            预览大屏
          </el-button>
          <el-dropdown @command="handleCommand">
            <span style="cursor:pointer;display:flex;align-items:center;gap:6px">
              <el-icon><User /></el-icon>
              {{ userStore.user?.displayName || userStore.user?.username }}
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="preview">预览大屏</el-dropdown-item>
                <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </div>
      <div class="content">
        <RouterView />
      </div>
    </div>
  </div>
</template>
