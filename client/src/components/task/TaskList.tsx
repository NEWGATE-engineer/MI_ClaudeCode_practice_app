import type { Task, Boss } from "../../types";
import { TaskItem } from "./TaskItem";
import styles from "./TaskList.module.css";

type Props = {
  tasks: Task[];
  bosses: Boss[];
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

export function TaskList({ tasks, bosses, onComplete, onDelete }: Props) {
  const bossMap = new Map(bosses.map((b) => [b.id, b.name]));

  const incomplete = tasks
    .filter((t) => !t.isDone)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const completed = tasks
    .filter((t) => t.isDone)
    .sort((a, b) =>
      (b.completedAt ?? "").localeCompare(a.completedAt ?? "")
    );

  const sorted = [...incomplete, ...completed];

  if (sorted.length === 0) {
    return (
      <div className={styles.empty}>
        <p>タスクがありません</p>
        <p className={styles.emptyHint}>上のフォームからタスクを追加しよう！</p>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {sorted.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          bossName={task.bossId ? bossMap.get(task.bossId) ?? null : null}
          onComplete={onComplete}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
