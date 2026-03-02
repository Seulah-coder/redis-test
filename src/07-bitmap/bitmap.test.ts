import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("Bitmap 자료구조", () => {
  it("SETBIT/GETBIT으로 개별 비트를 설정/조회한다", async () => {
    await redis.setbit("bm", 7, 1);
    expect(await redis.getbit("bm", 7)).toBe(1);
    expect(await redis.getbit("bm", 6)).toBe(0);
  });

  it("BITCOUNT로 1인 비트 수를 센다", async () => {
    await redis.setbit("bm", 0, 1);
    await redis.setbit("bm", 5, 1);
    await redis.setbit("bm", 10, 1);
    expect(await redis.bitcount("bm")).toBe(3);
  });

  it("BITOP AND로 교집합을 구한다", async () => {
    await redis.setbit("a", 1, 1);
    await redis.setbit("a", 2, 1);
    await redis.setbit("b", 2, 1);
    await redis.setbit("b", 3, 1);

    await redis.bitop("AND", "result", "a", "b");
    expect(await redis.getbit("result", 1)).toBe(0);
    expect(await redis.getbit("result", 2)).toBe(1);
    expect(await redis.getbit("result", 3)).toBe(0);
  });

  it("BITOP OR로 합집합을 구한다", async () => {
    await redis.setbit("a", 1, 1);
    await redis.setbit("b", 2, 1);

    await redis.bitop("OR", "result", "a", "b");
    expect(await redis.getbit("result", 1)).toBe(1);
    expect(await redis.getbit("result", 2)).toBe(1);
  });

  it("BITPOS로 첫 번째 1/0 비트 위치를 찾는다", async () => {
    await redis.setbit("bm", 10, 1);
    expect(await redis.bitpos("bm", 1)).toBe(10);
    expect(await redis.bitpos("bm", 0)).toBe(0);
  });

  it("SETBIT은 이전 비트 값을 반환한다", async () => {
    const prev1 = await redis.setbit("bm", 5, 1);
    const prev2 = await redis.setbit("bm", 5, 0);
    expect(prev1).toBe(0); // 이전에 0이었음
    expect(prev2).toBe(1); // 이전에 1이었음
  });
});
