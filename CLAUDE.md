# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**City Simulator** — 과학관 전시용 인터랙티브 3D 도시 시뮬레이터.
도시공학·건축공학·환경공학 관점에서 변수를 조작하면 Three.js 3D 도시가 실시간 반응.
미래 스마트·친환경 도시를 체험하는 교육용 키오스크.

## Commands

```bash
npm run dev       # 개발 서버 (localhost:5173)
npm run build     # 프로덕션 빌드 (dist/)
npm run preview   # 빌드 결과 미리보기
```

## Architecture

```
src/
├── types/simulation.ts      # 전체 TypeScript 타입 (CityParameters, CityMetrics, VisualState)
├── data/scenarios.ts        # 4개 시나리오 프리셋 JSON (1970공업·서울2024·탄소중립·커스텀)
├── engine/
│   └── simulation.worker.ts # Web Worker 시뮬레이션 엔진 (24개 변수 → KPI 계산)
├── store/
│   └── simulationStore.ts   # Zustand 스토어 (파라미터 상태 + Worker 브릿지)
├── scene/
│   └── CityScene.tsx        # @react-three/fiber 3D 씬 (건물·도로·발전소·녹지·연기)
└── components/
    ├── ControlPanel.tsx      # 좌측: 3탭(도시/건축/환경) 슬라이더 + 시나리오 버튼
    └── Dashboard.tsx         # 우측: City Score 게이지·레이더·KPI 6개·에너지 믹스
```

### Data Flow

```
ControlPanel 슬라이더 조작
  → Zustand store (setUrbanParam / setArchParam / setEnvParam)
  → Web Worker (simulation.worker.ts) 50ms 디바운스 계산
  → CityMetrics + VisualState 반환
  → CityScene 3D 변화 (하늘색, 건물, 연기, 녹지)
  → Dashboard KPI 업데이트
```

### Key Design Decisions

- **Web Worker**: 24개 변수 간 의존성 계산을 메인 스레드에서 분리 → 60fps 유지
- **Dirty Flag 패턴**: 변경된 파라미터에 종속된 KPI만 재계산
- **시나리오 프리셋**: `src/data/scenarios.ts` JSON 파일로 분리 → 비개발자도 수치 수정 가능
- **VisualState**: 계산된 수치를 3D 씬 시각 파라미터(하늘색, 연기 강도, 녹지율)로 변환하는 중간층

### Variable Ranges

- **도시공학** (UrbanParams): 8개 변수, 0-100% 슬라이더
- **건축공학** (ArchParams): 8개 변수, 에너지등급 1-5
- **환경공학** (EnvParams): 8개 변수, 에너지 믹스 합산 비율

### City Score Formula

```
City Score = 교통효율(25%) + 환경지수(20%) + 생활편의(25%) + 경제활력(15%) + 에너지효율(15%)
```

## Planning & Design Docs

```
docs/01-planning/
  urban-engineering-plan.md          # 도시공학 시나리오 기획
  architectural-engineering-plan.md  # 건축공학 시나리오 기획
  environmental-engineering-plan.md  # 환경공학 시나리오 기획
docs/02-design/
  ux-interaction-design.md           # UX/인터랙션 설계
  3d-visual-design.md                # 3D 씬 오브젝트 명세
  data-visualization-design.md       # 대시보드 차트 명세
  system-architecture.md             # 기술 아키텍처 설계
```
