import { apiClient } from "./client";
import type { Player } from "../types";

export const playerApi = {
  getPlayer: (): Promise<Player | null> =>
    apiClient.get<Player | null>("/player"),

  initializePlayer: (name: string): Promise<Player> =>
    apiClient.post<Player>("/player", { name }),
};
