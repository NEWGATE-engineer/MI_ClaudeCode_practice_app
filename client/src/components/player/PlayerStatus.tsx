import type { Player } from "../../types";
import styles from "./PlayerStatus.module.css";

type Props = {
  player: Player;
  levelUpFlash: boolean;
};

function xpRequiredForLevel(level: number): number {
  return 40 + level * 20;
}

export function PlayerStatus({ player, levelUpFlash }: Props) {
  const required = xpRequiredForLevel(player.level);
  const percent = Math.min(100, (player.currentXp / required) * 100);

  return (
    <div className={`${styles.container} ${levelUpFlash ? "level-up" : ""}`}>
      <div className={styles.info}>
        <span className={styles.name}>{player.name}</span>
        <span className={styles.level}>Lv.{player.level}</span>
      </div>
      <div className={styles.xpRow}>
        <span className={styles.xpLabel}>XP</span>
        <div className="bar-container">
          <div
            className="bar-fill"
            style={{
              width: `${percent}%`,
              backgroundColor: "var(--color-xp-blue)",
            }}
          />
          <span className="bar-label">
            {player.currentXp} / {required}
          </span>
        </div>
      </div>
    </div>
  );
}
