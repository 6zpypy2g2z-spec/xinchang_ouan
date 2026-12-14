// 数据库初始化种子数据
const db = require('./database')
const bcrypt = require('bcryptjs')
const { v4: uuidv4 } = require('uuid')

function seed() {
  console.log('🌱 开始初始化种子数据...')

  // ========== 用户 ==========
  const userCount = db.prepare('SELECT COUNT(*) as cnt FROM users').get().cnt
  if (userCount === 0) {
    const hash = bcrypt.hashSync('admin123', 10)
    db.prepare('INSERT INTO users (id, username, password, role, display_name, force_change) VALUES (?, ?, ?, ?, ?, 1)')
      .run(uuidv4(), 'admin', hash, 'admin', '系统管理员')
    const hash2 = bcrypt.hashSync('edit123', 10)
    db.prepare('INSERT INTO users (id, username, password, role, display_name, force_change) VALUES (?, ?, ?, ?, ?, 1)')
      .run(uuidv4(), 'editor', hash2, 'editor', '小编')
    console.log('  ✅ 用户创建完毕（admin/admin123, editor/edit123）⚠️ 首次登录会强制改密')
  }

  // ========== 栏目 ==========
  const catCount = db.prepare('SELECT COUNT(*) as cnt FROM categories').get().cnt
  if (catCount === 0) {
    const cats = [
      ['c01', 'heritage', '古村溯源', 'culture', 1, 1],
      ['c02', 'architecture', '古建寻踪', 'culture', 2, 1],
      ['c03', 'redmemory', '红色记忆', 'culture', 3, 1],
      ['c04', 'celebrities', '名士乡贤', 'culture', 4, 1],
      ['c05', 'flowers', '花木富民', 'culture', 5, 1],
      ['c06', 'today', '今日藕岸', 'culture', 6, 1],
      ['c07', 'water', '黄泽江水文化', 'culture', 7, 1],
      ['c08', 'customs', '风物日常', 'culture', 8, 1],
    ]
    const ins = db.prepare('INSERT INTO categories (id, code, name, type, sort, visible) VALUES (?,?,?,?,?,?)')
    const tx = db.transaction(list => list.forEach(c => ins.run(...c)))
    tx(cats)
    console.log('  ✅ 栏目创建完毕')
  }

  // ========== 文章条目 ==========
  const artCount = db.prepare('SELECT COUNT(*) as cnt FROM articles').get().cnt
  if (artCount === 0) {
    const articles = [
      // 古村溯源
      ['a001', 'heritage', '地名由来', '藕岸、藕溪、藕津之名的由来',
        '江畔湿地遍植荷花，藕岸、藕溪、藕津之名由此而生；藕津古渡为黄泽江上游第一个码头。',
        '藕岸村因江畔遍植荷花而得名。黄泽江上游湿地广袤，荷塘连片，花开时节蔚为壮观。旧时渡口曰"藕津古渡"，为黄泽江上游第一个码头，往来商旅泊船于此，渐成村落。村人以藕为灵，以荷为韵，藕岸之名沿用至今。',
        '', '村志、方志', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 1, 'online'],
      ['a002', 'heritage', '姓氏迁徙', '石—鲍—吕，三姓迁徙脉络',
        '石氏肇基南宋，鲍氏继之，明嘉靖年间吕氏成望族。',
        '南宋末年，石奕垓公始居于此，为藕岸石姓之祖。其后鲍氏迁入，与石氏共居。至明嘉靖年间，吕氏一族繁盛，人才辈出，遂为村中望族。三姓和睦，共筑村落，绵延至今。',
        '', '《石氏宗谱》、村志', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 2, 'online'],
      ['a003', 'heritage', '六朝墓群', '孟石家自然村南侧山坡',
        '钱纹、鱼纹、几何纹墓砖，为六朝时期遗存。',
        '孟石家自然村南侧山坡发现六朝墓群，出土墓砖有钱纹、鱼纹、几何纹等纹饰，印证了藕岸地区早在六朝时期便有人类聚居。墓群规模可观，为研究剡中地区六朝文化提供了实物佐证。',
        '', '《新昌文物志》', '{"lng":120.88,"lat":29.56,"village":"孟石家"}', null, null, null, null, 3, 'online'],
      ['a004', 'heritage', '街巷水系格局', '四十六台门 · 千年古渠',
        '旧时四十六座台门，千年古渠穿村而过，九处不可移动文物、五处县级文保点。',
        '藕岸村旧时建有四十六座台门，气势恢宏。千年古渠自黄泽江引水，穿村而过，灌溉良田。村内现有九处不可移动文物、五处县级文保点，街巷格局基本保持旧貌，水系脉络清晰可见。',
        '', '村志、三普资料', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 4, 'online'],
      ['a005', 'heritage', '诗文旧闻', '吕升《乱后过石元用旧址》',
        '旧时文人墨客途经藕岸，留下诗文佳作。',
        '明代诗人吕升曾作《乱后过石元用旧址》，凭吊村中故旧。历代文人墨客行经藕岸，见荷塘月色、古渡炊烟，多有题咏。民间传说与诗文记载相互印证，为村落文化增添了厚重底蕴。',
        '', '地方志', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 5, 'online'],

      // 古建寻踪
      ['a101', 'architecture', '真君大庙', '祀抗金名将宗泽 · 清嘉庆二十五年（1820）重修',
        '庙前近八百年古柏，为县级文保单位。',
        '真君大庙祀奉抗金名将宗泽，始建年代待考，清嘉庆二十五年（1820）重修。庙宇为两进院落，山门、大殿石柱木构架，古朴庄严。庙前古柏近八百年，苍劲挺拔，与庙宇相映成趣。',
        '', '三普成果选编', '{"lng":120.875,"lat":29.548,"village":"藕岸"}', '清嘉庆二十五年（1820）重修', '山门、大殿两进，石柱木构架', null, null, 1, 'online'],
      ['a102', 'architecture', '观音堂路廊戏台', '街台建筑 · 四面可观演',
        '石柱凹槽装横木铺板成台，戏台联"宽带常缀莲花座，水袖莫翻藕岸风"。',
        '观音堂路廊戏台为街台式建筑，石柱凹槽中装横木铺板即成戏台，四面可围观演。戏台楹联意境优美，把地方戏曲与藕岸水乡景致融为一体。',
        '宽带常缀莲花座，水袖莫翻藕岸风', '绍兴政协文史资料', '{"lng":120.872,"lat":29.550,"village":"藕岸"}', '年代待核实', '街台式，石柱凹槽结构', null, null, 2, 'online'],
      ['a103', 'architecture', '文昌阁', '二层楼阁式建筑',
        '南向，空斗砖墙、观音兜山墙。',
        '文昌阁为二层楼阁式建筑，坐南朝北，空斗砖墙砌筑，观音兜山墙形制独特。阁内原奉文昌帝君，为村中耕读文化的象征。始建年代待核实，据本地老人回忆，清末民初尚有修缮。',
        '', '本地老人回忆', '{"lng":120.873,"lat":29.549,"village":"藕岸"}', '年代待核实', '二层楼阁，空斗砖墙，观音兜山墙', null, null, 3, 'online'],
      ['a104', 'architecture', '衍庆祠', '清代宗祠建筑',
        '吕氏宗祠，始建于清代。',
        '衍庆祠为吕氏宗祠，始建于清代，具体年代待考。祠内供奉吕氏先祖牌位，是村中吕氏家族祭祀、议事的重要场所。建筑格局完整，木雕石刻精美。',
        '', '待补', '{"lng":120.871,"lat":29.551,"village":"藕岸"}', '清代', '宗祠建筑', null, null, 4, 'online'],
      ['a105', 'architecture', '吕清泉甫台门', '清代台门建筑',
        '典型的浙东台门形制。',
        '吕清泉甫台门为清代台门建筑，石框木门，气势庄重。台门内为四合院格局，正厅、厢房、天井齐备，是浙东地区典型的民居建筑形制。',
        '', '待补', '{"lng":120.870,"lat":29.552,"village":"藕岸"}', '清代', '台门四合院', null, null, 5, 'online'],
      ['a106', 'architecture', '迁建复建', '2025年蟠龙山异地复建',
        '五处文保建筑于蟠龙山异地复建竣工。',
        '2025年11月，五处文保建筑于蟠龙山异地复建竣工。复建严格遵循"修旧如旧"原则，采用传统工艺与材料，尽可能还原建筑原貌。',
        '', '招标公告、村志', '{"lng":120.89,"lat":29.54,"village":"蟠龙山"}', '2025年复建', '异地复建，传统工艺', null, null, 9, 'online'],

      // 红色记忆
      ['a201', 'redmemory', '新昌首个农村党支部', '1938年11月成立',
        '新昌县域最早农村党支部，在白色恐怖中播撒革命火种。',
        '1938年11月，新昌首个农村党支部在藕岸村秘密成立。当时白色恐怖笼罩，革命志士冒着生命危险，在村中播撒革命火种。党支部领导村民开展抗日救亡运动，为新昌的革命斗争写下浓墨重彩的一页。',
        '', '党史资料', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 1, 'online'],
      ['a202', 'redmemory', '斗争脉络', '地下活动与抗日解放战争',
        '地下联络点遍布，斗争可歌可泣。',
        '抗战与解放战争时期，藕岸村成为地下党重要的联络点。革命志士以各种身份作掩护，开展地下活动，传递情报，组织群众。许多老党员为革命事业献出了宝贵生命。',
        '', '老党员口述', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 2, 'online'],

      // 名士乡贤
      ['a301', 'celebrities', '耕读教育线', '文昌信仰 → 藕溪小学 → 当代学人',
        '文昌帝君信仰为起点，民国藕溪小学奠基，走出多位学者大家。',
        '藕岸素有耕读传家之风。文昌阁供奉文昌帝君，村中子弟勤学苦读。民国2年，联桂庵创办藕溪小学，开启近代教育。此后百余年，藕岸走出了多位学界、教育界名家。',
        '', '县志', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 1, 'online'],
      ['a302', 'celebrities', '孝德家风线', '石永寿 "赤崖身代" · 吕氏二庠生',
        '元末石永寿以身代父，吕氏二庠生侍母至孝。',
        '元末石永寿，有"赤崖身代"之举，父遇危难，石永寿以身代父，孝心感动乡里。吕氏二庠生——觐光侍母十余年，锡光承继母志济困、事盲母三十余年，孝德传为佳话。',
        '', '《元史》《明史》、民国《新昌县志·孝友》', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 2, 'online'],
      ['a303', 'celebrities', '戏曲线', '目连戏班 · 吕爱宝 "抖手"一绝',
        '藕岸为新昌目连戏民间班社之一；越剧名伶吕爱宝。',
        '藕岸是新昌目连戏民间班社所在地之一。目连戏2007年列入浙江省非物质文化遗产名录。村内还走出了越剧名伶吕爱宝，其"抖手"一绝被誉为"王祥之走、吕爱宝之抖"。',
        '', '新昌新闻网、村志', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 3, 'online'],

      // 花木富民
      ['a401', 'flowers', '产业变迁', '水稻茶茧 → 花木苗木',
        '从传统农业到花木产业的跨越式转型。',
        '历史上，藕岸以水稻、茶叶、蚕茧为主要产业，水稻曾占总收入八成五以上。改革开放后，村民敏锐抓住市场机遇，率先转向花木苗木种植，现已发展成为拥有百余个品种的特色产业村。',
        '', '村志、报刊资料', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 1, 'online'],
      ['a402', 'flowers', '荣誉带', '多项省市级荣誉',
        '绍兴市首批富民示范村、省级兴林富民示范村等。',
        '藕岸村先后获得绍兴市首批富民示范村、省级兴林富民示范村、县级文明村、体育小康村等多项荣誉。这些荣誉见证了村庄发展的辉煌历程。',
        '', '按年份核实', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 2, 'online'],

      // 今日藕岸
      ['a501', 'today', '新村变迁', '蟠龙山新居 · 古树保留',
        '蟠龙山保留三棵百年麻栎古树，245栋新居拔地而起。',
        '新村于蟠龙山上建成，245栋新居整齐美观，八成原村民迁入。蟠龙山保留三棵百年麻栎古树，见证着新旧更替。党群服务中心、文化礼堂、蟠龙球馆等公共配套一应俱全。',
        '', '村志', '{"lng":120.89,"lat":29.54,"village":"蟠龙山"}', null, null, null, null, 1, 'online'],
      ['a502', 'today', '未来展望', '燕窠山农旅等规划项目',
        '规划中，未落地前占位展示。',
        '燕窠山农旅融合等项目正在规划中，未来藕岸将围绕文化传承与乡村振兴双轮驱动，打造"文化名村、花木强村、旅游旺村"的发展新格局。',
        '', '规划资料', '{"lng":120.90,"lat":29.53,"village":"蟠龙山"}', null, null, null, null, 2, 'online'],

      // 水文化
      ['a601', 'water', '渔文化与水利记忆', '黄泽江 · 洪灾水位 · 钦寸水库',
        '1988年"730"洪灾水位、钦寸水库蓄水前后水位。',
        '黄泽江孕育了藕岸丰富的渔文化——竹排、垂钓老翁、鸬鹚捕鱼曾是江上常见景象。水利记忆方面，1988年"730"洪灾水位线至今留在村墙上，钦寸水库蓄水改变了江面水位，水位碑刻录着时代变迁。',
        '', '水利资料', '{"lng":120.86,"lat":29.54,"village":"藕岸"}', null, null, null, null, 1, 'online'],

      // 风物日常
      ['a701', 'customs', '四季戏俗', '灯戏、麦黄戏、潮头戏、秋后戏、春前戏',
        '一年五季有戏，七月半盂兰会演目连戏。',
        '藕岸演戏有传统——灯戏、麦黄戏、潮头戏、秋后戏、春前戏，一年四季各有档期。七月半盂兰会必演目连戏，通宵达旦，是村中最盛大的民俗活动。',
        '', '文史资料', '{"lng":120.87,"lat":29.55,"village":"藕岸"}', null, null, null, null, 1, 'online'],
      ['a702', 'customs', '生活旧景', '江滩采藕 · 大岩潭消暑',
        '夏日江滩采藕戏水，大岩潭是天然消暑胜地。',
        '旧时夏日，村人结伴至江滩采藕戏水，满池荷花间笑声不断。大岩潭位于村南，潭水清冽阴凉，是村民消暑纳凉的天然胜地，留下无数童年记忆。',
        '', '口述采集', '{"lng":120.88,"lat":29.54,"village":"藕岸"}', null, null, null, null, 2, 'online'],
    ]

    const ins = db.prepare(`INSERT INTO articles
      (id, category_code, title, subtitle, summary, body, couplet, source, location, build_year, structure, photo_old, photo_new, sort, status)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
    const tx = db.transaction(list => list.forEach(a => ins.run(...a)))
    tx(articles)
    console.log('  ✅ 文章条目创建完毕')
  }

  // ========== 人物 ==========
  const pCount = db.prepare('SELECT COUNT(*) as cnt FROM persons').get().cnt
  if (pCount === 0) {
    const persons = [
      ['p001', 'scholar', '吕绍虞', '图书馆学家',
        '中国现代图书馆学奠基人之一。',
        '1906年生，1933年创办中华图书馆协会会刊，著有《中国目录学史稿》等。',
        '《中国目录学史稿》《图书馆学概论》', null, 1, 'online'],
      ['p002', 'scholar', '吕型伟', '著名教育家',
        '被誉为"中国基础教育的活化石"。',
        '1918年生，从事教育工作70余年，推动中国基础教育改革。',
        '《吕型伟教育文集》', null, 2, 'online'],
      ['p003', 'opera', '吕爱宝', '越剧名伶',
        '"抖手"一绝，后任福鼎越剧团团长。',
        '自幼学艺，以"抖手"绝技闻名越坛。',
        '代表作《梁祝》《红楼梦》', null, 1, 'online'],
      ['p004', 'filial', '石永寿', '元末孝子',
        '"赤崖身代"，以身代父。',
        '元末战乱，父遇危难，石永寿毅然以身代之。',
        '', null, 1, 'online'],
      ['p005', 'filial', '吕氏二庠生', '觐光 · 锡光',
        '觐光侍母十余年，锡光事盲母三十余年。',
        '觐光公归家侍母十余载；锡光公承继母志济困扶危。',
        '', null, 2, 'online'],
      ['p006', 'villager', '俞新妹', '花木带头人',
        '人称"花木兰"，带领村民走上花木致富之路。',
        '改革开放初期率先试种花木，带动全村发展苗木产业。',
        '', null, 1, 'online'],
    ]
    const ins = db.prepare(`INSERT INTO persons
      (id, category, name, title, bio, deeds, works, avatar, sort, status)
      VALUES (?,?,?,?,?,?,?,?,?,?)`)
    const tx = db.transaction(list => list.forEach(p => ins.run(...p)))
    tx(persons)
    console.log('  ✅ 人物创建完毕')
  }

  // ========== 点位 ==========
  const ptCount = db.prepare('SELECT COUNT(*) as cnt FROM points').get().cnt
  if (ptCount === 0) {
    const points = [
      ['pt-v1', '藕岸村', 'village', '藕岸', 120.87, 29.55, 'village', null, 1, 1],
      ['pt-v2', '下岛', 'village', '下岛', 120.86, 29.555, 'village', null, 2, 1],
      ['pt-v3', '美桥湾', 'village', '美桥湾', 120.875, 29.558, 'village', null, 3, 1],
      ['pt-v4', '孟石家', 'village', '孟石家', 120.882, 29.556, 'village', null, 4, 1],
      ['pt-v5', '上马石', 'village', '上马石', 120.868, 29.548, 'village', null, 5, 1],
      ['pt-v6', '蟠龙山', 'village', '蟠龙山', 120.89, 29.54, 'village', null, 6, 1],
      ['pt-c1', '真君大庙', 'culture', '藕岸', 120.875, 29.548, 'temple', 'a101', 1, 1],
      ['pt-c2', '观音堂路廊戏台', 'culture', '藕岸', 120.872, 29.550, 'stage', 'a102', 2, 1],
      ['pt-c3', '文昌阁', 'culture', '藕岸', 120.873, 29.549, 'pavilion', 'a103', 3, 1],
      ['pt-c4', '衍庆祠', 'culture', '藕岸', 120.871, 29.551, 'shrine', 'a104', 4, 1],
      ['pt-c5', '藕津古渡', 'culture', '藕岸', 120.865, 29.545, 'ferry', 'a001', 5, 1],
      ['pt-c6', '六朝墓群', 'culture', '孟石家', 120.885, 29.553, 'tomb', 'a003', 6, 1],
      ['pt-cam1', '村口主入口', 'camera', '藕岸', 120.869, 29.554, 'camera', null, 1, 1],
      ['pt-cam2', '古建群周界', 'camera', '藕岸', 120.873, 29.550, 'camera', null, 2, 1],
      ['pt-cam3', '黄泽江岸线', 'camera', '藕岸', 120.862, 29.543, 'camera', null, 3, 1],
      ['pt-cam4', '苗木基地', 'camera', '上马石', 120.866, 29.546, 'camera', null, 4, 1],
      ['pt-cam5', '停车场入口', 'camera', '藕岸', 120.871, 29.553, 'camera', null, 5, 1],
      ['pt-p1', '藕岸主停车场', 'parking', '藕岸', 120.871, 29.553, 'parking', null, 1, 1],
    ]
    const ins = db.prepare(`INSERT INTO points
      (id, name, type, village, lng, lat, icon, ref_article_id, sort, visible)
      VALUES (?,?,?,?,?,?,?,?,?,?)`)
    const tx = db.transaction(list => list.forEach(p => ins.run(...p)))
    tx(points)
    console.log('  ✅ 点位创建完毕')
  }

  // ========== 摄像头 ==========
  const camCount = db.prepare('SELECT COUNT(*) as cnt FROM cameras').get().cnt
  if (camCount === 0) {
    const cams = [
      ['cam001', '村口主入口', '村口道路', '藕岸', 'online', '', '', 'pt-cam1', '2026-12-12 09:00'],
      ['cam002', '下岛村口', '村口道路', '下岛', 'online', '', '', '', '2026-12-12 09:00'],
      ['cam003', '古建群周界', '古建文化场所', '藕岸', 'online', '', '', 'pt-cam2', '2026-12-12 09:00'],
      ['cam004', '真君大庙前', '古建文化场所', '藕岸', 'online', '', '', '', '2026-12-12 09:00'],
      ['cam005', '黄泽江岸线', '水域山林', '藕岸', 'online', '', '', 'pt-cam3', '2026-12-12 09:00'],
      ['cam006', '蟠龙山观景', '水域山林', '蟠龙山', 'offline', '', '', '', '2026-12-12 06:30'],
      ['cam007', '苗木基地', '产业区域', '上马石', 'online', '', '', 'pt-cam4', '2026-12-12 09:00'],
      ['cam008', '停车场入口', '停车区域', '藕岸', 'online', '', '', 'pt-cam5', '2026-12-12 09:00'],
      ['cam009', '停车场出口', '停车区域', '藕岸', 'error', '', '', '', '2026-12-11 22:00'],
    ]
    const ins = db.prepare(`INSERT INTO cameras
      (id, name, group_name, village, status, stream_url, snapshot_url, point_id, last_online_at)
      VALUES (?,?,?,?,?,?,?,?,?)`)
    const tx = db.transaction(list => list.forEach(c => ins.run(...c)))
    tx(cams)
    console.log('  ✅ 摄像头创建完毕')
  }

  // ========== 无人机 ==========
  const dCount = db.prepare('SELECT COUNT(*) as cnt FROM drones').get().cnt
  if (dCount === 0) {
    const drones = [
      ['dm001', '黄泽江岸线常规巡检', '江岸线、山林、苗木基地、古建群屋面、新村公共区域', '每周一次', 'standby', ''],
      ['dm002', '新村公共区域巡检', '蟠龙山新村、党群服务中心、文化礼堂', '每两周一次', 'returned', ''],
    ]
    const ins = db.prepare(`INSERT INTO drones
      (id, name, scope, cycle, status, live_url) VALUES (?,?,?,?,?,?)`)
    const tx = db.transaction(list => list.forEach(d => ins.run(...d)))
    tx(drones)

    // 隐患
    const issues = [
      ['iss001', 'dm001', '真君大庙西侧屋面', '建筑隐患', '', '2026-12-10 08:30', 'pending', '屋面瓦片疑似脱落'],
      ['iss002', 'dm001', '蟠龙山北坡', '林木异常', '', '2026-12-09 14:20', 'doing', '疑似病虫害'],
      ['iss003', 'dm001', '苗木基地边缘', '界桩移位', '', '2026-12-08 10:00', 'done', '已处理'],
    ]
    const ins2 = db.prepare(`INSERT INTO drone_issues
      (id, drone_id, location, category, photo, reported_at, handle_status, note)
      VALUES (?,?,?,?,?,?,?,?)`)
    const tx2 = db.transaction(list => list.forEach(i => ins2.run(...i)))
    tx2(issues)
    console.log('  ✅ 无人机及隐患创建完毕')
  }

  // ========== 停车场 ==========
  const parkCount = db.prepare('SELECT COUNT(*) as cnt FROM parking').get().cnt
  if (parkCount === 0) {
    db.prepare('INSERT INTO parking (id, name, total, available, used, entry_barrier, exit_barrier) VALUES (?,?,?,?,?,?,?)')
      .run('pk01', '藕岸主停车场', 120, 36, 84, 'online', 'online')

    const records = [
      ['rec001', 'pk01', '2026-12-12 08:55', 'entry', '浙D·2****', 'visitor'],
      ['rec002', 'pk01', '2026-12-12 08:42', 'entry', '浙D·9****', 'resident'],
      ['rec003', 'pk01', '2026-12-12 08:30', 'exit', '浙D·3****', 'visitor'],
      ['rec004', 'pk01', '2026-12-12 08:15', 'entry', '浙D·7****', 'visitor'],
      ['rec005', 'pk01', '2026-12-12 08:00', 'exit', '浙D·5****', 'resident'],
    ]
    const ins = db.prepare('INSERT INTO parking_records (id, parking_id, time, gate, plate, type) VALUES (?,?,?,?,?,?)')
    const tx = db.transaction(list => list.forEach(r => ins.run(...r)))
    tx(records)
    console.log('  ✅ 停车场创建完毕')
  }

  // ========== 事件 ==========
  const eCount = db.prepare('SELECT COUNT(*) as cnt FROM events').get().cnt
  if (eCount === 0) {
    const events = [
      ['ev001', 'camera', '安防告警', '古建群周界', 'normal', 'pending', '2026-12-12 09:10', '检测到夜间异常移动物体'],
      ['ev002', 'drone', '巡检隐患', '真君大庙西侧', 'warning', 'pending', '2026-12-10 08:30', '屋面瓦片疑似脱落'],
      ['ev003', 'parking', '停车异常', '停车场出口', 'normal', 'pending', '2026-12-12 07:45', '道闸离线，需检修'],
      ['ev004', 'camera', '设备离线', '蟠龙山观景', 'info', 'doing', '2026-12-12 06:30', '摄像头离线'],
      ['ev005', 'drone', '巡检隐患', '蟠龙山北坡', 'warning', 'doing', '2026-12-09 14:20', '林木异常生长，疑似病虫害'],
      ['ev006', 'drone', '巡检隐患', '苗木基地边缘', 'info', 'done', '2026-12-08 10:00', '界桩移位，已处理'],
    ]
    const ins = db.prepare(`INSERT INTO events
      (id, module, category, point_name, level, status, occurred_at, note)
      VALUES (?,?,?,?,?,?,?,?)`)
    const tx = db.transaction(list => list.forEach(e => ins.run(...e)))
    tx(events)
    console.log('  ✅ 事件创建完毕')
  }

  // ========== 首页配置 ==========
  const hCount = db.prepare('SELECT COUNT(*) as cnt FROM home_config').get().cnt
  if (hCount === 0) {
    db.prepare('INSERT INTO home_config (key, value) VALUES (?,?)').run('site_title', '藕溪八百年 · 一脉藕岸村')
    db.prepare('INSERT INTO home_config (key, value) VALUES (?,?)').run('site_subtitle', '藕岸村数字文化展示大屏')
    console.log('  ✅ 首页配置创建完毕')
  }

  // 首页统计
  const hsCount = db.prepare('SELECT COUNT(*) as cnt FROM home_stats').get().cnt
  if (hsCount === 0) {
    const stats = [
      ['hs01', '总户数', 688, '户', 1],
      ['hs02', '总人口', 1896, '人', 2],
      ['hs03', '姓氏数', 12, '姓', 3],
      ['hs04', '台门数', 46, '座', 4],
      ['hs05', '文物点数', 9, '处', 5],
      ['hs06', '苗木品种数', 120, '种', 6],
    ]
    const ins = db.prepare('INSERT INTO home_stats (id, label, value, unit, sort) VALUES (?,?,?,?,?)')
    const tx = db.transaction(list => list.forEach(s => ins.run(...s)))
    tx(stats)
    console.log('  ✅ 首页统计创建完毕')
  }

  // ========== 素材 ==========
  const astCount = db.prepare('SELECT COUNT(*) as cnt FROM assets').get().cnt
  if (astCount === 0) {
    const tinyPng = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
    const p = require('path'), fs = require('fs')
    const uploadDir = p.join(__dirname, '..', 'uploads', 'images')
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })
    const assets = [
      ['ast01', 'image', '真君大庙外景.png', '/uploads/images/ast01_temple.png', 'ast01_temple.png', tinyPng.length],
      ['ast02', 'image', '观音堂路廊戏台.png', '/uploads/images/ast02_stage.png', 'ast02_stage.png', tinyPng.length],
      ['ast03', 'image', '文昌阁内景.png', '/uploads/images/ast03_pavilion.png', 'ast03_pavilion.png', tinyPng.length],
      ['ast04', 'image', '衍庆祠宗祠.png', '/uploads/images/ast04_shrine.png', 'ast04_shrine.png', tinyPng.length],
      ['ast05', 'image', '黄泽江远眺.png', '/uploads/images/ast05_river.png', 'ast05_river.png', tinyPng.length],
      ['ast06', 'image', '蟠龙山新居全景.png', '/uploads/images/ast06_newvillage.png', 'ast06_newvillage.png', tinyPng.length],
      ['ast07', 'image', '古戏台联.png', '/uploads/images/ast07_couplet.png', 'ast07_couplet.png', tinyPng.length],
      ['ast08', 'image', '荷花塘风光.png', '/uploads/images/ast08_lotus.png', 'ast08_lotus.png', tinyPng.length],
    ]
    const ins = db.prepare('INSERT INTO assets (id, type, name, url, file_name, size) VALUES (?,?,?,?,?,?)')
    const tx = db.transaction(list => list.forEach(a => ins.run(...a)))
    tx(assets)
    assets.forEach(a => {
      const fp = p.join(uploadDir, a[4])
      if (!fs.existsSync(fp)) fs.writeFileSync(fp, tinyPng)
    })
    console.log('  ✅ 素材创建完毕')
  }

  // 时间轴
  const tlCount = db.prepare('SELECT COUNT(*) as cnt FROM home_timeline').get().cnt
  if (tlCount === 0) {
    const tls = [
      ['tl01', '南宋', '开基立村', '石氏肇基，鲍氏继之，村始成聚落。', 1],
      ['tl02', '明嘉靖', '吕氏鼎盛', '吕氏一族繁盛，成村中望族。', 2],
      ['tl03', '清嘉庆', '古建重修', '真君大庙等建筑重修，村落格局定型。', 3],
      ['tl04', '1938年', '首个党支部', '新昌第一个农村党支部在藕岸成立。', 4],
      ['tl05', '改革开放', '花木富民', '从水稻到花木苗木，产业转型富民。', 5],
      ['tl06', '2025年', '今日新村', '蟠龙山新居建成，古建异地复建。', 6],
    ]
    const ins = db.prepare('INSERT INTO home_timeline (id, era, event, description, sort) VALUES (?,?,?,?,?)')
    const tx = db.transaction(list => list.forEach(t => ins.run(...t)))
    tx(tls)
    console.log('  ✅ 时间轴创建完毕')
  }

  console.log('🌱 种子数据初始化完毕！\n')
}

// 如果直接运行此脚本，则执行 seed
if (require.main === module) {
  seed()
}

module.exports = { seed }
