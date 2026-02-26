// プレイヤー関連の API 呼び出しをまとめたモジュール
import { apiClient } from "./client";
import type { Player } from "../types";

export const playerApi = {
  // プレイヤー情報を取得（未作成なら null が返る）
  getPlayer: (): Promise<Player | null> =>
    apiClient.get<Player | null>("/player"),

  // 新規プレイヤーを作成（名前を送信）
  initializePlayer: (name: string): Promise<Player> =>
    apiClient.post<Player>("/player", { name }),
};
