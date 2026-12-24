-- 同期の記録。合言葉1つが1行（id は合言葉のハッシュ。合言葉そのものは保存しない）
CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  revision INTEGER NOT NULL,
  records TEXT NOT NULL,
  updated_at TEXT NOT NULL
) WITHOUT ROWID;
