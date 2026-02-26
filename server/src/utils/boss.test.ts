import { describe, it, expect } from "vitest";
import { dealDamage, isExpired } from "./boss.js";

describe("dealDamage", () => {
  it("通常ダメージで HP が減る", () => {
    const result = dealDamage(5, 1);
    expect(result).toEqual({ newHp: 4, defeated: false });
  });

  it("HP がちょうど 0 になると撃破", () => {
    const result = dealDamage(1, 1);
    expect(result).toEqual({ newHp: 0, defeated: true });
  });

  it("過剰ダメージでも HP は 0 未満にならない", () => {
    const result = dealDamage(2, 10);
    expect(result).toEqual({ newHp: 0, defeated: true });
  });

  it("ダメージ 0 では HP が変わらない", () => {
    const result = dealDamage(5, 0);
    expect(result).toEqual({ newHp: 5, defeated: false });
  });

  it("HP が既に 0 のときにダメージを受けても 0 のまま", () => {
    const result = dealDamage(0, 1);
    expect(result).toEqual({ newHp: 0, defeated: true });
  });
});

describe("isExpired", () => {
  it("期日が今日より前なら期限切れ", () => {
    expect(isExpired("2025-01-01", "2025-01-02")).toBe(true);
  });

  it("期日が今日と同じなら期限切れではない", () => {
    expect(isExpired("2025-03-15", "2025-03-15")).toBe(false);
  });

  it("期日が今日より後なら期限切れではない", () => {
    expect(isExpired("2025-12-31", "2025-06-01")).toBe(false);
  });

  it("年をまたぐ場合も正しく判定される", () => {
    expect(isExpired("2024-12-31", "2025-01-01")).toBe(true);
    expect(isExpired("2025-01-01", "2024-12-31")).toBe(false);
  });

  it("1日差の境界値を正しく判定する", () => {
    expect(isExpired("2025-02-28", "2025-03-01")).toBe(true);
    expect(isExpired("2025-03-01", "2025-02-28")).toBe(false);
  });
});
