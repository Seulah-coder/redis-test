# Redis 전체 자료구조 테스트 프로젝트

Redis의 모든 자료구조를 실습하고 각 사용 시나리오를 이해하기 위한 프로젝트입니다.

## 빠른 시작

```bash
# 1. Redis 컨테이너 실행
docker compose up -d

# 2. 의존성 설치
npm install

# 3. 전체 테스트 실행
npm test

# 4. 개별 예제 실행
npm run example:string
npm run example:list
# ... (아래 목록 참고)
```

## 자료구조 비교표

| # | 자료구조 | 내부 구조 | 핵심 특성 | 대표 사용 사례 |
|---|---------|----------|----------|--------------|
| 01 | **String** | SDS | 단순 키-값, 최대 512MB | 캐싱, 카운터, 세션, 분산 락 |
| 02 | **List** | Quicklist | 양방향 삽입/삭제 O(1) | 메시지 큐, 최근 로그, 타임라인 |
| 03 | **Set** | Hashtable | 고유값, 집합 연산 | 태그, 공통 친구, 블랙리스트 |
| 04 | **Sorted Set** | Skiplist + HT | 정렬 + 고유값, O(logN) | 리더보드, 우선순위 큐, 스케줄러 |
| 05 | **Hash** | Ziplist/HT | 필드-값 쌍 (객체) | 사용자 프로필, 장바구니, 설정 |
| 06 | **HyperLogLog** | 확률적 | 12KB로 카디널리티 추정 | UV 카운트, 고유값 수 추정 |
| 07 | **Bitmap** | String(비트) | 비트 단위 연산 | 출석 체크, 활성 유저 추적 |
| 08 | **Bitfield** | String(비트) | 임의 크기 정수 배열 | 게임 스탯, 압축 카운터 |
| 09 | **Stream** | Radix Tree | 영속 로그, 컨슈머 그룹 | 이벤트 소싱, 메시지 큐 |
| 10 | **Pub/Sub** | — | 실시간 브로드캐스트 | 알림, 채팅, 캐시 무효화 |
| 11 | **Geospatial** | Sorted Set | 좌표 저장, 거리/반경 검색 | 주변 검색, 배달 거리 |
| 12 | **Transaction/Lua** | — | 원자적 연산 | CAS, Rate Limiter, 재고 차감 |

## 선택 가이드

```
단순 값 저장/캐싱이 필요한가? → String
순서가 있는 목록이 필요한가? → List
중복 없는 집합이 필요한가? → Set
정렬된 집합이 필요한가? → Sorted Set
구조화된 객체를 저장하는가? → Hash
대규모 고유값 수만 알면 되는가? → HyperLogLog
불리언 플래그 배열이 필요한가? → Bitmap
소형 정수 배열이 필요한가? → Bitfield
메시지 영속 + 컨슈머 그룹이 필요한가? → Stream
실시간 브로드캐스트가 필요한가? → Pub/Sub
위치 기반 검색이 필요한가? → Geospatial
원자적 복합 연산이 필요한가? → Transaction / Lua Script
```

## 실행 가능한 스크립트

| 스크립트 | 설명 |
|---------|------|
| `npm test` | 전체 Vitest 테스트 |
| `npm run test:watch` | 감시 모드 테스트 |
| `npm run example:string` | String 예제 |
| `npm run example:list` | List 예제 |
| `npm run example:set` | Set 예제 |
| `npm run example:sorted-set` | Sorted Set 예제 |
| `npm run example:hash` | Hash 예제 |
| `npm run example:hyperloglog` | HyperLogLog 예제 |
| `npm run example:bitmap` | Bitmap 예제 |
| `npm run example:bitfield` | Bitfield 예제 |
| `npm run example:stream` | Stream 예제 |
| `npm run example:pubsub` | Pub/Sub 예제 |
| `npm run example:geospatial` | Geospatial 예제 |
| `npm run example:transaction-lua` | Transaction & Lua 예제 |

## 환경 변수

| 변수 | 기본값 | 설명 |
|------|-------|------|
| `REDIS_HOST` | `localhost` | Redis 호스트 |
| `REDIS_PORT` | `6379` | Redis 포트 |
