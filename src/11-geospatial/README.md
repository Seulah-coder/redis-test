# 11. Geospatial (지리 공간)

## 개요
경도/위도 좌표를 저장하고, 거리 계산, 반경 검색 등을 수행. 내부적으로 Sorted Set으로 구현되어
Sorted Set 커맨드도 함께 사용 가능.

## 핵심 커맨드
| 커맨드 | 시간복잡도 | 설명 |
|--------|-----------|------|
| `GEOADD key lng lat member` | O(logN) | 좌표 추가 |
| `GEOPOS key member` | O(1) | 좌표 조회 |
| `GEODIST key m1 m2 [unit]` | O(1) | 두 지점 거리 |
| `GEOSEARCH key FROMLONLAT lng lat BYRADIUS r unit` | O(N+logN) | 반경 내 검색 |
| `GEOSEARCH key FROMMEMBER m BYBOX w h unit` | O(N+logN) | 박스 내 검색 |
| `GEOHASH key member` | O(1) | Geohash 문자열 반환 |
| `ZRANGE key start stop` | O(logN+M) | Sorted Set 커맨드 사용 가능 |

unit: m(미터), km(킬로미터), mi(마일), ft(피트)

## 적합한 사용 시나리오
- **주변 매장/식당 검색**: 현재 위치에서 반경 N km 내 매장
- **배달 거리 계산**: 음식점과 고객 간 거리
- **차량 위치 추적**: 실시간 위치 업데이트 및 근접 차량 검색
- **위치 기반 매칭**: 근처 사용자 찾기

## 쓰지 말아야 할 때
- 정밀한 GIS 연산이 필요할 때 (Redis는 지구를 완전한 구체로 가정)
- 폴리곤/경로 기반 검색이 필요할 때 → PostGIS 등 전문 GIS DB
