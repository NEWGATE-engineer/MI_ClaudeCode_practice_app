import { db } from "./index.js";
import { players, bosses, tasks } from "./schema.js";
import { v4 as uuid } from "uuid";

function today(): string {
  return new Date().toISOString().split("T")[0];
}

function daysFromNow(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function daysAgo(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().split("T")[0];
}

async function seed(): Promise<void> {
  console.log("Seeding database...");

  // プレイヤー（Lv.3, XP 少し溜まった状態）
  await db.insert(players).values({
    id: "player-1",
    name: "勇者",
    level: 3,
    currentXp: 40,
    totalXp: 220,
    completedTaskCount: 7,
    defeatedBossCount: 1,
    createdAt: new Date().toISOString(),
  });

  // ボス1: active（5日後の期末テスト）
  const boss1Id = uuid();
  await db.insert(bosses).values({
    id: boss1Id,
    name: "期末テスト",
    dueDate: daysFromNow(5),
    maxHp: 5,
    currentHp: 3,
    status: "active",
    createdAt: new Date().toISOString(),
  });

  // ボス2: defeated（過去に撃破済み）
  const boss2Id = uuid();
  await db.insert(bosses).values({
    id: boss2Id,
    name: "小テスト",
    dueDate: daysAgo(3),
    maxHp: 3,
    currentHp: 0,
    status: "defeated",
    createdAt: new Date().toISOString(),
  });

  // ボス3: failed（期限切れ）
  const boss3Id = uuid();
  await db.insert(bosses).values({
    id: boss3Id,
    name: "レポート提出",
    dueDate: daysAgo(1),
    maxHp: 4,
    currentHp: 2,
    status: "failed",
    createdAt: new Date().toISOString(),
  });

  // タスク: boss1 に紐づく（未完了 3件、完了 2件）
  const now = new Date().toISOString();

  await db.insert(tasks).values([
    {
      id: uuid(),
      title: "英単語 Unit5 を暗記",
      bossId: boss1Id,
      xpReward: 30,
      damage: 1,
      isDone: false,
      createdAt: now,
    },
    {
      id: uuid(),
      title: "数学 問題集 p.42-45",
      bossId: boss1Id,
      xpReward: 30,
      damage: 1,
      isDone: false,
      createdAt: now,
    },
    {
      id: uuid(),
      title: "理科 教科書まとめ",
      bossId: boss1Id,
      xpReward: 30,
      damage: 1,
      isDone: false,
      createdAt: now,
    },
    {
      id: uuid(),
      title: "英語 文法プリント",
      bossId: boss1Id,
      xpReward: 30,
      damage: 1,
      isDone: true,
      completedAt: daysAgo(2) + "T10:00:00.000Z",
      createdAt: now,
    },
    {
      id: uuid(),
      title: "社会 年表まとめ",
      bossId: boss1Id,
      xpReward: 30,
      damage: 1,
      isDone: true,
      completedAt: daysAgo(1) + "T15:00:00.000Z",
      createdAt: now,
    },
  ]);

  // タスク: boss2 に紐づく（全完了）
  await db.insert(tasks).values([
    {
      id: uuid(),
      title: "漢字ドリル p.10-12",
      bossId: boss2Id,
      xpReward: 30,
      damage: 1,
      isDone: true,
      completedAt: daysAgo(4) + "T09:00:00.000Z",
      createdAt: now,
    },
    {
      id: uuid(),
      title: "計算プリント",
      bossId: boss2Id,
      xpReward: 30,
      damage: 1,
      isDone: true,
      completedAt: daysAgo(4) + "T14:00:00.000Z",
      createdAt: now,
    },
    {
      id: uuid(),
      title: "理科ワーク 第3章",
      bossId: boss2Id,
      xpReward: 30,
      damage: 1,
      isDone: true,
      completedAt: daysAgo(3) + "T11:00:00.000Z",
      createdAt: now,
    },
  ]);

  // タスク: ボス紐づけなし
  await db.insert(tasks).values({
    id: uuid(),
    title: "自由研究のテーマ考える",
    bossId: null,
    xpReward: 30,
    damage: 1,
    isDone: false,
    createdAt: now,
  });

  console.log("Seed completed!");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
