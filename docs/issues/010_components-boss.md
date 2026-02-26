# Issue #10: フロントエンド — ボス関連コンポーネント

**ラベル:** `frontend`

## 概要

ボス（テスト）の登録フォーム、一覧表示、個別ボスカード表示コンポーネントを実装する。

## タスク

### BossForm（`client/src/components/boss/BossForm.tsx`）

- [ ] Props: `onSubmit: (name, dueDate) => void`
- [ ] 入力項目:
  - ボス名（テキスト入力、必須、例: 「期末テスト」）
  - 日付（date picker、必須、今日以降のみ選択可）
- [ ] バリデーション: ボス名が空 or 日付が過去 → 送信不可
- [ ] 送信後にフォームをクリア

### BossList（`client/src/components/boss/BossList.tsx`）

- [ ] Props: `bosses: Boss[]`, `onDelete`
- [ ] 表示順: active（日付の近い順）→ defeated → failed
- [ ] ボス 0 件の場合の空状態表示

### BossCard（`client/src/components/boss/BossCard.tsx`）

- [ ] Props: `boss: Boss`, `onDelete`
- [ ] 表示内容:
  - ボス名
  - HP バー（`currentHp / maxHp`、色分け: 50%以上=緑 / 20-49%=黄 / 20%未満=赤）
  - HP テキスト（例: `3 / 10`）
  - 残り日数カウントダウン（例: `あと5日`）
  - ステータスバッジ: active=「挑戦中」/ defeated=「撃破！」/ failed=「敗北…」
- [ ] 削除ボタン（確認ダイアログ付き `window.confirm`）
- [ ] タスクが 0 件（maxHp=0）のボスへの表示対応

## 完了条件

- ボスを登録できる（過去日付は不可）
- ボス一覧がステータス別に表示される
- HP バーが残量に応じて色が変わる
- 残り日数が正しく計算・表示される
- 削除時に確認ダイアログが表示される

## 参考ドキュメント

- [05_component-design.md](../05_component-design.md) — コンポーネント一覧 2.4
