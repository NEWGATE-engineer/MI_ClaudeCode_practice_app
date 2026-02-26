# 状態管理・ビジネスロジック・イベントフロー設計

## 1. 全体アーキテクチャ

```
[React UI] → [API Client] → [Express API] → [Drizzle ORM] → [SQLite]
                                   ↓
                            [utils/ ビジネスロジック]
```

- **ビジネスロジック（XP計算、ボスHP判定）はサーバー側で実行**
- フロントエンドは API を呼び出し、レスポンスで状態を更新する
- フロントのカスタムフックは API 呼び出し + ローカルステート管理を担当

---

## 2. サーバー側：ビジネスロジック

### 2.1 経験値・レベル計算 (`server/src/utils/xp.ts`)

```
必要XP(Lv) = 40 + Lv × 20

例:
  Lv1 → 60XP で Lv2
  Lv2 → 80XP で Lv3
  Lv3 → 100XP で Lv4
  ...
```

```typescript
export function xpRequiredForLevel(level: number): number {
  return 40 + level * 20;
}

export function addXp(
  currentLevel: number,
  currentXp: number,
  totalXp: number,
  amount: number
): { level: number; currentXp: number; totalXp: number; leveledUp: boolean } {
  let level = currentLevel;
  let xp = currentXp + amount;
  let leveledUp = false;

  while (xp >= xpRequiredForLevel(level)) {
    xp -= xpRequiredForLevel(level);
    level++;
    leveledUp = true;
  }

  return {
    level,
    currentXp: xp,
    totalXp: totalXp + amount,
    leveledUp,
  };
}
```

### 2.2 ボスHP・勝敗判定 (`server/src/utils/boss.ts`)

```typescript
// タスク完了時: ダメージ処理
export function dealDamage(
  currentHp: number,
  damage: number
): { newHp: number; defeated: boolean } {
  const newHp = Math.max(0, currentHp - damage);
  return { newHp, defeated: newHp === 0 };
}

// 期限チェック
export function isExpired(dueDate: string, today: string): boolean {
  return dueDate < today;
}
```

---

## 3. サーバー側：ルート実装ポイント

### 3.1 `PATCH /api/tasks/:id/complete`（タスク完了）

最も重要なエンドポイント。1リクエストで複数テーブルを更新する。

```
処理フロー:
1. タスクを取得。isDone === true なら 400 エラー
2. タスクを完了に更新（isDone = true, completedAt = now）
3. プレイヤーの XP を加算、レベルアップ判定
4. プレイヤーの completedTaskCount++
5. bossId がある場合:
   a. ボスの currentHp -= task.damage
   b. currentHp === 0 → status = "defeated"
   c. 撃破時 → プレイヤーの defeatedBossCount++
6. 全更新を1つのトランザクションで実行
7. 更新後の task, player, boss を返す
```

**トランザクション処理が必須**（途中で失敗した場合にデータ不整合を防ぐ）。

### 3.2 `DELETE /api/tasks/:id`（タスク削除）

```
処理フロー:
1. タスクを取得
2. bossId がある場合:
   a. 未完了タスク → ボスの maxHp--, currentHp--
   b. 完了済みタスク → ボスの maxHp-- のみ
   c. maxHp が 0 になった場合 → ボスも削除
3. タスクを削除
4. トランザクションで実行
```

### 3.3 `DELETE /api/bosses/:id`（ボス削除）

```
処理フロー:
1. FK の SET NULL により、紐づくタスクの bossId は自動で null になる
2. ボスを削除
```

### 3.4 `POST /api/bosses/check-expired`（期限切れチェック）

```
処理フロー:
1. active 状態のボスを全件取得
2. dueDate < today かつ currentHp > 0 のボスを "failed" に更新
3. 更新されたボスの配列を返す
```

---

## 4. フロントエンド側：状態管理

### 4.1 方針

- カスタムフック（`usePlayer`, `useTasks`, `useBosses`）で API 呼び出しとローカルステートを管理
- API レスポンスでローカルステートを更新（サーバーを Single Source of Truth とする）
- タスク完了レスポンスには player, boss の最新状態が含まれるため、フック間の連携は App.tsx で行う

