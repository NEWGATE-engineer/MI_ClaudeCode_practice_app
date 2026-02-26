import { Router } from "express";
import { db } from "../db/index.js";
import { tasks, players, bosses } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { validationError, notFoundError } from "../utils/errors.js";
import { addXp } from "../utils/xp.js";
import { dealDamage } from "../utils/boss.js";

const router = Router();

const PLAYER_ID = "player-1";

// GET /api/tasks
router.get("/", async (req, res, next) => {
  try {
    const bossId = req.query.bossId as string | undefined;

    let result;
    if (bossId) {
      result = await db
        .select()
        .from(tasks)
        .where(eq(tasks.bossId, bossId))
        .all();
    } else {
      result = await db.select().from(tasks).all();
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks
router.post("/", async (req, res, next) => {
  try {
    const { title, bossId } = req.body;

    if (!title || typeof title !== "string" || title.trim() === "") {
      throw validationError("タスク名を入力してください");
    }

    if (bossId) {
      const boss = await db
        .select()
        .from(bosses)
        .where(eq(bosses.id, bossId))
        .get();
      if (!boss) {
        throw notFoundError("指定されたボスが見つかりません");
      }
    }

    const newTask = {
      id: uuid(),
      title: title.trim(),
      bossId: bossId || null,
      xpReward: 30,
      damage: 1,
      isDone: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    };

    db.transaction((tx) => {
      tx.insert(tasks).values(newTask).run();

      if (bossId) {
        const boss = tx
          .select()
          .from(bosses)
          .where(eq(bosses.id, bossId))
          .get()!;

        tx.update(bosses)
          .set({
            maxHp: boss.maxHp + 1,
            currentHp: boss.currentHp + 1,
          })
          .where(eq(bosses.id, bossId))
          .run();
      }
    });

    res.status(201).json(newTask);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tasks/:id/complete
router.patch("/:id/complete", async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .get();

    if (!task) {
      throw notFoundError("タスクが見つかりません");
    }

    if (task.isDone) {
      throw validationError("このタスクは既に完了しています");
    }

    const player = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    if (!player) {
      throw notFoundError("プレイヤーが見つかりません");
    }

    const xpResult = addXp(
      player.level,
      player.currentXp,
      player.totalXp,
      task.xpReward
    );

    let updatedBoss = null;
    let bossDefeated = false;

    db.transaction((tx) => {
      // タスク完了
      tx.update(tasks)
        .set({
          isDone: true,
          completedAt: new Date().toISOString(),
        })
        .where(eq(tasks.id, id))
        .run();

      // プレイヤー XP 更新
      const playerUpdate: Record<string, unknown> = {
        level: xpResult.level,
        currentXp: xpResult.currentXp,
        totalXp: xpResult.totalXp,
        completedTaskCount: player.completedTaskCount + 1,
      };

      // ボスダメージ
      if (task.bossId) {
        const boss = tx
          .select()
          .from(bosses)
          .where(eq(bosses.id, task.bossId))
          .get();

        if (boss) {
          const dmgResult = dealDamage(boss.currentHp, task.damage);
          const bossUpdate: Record<string, unknown> = {
            currentHp: dmgResult.newHp,
          };

          if (dmgResult.defeated) {
            bossUpdate.status = "defeated";
            bossDefeated = true;
            playerUpdate.defeatedBossCount = player.defeatedBossCount + 1;
          }

          tx.update(bosses)
            .set(bossUpdate)
            .where(eq(bosses.id, task.bossId))
            .run();

          updatedBoss = {
            ...boss,
            currentHp: dmgResult.newHp,
            status: dmgResult.defeated ? "defeated" as const : boss.status,
          };
        }
      }

      tx.update(players)
        .set(playerUpdate)
        .where(eq(players.id, PLAYER_ID))
        .run();
    });

    const updatedTask = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .get();

    const updatedPlayer = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    res.json({
      task: updatedTask,
      player: updatedPlayer,
      boss: updatedBoss,
      leveledUp: xpResult.leveledUp,
      bossDefeated,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    const task = await db
      .select()
      .from(tasks)
      .where(eq(tasks.id, id))
      .get();

    if (!task) {
      throw notFoundError("タスクが見つかりません");
    }

    db.transaction((tx) => {
      if (task.bossId) {
        const boss = tx
          .select()
          .from(bosses)
          .where(eq(bosses.id, task.bossId))
          .get();

        if (boss) {
          const newMaxHp = boss.maxHp - 1;

          if (newMaxHp <= 0) {
            tx.delete(bosses).where(eq(bosses.id, task.bossId)).run();
          } else {
            const update: Record<string, unknown> = { maxHp: newMaxHp };
            if (!task.isDone) {
              update.currentHp = boss.currentHp - 1;
            }
            tx.update(bosses)
              .set(update)
              .where(eq(bosses.id, task.bossId))
              .run();
          }
        }
      }

      tx.delete(tasks).where(eq(tasks.id, id)).run();
    });

    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

export default router;
