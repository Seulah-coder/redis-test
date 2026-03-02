import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("Set 자료구조", () => {
  it("SADD는 중복을 무시하고 고유 요소만 저장한다", async () => {
    await redis.sadd("s", "a", "b", "a", "c", "b");
    expect(await redis.scard("s")).toBe(3);
  });

  it("SISMEMBER로 멤버십을 O(1)에 확인한다", async () => {
    await redis.sadd("s", "x", "y");
    expect(await redis.sismember("s", "x")).toBe(1);
    expect(await redis.sismember("s", "z")).toBe(0);
  });

  it("SREM으로 요소를 제거한다", async () => {
    await redis.sadd("s", "a", "b", "c");
    await redis.srem("s", "b");
    const members = await redis.smembers("s");
    expect(members).toHaveLength(2);
    expect(members).not.toContain("b");
  });

  it("SINTER로 교집합을 구한다", async () => {
    await redis.sadd("s1", "a", "b", "c");
    await redis.sadd("s2", "b", "c", "d");
    const inter = await redis.sinter("s1", "s2");
    expect(inter.sort()).toEqual(["b", "c"]);
  });

  it("SUNION으로 합집합을 구한다", async () => {
    await redis.sadd("s1", "a", "b");
    await redis.sadd("s2", "b", "c");
    const union = await redis.sunion("s1", "s2");
    expect(union.sort()).toEqual(["a", "b", "c"]);
  });

  it("SDIFF로 차집합을 구한다", async () => {
    await redis.sadd("s1", "a", "b", "c");
    await redis.sadd("s2", "b", "d");
    const diff = await redis.sdiff("s1", "s2");
    expect(diff.sort()).toEqual(["a", "c"]);
  });

  it("SRANDMEMBER는 요소를 제거하지 않고 반환한다", async () => {
    await redis.sadd("s", "a", "b", "c");
    const random = await redis.srandmember("s");
    expect(["a", "b", "c"]).toContain(random);
    expect(await redis.scard("s")).toBe(3); // 제거되지 않음
  });

  it("SPOP은 요소를 제거 후 반환한다", async () => {
    await redis.sadd("s", "a", "b", "c");
    const popped = await redis.spop("s");
    expect(["a", "b", "c"]).toContain(popped);
    expect(await redis.scard("s")).toBe(2); // 하나 제거됨
  });
});
