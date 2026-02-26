// ============================================================
// Express サーバーのエントリーポイント
// ミドルウェア設定、ルーティング登録、エラーハンドリングを行う
// ============================================================
import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import playerRouter from "./routes/player.js";
import tasksRouter from "./routes/tasks.js";
import bossesRouter from "./routes/bosses.js";
import { AppError } from "./utils/errors.js";

const app = express();
const PORT = 3456;

// --- ミドルウェア設定 ---
app.use(cors());           // CORS を許可（フロントエンドからのリクエストを受け付ける）
app.use(express.json());   // リクエストボディの JSON を自動でパースする

// --- ヘルスチェック用エンドポイント ---
// サーバーが起動しているか確認するためのシンプルなレスポンス
app.get("/", (_req, res) => {
  res.json({ status: "ok", message: "StudyQuest API is running" });
});

// --- ルーター登録 ---
// 各リソース（プレイヤー/タスク/ボス）のルーターをパスに紐づける
app.use("/api/player", playerRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/bosses", bossesRouter);

// --- グローバルエラーハンドリングミドルウェア ---
// 各ルートで next(err) に渡されたエラーをここでキャッチする
// Express では引数が4つの関数がエラーハンドラーとして認識される
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  // AppError（意図的に投げたエラー）の場合はステータスコードとメッセージを返す
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
    });
    return;
  }

  // 予期しないエラーの場合は 500 を返す（詳細はサーバーログに出力）
  console.error("Unexpected error:", err);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "サーバー内部エラーが発生しました" },
  });
});

// --- サーバー起動 ---
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
