import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("Transaction (MULTI/EXEC)", () => {
  it("MULTI/EXEC로 여러 커맨드를 원자적으로 실행한다", async () => {
    const results = await redis.multi()
      .set("x", "10")
      .set("y", "20")
      .incrby("x", 5)
      .exec();

    expect(results).not.toBeNull();
    expect(results).toHaveLength(3);
    expect(await redis.get("x")).toBe("15");
    expect(await redis.get("y")).toBe("20");
  });

  it("DISCARD로 트랜잭션을 취소한다", async () => {
    await redis.set("key", "before");
    const tx = redis.multi();
    tx.set("key", "after");
    await tx.discard();
    expect(await redis.get("key")).toBe("before");
  });

  it("WATCH로 감시 중인 키가 변경되지 않으면 EXEC가 성공한다", async () => {
    await redis.set("watched", "original");
    await redis.watch("watched");

    const tx = redis.multi();
    tx.set("watched", "modified");
    const result = await tx.exec();

    // WATCH 후 변경이 없으면 성공
    expect(result).not.toBeNull();
    expect(await redis.get("watched")).toBe("modified");
  });
});

describe("Lua Script (EVAL)", () => {
  it("기본 Lua 스크립트를 실행한다", async () => {
    const result = await redis.eval("return 42", 0);
    expect(result).toBe(42);
  });

  it("KEYS와 ARGV를 전달받아 처리한다", async () => {
    await redis.set("mykey", "10");
    const script = `
      local val = tonumber(redis.call('GET', KEYS[1]))
      return val + tonumber(ARGV[1])
    `;
    const result = await redis.eval(script, 1, "mykey", "5");
    expect(result).toBe(15);
  });

  it("조건부 재고 차감 스크립트가 정상 동작한다", async () => {
    await redis.set("stock", "5");

    const script = `
      local stock = tonumber(redis.call('GET', KEYS[1]))
      local amount = tonumber(ARGV[1])
      if stock >= amount then
        redis.call('DECRBY', KEYS[1], amount)
        return stock - amount
      else
        return -1
      end
    `;

    // 성공 케이스
    const r1 = await redis.eval(script, 1, "stock", "3");
    expect(r1).toBe(2);

    // 실패 케이스 (재고 부족)
    const r2 = await redis.eval(script, 1, "stock", "10");
    expect(r2).toBe(-1);

    // 재고 변화 없음 확인
    expect(await redis.get("stock")).toBe("2");
  });

  it("Lua 스크립트에서 테이블을 반환한다", async () => {
    const script = `return {1, 2, 3, "hello"}`;
    const result = await redis.eval(script, 0);
    expect(result).toEqual([1, 2, 3, "hello"]);
  });

  it("Rate Limiter 스크립트가 제한을 넘으면 차단한다", async () => {
    const script = `
      local key = KEYS[1]
      local limit = tonumber(ARGV[1])
      local current = tonumber(redis.call('GET', key) or "0")
      if current < limit then
        redis.call('INCR', key)
        return 1
      else
        return 0
      end
    `;

    // 제한: 3회
    expect(await redis.eval(script, 1, "rl", "3")).toBe(1); // 1회
    expect(await redis.eval(script, 1, "rl", "3")).toBe(1); // 2회
    expect(await redis.eval(script, 1, "rl", "3")).toBe(1); // 3회
    expect(await redis.eval(script, 1, "rl", "3")).toBe(0); // 차단
    expect(await redis.eval(script, 1, "rl", "3")).toBe(0); // 차단
  });
});
