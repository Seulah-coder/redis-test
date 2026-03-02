# 09. Stream (스트림)

## 개요
Redis 5.0에서 추가된 append-only 로그 자료구조. Kafka와 유사한 컨슈머 그룹을 지원하며,
각 메시지에 자동 ID(타임스탬프 기반)가 부여된다.

## 핵심 커맨드
| 커맨드 | 시간복잡도 | 설명 |
|--------|-----------|------|
| `XADD key * field value` | O(1) | 메시지 추가 (* = 자동 ID) |
| `XLEN key` | O(1) | 스트림 길이 |
| `XRANGE key start end` | O(N) | 범위 조회 |
| `XREVRANGE key end start` | O(N) | 역순 범위 조회 |
| `XREAD COUNT n STREAMS key id` | O(N) | 메시지 읽기 |
| `XGROUP CREATE key group id` | O(1) | 컨슈머 그룹 생성 |
| `XREADGROUP GROUP g c STREAMS key >` | O(1) | 그룹 내 메시지 소비 |
| `XACK key group id` | O(1) | 메시지 처리 완료 확인 |
| `XPENDING key group` | O(N) | 미확인 메시지 조회 |
| `XTRIM key MAXLEN n` | O(N) | 스트림 크기 제한 |

## 적합한 사용 시나리오
- **이벤트 소싱**: 도메인 이벤트를 시간순으로 기록
- **메시지 큐 (컨슈머 그룹)**: 여러 워커가 메시지를 분산 소비
- **실시간 로그 수집**: 애플리케이션 로그를 스트림으로 저장
- **활동 피드**: 사용자 활동을 시간순 스트림으로 관리

## vs List 큐
- Stream: 메시지 영속, 컨슈머 그룹, 메시지 ID, ACK 지원
- List: 단순 FIFO, pop하면 사라짐

## 쓰지 말아야 할 때
- 단순 Pub/Sub가 필요할 때 → Pub/Sub가 더 가벼움
- 메시지 영속이 불필요한 실시간 브로드캐스트
