import axios from 'axios'

// 后端 API 地址，生产部署后改为实际地址
const API_BASE = '/api'

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
})

export default api
