import express, { type Request, type Response, type NextFunction } from "express";
import cors from "cors";
import playerRouter from "./routes/player.js";
import tasksRouter from "./routes/tasks.js";
import bossesRouter from "./routes/bosses.js";
import { AppError } from "./utils/errors.js";

const app = express();
const PORT = 3456;

app.use(cors());
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({ status: "ok", message: "StudyQuest API is running" });
});

// Routes
app.use("/api/player", playerRouter);
app.use("/api/tasks", tasksRouter);
app.use("/api/bosses", bossesRouter);

// Error handling middleware
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: { code: err.code, message: err.message },
    });
    return;
  }

  console.error("Unexpected error:", err);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "サーバー内部エラーが発生しました" },
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
