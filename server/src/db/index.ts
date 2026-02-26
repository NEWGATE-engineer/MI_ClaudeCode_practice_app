// ============================================================
// データベース接続設定
// better-sqlite3 で SQLite ファイルを開き、Drizzle ORM でラップする
// ============================================================
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

// ESM では __dirname が使えないため、import.meta.url から手動で算出する
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// DB ファイルの保存先ディレクトリ（server/data/）を用意
const dataDir = path.resolve(__dirname, "../../data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// SQLite データベースファイルを開く
const dbPath = path.join(dataDir, "study-quest.db");
const sqlite = new Database(dbPath);

// --- SQLite パフォーマンス・安全性設定 ---
sqlite.pragma("journal_mode = WAL");   // WAL モード: 読み書きの並行性が向上する
sqlite.pragma("foreign_keys = ON");    // 外部キー制約を有効化（参照整合性を保つ）

// Drizzle ORM のインスタンスをエクスポート
// 他のファイルから db.select() / db.insert() などで使える
export const db = drizzle(sqlite);
