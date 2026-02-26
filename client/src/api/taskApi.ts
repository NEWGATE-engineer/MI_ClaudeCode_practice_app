import { apiClient } from "./client";
import type { Task, CompleteTaskResponse } from "../types";

export const taskApi = {
  getAll: (): Promise<Task[]> =>
    apiClient.get<Task[]>("/tasks"),

  getByBoss: (bossId: string): Promise<Task[]> =>
    apiClient.get<Task[]>(`/tasks?bossId=${bossId}`),

  create: (title: string, bossId?: string): Promise<Task> =>
    apiClient.post<Task>("/tasks", { title, bossId }),

  complete: (id: string): Promise<CompleteTaskResponse> =>
    apiClient.patch<CompleteTaskResponse>(`/tasks/${id}/complete`),

  remove: (id: string): Promise<{ deleted: true }> =>
    apiClient.delete<{ deleted: true }>(`/tasks/${id}`),
};
