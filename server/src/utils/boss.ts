export function dealDamage(
  currentHp: number,
  damage: number
): { newHp: number; defeated: boolean } {
  const newHp = Math.max(0, currentHp - damage);
  return { newHp, defeated: newHp === 0 };
}

export function isExpired(dueDate: string, today: string): boolean {
  return dueDate < today;
}
