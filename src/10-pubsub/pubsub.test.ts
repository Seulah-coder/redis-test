import { describe, it, expect, afterAll } from "vitest";
import { createClient } from "../client.js";

const clients: ReturnType<typeof createClient>[] = [];

function makeClient() {
  const c = createClient();
  clients.push(c);
  return c;
}

afterAll(async () => {
  for (const c of clients) {
    try { await c.quit(); } catch { /* ignore */ }
  }
});

describe("Pub/Sub", () => {
  it("SUBSCRIBE/PUBLISH로 메시지를 주고받는다", async () => {
    const sub = makeClient();
    const pub = makeClient();

    const received: string[] = [];
    sub.on("message", (_ch, msg) => received.push(msg));

    await sub.subscribe("test-ch");
    await pub.publish("test-ch", "hello");
    await pub.publish("test-ch", "world");

    await new Promise((r) => setTimeout(r, 200));
    expect(received).toEqual(["hello", "world"]);
    await sub.unsubscribe("test-ch");
  });

  it("구독하지 않은 채널의 메시지는 수신하지 않는다", async () => {
    const sub = makeClient();
    const pub = makeClient();

    const received: string[] = [];
    sub.on("message", (_ch, msg) => received.push(msg));

    await sub.subscribe("ch-a");
    await pub.publish("ch-b", "not-received");

    await new Promise((r) => setTimeout(r, 200));
    expect(received).toHaveLength(0);
    await sub.unsubscribe("ch-a");
  });

  it("PSUBSCRIBE로 패턴 매칭 구독한다", async () => {
    const sub = makeClient();
    const pub = makeClient();

    const received: Array<{ channel: string; message: string }> = [];
    sub.on("pmessage", (_pat, channel, message) => {
      received.push({ channel, message });
    });

    await sub.psubscribe("event.*");
    await pub.publish("event.click", "btn1");
    await pub.publish("event.submit", "form1");
    await pub.publish("other.event", "ignored");

    await new Promise((r) => setTimeout(r, 200));
    expect(received).toHaveLength(2);
    expect(received[0].channel).toBe("event.click");
    expect(received[1].channel).toBe("event.submit");
    await sub.punsubscribe("event.*");
  });

  it("PUBLISH는 수신한 구독자 수를 반환한다", async () => {
    const sub1 = makeClient();
    const sub2 = makeClient();
    const pub = makeClient();

    await sub1.subscribe("broadcast");
    await sub2.subscribe("broadcast");

    const count = await pub.publish("broadcast", "msg");
    expect(count).toBe(2);
    await sub1.unsubscribe("broadcast");
    await sub2.unsubscribe("broadcast");
  });
});
