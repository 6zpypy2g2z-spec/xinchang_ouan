import { createRouter, createWebHashHistory } from 'vue-router'

const routes = [
  { path: '/', name: 'home', component: () => import('../views/Home.vue'), meta: { title: '藕溪八百年 · 一脉藕岸村' } },

  // 文化栏目
  { path: '/culture/heritage',   name: 'heritage',   component: () => import('../views/culture/Heritage.vue') },
  { path: '/culture/architecture', name: 'architecture', component: () => import('../views/culture/Architecture.vue') },
  { path: '/culture/redmemory',  name: 'redmemory',  component: () => import('../views/culture/RedMemory.vue') },
  { path: '/culture/celebrities', name: 'celebrities', component: () => import('../views/culture/Celebrities.vue') },
  { path: '/culture/flowers',    name: 'flowers',    component: () => import('../views/culture/Flowers.vue') },
  { path: '/culture/today',      name: 'today',      component: () => import('../views/culture/Today.vue') },
  { path: '/culture/water',      name: 'water',      component: () => import('../views/culture/Water.vue') },
  { path: '/culture/customs',    name: 'customs',    component: () => import('../views/culture/Customs.vue') },

  // 运行模块
  { path: '/ops/camera',   name: 'camera',   component: () => import('../views/ops/Camera.vue') },
  { path: '/ops/drone',    name: 'drone',    component: () => import('../views/ops/Drone.vue') },
  { path: '/ops/parking',  name: 'parking',  component: () => import('../views/ops/Parking.vue') },
  { path: '/ops/events',   name: 'events',   component: () => import('../views/ops/Events.vue') },

  // 详情页
  { path: '/detail/:type/:id', name: 'detail', component: () => import('../views/Detail.vue'), props: true },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.afterEach((to) => {
  if (to.meta?.title) {
    document.title = to.meta.title + ' · 藕岸村数字文化大屏'
  }
})

export default router
