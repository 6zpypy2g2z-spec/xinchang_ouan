#!/usr/bin/env node
/**
 * 批量上传真实照片脚本
 *
 * 使用方法：
 *   1. 把照片放到任意目录（如 ~/Photos/xinouan/）
 *   2. 按 {article_id}_{old|new}.{ext} 命名，例如：
 *        a101_old.jpg   → 真君大庙 · 原址旧影
 *        a101_new.jpg   → 真君大庙 · 真君大庙新貌
 *        a201_old.png   → 新昌首个农村党支部 · 旧影
 *        a201_new.png   → 新昌首个农村党支部 · 新貌
 *   3. 运行脚本：
 *        cd server && node scripts/bulk-upload-photos.js --dir ~/Photos/xinouan
 *
 * 参数：
 *   --dir <path>      图片目录（必填）
 *   --mode <mode>     上传模式：direct（默认，最快）| api（走 /api/uploads）
 *   --dry-run         预览模式，只扫描不写入
 *   --ext <exts>      允许的扩展名，默认 jpg,jpeg,png,webp
 *   --reset           先清空所有 photo_old / photo_new 再导入
 *
 * 命名约定：
 *   {article_id}_{old|new}.{ext}
 *   old → photo_old（原址旧影）
 *   new → photo_new（复建新貌 / 主图）
 *
 * 文章 ID 列表：
 *   a001 地名由来    a002 姓氏迁徙    a003 六朝墓群
 *   a004 街巷水系    a005 诗文旧闻
 *   a101 真君大庙    a102 观音堂戏台  a103 文昌阁
 *   a104 衍庆祠      a105 吕清泉甫台门  a106 迁建复建
 *   a201 首个党支部   a202 斗争脉络
 *   a301 耕读教育    a302 孝德家风    a303 戏曲文化
 *   a401 产业变迁    a402 荣誉带
 *   a501 新村变迁    a502 未来展望
 *   a601 黄泽江水文化
 *   a701 四季戏俗    a702 生活旧景
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ===== 参数解析 =====
const args = process.argv.slice(2);
const opts = {
  dir: null,
  mode: 'direct',
  dryRun: false,
  reset: false,
  exts: ['jpg', 'jpeg', 'png', 'webp'],
};

for (let i = 0; i < args.length; i++) {
  switch (args[i]) {
    case '--dir':     opts.dir = args[++i]; break;
    case '--mode':    opts.mode = args[++i]; break;
    case '--dry-run': opts.dryRun = true; break;
    case '--reset':   opts.reset = true; break;
    case '--ext':     opts.exts = args[++i].split(',').map(e => e.trim()); break;
    case '--help':
    case '-h':
      console.log(require('fs').readFileSync(__filename, 'utf8').match(/\/\*\*[\s\S]*?\*\//)[0]);
      process.exit(0);
  }
}

// ===== 初始化 =====
const DB_PATH = path.join(__dirname, '..', 'db', 'database');
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'images');

if (!opts.dir) {
  console.error('❌ 请指定图片目录：--dir <path>');
  console.error('   用 --help 查看用法');
  process.exit(1);
}
if (!fs.existsSync(opts.dir)) {
  console.error('❌ 目录不存在：', opts.dir);
  process.exit(1);
}

const db = require(DB_PATH);

// ===== 扫描目录 =====
function scanDir(dir, exts) {
  const results = [];
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) continue;

    const ext = path.extname(file).slice(1).toLowerCase();
    if (!exts.includes(ext)) continue;

    // 解析文件名：{article_id}_{old|new}.{ext}
    const nameWithoutExt = path.basename(file, '.' + ext);
    const match = nameWithoutExt.match(/^(a\d{3})_(old|new)$/i);
    if (!match) {
      results.push({ file, fullPath, matched: false, reason: '命名不符合 {article_id}_{old|new} 规范' });
      continue;
    }

    results.push({
      file,
      fullPath,
      matched: true,
      articleId: match[1].toLowerCase(),
      field: match[2].toLowerCase() === 'old' ? 'photo_old' : 'photo_new',
      ext,
    });
  }
  return results;
}

// ===== 主流程 =====
const files = scanDir(opts.dir, opts.exts);
const matched = files.filter(f => f.matched);
const unmatched = files.filter(f => !f.matched);

console.log('\n📂 扫描目录:', opts.dir);
console.log(`   找到 ${files.length} 个文件 · 匹配 ${matched.length} 个 · 未匹配 ${unmatched.length} 个`);

if (unmatched.length) {
  console.log('\n⚠️  未匹配文件（将被跳过）：');
  unmatched.forEach(f => console.log(`   ${f.file}  — ${f.reason}`));
}

if (!matched.length) {
  console.log('\n❌ 没有可处理的文件，请检查命名规则：{article_id}_{old|new}.{ext}');
  process.exit(1);
}

// 预览模式
if (opts.dryRun) {
  console.log('\n🔍 预览模式 — 以下操作将被执行：\n');
  matched.forEach(f => {
    console.log(`  ${f.file.padEnd(32)} → ${f.articleId} / ${f.field}`);
  });
  console.log(`\n  共 ${matched.length} 个图片将被导入`);
  console.log('  加 --mode direct 直接直存 或 --mode api 走接口');
  process.exit(0);
}

// 清空模式
if (opts.reset) {
  console.log('\n🗑️  RESET 模式 — 先清空所有 photo_old / photo_new');
  db.prepare("UPDATE articles SET photo_old = NULL, photo_new = NULL").run();
  console.log('   ✓ 已清空');
}

// 确保目录存在
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// ===== 直存模式 =====
const results = { ok: 0, skip: 0, err: 0, details: [] };

for (const f of matched) {
  // 检查文章是否存在
  const art = db.prepare('SELECT id, title FROM articles WHERE id = ?').get(f.articleId);
  if (!art) {
    console.log(`  ⚠️  跳过 ${f.file} — 文章 ${f.articleId} 不存在`);
    results.skip++;
    continue;
  }

  // 生成目标文件名，避免重名
  const hash = crypto.createHash('md5').update(f.file + Date.now()).digest('hex').slice(0, 8);
  const destName = `${f.articleId}_${f.field}_${hash}.${f.ext}`;
  const destPath = path.join(UPLOAD_DIR, destName);

  try {
    fs.copyFileSync(f.fullPath, destPath);
    const url = `/uploads/images/${destName}`;

    // 更新文章
    db.prepare(`UPDATE articles SET ${f.field} = ?, updated_at = datetime('now','localtime') WHERE id = ?`)
      .run(url, f.articleId);

    // 同时在 assets 表留一条记录
    db.prepare(`INSERT INTO assets (id, type, name, url, size, uploaded_at) VALUES (?,?,?,?,?,datetime('now','localtime'))`)
      .run(
        crypto.randomUUID(),
        f.ext === 'gif' ? 'image' : 'image',
        `${art.title} · ${f.field === 'old' ? '原址' : '新貌'}`,
        url,
        fs.statSync(destPath).size,
      );

    console.log(`  ✅ ${f.file.padEnd(32)} → ${art.title.padEnd(12)} / ${f.field === 'old' ? '旧影' : '新貌'}`);
    results.ok++;
    results.details.push({ file: f.file, id: f.articleId, title: art.title, field: f.field, url });
  } catch (e) {
    console.log(`  ❌ ${f.file} — ${e.message}`);
    results.err++;
  }
}

// ===== 统计 =====
console.log('\n' + '='.repeat(50));
console.log(`📊 完成！成功 ${results.ok} · 跳过 ${results.skip} · 失败 ${results.err}`);
console.log('='.repeat(50));

// 最终 DB 状态
const stats = db.prepare(`
  SELECT
    COUNT(*) as total,
    SUM(CASE WHEN photo_new IS NOT NULL AND photo_new != '' THEN 1 ELSE 0 END) as with_new,
    SUM(CASE WHEN photo_old IS NOT NULL AND photo_old != '' THEN 1 ELSE 0 END) as with_old
  FROM articles
`).get();
console.log(`\n📚 文章表当前状态：`);
console.log(`   总条目: ${stats.total}`);
console.log(`   有新貌图: ${stats.with_new}`);
console.log(`   有旧影图: ${stats.with_old}`);

// 验证静态访问
console.log(`\n🖼️  最新导入的图片静态访问测试：`);
results.details.slice(0, 3).forEach(d => {
  const fullUrl = 'http://localhost:3000' + d.url;
  const http = require('http');
  http.get(fullUrl, res => {
    console.log(`   ${res.statusCode === 200 ? '✅' : '❌'} ${d.file} → HTTP ${res.statusCode}`);
  }).on('error', () => {
    console.log(`   ⚠️  ${d.file} — 服务未启动，跳过访问测试`);
  });
});

console.log('\n💡 提示：刷新大屏页面 http://localhost:3000/ 即可看到新照片');
