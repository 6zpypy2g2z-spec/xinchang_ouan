// 藕岸村 - PM2 商用部署配置
// 使用:  cd server && npm i -g pm2 && pm2 start ecosystem.config.js
module.exports = {
  apps: [{
    name: 'xinouan-digital-culture',
    script: 'index.js',
    cwd: __dirname,
    instances: 1,                    // 单实例（SQLite 不支持多进程并发写）
    exec_mode: 'fork',
    node_args: '--max-old-space-size=512',
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000,
      // ========== 商用必需环境变量 ==========
      // JWT_SECRET 必须在部署时用 setx 或 pm2 env:set 配置
      // 不要把密钥硬编码提交到 git！
      JWT_SECRET:          process.env.JWT_SECRET          || '',
      AMAP_KEY:            process.env.AMAP_KEY            || '',
      AMAP_SECURITY_CODE:  process.env.AMAP_SECURITY_CODE  || '',
      MAP_PROVIDER:        process.env.MAP_PROVIDER        || 'amap',
      ORTHO_TILE_URL:      process.env.ORTHO_TILE_URL      || '',
      // 运行模块（全 mock，对接真实平台时改 useRealPlatform=true 并填 token）
      CAMERA_URL:   process.env.CAMERA_URL   || '',
      CAMERA_TOKEN: process.env.CAMERA_TOKEN || '',
      DRONE_URL:    process.env.DRONE_URL    || '',
      DRONE_KEY:    process.env.DRONE_KEY    || '',
      PARKING_URL:  process.env.PARKING_URL  || '',
      PARKING_TOKEN:process.env.PARKING_TOKEN|| '',
    },
    // 崩溃自动重启（最多 10 次 / 分钟）
    autorestart: true,
    watch: false,
    max_memory_restart: '300M',
    min_uptime: '3s',
    max_restarts: 10,
    restart_delay: 1000,
    // 日志落盘 + 轮转
    error_file: './logs/pm2-error.log',
    out_file:   './logs/pm2-out.log',
    log_date_format: 'YYYY-MM-DD HH:mm:ss',
    merge_logs: true,
  }],
}
