// ============================================================
// アプリ全体で使う型定義（TypeScript の型）
// サーバーの API レスポンスと一致させている
// ============================================================

// プレイヤー情報の型
export type Player = {
  id: string;
  name: string;              // プレイヤー名
  level: number;             // 現在のレベル
  currentXp: number;         // 現在のレベル内での経験値
  totalXp: number;           // 累計獲得経験値
  completedTaskCount: number; // 完了したタスクの総数
  defeatedBossCount: number;  // 撃破したボスの総数
  createdAt: string;         // 作成日時（ISO文字列）
};

// ボスのステータス（3つの状態のいずれか）
// active: 挑戦中、defeated: 撃破済み、failed: 期限切れで敗北
export type BossStatus = "active" | "defeated" | "failed";

// ボス（テスト・試験）情報の型
export type Boss = {
  id: string;
  name: string;              // ボス名（例: 期末テスト）
  dueDate: string;           // 期日（"YYYY-MM-DD" 形式）
  maxHp: number;             // 最大HP（紐づくタスク数で決まる）
  currentHp: number;         // 残りHP（タスク完了で減る）
  status: BossStatus;        // 現在のステータス
  createdAt: string;
};

// タスク（クエスト）情報の型
export type Task = {
  id: string;
  title: string;             // タスク名（例: 英単語 Unit5 を暗記）
  bossId: string | null;     // 紐づくボスのID（null = ボスなし）
  xpReward: number;          // 完了時にもらえる経験値（MVP では固定30）
  damage: number;            // ボスへのダメージ量（MVP では固定1）
  isDone: boolean;           // 完了済みかどうか
  completedAt: string | null; // 完了日時（未完了なら null）
  createdAt: string;
};

// タスク完了 API のレスポンス型
// タスク完了時にXP獲得・ボスダメージなど複数のデータが返ってくる
export type CompleteTaskResponse = {
  task: Task;                // 完了したタスク
  player: Player;            // 更新後のプレイヤー情報
  boss: Boss | null;         // 紐づくボス（あれば更新後の状態）
  leveledUp: boolean;        // レベルアップしたかどうか
  bossDefeated: boolean;     // ボスを撃破したかどうか
};
