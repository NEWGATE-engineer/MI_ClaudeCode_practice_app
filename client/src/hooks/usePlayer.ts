import { useState, useCallback } from "react";
import type { Player } from "../types";
import { playerApi } from "../api/playerApi";

export function usePlayer() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPlayer = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await playerApi.getPlayer();
      setPlayer(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "プレイヤーの取得に失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const initializePlayer = useCallback(async (name: string): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await playerApi.initializePlayer(name);
      setPlayer(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "プレイヤーの作成に失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    player,
    isLoading,
    error,
    fetchPlayer,
    initializePlayer,
    setPlayer,
  };
}
