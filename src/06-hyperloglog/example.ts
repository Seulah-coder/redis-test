import redis from "../client.js";

async function main() {
  console.log("=== 06. HyperLogLog 예제 ===\n");

  // 1) 일별 고유 방문자 카운트
  const visitors = ["user:1", "user:2", "user:3", "user:1", "user:4", "user:2", "user:5"];
  for (const v of visitors) {
    await redis.pfadd("uv:2026-03-02", v);
  }
  const uvCount = await redis.pfcount("uv:2026-03-02");
  console.log(`1) 오늘 UV (7번 방문, 5명 고유): 추정=${uvCount}`);

  // 2) 대량 데이터 테스트 — 메모리 효율성
  const pipeline = redis.pipeline();
  for (let i = 0; i < 10000; i++) {
    pipeline.pfadd("hll:large", `element:${i}`);
  }
  await pipeline.exec();
  const largeCount = await redis.pfcount("hll:large");
  const error = Math.abs(largeCount - 10000) / 10000 * 100;
  console.log(`2) 10,000개 고유값 → 추정=${largeCount} (오차: ${error.toFixed(2)}%)`);

  // 3) PFMERGE — 여러 날의 UV 합산
  await redis.pfadd("uv:day1", "a", "b", "c");
  await redis.pfadd("uv:day2", "b", "c", "d", "e");
  await redis.pfadd("uv:day3", "a", "e", "f");
  await redis.pfmerge("uv:week", "uv:day1", "uv:day2", "uv:day3");
  const weeklyUV = await redis.pfcount("uv:week");
  console.log(`3) 주간 UV (a~f = 6명): 추정=${weeklyUV}`);

  // 4) Set vs HyperLogLog 비교
  console.log("4) HyperLogLog은 최대 12KB로 수억 개의 고유값을 추정 가능");

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ HyperLogLog 예제 완료");
}

main().catch(console.error);
