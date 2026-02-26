import type { Task } from "../../types";
import styles from "./TaskItem.module.css";

type Props = {
  task: Task;
  bossName: string | null;
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

export function TaskItem({ task, bossName, onComplete, onDelete }: Props) {
  return (
    <div className={`${styles.item} ${task.isDone ? styles.done : ""}`}>
      <div className={styles.left}>
        {!task.isDone && (
          <button
            className={styles.checkBtn}
            onClick={() => onComplete(task.id)}
            title="完了"
          >
            ○
          </button>
        )}
        {task.isDone && <span className={styles.checkDone}>✓</span>}
        <span className={styles.title}>{task.title}</span>
        {bossName && <span className={styles.badge}>{bossName}</span>}
      </div>
      <button
        className={styles.deleteBtn}
        onClick={() => onDelete(task.id)}
        title="削除"
      >
        ✕
      </button>
    </div>
  );
}
