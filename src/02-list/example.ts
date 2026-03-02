import redis from "../client.js";

async function main() {
  console.log("=== 02. List 예제 ===\n");

  // 1) LPUSH / RPUSH — 양방향 삽입
  await redis.rpush("tasks", "task-1", "task-2", "task-3");
  await redis.lpush("tasks", "task-0");
  const all = await redis.lrange("tasks", 0, -1);
  console.log("1) LPUSH/RPUSH:", all);
  // → ["task-0", "task-1", "task-2", "task-3"]

  // 2) LPOP / RPOP — 양방향 제거
  const left = await redis.lpop("tasks");
  const right = await redis.rpop("tasks");
  console.log(`2) LPOP=${left}, RPOP=${right}`);
  console.log("   남은 리스트:", await redis.lrange("tasks", 0, -1));

  // 3) 최근 활동 로그 패턴 — LPUSH + LTRIM
  for (let i = 1; i <= 10; i++) {
    await redis.lpush("recent:logs", `log-${i}`);
  }
  await redis.ltrim("recent:logs", 0, 4); // 최근 5개만 유지
  const recentLogs = await redis.lrange("recent:logs", 0, -1);
  console.log("3) 최근 로그 (5개):", recentLogs);

  // 4) LLEN / LINDEX / LSET
  const len = await redis.llen("recent:logs");
  const second = await redis.lindex("recent:logs", 1);
  console.log(`4) 길이=${len}, index[1]=${second}`);

  await redis.lset("recent:logs", 0, "modified-log");
  console.log("   LSET 후:", await redis.lrange("recent:logs", 0, -1));

  // 5) 간단한 메시지 큐 패턴 — RPUSH(생산자) + LPOP(소비자)
  await redis.rpush("queue:jobs", "email:send", "image:resize", "report:generate");
  console.log("5) 큐에서 작업 소비:");
  let job: string | null;
  while ((job = await redis.lpop("queue:jobs")) !== null) {
    console.log(`   처리 중: ${job}`);
  }

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ List 예제 완료");
}

main().catch(console.error);
