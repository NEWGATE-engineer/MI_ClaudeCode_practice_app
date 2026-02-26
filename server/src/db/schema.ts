// ============================================================
// データベーススキーマ定義（Drizzle ORM）
// SQLite のテーブル構造を TypeScript で定義する
// テーブル作成は drizzle-kit push コマンドで行う
// ============================================================
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

// --- プレイヤーテーブル ---
// アプリでは1人のプレイヤーのみ存在する（id = "player-1" 固定）
export const players = sqliteTable("players", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  level: integer("level").notNull().default(1),                        // 現在のレベル
  currentXp: integer("current_xp").notNull().default(0),               // 現在レベル内の XP
  totalXp: integer("total_xp").notNull().default(0),                   // 累計獲得 XP
  completedTaskCount: integer("completed_task_count").notNull().default(0),  // 完了タスク数
  defeatedBossCount: integer("defeated_boss_count").notNull().default(0),    // 撃破ボス数
  createdAt: text("created_at").notNull(),
});

// --- ボステーブル ---
// テスト・課題などの大きな目標を「ボス」として管理する
export const bosses = sqliteTable("bosses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  dueDate: text("due_date").notNull(),                                 // 期日（YYYY-MM-DD）
  maxHp: integer("max_hp").notNull().default(0),                       // 最大 HP（紐づくタスク数で決まる）
  currentHp: integer("current_hp").notNull().default(0),               // 現在の HP（タスク完了で減る）
  status: text("status", { enum: ["active", "defeated", "failed"] })   // ボスの状態
    .notNull()
    .default("active"),
  createdAt: text("created_at").notNull(),
});

// --- タスクテーブル ---
// 個々の学習タスク（クエスト）
export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  bossId: text("boss_id").references(() => bosses.id, {
    onDelete: "set null",  // ボスが削除されたら bossId を null にする
  }),
  xpReward: integer("xp_reward").notNull().default(30),   // 完了時にもらえる XP
  damage: integer("damage").notNull().default(1),          // 完了時にボスに与えるダメージ
  isDone: integer("is_done", { mode: "boolean" }).notNull().default(false),  // 完了フラグ
  completedAt: text("completed_at"),                       // 完了日時（未完了なら null）
  createdAt: text("created_at").notNull(),
});
