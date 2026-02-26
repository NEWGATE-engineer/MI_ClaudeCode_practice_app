// ============================================================
// ボス一覧コンポーネント
// ステータス順に並べて表示：挑戦中 → 撃破済み → 敗北
// ============================================================
import type { Boss } from "../../types";
import { BossCard } from "./BossCard";
import styles from "./BossList.module.css";

type Props = {
  bosses: Boss[];
  onDelete: (bossId: string) => void;
};

export function BossList({ bosses, onDelete }: Props) {
  // ステータスごとに分類してソート
  // active: 期日が近い順（早いものが上）
  const active = bosses
    .filter((b) => b.status === "active")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  // defeated: 新しく作成された順
  const defeated = bosses
    .filter((b) => b.status === "defeated")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  // failed: 期日が新しい順
  const failed = bosses
    .filter((b) => b.status === "failed")
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));

  // 挑戦中 → 撃破 → 敗北 の順に結合
  const sorted = [...active, ...defeated, ...failed];

  if (sorted.length === 0) {
    return (
      <div className={styles.empty}>
        <p>ボスがいません</p>
        <p className={styles.emptyHint}>テストや試験をボスとして登録しよう！</p>
      </div>
    );
  }

  return (
    <div>
      {sorted.map((boss) => (
        <BossCard key={boss.id} boss={boss} onDelete={onDelete} />
      ))}
    </div>
  );
}
