// ============================================================
// プレイヤーステータス表示コンポーネント
// ドット絵キャラクター + プレイヤー名・レベル・XPバーを横並びで表示
// レベルアップ時にはフラッシュ演出がかかる
// ============================================================
import type { Player } from "../../types";
import { CharacterSprite } from "./CharacterSprite";
import styles from "./PlayerStatus.module.css";

type Props = {
  player: Player;
  levelUpFlash: boolean; // true のとき金色フラッシュアニメーションが再生される
};

// 次のレベルに必要な XP を計算する関数
// 例: Lv.1 → 60XP、Lv.5 → 140XP（レベルが上がるほど必要量が増える）
function xpRequiredForLevel(level: number): number {
  return 40 + level * 20;
}

export function PlayerStatus({ player, levelUpFlash }: Props) {
  const required = xpRequiredForLevel(player.level);
  // XPバーの進捗率をパーセントで計算（最大100%に制限）
  const percent = Math.min(100, (player.currentXp / required) * 100);

  return (
    // levelUpFlash が true なら "level-up" クラスを追加（index.css のアニメーション）
    <div className={`${styles.container} ${levelUpFlash ? "level-up" : ""}`}>
      <div className={styles.layout}>
        {/* ドット絵キャラクター（レベルに応じて見た目が変わる） */}
        <CharacterSprite level={player.level} />

        {/* ステータス情報 */}
        <div className={styles.stats}>
          <div className={styles.info}>
            <span className={styles.name}>{player.name}</span>
            <span className={styles.level}>Lv.{player.level}</span>
          </div>

          {/* XP プログレスバー */}
          <div className={styles.xpRow}>
            <span className={styles.xpLabel}>XP</span>
            {/* bar-container / bar-fill は index.css で定義されたグローバルクラス */}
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
      </div>
    </div>
  );
}
