export function xpRequiredForLevel(level: number): number {
  return 40 + level * 20;
}

export function addXp(
  currentLevel: number,
  currentXp: number,
  totalXp: number,
  amount: number
): { level: number; currentXp: number; totalXp: number; leveledUp: boolean } {
  let level = currentLevel;
  let xp = currentXp + amount;
  let leveledUp = false;

  while (xp >= xpRequiredForLevel(level)) {
    xp -= xpRequiredForLevel(level);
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
