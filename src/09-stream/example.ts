import redis from "../client.js";

async function main() {
  console.log("=== 09. Stream 예제 ===\n");

  // 1) XADD — 메시지 추가
  const id1 = await redis.xadd("events", "*", "type", "order.created", "orderId", "1001", "amount", "50000");
  const id2 = await redis.xadd("events", "*", "type", "order.paid", "orderId", "1001", "method", "card");
  const id3 = await redis.xadd("events", "*", "type", "order.created", "orderId", "1002", "amount", "30000");
  console.log("1) 이벤트 추가:", { id1, id2, id3 });

  // 2) XLEN / XRANGE
  const len = await redis.xlen("events");
  console.log(`2) 스트림 길이: ${len}`);

  const all = await redis.xrange("events", "-", "+");
  console.log("   전체 메시지:");
  all.forEach(([id, fields]) => {
    console.log(`   [${id}]`, fields);
  });

  // 3) XREVRANGE — 최신 메시지부터
  const latest = await redis.xrevrange("events", "+", "-", "COUNT", "2");
  console.log("3) 최신 2개:", latest.map(([id]) => id));

  // 4) 컨슈머 그룹 패턴
  // 그룹 생성 (0 = 처음부터 읽기)
  await redis.xgroup("CREATE", "events", "order-processors", "0", "MKSTREAM");
  console.log("4) 컨슈머 그룹 'order-processors' 생성");

  // 컨슈머 A가 메시지 소비
  const messagesA = await redis.xreadgroup(
    "GROUP", "order-processors", "consumer-A",
    "COUNT", "2",
    "STREAMS", "events", ">"
  );
  if (messagesA) {
    console.log("   consumer-A 수신:");
    for (const [, entries] of messagesA) {
      for (const [id, fields] of entries) {
        console.log(`   [${id}]`, fields);
        // 처리 완료 후 ACK
        await redis.xack("events", "order-processors", id);
      }
    }
  }

  // 컨슈머 B가 나머지 메시지 소비
  const messagesB = await redis.xreadgroup(
    "GROUP", "order-processors", "consumer-B",
    "COUNT", "10",
    "STREAMS", "events", ">"
  );
  if (messagesB) {
    console.log("   consumer-B 수신:");
    for (const [, entries] of messagesB) {
      for (const [id, fields] of entries) {
        console.log(`   [${id}]`, fields);
        await redis.xack("events", "order-processors", id);
      }
    }
  }

  // 5) XPENDING — 미확인 메시지 확인
  const pending = await redis.xpending("events", "order-processors");
  console.log("5) 미확인 메시지:", pending);

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Stream 예제 완료");
}

main().catch(console.error);
