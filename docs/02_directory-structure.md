# ディレクトリ構成

> MVP（Phase 1）スコープの構成。フロントエンド + バックエンドのモノレポ構成。

```
study-quest/
├── package.json              # ルート（ワークスペース or スクリプト定義）
├── README.md
├── CLAUDE.md
├── docs/
│   ├── requirements.md
│   └── design/
│       ├── directory-structure.md
│       ├── data-model.md
│       ├── state-and-logic.md
│       ├── component.md
│       └── visual.md
│
├── server/                    # バックエンド
│   ├── package.json
│   ├── tsconfig.json
│   ├── drizzle.config.ts      # Drizzle ORM 設定
│   ├── src/
│   │   ├── index.ts           # Express エントリポイント（ポート: 3456）
│   │   ├── db/
│   │   │   ├── schema.ts      # Drizzle テーブル定義
│   │   │   ├── index.ts       # DB接続初期化
│   │   │   └── seed.ts        # 初期データ投入（開発用）
│   │   ├── routes/
│   │   │   ├── player.ts      # /api/player
│   │   │   ├── tasks.ts       # /api/tasks
│   │   │   └── bosses.ts      # /api/bosses
│   │   └── utils/
│   │       ├── xp.ts          # 経験値・レベル計算
│   │       └── boss.ts        # ボスHP・勝敗判定
│   └── data/
│       └── study-quest.db     # SQLite DBファイル（.gitignore対象）
│
└── client/                    # フロントエンド
    ├── package.json
    ├── tsconfig.json
    ├── vite.config.ts         # proxy: /api → localhost:3456
    ├── index.html
    ├── public/
    │   └── favicon.svg
    └── src/
        ├── main.tsx
        ├── App.tsx
        ├── App.css
        ├── types/
        │   └── index.ts       # フロント側の型定義（APIレスポンス型）
        ├── api/
        │   ├── client.ts      # fetch ラッパー（ベースURL、エラーハンドリング）
        │   ├── playerApi.ts   # プレイヤー API 呼び出し
        │   ├── taskApi.ts     # タスク API 呼び出し
        │   └── bossApi.ts     # ボス API 呼び出し
        ├── hooks/
        │   ├── usePlayer.ts   # プレイヤー状態管理
        │   ├── useTasks.ts    # タスク状態管理
        │   └── useBosses.ts   # ボス状態管理
        ├── components/
        │   ├── layout/
        │   │   ├── Header.tsx
        │   │   └── TabBar.tsx
        │   ├── player/
        │   │   └── PlayerStatus.tsx
        │   ├── task/
        │   │   ├── TaskList.tsx
        │   │   ├── TaskItem.tsx
        │   │   └── TaskForm.tsx
        │   └── boss/
        │       ├── BossList.tsx
        │       ├── BossCard.tsx
        │       └── BossForm.tsx
        └── styles/
            └── theme.ts       # カラーパレット・フォント定義
```

## ディレクトリの役割

### サーバー側（`server/`）

| ディレクトリ    | 責務                                           |
| --------------- | ---------------------------------------------- |
| `db/`           | Drizzle スキーマ定義、DB 接続、シードデータ    |
| `routes/`       | Express ルート定義（REST API エンドポイント）   |
| `utils/`        | ビジネスロジック（XP 計算、ボスHP 判定）       |
| `data/`         | SQLite DB ファイル格納（gitignore 対象）       |

### クライアント側（`client/`）

| ディレクトリ    | 責務                                           |
| --------------- | ---------------------------------------------- |
| `types/`        | API レスポンス型、フロント固有の型定義         |
| `api/`          | バックエンド API との通信層                     |
| `hooks/`        | 状態管理（API 呼び出し + ローカルステート）     |
| `components/`   | UI コンポーネント（機能ドメインごとに分割）    |
| `styles/`       | テーマ・グローバルスタイル定義                 |

## 旧構成からの変更点

| 変更内容                     | 理由                                           |
| ---------------------------- | ---------------------------------------------- |
| モノレポ化（server/ + client/） | フロント・バックエンドの分離               |
| `repositories/` → `api/`    | localStorage 直接操作から REST API 呼び出しへ  |
| `utils/` をサーバー側に移動  | ビジネスロジックはサーバーで実行               |
| `data/` ディレクトリ追加     | SQLite DB ファイルの格納先                     |