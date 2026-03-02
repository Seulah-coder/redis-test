import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("Sorted Set 자료구조", () => {
  it("ZADD로 score와 함께 요소를 추가한다", async () => {
    await redis.zadd("zs", 10, "a", 20, "b", 15, "c");
    expect(await redis.zcard("zs")).toBe(3);
  });

  it("ZRANGE로 score 오름차순 정렬된 결과를 조회한다", async () => {
    await redis.zadd("zs", 30, "a", 10, "b", 20, "c");
    expect(await redis.zrange("zs", 0, -1)).toEqual(["b", "c", "a"]);
  });

  it("ZREVRANGE로 score 내림차순 결과를 조회한다", async () => {
    await redis.zadd("zs", 30, "a", 10, "b", 20, "c");
    expect(await redis.zrevrange("zs", 0, -1)).toEqual(["a", "c", "b"]);
  });

  it("ZSCORE로 특정 요소의 점수를 조회한다", async () => {
    await redis.zadd("zs", 99.5, "player1");
    expect(await redis.zscore("zs", "player1")).toBe("99.5");
  });

  it("ZRANK/ZREVRANK로 순위를 조회한다", async () => {
    await redis.zadd("zs", 100, "a", 200, "b", 300, "c");
    expect(await redis.zrank("zs", "a")).toBe(0);   // 오름차순 0위
    expect(await redis.zrevrank("zs", "a")).toBe(2); // 내림차순 2위
  });

  it("ZINCRBY로 점수를 증가시킨다", async () => {
    await redis.zadd("zs", 100, "player");
    await redis.zincrby("zs", 50, "player");
    expect(await redis.zscore("zs", "player")).toBe("150");
  });

  it("ZRANGEBYSCORE로 점수 범위 필터링한다", async () => {
    await redis.zadd("zs", 10, "a", 20, "b", 30, "c", 40, "d");
    const result = await redis.zrangebyscore("zs", 15, 35);
    expect(result).toEqual(["b", "c"]);
  });

  it("ZREM으로 요소를 제거한다", async () => {
    await redis.zadd("zs", 10, "a", 20, "b");
    await redis.zrem("zs", "a");
    expect(await redis.zcard("zs")).toBe(1);
    expect(await redis.zscore("zs", "a")).toBeNull();
  });
});
