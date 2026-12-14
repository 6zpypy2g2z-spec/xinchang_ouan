// 人物 Person
export const persons = [
  {
    id: 'p001', category: 'scholar', name: '吕绍虞', title: '图书馆学家',
    bio: '中国现代图书馆学奠基人之一，曾任武汉大学图书馆学系主任、北京图书馆研究员。',
    deeds: '1906年生，1933年创办中华图书馆协会会刊，著有《中国目录学史稿》等，为中国图书馆事业发展作出重要贡献。',
    works: '《中国目录学史稿》《图书馆学概论》等',
    sort: 1, status: 'online'
  },
  {
    id: 'p002', category: 'scholar', name: '吕型伟', title: '著名教育家',
    bio: '中国当代著名教育家，被誉为"中国基础教育的活化石"。',
    deeds: '1918年生，从事教育工作70余年，提出"教育是未来的事业"等重要理念，推动中国基础教育改革。',
    works: '《吕型伟教育文集》',
    sort: 2, status: 'online'
  },
  {
    id: 'p003', category: 'opera', name: '吕爱宝', title: '越剧名伶',
    bio: '"王祥之走、吕爱宝之抖"，后任福鼎越剧团团长。',
    deeds: '自幼学艺，以"抖手"绝技闻名越坛，台风优雅，唱腔婉转，深受观众喜爱。',
    works: '代表作《梁祝》《红楼梦》',
    sort: 1, status: 'online'
  },
  {
    id: 'p004', category: 'filial', name: '石永寿', title: '元末孝子',
    bio: '"赤崖身代"，以身代父，孝心感动乡里。',
    deeds: '元末战乱，父遇危难，石永寿毅然以身代之。《元史》《明史》《南明石氏宗谱》均有记载。',
    works: '',
    sort: 1, status: 'online'
  },
  {
    id: 'p005', category: 'filial', name: '吕氏二庠生', title: '觐光 · 锡光',
    bio: '觐光侍母十余年，锡光事盲母三十余年。',
    deeds: '觐光公归家侍母十余载，晨昏定省；锡光公承继母志济困扶危，侍奉盲母三十余年，孝德闻于乡里。',
    works: '',
    sort: 2, status: 'online'
  },
  {
    id: 'p006', category: 'villager', name: '俞新妹', title: '花木带头人',
    bio: '人称"花木兰"，带领村民走上花木致富之路。',
    deeds: '改革开放初期率先试种花木，成功后带动全村发展苗木产业，成为藕岸花木富民的带头人。',
    works: '',
    sort: 1, status: 'online'
  },
]

// category 说明：scholar 耕读 / filial 孝德 / opera 戏曲 / villager 当代乡贤
export const categoryLabels = {
  scholar: '耕读教育',
  filial: '孝德家风',
  opera: '戏曲艺人',
  villager: '当代乡贤'
}

export function getPersonsByCategory(cat) {
  if (!cat) return persons.filter(p => p.status === 'online')
  return persons.filter(p => p.category === cat && p.status === 'online')
}

export function getPersonById(id) {
  return persons.find(p => p.id === id)
}
