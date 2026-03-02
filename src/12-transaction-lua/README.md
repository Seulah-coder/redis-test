# 12. Transaction & Lua Script

## 개요
**Transaction (MULTI/EXEC)**: 여러 커맨드를 원자적으로 실행. 중간에 다른 커맨드가 끼어들지 못함.
**Lua Script (EVAL)**: 서버 측에서 스크립트를 원자적으로 실행. 조건부 로직 가능.

## 핵심 커맨드
| 커맨드 | 설명 |
|--------|------|
| `MULTI` | 트랜잭션 시작 |
| `EXEC` | 큐에 쌓인 커맨드 일괄 실행 |
| `DISCARD` | 트랜잭션 취소 |
| `WATCH key` | 낙관적 락 (EXEC 전에 키가 변경되면 실패) |
| `EVAL script numkeys key... arg...` | Lua 스크립트 실행 |
| `EVALSHA sha numkeys key... arg...` | 캐시된 스크립트 실행 |

## Transaction vs Lua Script
| | Transaction | Lua Script |
|--|------------|------------|
| 원자성 | ✅ | ✅ |
| 조건부 로직 | ❌ (WATCH로 우회) | ✅ (if/else 가능) |
| 네트워크 왕복 | 커맨드 수만큼 | 1회 |
| 데이터 읽고 쓰기 | 읽은 결과를 쓰기에 반영 불가 | 가능 |

## 적합한 사용 시나리오
- **Transaction**: 여러 키를 동시에 갱신, 간단한 배치 작업
- **WATCH + Transaction**: 낙관적 락 기반 CAS(Compare-And-Set)
- **Lua Script**: 읽기→판단→쓰기를 원자적으로 수행 (재고 차감, 분산 락)
- **Rate Limiter**: Lua로 카운터 확인 + 증가를 원자적으로 처리

## 쓰지 말아야 할 때
- Lua 스크립트가 너무 오래 걸리면 Redis 전체가 블로킹됨
- 복잡한 비즈니스 로직은 애플리케이션 레이어에서 처리
