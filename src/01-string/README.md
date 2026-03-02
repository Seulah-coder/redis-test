# 01. String (문자열)

## 개요
Redis의 가장 기본적인 자료구조. 단순 문자열뿐 아니라 정수, 부동소수점, 바이너리 데이터까지 저장 가능.
최대 512MB까지 저장할 수 있다.

## 핵심 커맨드
| 커맨드 | 시간복잡도 | 설명 |
|--------|-----------|------|
| `SET key value` | O(1) | 값 저장 |
| `GET key` | O(1) | 값 조회 |
| `MSET k1 v1 k2 v2` | O(N) | 여러 키 한번에 저장 |
| `MGET k1 k2` | O(N) | 여러 키 한번에 조회 |
| `INCR key` | O(1) | 정수값 1 증가 |
| `INCRBY key n` | O(1) | 정수값 n만큼 증가 |
| `DECR key` | O(1) | 정수값 1 감소 |
| `SETEX key seconds value` | O(1) | TTL과 함께 저장 |
| `SETNX key value` | O(1) | 키가 없을 때만 저장 |
| `APPEND key value` | O(1) | 기존 값 뒤에 이어 붙이기 |
| `STRLEN key` | O(1) | 문자열 길이 반환 |

## 적합한 사용 시나리오
- **캐싱**: API 응답, DB 쿼리 결과 캐싱 (SETEX로 TTL 부여)
- **세션 관리**: 사용자 세션 데이터 저장
- **카운터**: 페이지뷰, 좋아요 수 (INCR/DECR)
- **분산 락**: SETNX + EXPIRE 조합으로 간단한 분산 락 구현
- **Rate Limiter**: INCR + EXPIRE 조합

## 쓰지 말아야 할 때
- 하나의 키에 구조화된 데이터를 JSON으로 직렬화해서 넣는 경우 → Hash 사용 권장
- 여러 값을 순서대로 관리해야 할 경우 → List 사용 권장
