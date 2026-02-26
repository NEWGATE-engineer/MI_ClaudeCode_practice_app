// ============================================================
// タスク一覧コンポーネント
// 未完了タスクを先に、完了タスクを後に表示する
// ============================================================
import type { Task, Boss } from "../../types";
import { TaskItem } from "./TaskItem";
import styles from "./TaskList.module.css";

type Props = {
  tasks: Task[];
  bosses: Boss[];
  onComplete: (taskId: string) => void;  // タスク完了ボタンが押されたとき
  onDelete: (taskId: string) => void;    // タスク削除ボタンが押されたとき
};

export function TaskList({ tasks, bosses, onComplete, onDelete }: Props) {
  // ボスIDからボス名を素早く引けるように Map を作成
  // Map は key-value のデータ構造（オブジェクトより検索が速い）
  const bossMap = new Map(bosses.map((b) => [b.id, b.name]));

  // 未完了タスク：新しい順に並べる
  const incomplete = tasks
    .filter((t) => !t.isDone)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // 完了タスク：完了日が新しい順に並べる
  const completed = tasks
    .filter((t) => t.isDone)
    .sort((a, b) =>
      (b.completedAt ?? "").localeCompare(a.completedAt ?? "")
    );

  // 未完了を先に、完了を後に結合
  const sorted = [...incomplete, ...completed];

  // タスクが1件もなければ空メッセージを表示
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
      {/* map で配列の各要素を TaskItem コンポーネントに変換して描画 */}
      {sorted.map((task) => (
        <TaskItem
          key={task.id}  // React が要素を効率的に更新するための一意キー
          task={task}
          bossName={task.bossId ? bossMap.get(task.bossId) ?? null : null}
          onComplete={onComplete}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
