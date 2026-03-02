import Redis from "ioredis";

const redis = new Redis({
  host: process.env.REDIS_HOST ?? "localhost",
  port: Number(process.env.REDIS_PORT ?? 6379),
  maxRetriesPerRequest: 3,
});

export default redis;

/**
 * 테스트/예제에서 별도 클라이언트가 필요할 때 사용 (예: Pub/Sub)
 */
export function createClient(): Redis {
  return new Redis({
    host: process.env.REDIS_HOST ?? "localhost",
    port: Number(process.env.REDIS_PORT ?? 6379),
    maxRetriesPerRequest: 3,
  });
}
