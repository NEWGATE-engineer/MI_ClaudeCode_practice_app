// ボス関連の API 呼び出しをまとめたモジュール
import { apiClient } from "./client";
import type { Boss } from "../types";

export const bossApi = {
  // ボス一覧を取得
  getAll: (): Promise<Boss[]> =>
    apiClient.get<Boss[]>("/bosses"),

  // 新しいボスを登録（名前と期日を指定）
  create: (name: string, dueDate: string): Promise<Boss> =>
    apiClient.post<Boss>("/bosses", { name, dueDate }),

  // ボスを削除
  remove: (id: string): Promise<{ deleted: true }> =>
    apiClient.delete<{ deleted: true }>(`/bosses/${id}`),

  // 期限切れのボスをチェックし、status を "failed" に更新する
  // アプリ起動時に呼ばれる
  checkExpired: (): Promise<Boss[]> =>
    apiClient.post<Boss[]>("/bosses/check-expired", {}),
};
