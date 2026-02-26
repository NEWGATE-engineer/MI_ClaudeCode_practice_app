// ============================================================
// プレイヤー API ルーター
// GET: プレイヤー情報取得 / POST: 新規作成 / PATCH: 更新
// ============================================================
import { Router } from "express";
import { db } from "../db/index.js";
import { players } from "../db/schema.js";
import { eq } from "drizzle-orm";
import { validationError } from "../utils/errors.js";

const router = Router();

// このアプリはシングルプレイヤー（1人用）なので ID を固定
const PLAYER_ID = "player-1";

// --- GET /api/player ---
// プレイヤーデータを取得する。未登録なら null を返す
router.get("/", async (_req, res, next) => {
  try {
    const player = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get(); // .get() は1件取得（見つからなければ undefined）

    res.json(player ?? null);
  } catch (err) {
    next(err); // エラーをグローバルエラーハンドラーに渡す
  }
});

// --- POST /api/player ---
// 新しいプレイヤーを作成する（初回のみ）
router.post("/", async (req, res, next) => {
  try {
    const { name } = req.body;

    // バリデーション: 名前が空でないことを確認
    if (!name || typeof name !== "string" || name.trim() === "") {
      throw validationError("プレイヤー名を入力してください");
    }

    // 既にプレイヤーが存在する場合はエラー
    const existing = await db
      .select()
      .from(players)
      .where(eq(players.id, PLAYER_ID))
      .get();

    if (existing) {
      throw validationError("プレイヤーは既に作成されています");
    }

    // 初期値でプレイヤーを作成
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
    res.status(201).json(newPlayer); // 201 Created
  } catch (err) {
    next(err);
  }
});

// --- PATCH /api/player ---
// プレイヤー情報を部分更新する（レベルアップ時などに使用）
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

    // req.body の内容でプレイヤーデータを更新
    await db
      .update(players)
      .set(req.body)
      .where(eq(players.id, PLAYER_ID));

    // 更新後のデータを取得して返す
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
