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

export type CompleteTaskResponse = {
  task: Task;
  player: Player;
  boss: Boss | null;
  leveledUp: boolean;
  bossDefeated: boolean;
};
