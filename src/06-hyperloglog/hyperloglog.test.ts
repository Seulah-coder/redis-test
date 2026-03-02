import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("HyperLogLog 자료구조", () => {
  it("PFADD/PFCOUNT로 고유 요소 개수를 추정한다", async () => {
    await redis.pfadd("hll", "a", "b", "c", "a", "b");
    const count = await redis.pfcount("hll");
    expect(count).toBe(3); // 소규모에서는 정확
  });

  it("PFADD는 새 요소가 추가되면 1, 아니면 0을 반환한다", async () => {
    const first = await redis.pfadd("hll", "new-element");
    const second = await redis.pfadd("hll", "new-element");
    expect(first).toBe(1);
    expect(second).toBe(0);
  });

  it("PFMERGE로 여러 HLL을 병합한다", async () => {
    await redis.pfadd("hll1", "a", "b", "c");
    await redis.pfadd("hll2", "c", "d", "e");
    await redis.pfmerge("merged", "hll1", "hll2");
    const count = await redis.pfcount("merged");
    expect(count).toBe(5); // a,b,c,d,e
  });

  it("대량 데이터에서 오차율이 5% 이내이다", async () => {
    const pipeline = redis.pipeline();
    for (let i = 0; i < 5000; i++) {
      pipeline.pfadd("hll:big", `item:${i}`);
    }
    await pipeline.exec();

    const count = await redis.pfcount("hll:big");
    const errorRate = Math.abs(count - 5000) / 5000;
    expect(errorRate).toBeLessThan(0.05); // 5% 이내
  });

  it("빈 HLL의 PFCOUNT는 0이다", async () => {
    expect(await redis.pfcount("nonexistent")).toBe(0);
  });
});
