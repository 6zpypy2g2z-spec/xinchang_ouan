<script setup>
import { ref, onMounted } from 'vue'
import api from '../api/request'

const stats = ref({})
const recentEvents = ref([])

onMounted(async () => {
  try {
    const [cats, arts, cams, events, parking] = await Promise.all([
      api.get('/categories/all'),
      api.get('/articles'),
      api.get('/cameras'),
      api.get('/events'),
      api.get('/parking'),
    ])
    const onlineCams = cams.filter(c => c.status === 'online').length
    stats.value = {
      catCount: cats.length,
      artCount: arts.length,
      personCount: (await api.get('/persons')).length,
      onlineCams,
      totalCams: cams.length,
      pendingEvents: events.filter(e => e.status === 'pending').length,
      parkingUsed: parking?.used || 0,
      parkingTotal: parking?.total || 0,
    }
    recentEvents.value = events.slice(0, 5)
  } catch (e) {
    console.error(e)
  }
})
</script>

<template>
  <div>
    <div class="stat-row">
      <div class="stat-card">
        <div class="num">{{ stats.catCount || 0 }}</div>
        <div class="label">文化栏目</div>
      </div>
      <div class="stat-card">
        <div class="num">{{ stats.artCount || 0 }}</div>
        <div class="label">内容条目</div>
      </div>
      <div class="stat-card">
        <div class="num">{{ stats.personCount || 0 }}</div>
        <div class="label">乡贤人物</div>
      </div>
      <div class="stat-card">
        <div class="num">{{ stats.onlineCams || 0 }}/{{ stats.totalCams || 0 }}</div>
        <div class="label">摄像头在线/总数</div>
      </div>
      <div class="stat-card">
        <div class="num" style="color:#a83232">{{ stats.pendingEvents || 0 }}</div>
        <div class="label">待处理事件</div>
      </div>
      <div class="stat-card">
        <div class="num">{{ stats.parkingUsed || 0 }}/{{ stats.parkingTotal || 0 }}</div>
        <div class="label">停车场已用/总数</div>
      </div>
    </div>

    <div class="page-card">
      <div class="page-header">
        <h2>最近事件</h2>
        <el-button link type="primary" @click="$router.push('/events')">查看全部</el-button>
      </div>
      <el-table :data="recentEvents" stripe>
        <el-table-column prop="occurred_at" label="时间" width="180" />
        <el-table-column prop="module" label="模块" width="120">
          <template #default="{ row }">
            {{ row.module === 'camera' ? '视频监控' : row.module === 'drone' ? '无人机巡检' : '停车道闸' }}
          </template>
        </el-table-column>
        <el-table-column prop="point_name" label="点位" width="160" />
        <el-table-column prop="category" label="类别" width="120" />
        <el-table-column prop="note" label="备注" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'pending' ? 'danger' : row.status === 'doing' ? 'warning' : 'success'" size="small">
              {{ row.status === 'pending' ? '待处理' : row.status === 'doing' ? '整改中' : '已闭环' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="page-card" style="margin-top:16px">
      <div class="page-header">
        <h2>快速操作</h2>
      </div>
      <div style="display:flex;gap:12px;flex-wrap:wrap">
        <el-button type="primary" @click="$router.push('/articles/new')">
          <el-icon><Plus /></el-icon> 新增文化条目
        </el-button>
        <el-button @click="$router.push('/home')">
          <el-icon><Setting /></el-icon> 首页配置
        </el-button>
        <el-button @click="window.open('http://localhost:5173', '_blank')">
          <el-icon><View /></el-icon> 预览大屏
        </el-button>
      </div>
    </div>
  </div>
</template>
