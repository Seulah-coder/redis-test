import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("String 자료구조", () => {
  it("SET/GET으로 값을 저장하고 조회한다", async () => {
    await redis.set("key1", "value1");
    expect(await redis.get("key1")).toBe("value1");
  });

  it("존재하지 않는 키는 null을 반환한다", async () => {
    expect(await redis.get("nonexistent")).toBeNull();
  });

  it("SETEX로 TTL이 설정된다", async () => {
    await redis.setex("temp", 60, "data");
    const ttl = await redis.ttl("temp");
    expect(ttl).toBeGreaterThan(0);
    expect(ttl).toBeLessThanOrEqual(60);
  });

  it("SETNX는 키가 없을 때만 저장한다", async () => {
    const first = await redis.setnx("lock", "holder-1");
    const second = await redis.setnx("lock", "holder-2");
    expect(first).toBe(1);
    expect(second).toBe(0);
    expect(await redis.get("lock")).toBe("holder-1");
  });

  it("INCR/DECR/INCRBY로 정수 카운터를 조작한다", async () => {
    await redis.set("counter", "0");
    await redis.incr("counter");
    await redis.incr("counter");
    await redis.incrby("counter", 8);
    await redis.decr("counter");
    expect(await redis.get("counter")).toBe("9");
  });

  it("MSET/MGET으로 여러 키를 한번에 처리한다", async () => {
    await redis.mset("a", "1", "b", "2", "c", "3");
    const values = await redis.mget("a", "b", "c");
    expect(values).toEqual(["1", "2", "3"]);
  });

  it("APPEND로 문자열을 이어붙인다", async () => {
    await redis.set("buf", "Hello");
    await redis.append("buf", " World");
    expect(await redis.get("buf")).toBe("Hello World");
  });

  it("STRLEN으로 문자열 길이를 반환한다", async () => {
    await redis.set("msg", "abcde");
    expect(await redis.strlen("msg")).toBe(5);
  });
});
