#!/usr/bin/env bash
# 重置数据库 - 清空所有后台录入数据，重新 seed
# 仅当你想把后台数据恢复到初始种子状态时才运行
set -e
cd "$(dirname "$0")"
echo "⚠️  警告：这将删除所有后台录入数据！"
read -p "确认重置吗？(输入 yes 继续): " CONFIRM
if [ "$CONFIRM" != "yes" ]; then echo "已取消"; exit 0; fi
rm -f db/xinouan.db db/xinouan.db-wal db/xinouan.db-shm
echo "✅ DB 已删除，下次启动会自动重新 seed"
