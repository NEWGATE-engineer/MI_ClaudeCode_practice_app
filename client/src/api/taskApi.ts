// タスク関連の API 呼び出しをまとめたモジュール
import { apiClient } from "./client";
import type { Task, CompleteTaskResponse } from "../types";

export const taskApi = {
  // タスク一覧を取得
  getAll: (): Promise<Task[]> =>
    apiClient.get<Task[]>("/tasks"),

  // 特定のボスに紐づくタスクだけを取得
  getByBoss: (bossId: string): Promise<Task[]> =>
    apiClient.get<Task[]>(`/tasks?bossId=${bossId}`),

  // 新しいタスクを作成（タイトルと、任意でボスID を指定）
  create: (title: string, bossId?: string): Promise<Task> =>
    apiClient.post<Task>("/tasks", { title, bossId }),

  // タスクを完了にする（XP獲得・ボスダメージも同時に処理される）
  // レスポンスにはレベルアップやボス撃破の情報も含まれる
  complete: (id: string): Promise<CompleteTaskResponse> =>
    apiClient.patch<CompleteTaskResponse>(`/tasks/${id}/complete`),

  // タスクを削除
  remove: (id: string): Promise<{ deleted: true }> =>
    apiClient.delete<{ deleted: true }>(`/tasks/${id}`),
};
