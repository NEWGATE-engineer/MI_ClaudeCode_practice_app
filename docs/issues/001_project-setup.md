# Issue #1: プロジェクト初期セットアップ

**ラベル:** `setup`

## 概要

モノレポ構成（`server/` + `client/`）でプロジェクトを初期化し、バックエンド（Express + TypeScript）、フロントエンド（Vite + React + TypeScript）、DB（Drizzle ORM + SQLite）の開発環境を構築する。

## タスク

### モノレポ構成

- [ ] ルートの `package.json` 作成（ワークスペース定義 or 起動スクリプト）
- [ ] `.gitignore` 作成（`node_modules`, `server/data/*.db`, `dist` 等）

### バックエンド（`server/`）

- [ ] `server/package.json` 作成
- [ ] `express`, `typescript`, `ts-node`（or `tsx`）, `@types/express` 等のインストール
- [ ] `server/tsconfig.json` 作成
- [ ] `server/src/index.ts` 作成（Express 起動、ポート 3456、CORS、JSON body parser）
- [ ] dev 起動スクリプトの設定

### フロントエンド（`client/`）

- [ ] Vite + React + TypeScript テンプレートで `client/` を生成
- [ ] ポートを 5173 に設定
- [ ] Vite プロキシ設定（`/api` → `http://localhost:3456`）
- [ ] 不要なテンプレートファイルの削除・整理

### DB セットアップ

- [ ] `drizzle-orm`, `better-sqlite3`, `drizzle-kit` のインストール
- [ ] `server/drizzle.config.ts` 作成
- [ ] `server/src/db/index.ts` 作成（DB 接続初期化）
- [ ] `server/data/` ディレクトリ作成（`.gitignore` 対象）
- [ ] マイグレーション実行スクリプトの設定

## 完了条件

- バックエンドがポート 3456 で起動し、`GET /` で疎通確認できる
- フロントエンドがポート 5173 で起動する
- `/api` へのリクエストがバックエンドに転送される
- SQLite DB ファイルが `server/data/study-quest.db` に自動作成される
- ルートから `npm run dev` 等で両方の dev サーバーが起動できる

## 参考ドキュメント

- [02_directory-structure.md](../02_directory-structure.md)
- [03_data-model.md](../03_data-model.md) — DB 概要セクション
