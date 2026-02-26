// ============================================================
// カスタムエラークラスと生成ヘルパー
// APIルートで throw → エラーハンドリングミドルウェアでキャッチされる
// ============================================================

/**
 * アプリケーション固有のエラークラス
 * statusCode と code を持ち、エラーハンドラーで適切な HTTP レスポンスに変換される
 */
export class AppError extends Error {
  constructor(
    public statusCode: number,  // HTTP ステータスコード（400, 404, 500 など）
    public code: string,        // エラーコード（フロントエンドでの判別に使える）
    message: string             // ユーザー向けのエラーメッセージ
  ) {
    super(message);
    this.name = "AppError";
  }
}

/** バリデーションエラー（400 Bad Request）を生成する */
export function validationError(message: string): AppError {
  return new AppError(400, "VALIDATION_ERROR", message);
}

/** リソース未発見エラー（404 Not Found）を生成する */
export function notFoundError(message: string): AppError {
  return new AppError(404, "NOT_FOUND", message);
}

/** サーバー内部エラー（500 Internal Server Error）を生成する */
export function internalError(message: string): AppError {
  return new AppError(500, "INTERNAL_ERROR", message);
}
