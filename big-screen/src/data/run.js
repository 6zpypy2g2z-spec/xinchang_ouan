// ===== 运行模块 mock 数据 =====

// 摄像头 Camera
export const cameras = [
  { id: 'cam001', name: '村口主入口', group: '村口道路', village: '藕岸',   status: 'online',  pointId: 'pt-cam1', lastOnlineAt: '2026-12-12 09:00' },
  { id: 'cam002', name: '下岛村口',   group: '村口道路', village: '下岛',   status: 'online',  pointId: '',        lastOnlineAt: '2026-12-12 09:00' },
  { id: 'cam003', name: '古建群周界', group: '古建文化', village: '藕岸',   status: 'online',  pointId: 'pt-cam2', lastOnlineAt: '2026-12-12 09:00' },
  { id: 'cam004', name: '真君大庙前', group: '古建文化', village: '藕岸',   status: 'online',  pointId: '',        lastOnlineAt: '2026-12-12 09:00' },
  { id: 'cam005', name: '黄泽江岸线', group: '水域山林', village: '藕岸',   status: 'online',  pointId: 'pt-cam3', lastOnlineAt: '2026-12-12 09:00' },
  { id: 'cam006', name: '蟠龙山观景', group: '水域山林', village: '蟠龙山', status: 'offline', pointId: '',        lastOnlineAt: '2026-12-12 06:30' },
  { id: 'cam007', name: '苗木基地',   group: '产业区域', village: '上马石', status: 'online',  pointId: 'pt-cam4', lastOnlineAt: '2026-12-12 09:00' },
  { id: 'cam008', name: '停车场入口', group: '停车区域', village: '藕岸',   status: 'online',  pointId: 'pt-cam5', lastOnlineAt: '2026-12-12 09:00' },
  { id: 'cam009', name: '停车场出口', group: '停车区域', village: '藕岸',   status: 'error',   pointId: '',        lastOnlineAt: '2026-12-11 22:00' },
]

// 摄像头分组
export const cameraGroups = [
  { name: '村口道路', cameras: cameras.filter(c => c.group === '村口道路') },
  { name: '古建文化场所', cameras: cameras.filter(c => c.group === '古建文化') },
  { name: '水域山林', cameras: cameras.filter(c => c.group === '水域山林') },
  { name: '产业区域', cameras: cameras.filter(c => c.group === '产业区域') },
  { name: '停车区域', cameras: cameras.filter(c => c.group === '停车区域') },
]

// 无人机巡检
export const droneMissions = [
  {
    id: 'dm001', name: '黄泽江岸线常规巡检',
    scope: '江岸线、山林、苗木基地、古建群屋面、新村公共区域',
    cycle: '每周一次', status: 'standby',
    issues: [
      { id: 'iss001', location: '真君大庙西侧屋面', category: '建筑隐患', reportedAt: '2026-12-10 08:30', handleStatus: 'pending', photo: '' },
      { id: 'iss002', location: '蟠龙山北坡',       category: '林木异常', reportedAt: '2026-12-09 14:20', handleStatus: 'doing',   photo: '' },
      { id: 'iss003', location: '苗木基地边缘',     category: '界桩移位', reportedAt: '2026-12-08 10:00', handleStatus: 'done',    photo: '' },
    ]
  },
  {
    id: 'dm002', name: '新村公共区域巡检',
    scope: '蟠龙山新村、党群服务中心、文化礼堂',
    cycle: '每两周一次', status: 'returned',
    issues: []
  },
]

// 停车道闸
export const parking = {
  lotId: 'pk01', name: '藕岸主停车场',
  total: 120, available: 36, used: 84,
  entryBarrier: 'online', exitBarrier: 'online',
  records: [
    { time: '2026-12-12 08:55', gate: 'entry', plate: '浙D·2****', type: 'visitor' },
    { time: '2026-12-12 08:42', gate: 'entry', plate: '浙D·9****', type: 'resident' },
    { time: '2026-12-12 08:30', gate: 'exit',  plate: '浙D·3****', type: 'visitor' },
    { time: '2026-12-12 08:15', gate: 'entry', plate: '浙D·7****', type: 'visitor' },
    { time: '2026-12-12 08:00', gate: 'exit',  plate: '浙D·5****', type: 'resident' },
  ],
  alerts: []
}

// 事件列表
export const events = [
  { id: 'ev001', module: 'camera', category: '安防告警', pointName: '古建群周界', level: 'normal',  status: 'pending', occurredAt: '2026-12-12 09:10', note: '检测到夜间异常移动物体' },
  { id: 'ev002', module: 'drone',  category: '巡检隐患', pointName: '真君大庙西侧', level: 'warning', status: 'pending', occurredAt: '2026-12-10 08:30', note: '屋面瓦片疑似脱落' },
  { id: 'ev003', module: 'parking', category: '停车异常', pointName: '停车场出口', level: 'normal',  status: 'pending', occurredAt: '2026-12-12 07:45', note: '道闸离线，需检修' },
  { id: 'ev004', module: 'camera', category: '设备离线', pointName: '蟠龙山观景', level: 'info',    status: 'doing',   occurredAt: '2026-12-12 06:30', note: '摄像头离线' },
  { id: 'ev005', module: 'drone',  category: '巡检隐患', pointName: '蟠龙山北坡', level: 'warning', status: 'doing',   occurredAt: '2026-12-09 14:20', note: '林木异常生长，疑似病虫害' },
  { id: 'ev006', module: 'drone',  category: '巡检隐患', pointName: '苗木基地边缘', level: 'info', status: 'done',    occurredAt: '2026-12-08 10:00', note: '界桩移位，已处理' },
]

// 首页配置
export const homeConfig = {
  siteTitle: '藕溪八百年 · 一脉藕岸村',
  siteSubtitle: '藕岸村数字文化展示大屏',
}

// 首页数字卡片
export const homeStats = [
  { label: '总户数',     value: 688,  unit: '户' },
  { label: '总人口',     value: 1896, unit: '人' },
  { label: '姓氏数',     value: 12,  unit: '姓' },
  { label: '台门数',     value: 46,  unit: '座' },
  { label: '文物点数',   value: 9,   unit: '处' },
  { label: '苗木品种数', value: 120, unit: '种' },
]

// 村史时间轴
export const homeTimeline = [
  { era: '南宋',      event: '开基立村',   desc: '石氏肇基，鲍氏继之，村始成聚落。' },
  { era: '明嘉靖',    event: '吕氏鼎盛',   desc: '吕氏一族繁盛，成村中望族。' },
  { era: '清嘉庆',    event: '古建重修',   desc: '真君大庙等建筑重修，村落格局定型。' },
  { era: '1938年',    event: '首个党支部', desc: '新昌第一个农村党支部在藕岸成立。' },
  { era: '改革开放',  event: '花木富民',   desc: '从水稻到花木苗木，产业转型富民。' },
  { era: '2025年',    event: '今日新村',   desc: '蟠龙山新居建成，古建异地复建。' },
]

// 无人机隐患（从 droneMissions 聚合）
export const droneIssues = droneMissions.flatMap(m => m.issues || [])

// 告警汇总
export const alertSummary = {
  deviceOnline: 8,
  deviceTotal: 9,
  pendingEvents: 3,
  updateTime: '2026-12-12 09:12'
}
