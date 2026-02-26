import { Router } from "express";
import { db } from "../db/index.js";
import { bosses } from "../db/schema.js";
import { eq, and, gt } from "drizzle-orm";
import { v4 as uuid } from "uuid";
import { validationError, notFoundError } from "../utils/errors.js";
import { isExpired } from "../utils/boss.js";

const router = Router();

// GET /api/bosses
router.get("/", async (_req, res, next) => {
  try {
    const result = await db.select().from(bosses).all();
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// POST /api/bosses
router.post("/", async (req, res, next) => {
  try {
    const { name, dueDate } = req.body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      throw validationError("ボス名を入力してください");
    }

    if (!dueDate || typeof dueDate !== "string") {
      throw validationError("日付を入力してください");
    }

    const today = new Date().toISOString().split("T")[0];
    if (isExpired(dueDate, today)) {
      throw validationError("日付は今日以降を指定してください");
    }

    const newBoss = {
      id: uuid(),
      name: name.trim(),
      dueDate,
      maxHp: 0,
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

// DELETE /api/bosses/:id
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

// POST /api/bosses/check-expired
router.post("/check-expired", async (_req, res, next) => {
  try {
    const today = new Date().toISOString().split("T")[0];

    const activeBosses = await db
      .select()
      .from(bosses)
      .where(
        and(eq(bosses.status, "active"), gt(bosses.currentHp, 0))
      )
      .all();

    const expiredBosses = activeBosses.filter((b) =>
      isExpired(b.dueDate, today)
    );

    for (const boss of expiredBosses) {
      await db
        .update(bosses)
        .set({ status: "failed" })
        .where(eq(bosses.id, boss.id));
    }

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
