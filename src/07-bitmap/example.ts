import redis from "../client.js";

async function main() {
  console.log("=== 07. Bitmap 예제 ===\n");

  // 1) 일별 출석 체크 — offset을 유저 ID로 사용
  // 유저 1, 3, 5, 7, 100이 오늘 출석
  const today = "attendance:2026-03-02";
  await redis.setbit(today, 1, 1);
  await redis.setbit(today, 3, 1);
  await redis.setbit(today, 5, 1);
  await redis.setbit(today, 7, 1);
  await redis.setbit(today, 100, 1);

  const totalToday = await redis.bitcount(today);
  console.log(`1) 오늘 출석자 수: ${totalToday}명`);

  // 유저 3 출석 여부 확인
  const user3 = await redis.getbit(today, 3);
  const user4 = await redis.getbit(today, 4);
  console.log(`   유저3 출석=${user3 === 1}, 유저4 출석=${user4 === 1}`);

  // 2) 연속 활성 유저 — BITOP AND
  const day1 = "active:day1";
  const day2 = "active:day2";
  const day3 = "active:day3";

  // Day1: 유저 1,2,3,5 접속
  await redis.setbit(day1, 1, 1);
  await redis.setbit(day1, 2, 1);
  await redis.setbit(day1, 3, 1);
  await redis.setbit(day1, 5, 1);

  // Day2: 유저 1,3,4,5 접속
  await redis.setbit(day2, 1, 1);
  await redis.setbit(day2, 3, 1);
  await redis.setbit(day2, 4, 1);
  await redis.setbit(day2, 5, 1);

  // Day3: 유저 1,2,5 접속
  await redis.setbit(day3, 1, 1);
  await redis.setbit(day3, 2, 1);
  await redis.setbit(day3, 5, 1);

  // AND → 3일 연속 접속한 유저
  await redis.bitop("AND", "active:3days", day1, day2, day3);
  const consecutive = await redis.bitcount("active:3days");
  console.log(`2) 3일 연속 접속 유저 수: ${consecutive}명`); // 유저 1, 5

  // OR → 3일 중 한번이라도 접속한 유저
  await redis.bitop("OR", "active:any", day1, day2, day3);
  const anyActive = await redis.bitcount("active:any");
  console.log(`   최소 1일 접속 유저 수: ${anyActive}명`); // 유저 1,2,3,4,5

  // 3) BITPOS — 첫 번째 출석자 찾기
  const firstActive = await redis.bitpos(today, 1);
  console.log(`3) 첫 번째 출석자 ID: ${firstActive}`);

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Bitmap 예제 완료");
}

main().catch(console.error);
