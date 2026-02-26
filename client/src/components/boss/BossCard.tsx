import type { Boss } from "../../types";
import styles from "./BossCard.module.css";

type Props = {
  boss: Boss;
  onDelete: (bossId: string) => void;
};

function getHpColor(current: number, max: number): string {
  if (max === 0) return "var(--color-hp-green)";
  const ratio = current / max;
  if (ratio >= 0.5) return "var(--color-hp-green)";
  if (ratio >= 0.2) return "var(--color-hp-yellow)";
  return "var(--color-hp-red)";
}

function getDaysRemaining(dueDate: string): number {
  const due = new Date(dueDate + "T00:00:00");
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

function getStatusBadge(status: Boss["status"]): { text: string; className: string } {
  switch (status) {
    case "active":
      return { text: "挑戦中", className: styles.badgeActive };
    case "defeated":
      return { text: "撃破！", className: styles.badgeDefeated };
    case "failed":
      return { text: "敗北…", className: styles.badgeFailed };
  }
}

export function BossCard({ boss, onDelete }: Props) {
  const hpPercent = boss.maxHp > 0
    ? Math.min(100, (boss.currentHp / boss.maxHp) * 100)
    : 0;
  const hpColor = getHpColor(boss.currentHp, boss.maxHp);
  const daysLeft = getDaysRemaining(boss.dueDate);
  const badge = getStatusBadge(boss.status);

  const handleDelete = (): void => {
    if (window.confirm(`「${boss.name}」を削除しますか？`)) {
      onDelete(boss.id);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <div className={styles.nameRow}>
          <span className={styles.name}>{boss.name}</span>
          <span className={`${styles.badge} ${badge.className}`}>
            {badge.text}
          </span>
        </div>
        <button
          className={styles.deleteBtn}
          onClick={handleDelete}
          title="削除"
        >
          ✕
        </button>
      </div>

      <div className={styles.hpSection}>
        <span className={styles.hpLabel}>HP</span>
        <div className="bar-container">
          <div
            className="bar-fill"
            style={{ width: `${hpPercent}%`, backgroundColor: hpColor }}
          />
          <span className="bar-label">
            {boss.currentHp} / {boss.maxHp}
          </span>
        </div>
      </div>

      {boss.status === "active" && (
        <div className={styles.countdown}>
          {daysLeft === 0
            ? "今日が本番！"
            : daysLeft > 0
              ? `あと${daysLeft}日`
              : `${Math.abs(daysLeft)}日超過`}
        </div>
      )}
    </div>
  );
}