### 4.2 カスタムフック インターフェース

```typescript
// usePlayer
{
  player: Player | null;
  isLoading: boolean;
  error: string | null;
  fetchPlayer: () => Promise<void>;
  initializePlayer: (name: string) => Promise<void>;
  setPlayer: (player: Player) => void;  // 外部からの状態注入（タスク完了時）
}

// useTasks
{
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  addTask: (title: string, bossId?: string) => Promise<Task>;
  completeTask: (taskId: string) => Promise<CompleteTaskResponse>;
  deleteTask: (taskId: string) => Promise<void>;
}

// useBosses
{
  bosses: Boss[];
  isLoading: boolean;
  error: string | null;
  fetchBosses: () => Promise<void>;
  addBoss: (name: string, dueDate: string) => Promise<Boss>;
  deleteBoss: (bossId: string) => Promise<void>;
  checkExpired: () => Promise<void>;
  setBosses: (bosses: Boss[]) => void;  // 外部からの状態注入
}
```

### 4.3 App.tsx でのフック間連携

```typescript
// タスク完了時の処理
const handleCompleteTask = async (taskId: string) => {
  const result = await completeTask(taskId);

  // サーバーから返された最新状態でフロントを更新
  setPlayer(result.player);

  if (result.boss) {
    // bosses 配列の該当ボスを更新
    updateBossInList(result.boss);
  }

  // 演出トリガー
  if (result.leveledUp) {
    showLevelUpFlash();
  }
  if (result.bossDefeated) {
    showBossDefeatedEffect();
  }
};
```

---

## 5. データフロー図

### 5.1 タスク完了時

```
[TaskItem] -- 完了クリック -->
  [App.tsx: handleCompleteTask(taskId)]
    │
    ├── useTasks.completeTask(taskId)
    │     → PATCH /api/tasks/:id/complete
    │     → サーバー側トランザクション:
    │         ├── Task.isDone = true
    │         ├── Player.xp += 30, レベルアップ判定
    │         ├── Player.completedTaskCount++
    │         └── Boss.currentHp -= 1（撃破判定含む）
    │     → レスポンス: { task, player, boss, leveledUp, bossDefeated }
    │
    ├── usePlayer.setPlayer(response.player)
    │     → フロントのプレイヤー状態を更新
    │
    ├── useBosses.updateBoss(response.boss)
    │     → フロントのボス状態を更新
    │
    └── 演出トリガー（leveledUp / bossDefeated）
```

### 5.2 タスク追加時

```
[TaskForm] -- 送信 -->
  [App.tsx: handleAddTask(title, bossId)]
    │
    ├── useTasks.addTask(title, bossId)
    │     → POST /api/tasks
    │     → サーバー側:
    │         ├── Task 作成
    │         └── bossId がある場合: Boss.maxHp++, Boss.currentHp++
    │     → レスポンス: Task
    │
    └── useBosses.fetchBosses()
          → ボス一覧を再取得して HP を最新化
```

### 5.3 アプリ起動時

```
[App.tsx: useEffect on mount]
  │
  ├── usePlayer.fetchPlayer()
  │     → GET /api/player
  │     → null の場合 → 初期化画面を表示
  │
  ├── useBosses.checkExpired()
  │     → POST /api/bosses/check-expired
  │     → 期限切れボスを failed に更新
  │
  ├── useBosses.fetchBosses()
  │     → GET /api/bosses
  │
  └── useTasks.fetchTasks()
        → GET /api/tasks
```

---

## 6. 将来の拡張ポイント

| 拡張内容     | 設計上の考慮点                                                         |
| ------------ | ---------------------------------------------------------------------- |
| 科目別スキル | tasks テーブルに `subject` カラムを追加。新テーブル `skills` 追加       |
| 難易度選択   | tasks.xp_reward / tasks.damage を可変にするだけで対応                   |
| バトル演出   | completeTask レスポンスの `bossDefeated` フラグで演出をトリガー         |
| 称号システム | player.level から称号を導出するユーティリティを追加                     |
| マルチユーザー | players テーブルの id を可変にし、認証を追加                          |
| PostgreSQL 移行 | Drizzle ORM のドライバーを `postgres-js` に差し替え                  |