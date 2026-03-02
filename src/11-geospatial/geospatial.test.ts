import { describe, it, expect, beforeEach, afterAll } from "vitest";
import redis from "../client.js";
import { flushTestDb, disconnectRedis } from "../test-helpers.js";

beforeEach(async () => {
  await flushTestDb();
  // 기본 테스트 데이터 등록
  await redis.geoadd("geo",
    126.9780, 37.5665, "A",  // 서울시청 근처
    127.0276, 37.4979, "B",  // 강남역 근처
    126.9784, 37.5696, "C",  // 광화문 근처
    127.1058, 37.5133, "D",  // 잠실역 근처
  );
});
afterAll(disconnectRedis);

describe("Geospatial 자료구조", () => {
  it("GEOADD로 좌표를 추가한다", async () => {
    const added = await redis.geoadd("geo:new", 127.0, 37.5, "point1");
    expect(added).toBe(1);
  });

  it("GEOPOS로 좌표를 조회한다", async () => {
    const pos = await redis.geopos("geo", "A");
    expect(pos[0]).not.toBeNull();
    // 경도/위도가 근사값으로 반환됨
    expect(Number(pos[0]![0])).toBeCloseTo(126.978, 2);
    expect(Number(pos[0]![1])).toBeCloseTo(37.5665, 2);
  });

  it("GEODIST로 두 지점 사이 거리를 계산한다", async () => {
    const dist = await redis.geodist("geo", "A", "B", "km");
    expect(Number(dist)).toBeGreaterThan(0);
    expect(Number(dist)).toBeLessThan(20); // 서울 내 거리
  });

  it("GEOSEARCH BYRADIUS로 반경 내 요소를 검색한다", async () => {
    const result = await redis.geosearch(
      "geo",
      "FROMMEMBER", "A",
      "BYRADIUS", "5", "km",
      "ASC",
    );
    // A 자신은 포함, D(잠실)는 5km 밖일 수 있음
    expect(result).toContain("A");
    expect(result.length).toBeGreaterThanOrEqual(1);
  });

  it("GEOSEARCH BYBOX로 박스 내 요소를 검색한다", async () => {
    const result = await redis.geosearch(
      "geo",
      "FROMLONLAT", "127.0", "37.5",
      "BYBOX", "30", "30", "km",
      "ASC",
    );
    expect(result.length).toBeGreaterThanOrEqual(1);
  });

  it("GEOHASH로 geohash 문자열을 반환한다", async () => {
    const hashes = await redis.geohash("geo", "A");
    expect(hashes[0]).toBeTruthy();
    expect(typeof hashes[0]).toBe("string");
  });

  it("존재하지 않는 멤버의 GEOPOS는 null을 반환한다", async () => {
    const pos = await redis.geopos("geo", "nonexistent");
    expect(pos[0]).toBeNull();
  });
});
