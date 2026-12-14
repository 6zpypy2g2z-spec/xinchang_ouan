// 文化栏目 Category
export const categories = [
  { id: 'c01', code: 'heritage',   name: '古村溯源', type: 'culture', sort: 1, visible: true },
  { id: 'c02', code: 'architecture', name: '古建寻踪', type: 'culture', sort: 2, visible: true },
  { id: 'c03', code: 'redmemory', name: '红色记忆', type: 'culture', sort: 3, visible: true },
  { id: 'c04', code: 'celebrities', name: '名士乡贤', type: 'culture', sort: 4, visible: true },
  { id: 'c05', code: 'flowers',   name: '花木富民', type: 'culture', sort: 5, visible: true },
  { id: 'c06', code: 'today',     name: '今日藕岸', type: 'culture', sort: 6, visible: true },
  { id: 'c07', code: 'water',     name: '黄泽江水文化', type: 'culture', sort: 7, visible: true },
  { id: 'c08', code: 'customs',   name: '风物日常', type: 'culture', sort: 8, visible: true },
]

export function getCategory(code) {
  return categories.find(c => c.code === code)
}
