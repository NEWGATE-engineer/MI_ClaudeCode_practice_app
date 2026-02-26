// ============================================================
// API クライアント（サーバーとの通信を担当する共通モジュール）
// fetch API をラップして、エラー処理やヘッダー設定を共通化している
// ============================================================

// API のベース URL。Vite のプロキシ設定で /api → localhost:3456 に転送される
const BASE_URL = "/api";

/**
 * 汎用リクエスト関数
 * @param path - API のパス（例: "/player", "/tasks"）
 * @param options - fetch の追加オプション（メソッド、ボディなど）
 * @returns サーバーからの JSON レスポンスを型 T として返す
 *
 * ジェネリクス <T> を使うことで、呼び出し側で戻り値の型を指定できる
 * 例: request<Player>("/player") → Promise<Player>
 */
async function request<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  // fetch でサーバーにリクエストを送信
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "Content-Type": "application/json" }, // JSON で送受信
    ...options, // メソッドやボディなどを上書き
  });

  // レスポンスが OK（200番台）でなければエラーを投げる
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message ?? "Unknown error");
  }

  // レスポンスの JSON を型 T として返す
  return res.json();
}

// HTTP メソッドごとのショートカットをエクスポート
// 使用例: apiClient.get<Player>("/player")
export const apiClient = {
  get: <T>(path: string): Promise<T> => request<T>(path),

  post: <T>(path: string, body: unknown): Promise<T> =>
    request<T>(path, { method: "POST", body: JSON.stringify(body) }),

  patch: <T>(path: string, body?: unknown): Promise<T> =>
    request<T>(path, {
      method: "PATCH",
      body: body ? JSON.stringify(body) : undefined,
    }),

  delete: <T>(path: string): Promise<T> =>
    request<T>(path, { method: "DELETE" }),
};
