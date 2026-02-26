// ============================================================
// ボス関連のユーティリティ関数
// ダメージ計算と期限切れ判定を行う
// ============================================================

/**
 * ボスにダメージを与え、撃破判定を行う
 *
 * @param currentHp - ボスの現在 HP
 * @param damage    - 与えるダメージ量
 * @returns newHp: ダメージ後の HP（0未満にはならない）、defeated: HP が 0 になったか
 */
export function dealDamage(
  currentHp: number,
  damage: number
): { newHp: number; defeated: boolean } {
  const newHp = Math.max(0, currentHp - damage); // HP が 0 を下回らないように制限
  return { newHp, defeated: newHp === 0 };
}

/**
 * ボスの期日が過ぎているかを判定する
 * 日付文字列（"YYYY-MM-DD"）の辞書順比較で判定できる
 *
 * @param dueDate - ボスの期日
 * @param today   - 今日の日付
 * @returns true なら期限切れ
 */
export function isExpired(dueDate: string, today: string): boolean {
  return dueDate < today;
}
