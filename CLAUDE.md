# CLAUDE.md — StudyQuest プロジェクトガイド

## プロジェクト概要

StudyQuest はボスバトル型の学習 ToDo アプリ。テスト日を「ボス」に見立て、勉強タスクをこなしてボスを倒す RPG 風ゲーミフィケーションアプリ。ターゲットは中学生〜大学生。

## ドキュメント

実装前に必ず以下を読むこと。

- `docs/requirements.md` — 要件定義書（MVP スコープ、フェーズ計画）
- `docs/design/directory-structure.md` — ディレクトリ構成
- `docs/design/data-model.md` — DB スキーマ、REST API 設計、型定義
- `docs/design/state-and-logic.md` — 状態管理、ビジネスロジック、イベントフロー
- `docs/design/component.md` — コンポーネント設計、Props 定義
- `docs/design/visual.md` — カラーパレット、フォント、CSS 方針

## 技術スタック

### フロントエンド（`client/`）

- React 18 + TypeScript（strict mode）
- Vite（ポート: 5173）
- CSS Modules
- 状態管理: useState + カスタムフック（外部ライブラリ不要）

### バックエンド（`server/`）

- Express + TypeScript
- Drizzle ORM + better-sqlite3
- SQLite DB ファイル: `server/data/study-quest.db`
- API ポート: **3456**

## コマンド

### ルート

- `npm run dev` — server と client を同時起動（concurrently 等で）
- `npm run build` — 全体ビルド

### サーバー（`server/`）

- `npm run dev` — Express 開発サーバー起動（ts-node or tsx、ポート 3456）
- `npm run build` — TypeScript コンパイル
- `npm run db:generate` — Drizzle マイグレーションファイル生成
- `npm run db:migrate` — マイグレーション実行
- `npm run db:seed` — 開発用シードデータ投入

### クライアント（`client/`）

- `npm run dev` — Vite 開発サーバー起動（ポート 5173、/api は 3456 にプロキシ）
- `npm run build` — プロダクションビルド
- `npm run preview` — ビルド結果のプレビュー
- `npm run lint` — ESLint 実行
- `npm run typecheck` — tsc --noEmit で型チェック

## コーディング規約

### TypeScript（共通）

- strict mode 必須。`any` は使わない
- 関数の戻り値型は明示する（推論に頼らない）
- `enum` は使わない。`as const` + ユニオン型を使う
- 型エクスポートには `export type` を使う

### サーバー側

- ビジネスロジックは `server/src/utils/` に純粋関数として実装する
- ルートハンドラに直接ロジックを書かない。utils の関数を呼び出す
- 複数テーブルを更新する処理は必ずトランザクションを使う
- エラーレスポンスは統一フォーマット: `{ error: { code, message } }`
- バリデーションはルートハンドラの先頭で行い、失敗時は 400 を返す

### React（クライアント側）

- 関数コンポーネントのみ（クラスコンポーネント禁止）
- `React.FC` は使わない。Props 型を引数に直接指定する
- フックのルールを厳守する
- イベントハンドラの命名: `handle + 動詞 + 対象`（例: `handleCompleteTask`）
- Props のイベントハンドラ命名: `on + 動詞 + 対象`（例: `onCompleteTask`）

### ファイル・命名

- コンポーネント: PascalCase（`TaskItem.tsx`）
- フック: camelCase、`use` プレフィックス（`usePlayer.ts`）
- ユーティリティ・ルート: camelCase（`xp.ts`, `tasks.ts`）
- CSS Modules: `コンポーネント名.module.css`
- 1ファイル1コンポーネント / 1ファイル1ルート

### スタイリング

- CSS Modules を使用。グローバル CSS は最小限に
- カラー値・フォントは `client/src/styles/theme.ts` の定数を使う。ハードコードしない
- CSS カスタムプロパティ（`var(--color-xxx)`）でテーマを適用
- レスポンシブはモバイルファースト（ベース = スマホ、`min-width` で拡張）

### データアクセス

- フロントエンドから DB に直接アクセスしない。必ず REST API 経由
- API 呼び出しは `client/src/api/` 層に集約する。コンポーネントや hooks に fetch を直接書かない
- DB アクセスは Drizzle ORM 経由。生 SQL は使わない
- SQLite DB ファイル（`server/data/study-quest.db`）は .gitignore に含める

## アーキテクチャのルール

```
[Components] → [Hooks] → [API Client] → [Express Routes] → [Drizzle] → [SQLite]
                                                ↓
                                         [utils/ ロジック]
```

- コンポーネントは hooks を呼ぶだけ。API やロジックを直接呼ばない
- hooks は `api/` 層を呼び出してローカルステートを管理する
- ビジネスロジック（XP 計算、HP 計算）はサーバー側 `utils/` に実装する
- フロントにビジネスロジックを書かない（表示用の算出のみ許可）
- タスク完了 API のレスポンスに player, boss の最新状態が含まれるので、フック間の連携は App.tsx で行う

## MVP スコープ（Phase 1）

現在は Phase 1（MVP）を実装中。以下の機能のみ実装する。

**含める:**

- タスクの追加・完了・削除
- ボスの登録（名前・日付）
- ボス HP バー（タスク完了で減少）
- ボス撃破判定（HP 0 で勝利、期日超過で敗北）
- プレイヤー Lv・XP（タスク完了で 固定30XP 獲得）

**含めない（Phase 2 以降）:**

- 科目別スキル・属性システム
- 称号システム
- 難易度選択（かんたん/ふつう/むずかしい）
- ドット絵キャラクター・バトルアニメーション
- レーダーチャート
- サボりペナルティ、ストリーク、ソーシャル機能

Phase 2 の機能を先取りして実装しないこと。ただし、将来の拡張が容易な設計にすること（例: Task 型に xpReward フィールドを持たせておく）。

## ビジュアル方針（MVP）

- レトロ RPG 風の雰囲気はカラーパレット（ダークネイビー基調）とフォント（DotGothic16 / Press Start 2P）で表現
- ドット絵・Canvas アニメーションは MVP では実装しない
- 絵文字でアイコンを代用する
- アニメーションは XP バーの増加とレベルアップフラッシュの2つのみ

## ポート一覧

| サービス           | ポート | 備考                       |
| ------------------ | ------ | -------------------------- |
| Vite 開発サーバー  | 5173   | `/api` → 3456 にプロキシ   |
| Express API サーバー | 3456 | REST API                   |