import redis from "./client.js";

/**
 * 각 테스트 전에 호출하여 DB를 초기화합니다.
 * vitest의 beforeEach에서 사용하세요.
 */
export async function flushTestDb(): Promise<void> {
  await redis.flushdb();
}

/**
 * 모든 테스트 완료 후 Redis 연결을 정리합니다.
 * vitest의 afterAll에서 사용하세요.
 */
export async function disconnectRedis(): Promise<void> {
  await redis.quit();
}
