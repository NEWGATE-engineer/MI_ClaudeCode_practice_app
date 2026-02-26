// ============================================================
// タスク1件分の表示コンポーネント
// 完了ボタン（○）、タスク名、紐づくボス名バッジ、削除ボタン（✕）を表示
// ============================================================
import type { Task } from "../../types";
import styles from "./TaskItem.module.css";

type Props = {
  task: Task;
  bossName: string | null;               // 紐づくボスの名前（なければ null）
  onComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

export function TaskItem({ task, bossName, onComplete, onDelete }: Props) {
  return (
    // 完了済みなら styles.done クラスを追加（打ち消し線などのスタイル）
    <div className={`${styles.item} ${task.isDone ? styles.done : ""}`}>
      <div className={styles.left}>
        {/* 未完了なら完了ボタンを表示 */}
        {!task.isDone && (
          <button
            className={styles.checkBtn}
            onClick={() => onComplete(task.id)}
            title="完了"
          >
            ○
          </button>
        )}
        {/* 完了済みならチェックマークを表示 */}
        {task.isDone && <span className={styles.checkDone}>✓</span>}

        <span className={styles.title}>{task.title}</span>

        {/* ボスに紐づいていれば名前をバッジ表示 */}
        {bossName && <span className={styles.badge}>{bossName}</span>}
      </div>

      {/* 削除ボタン */}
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
