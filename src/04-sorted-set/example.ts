import redis from "../client.js";

async function main() {
  console.log("=== 04. Sorted Set 예제 ===\n");

  // 1) 리더보드 구성
  await redis.zadd("leaderboard", 1500, "Alice", 2200, "Bob", 1800, "Charlie", 3100, "Diana", 2700, "Eve");
  console.log("1) 리더보드 등록 완료");

  // 2) 랭킹 조회 (내림차순 — 상위 3명)
  const top3 = await redis.zrevrange("leaderboard", 0, 2, "WITHSCORES");
  console.log("2) Top 3:", top3);
  // → ["Diana", "3100", "Eve", "2700", "Bob", "2200"]

  // 3) 특정 유저 순위/점수 조회
  const rank = await redis.zrevrank("leaderboard", "Charlie");
  const score = await redis.zscore("leaderboard", "Charlie");
  console.log(`3) Charlie: 순위=${Number(rank) + 1}위, 점수=${score}`);

  // 4) 점수 증가 (ZINCRBY)
  await redis.zincrby("leaderboard", 500, "Alice");
  const newScore = await redis.zscore("leaderboard", "Alice");
  console.log(`4) Alice 점수 +500 → ${newScore}`);

  // 5) 점수 범위 조회 (ZRANGEBYSCORE)
  const mid = await redis.zrangebyscore("leaderboard", 2000, 3000, "WITHSCORES");
  console.log("5) 2000~3000점 사이:", mid);

  // 6) 우선순위 큐 패턴 — score를 타임스탬프로 활용
  const now = Date.now();
  await redis.zadd("scheduler:jobs",
    now + 1000, "job:send-email",
    now + 5000, "job:generate-report",
    now + 3000, "job:resize-image",
  );
  // 가장 먼저 실행할 작업 조회
  const nextJobs = await redis.zrange("scheduler:jobs", 0, 0, "WITHSCORES");
  console.log("6) 다음 실행할 작업:", nextJobs);

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Sorted Set 예제 완료");
}

main().catch(console.error);
