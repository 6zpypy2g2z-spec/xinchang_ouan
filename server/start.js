// 藕岸村 PM2 启动入口（避开 PowerShell 编码/引号/管道坑）
// 用法: pm2 start start.js --name xinouan-digital-culture
const path = require('path')

// ====== 商用环境变量 ======
// 注意：key 直接硬编码，不走 process.env fallback 那套
// 要换 key 直接改这里
process.env.JWT_SECRET = process.env.JWT_SECRET || 'xinouan-commercial-change-me-later'
process.env.AMAP_KEY   = process.env.AMAP_KEY   || '7c847db7852715fcbdddeebe89772689'
process.env.PORT       = process.env.PORT       || '3000'
process.env.NODE_ENV   = 'production'

// ====== 确保工作目录对 ======
process.chdir(path.join(__dirname))

// ====== 启动主程序 ======
console.log('=== 藕岸村 PM2 启动入口 ===')
console.log('JWT_SECRET:', process.env.JWT_SECRET.substring(0, 8) + '...')
console.log('AMAP_KEY:', process.env.AMAP_KEY)
console.log('PORT:', process.env.PORT)

require('./index.js')
