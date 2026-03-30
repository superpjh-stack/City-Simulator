---
name: Project City Simulator Overview
description: 과학관 전시용 인터랙티브 3D 도시 시뮬레이터 프로젝트 핵심 맥락
type: project
---

과학관 전시용 인터랙티브 City Simulator. 관람객이 도시계획 변수를 조작하며 3D 도시 시각화로 파급효과를 체험하는 키오스크형 전시물.

**Why:** 교통혼잡/환경오염/에너지문제 등 복잡한 도시 시스템 상호작용을 일반 관람객이 직관적으로 이해하게 하는 교육 목적.

**How to apply:** UI 설계 시 과학관 키오스크 환경(터치, 대형 화면)을 고려. 전문 용어보다 직관적 시각 피드백을 우선시할 것.

## 기획 관점 (3개)
- 도시공학: 토지이용/교통/인구밀도 변수 (V-01~V-08), City Score (5개 KPI 가중합산)
- 건축공학: 건물 유형/에너지 등급/패시브하우스/BEMS/BIPV 변수 (AV-01~AV-08)
- 환경공학: 에너지믹스/폐기물처리/수질/녹지율/전기차 변수 (EV-01~EV-08), E-Score

## 핵심 시나리오 프리셋
- 자동차 중심 교외도시 (City Score 32) ↔ 압축 스마트 도시 (City Score ~90)
- 화석연료 의존 도시 (E-Score 22) ↔ 탄소중립 스마트 도시 (E-Score 95)

## 기술 스택 결정사항
- 3D 렌더링: Three.js (WebGL)
- 상태관리: Zustand (파라미터 → 씬 동기화)
- 포스트 프로세싱: Bloom + SSAO + FXAA
- 최적화: Instanced Mesh (건물 대량배치), LOD, 파티클 풀링

## 주요 산출물
- `docs/01-planning/urban-engineering-plan.md` — 도시공학 기획서
- `docs/01-planning/architectural-engineering-plan.md` — 건축공학 기획서
- `docs/01-planning/environmental-engineering-plan.md` — 환경공학 기획서
- `docs/02-design/3d-visual-design.md` — 3D 비주얼 & 씬 디자인 명세서 (2026-03-30 작성)
