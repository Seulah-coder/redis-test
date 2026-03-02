import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("Bitfield 자료구조", () => {
  it("SET/GET으로 다양한 크기의 정수를 저장/조회한다", async () => {
    await redis.bitfield("bf", "SET", "u8", "0", "42", "SET", "u16", "8", "1000");
    const [v1, v2] = await redis.bitfield("bf", "GET", "u8", "0", "GET", "u16", "8");
    expect(v1).toBe(42);
    expect(v2).toBe(1000);
  });

  it("INCRBY로 비트필드 값을 증가시킨다", async () => {
    await redis.bitfield("bf", "SET", "u8", "0", "100");
    const [result] = await redis.bitfield("bf", "INCRBY", "u8", "0", "50");
    expect(result).toBe(150);
  });

  it("OVERFLOW WRAP은 순환한다 (u8: 255 + 1 = 0)", async () => {
    await redis.bitfield("bf", "SET", "u8", "0", "255");
    const [result] = await redis.bitfield("bf", "OVERFLOW", "WRAP", "INCRBY", "u8", "0", "1");
    expect(result).toBe(0);
  });

  it("OVERFLOW SAT은 최대값에서 멈춘다", async () => {
    await redis.bitfield("bf", "SET", "u8", "0", "250");
    const [result] = await redis.bitfield("bf", "OVERFLOW", "SAT", "INCRBY", "u8", "0", "100");
    expect(result).toBe(255);
  });

  it("OVERFLOW FAIL은 오버플로우 시 null을 반환한다", async () => {
    await redis.bitfield("bf", "SET", "u8", "0", "250");
    const [result] = await redis.bitfield("bf", "OVERFLOW", "FAIL", "INCRBY", "u8", "0", "100");
    expect(result).toBeNull();
  });

  it("signed 타입(i8)은 음수를 지원한다", async () => {
    await redis.bitfield("bf", "SET", "i8", "0", "-50");
    const [result] = await redis.bitfield("bf", "GET", "i8", "0");
    expect(result).toBe(-50);
  });

  it("여러 오프셋에 독립적으로 저장할 수 있다", async () => {
    // 4bit 카운터 4개
    await redis.bitfield("bf",
      "SET", "u4", "0", "15",
      "SET", "u4", "4", "7",
      "SET", "u4", "8", "3",
      "SET", "u4", "12", "0",
    );
    const vals = await redis.bitfield("bf",
      "GET", "u4", "0",
      "GET", "u4", "4",
      "GET", "u4", "8",
      "GET", "u4", "12",
    );
    expect(vals).toEqual([15, 7, 3, 0]);
  });
});
