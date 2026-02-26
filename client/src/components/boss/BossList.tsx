import type { Boss } from "../../types";
import { BossCard } from "./BossCard";
import styles from "./BossList.module.css";

type Props = {
  bosses: Boss[];
  onDelete: (bossId: string) => void;
};

export function BossList({ bosses, onDelete }: Props) {
  const active = bosses
    .filter((b) => b.status === "active")
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const defeated = bosses
    .filter((b) => b.status === "defeated")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const failed = bosses
    .filter((b) => b.status === "failed")
    .sort((a, b) => b.dueDate.localeCompare(a.dueDate));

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
