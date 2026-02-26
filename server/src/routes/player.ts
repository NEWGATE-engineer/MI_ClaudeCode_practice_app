import { Router } from "express";
import { db } from "../db/index.js";
import { players } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { validationError } from "../utils/errors.js";

const router = Router();

const PLAYER_ID = "player-1";

// GET /api/player
router.get("/", async (_req, res, next) => {
  try {
    const player = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    res.json(player ?? null);
  } catch (err) {
    next(err);
  }
});

// POST /api/player
router.post("/", async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      throw validationError("プレイヤー名を入力してください");
    }

    const existing = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    if (existing) {
      throw validationError("プレイヤーは既に作成されています");
    }

    const newPlayer = {
      id: PLAYER_ID,
      name: name.trim(),
      level: 1,
      currentXp: 0,
      totalXp: 0,
      completedTaskCount: 0,
      defeatedBossCount: 0,
      createdAt: new Date().toISOString(),
    };

    await db.insert(players).values(newPlayer);
    res.status(201).json(newPlayer);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/player
router.patch("/", async (req, res, next) => {
  try {
    const player = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    if (!player) {
      throw validationError("プレイヤーが存在しません");
    }

    await db
      .update(players)
      .set(req.body)
      .where(eq(players.id, PLAYER_ID));

    const updated = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
