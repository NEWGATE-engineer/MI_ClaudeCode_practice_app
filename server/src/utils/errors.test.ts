import { describe, it, expect } from "vitest";
import { AppError, validationError, notFoundError, internalError } from "./errors.js";

describe("AppError", () => {
  it("statusCode, code, message が正しく設定される", () => {
    const err = new AppError(400, "TEST_ERROR", "テストエラー");
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe("TEST_ERROR");
    expect(err.message).toBe("テストエラー");
  });

  it("Error を継承している", () => {
    const err = new AppError(500, "ERR", "msg");
    expect(err).toBeInstanceOf(Error);
    expect(err).toBeInstanceOf(AppError);
  });

  it("name が AppError に設定される", () => {
    const err = new AppError(400, "ERR", "msg");
    expect(err.name).toBe("AppError");
  });
});

describe("validationError", () => {
  it("400 ステータスの AppError を返す", () => {
    const err = validationError("入力が不正です");
    expect(err.statusCode).toBe(400);
    expect(err.code).toBe("VALIDATION_ERROR");
    expect(err.message).toBe("入力が不正です");
    expect(err).toBeInstanceOf(AppError);
  });
});

describe("notFoundError", () => {
  it("404 ステータスの AppError を返す", () => {
    const err = notFoundError("見つかりません");
    expect(err.statusCode).toBe(404);
    expect(err.code).toBe("NOT_FOUND");
    expect(err.message).toBe("見つかりません");
    expect(err).toBeInstanceOf(AppError);
  });
});

describe("internalError", () => {
  it("500 ステータスの AppError を返す", () => {
    const err = internalError("内部エラー");
    expect(err.statusCode).toBe(500);
    expect(err.code).toBe("INTERNAL_ERROR");
    expect(err.message).toBe("内部エラー");
    expect(err).toBeInstanceOf(AppError);
  });
});
