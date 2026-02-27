# StudyQuest — ボスバトル型 学習ToDoアプリ

テスト日を「ボス戦」に見立て、日々の勉強タスクをこなしてボスを倒す RPG 風の学習管理アプリ。

## 技術スタック

| レイヤー | 技術 |
|----------|------|
| フロントエンド | React + TypeScript (Vite) |
| スタイリング | CSS Modules |
| バックエンド | Express + TypeScript |
| ORM | Drizzle ORM |
| データベース | SQLite (better-sqlite3) |

## セットアップ

```bash
# 依存インストール
npm install

# DB セットアップ（初回のみ）
cd server && npx drizzle-kit push && cd ..

# 開発サーバー起動（server:3456 + client:5173）
npm run dev
```

### シードデータ投入（任意）

```bash
npx -w server tsx src/db/seed.ts
```

### DB 確認（Drizzle Studio）

```bash
cd server && npx drizzle-kit studio
```

ブラウザで `https://local.drizzle.studio` を開くとテーブルの閲覧・編集ができます。

## プロジェクト構成

```
├── server/           # Express API
│   └── src/
│       ├── db/       # Drizzle スキーマ・DB接続・シード
│       ├── routes/   # API エンドポイント
│       └── utils/    # XP計算・ボスHP処理・テスト
├── client/           # React SPA
│   └── src/
│       ├── api/      # APIクライアント
│       ├── assets/   # 静的ファイル
│       ├── components/
│       │   ├── boss/     # ボス関連
│       │   ├── layout/   # ヘッダー・タブ
│       │   ├── player/   # プレイヤーステータス
│       │   ├── task/     # タスク関連
│       │   └── InitScreen.tsx  # 初期化画面
│       ├── hooks/    # カスタムフック
│       ├── sprites/  # ピクセルアートデータ・テスト
│       ├── styles/   # テーマ定数
│       └── types/    # 型定義
└── docs/             # 設計ドキュメント
```

## API エンドポイント

| メソッド | パス | 概要 |
|----------|------|------|
| GET | `/api/player` | プレイヤー情報取得 |
| POST | `/api/player` | プレイヤー作成 |
| PATCH | `/api/player` | プレイヤー更新 |
| GET | `/api/tasks` | タスク一覧 |
| POST | `/api/tasks` | タスク追加 |
| PATCH | `/api/tasks/:id/complete` | タスク完了（XP獲得・ボスダメージ） |
| DELETE | `/api/tasks/:id` | タスク削除 |
| GET | `/api/bosses` | ボス一覧 |
| POST | `/api/bosses` | ボス登録 |
| DELETE | `/api/bosses/:id` | ボス削除 |
| POST | `/api/bosses/check-expired` | 期限切れボス判定 |

## テスト

```bash
# 全テスト実行（server + client）
npm test

# ワークスペースごとに実行
npm test -w server
npm test -w client
```

テストフレームワークは Vitest を使用。テストファイルは対象ファイルと同じディレクトリに `*.test.ts` として配置。

## データのリフレッシュ

DBを初期状態（空）に戻したい場合：

```bash
rm server/data/study-quest.db*
npx drizzle-kit push
```

1. SQLiteのDBファイルを削除
2. `drizzle-kit push` でスキーマからテーブルを再作成

## ゲームシステム（MVP）

- **XP**: タスク完了で 30XP 獲得
- **レベルアップ**: 必要XP = `40 + 現在レベル × 20`
- **ボスHP**: 紐づくタスク数 × 1（1タスク完了で1ダメージ）
- **撃破**: HP が 0 になると勝利、期日超過で敗北

## 実装状況

### Phase 1: MVP — 完了

基本的なゲームループが動作する最小構成。

- [x] プロジェクトセットアップ（モノレポ・Express・Vite・SQLite）
- [x] DBスキーマ & ロジック（players / bosses / tasks）
- [x] API — プレイヤー（GET / POST / PATCH）
- [x] API — タスク（CRUD + 完了処理 + トランザクション）
- [x] API — ボス（CRUD + 期限切れ判定）
- [x] フロントエンド — 型定義 & カスタムフック
- [x] フロントエンド — RPG風UIテーマ
- [x] フロントエンド — レイアウト & プレイヤーステータス
- [x] フロントエンド — タスク関連コンポーネント
- [x] フロントエンド — ボス関連コンポーネント
- [x] フロントエンド — App統合 & 初期化フロー

### Phase 2: ビジュアル強化 — 一部完了

- [x] ピクセルアートキャラクター表示
- [x] レベル別キャラクター変化（apprentice / seeker / warrior）
- [ ] バトルアニメーション演出
- [ ] 科目別スキルシステム
- [ ] 称号・実績システム
- [ ] タスク難易度選択（XP変動）
- [ ] レーダーチャート

### Phase 3: 拡張機能 — 未着手

- [ ] 連続学習ストリーク
- [ ] サボりペナルティ
- [ ] ソーシャル機能
- [ ] ガチャ・コレクション
- [ ] プッシュ通知
- [ ] ポモドーロタイマー
- [ ] テスト結果連携
