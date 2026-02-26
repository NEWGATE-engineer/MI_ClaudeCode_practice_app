import { describe, it, expect } from "vitest";
import { getSpriteStage, getSpriteData, SPRITE_SIZE } from "./playerSprites";

describe("SPRITE_SIZE", () => {
  it("16 である", () => {
    expect(SPRITE_SIZE).toBe(16);
  });
});

describe("getSpriteStage", () => {
  it("Lv.1 は apprentice", () => {
    expect(getSpriteStage(1)).toBe("apprentice");
  });

  it("Lv.4 は apprentice（境界値: seeker の手前）", () => {
    expect(getSpriteStage(4)).toBe("apprentice");
  });

  it("Lv.5 は seeker（境界値: seeker の開始）", () => {
    expect(getSpriteStage(5)).toBe("seeker");
  });

  it("Lv.9 は seeker（境界値: warrior の手前）", () => {
    expect(getSpriteStage(9)).toBe("seeker");
  });

  it("Lv.10 は warrior（境界値: warrior の開始）", () => {
    expect(getSpriteStage(10)).toBe("warrior");
  });

  it("Lv.30 は warrior（高レベル）", () => {
    expect(getSpriteStage(30)).toBe("warrior");
  });
});

describe("getSpriteData", () => {
  it("各段階で2フレームのアニメーションデータを持つ", () => {
    expect(getSpriteData(1).frames).toHaveLength(2);
    expect(getSpriteData(5).frames).toHaveLength(2);
    expect(getSpriteData(10).frames).toHaveLength(2);
  });

  it("パレットの先頭は transparent", () => {
    expect(getSpriteData(1).palette[0]).toBe("transparent");
    expect(getSpriteData(5).palette[0]).toBe("transparent");
    expect(getSpriteData(10).palette[0]).toBe("transparent");
  });

  it("全フレームが SPRITE_SIZE × SPRITE_SIZE のサイズ", () => {
    for (const level of [1, 5, 10]) {
      const data = getSpriteData(level);
      for (const frame of data.frames) {
        expect(frame).toHaveLength(SPRITE_SIZE);
        for (const row of frame) {
          expect(row).toHaveLength(SPRITE_SIZE);
        }
      }
    }
  });

  it("フレーム内のインデックスがパレット範囲内に収まっている", () => {
    for (const level of [1, 5, 10]) {
      const data = getSpriteData(level);
      const maxIndex = data.palette.length - 1;
      for (const frame of data.frames) {
        for (const row of frame) {
          for (const pixel of row) {
            expect(pixel).toBeGreaterThanOrEqual(0);
            expect(pixel).toBeLessThanOrEqual(maxIndex);
          }
        }
      }
    }
  });

  it("同じ段階のレベルは同じデータを返す", () => {
    expect(getSpriteData(1)).toBe(getSpriteData(4));
    expect(getSpriteData(5)).toBe(getSpriteData(9));
    expect(getSpriteData(10)).toBe(getSpriteData(30));
  });

  it("異なる段階のデータは異なる", () => {
    const apprentice = getSpriteData(1);
    const seeker = getSpriteData(5);
    const warrior = getSpriteData(10);
    expect(apprentice).not.toBe(seeker);
    expect(seeker).not.toBe(warrior);
    expect(apprentice).not.toBe(warrior);
  });
});
