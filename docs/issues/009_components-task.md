# Issue #9: フロントエンド — タスク関連コンポーネント

**ラベル:** `frontend`

## 概要

タスク（クエスト）の追加フォーム、一覧表示、個別タスク表示コンポーネントを実装する。

## タスク

### TaskForm（`client/src/components/task/TaskForm.tsx`）

- [ ] Props: `bosses: Boss[]`, `onSubmit: (title, bossId) => void`
- [ ] 入力項目:
  - タスク名（テキスト入力、必須）
  - 紐づけるボス（ドロップダウン、任意。`active` ボスのみ表示、「なし」選択可）
- [ ] バリデーション: タスク名が空 → ボタン disabled
- [ ] 送信後にフォームをクリア

### TaskList（`client/src/components/task/TaskList.tsx`）

- [ ] Props: `tasks: Task[]`, `bosses: Boss[]`, `onComplete`, `onDelete`
- [ ] 表示順: 未完了（作成日の新しい順）→ 完了済み（完了日の新しい順、薄く表示）
- [ ] タスク 0 件の場合の空状態表示

### TaskItem（`client/src/components/task/TaskItem.tsx`）

- [ ] Props: `task: Task`, `bossName: string | null`, `onComplete`, `onDelete`
- [ ] 表示内容:
  - 完了ボタン（チェックマーク）
  - タスク名
  - ボス名バッジ（紐づきがある場合）
  - 削除ボタン
- [ ] 完了済みタスク: 打ち消し線 + 不透明度低下
- [ ] 完了済みタスクの完了ボタンは非表示 or disabled

## 完了条件

- タスクを追加できる（ボス紐づけ選択可能）
- 空のタスク名では送信できない
- タスク一覧が正しい順序（未完了 → 完了済み）で表示される
- タスクの完了・削除操作ができる
- 完了済みタスクが打ち消し線 + 薄く表示される

## 参考ドキュメント

- [05_component-design.md](../05_component-design.md) — コンポーネント一覧 2.3
