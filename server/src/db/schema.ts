import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const players = sqliteTable("players", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  level: integer("level").notNull().default(1),
  currentXp: integer("current_xp").notNull().default(0),
  totalXp: integer("total_xp").notNull().default(0),
  completedTaskCount: integer("completed_task_count").notNull().default(0),
  defeatedBossCount: integer("defeated_boss_count").notNull().default(0),
  createdAt: text("created_at").notNull(),
});

export const bosses = sqliteTable("bosses", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  dueDate: text("due_date").notNull(),
  maxHp: integer("max_hp").notNull().default(0),
  currentHp: integer("current_hp").notNull().default(0),
  status: text("status", { enum: ["active", "defeated", "failed"] })
    .notNull()
    .default("active"),
  createdAt: text("created_at").notNull(),
});

export const tasks = sqliteTable("tasks", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  bossId: text("boss_id").references(() => bosses.id, {
    onDelete: "set null",
  }),
  xpReward: integer("xp_reward").notNull().default(30),
  damage: integer("damage").notNull().default(1),
  isDone: integer("is_done", { mode: "boolean" }).notNull().default(false),
  completedAt: text("completed_at"),
  createdAt: text("created_at").notNull(),
});
