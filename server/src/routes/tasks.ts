// ============================================================
// タスク API ルーター
// GET: 一覧取得 / POST: 新規作成 / PATCH: 完了 / DELETE: 削除
// タスク完了時に XP獲得・レベルアップ・ボスダメージを一括処理する
// ============================================================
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

// --- GET /api/tasks ---
// 全タスクを取得する。?bossId= クエリで特定ボスのタスクのみ絞り込み可能
router.get("/", async (req, res, next) => {
  try {
    const bossId = req.query.bossId as string | undefined;

    let result;
    if (bossId) {
      // bossId が指定されていれば、そのボスに紐づくタスクのみ取得
      result = await db
        .select()
        .from(tasks)
        .where(eq(tasks.bossId, bossId))
        .all();
    } else {
      // 指定なしなら全タスクを取得
      result = await db.select().from(tasks).all();
    }

    res.json(result);
  } catch (err) {
    next(err);
  }
});

// --- POST /api/tasks ---
// 新しいタスクを作成する。ボスに紐づけた場合、ボスの HP も増加する
router.post("/", async (req, res, next) => {
  try {
    const { title, bossId } = req.body;

    // バリデーション
    if (!title || typeof title !== "string" || title.trim() === "") {
      throw validationError("タスク名を入力してください");
    }

    // bossId が指定されていれば、そのボスが存在するか確認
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
      xpReward: 30, // タスク完了時にもらえる XP（固定値）
      damage: 1,    // タスク完了時にボスに与えるダメージ（固定値）
      isDone: false,
      completedAt: null,
      createdAt: new Date().toISOString(),
    };

    // トランザクション: タスク作成 + ボスHP増加を一括で行う
    // どちらかが失敗した場合、両方ともロールバックされる
    db.transaction((tx) => {
      tx.insert(tasks).values(newTask).run();

      // ボスに紐づけた場合、ボスの maxHp と currentHp を +1
      // （タスクが増える ＝ ボスの HP が増える仕組み）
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

// --- PATCH /api/tasks/:id/complete ---
// タスクを完了にする。以下の処理を一括で行う:
// 1. タスクを完了状態にする
// 2. プレイヤーに XP を加算（レベルアップ判定含む）
// 3. ボスに紐づいている場合、ダメージを与える（撃破判定含む）
router.patch("/:id/complete", async (req, res, next) => {
  try {
    const { id } = req.params;

    // タスクの存在確認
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

    // プレイヤーの存在確認
    const player = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    if (!player) {
      throw notFoundError("プレイヤーが見つかりません");
    }

    // XP 加算とレベルアップ計算（utils/xp.ts の関数を使用）
    const xpResult = addXp(
      player.level,
      player.currentXp,
      player.totalXp,
      task.xpReward
    );

    let updatedBoss = null;
    let bossDefeated = false;

    // トランザクション: タスク完了・XP更新・ボスダメージを一括処理
    db.transaction((tx) => {
      // 1. タスクを完了状態に更新
      tx.update(tasks)
        .set({
          isDone: true,
          completedAt: new Date().toISOString(),
        })
        .where(eq(tasks.id, id))
        .run();

      // 2. プレイヤーの XP・レベル・完了タスク数を更新
      const playerUpdate: Record<string, unknown> = {
        level: xpResult.level,
        currentXp: xpResult.currentXp,
        totalXp: xpResult.totalXp,
        completedTaskCount: player.completedTaskCount + 1,
      };

      // 3. ボスにダメージを与える（紐づいている場合のみ）
      if (task.bossId) {
        const boss = tx
          .select()
          .from(bosses)
          .where(eq(bosses.id, task.bossId))
          .get();

        if (boss) {
          // ダメージ計算（utils/boss.ts の関数を使用）
          const dmgResult = dealDamage(boss.currentHp, task.damage);
          const bossUpdate: Record<string, unknown> = {
            currentHp: dmgResult.newHp,
          };

          // HP が 0 になったら撃破
          if (dmgResult.defeated) {
            bossUpdate.status = "defeated";
            bossDefeated = true;
            playerUpdate.defeatedBossCount = player.defeatedBossCount + 1;
          }

          tx.update(bosses)
            .set(bossUpdate)
            .where(eq(bosses.id, task.bossId))
            .run();

          // レスポンス用にボスの更新後データを保持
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

    // トランザクション後に最新データを取得してレスポンスを返す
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

    // フロントエンドが必要とするすべての情報をまとめて返す
    res.json({
      task: updatedTask,
      player: updatedPlayer,
      boss: updatedBoss,
      leveledUp: xpResult.leveledUp,   // レベルアップしたか
      bossDefeated,                     // ボスを撃破したか
    });
  } catch (err) {
    next(err);
  }
});

// --- DELETE /api/tasks/:id ---
// タスクを削除する。ボスに紐づいている場合、ボスの HP も調整する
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

    // トランザクション: ボスHP調整 + タスク削除を一括で行う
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
            // タスクがすべてなくなったらボスも削除
            tx.delete(bosses).where(eq(bosses.id, task.bossId)).run();
          } else {
            const update: Record<string, unknown> = { maxHp: newMaxHp };
            // 未完了タスクの削除の場合のみ currentHp も減らす
            // （完了済みタスクは既にダメージを与えているので currentHp はそのまま）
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
