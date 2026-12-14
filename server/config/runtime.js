/**
 * 运行模块接入配置
 * =========================
 * 一期：全部使用 mock 数据（数据库种子 + 内存模拟）
 * 后续对接真实平台时，只需修改 useRealXxx = true + 填入平台地址/鉴权
 * 所有路由和页面代码都不用动
 */

module.exports = {
  // ========== 地图 ==========
  map: {
    provider: process.env.MAP_PROVIDER || 'amap',
    amap: {
      key: process.env.AMAP_KEY || '',           // ⚠️ 商用必须设环境变量，别硬编码
      securityJsCode: process.env.AMAP_SECURITY_CODE || '',
      version: '2.0',
      // 默认视图中心（藕岸村）
      center: [120.87, 29.55],
      zoom: 17,
      // 样式：normal(标准) | dark | light | satellite(卫星图，可作正射影像过渡)
      style: 'amap://styles/normal',
      // 后期正射影像 tile 模板（provider=orthophoto 时用）
      orthoTileUrl: process.env.ORTHO_TILE_URL || '',
    },
  },

  // ========== 运行模块统一配置 ==========
  runtime: {
    // 数据刷新间隔（秒），大屏轮询用
    refreshInterval: 10,

    // 全局兜底 - 当后端不可用时，前端显示 mock 数据
    fallbackMock: true,
  },

  // ========== 摄像头 ==========
  camera: {
    // 一期 mock；后续改为 true
    useRealPlatform: false,
    platform: {
      baseUrl: process.env.CAMERA_URL || 'http://camera-platform.local/api',
      auth: { type: 'bearer', token: process.env.CAMERA_TOKEN || '' },
      // 真实平台字段映射，对接时按实际接口调整
      fields: {
        id: 'deviceId',
        name: 'deviceName',
        streamUrl: 'rtspUrl',
        onlineStatus: 'status', // 约定 online/offline/error
        snapshotUrl: 'snapshot',
      },
    },
    // 一期 mock 返回结构（已含所有字段）
    mock: {
      // 数据来源：数据库 cameras 表（已由 seed 初始化）
      // 画面：占位，真实接入后由 stream_url / snapshot_url 提供
    },
  },

  // ========== 无人机 ==========
  drone: {
    useRealPlatform: false,
    platform: {
      baseUrl: process.env.DRONE_URL || 'http://drone-platform.local/api',
      auth: { type: 'apikey', key: process.env.DRONE_KEY || '' },
      fields: {
        missionId: 'taskId',
        liveUrl: 'liveStream',
        telemetry: 'flightData',
        battery: 'batteryPercent',
      },
    },
    mock: {},
  },

  // ========== 停车道闸 ==========
  parking: {
    useRealPlatform: false,
    platform: {
      baseUrl: process.env.PARKING_URL || 'http://parking-platform.local/api',
      auth: { type: 'token', token: process.env.PARKING_TOKEN || '' },
      fields: {
        totalSpots: 'total',
        available: 'free',
        barrierStatus: 'gateStatus',
        recentRecords: 'recentInOut',
      },
    },
    mock: {},
  },

  // ========== 事件告警 ==========
  events: {
    useRealPlatform: false,
    // 事件可来自：摄像头告警、无人机隐患、道闸异常（三个源头汇聚）
    aggregator: ['camera', 'drone', 'parking'],
    mock: {},
  },

  // ========== 对接说明（给后续对接人员看）==========
  /**
   * 接入方式：
   * 1. 在 .env 或启动时设置环境变量（CAMERA_URL, CAMERA_TOKEN 等）
   * 2. 修改本文件 useRealXxx 为 true
   * 3. 如需字段映射，在对应 service.js 里调整 transform() 函数
   *    （service 内部已预留 mockTransform / realTransform 两个函数）
   * 4. 重启后端即可
   *
   * 统一返回结构（所有 service 都遵循）：
   * {
   *   data: { ...业务数据... },
   *   meta: {
   *     source: 'mock' | 'real',
   *     updatedAt: 'ISO 时间',
   *     platform: '平台名称（mock 时省略）',
   *   }
   * }
   */
}
