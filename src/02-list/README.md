# 02. List (리스트)

## 개요
양방향 연결 리스트(Doubly Linked List) 기반. 양쪽 끝에서 O(1)으로 push/pop 가능.
최대 2^32 - 1개의 요소를 저장할 수 있다.

## 핵심 커맨드
| 커맨드 | 시간복잡도 | 설명 |
|--------|-----------|------|
| `LPUSH key v1 v2` | O(N) | 왼쪽(head)에 삽입 |
| `RPUSH key v1 v2` | O(N) | 오른쪽(tail)에 삽입 |
| `LPOP key` | O(1) | 왼쪽에서 제거 후 반환 |
| `RPOP key` | O(1) | 오른쪽에서 제거 후 반환 |
| `LRANGE key start stop` | O(S+N) | 범위 조회 |
| `LLEN key` | O(1) | 리스트 길이 |
| `LINDEX key index` | O(N) | 인덱스로 조회 |
| `LSET key index value` | O(N) | 인덱스 위치 값 변경 |
| `BLPOP key timeout` | O(1) | 블로킹 왼쪽 pop |
| `LPOS key value` | O(N) | 값의 인덱스 반환 |

## 적합한 사용 시나리오
- **메시지 큐**: LPUSH + BRPOP으로 간단한 작업 큐
- **최근 활동 로그**: LPUSH + LTRIM으로 최근 N개만 유지
- **타임라인 피드**: 최신 게시글 목록
- **Undo 스택**: LPUSH로 히스토리 추가, LPOP으로 되돌리기

## 쓰지 말아야 할 때
- 중간 요소를 자주 접근/수정해야 할 때 → O(N)이므로 비효율적
- 중복 없는 컬렉션이 필요할 때 → Set 사용 권장
- 정렬이 필요할 때 → Sorted Set 사용 권장
