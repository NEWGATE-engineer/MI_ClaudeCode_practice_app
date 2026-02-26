// ============================================================
// ボス API ルーター
// GET: 一覧取得 / POST: 新規作成 / DELETE: 削除
// POST /check-expired: 期限切れボスのステータスを「敗北」に更新
// ============================================================
import { Router } from "express";
import { db } from "../db/index.js";
import { bosses } from "../db/schema.js";
import { eq, and, gt } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { validationError, notFoundError } from "../utils/errors.js";
import { isExpired } from "../utils/boss.js";

const router = Router();

// --- GET /api/bosses ---
// 全ボスを取得する（active / defeated / failed すべて含む）
router.get("/", async (_req, res, next) => {
  try {
    const result = await db.select().from(bosses).all();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// --- POST /api/bosses ---
// 新しいボスを作成する。HP は 0 から開始（タスク追加時に増える）
router.post("/", async (req, res, next) => {
  try {
    const { name, dueDate } = req.body;

    // バリデーション: ボス名
    if (!name || typeof name !== "string" || name.trim() === "") {
      throw validationError("ボス名を入力してください");
    }

    // バリデーション: 期日
    if (!dueDate || typeof dueDate !== "string") {
      throw validationError("日付を入力してください");
    }

    // 過去の日付は指定できない
    const today = new Date().toISOString().split("T")[0];
    if (isExpired(dueDate, today)) {
      throw validationError("日付は今日以降を指定してください");
    }

    const newBoss = {
      id: uuid(),
      name: name.trim(),
      dueDate,
      maxHp: 0,      // HP はタスク追加時に増える
      currentHp: 0,
      status: "active" as const,
      createdAt: new Date().toISOString(),
    };

    await db.insert(bosses).values(newBoss);
    res.status(201).json(newBoss);
  } catch (err) {
    next(err);
  }
});

// --- DELETE /api/bosses/:id ---
// ボスを削除する（紐づくタスクの bossId は onDelete: "set null" で自動的に null になる）
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    const boss = await db
      .select()
      .from(bosses)
      .where(eq(bosses.id, id))
      .get();

    if (!boss) {
      throw notFoundError("ボスが見つかりません");
    }

    await db.delete(bosses).where(eq(bosses.id, id));
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

// --- POST /api/bosses/check-expired ---
// アプリ起動時に呼ばれ、期限切れのアクティブなボスを「敗北（failed）」に更新する
// これにより、期日を過ぎたボスは自動的に失敗扱いになる
router.post("/check-expired", async (_req, res, next) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    // active かつ HP が残っているボスのみ対象（HP 0 は撃破済みなのでスキップ）
    const activeBosses = await db
      .select()
      .from(bosses)
      .where(
        and(eq(bosses.status, "active"), gt(bosses.currentHp, 0))
      )
      .all();

    // 期日が今日より前のボスを抽出
    const expiredBosses = activeBosses.filter((b) =>
      isExpired(b.dueDate, today)
    );

    // ステータスを "failed" に更新
    for (const boss of expiredBosses) {
      await db
        .update(bosses)
        .set({ status: "failed" })
        .where(eq(bosses.id, boss.id));
    }

    // 更新後のデータを返す
    const updated = expiredBosses.map((b) => ({
      ...b,
      status: "failed" as const,
    }));

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
