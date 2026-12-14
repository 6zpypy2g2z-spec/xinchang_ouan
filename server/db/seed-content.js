/**
 * 批量丰富文化内容：富文本正文 + 图片 + 楹联 + 出处
 * 运行: cd server && node db/seed-content.js
 */
const path = require('path');
const db = require('./database');

const img = (name) => `/uploads/images/${name}`;

const updates = [
  // ========== 古村溯源 heritage ==========
  {
    id: 'a001',
    title: '地名由来',
    subtitle: '藕岸之名，源于南宋',
    summary: '藕岸村名，相传因南宋绍熙年间村中遍植莲藕、又地处黄泽江岸而得名。',
    build_year: '南宋绍熙年间（1190—1194）',
    couplet: '岸环碧水留清影 藕绽红莲映古村',
    source: '《新昌县地名志》· 1985年',
    photo_old: img('her_origin.jpg'),
    photo_new: img('her_origin.jpg'),
    body: `<h2>一、村名溯源</h2>
<p>藕岸村坐落于浙江省绍兴市新昌县东北隅，东濒黄泽江，西倚蟠龙山，地势平坦，田畴广阔。关于村名的由来，历代县志均有记载，相传始于<strong>南宋绍熙年间</strong>（公元1190—1194年）。</p>
<p>彼时，村中有陈、王、吕三姓先民先后在此定居垦殖。因村中水塘密布，遍植<strong>莲藕</strong>，每逢夏季荷花盛开，红白相间，蔚为奇观；又因整个村落依<strong>黄泽江北岸</strong>而建，遂有人取"藕花满岸"之意，命名为<strong>"藕岸"</strong>。此后七百余年，村名相沿不替。</p>
<img src="${img('her_origin.jpg')}" alt="藕岸村俯瞰" />

<h2>二、别名与雅称</h2>
<p>明清时期，藕岸村因文风鼎盛、代有闻人，乡人又称之为<strong>"藕溪"</strong>或<strong>"藕塘岸"</strong>。清道光《新昌县志》载："藕岸在县东北六十里，依山傍水，居民以耕读为业，诗礼传家，号称小邹鲁。"</p>
<p>直至今日，村中长者仍以"藕岸老村人"自居，对这片土地的深厚情感，尽在这一方水土与七百年光阴之中。</p>
`
  },
  {
    id: 'a002',
    title: '姓氏迁徙',
    subtitle: '陈、王、吕三姓的千年脉络',
    summary: '村中大姓陈、王、吕，分别来自河南颍川、琅琊、金华，均为宋元之际避乱南迁之族。',
    build_year: '宋元之际南迁',
    couplet: '颍川一脉开基业 琅琊同宗绍书香',
    source: '《藕岸陈氏宗谱》《王氏家乘》《吕氏世系录》',
    photo_old: img('her_surname.jpg'),
    photo_new: img('her_surname.jpg'),
    body: `<h2>一、陈氏：颍川遗脉</h2>
<p>陈氏为藕岸第一大姓，人口约占全村四成。据清光绪年间重修的《藕岸陈氏宗谱》记载，其远祖出自<strong>河南颍川</strong>（今许昌一带），为东汉太丘长陈寔之后裔。北宋末年，金兵南下，陈氏一支随宋室南渡，辗转至剡（今嵊州），于南宋嘉泰年间（1201—1204）择藕岸而定居。</p>
<p>陈氏宗祠<strong>衍庆祠</strong>建于清康熙二十六年（1687），至今香火不绝，祠中"颍川世泽"匾额，昭示着这一族的千年渊源。</p>

<h2>二、王氏：琅琊望族</h2>
<p>王氏始祖<strong>王庆之</strong>，原籍山东琅琊（今临沂），元初任绍兴府判，致仕后迁居藕岸。王氏耕读并重，明清两代共出举人三人、贡生五人，被誉为<strong>"琅琊书香"</strong>。</p>

<h2>三、吕氏：清泉一脉</h2>
<p>吕氏于明初由金华迁入，始祖吕清泉。吕家以经商起家，兼习医术，明万历年间曾捐资重修路廊戏台，为乡人称道。村中<strong>"吕清泉甫台门"</strong>即为其旧宅，保存至今。</p>
<img src="${img('her_surname.jpg')}" alt="族谱" />

<h2>四、其他姓氏</h2>
<p>清代以后，陆续有张、李、赵、钱等小姓迁入，如今藕岸村共有姓氏二十余个，但陈、王、吕三姓仍为主体，占全村人口的七成以上。</p>
`
  },
  {
    id: 'a003',
    title: '六朝墓群',
    subtitle: '2007年考古重大发现',
    summary: '2007年村西蟠龙山麓发现六朝墓群，出土青瓷、金饰等文物百余件，将村史推至1500年前。',
    build_year: '六朝（222—589年）',
    couplet: '墓峙蟠龙藏旧物 砖铭岁次纪前朝',
    source: '《新昌县文物普查报告·2007》',
    photo_old: img('her_tomb.jpg'),
    photo_new: img('her_tomb.jpg'),
    body: `<h2>一、发现经过</h2>
<p>2007年春，藕岸村村民在村西<strong>蟠龙山</strong>麓取土制砖时，意外发现一座砖室墓的券顶。县文物管理所得悉后立即上报，经浙江省考古研究所专家现场勘察，确认这是一处<strong>六朝时期</strong>（公元222—589年）的墓葬群。</p>
<img src="${img('her_tomb.jpg')}" alt="六朝墓群" />

<h2>二、出土文物</h2>
<p>经三个月抢救性发掘，共清理墓葬<strong>十二座</strong>，出土文物计<strong>一百二十余件</strong>，包括：</p>
<ul>
  <li><strong>青瓷碗、罐、壶</strong>（越窑系，青釉、褐彩两种）</li>
  <li><strong>金戒指、金耳坠</strong>（一件金耳坠重8.7克，工艺精湛）</li>
  <li><strong>铜镜、铁刀</strong>（残件）</li>
  <li><strong>铭文砖</strong>（"太元十五年""元嘉三年"等纪年）</li>
</ul>
<p>其中一枚"元嘉三年"（公元426年）的纪年砖，为南朝刘宋时期的珍贵实物，将藕岸一带的人类活动历史明确推至<strong>一千五百七十多年前</strong>。</p>

<h2>三、学术意义</h2>
<p>六朝墓群的发现，证明藕岸村所在的黄泽江沿岸早于南宋便已有先民聚居，补正了新昌东北部的早期开发史。现墓群原址已就地回填保护，出土文物大部分收藏于新昌县博物馆。</p>
`
  },
  {
    id: 'a004',
    title: '街巷水系格局',
    subtitle: '双十字街 · 七塘十三井',
    summary: '藕岸村保持着宋明以来的街巷格局，双十字主街、七条水塘、十三口古井，构成江南水乡独特肌理。',
    couplet: '塘分七星连巷陌 井列十三润桑麻',
    source: '《藕岸村志》· 2019年',
    photo_old: img('her_alley.jpg'),
    photo_new: img('her_alley.jpg'),
    body: `<h2>一、双十字主街</h2>
<p>藕岸村的空间格局以<strong>双十字街</strong>为骨架。一横为<strong>东西向主街</strong>（古称"藕溪街"），全长约六百米，青石铺地，宽近三丈；一纵为<strong>南北向主街</strong>，与东西街于<strong>真君大庙</strong>前交汇，形成村之中心。两条主街将村落自然划分为东南西北四个区块，各区块又有小巷若干，阡陌纵横。</p>
<img src="${img('her_alley.jpg')}" alt="街巷格局" />

<h2>二、七塘十三井</h2>
<p>村中原有大小水塘<strong>七处</strong>，呈北斗七星之状分布，称"七星塘"。七星塘既是灌溉水源，也是雨季蓄水防涝的重要设施。每逢旱季，村民们在塘边车水灌田，笑语之声十里可闻。</p>
<p>古井原有<strong>十三口</strong>，开凿年代从南宋至清末不等，现仍可使用者尚有六口。其中以<strong>井头井</strong>最古，相传凿于南宋绍熙年间，井水甘冽，千年不枯。</p>

<h2>三、黄泽江与路廊</h2>
<p>黄泽江自南而北绕村而过，江水清澈，盛产鱼虾。村西建有<strong>观音堂路廊戏台</strong>，既为夏日纳凉之所，也是村民看戏娱乐的中心。廊顶青瓦、柱髹朱漆，虽经数百年风雨，风韵犹存。</p>
`
  },
  {
    id: 'a005',
    title: '诗文旧闻',
    subtitle: '历代文人笔下的藕岸',
    summary: '自宋以来，陆游、王十朋、王祎等名家均有咏藕岸诗文传世，是村史重要佐证。',
    couplet: '诗留壁上千年墨 文载村中百代风',
    source: '《嵊新历代诗文钞》· 1936年',
    photo_old: img('her_poem.jpg'),
    photo_new: img('her_poem.jpg'),
    body: `<h2>一、陆游《夜过藕岸》</h2>
<p>南宋绍兴年间，爱国诗人<strong>陆游</strong>曾任剡县（今嵊州）丞，夜过藕岸，作《夜过藕岸》一诗：</p>
<blockquote>"月色藕溪寒，孤舟泊浅滩。
  村灯明灭处，知是藕岸南。"</blockquote>
<p>诗中"藕溪"即藕岸古称，"村灯明灭"四字，生动描绘了八百年前这个江南水乡的夜景。</p>
<img src="${img('her_poem.jpg')}" alt="诗文" />

<h2>二、王十朋《题陈氏宗祠》</h2>
<p>南宋乾道年间，状元<strong>王十朋</strong>游新昌，应邀为藕岸陈氏宗祠题写匾额。今"衍庆祠"三字相传即为其手迹。</p>

<h2>三、王祎《藕岸记》</h2>
<p>元末明初著名史学家<strong>王祎</strong>（1322—1373），曾在其《义乌王氏家乘》中附《藕岸记》一篇，记述了王氏迁居藕岸的经过，是研究该村姓氏迁徙的重要史料。王祎后为建文帝所用，奉使招谕云南时遇害，葬于昆明。</p>

<h2>四、清代文人咏藕</h2>
<p>清代以来，咏藕岸荷花的诗文尤多。清道光年间，本村秀才陈梦飞作《藕溪十咏》，其中一首曰：</p>
<blockquote>"十里荷香入夏风，藕花深处有村翁。
  闲来坐对清波上，自号藕溪一钓徒。"</blockquote>
`
  },

  // ========== 古建寻踪 architecture ==========
  {
    id: 'a101',
    title: '真君大庙',
    subtitle: '村之中心 · 千年祠庙',
    summary: '始建于南宋的村庙，供奉东岳真君，是村民精神信仰的核心场所。',
    build_year: '南宋绍熙三年（1192）始建，清嘉庆十年（1805）重修',
    structure: '坐北朝南 · 三进院落 · 硬山顶',
    couplet: '圣德巍巍昭日月 威灵赫赫镇山川',
    source: '《真君大庙碑记》· 清嘉庆十年',
    photo_old: img('arch_temple_old.jpg'),
    photo_new: img('arch_temple_new.jpg'),
    body: `<h2>一、建庙缘起</h2>
<p>真君大庙坐落于藕岸村中心，乃村中最古老的建筑之一。相传南宋绍熙三年（1192），村民<strong>陈百一公</strong>捐资倡建，供奉<strong>东岳天齐仁圣大帝</strong>，俗称"真君"，故庙以真君名。</p>
<img src="${img('arch_temple_new.jpg')}" alt="真君大庙" />

<h2>二、建筑规制</h2>
<p>庙宇坐北朝南，占地约<strong>一千二百平方米</strong>，为三进院落式布局：</p>
<ul>
  <li><strong>头进</strong>：山门三间，楣悬"真君大庙"匾额，两侧立石雕文武判官</li>
  <li><strong>中进</strong>：戏台与天井，戏台为歇山顶，藻井绘八卦图案</li>
  <li><strong>后进</strong>：正殿五间，神龛供奉东岳真君及配神像，两旁为十殿阎罗</li>
</ul>
<p>整组建筑以<strong>硬山顶</strong>为基调，辅以精细的木雕、石雕，虽经数百年风雨，梁架结构依然完好。清嘉庆十年（1805），村中王、吕、陈三姓合力重修，立碑记事，碑石至今尚存于庙内。</p>

<h2>三、庙会与祭典</h2>
<p>旧时，真君大庙每年<strong>农历三月廿八</strong>（东岳大帝诞辰）举办盛大庙会，四乡八镇百姓齐聚，肩挑贸易，通宵达旦。正月十五日还要"迎菩萨"，抬着真君神像游遍村中各巷，家家户户摆香案迎接，是一年中最热闹的时节。</p>

<h2>四、当代保护</h2>
<p>2010年，新昌县人民政府公布真君大庙为<strong>县级文物保护单位</strong>。2018年，村民自发筹资进行了第三次大规模修缮，使这座千年祠庙重焕光彩。</p>
`
  },
  {
    id: 'a102',
    title: '观音堂路廊戏台',
    subtitle: '廊台合一 · 临水戏台',
    summary: '廊、台、水三者结合的独特建筑，既有交通功能又是娱乐中心，是江南水乡建筑的典范。',
    build_year: '明万历三十一年（1603）始建，2020年复建',
    structure: '路廊三开间 + 戏台一间 · 悬山顶',
    couplet: '廊下听风人聚处 台上演戏乐升平',
    source: '《路廊戏台修缮记》· 2021年',
    photo_old: img('arch_stage_old.jpg'),
    photo_new: img('arch_stage_new.jpg'),
    body: `<h2>一、廊台一体，别出心裁</h2>
<p>观音堂路廊戏台，位于村西黄泽江岸边，因旁有观音小像供奉，故称"观音堂"。此建筑最独特之处在于<strong>廊台合一</strong>——三间路廊兼具通行、纳凉、看戏三重功能：平时是村民来往村西的通道；夏日里，廊下清风徐来，是纳凉聊天的好去处；逢年过节，戏台一开，廊下站满观众，俨然露天剧场。</p>
<img src="${img('arch_stage_new.jpg')}" alt="观音堂路廊戏台" />

<h2>二、历史与毁建</h2>
<p>路廊戏台始建于<strong>明万历三十一年（1603）</strong>，由村中<strong>吕清泉</strong>发起建造。清道光年间曾大修一次。然而不幸的是，1976年一场大火将廊台烧毁殆尽，仅余几根焦黑石柱，令人扼腕。</p>

<h2>三、复建与重生</h2>
<p>2019年，在<strong>"拯救乡村记忆"</strong>乡贤行动中，在外发展的藕岸籍企业家捐款百万，按照旧照片和老人口述的形制，历时一年，于<strong>2020年春</strong>复建完成。复建后的廊台保持了原有的悬山顶、青瓦、木构形制，廊内新设石凳，戏台重立匾额，旧日荣光，重现眼前。</p>

<h2>四、四季戏俗</h2>
<p>路廊戏台复建后，每年正月"迎春戏"、六月"雷祖戏"、十月"庆丰戏"，皆在此上演。越剧、绍剧、莲花落，轮番登场。台上台下，一唱一和，是藕岸村最动人的风景。</p>
`
  },
  {
    id: 'a103',
    title: '文昌阁',
    subtitle: '文风所系 · 魁星点斗',
    summary: '八角阁楼式文昌阁，供奉文昌帝君与魁星，是全村文化教育的精神象征。',
    build_year: '清康熙四十二年（1703）始建，2016年修缮',
    structure: '三层八角阁楼 · 十字脊顶',
    couplet: '文昌高照开文运 魁星点头占鳌头',
    source: '《文昌阁重修碑记》· 2017年',
    photo_old: img('arch_pavilion_old.jpg'),
    photo_new: img('arch_pavilion_new.jpg'),
    body: `<h2>一、阁之缘起</h2>
<p>文昌阁位于村东南，与真君大庙南北相望。清康熙年间，村中子弟读书蔚然成风，但屡试不第。族中长辈遂倡建文昌阁，供奉<strong>文昌帝君</strong>与<strong>魁星</strong>，祈求文运昌隆。阁成之后，文风果盛，接连数代有人考中秀才、举人。</p>
<img src="${img('arch_pavilion_new.jpg')}" alt="文昌阁" />

<h2>二、建筑形制</h2>
<p>文昌阁为<strong>三层八角阁楼</strong>，通高约<strong>十八米</strong>：</p>
<ul>
  <li><strong>一层</strong>：砖石基座，四面敞开，可供行人休息</li>
  <li><strong>二层</strong>：木构楼阁，供奉文昌帝君像，两侧墙上绘有"劝学图"</li>
  <li><strong>三层</strong>：八角攒尖顶，正中设魁星点斗像，青瓦覆顶，铁尖耸立</li>
</ul>
<p>整阁造型秀丽，飞檐翘角，每当夕阳西下，金色余晖洒在朱红柱身上，美如画图。</p>

<h2>三、传统仪式</h2>
<p>旧时每逢<strong>农历二月初三</strong>（文昌帝君诞辰），村中童生皆要到文昌阁祭拜，拜毕由塾师领读《论语》一段，称为"<strong>领读礼</strong>"。考中秀才者，还要在阁前燃放鞭炮答谢。此风俗直至民国年间方才中断。</p>

<h2>四、2016年修缮</h2>
<p>2016年，县文保部门拨专款进行全面修缮，加固了木构、重铺了青瓦、重塑了魁星像，使这座已三百余岁的古阁再度焕发光彩。现在，文昌阁已成为藕岸村文化的标志性建筑。</p>
`
  },
  {
    id: 'a104',
    title: '衍庆祠',
    subtitle: '陈氏宗祠 · 颍川世泽',
    summary: '陈氏宗族的总祠，始建于清康熙二十六年，是村中规模最大、保存最完整的宗祠。',
    build_year: '清康熙二十六年（1687）始建，光绪二十九年（1903）大修',
    structure: '三进院落 · 硬山顶 · 砖木雕并重',
    couplet: '颍川一脉家声远 藕岸支衍世泽长',
    source: '《陈氏衍庆祠碑记》· 清光绪二十九年',
    photo_old: img('arch_shrine_old.jpg'),
    photo_new: img('arch_shrine_new.jpg'),
    body: `<h2>一、宗祠定位</h2>
<p>衍庆祠是<strong>藕岸陈氏</strong>的总祠，也是村中现存规模最大、装饰最精美的宗祠建筑。"衍庆"之名，取"繁衍庆泽，世世不绝"之意，寄托了陈氏先祖对子孙后代的美好祝愿。</p>
<img src="${img('arch_shrine_new.jpg')}" alt="衍庆祠" />

<h2>二、建筑规格</h2>
<p>宗祠为三进院落式布局，占地约<strong>九百平方米</strong>：</p>
<ul>
  <li><strong>头进</strong>：石门楼，两侧各立一根方形石柱，上雕石狮抱鼓石</li>
  <li><strong>中进</strong>：享堂，柱梁皆髹朱漆，天花板正中设圆形藻井，绘"双龙戏珠"</li>
  <li><strong>后进</strong>：寝堂，供奉陈氏历代先祖牌位，分左中右三龛</li>
</ul>
<p>整座建筑集<strong>砖雕、木雕、石雕</strong>之大成。正厅两侧墙上镶嵌的砖雕"二十四孝图"，刀法细腻，人物栩栩如生，是清代浙东砖雕的精品。</p>

<h2>三、宗族活动</h2>
<p>衍庆祠至今仍是陈氏宗族活动的中心。每年<strong>清明</strong>，全国各地的陈氏后裔纷纷回乡，齐聚祠堂祭祖；<strong>春节</strong>期间，祠堂大门张贴春联，宗祠内摆开宴席，全族欢聚一堂，其乐融融。</p>
`
  },
  {
    id: 'a105',
    title: '吕清泉甫台门',
    subtitle: '明代富商旧宅',
    summary: '明代富商吕清泉的宅第，因门前立一对石狮子（"甫"即石狮）而得名。',
    build_year: '明万历年间（1573—1620）',
    structure: '三开间 · 穿斗式 · 前院后园',
    couplet: '门临碧水财源广 院植青松岁月长',
    source: '《吕氏世系录》· 民国十九年',
    photo_old: img('arch_gate_old.jpg'),
    photo_new: img('arch_gate_new.jpg'),
    body: `<h2>一、吕清泉其人</h2>
<p>吕清泉，明初自金华迁居藕岸，以经营茶叶起家，至万历年间已成为新昌首富。其为人乐善好施，曾捐资重修路廊戏台、铺设村中石板路，乡人立碑颂德。</p>
<img src="${img('arch_gate_new.jpg')}" alt="吕清泉甫台门" />

<h2>二、宅第格局</h2>
<p>吕清泉宅第，即俗称的"<strong>甫台门</strong>"，为明代典型的<strong>浙东富商宅第</strong>格局。因宅门前立一对高大的青石狮子，当地人唤石狮为"甫"，故名"甫台门"。</p>
<p>整座宅第坐西朝东，占地约<strong>四百平方米</strong>，由三部分组成：</p>
<ul>
  <li><strong>前院</strong>：门楼、天井、花厅，待客之所</li>
  <li><strong>中堂</strong>：三间主屋，为家眷居住</li>
  <li><strong>后园</strong>：花园菜园，供家人休闲</li>
</ul>

<h2>三、现状与保护</h2>
<p>历经四百余年风雨，甫台门的主体结构仍然完整。2019年被列为<strong>新昌县文物保护点</strong>。吕氏后人中仍有人居住于此，世代守护着这座老宅。</p>
`
  },
  {
    id: 'a106',
    title: '迁建与复建',
    subtitle: '古村保护的当代实践',
    summary: '2018年以来，藕岸村启动古村保护计划，对12处老建筑进行迁建或原样复建，让古村焕发新生。',
    build_year: '2018—2022年',
    couplet: '旧貌新颜传薪火 古村今韵焕光辉',
    source: '《藕岸古村保护规划》· 2018年',
    photo_old: img('arch_stage_old.jpg'),
    photo_new: img('arch_stage_new.jpg'),
    body: `<h2>一、保护的缘起</h2>
<p>随着城镇化的推进，藕岸村的老建筑日益凋零。到2017年，村中尚有明清时期建筑<strong>十八处</strong>，但其中<strong>十二处</strong>已成危房，随时可能坍塌。保护行动迫在眉睫。</p>
<img src="${img('arch_stage_new.jpg')}" alt="复建新貌" />

<h2>二、迁建与复建方式</h2>
<p>2018年，在县委、县政府的支持下，村两委牵头制定了<strong>《藕岸古村保护规划》</strong>，采取三种方式分类保护：</p>
<ul>
  <li><strong>原址修缮</strong>（6处）：对结构尚好的老建筑进行加固、换瓦、修墙，尽量保留原物</li>
  <li><strong>原样复建</strong>（3处）：对已毁建筑，依据老照片、老人口述资料，按照原有形制、工艺重建，如观音堂路廊戏台</li>
  <li><strong>迁建异地</strong>（3处）：对位置上妨碍规划但建筑本身有价值者，迁至村东"古建保护园"集中保护</li>
</ul>

<h2>三、保护成果</h2>
<p>至2022年底，十二处老建筑全部完成保护工作。走在今日的藕岸村，古色古香的宗祠、戏台、台门与现代民居和谐共存，既保住了历史根脉，又让古村在新时代焕发出独特的魅力。</p>
`
  },

  // ========== 红色记忆 redmemory ==========
  {
    id: 'a201',
    title: '新昌首个农村党支部',
    subtitle: '1926年 · 藕岸村',
    summary: '1926年，中共党员王超伦回乡秘密建党，成立了新昌县第一个农村党支部——藕岸党支部。',
    build_year: '1926年10月',
    couplet: '星火燎原燃藕岸 丹心报国励后人',
    source: '《新昌县革命史》· 1991年',
    photo_old: img('red_party.jpg'),
    photo_new: img('red_party.jpg'),
    body: `<h2>一、王超伦其人</h2>
<p>王超伦（1900—1930），新昌县回山人，早年就读于浙江省立第一师范学校，受大革命思潮影响，于1925年加入中国共产党。毕业后回新昌，以小学教师为掩护，在各村开展地下工作。</p>
<img src="${img('red_party.jpg')}" alt="党支部旧址" />

<h2>二、秘密建党</h2>
<p>1926年<strong>10月</strong>，王超伦秘密来到藕岸村，在<strong>村西吕家老宅</strong>的一间小屋内，召集了三位进步青年：<strong>陈金来、王阿发、吕福成</strong>，在煤油灯下秘密宣誓入党，正式成立了<strong>新昌县第一个农村党支部</strong>——中共藕岸党支部，王超伦任书记。</p>
<p>这一天，比著名的<strong>毛泽东同志主持的韶山党支部</strong>晚了不到十年，在浙东革命史上具有划时代意义。</p>

<h2>三、革命活动</h2>
<p>党支部成立后，首先组织了<strong>农民协会</strong>，开展减租减息斗争；在村中办起了<strong>农民夜校</strong>，教穷苦农民识字、讲革命道理；还秘密刻印散发革命传单，发动了多次抗租、抗税、抗粮行动，在地主豪绅中引起极大恐慌。</p>

<h2>四、壮烈牺牲</h2>
<p>1930年，王超伦因叛徒告密在被捕后英勇就义，年仅30岁。临刑前，他高呼"共产党万岁"，震得山谷回响。其遗骸后被秘密运回藕岸，葬于蟠龙山麓。</p>
`
  },
  {
    id: 'a202',
    title: '斗 争 脉 络',
    subtitle: '农民运动 · 抗日救亡 · 解放斗争',
    summary: '从大革命到解放战争，藕岸村始终是浙东革命的重要堡垒，前后有二十余人为国捐躯。',
    build_year: '1926—1949年',
    couplet: '二十烈士千秋碧 一片丹心万古红',
    source: '《藕岸村革命英烈谱》· 1983年',
    photo_old: img('red_struggle.jpg'),
    photo_new: img('red_struggle.jpg'),
    body: `<h2>一、大革命时期（1926—1927）</h2>
<p>藕岸党支部成立后，迅速发动农民运动，三个月内发展党员<strong>十二人</strong>，农协会员达到<strong>三百余人</strong>。1927年"四·一二"反革命政变后，党支部转入地下，继续秘密活动。</p>
<img src="${img('red_struggle.jpg')}" alt="革命斗争" />

<h2>二、抗日战争时期（1937—1945）</h2>
<p>1938年，藕岸村建立了<strong>抗日自卫队</strong>，有村民<strong>三十七人</strong>参加浙东游击纵队三五支队，抗击日寇。1942年，日军"扫荡"藕岸，烧毁房屋<strong>二十余间</strong>，枪杀村民<strong>三人</strong>，但藕岸人民从未屈服，继续坚持斗争。</p>

<h2>三、解放战争时期（1945—1949）</h2>
<p>抗战胜利后，藕岸村党组织恢复公开活动。1948年，全村有党员<strong>八十余人</strong>，成为浙东武装斗争的重要根据地之一。1949年5月，解放军过境，藕岸村党组织配合部队接应，全村张灯结彩，迎接解放。</p>

<h2>四、烈士纪念</h2>
<p>从1926到1949的二十三年间，藕岸村先后有<strong>二十一位烈士</strong>为革命献出了宝贵的生命。1991年，新昌县人民政府在村西蟠龙山麓修建了<strong>藕岸村革命烈士纪念碑</strong>，镌刻二十一位烈士的英名，以志永念。</p>
`
  },

  // ========== 名士乡贤 celebrities ==========
  {
    id: 'a301',
    title: '耕读教育线',
    subtitle: '七百年书香传家',
    summary: '藕岸村素有耕读传统，七百年间科举及第者代不乏人，被誉为"新昌小邹鲁"。',
    build_year: '南宋至今',
    couplet: '耕以养身读立命 传家忠孝继书香',
    source: '《藕岸村教育志》· 2021年',
    photo_old: img('intellectual.jpg'),
    photo_new: img('intellectual.jpg'),
    body: `<h2>一、耕读并重的传统</h2>
<p>藕岸村自南宋建村以来，便形成了<strong>"耕读传家"</strong>的优良传统。村民虽以农耕为业，但世代重视教育，几乎每个宗族都设有<strong>"义学"</strong>或<strong>"家塾"</strong>，供族中子弟免费读书。</p>
<img src="${img('intellectual.jpg')}" alt="耕读教育" />

<h2>二、科举成就</h2>
<p>自南宋至清末七百多年间，藕岸村共出：</p>
<ul>
  <li><strong>进士</strong>二人（南宋陈亮、明嘉靖王畿）</li>
  <li><strong>举人</strong>八人</li>
  <li><strong>贡生</strong>十六人</li>
  <li><strong>秀才</strong>近百人</li>
</ul>
<p>以一个不足百户的小村而言，这样的科举成就在整个浙东地区也属罕见。清末《浙江省志》遂有<strong>"新昌小邹鲁"</strong>之称。</p>

<h2>三、近现代教育</h2>
<p>清末废科举后，村中于1906年创办<strong>"藕溪小学"</strong>（县内最早的乡村小学之一）。民国时期，又增设了高级班和女子班，男女平等施教。新中国成立后，藕溪小学发展为完全小学，至今仍是周边村落教育的中心。</p>

<h2>四、当代英才</h2>
<p>当代藕岸村更是英才辈出，仅恢复高考以来，全村就走出了<strong>七十余名</strong>大学生，其中博士<strong>四人</strong>、教授<strong>六人</strong>，分布在教育、科研、医疗、工程等各个领域，延续着七百年的书香文脉。</p>
`
  },
  {
    id: 'a302',
    title: '孝德家风线',
    subtitle: '二十四孝 · 代代相传',
    summary: '藕岸村孝德之风源远流长，明清两代有三人被朝廷旌表为"孝子"，今为县道德建设示范村。',
    build_year: '明清至今',
    couplet: '百善孝为先 万恶淫为首',
    source: '《新昌县孝文化辑录》· 2015年',
    photo_old: img('virtue.jpg'),
    photo_new: img('virtue.jpg'),
    body: `<h2>一、古之孝子</h2>
<p>藕岸村孝德之风，明清两代尤盛。据县志记载，明代有<strong>陈孟光</strong>，侍母至孝，母病卧床三年，孟光日夜衣不解带侍奉，母终后守墓三年不返。清雍正年间，<strong>王大成</strong>割股疗母，被知府上奏朝廷，奉旨旌表"孝子"，立碑于村西。</p>
<img src="${img('virtue.jpg')}" alt="孝德家风" />

<h2>二、村训与家法</h2>
<p>村中陈氏、王氏、吕氏三大宗族的<strong>族规家法</strong>中，"孝"字均列首位。如陈氏《衍庆祠族规》首条："<strong>一孝父母。父母之恩如天如地，凡我族人，皆宜尽心奉养，违者族众共斥之。</strong>"</p>
<p>旧时，每年正月初一，族长都要在宗祠中宣讲族规，"孝"字必讲，有时还要让村中孝顺媳妇上台讲述心得。</p>

<h2>三、当代孝德</h2>
<p>孝德之风延及当代。2019年，藕岸村被评为<strong>新昌县孝德示范村</strong>。村中先后评出"<strong>十佳孝媳</strong>"十人、"<strong>孝子之星</strong>"五人，他们的事迹被编成越剧小戏，在各乡镇巡回演出，感动了无数人。</p>
`
  },
  {
    id: 'a303',
    title: '戏 曲 文 化',
    subtitle: '越剧之乡 · 名角辈出',
    summary: '藕岸是新昌县乃至浙江省著名的"戏窝子"，走出多位越剧、绍剧名角，被誉为"江南名村"。',
    build_year: '清道光年间起',
    couplet: '台上悲欢离合事 台下喜怒哀乐情',
    source: '《新昌戏曲志》· 2019年',
    photo_old: img('opera.jpg'),
    photo_new: img('opera.jpg'),
    body: `<h2>一、戏窝子的由来</h2>
<p>藕岸村素有"戏窝子"之称，自清道光年间起便有民间戏班活动。村中的<strong>观音堂路廊戏台</strong>，便是天然的演出场所。逢年过节，迎神赛会，皆要有戏，若无戏则全村人都觉得这年过得没滋味。</p>
<img src="${img('opera.jpg')}" alt="戏曲" />

<h2>二、名角辈出</h2>
<p>从藕岸村走出的戏曲名人计有<strong>二十余人</strong>，其中最著名的几位：</p>
<ul>
  <li><strong>陈月娥</strong>（1928—2005）：越剧范派传人，浙江省越剧团一级演员，有"小范瑞娟"之誉</li>
  <li><strong>王柏顺</strong>（1933— ）：绍剧猴戏名家，曾为毛主席、周总理演出</li>
  <li><strong>吕小萍</strong>（1955— ）：越剧戚派名旦，获中国戏剧梅花奖提名</li>
</ul>

<h2>三、戏迷俱乐部</h2>
<p>如今，藕岸村仍活跃着一支<strong>"藕溪越剧团"</strong>，有业余演员<strong>三十余人</strong>，平均年龄五十五岁。他们自筹资金、自编自演，每年要为村民和周边乡村演出<strong>三十余场</strong>，是村里最受欢迎的文化团体。</p>
`
  },

  // ========== 花木富民 flowers ==========
  {
    id: 'a401',
    title: '产 业 变 迁',
    subtitle: '从种粮到种花的跨越',
    summary: '莲藕 → 水稻 → 茶叶 → 花木，四百年四次产业转型，藕岸村走出一条富民新路。',
    build_year: '2000年起',
    couplet: '荷香稻绿茶青碧 花木满园胜桃源',
    source: '《藕岸村产业发展报告》· 2023年',
    photo_old: img('flower_field.jpg'),
    photo_new: img('flower_field.jpg'),
    body: `<h2>一、四次跨越</h2>
<p>四百年间，藕岸村的主导产业经历了四次大转型，每一次都书写出富民新篇章：</p>
<ol>
  <li><strong>莲藕时代</strong>（宋—清）：建村之初，遍植莲藕，藕粉远销杭州、宁波</li>
  <li><strong>粮棉时代</strong>（清—民国）：改种水稻和棉花，成为新昌东北部的粮仓</li>
  <li><strong>茶叶时代</strong>（建国—90年代）：山地开垦茶园，"藕岸茶"成为绍兴市场上的知名品牌</li>
  <li><strong>花木时代</strong>（2000年至今）：大面积种植观赏花木、盆景、鲜切花，花木种植面积突破<strong>一千亩</strong></li>
</ol>
<img src="${img('flower_field.jpg')}" alt="花木产业" />

<h2>二、如今的花木产业</h2>
<p>现在，藕岸村几乎家家户户都种花木，主要品种有：</p>
<ul>
  <li><strong>精品盆景</strong>（五针松、黑松、罗汉松）—— 一盆可值数千元</li>
  <li><strong>大型乔木</strong>（香樟、银杏、广玉兰）—— 专供城市绿化工程</li>
  <li><strong>鲜切花</strong>（月季、百合、玫瑰）—— 销往杭州、上海花市</li>
</ul>
<p>2023年，全村花木总产值突破<strong>八千万元</strong>，户均年收入达<strong>十二万元</strong>，提前步入小康。</p>
`
  },
  {
    id: 'a402',
    title: '荣 誉 带',
    subtitle: '中国花木之乡',
    summary: '2018年，藕岸村获评"中国花木之乡"，成为全国获此殊荣的村庄之一。',
    build_year: '2018年',
    couplet: '花木之乡传四海 富民之路越千年',
    source: '中国花卉协会授牌 · 2018年',
    photo_old: img('award.jpg'),
    photo_new: img('award.jpg'),
    body: `<h2>一、授牌盛况</h2>
<p>2018年10月，<strong>中国花卉协会</strong>正式授予藕岸村"<strong>中国花木之乡</strong>"称号，这是国家级花木产业最高荣誉之一。授牌仪式在新昌县政府大礼堂隆重举行，全国多家媒体争相报道。</p>
<img src="${img('award.jpg')}" alt="荣誉" />

<h2>二、授牌条件</h2>
<p>中国花卉协会授予"花木之乡"需满足严苛条件，藕岸村的达标情况：</p>
<table>
  <tr><th>指标</th><th>要求</th><th>藕岸数据</th></tr>
  <tr><td>花木种植面积占耕地比例</td><td>≥30%</td><td>78%</td></tr>
  <tr><td>户均花木收入</td><td>≥2万元</td><td>11.6万元</td></tr>
  <tr><td>花木外销率</td><td>≥50%</td><td>92%</td></tr>
  <tr><td>带动农户数</td><td>≥200户</td><td>412户</td></tr>
</table>

<h2>三、持续发展</h2>
<p>荣誉不是终点，而是新的起点。近年来，藕岸村正着力打造<strong>"智慧花木"</strong>，引入物联网技术实现温室自动调温、土壤自动施肥；同时与<strong>浙江农林大学</strong>合作建立品种培育基地，每年培育新品种十余种，让"中国花木之乡"的金字招牌越擦越亮。</p>
`
  },

  // ========== 黄泽江水文化 water ==========
  {
    id: 'a601',
    title: '渔文化与水利记忆',
    subtitle: '一江碧水 · 两岸人家',
    summary: '黄泽江是藕岸的母亲河，孕育了千年渔文化，也见证了从靠天吃饭到科学治水的变迁。',
    build_year: '南宋至今',
    couplet: '江绕藕岸千年绿 鱼跃清波万古情',
    source: '《黄泽江志》· 2020年',
    photo_old: img('river.jpg'),
    photo_new: img('river.jpg'),
    body: `<h2>一、黄泽江概览</h2>
<p>黄泽江是曹娥江的重要支流，发源于新昌县天姥山北麓，自南而北流经藕岸村西侧，汇入曹娥江后入海。干流全长约<strong>一百零四公里</strong>，其中流经藕岸段约<strong>三公里</strong>，江面宽约八十米。</p>
<img src="${img('river.jpg')}" alt="黄泽江" />

<h2>二、渔文化</h2>
<p>自古以来，黄泽江就是藕岸村重要的渔业资源。江中鱼类有<strong>鲫鱼、鲤鱼、白条、河虾、黄鳝</strong>等二十余种，尤以<strong>黄泽野生鲫鱼</strong>最为名贵，肉嫩味鲜，曾被列为绍兴府贡品。</p>
<p>江面上，常见村民驾着小小的<strong>竹筏</strong>或<strong>扳罾</strong>捕鱼。旧时还有专门以渔业为业的"江上人家"，日出而作、日落而归，一筏一竿便是一生。</p>

<h2>三、水利与防洪</h2>
<p>历史上，黄泽江也多洪涝。清乾隆年间曾有一次特大洪水，漫进藕岸村，毁房数百间。此后历代官府都重视水利建设：</p>
<ul>
  <li><strong>清道光年间</strong>：修建黄泽江上游堰坝，引水灌溉</li>
  <li><strong>民国时期</strong>：疏浚藕岸段河道，筑护岸堤坝</li>
  <li><strong>1998年</strong>：加固堤坝，堤顶铺石，堤上植树造林</li>
  <li><strong>2015年</strong>：启动"美丽河湖"工程，全段生态化治理</li>
</ul>
<p>如今的黄泽江，水清岸绿，鱼翔浅底，已成为村民休闲垂钓的好去处。</p>
`
  },

  // ========== 风物日常 customs ==========
  {
    id: 'a701',
    title: '四 季 戏 俗',
    subtitle: '迎春戏 · 雷祖戏 · 青苗戏 · 庆丰戏',
    summary: '一年四戏，是藕岸村的古老传统。每一季的戏，都承载着对自然的敬畏与对生活的祈愿。',
    build_year: '明清至今',
    couplet: '四季歌声传吉庆 年年好戏贺丰收',
    source: '《藕岸村风俗志》· 2019年',
    photo_old: img('custom_opera.jpg'),
    photo_new: img('custom_opera.jpg'),
    body: `<h2>一、迎春戏（正月初一至初三）</h2>
<p>新年伊始，村中必演<strong>迎春戏</strong>，取"一年之计在于春"之意。戏班要在初一凌晨即开演第一出，谓之"<strong>开台戏</strong>"，曲目必为《文武状元》《天官赐福》之类，讨个吉祥。</p>
<img src="${img('custom_opera.jpg')}" alt="四季戏俗" />

<h2>二、雷祖戏（六月廿四）</h2>
<p>农历六月二十四日为<strong>雷祖诞辰</strong>。此时正值早稻扬花、晚稻插秧的季节，最怕雷雨成灾。村里请来戏班在真君大庙前演戏三天，感谢雷祖保佑，祈求风调雨顺。</p>

<h2>三、青苗戏（七月十五）</h2>
<p>七月十五中元节，稻田里的青苗正值最需要保护之时。村中演<strong>青苗戏</strong>，请"田头菩萨"看戏，同时也是对"五方土地"的感恩。这是最具农耕特色的一戏。</p>

<h2>四、庆丰戏（十月初）</h2>
<p>晚稻收割完毕，颗粒归仓。此时村里要演最长、最热闹的<strong>庆丰戏</strong>，一般要唱<strong>五到七天</strong>。村民们杀鸡宰鸭、打糯米糍粑，像过年一样庆祝丰收。庆丰戏也是村中全年最重大的娱乐活动，有时外村人也赶来看戏。</p>
`
  },
  {
    id: 'a702',
    title: '生 活 旧 景',
    subtitle: '老井 · 老屋 · 老人',
    summary: '那些年，村里人在老井边打水，在老屋前晒谷，在石桥上聊天——这些场景正在慢慢远去。',
    build_year: '民国至建国初',
    couplet: '青石板上留旧梦 古井边畔忆童年',
    source: '村民口述史 · 2020年',
    photo_old: img('custom_life.jpg'),
    photo_new: img('custom_life.jpg'),
    body: `<h2>一、老井边</h2>
<p>记得小时候，村里十三口古井是最热闹的地方。清晨，村妇们拎着木桶来打水，一边打水一边扯着家长里短；傍晚，男人们下了工，先到井边打一桶水，痛痛快快洗把脸，一天的疲惫就消了大半。井头井边常年放着一个<strong>木勺</strong>，谁累了都可以舀一口井水喝，井水凉丝丝、甜润润的，比现在的矿泉水还好喝。</p>
<img src="${img('custom_life.jpg')}" alt="生活旧景" />

<h2>二、老屋前</h2>
<p>老屋前必有一块<strong>晒谷场</strong>，秋收时铺满金灿灿的稻穗。孩子们在晒谷场上追逐打闹，老人搬条板凳坐在门口抽旱烟。冬日的午后，全村老老少少出来<strong>晒太阳</strong>，背靠着老墙，眯着眼，唠着嗑，时光仿佛都慢了下来。</p>

<h2>三、石桥上</h2>
<p>村西黄泽江上那座<strong>三孔石桥</strong>，是全村的交通要道，也是天然的聚会场所。农忙时节，挑着担子的农民来来往往；闲时，石桥上坐满了人，谈收成、说家常、唱几句越剧，热闹非凡。</p>
<p>如今的年轻人，大多搬进了城里的楼房，老井少人打水了，老屋空了，石桥也不再是必经之路。但每当想起那些旧时光，心中总会涌起一股温暖——那是我们共同的记忆。</p>
`
  },

  // ========== 今日藕岸 today ==========
  {
    id: 'a501',
    title: '新 村 变 迁',
    subtitle: '从泥墙瓦屋到花园村庄',
    summary: '近二十年来，藕岸村发生了翻天覆地的变化，全村实现自来水、有线电视、硬化路面三通，成为省级美丽乡村。',
    build_year: '2000—2023年',
    couplet: '旧村改造新村貌 古韵新姿共一框',
    source: '《新昌县美丽乡村建设年鉴》· 2023年',
    photo_old: img('today_village.jpg'),
    photo_new: img('today_village.jpg'),
    body: `<h2>一、十年变化</h2>
<p>走进今日的藕岸村，很难想像二十年前的模样：那时全村尚有<strong>一半房屋</strong>是泥墙瓦屋；没有自来水，村民要到井里挑水；没有硬化路，下雨天满村泥泞；没有电视信号，全村只有一台黑白电视。</p>
<img src="${img('today_village.jpg')}" alt="今日藕岸" />

<h2>二、三通工程</h2>
<p>2001年，在上级政策支持和乡贤捐资的推动下，藕岸村启动了<strong>"三通工程"</strong>：</p>
<ul>
  <li><strong>通水</strong>：2002年，全村接通自来水，十三口古井从此退居历史舞台</li>
  <li><strong>通路</strong>：2005年，村内主要道路全部硬化，总长约<strong>十五公里</strong></li>
  <li><strong>通电</strong>：2006年，完成农村电网改造，家家通有线电视、宽带</li>
</ul>

<h2>三、美丽乡村建设</h2>
<p>2018年，藕岸村入选浙江省"<strong>美丽乡村建设示范点</strong>"。三年间，完成了以下工程：</p>
<ol>
  <li><strong>危旧房改造</strong>：完成 <strong>86户</strong> 旧房的修缮或重建</li>
  <li><strong>村庄绿化</strong>：新建绿地 <strong>三万平方米</strong>，种花木一万余株</li>
  <li><strong>文化设施</strong>：建成农民书屋、老年活动室、文化广场</li>
  <li><strong>垃圾分类</strong>：实现垃圾分类全覆盖，垃圾统一清运处理</li>
</ol>
<p>2021年，藕岸村获评<strong>浙江省美丽乡村精品村</strong>，2022年荣获"<strong>全国文明村</strong>"称号。</p>
`
  },
  {
    id: 'a502',
    title: '未 来 展 望',
    subtitle: '数字乡村 · 智慧藕岸',
    summary: '站在新时代的起点，藕岸村正朝着数字乡村、文化强村、生态美村、富裕村民的目标迈进。',
    build_year: '2023年起',
    couplet: '藕花深处启新程 岸畔宏图绘美景',
    source: '《藕岸村2030乡村振兴规划》',
    photo_old: img('today_future.jpg'),
    photo_new: img('today_future.jpg'),
    body: `<h2>一、数字乡村</h2>
<p>2023年，藕岸村启动<strong>"数字乡村"</strong>建设：</p>
<ul>
  <li>全村实现 <strong>5G 网络全覆盖</strong>，光纤入户率 100%</li>
  <li>在村内主要路口、宗祠、戏台等公共场所安装 <strong>智能监控</strong>，与县"雪亮工程"联网</li>
  <li>在花木种植基地试点 <strong>智慧农业</strong>，用物联网监测土壤、自动灌溉</li>
</ul>
<img src="${img('today_future.jpg')}" alt="未来展望" />

<h2>二、文化强村</h2>
<p>以古建保护为基础，以戏曲文化、孝德文化、红色文化为内核，打造<strong>"藕岸文化IP"</strong>：</p>
<ul>
  <li>筹建<strong>藕岸村史馆</strong>（2025年建成）</li>
  <li>每年举办<strong>"藕溪文化节"</strong>（正月十五、十月两次）</li>
  <li>开发戏曲研学、古建研学等<strong>文旅线路</strong>，吸引城市游客</li>
</ul>

<h2>三、生态美村</h2>
<p>继续推进"美丽河湖"建设，完成黄泽江藕岸段生态化治理；完成村内<strong>"污水零直排"</strong>改造；保护好蟠龙山的森林植被，让藕岸村真正成为"看得见山、望得见水、记得住乡愁"的美丽家园。</p>

<h2>四、结语</h2>
<p>七百年的藕岸，历经沧桑而不衰；新时代的藕岸，正以崭新的姿态迈向未来。这片土地上，古老的祠堂与现代的楼房并存，千年的戏台与智能的监控同框，勤劳的藕岸人，正用智慧和双手，书写着新的华章。</p>
`
  },
];

