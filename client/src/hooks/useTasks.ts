// ============================================================
// タスク一覧を管理するカスタムフック
// CRUD（作成・取得・完了・削除）の操作を提供する
// ============================================================
import { useState, useCallback } from "react";
import type { Task, CompleteTaskResponse } from "../types";
import { taskApi } from "../api/taskApi";

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);            // タスク一覧
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // タスク一覧をサーバーから取得
  const fetchTasks = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await taskApi.getAll();
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "タスクの取得に失敗しました");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 新しいタスクを追加
  const addTask = useCallback(
    async (title: string, bossId?: string): Promise<Task> => {
      setError(null);
      try {
        const newTask = await taskApi.create(title, bossId);
        // 既存の一覧の先頭に追加（サーバーを再取得せずに即座に反映）
        setTasks((prev) => [newTask, ...prev]);
        return newTask;
      } catch (err) {
        const message = err instanceof Error ? err.message : "タスクの追加に失敗しました";
        setError(message);
        throw err; // 呼び出し側でもエラー処理できるように再スロー
      }
    },
    []
  );

  // タスクを完了にする
  // 戻り値にはプレイヤー情報やボスの更新結果も含まれる
  const completeTask = useCallback(
    async (taskId: string): Promise<CompleteTaskResponse> => {
      setError(null);
      try {
        const result = await taskApi.complete(taskId);
        // 完了したタスクだけを差し替え（map で該当IDのタスクを更新）
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? result.task : t))
        );
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : "タスクの完了に失敗しました";
        setError(message);
        throw err;
      }
    },
    []
  );

  // タスクを削除
  const deleteTask = useCallback(
    async (taskId: string): Promise<void> => {
      setError(null);
      try {
        await taskApi.remove(taskId);
        // 削除したタスクを一覧から除外（filter で該当IDを除く）
        setTasks((prev) => prev.filter((t) => t.id !== taskId));
      } catch (err) {
        const message = err instanceof Error ? err.message : "タスクの削除に失敗しました";
        setError(message);
        throw err;
      }
    },
    []
  );

  return {
    tasks,
    isLoading,
    error,
    fetchTasks,
    addTask,
    completeTask,
    deleteTask,
  };
}
