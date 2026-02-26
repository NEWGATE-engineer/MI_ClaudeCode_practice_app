# データモデル・DB設計

## 1. DB 概要

| 項目       | 内容                                   |
| ---------- | -------------------------------------- |
| DBMS       | SQLite（better-sqlite3）               |
| ORM        | Drizzle ORM                            |
| ファイル   | `server/data/study-quest.db`           |
| マイグレーション | Drizzle Kit（`drizzle-kit generate` / `drizzle-kit migrate`） |

---

## 2. テーブル定義（Drizzle スキーマ）

### 2.1 players テーブル

```typescript
// server/src/db/schema.ts
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const players = sqliteTable("players", {
  id:                 text("id").primaryKey(),              // 固定値 "player-1"
  name:               text("name").notNull(),
  level:              integer("level").notNull().default(1),
  currentXp:          integer("current_xp").notNull().default(0),
  totalXp:            integer("total_xp").notNull().default(0),
  completedTaskCount: integer("completed_task_count").notNull().default(0),
  defeatedBossCount:  integer("defeated_boss_count").notNull().default(0),
  createdAt:          text("created_at").notNull(),         // ISO 8601
});
```

### 2.2 bosses テーブル

```typescript
export const bosses = sqliteTable("bosses", {
  id:        text("id").primaryKey(),                       // UUID
  name:      text("name").notNull(),
  dueDate:   text("due_date").notNull(),                    // YYYY-MM-DD
  maxHp:     integer("max_hp").notNull().default(0),
  currentHp: integer("current_hp").notNull().default(0),
  status:    text("status", { enum: ["active", "defeated", "failed"] })
               .notNull().default("active"),
  createdAt: text("created_at").notNull(),                  // ISO 8601
});
```

### 2.3 tasks テーブル

```typescript
export const tasks = sqliteTable("tasks", {
  id:          text("id").primaryKey(),                     // UUID
  title:       text("title").notNull(),
  bossId:      text("boss_id").references(() => bosses.id, { onDelete: "set null" }),
  xpReward:    integer("xp_reward").notNull().default(30), // MVP固定: 30
  damage:      integer("damage").notNull().default(1),     // MVP固定: 1
  isDone:      integer("is_done", { mode: "boolean" }).notNull().default(false),
  completedAt: text("completed_at"),                       // ISO 8601 | null
  createdAt:   text("created_at").notNull(),               // ISO 8601
});
```

### 2.4 ER 図

```
players (1)
  id (PK)

bosses (1) ──< tasks (N)
  id (PK)        id (PK)
                 boss_id (FK → bosses.id, SET NULL on delete)
```

---

## 3. フロントエンド型定義

API レスポンスとして使用する型。DB スキーマと対応。

```typescript
// client/src/types/index.ts

export type Player = {
  id: string;
  name: string;
  level: number;
  currentXp: number;
  totalXp: number;
  completedTaskCount: number;
  defeatedBossCount: number;
  createdAt: string;
};

export type BossStatus = "active" | "defeated" | "failed";

export type Boss = {
  id: string;
  name: string;
  dueDate: string;
  maxHp: number;
  currentHp: number;
  status: BossStatus;
  createdAt: string;
};

export type Task = {
  id: string;
  title: string;
  bossId: string | null;
  xpReward: number;
  damage: number;
  isDone: boolean;
  completedAt: string | null;
  createdAt: string;
};
```

---

## 4. REST API 設計

ベースURL: `http://localhost:3456/api`

### 4.1 Player

| メソッド | エンドポイント     | 説明                     | リクエスト Body          | レスポンス  |
| -------- | ------------------ | ------------------------ | ------------------------ | ----------- |
| GET      | `/api/player`      | プレイヤー取得           | —                        | `Player \| null` |
| POST     | `/api/player`      | プレイヤー初期化         | `{ name: string }`       | `Player`    |
| PATCH    | `/api/player`      | プレイヤー更新（XP等）   | `Partial<Player>`        | `Player`    |

### 4.2 Tasks

| メソッド | エンドポイント         | 説明               | リクエスト Body                      | レスポンス   |
| -------- | ---------------------- | ------------------ | ------------------------------------ | ------------ |
| GET      | `/api/tasks`           | タスク一覧取得     | —                                    | `Task[]`     |
| GET      | `/api/tasks?bossId=xx` | ボス別タスク取得   | —                                    | `Task[]`     |
| POST     | `/api/tasks`           | タスク追加         | `{ title, bossId? }`                 | `Task`       |
| PATCH    | `/api/tasks/:id/complete` | タスク完了      | —                                    | `{ task, player, boss? }` |
| DELETE   | `/api/tasks/:id`       | タスク削除         | —                                    | `{ deleted: true }` |

