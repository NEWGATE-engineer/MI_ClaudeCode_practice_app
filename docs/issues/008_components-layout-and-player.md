# Issue #8: フロントエンド — レイアウト + プレイヤー + 初期化画面コンポーネント

**ラベル:** `frontend`

## 概要

Header、TabBar、PlayerStatus の常時表示コンポーネントと、初回起動時の InitScreen を実装する。

## タスク

### Header（`client/src/components/layout/Header.tsx`）

- [ ] アプリタイトル「StudyQuest」を表示
- [ ] `Press Start 2P` フォントで RPG 風に

### TabBar（`client/src/components/layout/TabBar.tsx`）

- [ ] Props: `activeTab: "home" | "boss"`, `onChangeTab`
- [ ] タブ: 「ホーム」「ボス管理」
- [ ] アクティブタブのハイライト表示

### PlayerStatus（`client/src/components/player/PlayerStatus.tsx`）

- [ ] Props: `player: Player`, `levelUpFlash: boolean`
- [ ] 表示内容: プレイヤー名、レベル（`Lv.5`）、XP バー（`currentXp / xpRequired`）
- [ ] レベルアップ時のフラッシュアニメーション

### InitScreen（`client/src/components/InitScreen.tsx`）

- [ ] Props: `onInitialize: (name: string) => void`
- [ ] モーダル or フルスクリーン表示
- [ ] タイトル: 「冒険を始めよう！」
- [ ] プレイヤー名入力フィールド + 開始ボタン
- [ ] バリデーション: 名前が空なら送信不可

## 完了条件

- ヘッダーにタイトルが表示される
- タブ切り替えが動作し、アクティブタブが視覚的に区別できる
- PlayerStatus にレベルと XP バーが正しく表示される
- InitScreen でプレイヤー名を入力して開始できる

## 参考ドキュメント

- [05_component-design.md](../05_component-design.md) — コンポーネント一覧 2.1, 2.2, 3
