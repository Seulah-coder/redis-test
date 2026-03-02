# 03. Set (집합)

## 개요
순서가 없는 고유 문자열의 집합. 중복을 자동으로 제거하며, 집합 연산(교집합, 합집합, 차집합)을 지원한다.

## 핵심 커맨드
| 커맨드 | 시간복잡도 | 설명 |
|--------|-----------|------|
| `SADD key v1 v2` | O(N) | 요소 추가 |
| `SREM key v1` | O(N) | 요소 제거 |
| `SMEMBERS key` | O(N) | 모든 요소 반환 |
| `SISMEMBER key v` | O(1) | 멤버십 확인 |
| `SCARD key` | O(1) | 요소 개수 |
| `SINTER k1 k2` | O(N*M) | 교집합 |
| `SUNION k1 k2` | O(N) | 합집합 |
| `SDIFF k1 k2` | O(N) | 차집합 (k1 - k2) |
| `SRANDMEMBER key count` | O(N) | 랜덤 요소 반환 |
| `SPOP key` | O(1) | 랜덤 요소 제거 후 반환 |

## 적합한 사용 시나리오
- **태그 시스템**: 게시글별 태그 관리
- **고유값 관리**: 고유 IP, 고유 사용자 ID 추적
- **관계 연산**: 공통 친구 (SINTER), 추천 친구 (SDIFF)
- **랜덤 추출**: 이벤트 당첨자 추첨 (SPOP/SRANDMEMBER)
- **블랙리스트/화이트리스트**: 빠른 멤버십 확인 (SISMEMBER O(1))

## 쓰지 말아야 할 때
- 순서가 중요할 때 → List 또는 Sorted Set
- 점수/가중치가 필요할 때 → Sorted Set
