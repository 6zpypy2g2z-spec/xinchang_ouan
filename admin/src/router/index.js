import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/login', component: () => import('../views/Login.vue'), meta: { noAuth: true } },
  { path: '/change-password', component: () => import('../views/ChangePassword.vue') },
  {
    path: '/',
    component: () => import('../layouts/AdminLayout.vue'),
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '控制台' } },

      // 文化内容管理
      { path: 'articles', component: () => import('../views/Articles.vue'), meta: { title: '文化内容管理' } },
      { path: 'articles/new', component: () => import('../views/ArticleEdit.vue'), meta: { title: '新增条目' } },
      { path: 'articles/:id/edit', component: () => import('../views/ArticleEdit.vue'), meta: { title: '编辑条目' } },
      { path: 'persons', component: () => import('../views/Persons.vue'), meta: { title: '乡贤人物管理' } },

      // 首页配置
      { path: 'home', component: () => import('../views/HomeConfig.vue'), meta: { title: '首页配置' } },

      // 点位与地图
      { path: 'points', component: () => import('../views/Points.vue'), meta: { title: '点位地图' } },

      // 素材库
      { path: 'assets', component: () => import('../views/Assets.vue'), meta: { title: '素材库' } },

      // 运行模块配置
      { path: 'cameras', component: () => import('../views/Cameras.vue'), meta: { title: '摄像头配置' } },
      { path: 'drones', component: () => import('../views/Drones.vue'), meta: { title: '无人机配置' } },
      { path: 'parking', component: () => import('../views/Parking.vue'), meta: { title: '停车道闸' } },
      { path: 'events', component: () => import('../views/Events.vue'), meta: { title: '事件管理' } },

      // 用户管理
      { path: 'users', component: () => import('../views/Users.vue'), meta: { title: '用户管理', requireAdmin: true } },
    ]
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to) => {
  const token = localStorage.getItem('admin_token')
  if (to.meta.noAuth) {
    if (token) return '/'
    return
  }
  if (!token) return '/login'
})

export default router
