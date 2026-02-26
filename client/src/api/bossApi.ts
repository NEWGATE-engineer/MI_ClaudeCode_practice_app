import { apiClient } from "./client";
import type { Boss } from "../types";

export const bossApi = {
  getAll: (): Promise<Boss[]> =>
    apiClient.get<Boss[]>("/bosses"),

  create: (name: string, dueDate: string): Promise<Boss> =>
    apiClient.post<Boss>("/bosses", { name, dueDate }),

  remove: (id: string): Promise<{ deleted: true }> =>
    apiClient.delete<{ deleted: true }>(`/bosses/${id}`),

  checkExpired: (): Promise<Boss[]> =>
    apiClient.post<Boss[]>("/bosses/check-expired", {}),
};
