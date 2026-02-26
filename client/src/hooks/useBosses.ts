import { useState, useCallback } from "react";
import type { Boss } from "../types";
import { bossApi } from "../api/bossApi";

export function useBosses() {
  const [bosses, setBosses] = useState<Boss[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBosses = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await bossApi.getAll();
      setBosses(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "ボスの取得に失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const addBoss = useCallback(
    async (name: string, dueDate: string): Promise<Boss> => {
      setError(null);
      try {
        const newBoss = await bossApi.create(name, dueDate);
        setBosses((prev) => [newBoss, ...prev]);
        return newBoss;
      } catch (err) {
        const message = err instanceof Error ? err.message : "ボスの登録に失敗しました";
        setError(message);
        throw err;
      }
    },
    []
  );

  const deleteBoss = useCallback(
    async (bossId: string): Promise<void> => {
      setError(null);
      try {
        await bossApi.remove(bossId);
        setBosses((prev) => prev.filter((b) => b.id !== bossId));
      } catch (err) {
        const message = err instanceof Error ? err.message : "ボスの削除に失敗しました";
        setError(message);
        throw err;
      }
    },
    []
  );

  const checkExpired = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      const expired = await bossApi.checkExpired();
      if (expired.length > 0) {
        setBosses((prev) =>
          prev.map((b) => {
            const found = expired.find((e) => e.id === b.id);
            return found ? found : b;
          })
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "期限切れチェックに失敗しました");
    }
  }, []);

  return {
    bosses,
    isLoading,
    error,
    fetchBosses,
    addBoss,
    deleteBoss,
    checkExpired,
    setBosses,
  };
}
