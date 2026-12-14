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
