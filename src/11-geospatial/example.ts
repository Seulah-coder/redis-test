import redis from "../client.js";

async function main() {
  console.log("=== 11. Geospatial 예제 ===\n");

  // 1) GEOADD — 서울 주요 장소 좌표 등록
  await redis.geoadd("places",
    126.9780, 37.5665, "서울시청",
    127.0276, 37.4979, "강남역",
    126.9784, 37.5696, "광화문",
    127.1058, 37.5133, "잠실역",
    126.9519, 37.5563, "여의도",
    127.0396, 37.5014, "삼성역",
  );
  console.log("1) 6개 장소 등록 완료");

  // 2) GEOPOS — 좌표 조회
  const pos = await redis.geopos("places", "강남역");
  console.log(`2) 강남역 좌표: 경도=${pos[0]?.[0]}, 위도=${pos[0]?.[1]}`);

  // 3) GEODIST — 두 지점 거리
  const dist1 = await redis.geodist("places", "서울시청", "강남역", "km");
  const dist2 = await redis.geodist("places", "서울시청", "광화문", "km");
  console.log(`3) 서울시청↔강남역: ${dist1}km`);
  console.log(`   서울시청↔광화문: ${dist2}km`);

  // 4) GEOSEARCH — 서울시청 기준 반경 5km 내 장소
  const nearby = await redis.geosearch(
    "places",
    "FROMMEMBER", "서울시청",
    "BYRADIUS", "5", "km",
    "ASC",
    "WITHCOORD",
    "WITHDIST",
  );
  console.log("4) 서울시청 반경 5km:");
  console.log("  ", nearby);

  // 5) GEOSEARCH — 특정 좌표 기준 박스 검색
  const boxSearch = await redis.geosearch(
    "places",
    "FROMLONLAT", "127.0", "37.5",
    "BYBOX", "20", "20", "km",
    "ASC",
    "COUNT", "3",
    "WITHDIST",
  );
  console.log("5) (127.0, 37.5) 기준 20x20km 박스 내 상위 3개:");
  console.log("  ", boxSearch);

  // 6) GEOHASH
  const hash = await redis.geohash("places", "강남역", "잠실역");
  console.log(`6) Geohash: 강남역=${hash[0]}, 잠실역=${hash[1]}`);

  await redis.flushdb();
  await redis.quit();
  console.log("\n✅ Geospatial 예제 완료");
}

main().catch(console.error);
