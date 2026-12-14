import axios from 'axios'

const api = axios.create({
  // 用相对路径：前后端同域同端口部署（Express 同时 serve 静态 + API）
  // 开发时 Vite proxy 到 localhost:3000，生产时直接命中 Express 路由
  baseURL: '/api',
  timeout: 15000,
})

// 请求拦截器 - 自动加 token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('admin_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器 - 401 跳转登录
api.interceptors.response.use(
  res => res.data,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('admin_token')
      localStorage.removeItem('admin_user')
      window.location.hash = '#/login'
    }
    return Promise.reject(err)
  }
)

export default api
