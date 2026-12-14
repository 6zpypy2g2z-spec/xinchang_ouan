// 内容条目 Article - 覆盖所有文化栏目
export const articles = [
  // ===== 古村溯源 c01 =====
  {
    id: 'a001', categoryCode: 'heritage', title: '地名由来',
    subtitle: '藕岸、藕溪、藕津之名的由来',
    summary: '江畔湿地遍植荷花，藕岸、藕溪、藕津之名由此而生；藕津古渡为黄泽江上游第一个码头。',
    body: '藕岸村因江畔遍植荷花而得名。黄泽江上游湿地广袤，荷塘连片，花开时节蔚为壮观。旧时渡口曰"藕津古渡"，为黄泽江上游第一个码头，往来商旅泊船于此，渐成村落。村人以藕为灵，以荷为韵，藕岸之名沿用至今。',
    images: [], couplet: '', source: '村志、方志',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 1, status: 'online'
  },
  {
    id: 'a002', categoryCode: 'heritage', title: '姓氏迁徙',
    subtitle: '石—鲍—吕，三姓迁徙脉络',
    summary: '石氏（石奕垓）肇基南宋，鲍氏继之，明嘉靖年间吕氏成望族。',
    body: '南宋末年，石奕垓公始居于此，为藕岸石姓之祖。其后鲍氏迁入，与石氏共居。至明嘉靖年间，吕氏一族繁盛，人才辈出，遂为村中望族。三姓和睦，共筑村落，绵延至今。',
    images: [], couplet: '', source: '《石氏宗谱》、村志',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 2, status: 'online'
  },
  {
    id: 'a003', categoryCode: 'heritage', title: '六朝墓群',
    subtitle: '孟石家自然村南侧山坡',
    summary: '钱纹、鱼纹、几何纹墓砖，为六朝时期遗存。',
    body: '孟石家自然村南侧山坡发现六朝墓群，出土墓砖有钱纹、鱼纹、几何纹等纹饰，印证了藕岸地区早在六朝时期便有人类聚居。墓群规模可观，为研究剡中地区六朝文化提供了实物佐证。',
    images: [], couplet: '', source: '《新昌文物志》',
    location: { lng: 120.88, lat: 29.56, village: '孟石家' },
    sort: 3, status: 'online'
  },
  {
    id: 'a004', categoryCode: 'heritage', title: '街巷水系格局',
    subtitle: '四十六台门 · 千年古渠',
    summary: '旧时四十六座台门，千年古渠穿村而过，九处不可移动文物、五处县级文保点。',
    body: '藕岸村旧时建有四十六座台门，气势恢宏。千年古渠自黄泽江引水，穿村而过，灌溉良田。村内现有九处不可移动文物、五处县级文保点，街巷格局基本保持旧貌，水系脉络清晰可见。',
    images: [], couplet: '', source: '村志、三普资料',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 4, status: 'online'
  },
  {
    id: 'a005', categoryCode: 'heritage', title: '诗文旧闻',
    subtitle: '吕升《乱后过石元用旧址》',
    summary: '旧时文人墨客途经藕岸，留下诗文佳作。',
    body: '明代诗人吕升曾作《乱后过石元用旧址》，凭吊村中故旧。历代文人墨客行经藕岸，见荷塘月色、古渡炊烟，多有题咏。民间传说与诗文记载相互印证，为村落文化增添了厚重底蕴。',
    images: [], couplet: '', source: '地方志',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 5, status: 'online'
  },

  // ===== 古建寻踪 c02 =====
  {
    id: 'a101', categoryCode: 'architecture', title: '真君大庙',
    subtitle: '祀抗金名将宗泽 · 清嘉庆二十五年（1820）重修',
    summary: '庙前近八百年古柏，为县级文保单位。',
    body: '真君大庙祀奉抗金名将宗泽，始建年代待考，清嘉庆二十五年（1820）重修。庙宇为两进院落，山门、大殿石柱木构架，古朴庄严。庙前古柏近八百年，苍劲挺拔，与庙宇相映成趣。',
    images: [], couplet: '', source: '三普成果选编',
    buildYear: '清嘉庆二十五年（1820）重修',
    structure: '山门、大殿两进，石柱木构架',
    photoOld: '', photoNew: '',
    location: { lng: 120.875, lat: 29.548, village: '藕岸' },
    sort: 1, status: 'online'
  },
  {
    id: 'a102', categoryCode: 'architecture', title: '观音堂路廊戏台',
    subtitle: '街台建筑 · 四面可观演',
    summary: '石柱凹槽装横木铺板成台，戏台联"宽带常缀莲花座，水袖莫翻藕岸风"。',
    body: '观音堂路廊戏台为街台式建筑，石柱凹槽中装横木铺板即成戏台，四面可围观演。戏台楹联"宽带常缀莲花座，水袖莫翻藕岸风"，意境优美，把地方戏曲与藕岸水乡景致融为一体。',
    images: [], couplet: '宽带常缀莲花座，水袖莫翻藕岸风', source: '绍兴政协文史资料',
    buildYear: '年代待核实', structure: '街台式，石柱凹槽结构',
    photoOld: '', photoNew: '',
    location: { lng: 120.872, lat: 29.550, village: '藕岸' },
    sort: 2, status: 'online'
  },
  {
    id: 'a103', categoryCode: 'architecture', title: '文昌阁',
    subtitle: '二层楼阁式建筑',
    summary: '南向，空斗砖墙、观音兜山墙。',
    body: '文昌阁为二层楼阁式建筑，坐南朝北，空斗砖墙砌筑，观音兜山墙形制独特。阁内原奉文昌帝君，为村中耕读文化的象征。始建年代待核实，据本地老人回忆，清末民初尚有修缮。',
    images: [], couplet: '', source: '本地老人回忆',
    buildYear: '年代待核实', structure: '二层楼阁，空斗砖墙，观音兜山墙',
    photoOld: '', photoNew: '',
    location: { lng: 120.873, lat: 29.549, village: '藕岸' },
    sort: 3, status: 'online'
  },
  {
    id: 'a104', categoryCode: 'architecture', title: '衍庆祠',
    subtitle: '清代宗祠建筑',
    summary: '吕氏宗祠，始建于清代。',
    body: '衍庆祠为吕氏宗祠，始建于清代，具体年代待考。祠内供奉吕氏先祖牌位，是村中吕氏家族祭祀、议事的重要场所。建筑格局完整，木雕石刻精美。',
    images: [], couplet: '', source: '待补',
    buildYear: '清代', structure: '宗祠建筑',
    photoOld: '', photoNew: '',
    location: { lng: 120.871, lat: 29.551, village: '藕岸' },
    sort: 4, status: 'online'
  },
  {
    id: 'a105', categoryCode: 'architecture', title: '吕清泉甫台门',
    subtitle: '清代台门建筑',
    summary: '典型的浙东台门形制。',
    body: '吕清泉甫台门为清代台门建筑，石框木门，气势庄重。台门内为四合院格局，正厅、厢房、天井齐备，是浙东地区典型的民居建筑形制。',
    images: [], couplet: '', source: '待补',
    buildYear: '清代', structure: '台门四合院',
    photoOld: '', photoNew: '',
    location: { lng: 120.870, lat: 29.552, village: '藕岸' },
    sort: 5, status: 'online'
  },
  {
    id: 'a106', categoryCode: 'architecture', title: '迁建复建',
    subtitle: '2025年蟠龙山异地复建',
    summary: '五处文保建筑于蟠龙山异地复建竣工。',
    body: '2025年11月，五处文保建筑于蟠龙山异地复建竣工。复建严格遵循"修旧如旧"原则，采用传统工艺与材料，尽可能还原建筑原貌。原址与复建后照片对照，可见文物保护工作的艰辛与成果。',
    images: [], couplet: '', source: '招标公告、村志',
    buildYear: '2025年复建', structure: '异地复建，传统工艺',
    photoOld: '', photoNew: '',
    location: { lng: 120.89, lat: 29.54, village: '蟠龙山' },
    sort: 9, status: 'online'
  },

  // ===== 红色记忆 c03 =====
  {
    id: 'a201', categoryCode: 'redmemory', title: '新昌首个农村党支部',
    subtitle: '1938年11月成立',
    summary: '新昌县域最早农村党支部，在白色恐怖中播撒革命火种。',
    body: '1938年11月，新昌首个农村党支部在藕岸村秘密成立。当时白色恐怖笼罩，革命志士冒着生命危险，在村中播撒革命火种。党支部领导村民开展抗日救亡运动，为新昌的革命斗争写下浓墨重彩的一页。',
    images: [], couplet: '', source: '党史资料',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 1, status: 'online'
  },
  {
    id: 'a202', categoryCode: 'redmemory', title: '斗争脉络',
    subtitle: '地下活动与抗日解放战争',
    summary: '地下联络点遍布，斗争可歌可泣。',
    body: '抗战与解放战争时期，藕岸村成为地下党重要的联络点。革命志士以各种身份作掩护，开展地下活动，传递情报，组织群众。许多老党员为革命事业献出了宝贵生命，他们的事迹值得铭记。',
    images: [], couplet: '', source: '老党员口述',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 2, status: 'online'
  },

  // ===== 名士乡贤 c04 =====
  {
    id: 'a301', categoryCode: 'celebrities', title: '耕读教育线',
    subtitle: '文昌信仰 → 藕溪小学 → 当代学人',
    summary: '文昌帝君信仰为起点，民国藕溪小学奠基，走出多位学者大家。',
    body: '藕岸素有耕读传家之风。文昌阁供奉文昌帝君，村中子弟勤学苦读。民国2年（1913年），联桂庵创办藕溪小学，开启近代教育。此后百余年，藕岸走出了多位学界、教育界名家。',
    images: [], couplet: '', source: '县志',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 1, status: 'online'
  },
  {
    id: 'a302', categoryCode: 'celebrities', title: '孝德家风线',
    subtitle: '石永寿 "赤崖身代" · 吕氏二庠生',
    summary: '元末石永寿以身代父，吕氏二庠生侍母至孝。',
    body: '元末石永寿，有"赤崖身代"之举，父遇危难，石永寿以身代父，孝心感动乡里，《元史》《明史》皆有记载。吕氏二庠生——觐光侍母十余年，锡光承继母志济困、事盲母三十余年，孝德传为佳话。',
    images: [], couplet: '', source: '《元史》《明史》、民国《新昌县志·孝友》',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 2, status: 'online'
  },
  {
    id: 'a303', categoryCode: 'celebrities', title: '戏曲线',
    subtitle: '目连戏班 · 吕爱宝 "抖手"一绝',
    summary: '藕岸为新昌目连戏民间班社之一；越剧名伶吕爱宝。',
    body: '藕岸是新昌目连戏民间班社所在地之一。目连戏2007年列入浙江省非物质文化遗产名录。村内还走出了越剧名伶吕爱宝，其"抖手"一绝被誉为"王祥之走、吕爱宝之抖"，后任福鼎越剧团团长。',
    images: [], couplet: '', source: '新昌新闻网、村志',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 3, status: 'online'
  },

  // ===== 花木富民 c05 =====
  {
    id: 'a401', categoryCode: 'flowers', title: '产业变迁',
    subtitle: '水稻茶茧 → 花木苗木',
    summary: '从传统农业到花木产业的跨越式转型。',
    body: '历史上，藕岸以水稻、茶叶、蚕茧为主要产业，水稻曾占总收入八成五以上。改革开放后，村民敏锐抓住市场机遇，率先转向花木苗木种植，现已发展成为拥有百余个品种的特色产业村。',
    images: [], couplet: '', source: '村志、报刊资料',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 1, status: 'online'
  },
  {
    id: 'a402', categoryCode: 'flowers', title: '荣誉带',
    subtitle: '多项省市级荣誉',
    summary: '绍兴市首批富民示范村、省级兴林富民示范村等。',
    body: '藕岸村先后获得绍兴市首批富民示范村、省级兴林富民示范村、县级文明村、体育小康村等多项荣誉。这些荣誉见证了村庄发展的辉煌历程。',
    images: [], couplet: '', source: '按年份核实',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 2, status: 'online'
  },

  // ===== 今日藕岸 c06 =====
  {
    id: 'a501', categoryCode: 'today', title: '新村变迁',
    subtitle: '蟠龙山新居 · 古树保留',
    summary: '蟠龙山保留三棵百年麻栎古树，245栋新居拔地而起。',
    body: '新村于蟠龙山上建成，245栋新居整齐美观，八成原村民迁入。蟠龙山保留三棵百年麻栎古树，见证着新旧更替。党群服务中心、文化礼堂、蟠龙球馆等公共配套一应俱全。',
    images: [], couplet: '', source: '村志',
    location: { lng: 120.89, lat: 29.54, village: '蟠龙山' },
    sort: 1, status: 'online'
  },
  {
    id: 'a502', categoryCode: 'today', title: '未来展望',
    subtitle: '燕窠山农旅等规划项目',
    summary: '规划中，未落地前占位展示。',
    body: '燕窠山农旅融合等项目正在规划中，未来藕岸将围绕文化传承与乡村振兴双轮驱动，打造"文化名村、花木强村、旅游旺村"的发展新格局。本条目为占位，待项目落地后补充。',
    images: [], couplet: '', source: '规划资料',
    location: { lng: 120.90, lat: 29.53, village: '蟠龙山' },
    sort: 2, status: 'online'
  },

  // ===== 水文化 c07 =====
  {
    id: 'a601', categoryCode: 'water', title: '渔文化与水利记忆',
    subtitle: '洪灾水位 · 钦寸水库 · 水位碑',
    summary: '1988年"730"洪灾水位、钦寸水库蓄水前后水位。',
    body: '黄泽江孕育了藕岸丰富的渔文化——竹排、垂钓老翁、鸬鹚捕鱼曾是江上常见景象。水利记忆方面，1988年"730"洪灾水位线至今留在村墙上，钦寸水库蓄水改变了江面水位，水位碑刻录着时代变迁。',
    images: [], couplet: '', source: '水利资料',
    location: { lng: 120.86, lat: 29.54, village: '藕岸' },
    sort: 1, status: 'online'
  },

  // ===== 风物日常 c08 =====
  {
    id: 'a701', categoryCode: 'customs', title: '四季戏俗',
    subtitle: '灯戏、麦黄戏、潮头戏、秋后戏、春前戏',
    summary: '一年五季有戏，七月半盂兰会演目连戏。',
    body: '藕岸演戏有传统——灯戏、麦黄戏、潮头戏、秋后戏、春前戏，一年四季各有档期。七月半盂兰会必演目连戏，通宵达旦，是村中最盛大的民俗活动。',
    images: [], couplet: '', source: '文史资料',
    location: { lng: 120.87, lat: 29.55, village: '藕岸' },
    sort: 1, status: 'online'
  },
  {
    id: 'a702', categoryCode: 'customs', title: '生活旧景',
    subtitle: '江滩采藕 · 大岩潭消暑',
    summary: '夏日江滩采藕戏水，大岩潭是天然消暑胜地。',
    body: '旧时夏日，村人结伴至江滩采藕戏水，满池荷花间笑声不断。大岩潭位于村南，潭水清冽阴凉，是村民消暑纳凉的天然胜地，留下无数童年记忆。',
    images: [], couplet: '', source: '口述采集',
    location: { lng: 120.88, lat: 29.54, village: '藕岸' },
    sort: 2, status: 'online'
  },
]

export function getArticlesByCategory(categoryCode) {
  return articles.filter(a => a.categoryCode === categoryCode && a.status === 'online')
}

export function getArticleById(id) {
  return articles.find(a => a.id === id)
}
