import redis from "../client.js";

async function main() {
  console.log("=== 08. Bitfield 예제 ===\n");

  // 1) 게임 캐릭터 스탯 — 하나의 키에 여러 정수 저장
  // 레이아웃: [레벨:u8][HP:u16][MP:u16][공격력:u8]
  const key = "player:1:stats";

  // SET: 레벨=25, HP=1500, MP=800, 공격력=120
  await redis.bitfield(key,
    "SET", "u8", "0", "25",         // offset 0, 8bit: 레벨
    "SET", "u16", "8", "1500",      // offset 8, 16bit: HP
    "SET", "u16", "24", "800",      // offset 24, 16bit: MP
    "SET", "u8", "40", "120",       // offset 40, 8bit: 공격력
  );
  console.log("1) 캐릭터 스탯 저장 완료");

  // GET: 모든 스탯 조회
  const stats = await redis.bitfield(key,
    "GET", "u8", "0",
    "GET", "u16", "8",
    "GET", "u16", "24",
    "GET", "u8", "40",
  );
  console.log(`2) 조회: 레벨=${stats[0]}, HP=${stats[1]}, MP=${stats[2]}, 공격력=${stats[3]}`);

  // 3) INCRBY: 레벨업 (+1), HP 회복 (+200)
  const result = await redis.bitfield(key,
    "INCRBY", "u8", "0", "1",       // 레벨 +1
    "INCRBY", "u16", "8", "200",    // HP +200
  );
  console.log(`3) 레벨업 후: 레벨=${result[0]}, HP=${result[1]}`);

  // 4) OVERFLOW 정책 테스트
  // WRAP: 오버플로우 시 순환 (기본값)
  await redis.bitfield("overflow:test", "SET", "u8", "0", "250");
  const wrap = await redis.bitfield("overflow:test",
    "OVERFLOW", "WRAP", "INCRBY", "u8", "0", "10",
  );
  console.log(`4) WRAP: 250 + 10 = ${wrap[0]} (u8 오버플로우 → 순환)`);

  // SAT: 최대값에서 멈춤
  await redis.bitfield("overflow:test", "SET", "u8", "8", "250");
  const sat = await redis.bitfield("overflow:test",
    "OVERFLOW", "SAT", "INCRBY", "u8", "8", "10",
  );
  console.log(`   SAT: 250 + 10 = ${sat[0]} (u8 최대 255에서 멈춤)`);

  // FAIL: 오버플로우 시 실패 (null 반환)
  await redis.bitfield("overflow:test", "SET", "u8", "16", "250");
  const fail = await redis.bitfield("overflow:test",
    "OVERFLOW", "FAIL", "INCRBY", "u8", "16", "10",
  );
  console.log(`   FAIL: 250 + 10 = ${fail[0]} (실패 시 null)`);

  // 5) 소형 카운터 배열 — 10개의 4bit 카운터 (0~15)
  const counters = "counters:hourly";
  for (let i = 0; i < 10; i++) {
    await redis.bitfield(counters, "SET", "u4", String(i * 4), String(i));
  }
  const allCounters = [];
  for (let i = 0; i < 10; i++) {
    const [val] = await redis.bitfield(counters, "GET", "u4", String(i * 4));
    allCounters.push(val);
  }
  console.log("5) 4bit 카운터 배열:", allCounters);

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Bitfield 예제 완료");
}

main().catch(console.error);
