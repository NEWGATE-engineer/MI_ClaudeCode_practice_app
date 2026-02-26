// ============================================================
// XP（経験値）計算ユーティリティ
// レベルアップに必要な XP の算出と、XP 加算処理を行う
// ============================================================

/**
 * 指定レベルで次のレベルに上がるために必要な XP を計算する
 * 例: Lv.1 → 60XP、Lv.5 → 140XP（レベルが上がるほど必要量が増える）
 */
export function xpRequiredForLevel(level: number): number {
  return 40 + level * 20;
}

/**
 * プレイヤーに XP を加算し、レベルアップ判定を行う
 *
 * @param currentLevel - 現在のレベル
 * @param currentXp    - 現在レベル内の XP
 * @param totalXp      - 累計 XP
 * @param amount       - 今回獲得する XP
 * @returns 更新後のレベル・XP・レベルアップしたかのフラグ
 *
 * while ループで「XP が必要量以上なら繰り上げ」を繰り返すことで、
 * 1回の操作で複数レベル上がるケースにも対応している
 */
export function addXp(
  currentLevel: number,
  currentXp: number,
  totalXp: number,
  amount: number
): { level: number; currentXp: number; totalXp: number; leveledUp: boolean } {
  let level = currentLevel;
  let xp = currentXp + amount;
  let leveledUp = false;

  // XP が必要量を超えている間、レベルアップを繰り返す
  while (xp >= xpRequiredForLevel(level)) {
    xp -= xpRequiredForLevel(level); // 超過分を次のレベルに持ち越す
    level++;
    leveledUp = true;
  }

  return {
    level,
    currentXp: xp,
    totalXp: totalXp + amount,
    leveledUp,
  };
}
