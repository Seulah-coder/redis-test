# 05. Hash (해시)

## 개요
필드-값 쌍으로 구성된 맵(Map) 자료구조. 하나의 키 아래 여러 필드를 저장할 수 있어 객체를 표현하기에 적합.
작은 해시는 메모리 효율적인 ziplist로 인코딩됨.

## 핵심 커맨드
| 커맨드 | 시간복잡도 | 설명 |
|--------|-----------|------|
| `HSET key field value` | O(1) | 필드 저장 (여러 필드 동시 가능) |
| `HGET key field` | O(1) | 필드 값 조회 |
| `HMSET key f1 v1 f2 v2` | O(N) | 여러 필드 한번에 저장 |
| `HMGET key f1 f2` | O(N) | 여러 필드 한번에 조회 |
| `HGETALL key` | O(N) | 모든 필드-값 조회 |
| `HDEL key field` | O(1) | 필드 삭제 |
| `HEXISTS key field` | O(1) | 필드 존재 여부 |
| `HKEYS key` | O(N) | 모든 필드명 반환 |
| `HVALS key` | O(N) | 모든 값 반환 |
| `HINCRBY key field n` | O(1) | 정수 필드 증가 |
| `HLEN key` | O(1) | 필드 개수 |

## 적합한 사용 시나리오
- **사용자 프로필**: `user:1` → { name, email, age }
- **설정값 저장**: 앱 설정을 필드별로 관리
- **장바구니**: `cart:user1` → { item1: 2, item2: 1 }
- **세션 데이터**: 구조화된 세션 정보

## 쓰지 말아야 할 때
- 중첩 객체를 저장해야 할 때 → Hash는 1단계 깊이만 지원
- 필드 간 정렬이 필요할 때 → Sorted Set