**`PATCH /api/tasks/:id/complete` の特殊レスポンス:**

タスク完了は複数テーブルに影響するため、更新後の全オブジェクトを返す。

```typescript
{
  task: Task;          // 完了済みに更新されたタスク
  player: Player;      // XP加算・レベルアップ反映済み
  boss: Boss | null;   // ダメージ反映済み（紐づきがない場合 null）
  leveledUp: boolean;  // レベルアップしたかどうか
  bossDefeated: boolean; // ボスを撃破したかどうか
}
```

### 4.3 Bosses

| メソッド | エンドポイント             | 説明               | リクエスト Body             | レスポンス   |
| -------- | -------------------------- | ------------------ | --------------------------- | ------------ |
| GET      | `/api/bosses`              | ボス一覧取得       | —                           | `Boss[]`     |
| POST     | `/api/bosses`              | ボス登録           | `{ name, dueDate }`         | `Boss`       |
| DELETE   | `/api/bosses/:id`          | ボス削除           | —                           | `{ deleted: true }` |
| POST     | `/api/bosses/check-expired`| 期限切れチェック   | —                           | `Boss[]`     |

### 4.4 共通エラーレスポンス

```typescript
{
  error: {
    code: string;      // "NOT_FOUND", "VALIDATION_ERROR", "INTERNAL_ERROR"
    message: string;   // 人間向けメッセージ
  }
}
```

| HTTP ステータス | code              | 状況                     |
| --------------- | ----------------- | ------------------------ |
| 400             | VALIDATION_ERROR  | バリデーション失敗       |
| 404             | NOT_FOUND         | リソースが見つからない   |
| 500             | INTERNAL_ERROR    | サーバー内部エラー       |

---

## 5. API クライアント層（フロントエンド）

```typescript
// client/src/api/client.ts

const BASE_URL = "/api"; // Vite proxy で localhost:3456 に転送

async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "Unknown error");
  }
  return res.json();
}

export const apiClient = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) =>
    request<T>(path, { method: "DELETE" }),
};
```

```typescript
// client/src/api/taskApi.ts（例）

import { apiClient } from "./client";
import type { Task, Player, Boss } from "../types";

type CompleteTaskResponse = {
  task: Task;
  player: Player;
  boss: Boss | null;
  leveledUp: boolean;
  bossDefeated: boolean;
};

export const taskApi = {
  getAll: () => apiClient.get<Task[]>("/tasks"),
  getByBoss: (bossId: string) => apiClient.get<Task[]>(`/tasks?bossId=${bossId}`),
  create: (title: string, bossId?: string) =>
    apiClient.post<Task>("/tasks", { title, bossId }),
  complete: (id: string) =>
    apiClient.patch<CompleteTaskResponse>(`/tasks/${id}/complete`),
  remove: (id: string) => apiClient.delete(`/tasks/${id}`),
};
```

---

## 6. Vite プロキシ設定

開発時に `/api` リクエストをバックエンドに転送する。

```typescript
// client/vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": {
        target: "http://localhost:3456",
        changeOrigin: true,
      },
    },
  },
});
```

---

## 7. エッジケース・バリデーション

| ケース                           | 対応                                                     |
| -------------------------------- | -------------------------------------------------------- |
| タスク名が空                     | 400 VALIDATION_ERROR。サーバー側でもバリデーション       |
| ボス名が空                       | 同上                                                     |
| ボスの日付が過去                 | 400 VALIDATION_ERROR。今日以降のみ受け付ける             |
| ボス削除時に紐づくタスクがある   | FK の SET NULL により自動で bossId = null に更新される    |
| 完了済みタスクの削除             | XP は戻さない（ロールバックなし）                        |
| 存在しないタスク/ボスを指定      | 404 NOT_FOUND                                            |
| 完了済みタスクを再度完了         | 400 VALIDATION_ERROR（重複防止）                         |
| DB ファイルが存在しない          | 初回起動時に自動作成（Drizzle migrate）                  |
| API 通信エラー（フロント側）     | try-catch でキャッチし、UIにエラーメッセージ表示         |
| 同じボスに大量のタスク           | 制限なし（UIのスクロールで対応）                         |