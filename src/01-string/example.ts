import redis from "../client.js";

async function main() {
  console.log("=== 01. String 예제 ===\n");

  // 1) 기본 SET / GET
  await redis.set("greeting", "Hello Redis!");
  const greeting = await redis.get("greeting");
  console.log("1) SET/GET:", greeting);

  // 2) TTL과 함께 저장 (SETEX) — 10초 후 자동 삭제
  await redis.setex("temp:session", 10, "session-data-abc");
  const ttl = await redis.ttl("temp:session");
  console.log(`2) SETEX: 값=${await redis.get("temp:session")}, 남은TTL=${ttl}초`);

  // 3) 키가 없을 때만 저장 (SETNX) — 분산 락 패턴
  const lock1 = await redis.setnx("lock:order:123", "worker-1");
  const lock2 = await redis.setnx("lock:order:123", "worker-2");
  console.log(`3) SETNX: 첫 시도=${lock1 === 1 ? "성공" : "실패"}, 두번째=${lock2 === 1 ? "성공" : "실패"}`);

  // 4) 카운터 (INCR / INCRBY / DECR)
  await redis.set("page:views", "0");
  await redis.incr("page:views");
  await redis.incr("page:views");
  await redis.incrby("page:views", 10);
  await redis.decr("page:views");
  const views = await redis.get("page:views");
  console.log("4) 카운터 (0 +1 +1 +10 -1):", views);

  // 5) 여러 키 한번에 (MSET / MGET)
  await redis.mset("user:1:name", "Alice", "user:1:email", "alice@test.com", "user:1:age", "30");
  const [name, email, age] = await redis.mget("user:1:name", "user:1:email", "user:1:age");
  console.log(`5) MSET/MGET: name=${name}, email=${email}, age=${age}`);

  // 6) APPEND / STRLEN
  await redis.set("log", "시작");
  await redis.append("log", " → 진행중");
  await redis.append("log", " → 완료");
  const log = await redis.get("log");
  const len = await redis.strlen("log");
  console.log(`6) APPEND: "${log}" (길이: ${len})`);

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ String 예제 완료");
}

main().catch(console.error);
