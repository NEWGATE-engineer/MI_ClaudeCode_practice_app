import { useState, useCallback } from "react";
import type { Task, CompleteTaskResponse } from "../types";
import { taskApi } from "../api/taskApi";

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  const addTask = useCallback(
    async (title: string, bossId?: string): Promise<Task> => {
      setError(null);
      try {
        const newTask = await taskApi.create(title, bossId);
        setTasks((prev) => [newTask, ...prev]);
        return newTask;
      } catch (err) {
        const message = err instanceof Error ? err.message : "タスクの追加に失敗しました";
        setError(message);
        throw err;
      }
    },
    []
  );

  const completeTask = useCallback(
    async (taskId: string): Promise<CompleteTaskResponse> => {
      setError(null);
      try {
        const result = await taskApi.complete(taskId);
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

  const deleteTask = useCallback(
    async (taskId: string): Promise<void> => {
      setError(null);
      try {
        await taskApi.remove(taskId);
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
