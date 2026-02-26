# Issue #6: フロントエンド — 型定義 + API クライアント + カスタムフック

**ラベル:** `frontend`

## 概要

フロントエンドの型定義、API 通信層、状態管理カスタムフックを実装する。サーバーを Single Source of Truth として、API レスポンスでローカルステートを更新する設計。

## タスク

### 型定義（`client/src/types/index.ts`）

- [ ] `Player` 型
- [ ] `Boss` 型 + `BossStatus` 型（`"active" | "defeated" | "failed"`）
- [ ] `Task` 型
- [ ] `CompleteTaskResponse` 型（`{ task, player, boss, leveledUp, bossDefeated }`）

### API クライアント

- [ ] `client/src/api/client.ts` — 共通 fetch ラッパー
  - ベース URL: `/api`（Vite proxy で転送）
  - `Content-Type: application/json` ヘッダー
  - エラー時に例外スロー
  - `get`, `post`, `patch`, `delete` メソッド
- [ ] `client/src/api/playerApi.ts` — `getPlayer`, `initializePlayer`
- [ ] `client/src/api/taskApi.ts` — `getAll`, `getByBoss`, `create`, `complete`, `remove`
- [ ] `client/src/api/bossApi.ts` — `getAll`, `create`, `remove`, `checkExpired`

### カスタムフック

- [ ] `client/src/hooks/usePlayer.ts`
  - 状態: `player`, `isLoading`, `error`
  - 関数: `fetchPlayer()`, `initializePlayer(name)`, `setPlayer(player)`
- [ ] `client/src/hooks/useTasks.ts`
  - 状態: `tasks`, `isLoading`, `error`
  - 関数: `fetchTasks()`, `addTask(title, bossId?)`, `completeTask(taskId)`, `deleteTask(taskId)`
- [ ] `client/src/hooks/useBosses.ts`
  - 状態: `bosses`, `isLoading`, `error`
  - 関数: `fetchBosses()`, `addBoss(name, dueDate)`, `deleteBoss(bossId)`, `checkExpired()`, `setBosses(bosses)`

## 完了条件

- 全 API 関数が型安全に実装されている
- エラー時に適切な例外がスローされる
- 各フックが API 呼び出しとローカルステート管理を正しく行う
- `setPlayer` / `setBosses` で外部からの状態注入ができる

## 参考ドキュメント

- [03_data-model.md](../03_data-model.md) — フロントエンド型定義、API クライアント層
- [04_state-and-logic.md](../04_state-and-logic.md) — カスタムフックインターフェース
