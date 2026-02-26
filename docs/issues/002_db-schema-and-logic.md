# Issue #2: DB スキーマ定義 + ビジネスロジック実装

**ラベル:** `backend`

## 概要

全テーブル（players, bosses, tasks）の Drizzle スキーマを定義し、XP・レベル計算とボス HP・勝敗判定のビジネスロジックを実装する。開発用のシードデータも作成する。

## タスク

### スキーマ定義（`server/src/db/schema.ts`）

- [ ] `players` テーブル
  - `id` (TEXT, PK, 固定値 "player-1"), `name`, `level` (default 1), `current_xp` (default 0), `total_xp` (default 0), `completed_task_count` (default 0), `defeated_boss_count` (default 0), `created_at` (ISO 8601)
- [ ] `bosses` テーブル
  - `id` (TEXT, PK, UUID), `name`, `due_date` (YYYY-MM-DD), `max_hp` (default 0), `current_hp` (default 0), `status` (enum: active/defeated/failed, default "active"), `created_at`
- [ ] `tasks` テーブル
  - `id` (TEXT, PK, UUID), `title`, `boss_id` (FK → bosses.id, ON DELETE SET NULL), `xp_reward` (default 30), `damage` (default 1), `is_done` (boolean, default false), `completed_at` (nullable), `created_at`
- [ ] マイグレーション生成・実行

### ビジネスロジック

- [ ] `server/src/utils/xp.ts`
  - `xpRequiredForLevel(level)` — 必要 XP 算出（`40 + level * 20`）
  - `addXp(currentLevel, currentXp, totalXp, amount)` — XP 加算 + レベルアップ判定（複数レベルアップ対応）
- [ ] `server/src/utils/boss.ts`
  - `dealDamage(currentHp, damage)` — ダメージ計算 + 撃破判定
  - `isExpired(dueDate, today)` — 期限切れ判定

### シードデータ

- [ ] `server/src/db/seed.ts` 作成
  - プレイヤー（Lv.3 程度）、ボス 2〜3 件（各ステータス）、タスク 5〜10 件
- [ ] `npm run seed` スクリプト追加

## 完了条件

- 全テーブルが DB に作成される
- FK 制約が正しく動作する（ボス削除時に `boss_id` が NULL になる）
- `addXp`: Lv1 で 60XP → Lv2 になる
- `dealDamage`: HP 1 に damage 1 → `{ newHp: 0, defeated: true }`
- `npm run seed` でサンプルデータが投入される

## 参考ドキュメント

- [03_data-model.md](../03_data-model.md) — テーブル定義、ER 図
- [04_state-and-logic.md](../04_state-and-logic.md) — ビジネスロジック詳細