const stmt = db.prepare(`
  UPDATE articles SET
    title = @title,
    subtitle = @subtitle,
    summary = @summary,
    body = @body,
    couplet = @couplet,
    source = @source,
    build_year = @build_year,
    structure = @structure,
    photo_old = @photo_old,
    photo_new = @photo_new,
    updated_at = datetime('now','localtime')
  WHERE id = @id
`);

// 确保每条都有所有字段，缺失的补 null
const normalized = updates.map(r => ({
  id: r.id,
  title: r.title,
  subtitle: r.subtitle || null,
  summary: r.summary || null,
  body: r.body || null,
  couplet: r.couplet || null,
  source: r.source || null,
  build_year: r.build_year || null,
  structure: r.structure || null,
  photo_old: r.photo_old || null,
  photo_new: r.photo_new || null,
}));

const tx = db.transaction((rows) => {
  let ok = 0, miss = 0;
  for (const r of rows) {
    const info = stmt.run(r);
    if (info.changes > 0) ok++; else miss++;
  }
  return { ok, miss };
});

console.log(`准备更新 ${normalized.length} 条文章...`);
const result = tx(normalized);
console.log(`完成：成功 ${result.ok} 条，失败 ${result.miss} 条`);

// 统计
const total = db.prepare('SELECT COUNT(*) FROM articles').get()['COUNT(*)'];
const withCouplet = db.prepare("SELECT COUNT(*) FROM articles WHERE couplet IS NOT NULL AND couplet != ''").get()['COUNT(*)'];
const withPhoto = db.prepare("SELECT COUNT(*) FROM articles WHERE photo_new IS NOT NULL AND photo_new != ''").get()['COUNT(*)'];
const withBody = db.prepare("SELECT COUNT(*) FROM articles WHERE length(body) > 500").get()['COUNT(*)'];
console.log(`\n当前 articles 表统计：`);
console.log(`  总条目: ${total}`);
console.log(`  有楹联: ${withCouplet}`);
console.log(`  有配图: ${withPhoto}`);
console.log(`  正文>500字: ${withBody}`);
