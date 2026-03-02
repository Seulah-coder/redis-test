import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("List 자료구조", () => {
  it("RPUSH/LPUSH로 양쪽에서 요소를 추가한다", async () => {
    await redis.rpush("list", "a", "b");
    await redis.lpush("list", "z");
    expect(await redis.lrange("list", 0, -1)).toEqual(["z", "a", "b"]);
  });

  it("LPOP/RPOP으로 양쪽에서 요소를 제거한다", async () => {
    await redis.rpush("list", "1", "2", "3");
    expect(await redis.lpop("list")).toBe("1");
    expect(await redis.rpop("list")).toBe("3");
    expect(await redis.lrange("list", 0, -1)).toEqual(["2"]);
  });

  it("LRANGE로 범위를 조회한다", async () => {
    await redis.rpush("list", "a", "b", "c", "d", "e");
    expect(await redis.lrange("list", 1, 3)).toEqual(["b", "c", "d"]);
    expect(await redis.lrange("list", -2, -1)).toEqual(["d", "e"]);
  });

  it("LLEN으로 리스트 길이를 반환한다", async () => {
    await redis.rpush("list", "x", "y", "z");
    expect(await redis.llen("list")).toBe(3);
  });

  it("LINDEX로 특정 인덱스 요소를 조회한다", async () => {
    await redis.rpush("list", "a", "b", "c");
    expect(await redis.lindex("list", 0)).toBe("a");
    expect(await redis.lindex("list", -1)).toBe("c");
  });

  it("LSET으로 특정 인덱스 값을 변경한다", async () => {
    await redis.rpush("list", "a", "b", "c");
    await redis.lset("list", 1, "B");
    expect(await redis.lrange("list", 0, -1)).toEqual(["a", "B", "c"]);
  });

  it("LTRIM으로 범위 밖 요소를 제거한다", async () => {
    await redis.rpush("list", "1", "2", "3", "4", "5");
    await redis.ltrim("list", 0, 2);
    expect(await redis.lrange("list", 0, -1)).toEqual(["1", "2", "3"]);
  });

  it("빈 리스트에서 LPOP은 null을 반환한다", async () => {
    expect(await redis.lpop("empty")).toBeNull();
  });
});
