---
name: Project City Simulator Viz Design
description: 데이터 시각화 설계 산출물 — 색상 토큰, 컴포넌트 계층, 차트 라이브러리 결정, JSON 스키마 위치
type: project
---

데이터 시각화 & 대시보드 설계서가 `docs/02-design/data-visualization-design.md`에 작성 완료됨 (2026-03-30).

**색상 시스템 결정**:
- 도시공학: `#2563EB` (파랑)
- 건축공학: `#EA580C` (주황)
- 환경공학: `#16A34A` (초록)
- 경제활력: `#CA8A04` (금색)
- 스마트도시: `#7C3AED` (보라)
- 배경: `#0A0F1E` (다크 네이비)

**차트 라이브러리 결정 (하이브리드)**:
- Recharts: 표준 차트 (바, 라인, 레이더, 도넛)
- D3.js: 커스텀 시각화 (히트맵, 아크 게이지, 타임라인)
- Framer Motion: UI 애니메이션, 카운터, 카드
- canvas-confetti: A등급 달성 파티클 이펙트

**Why:** 55인치 4K 터치스크린 + 실시간 업데이트 + 히트맵 요구사항은 단일 라이브러리로 해결 불가. 기능별 최적 라이브러리 분리가 유지보수와 성능 모두에 유리.

**How to apply:** 새 차트 컴포넌트 추가 시 위 매핑 테이블 따라 라이브러리 결정. 히트맵/게이지 → D3, 나머지 → Recharts 기본 원칙.

**컴포넌트 계층 최상위**: `CityDashboard` → `CityScorePanel` / `DomainPanelGrid` / `ComparisonView` / `EventFeed`

**JSON 스키마 위치**: 설계서 섹션 10에 전체 스키마 정의됨. 실제 구현 시 `types/dashboard.types.ts`로 TypeScript 타입 변환 필요.

**55인치 4K 레이아웃**: 24컬럼 그리드, 최소 터치 타겟 56px, 폰트 최소 16px(레이블)~120px(등급 문자).
