# 04. Sorted Set (정렬 집합)

## 개요
각 요소에 score(점수)가 부여된 집합. score 기준으로 자동 정렬되며, 같은 score면 사전순 정렬.
내부적으로 스킵리스트 + 해시테이블로 구현되어 삽입/삭제/조회 모두 O(logN).

## 핵심 커맨드
| 커맨드 | 시간복잡도 | 설명 |
|--------|-----------|------|
| `ZADD key score member` | O(logN) | 요소 추가 (score 포함) |
| `ZSCORE key member` | O(1) | score 조회 |
| `ZRANK key member` | O(logN) | 순위 조회 (0부터, 오름차순) |
| `ZREVRANK key member` | O(logN) | 역순 순위 조회 |
| `ZRANGE key start stop` | O(logN+M) | 범위 조회 (오름차순) |
| `ZREVRANGE key start stop` | O(logN+M) | 범위 조회 (내림차순) |
| `ZRANGEBYSCORE key min max` | O(logN+M) | score 범위로 조회 |
| `ZINCRBY key incr member` | O(logN) | score 증가 |
| `ZREM key member` | O(logN) | 요소 제거 |
| `ZCARD key` | O(1) | 요소 개수 |

## 적합한 사용 시나리오
- **리더보드/랭킹**: 게임 점수 랭킹, 인기 게시글
- **우선순위 큐**: score를 타임스탬프로 → 시간순 처리
- **Rate Limiter (슬라이딩 윈도우)**: 타임스탬프를 score로 활용
- **예약 작업 스케줄러**: score를 실행 시간으로 설정

## 쓰지 말아야 할 때
- score/정렬이 필요 없는 단순 고유값 → Set이 더 효율적
- FIFO 순서만 필요 → List가 더 간단
