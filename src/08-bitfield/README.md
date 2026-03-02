# 08. Bitfield (비트필드)

## 개요
하나의 문자열 키 안에서 임의 비트 오프셋에 다양한 크기의 정수(부호 있음/없음)를 저장하고 조작.
여러 작은 정수값을 하나의 키에 압축하여 저장할 수 있다.

## 핵심 커맨드
| 서브커맨드 | 설명 |
|-----------|------|
| `BITFIELD key GET type offset` | 지정 위치에서 정수 읽기 |
| `BITFIELD key SET type offset value` | 지정 위치에 정수 쓰기 |
| `BITFIELD key INCRBY type offset increment` | 정수 증가 |
| `BITFIELD key OVERFLOW WRAP\|SAT\|FAIL` | 오버플로우 정책 설정 |

type: `u8` (unsigned 8bit), `i16` (signed 16bit) 등

## 적합한 사용 시나리오
- **게임 스탯**: 레벨(u8), HP(u16), 공격력(u16)을 하나의 키에 압축
- **소형 카운터 배열**: 여러 카운터를 비트 단위로 압축 저장
- **플래그 필드**: 여러 설정값을 비트 수준에서 관리

## 쓰지 말아야 할 때
- 단순 정수 카운터 → INCR이 더 간단
- 큰 정수나 부동소수점 → String
