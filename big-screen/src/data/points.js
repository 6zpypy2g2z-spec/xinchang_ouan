// 点位 Point - 村域地图上的标记点
export const points = [
  // 自然村（六个）
  { id: 'pt-v1', name: '藕岸村', type: 'village', village: '藕岸', lng: 120.87, lat: 29.55, icon: 'village', sort: 1, visible: true },
  { id: 'pt-v2', name: '下岛',   type: 'village', village: '下岛',   lng: 120.86, lat: 29.555, icon: 'village', sort: 2, visible: true },
  { id: 'pt-v3', name: '美桥湾', type: 'village', village: '美桥湾', lng: 120.875, lat: 29.558, icon: 'village', sort: 3, visible: true },
  { id: 'pt-v4', name: '孟石家', type: 'village', village: '孟石家', lng: 120.882, lat: 29.556, icon: 'village', sort: 4, visible: true },
  { id: 'pt-v5', name: '上马石', type: 'village', village: '上马石', lng: 120.868, lat: 29.548, icon: 'village', sort: 5, visible: true },
  { id: 'pt-v6', name: '蟠龙山', type: 'village', village: '蟠龙山', lng: 120.89,  lat: 29.54,  icon: 'village', sort: 6, visible: true },

  // 文化点位
  { id: 'pt-c1', name: '真君大庙',     type: 'culture', village: '藕岸', lng: 120.875, lat: 29.548, icon: 'temple',  refArticleId: 'a101', sort: 1, visible: true },
  { id: 'pt-c2', name: '观音堂路廊戏台', type: 'culture', village: '藕岸', lng: 120.872, lat: 29.550, icon: 'stage',   refArticleId: 'a102', sort: 2, visible: true },
  { id: 'pt-c3', name: '文昌阁',       type: 'culture', village: '藕岸', lng: 120.873, lat: 29.549, icon: 'pavilion', refArticleId: 'a103', sort: 3, visible: true },
  { id: 'pt-c4', name: '衍庆祠',       type: 'culture', village: '藕岸', lng: 120.871, lat: 29.551, icon: 'shrine',  refArticleId: 'a104', sort: 4, visible: true },
  { id: 'pt-c5', name: '藕津古渡',     type: 'culture', village: '藕岸', lng: 120.865, lat: 29.545, icon: 'ferry',   refArticleId: 'a001', sort: 5, visible: true },
  { id: 'pt-c6', name: '六朝墓群',     type: 'culture', village: '孟石家', lng: 120.885, lat: 29.553, icon: 'tomb',   refArticleId: 'a003', sort: 6, visible: true },

  // 摄像头点位（设备）
  { id: 'pt-cam1', name: '村口主入口',   type: 'camera', village: '藕岸', lng: 120.869, lat: 29.554, icon: 'camera', sort: 1, visible: true },
  { id: 'pt-cam2', name: '古建群周界',   type: 'camera', village: '藕岸', lng: 120.873, lat: 29.550, icon: 'camera', sort: 2, visible: true },
  { id: 'pt-cam3', name: '黄泽江岸线',   type: 'camera', village: '藕岸', lng: 120.862, lat: 29.543, icon: 'camera', sort: 3, visible: true },
  { id: 'pt-cam4', name: '苗木基地',     type: 'camera', village: '上马石', lng: 120.866, lat: 29.546, icon: 'camera', sort: 4, visible: true },
  { id: 'pt-cam5', name: '停车场入口',   type: 'camera', village: '藕岸', lng: 120.871, lat: 29.553, icon: 'camera', sort: 5, visible: true },

  // 停车场
  { id: 'pt-p1', name: '藕岸主停车场', type: 'parking', village: '藕岸', lng: 120.871, lat: 29.553, icon: 'parking', sort: 1, visible: true },
]

export function getPointsByType(type) {
  return points.filter(p => p.type === type && p.visible)
}

export function getVillagePoints() {
  return points.filter(p => p.type === 'village' && p.visible)
}

export function getCulturePoints() {
  return points.filter(p => p.type === 'culture' && p.visible)
}

export function getDevicePoints() {
  return points.filter(p => ['camera', 'parking'].includes(p.type) && p.visible)
}
