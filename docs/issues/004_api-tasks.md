# Issue #4: サーバー API — タスク CRUD

**ラベル:** `backend`

## 概要

タスク（クエスト）関連の全 REST API エンドポイントを実装する。特に `PATCH /api/tasks/:id/complete` は複数テーブルをトランザクションで更新する最重要 API。

## タスク

### タスク API（`server/src/routes/tasks.ts`）

- [ ] `GET /api/tasks` — 全タスク取得
- [ ] `GET /api/tasks?bossId=xx` — ボス別フィルタリング
- [ ] `POST /api/tasks` — タスク追加
  - リクエスト: `{ title: string, bossId?: string }`
  - UUID 自動生成、MVP 固定値: `xpReward=30`, `damage=1`
  - `bossId` 指定時: ボスの `maxHp++`, `currentHp++`
  - バリデーション: `title` 空 → 400 / ボス存在しない → 404
  - トランザクション処理
- [ ] `PATCH /api/tasks/:id/complete` — タスク完了（**最重要**）
  - 処理フロー:
    1. タスク取得（`isDone === true` → 400）
    2. タスク完了更新（`isDone = true`, `completedAt = now`）
    3. プレイヤー XP 加算 + レベルアップ判定（`utils/xp.ts`）
    4. `completedTaskCount++`
    5. `bossId` ある場合: ボスにダメージ（`utils/boss.ts`）
    6. 撃破時: `defeatedBossCount++`
  - 全更新を1トランザクションで実行
  - レスポンス: `{ task, player, boss, leveledUp, bossDefeated }`
- [ ] `DELETE /api/tasks/:id` — タスク削除
  - `bossId` ある場合: 未完了 → `maxHp--`, `currentHp--` / 完了済み → `maxHp--` のみ
  - `maxHp` が 0 → ボスも削除
  - トランザクション処理
- [ ] Express Router を `index.ts` に登録

## 完了条件

- タスク一覧取得・追加・削除が動作する
- タスク完了で XP が加算され、レベルアップが正しく判定される
- ボス紐づけタスク完了でボス HP が減少し、HP 0 で `defeated` になる
- 完了済みタスクの再完了 → 400 エラー
- タスク削除時にボス HP が適切に調整される

## 参考ドキュメント

- [03_data-model.md](../03_data-model.md) — REST API 設計 4.2 Tasks
- [04_state-and-logic.md](../04_state-and-logic.md) — ルート実装ポイント 3.1, 3.2
