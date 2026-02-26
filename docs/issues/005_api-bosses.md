# Issue #5: サーバー API — ボス CRUD + 期限切れチェック

**ラベル:** `backend`

## 概要

ボス（テスト）関連の全 REST API エンドポイントと、期限切れボスの自動更新を実装する。

## タスク

### ボス API（`server/src/routes/bosses.ts`）

- [ ] `GET /api/bosses` — 全ボス取得
- [ ] `POST /api/bosses` — ボス登録
  - リクエスト: `{ name: string, dueDate: string }`
  - UUID 自動生成、初期値: `maxHp=0`, `currentHp=0`, `status="active"`
  - バリデーション: `name` 空 → 400 / `dueDate` 過去 → 400
- [ ] `DELETE /api/bosses/:id` — ボス削除
  - FK の SET NULL により紐づくタスクの `bossId` は自動で null
  - 存在しないボス → 404
- [ ] `POST /api/bosses/check-expired` — 期限切れチェック
  - `active` 状態のボスで `dueDate < today` かつ `currentHp > 0` → `status = "failed"` に更新
  - 更新されたボスの配列を返す
- [ ] Express Router を `index.ts` に登録

## 完了条件

- ボスの登録・一覧取得・削除が動作する
- 過去日付でボス登録 → 400 エラー
- ボス削除後、紐づいていたタスクの `bossId` が null になる
- 期限切れチェックで `active` かつ期限超過のボスが `failed` に更新される
- `defeated` 済みのボスは期限切れチェックの影響を受けない

## 参考ドキュメント

- [03_data-model.md](../03_data-model.md) — REST API 設計 4.3 Bosses
- [04_state-and-logic.md](../04_state-and-logic.md) — ルート実装ポイント 3.3, 3.4
