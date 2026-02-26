# Issue #3: サーバー API — プレイヤー + 共通エラーハンドリング

**ラベル:** `backend`

## 概要

プレイヤー関連の REST API エンドポイントと、全 API 共通のエラーレスポンス形式を実装する。

## タスク

### プレイヤー API（`server/src/routes/player.ts`）

- [ ] `GET /api/player` — プレイヤー取得（存在しない場合は `null` を返す）
- [ ] `POST /api/player` — プレイヤー初期化
  - リクエスト: `{ name: string }`
  - ID は固定値 `"player-1"`
  - 初期値: level=1, currentXp=0, totalXp=0
  - バリデーション: `name` が空 → 400 / 既に存在 → 400
- [ ] `PATCH /api/player` — プレイヤー更新（XP 等）
  - リクエスト: `Partial<Player>`
- [ ] Express Router を `index.ts` に登録

### 共通エラーハンドリング

- [ ] 統一エラーレスポンス形式の実装
  ```json
  { "error": { "code": "NOT_FOUND", "message": "..." } }
  ```
- [ ] HTTP ステータスコード対応: 400=VALIDATION_ERROR / 404=NOT_FOUND / 500=INTERNAL_ERROR
- [ ] Express エラーハンドリングミドルウェアの実装

## 完了条件

- プレイヤー未作成時に `GET /api/player` で `null` が返る
- プレイヤー作成後に `GET /api/player` で `Player` オブジェクトが返る
- 空名前で `POST /api/player` → 400 エラー（統一フォーマット）
- 全 API が統一されたエラーフォーマットで応答する

## 参考ドキュメント

- [03_data-model.md](../03_data-model.md) — REST API 設計 4.1 Player, 4.4 共通エラー
