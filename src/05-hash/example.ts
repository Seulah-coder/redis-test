import redis from "../client.js";

async function main() {
  console.log("=== 05. Hash 예제 ===\n");

  // 1) 사용자 프로필 저장
  await redis.hset("user:1", "name", "홍길동", "email", "hong@test.com", "age", "28", "role", "admin");
  const profile = await redis.hgetall("user:1");
  console.log("1) 사용자 프로필:", profile);

  // 2) 개별 필드 조회
  const name = await redis.hget("user:1", "name");
  const email = await redis.hget("user:1", "email");
  console.log(`2) HGET: name=${name}, email=${email}`);

  // 3) 여러 필드 한번에 조회 (HMGET)
  const [n, e, r] = await redis.hmget("user:1", "name", "email", "role");
  console.log(`3) HMGET: name=${n}, email=${e}, role=${r}`);

  // 4) 필드 존재 여부 / 개수
  const exists = await redis.hexists("user:1", "phone");
  const fieldCount = await redis.hlen("user:1");
  console.log(`4) phone 존재=${exists === 1}, 필드 수=${fieldCount}`);

  // 5) 장바구니 패턴 — HINCRBY
  await redis.hset("cart:user1", "item:macbook", "1", "item:mouse", "2");
  await redis.hincrby("cart:user1", "item:mouse", 3); // 2 → 5
  const cart = await redis.hgetall("cart:user1");
  console.log("5) 장바구니:", cart);

  // 6) HKEYS / HVALS
  const keys = await redis.hkeys("user:1");
  const vals = await redis.hvals("user:1");
  console.log("6) 필드명:", keys, "값:", vals);

  // 7) HDEL — 필드 삭제
  await redis.hdel("user:1", "role");
  console.log("7) role 삭제 후:", await redis.hgetall("user:1"));

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Hash 예제 완료");
}

main().catch(console.error);
