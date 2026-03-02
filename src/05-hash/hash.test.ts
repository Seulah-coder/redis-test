import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("Hash 자료구조", () => {
  it("HSET/HGET으로 필드를 저장하고 조회한다", async () => {
    await redis.hset("h", "name", "Alice");
    expect(await redis.hget("h", "name")).toBe("Alice");
  });

  it("HSET으로 여러 필드를 한번에 저장한다", async () => {
    await redis.hset("h", "a", "1", "b", "2", "c", "3");
    expect(await redis.hlen("h")).toBe(3);
  });

  it("HGETALL로 모든 필드-값을 조회한다", async () => {
    await redis.hset("h", "x", "10", "y", "20");
    expect(await redis.hgetall("h")).toEqual({ x: "10", y: "20" });
  });

  it("HMGET으로 여러 필드를 한번에 조회한다", async () => {
    await redis.hset("h", "a", "1", "b", "2", "c", "3");
    expect(await redis.hmget("h", "a", "c")).toEqual(["1", "3"]);
  });

  it("HEXISTS로 필드 존재 여부를 확인한다", async () => {
    await redis.hset("h", "field1", "val");
    expect(await redis.hexists("h", "field1")).toBe(1);
    expect(await redis.hexists("h", "field2")).toBe(0);
  });

  it("HINCRBY로 숫자 필드를 증가시킨다", async () => {
    await redis.hset("h", "count", "10");
    await redis.hincrby("h", "count", 5);
    expect(await redis.hget("h", "count")).toBe("15");
  });

  it("HDEL로 필드를 삭제한다", async () => {
    await redis.hset("h", "a", "1", "b", "2");
    await redis.hdel("h", "a");
    expect(await redis.hexists("h", "a")).toBe(0);
    expect(await redis.hlen("h")).toBe(1);
  });

  it("HKEYS/HVALS로 모든 필드명/값을 조회한다", async () => {
    await redis.hset("h", "x", "1", "y", "2");
    expect((await redis.hkeys("h")).sort()).toEqual(["x", "y"]);
    expect((await redis.hvals("h")).sort()).toEqual(["1", "2"]);
  });
});
