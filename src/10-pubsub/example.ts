import { createClient } from "../client.js";

async function main() {
  console.log("=== 10. Pub/Sub 예제 ===\n");

  // Pub/Sub는 별도 클라이언트 필요 (subscribe 모드에서는 다른 커맨드 불가)
  const subscriber = createClient();
  const publisher = createClient();

  // 1) 기본 채널 구독
  let receivedCount = 0;

  subscriber.on("message", (channel, message) => {
    receivedCount++;
    console.log(`   [수신] 채널=${channel}, 메시지=${message}`);
  });

  await subscriber.subscribe("notifications", "alerts");
  console.log("1) 'notifications', 'alerts' 채널 구독 완료");

  // 2) 메시지 발행
  await publisher.publish("notifications", "새 주문이 접수되었습니다 (주문번호: 1001)");
  await publisher.publish("alerts", "서버 CPU 사용률 90% 초과");
  await publisher.publish("notifications", "결제가 완료되었습니다");
  await publisher.publish("other-channel", "이 메시지는 수신되지 않음");

  // 잠시 대기 (메시지 수신 대기)
  await new Promise((r) => setTimeout(r, 100));
  console.log(`2) 발행 4건 중 수신: ${receivedCount}건\n`);

  // 3) 패턴 구독 (PSUBSCRIBE)
  const patternSub = createClient();
  patternSub.on("pmessage", (pattern, channel, message) => {
    console.log(`   [패턴 수신] 패턴=${pattern}, 채널=${channel}, 메시지=${message}`);
  });

  await patternSub.psubscribe("order.*");
  console.log("3) 패턴 'order.*' 구독");

  await publisher.publish("order.created", '{"id":2001}');
  await publisher.publish("order.paid", '{"id":2001,"method":"card"}');
  await publisher.publish("order.shipped", '{"id":2001,"tracking":"KR123"}');
  await publisher.publish("user.created", "이 메시지는 패턴에 매칭되지 않음");

  await new Promise((r) => setTimeout(r, 100));

  // 정리
  await subscriber.unsubscribe();
  await patternSub.punsubscribe();
  await subscriber.quit();
  await patternSub.quit();
  await publisher.quit();
  console.log("\n✅ Pub/Sub 예제 완료");
}

main().catch(console.error);
