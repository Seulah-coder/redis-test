import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(flushTestDb);
afterAll(disconnectRedis);

describe("Stream 자료구조", () => {
  it("XADD로 메시지를 추가하고 자동 ID를 반환한다", async () => {
    const id = await redis.xadd("stream", "*", "key", "value");
    expect(id).toMatch(/^\d+-\d+$/); // 타임스탬프-시퀀스 형식
  });

  it("XLEN으로 스트림 길이를 확인한다", async () => {
    await redis.xadd("stream", "*", "a", "1");
    await redis.xadd("stream", "*", "b", "2");
    expect(await redis.xlen("stream")).toBe(2);
  });

  it("XRANGE로 전체 메시지를 조회한다", async () => {
    await redis.xadd("stream", "*", "msg", "hello");
    await redis.xadd("stream", "*", "msg", "world");
    const messages = await redis.xrange("stream", "-", "+");
    expect(messages).toHaveLength(2);
    expect(messages[0][1]).toContain("hello");
    expect(messages[1][1]).toContain("world");
  });

  it("XREVRANGE로 역순 조회한다", async () => {
    await redis.xadd("stream", "*", "n", "1");
    await redis.xadd("stream", "*", "n", "2");
    const messages = await redis.xrevrange("stream", "+", "-");
    expect(messages[0][1]).toContain("2");
    expect(messages[1][1]).toContain("1");
  });

  it("컨슈머 그룹으로 메시지를 분산 소비한다", async () => {
    await redis.xadd("stream", "*", "data", "a");
    await redis.xadd("stream", "*", "data", "b");
    await redis.xadd("stream", "*", "data", "c");

    await redis.xgroup("CREATE", "stream", "grp", "0", "MKSTREAM");

    // 컨슈머 A: 2개 소비
    const resA = await redis.xreadgroup("GROUP", "grp", "c1", "COUNT", "2", "STREAMS", "stream", ">");
    expect(resA).not.toBeNull();
    const entriesA = resA![0][1];
    expect(entriesA).toHaveLength(2);

    // 컨슈머 B: 나머지 1개 소비
    const resB = await redis.xreadgroup("GROUP", "grp", "c2", "COUNT", "10", "STREAMS", "stream", ">");
    expect(resB).not.toBeNull();
    const entriesB = resB![0][1];
    expect(entriesB).toHaveLength(1);
  });

  it("XACK로 메시지 처리 완료를 확인한다", async () => {
    await redis.xadd("stream", "*", "d", "1");
    await redis.xgroup("CREATE", "stream", "grp", "0", "MKSTREAM");

    const res = await redis.xreadgroup("GROUP", "grp", "c1", "COUNT", "1", "STREAMS", "stream", ">");
    const msgId = res![0][1][0][0];

    // ACK 전: pending 1개
    const pendingBefore = await redis.xpending("stream", "grp");
    expect(pendingBefore[0]).toBe(1); // pending count

    // ACK
    await redis.xack("stream", "grp", msgId);

    // ACK 후: pending 0개
    const pendingAfter = await redis.xpending("stream", "grp");
    expect(pendingAfter[0]).toBe(0);
  });

  it("XTRIM으로 스트림 크기를 제한한다", async () => {
    for (let i = 0; i < 10; i++) {
      await redis.xadd("stream", "*", "i", String(i));
    }
    await redis.xtrim("stream", "MAXLEN", "5");
    expect(await redis.xlen("stream")).toBe(5);
  });
});
