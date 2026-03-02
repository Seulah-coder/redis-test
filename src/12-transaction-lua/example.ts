import redis from "../client.js";

async function main() {
  console.log("=== 12. Transaction & Lua Script 예제 ===\n");

  // ==================== TRANSACTION ====================

  // 1) 기본 MULTI/EXEC — 원자적 다중 커맨드
  const pipeline = redis.multi();
  pipeline.set("balance:A", "1000");
  pipeline.set("balance:B", "500");
  pipeline.decrby("balance:A", 200);  // A에서 200 차감
  pipeline.incrby("balance:B", 200);  // B에 200 추가
  const results = await pipeline.exec();
  console.log("1) MULTI/EXEC 결과:", results?.map((r) => r[1]));

  const [a, b] = await redis.mget("balance:A", "balance:B");
  console.log(`   A=${a}, B=${b} (송금 완료)`);

  // 2) WATCH — 낙관적 락
  await redis.set("stock:item1", "5");

  // WATCH로 키를 감시
  await redis.watch("stock:item1");

  const stock = Number(await redis.get("stock:item1"));
  if (stock > 0) {
    const tx = redis.multi();
    tx.decrby("stock:item1", 1);
    const txResult = await tx.exec();

    if (txResult === null) {
      console.log("2) WATCH: 트랜잭션 실패 (키가 변경됨)");
    } else {
      console.log(`2) WATCH: 재고 차감 성공, 남은 재고=${await redis.get("stock:item1")}`);
    }
  }

  // 3) DISCARD — 트랜잭션 취소
  await redis.set("val", "original");
  const canceled = redis.multi();
  canceled.set("val", "changed");
  await canceled.discard();
  console.log(`3) DISCARD 후: val=${await redis.get("val")} (변경되지 않음)`);

  // ==================== LUA SCRIPT ====================

  // 4) 기본 EVAL — 서버에서 계산
  const simpleResult = await redis.eval(
    `return 1 + 2`,
    0,
  );
  console.log(`\n4) Lua 기본: 1 + 2 = ${simpleResult}`);

  // 5) 키를 읽고 조건부로 업데이트하는 Lua 스크립트
  // 사용 사례: 재고가 충분할 때만 차감 (원자적 CAS)
  await redis.set("stock:item2", "10");

  const deductStockScript = `
    local stock = tonumber(redis.call('GET', KEYS[1]))
    local amount = tonumber(ARGV[1])
    if stock >= amount then
      redis.call('DECRBY', KEYS[1], amount)
      return stock - amount
    else
      return -1
    end
  `;

  const result1 = await redis.eval(deductStockScript, 1, "stock:item2", "3");
  console.log(`5) 재고 차감 (10 - 3): 결과=${result1}`); // 7

  const result2 = await redis.eval(deductStockScript, 1, "stock:item2", "100");
  console.log(`   재고 차감 (7 - 100): 결과=${result2}`); // -1 (실패)

  // 6) Rate Limiter — Lua 스크립트
  const rateLimiterScript = `
    local key = KEYS[1]
    local limit = tonumber(ARGV[1])
    local window = tonumber(ARGV[2])

    local current = tonumber(redis.call('GET', key) or "0")
    if current < limit then
      redis.call('INCR', key)
      if current == 0 then
        redis.call('EXPIRE', key, window)
      end
      return 1
    else
      return 0
    end
  `;

  console.log("6) Rate Limiter (제한: 3회/10초):");
  for (let i = 1; i <= 5; i++) {
    const allowed = await redis.eval(rateLimiterScript, 1, "rate:user1:api", "3", "10");
    console.log(`   요청 ${i}: ${allowed === 1 ? "✅ 허용" : "❌ 차단"}`);
  }

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Transaction & Lua Script 예제 완료");
}

main().catch(console.error);
