# Issue #11: フロントエンド — App.tsx 統合 + 初期化フロー

**ラベル:** `frontend`

## 概要

App.tsx で全コンポーネントとフックを統合し、タブ切り替え・フック間連携・アプリ起動時の初期化フローを実装する。

## タスク

### App.tsx 統合

- [ ] `activeTab` 状態管理（`"home" | "boss"`）
- [ ] `usePlayer`, `useTasks`, `useBosses` フックの統合
- [ ] レイアウト構成: Header → PlayerStatus → TabBar → [home: TaskForm + TaskList / boss: BossForm + BossList]
- [ ] プレイヤー未初期化時に `InitScreen` を表示

### フック間連携

- [ ] `handleCompleteTask(taskId)` — タスク完了後:
  1. `completeTask(taskId)` で API 呼び出し
  2. レスポンスの `player` で `setPlayer` 更新
  3. レスポンスの `boss` でボス一覧内の該当ボスを更新
  4. `leveledUp` → レベルアップフラッシュ演出トリガー
  5. `bossDefeated` → ボス撃破演出トリガー（MVP では簡易表示）
- [ ] `handleAddTask(title, bossId)` — タスク追加後にボス一覧を再取得（HP 更新のため）
- [ ] `handleDeleteTask(taskId)` — タスク削除後にボス一覧を再取得

### アプリ起動時の初期化フロー

- [ ] `useEffect` でマウント時に以下を実行:
  1. `fetchPlayer()` — null なら InitScreen 表示
  2. `checkExpired()` — 期限切れボスを failed に更新
  3. `fetchBosses()` — ボス一覧取得
  4. `fetchTasks()` — タスク一覧取得
- [ ] ローディング中の表示（「データを読み込み中...」）
- [ ] API エラー時のエラーメッセージ表示 + リトライボタン

## 完了条件

- アプリ起動時に全データが取得され、画面に表示される
- 初回起動時に InitScreen が表示され、名前入力後にメイン画面に遷移する
- タブ切り替えで「ホーム」「ボス管理」画面が切り替わる
- タスク完了でプレイヤー XP とボス HP がリアルタイムに反映される
- レベルアップ時にフラッシュ演出が発生する
- ローディング中にインジケータが表示される

## 参考ドキュメント

- [04_state-and-logic.md](../04_state-and-logic.md) — データフロー図
- [05_component-design.md](../05_component-design.md) — 画面構成、ローディング・エラー表示方針
