import redis from "../client.js";

async function main() {
  console.log("=== 03. Set 예제 ===\n");

  // 1) SADD / SMEMBERS — 기본 집합 연산
  await redis.sadd("fruits", "apple", "banana", "cherry", "apple"); // apple 중복 무시
  const fruits = await redis.smembers("fruits");
  console.log("1) SADD/SMEMBERS:", fruits);

  // 2) SISMEMBER / SCARD — 멤버십 확인
  const hasApple = await redis.sismember("fruits", "apple");
  const hasMango = await redis.sismember("fruits", "mango");
  const count = await redis.scard("fruits");
  console.log(`2) apple존재=${hasApple === 1}, mango존재=${hasMango === 1}, 개수=${count}`);

  // 3) 관계 연산 — 공통 친구 찾기
  await redis.sadd("user:1:friends", "Alice", "Bob", "Charlie", "Diana");
  await redis.sadd("user:2:friends", "Bob", "Diana", "Eve", "Frank");

  const common = await redis.sinter("user:1:friends", "user:2:friends");
  const all = await redis.sunion("user:1:friends", "user:2:friends");
  const onlyUser1 = await redis.sdiff("user:1:friends", "user:2:friends");

  console.log("3) 공통 친구 (SINTER):", common);
  console.log("   전체 친구 (SUNION):", all);
  console.log("   user1에만 있는 (SDIFF):", onlyUser1);

  // 4) 랜덤 추출 — 이벤트 당첨
  await redis.sadd("event:participants", "p1", "p2", "p3", "p4", "p5", "p6", "p7", "p8");
  const winners = await redis.srandmember("event:participants", 3);
  console.log("4) 랜덤 3명 (중복 없음):", winners);

  const popped = await redis.spop("event:participants");
  console.log(`   SPOP 당첨자(제거됨): ${popped}`);

  // 5) 태그 시스템 예시
  await redis.sadd("post:100:tags", "redis", "database", "nosql");
  await redis.sadd("post:101:tags", "redis", "caching", "performance");
  const commonTags = await redis.sinter("post:100:tags", "post:101:tags");
  console.log("5) 공통 태그:", commonTags);

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Set 예제 완료");
}

main().catch(console.error);
