// SQLite 数据库初始化
const Database = require('better-sqlite3')
const path = require('path')

const dbPath = path.join(__dirname, 'xinouan.db')
const db = new Database(dbPath)

// 启用 WAL 模式提高并发
db.pragma('journal_mode = WAL')

// ========== 建表 ==========
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  display_name TEXT,
  force_change INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'culture',
  sort INTEGER DEFAULT 0,
  visible INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS articles (
  id TEXT PRIMARY KEY,
  category_code TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  summary TEXT,
  body TEXT,
  couplet TEXT,
  source TEXT,
  location TEXT,
  build_year TEXT,
  structure TEXT,
  photo_old TEXT,
  photo_new TEXT,
  sort INTEGER DEFAULT 0,
  status TEXT DEFAULT 'online',
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_code) REFERENCES categories(code)
);

CREATE TABLE IF NOT EXISTS persons (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  title TEXT,
  bio TEXT,
  deeds TEXT,
  works TEXT,
  avatar TEXT,
  sort INTEGER DEFAULT 0,
  status TEXT DEFAULT 'online'
);

CREATE TABLE IF NOT EXISTS points (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  village TEXT,
  lng REAL,
  lat REAL,
  icon TEXT,
  ref_article_id TEXT,
  sort INTEGER DEFAULT 0,
  visible INTEGER DEFAULT 1
);

CREATE TABLE IF NOT EXISTS assets (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL,
  name TEXT,
  url TEXT,
  file_name TEXT,
  size INTEGER,
  linked_ids TEXT,
  uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS cameras (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  group_name TEXT,
  village TEXT,
  status TEXT DEFAULT 'online',
  stream_url TEXT,
  snapshot_url TEXT,
  point_id TEXT,
  last_online_at TEXT
);

CREATE TABLE IF NOT EXISTS drones (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  scope TEXT,
  cycle TEXT,
  status TEXT DEFAULT 'standby',
  live_url TEXT
);

CREATE TABLE IF NOT EXISTS drone_issues (
  id TEXT PRIMARY KEY,
  drone_id TEXT NOT NULL,
  location TEXT,
  category TEXT,
  photo TEXT,
  reported_at TEXT,
  handle_status TEXT DEFAULT 'pending',
  note TEXT,
  FOREIGN KEY (drone_id) REFERENCES drones(id)
);

CREATE TABLE IF NOT EXISTS parking (
  id TEXT PRIMARY KEY,
  name TEXT,
  total INTEGER DEFAULT 0,
  available INTEGER DEFAULT 0,
  used INTEGER DEFAULT 0,
  entry_barrier TEXT DEFAULT 'online',
  exit_barrier TEXT DEFAULT 'online'
);

CREATE TABLE IF NOT EXISTS parking_records (
  id TEXT PRIMARY KEY,
  parking_id TEXT NOT NULL,
  time TEXT,
  gate TEXT,
  plate TEXT,
  type TEXT,
  FOREIGN KEY (parking_id) REFERENCES parking(id)
);

CREATE TABLE IF NOT EXISTS events (
  id TEXT PRIMARY KEY,
  module TEXT,
  category TEXT,
  point_name TEXT,
  level TEXT DEFAULT 'normal',
  status TEXT DEFAULT 'pending',
  occurred_at TEXT,
  note TEXT
);

CREATE TABLE IF NOT EXISTS home_config (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  key TEXT UNIQUE NOT NULL,
  value TEXT,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS home_timeline (
  id TEXT PRIMARY KEY,
  era TEXT,
  event TEXT,
  description TEXT,
  sort INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS home_stats (
  id TEXT PRIMARY KEY,
  label TEXT,
  value INTEGER DEFAULT 0,
  unit TEXT,
  sort INTEGER DEFAULT 0
);
`)

// ========== 迁移：给已有 users 表补 force_change 列 ==========
try {
  db.exec('ALTER TABLE users ADD COLUMN force_change INTEGER DEFAULT 1')
} catch (_) {
  // 列已存在就忽略
}

module.exports = db
