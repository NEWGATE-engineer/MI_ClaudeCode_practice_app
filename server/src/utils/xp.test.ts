import { describe, it, expect } from "vitest";
import { xpRequiredForLevel, addXp } from "./xp.js";

describe("xpRequiredForLevel", () => {
  it("Lv.1 では 60 XP 必要", () => {
    expect(xpRequiredForLevel(1)).toBe(60);
  });

  it("Lv.5 では 140 XP 必要", () => {
    expect(xpRequiredForLevel(5)).toBe(140);
  });

  it("Lv.10 では 240 XP 必要", () => {
    expect(xpRequiredForLevel(10)).toBe(240);
  });

  it("レベルが上がるほど必要 XP が増える", () => {
    expect(xpRequiredForLevel(3)).toBeGreaterThan(xpRequiredForLevel(2));
    expect(xpRequiredForLevel(10)).toBeGreaterThan(xpRequiredForLevel(5));
  });
});

describe("addXp", () => {
  it("レベルアップしない場合、XP が加算されるだけ", () => {
    const result = addXp(1, 0, 0, 30);
    expect(result).toEqual({
      level: 1,
      currentXp: 30,
      totalXp: 30,
      leveledUp: false,
    });
  });

  it("XP が必要量に達すると1段階レベルアップする", () => {
    // Lv.1 の必要 XP は 60。現在 40 + 獲得 30 = 70 → 60 を超えるので Lv.2 へ
    const result = addXp(1, 40, 40, 30);
    expect(result.level).toBe(2);
    expect(result.currentXp).toBe(10); // 70 - 60 = 10（繰り越し）
    expect(result.totalXp).toBe(70);
    expect(result.leveledUp).toBe(true);
  });

  it("XP がちょうど必要量に達した場合もレベルアップする", () => {
    // Lv.1 の必要 XP は 60。現在 30 + 獲得 30 = 60 → ちょうど Lv.2 へ
    const result = addXp(1, 30, 30, 30);
    expect(result.level).toBe(2);
    expect(result.currentXp).toBe(0); // ちょうどなので繰り越しなし
    expect(result.leveledUp).toBe(true);
  });

  it("大量の XP で複数段階レベルアップする", () => {
    // Lv.1 必要 60、Lv.2 必要 80、Lv.3 必要 100 → 合計 240
    const result = addXp(1, 0, 0, 250);
    expect(result.level).toBe(4);
    expect(result.currentXp).toBe(10); // 250 - 60 - 80 - 100 = 10
    expect(result.totalXp).toBe(250);
    expect(result.leveledUp).toBe(true);
  });

  it("XP 0 を獲得した場合、何も変わらない", () => {
    const result = addXp(5, 50, 500, 0);
    expect(result).toEqual({
      level: 5,
      currentXp: 50,
      totalXp: 500,
      leveledUp: false,
    });
  });

  it("totalXp が正しく累計される", () => {
    const result = addXp(3, 20, 200, 30);
    expect(result.totalXp).toBe(230);
  });

  it("Lv.1 以外からでもレベルアップする", () => {
    // Lv.5 の必要 XP は 140。現在 130 + 獲得 30 = 160 → Lv.6 へ
    const result = addXp(5, 130, 500, 30);
    expect(result.level).toBe(6);
    expect(result.currentXp).toBe(20); // 160 - 140 = 20
    expect(result.leveledUp).toBe(true);
  });

  it("高レベルからでもレベルアップする", () => {
    // Lv.20 の必要 XP は 440。現在 430 + 獲得 30 = 460 → Lv.21 へ
    const result = addXp(20, 430, 5000, 30);
    expect(result.level).toBe(21);
    expect(result.currentXp).toBe(20); // 460 - 440 = 20
    expect(result.leveledUp).toBe(true);
  });
});
