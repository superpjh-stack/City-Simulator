# City Simulator - System Architecture

> **Summary**: 과학관 전시용 City Simulator의 전체 기술 아키텍처 설계서
>
> **Project**: City Simulator (과학관 전시용 인터랙티브 3D 도시 시뮬레이터)
> **Author**: System Architect
> **Date**: 2026-03-30
> **Status**: Draft v1.0
>
> **Related Documents**:
> - `docs/01-planning/urban-engineering-plan.md` (도시공학 8개 변수)
> - `docs/01-planning/architectural-engineering-plan.md` (건축공학 8개 변수)
> - `docs/01-planning/environmental-engineering-plan.md` (환경공학 8개 변수)

---

## 1. 기술 스택 선택 및 근거

### 1.1 기술 스택 결정 요약

| 영역 | 선택 기술 | 버전 | 선택 근거 |
|------|----------|------|----------|
| 빌드/번들러 | **Vite** | 6.x | 오프라인 SPA에 최적. Next.js 서버 불필요 |
| UI 프레임워크 | **React** | 19.x | 컴포넌트 기반 UI + Three.js 통합 생태계 |
| 3D 엔진 | **Three.js + React Three Fiber** | r170+ / 9.x | 선언적 3D 씬 관리, React 상태와 자연스러운 동기화 |
| 상태관리 | **Zustand** | 5.x | 시뮬레이션 상태에 적합한 경량 구독형 스토어 |
| 차트/시각화 | **Chart.js + react-chartjs-2** | 4.x | 경량, 반응형 대시보드 차트 |
| UI 스타일링 | **Tailwind CSS** | 4.x | 유틸리티 퍼스트, 빠른 키오스크 UI 구현 |
| UI 컴포넌트 | **shadcn/ui** | latest | Tailwind 기반, 번들 포함, 오프라인 호환 |
| 언어 | **TypeScript** | 5.7+ | 24개 변수 타입 안전성 필수 |
| 테스트 | **Vitest** | 2.x | Vite 네이티브, 시뮬레이션 수식 단위 테스트 |
| 병렬 연산 | **Web Worker** | native | 시뮬레이션 엔진 메인 스레드 분리 |

### 1.2 프레임워크 선택 근거: Vite + React (Next.js 제외)

| 평가 기준 | Next.js | Vite + React | 순수 Three.js |
|----------|---------|-------------|--------------|
| 오프라인 동작 | SSR/SSG 가능하나 과잉 | SPA로 완벽한 오프라인 | 가능하나 UI 복잡 |
| 서버 필요 | Node.js 서버 필요 (SSR) | 정적 파일만 (nginx/USB) | 정적 파일만 |
| 3D 통합 | R3F 사용 가능 | R3F 최적 환경 | 네이티브 |
| 번들 크기 | 프레임워크 오버헤드 큼 | 최소 번들 | 최소 |
| 키오스크 배포 | 복잡 (서버 프로세스 관리) | 단순 (정적 파일 복사) | 단순 |
| UI 컴포넌트 개발 | 빠름 | 빠름 | 느림 (직접 구현) |
| **결론** | **부적합** - 서버 오버헤드 | **최적** | 부적합 - UI 비효율 |

**결정**: Vite + React SPA. 과학관 키오스크에서 USB/로컬 서버로 정적 파일만 서빙.

### 1.3 상태관리 선택 근거: Zustand

| 평가 기준 | Redux Toolkit | Zustand | Jotai |
|----------|--------------|---------|-------|
| 보일러플레이트 | 많음 | 최소 | 최소 |
| 구독 단위 제어 | selector 필요 | 내장 selector | atom 단위 자동 |
| Web Worker 통합 | 미들웨어 필요 | 간단한 메시지 연동 | 복잡 |
| 3D 씬과 동기화 | 추가 설정 필요 | `useStore` 직접 접근 | atom 참조 |
| DevTools | 우수 | 양호 | 보통 |
| 번들 크기 | ~12KB | ~1.5KB | ~3KB |
| 시뮬레이션 적합성 | 과잉 | **최적** (단일 스토어, 빠른 업데이트) | atom 분산 시 복잡 |

**결정**: Zustand. 24개 파라미터 + KPI 상태를 단일 스토어로 관리. selector 기반 구독으로 변경된 값만 리렌더링.

---

## 2. 시뮬레이션 엔진 설계

### 2.1 변수 의존성 그래프

24개 조작 변수가 KPI에 미치는 영향 관계를 의존성 그래프로 정의한다.

```
[도시공학 변수 V-01~V-08]          [건축공학 변수 AV-01~AV-08]          [환경공학 변수 EV-01~EV-08]
         │                                    │                                    │
         ▼                                    ▼                                    ▼
┌─────────────────┐               ┌─────────────────┐               ┌─────────────────┐
│  Urban Engine   │               │  Arch Engine    │               │  Env Engine     │
│                 │               │                 │               │                 │
│  KPI-01: TEI    │               │  K-01: 에너지소비│               │  KPI-E1: 탄소   │
│  KPI-02: EI     │←──────────────│  K-02: 탄소중립  │──────────────→│  KPI-E2: AQI   │
│  KPI-03: LI     │               │  K-03: 구조안전  │               │  KPI-E3: 에너지 │
│  KPI-04: EVI    │               │  K-04: 심미성    │               │  KPI-E4: 수질   │
│  KPI-05: EEI    │               │  K-05: 에너지자립│               │  KPI-E5: 열섬   │
│                 │               │  K-06: 온도저감  │               │                 │
└────────┬────────┘               └────────┬────────┘               └────────┬────────┘
         │                                 │                                 │
         ▼                                 ▼                                 ▼
┌───────────────────────────────────────────────────────────────────────────────────────┐
│                           Cross-Domain Aggregator                                     │
│                                                                                       │
│   City Score = W1*TEI + W2*EI + W3*LI + W4*EVI + W5*EEI                             │
│   Building Score = W1*K01역 + W2*K02 + W3*K03 + W4*K04 + W5*K05역                   │
│   Environment Score = W1*E1 + W2*E2 + W3*E3 + W4*E4 + W5*E5                         │
│                                                                                       │
│   Total City Score = (City + Building + Environment) / 3                              │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 변수 간 상호 의존 매트릭스

```mermaid
graph LR
    subgraph Urban [도시공학]
        V01[V-01 토지이용]
        V02[V-02 인구밀도]
        V04[V-04 대중교통]
        V05[V-05 복합용도]
        V06[V-06 보행구역]
        V07[V-07 신재생에너지]
        V08[V-08 녹색인프라]
    end

    subgraph Arch [건축공학]
        AV01[AV-01 건물유형]
        AV03[AV-03 에너지등급]
        AV04[AV-04 패시브하우스]
        AV05[AV-05 그린루프]
        AV06[AV-06 BIPV]
        AV07[AV-07 BEMS]
    end

    subgraph Env [환경공학]
        EV01[EV-01 에너지믹스]
        EV05[EV-05 녹지율]
        EV06[EV-06 전기차]
    end

    V01 --> EV05
    V02 --> AV01
    V07 --> EV01
    V08 --> EV05
    AV05 --> EV05
    AV06 --> EV01
    V04 --> EV06
    AV03 --> EV01
    AV04 --> AV03
    AV07 --> AV03
    V05 --> V06
```

### 2.3 실시간 계산 최적화: Web Worker 아키텍처

```
┌──────────────────────────┐     postMessage      ┌──────────────────────────┐
│      Main Thread         │ ──────────────────→  │     Simulation Worker    │
│                          │                      │                          │
│  React UI               │                      │  SimulationEngine        │
│  Three.js Renderer      │                      │    ├── UrbanCalculator   │
│  Zustand Store          │  ←──────────────────  │    ├── ArchCalculator   │
│                          │     postMessage      │    ├── EnvCalculator    │
│  UI Event → dispatch    │     (results)        │    └── CrossDomainAgg   │
│  Store update → render  │                      │                          │
└──────────────────────────┘                      │  연산 < 16ms 목표        │
                                                  └──────────────────────────┘
```

**최적화 전략**:
1. **Dirty Flag 패턴**: 변경된 파라미터의 종속 KPI만 재계산
2. **Debounce**: 슬라이더 드래그 시 16ms(60fps) 단위로 배치 계산
3. **캐싱**: 시나리오 프리셋 결과 사전 계산 캐시
4. **점진적 계산**: 변경 전파 순서를 의존성 그래프의 위상 정렬로 결정

### 2.4 KPI 계산 공식 (기획서 기반)

#### 도시공학 KPI

```typescript
// KPI-01: 교통 효율성 지수 (TEI)
function calculateTEI(params: UrbanParams): number {
  const transitShare = params.publicTransitCoverage / 100;
  const commuteScore = Math.max(0, (60 - estimateCommuteTime(params)) / 60);
  const saturationInv = 1 - estimateRoadSaturation(params);
  return transitShare * 40 + commuteScore * 30 + saturationInv * 30;
}

// KPI-02: 환경 지수 (EI)
function calculateEI(params: UrbanParams): number {
  const carbonScore = 100 - (estimateCarbonPerHa(params) / MAX_CARBON * 100);
  const greenScore = Math.min(100, params.greenInfraDensity / 30 * 100);
  const airScore = estimateAirQualityScore(params);
  return carbonScore * 0.35 + greenScore * 0.30 + airScore * 0.35;
}

// KPI-03: 생활 편의 지수 (LI)
function calculateLI(params: UrbanParams): number {
  const walkability = Math.sqrt(params.pedestrianZoneRatio * params.mixedUseRatio);
  const housingScore = estimateHousingSatisfaction(params);
  const publicAccess = estimatePublicFacilityAccess(params);
  const safety = estimateSafetyIndex(params);
  return walkability * 0.35 + housingScore * 0.25 + publicAccess * 0.25 + safety * 0.15;
}
```

#### 건축공학 KPI

```typescript
// K-01: 건물 에너지 소비량 (kWh/m2/년)
function calculateBuildingEnergy(params: ArchParams): number {
  const baseEnergy = ENERGY_GRADE_MAP[params.energyGrade]; // 1등급:60, 5등급:180
  const passiveReduction = params.passiveHouseRatio * 0.85;
  const bemsReduction = params.bemsAdoptionRate * 0.28;
  return baseEnergy * (1 - passiveReduction / 100) * (1 - bemsReduction / 100);
}

// K-02: 탄소중립 달성도 (%)
function calculateCarbonNeutral(params: ArchParams): number {
  const emission = calculateBuildingCarbonEmission(params);
  const absorption = calculateCarbonAbsorption(params); // 그린루프 + BIPV 절감
  return Math.min(200, (absorption / Math.max(1, emission)) * 100);
}
```

#### 환경공학 KPI

```typescript
// KPI-E1: 연간 탄소배출량 (tCO2/년)
function calculateTotalCarbon(params: EnvParams, urbanParams: UrbanParams): number {
  const energySector = calculateEnergyCarbon(params.energyMix); // IPCC 배출계수
  const wasteSector = calculateWasteCarbon(params.wasteManagement);
  const transportSector = BASE_TRANSPORT_CARBON * (1 - params.evAdoptionRate * 0.007);
  const absorption = params.greenCoverageRate / 100 * CITY_AREA * 7; // 7tCO2/ha/년
  const ccs = CCS_CAPTURE_MAP[params.carbonCapture];
  return energySector + wasteSector + transportSector - absorption - ccs;
}

// KPI-E5: 도시 열섬 강도 (degrees C)
function calculateHeatIsland(params: EnvParams): number {
  return 3.5
    - (params.greenCoverageRate * 0.05)
    - (params.evAdoptionRate * 0.01)
    + ((params.energyMix.coal + params.energyMix.lng) * 0.02)
    - (params.carbonCapture === 'full' ? 0.3 : 0);
}
```

### 2.5 시나리오 프리셋 데이터 구조

시나리오는 JSON 기반 데이터 파일로 분리하여 비개발자도 수정 가능하게 한다.

```typescript
// 도시공학 4개 + 건축공학 5개 + 환경공학 4개 = 총 13개 프리셋 시나리오
interface ScenarioPreset {
  id: string;                          // "S-URB-01", "S-ARCH-03", "S-ENV-04"
  domain: 'urban' | 'architecture' | 'environment';
  name: {
    ko: string;                        // "자동차 중심 교외 도시"
    en: string;                        // "Suburban Car-Dependent City"
  };
  description: string;                 // 배경 스토리
  modelCity: string;                   // "1970s Los Angeles"
  parameters: Partial<CityParameters>; // 설정할 변수만 포함
  expectedKPI: Record<string, number>; // 예상 KPI 결과
  narrative: string;                   // 관람객 학습 메시지
  visualHints: VisualHint[];           // 3D 시각 변화 힌트
}

interface VisualHint {
  target: 'sky' | 'buildings' | 'roads' | 'vegetation' | 'particles' | 'water';
  property: string;       // "color", "density", "visibility"
  value: number | string; // 0.8, "#3a3a3a", "smog"
  description: string;    // "진한 스모그 효과"
}
```

---

## 3. 컴포넌트 아키텍처

### 3.1 전체 컴포넌트 트리

```
App
├── SimulationProvider                   # Web Worker 연결, 상태 초기화
│
├── Layout                               # 전체 레이아웃 (3분할)
│   ├── ThreeDViewport (60% 화면)        # 3D 도시 뷰
│   │   ├── Canvas (R3F)
│   │   │   ├── CameraController         # 자동 회전 + 마우스 조작
│   │   │   ├── Lighting                 # 환경 조명 (시간/날씨 반영)
│   │   │   ├── SkyDome                  # 하늘 (대기질 반영 색상)
│   │   │   ├── Terrain                  # 지형 베이스
│   │   │   ├── CityGrid                 # 도시 그리드 시스템
│   │   │   │   ├── BuildingCluster[]    # 건물 군집 (LOD 적용)
│   │   │   │   ├── RoadNetwork          # 도로망 (유형별 생성)
│   │   │   │   ├── GreenSpaces[]        # 공원/녹지
│   │   │   │   └── Infrastructure[]     # 발전소, 공장 등
│   │   │   ├── ParticleSystem           # 연기, 나뭇잎, 에너지 흐름
│   │   │   ├── VehicleSystem            # 차량 흐름 시뮬레이션
│   │   │   └── EffectsComposer          # 후처리 (bloom, fog, 스모그)
│   │   └── ViewModeToggle              # 지상뷰/공중뷰 전환
│   │
│   ├── ControlPanel (25% 화면)          # 조작 패널
│   │   ├── DomainTabs                   # 도시공학/건축/환경/종합 탭
│   │   │   ├── UrbanControls            # V-01 ~ V-08
│   │   │   ├── ArchControls             # AV-01 ~ AV-08
│   │   │   ├── EnvControls              # EV-01 ~ EV-08
│   │   │   └── OverviewControls         # 시나리오 프리셋 선택
│   │   ├── ParameterSlider              # 재사용 슬라이더 컴포넌트
│   │   ├── ParameterButtonGroup         # 재사용 버튼 그룹
│   │   ├── LinkedSliderGroup            # 합계 100% 연동 슬라이더
│   │   └── ScenarioPresetSelector       # 프리셋 원클릭 적용
│   │
│   └── Dashboard (15% 화면)             # 지표 대시보드
│       ├── TotalCityScore               # 종합 점수 (원형 게이지)
│       ├── DomainScoreCards[]           # 3개 도메인별 점수 카드
│       ├── KPIRadarChart                # 레이더 차트 (5축)
│       ├── KPIBarMetrics                # 개별 KPI 바 차트
│       ├── EventFeed                    # 이벤트/경고 메시지 피드
│       └── NarrativePanel               # 시나리오 내러티브 표시
│
├── OnboardingOverlay                    # 초기 사용법 안내 (첫 화면)
├── ScenarioTransitionOverlay            # 시나리오 전환 애니메이션
└── ErrorBoundary                        # 에러 경계 (키오스크 안정성)
```

### 3.2 핵심 UI 인터랙션 흐름

```
사용자 슬라이더 조작
       │
       ▼
ControlPanel.onChange(paramId, value)
       │
       ▼
Zustand Store.setParameter(paramId, value)  ──→  dirty flag set
       │
       ▼
Worker.postMessage({ type: 'CALC', params })
       │                                          (비동기, < 16ms)
       ▼
Worker → SimulationEngine.calculate(params)
       │
       ▼
Worker.postMessage({ type: 'RESULT', kpis, visualUpdates })
       │
       ├──→ Zustand Store.setKPIs(kpis)       ──→ Dashboard 리렌더
       │
       └──→ Zustand Store.setVisuals(updates)  ──→ ThreeDViewport 업데이트
```

---

## 4. 데이터 모델 (TypeScript 인터페이스)

### 4.1 전체 시뮬레이션 상태

```typescript
// ==========================================
// src/types/simulation.ts
// ==========================================

/** 전체 시뮬레이션 상태 */
interface SimulationState {
  /** 24개 조작 가능 파라미터 */
  parameters: CityParameters;
  /** 계산된 KPI 지표 */
  metrics: CityMetrics;
  /** 3D 씬 시각적 상태 */
  visuals: VisualState;
  /** 현재 활성 시나리오 */
  activeScenario: string | null;
  /** 이벤트/메시지 피드 */
  eventFeed: SimulationEvent[];
  /** 시뮬레이션 엔진 상태 */
  engineStatus: 'idle' | 'calculating' | 'error';
}
```

### 4.2 조작 변수 (CityParameters)

```typescript
// ==========================================
// src/types/parameters.ts
// ==========================================

/** 24개 조작 변수 전체 */
interface CityParameters {
  urban: UrbanParameters;
  architecture: ArchitectureParameters;
  environment: EnvironmentParameters;
}

/** 도시공학 변수 (V-01 ~ V-08) */
interface UrbanParameters {
  /** V-01: 토지이용 비율 (합계 100%) */
  landUse: {
    residential: number;  // 0-100, 기본 40
    commercial: number;   // 0-100, 기본 20
    industrial: number;   // 0-100, 기본 20
    green: number;        // 0-100, 기본 20
  };
  /** V-02: 인구밀도 등급 */
  populationDensity: 'low' | 'medium' | 'high';
  /** V-03: 도로 네트워크 유형 */
  roadNetworkType: 'grid' | 'radial' | 'hybrid';
  /** V-04: 대중교통 커버리지 (0-100%) */
  publicTransitCoverage: number;
  /** V-05: 복합용도개발 비율 (0-100%) */
  mixedUseRatio: number;
  /** V-06: 보행자 전용 구역 비율 (0-50%) */
  pedestrianZoneRatio: number;
  /** V-07: 신재생에너지 비율 (0-100%) */
  renewableEnergyRatio: number;
  /** V-08: 녹색 인프라 밀도 (0-100%) */
  greenInfraDensity: number;
}

/** 건축공학 변수 (AV-01 ~ AV-08) */
interface ArchitectureParameters {
  /** AV-01: 건물 유형 비율 (합계 100%) */
  buildingType: {
    lowRise: number;   // 1-4층, 기본 40
    midRise: number;   // 5-15층, 기본 40
    highRise: number;  // 16층+, 기본 20
  };
  /** AV-02: 건물 구조재 비율 */
  structuralMaterial: {
    wood: number;        // 목조 (CLT)
    reinforcedConcrete: number;  // RC
    steel: number;       // 철골
    ecoComposite: number; // 친환경 복합재
  };
  /** AV-03: 건물 에너지 등급 (1-5) */
  energyGrade: 1 | 2 | 3 | 4 | 5;
  /** AV-04: 패시브 하우스 비율 (0-100%) */
  passiveHouseRatio: number;
  /** AV-05: 그린 루프(옥상녹화) 비율 (0-100%) */
  greenRoofRatio: number;
  /** AV-06: BIPV 적용 비율 (0-100%) */
  bipvRatio: number;
  /** AV-07: 스마트 빌딩(BEMS) 도입률 (0-100%) */
  bemsAdoptionRate: number;
  /** AV-08: 건물 노후화 비율 (0-80%) */
  buildingAgingRatio: number;
}

/** 환경공학 변수 (EV-01 ~ EV-08) */
interface EnvironmentParameters {
  /** EV-01: 에너지 믹스 (합계 100%) */
  energyMix: {
    coal: number;     // 석탄, 기본 40
    lng: number;      // LNG, 기본 30
    nuclear: number;  // 원자력, 기본 10
    solar: number;    // 태양광, 기본 10
    wind: number;     // 풍력, 기본 5
    hydro: number;    // 수력, 기본 5
  };
  /** EV-02: 폐기물 처리 방식 (합계 100%) */
  wasteManagement: {
    landfill: number;     // 매립, 기본 30
    incineration: number; // 소각, 기본 40
    recycling: number;    // 재활용, 기본 20
    circular: number;     // 자원순환, 기본 10
  };
  /** EV-03: 하수처리 수준 */
  wastewaterTreatment: 'primary' | 'secondary' | 'tertiary';
  /** EV-04: 빗물 재활용률 (0-80%) */
  rainwaterHarvestRate: number;
  /** EV-05: 녹지율 (5-60%) */
  greenCoverageRate: number;
  /** EV-06: 전기차 전환율 (0-100%) */
  evAdoptionRate: number;
  /** EV-07: 탄소 포집 도입 수준 */
  carbonCapture: 'none' | 'partial' | 'full';
  /** EV-08: 대기오염 규제 강도 */
  airQualityRegulation: 'low' | 'medium' | 'high';
}
```

### 4.3 KPI 지표 (CityMetrics)

```typescript
// ==========================================
// src/types/metrics.ts
// ==========================================

/** 전체 KPI 지표 */
interface CityMetrics {
  /** 종합 점수 (0-100) */
  totalScore: number;
  totalGrade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';

  urban: UrbanMetrics;
  architecture: ArchitectureMetrics;
  environment: EnvironmentMetrics;
}

/** 도시공학 KPI */
interface UrbanMetrics {
  cityScore: number;         // 종합 (0-100)
  cityGrade: string;
  trafficEfficiency: number; // KPI-01: TEI (0-100)
  environmentIndex: number;  // KPI-02: EI (0-100)
  livabilityIndex: number;   // KPI-03: LI (0-100)
  economicVitality: number;  // KPI-04: EVI (0-100)
  energyEfficiency: number;  // KPI-05: EEI (0-100)
  // 파생 수치
  population: number;        // 추정 인구
  jobs: number;              // 추정 일자리 수
  carbonPerHa: number;       // tCO2/ha
  transitShare: number;      // 대중교통 분담률 (%)
  commuteMinutes: number;    // 평균 통근시간 (분)
}

/** 건축공학 KPI */
interface ArchitectureMetrics {
  buildingScore: number;         // City Building Score (0-100)
  buildingGrade: string;
  energyConsumption: number;     // K-01: kWh/m2/년
  carbonNeutralRate: number;     // K-02: %
  structuralSafety: number;      // K-03: 0-100
  urbanAesthetics: number;       // K-04: 0-100
  energyIndependence: number;    // K-05: %
  greenRoofCooling: number;      // K-06: degrees C 저감
}

/** 환경공학 KPI */
interface EnvironmentMetrics {
  envScore: number;              // E-Score (0-100)
  envGrade: string;
  annualCarbonEmission: number;  // KPI-E1: tCO2/년
  airQualityIndex: number;       // KPI-E2: AQI (0-500)
  energyIndependence: number;    // KPI-E3: %
  waterQualityGrade: number;     // KPI-E4: 1-5
  heatIslandIntensity: number;   // KPI-E5: degrees C
  // 파생 수치
  pm25Concentration: number;     // ug/m3
  renewableRatio: number;        // %
}
```

### 4.4 3D 시각 상태

```typescript
// ==========================================
// src/types/visuals.ts
// ==========================================

/** 3D 씬 시각적 상태 (파라미터에서 파생) */
interface VisualState {
  sky: SkyState;
  buildings: BuildingVisualState;
  roads: RoadVisualState;
  vegetation: VegetationState;
  particles: ParticleState;
  water: WaterState;
  infrastructure: InfrastructureState;
}

interface SkyState {
  color: string;              // 하늘색 hex (대기질 반영)
  fogDensity: number;         // 0-1 (미세먼지 기반)
  sunIntensity: number;       // 0-1
  cloudCoverage: number;      // 0-1
}

interface BuildingVisualState {
  skylineProfile: 'low' | 'mixed' | 'high';
  dominantMaterial: 'concrete' | 'wood' | 'glass' | 'eco';
  greenRoofCoverage: number;  // 0-1
  solarPanelCoverage: number; // 0-1
  bemsGlowIntensity: number;  // 0-1
  agingTexture: number;       // 0-1 (균열/퇴색)
  heatEmission: number;       // 0-1 (열방출 이펙트)
  energyGradeColor: string;   // LED 색상
}

interface RoadVisualState {
  networkType: 'grid' | 'radial' | 'hybrid';
  trafficDensity: number;     // 0-1
  trafficColor: string;       // 녹색~빨간색
  pedestrianDensity: number;  // 0-1
  bikeLanes: boolean;
  tramRails: boolean;
  evRatio: number;            // 전기차 비율
}

interface VegetationState {
  parkDensity: number;        // 0-1
  streetTreeDensity: number;  // 0-1
  verticalGardens: boolean;
  wildlifeActive: boolean;    // 새, 나비
  treeHealth: number;         // 0-1 (고사 vs 건강)
}

interface ParticleState {
  smokeEmitters: number;      // 굴뚝 연기 소스 수
  smokeColor: string;         // 연기 색상
  smokeDensity: number;       // 0-1
  leafParticles: boolean;     // 나뭇잎 파티클
  energyFlowParticles: boolean; // 에너지 흐름
  dataFlowParticles: boolean;   // BEMS 데이터 흐름
}

interface WaterState {
  riverColor: string;         // 갈색~청록색
  transparency: number;       // 0-1
  fishVisible: boolean;
  foamVisible: boolean;       // 폐수 거품
}

interface InfrastructureState {
  powerPlants: PowerPlantVisual[];
  wasteFacilities: WasteFacilityVisual[];
  transitStations: TransitStationVisual[];
}

interface PowerPlantVisual {
  type: 'coal' | 'lng' | 'nuclear' | 'solar' | 'wind' | 'hydro';
  active: boolean;
  smokeActive: boolean;
  ccsAttached: boolean;       // CCS 파이프 연결 여부
}

interface WasteFacilityVisual {
  type: 'landfill' | 'incinerator' | 'recyclingCenter' | 'circularCenter';
  visible: boolean;
  smokeActive: boolean;
}

interface TransitStationVisual {
  type: 'bus' | 'brt' | 'subway' | 'tram';
  count: number;
}
```

### 4.5 3D 오브젝트 메타데이터

```typescript
// ==========================================
// src/types/objects.ts
// ==========================================

/** 3D 도시 오브젝트 정의 */
interface CityObject {
  id: string;
  type: CityObjectType;
  position: [number, number, number];  // x, y, z
  rotation: [number, number, number];
  scale: [number, number, number];
  modelPath: string;                   // GLB/GLTF 경로
  lod: LODLevel[];                     // LOD 단계별 모델
  metadata: Record<string, unknown>;
}

type CityObjectType =
  | 'building_low' | 'building_mid' | 'building_high'
  | 'road_segment' | 'intersection'
  | 'park' | 'tree' | 'water'
  | 'power_plant_coal' | 'power_plant_solar' | 'wind_turbine'
  | 'factory' | 'transit_station'
  | 'landfill' | 'recycling_center';

interface LODLevel {
  distance: number;           // 카메라 거리 임계값
  geometryDetail: 'high' | 'medium' | 'low' | 'billboard';
  polyCount: number;          // 예상 폴리곤 수
}
```

---

## 5. Three.js 씬 아키텍처

### 5.1 씬 그래프 구조

```
Scene (THREE.Scene)
│
├── Lights
│   ├── AmbientLight (강도: 대기질 연동)
│   ├── DirectionalLight (태양, 그림자 캐스팅)
│   └── HemisphereLight (하늘색/지면색 환경광)
│
├── Environment
│   ├── SkyDome (ShaderMaterial, 대기질 기반 색상 그라데이션)
│   ├── Fog (FogExp2, PM2.5 기반 밀도)
│   └── Ground (평면 지형, 녹지율 기반 텍스처 블렌딩)
│
├── CityGroup (THREE.Group)
│   ├── BuildingGroup (InstancedMesh[] - 유형별 인스턴싱)
│   │   ├── LowRiseInstances   (1-4층 건물)
│   │   ├── MidRiseInstances   (5-15층 건물)
│   │   └── HighRiseInstances  (16층+ 건물)
│   │
│   ├── RoadGroup
│   │   ├── GridRoadMesh    (격자형 도로)
│   │   ├── RadialRoadMesh  (방사형 도로)
│   │   └── HybridRoadMesh  (혼합형 도로)
│   │
│   ├── GreenGroup
│   │   ├── ParkInstances    (공원)
│   │   ├── TreeInstances    (가로수, InstancedMesh)
│   │   └── WaterBodies      (하천/호수)
│   │
│   └── InfraGroup
│       ├── PowerPlants[]    (발전소)
│       ├── WasteFacilities[] (폐기물 시설)
│       └── TransitNodes[]   (교통 노드)
│
├── DynamicGroup
│   ├── VehicleSystem (차량 애니메이션, InstancedMesh)
│   ├── PedestrianSystem (보행자 애니메이션)
│   └── ParticleSystem
│       ├── SmokeParticles   (굴뚝 연기)
│       ├── LeafParticles    (녹지 나뭇잎)
│       ├── EnergyParticles  (태양광 에너지 흐름)
│       └── DataParticles    (BEMS 데이터 흐름)
│
└── PostProcessing
    ├── BloomEffect (에너지 글로우)
    ├── SSAOEffect  (공간감)
    └── ColorGrading (환경 분위기)
```

### 5.2 오브젝트 풀링 및 메모리 최적화

```
전략 1: InstancedMesh (동일 지오메트리 배치 렌더링)
─────────────────────────────────────────────────
건물 유형 3종 x 재질 4종 = 최대 12개 InstancedMesh
각 InstancedMesh에 최대 500개 인스턴스 = 6,000 건물
단일 드로우콜로 수백 개 렌더링 → GPU 부하 최소화

전략 2: 오브젝트 풀링 (Object Pool)
─────────────────────────────────────────────────
BuildingPool: 사전 할당 1000개 → show/hide 토글
TreePool: 사전 할당 2000개
VehiclePool: 사전 할당 200개
ParticlePool: GPU 파티클 시스템 (최대 10,000)

전략 3: 텍스처 아틀라스
─────────────────────────────────────────────────
건물 텍스처: 1개 아틀라스 (2048x2048)에 모든 재질 통합
  - concrete, wood, glass, eco, aged, solar_panel
도로 텍스처: 1개 아틀라스
자연 텍스처: 1개 아틀라스
총 텍스처 메모리: < 50MB 목표

전략 4: Geometry 최적화
─────────────────────────────────────────────────
건물: BufferGeometry + 인덱스 공유
도로: ExtrudeGeometry 대신 평면 + 높이맵
나무: Billboard (원거리) + Low-poly mesh (근거리)
```

### 5.3 LOD (Level of Detail) 전략

```
카메라 거리 기반 3단계 LOD:

┌──────────────────────────────────────────────────────┐
│ 거리         │ LOD  │ 폴리곤  │ 텍스처  │ 효과       │
├──────────────┼──────┼─────────┼─────────┼────────────│
│ 0 ~ 50m     │ High │ 500~2K  │ 512px  │ 그림자, AO │
│ 50 ~ 200m   │ Med  │ 100~500 │ 256px  │ 기본 셰이딩│
│ 200m+       │ Low  │ 20~50   │ 128px  │ 단색/빌보드│
└──────────────────────────────────────────────────────┘

구현: R3F <Detailed> 컴포넌트 또는 Three.js LOD 클래스
자동 전환: 카메라 위치 기반 프레임당 검사
```

### 5.4 상태 변화 -> 3D 반응 이벤트 버스

```typescript
// ==========================================
// src/scene/event-bus.ts
// ==========================================

/** 파라미터 변경이 3D 씬에 전파되는 이벤트 시스템 */
type SceneEventType =
  | 'sky:update'              // 하늘색/안개 변경
  | 'buildings:restructure'   // 건물 배치/유형 변경 (무거움, debounce)
  | 'buildings:material'      // 건물 재질 변경
  | 'buildings:overlay'       // 그린루프/BIPV/노후화 오버레이
  | 'buildings:glow'          // BEMS 글로우
  | 'roads:restructure'       // 도로망 유형 변경 (무거움)
  | 'roads:traffic'           // 교통량/색상 변경 (경량)
  | 'vegetation:update'       // 녹지/나무 밀도
  | 'particles:update'        // 파티클 시스템 변경
  | 'water:update'            // 수질/색상 변경
  | 'infra:update'            // 발전소/시설 가시성
  | 'transition:animate';     // 시나리오 전환 애니메이션

interface SceneEvent {
  type: SceneEventType;
  payload: Record<string, unknown>;
  priority: 'immediate' | 'normal' | 'deferred';
  // immediate: 이번 프레임 즉시 적용 (색상, 수치)
  // normal: 다음 프레임 적용 (인스턴스 업데이트)
  // deferred: 300ms 뒤 적용 (구조 재생성)
}
```

**이벤트 우선순위별 처리**:

| 우선순위 | 처리 시점 | 사용 대상 | 예상 시간 |
|---------|----------|----------|----------|
| immediate | 현재 프레임 | 하늘색, 안개, 글로우 | < 1ms |
| normal | 다음 프레임 | 인스턴스 행렬, 텍스처 | < 5ms |
| deferred | 300ms debounce | 도로망 재생성, 건물 재배치 | < 50ms |

---

## 6. 파일/폴더 구조

```
city-simulator/
│
├── public/                          # 정적 에셋 (빌드 후 그대로 복사)
│   ├── models/                      # 3D 모델 (GLB/GLTF)
│   │   ├── buildings/               # 건물 모델 (유형별)
│   │   ├── infrastructure/          # 발전소, 공장, 교통
│   │   ├── nature/                  # 나무, 공원
│   │   └── vehicles/               # 차량
│   ├── textures/                    # 텍스처 아틀라스
│   │   ├── building-atlas.webp
│   │   ├── road-atlas.webp
│   │   └── nature-atlas.webp
│   └── favicon.ico
│
├── src/
│   ├── main.tsx                     # 앱 엔트리포인트
│   ├── App.tsx                      # 루트 컴포넌트 + 레이아웃
│   │
│   ├── engine/                      # 시뮬레이션 계산 엔진
│   │   ├── simulation.worker.ts     # Web Worker 엔트리
│   │   ├── SimulationEngine.ts      # 메인 계산 오케스트레이터
│   │   ├── UrbanCalculator.ts       # 도시공학 KPI 계산
│   │   ├── ArchCalculator.ts        # 건축공학 KPI 계산
│   │   ├── EnvCalculator.ts         # 환경공학 KPI 계산
│   │   ├── CrossDomainAggregator.ts # 도메인 간 연산, 종합 점수
│   │   ├── VisualMapper.ts          # 파라미터 → 시각 상태 매핑
│   │   ├── DependencyGraph.ts       # 변수 의존성 그래프 + 위상 정렬
│   │   └── constants.ts             # 계수, 벤치마크, 임계값
│   │
│   ├── scene/                       # Three.js 씬 관리
│   │   ├── CityScene.tsx            # R3F Canvas 루트
│   │   ├── CameraController.tsx     # 카메라 조작 (자동회전 + 인터랙션)
│   │   ├── Lighting.tsx             # 조명 시스템
│   │   ├── SkyDome.tsx              # 하늘 셰이더
│   │   ├── Terrain.tsx              # 지형 베이스
│   │   ├── buildings/
│   │   │   ├── BuildingSystem.tsx   # 건물 인스턴싱 매니저
│   │   │   ├── BuildingMaterials.ts # 재질 정의
│   │   │   └── BuildingOverlays.tsx # 그린루프/BIPV/노후화 오버레이
│   │   ├── roads/
│   │   │   ├── RoadSystem.tsx       # 도로망 생성기
│   │   │   └── TrafficSystem.tsx    # 차량 흐름 애니메이션
│   │   ├── nature/
│   │   │   ├── GreenSpaces.tsx      # 공원/녹지 인스턴싱
│   │   │   ├── TreeSystem.tsx       # 가로수 (LOD + Billboard)
│   │   │   └── WaterSystem.tsx      # 하천/호수 셰이더
│   │   ├── infrastructure/
│   │   │   ├── PowerPlants.tsx      # 발전소 시각화
│   │   │   ├── WasteFacilities.tsx  # 폐기물 시설
│   │   │   └── TransitStations.tsx  # 교통 노드
│   │   ├── effects/
│   │   │   ├── ParticleSystem.tsx   # GPU 파티클 (연기, 나뭇잎, 에너지)
│   │   │   ├── PostProcessing.tsx   # Bloom, SSAO, 색보정
│   │   │   └── TransitionEffect.tsx # 시나리오 전환 애니메이션
│   │   └── event-bus.ts             # 씬 이벤트 버스
│   │
│   ├── components/                  # React UI 컴포넌트
│   │   ├── layout/
│   │   │   ├── Layout.tsx           # 3분할 레이아웃
│   │   │   └── ViewModeToggle.tsx   # 지상뷰/공중뷰 전환
│   │   ├── controls/
│   │   │   ├── ControlPanel.tsx     # 조작 패널 컨테이너
│   │   │   ├── DomainTabs.tsx       # 도메인 탭 전환
│   │   │   ├── UrbanControls.tsx    # 도시공학 조작 UI
│   │   │   ├── ArchControls.tsx     # 건축공학 조작 UI
│   │   │   ├── EnvControls.tsx      # 환경공학 조작 UI
│   │   │   ├── OverviewControls.tsx # 종합/시나리오 선택
│   │   │   ├── ParameterSlider.tsx  # 재사용 슬라이더
│   │   │   ├── ParameterButtonGroup.tsx # 재사용 버튼 그룹
│   │   │   ├── LinkedSliderGroup.tsx    # 합계 100% 슬라이더
│   │   │   └── ScenarioPresetSelector.tsx # 프리셋 선택기
│   │   ├── dashboard/
│   │   │   ├── Dashboard.tsx        # 대시보드 컨테이너
│   │   │   ├── TotalCityScore.tsx   # 종합 점수 원형 게이지
│   │   │   ├── DomainScoreCard.tsx  # 도메인 점수 카드
│   │   │   ├── KPIRadarChart.tsx    # 레이더 차트
│   │   │   ├── KPIBarMetrics.tsx    # 개별 KPI 바
│   │   │   ├── EventFeed.tsx        # 이벤트/경고 피드
│   │   │   └── NarrativePanel.tsx   # 시나리오 내러티브
│   │   └── overlay/
│   │       ├── OnboardingOverlay.tsx     # 사용법 안내
│   │       └── ScenarioTransition.tsx    # 시나리오 전환 UI
│   │
│   ├── store/                       # Zustand 상태 관리
│   │   ├── simulationStore.ts       # 메인 스토어 (파라미터 + KPI)
│   │   ├── uiStore.ts              # UI 상태 (탭, 오버레이, 뷰 모드)
│   │   └── workerBridge.ts          # Web Worker 통신 브릿지
│   │
│   ├── data/                        # 시나리오 & 수식 데이터 (JSON)
│   │   ├── scenarios/
│   │   │   ├── urban-scenarios.json       # 도시공학 시나리오 5개
│   │   │   ├── architecture-scenarios.json # 건축공학 시나리오 5개
│   │   │   └── environment-scenarios.json  # 환경공학 시나리오 4개
│   │   ├── defaults.json            # 기본 파라미터 값
│   │   ├── coefficients.json        # IPCC 배출계수 등 외부 상수
│   │   └── benchmarks.json          # 레퍼런스 도시 벤치마크
│   │
│   ├── types/                       # TypeScript 타입 정의
│   │   ├── simulation.ts            # SimulationState
│   │   ├── parameters.ts            # CityParameters (24개 변수)
│   │   ├── metrics.ts               # CityMetrics (KPI)
│   │   ├── visuals.ts               # VisualState (3D 상태)
│   │   ├── objects.ts               # CityObject (3D 메타데이터)
│   │   └── scenarios.ts             # ScenarioPreset
│   │
│   ├── hooks/                       # 커스텀 React Hooks
│   │   ├── useSimulation.ts         # 시뮬레이션 조작 훅
│   │   ├── useKPIMetrics.ts         # KPI 구독 훅
│   │   └── useScenario.ts           # 시나리오 전환 훅
│   │
│   └── utils/                       # 유틸리티
│       ├── math.ts                  # 수학 유틸 (클램프, 보간, 정규화)
│       ├── color.ts                 # 색상 보간 (대기질 → 하늘색)
│       └── animation.ts            # 이징, 트윈 유틸
│
├── docs/                            # 문서
│   ├── 01-planning/                 # 기획 문서 (3개)
│   └── 02-design/                   # 설계 문서
│       └── system-architecture.md   # (이 파일)
│
├── index.html                       # SPA 엔트리 HTML
├── vite.config.ts                   # Vite 설정
├── tsconfig.json                    # TypeScript 설정
├── tailwind.config.ts               # Tailwind 설정
├── package.json
└── CLAUDE.md                        # AI 개발 컨텍스트
```

---

## 7. 성능 목표 및 최적화 전략

### 7.1 성능 목표

| 지표 | 목표 | 측정 방법 |
|------|------|----------|
| 3D 렌더링 FPS | >= 60fps | `requestAnimationFrame` 기반 측정 |
| 변수 변경 -> UI 반응 | < 50ms | 슬라이더 입력 ~ 대시보드 숫자 갱신 |
| 변수 변경 -> 3D 반응 | < 200ms | 슬라이더 입력 ~ 3D 씬 시각 변화 |
| 시나리오 전환 | < 500ms | 프리셋 클릭 ~ 전체 씬 갱신 |
| 초기 로드 | < 3s | 키오스크 로컬 SSD 기준 |
| 번들 크기 (gzip) | < 5MB | JS + CSS + 3D 에셋 제외 |
| 3D 에셋 총 크기 | < 30MB | GLB + 텍스처 합산 |
| 메모리 사용 | < 512MB | 키오스크 하드웨어 기준 |

### 7.2 최적화 전략 요약

```
┌─────────────────────────────────────────────────────────────────┐
│  계층        │ 최적화 기법                │ 효과                │
├──────────────┼────────────────────────────┼─────────────────────┤
│  연산        │ Web Worker 분리            │ UI 프레임 드롭 방지  │
│              │ Dirty Flag + 위상 정렬     │ 불필요 재계산 방지   │
│              │ 시나리오 결과 사전 캐시     │ 프리셋 즉시 로드     │
├──────────────┼────────────────────────────┼─────────────────────┤
│  3D 렌더링   │ InstancedMesh              │ 드로우콜 90% 감소   │
│              │ LOD 3단계                  │ GPU 부하 50% 감소   │
│              │ 텍스처 아틀라스            │ 텍스처 바인딩 최소화 │
│              │ 오브젝트 풀링              │ GC 스파이크 방지     │
│              │ Frustum Culling (내장)     │ 보이지 않는 것 생략  │
├──────────────┼────────────────────────────┼─────────────────────┤
│  React       │ Zustand selector           │ 최소 리렌더링        │
│              │ React.memo + useMemo       │ 불필요 렌더 방지     │
│              │ 가상화 (대시보드 이벤트)    │ DOM 노드 최소화      │
├──────────────┼────────────────────────────┼─────────────────────┤
│  네트워크    │ 오프라인 SPA               │ 네트워크 의존성 제로  │
│              │ 에셋 사전 번들링            │ HTTP 요청 불필요     │
│              │ WebP/KTX2 텍스처 압축       │ 에셋 크기 50% 감소   │
└─────────────────────────────────────────────────────────────────┘
```

---

## 8. 배포 및 운영 아키텍처

### 8.1 키오스크 배포 구조

```
과학관 키오스크 PC
├── nginx (또는 simple HTTP server)
│   └── /var/www/city-simulator/
│       ├── index.html
│       ├── assets/          # JS, CSS (Vite 빌드 결과)
│       └── models/          # 3D 에셋
│
├── Chromium (키오스크 모드)
│   └── --kiosk --disable-translate --no-first-run
│       http://localhost:8080
│
└── 자동 시작 스크립트
    ├── 부팅 시 nginx 시작
    └── 부팅 시 Chromium 키오스크 모드 실행
```

### 8.2 유지보수 포인트

| 수정 대상 | 수정 파일 | 수정 난이도 |
|----------|----------|-----------|
| 시나리오 추가/수정 | `src/data/scenarios/*.json` | 낮음 (JSON 편집) |
| KPI 계수 변경 | `src/data/coefficients.json` | 낮음 (JSON 편집) |
| 기본값 변경 | `src/data/defaults.json` | 낮음 (JSON 편집) |
| 수식 변경 | `src/engine/*Calculator.ts` | 중간 (TypeScript) |
| 3D 모델 교체 | `public/models/*.glb` | 낮음 (파일 교체) |
| UI 텍스트 수정 | `src/components/**/*.tsx` | 중간 (JSX) |
| 새 변수 추가 | `types/` + `engine/` + `components/` | 높음 |

---

## 9. 아키텍처 다이어그램 (종합)

```mermaid
graph TB
    subgraph UserInput [사용자 입력]
        S[슬라이더/버튼 조작]
        P[시나리오 프리셋 선택]
    end

    subgraph ReactUI [React UI Layer]
        CP[ControlPanel]
        DB[Dashboard]
        OV[Overlay]
    end

    subgraph StateManagement [Zustand Store]
        PS[Parameter State]
        KS[KPI State]
        VS[Visual State]
        US[UI State]
    end

    subgraph WorkerThread [Web Worker]
        SE[SimulationEngine]
        UC[UrbanCalculator]
        AC[ArchCalculator]
        EC[EnvCalculator]
        CDA[CrossDomainAggregator]
        VM[VisualMapper]
    end

    subgraph ThreeJS [Three.js Scene - R3F]
        CS[CityScene Canvas]
        BS[BuildingSystem]
        RS[RoadSystem]
        GS[GreenSpaces]
        PS2[ParticleSystem]
        FX[PostProcessing]
    end

    subgraph Data [Data Layer - JSON]
        SC[Scenarios]
        CO[Coefficients]
        DF[Defaults]
    end

    S --> CP
    P --> CP
    CP --> PS
    PS -->|postMessage| SE
    SE --> UC
    SE --> AC
    SE --> EC
    UC --> CDA
    AC --> CDA
    EC --> CDA
    CDA --> VM
    SE -->|postMessage results| KS
    VM -->|postMessage visuals| VS
    KS --> DB
    VS --> CS
    CS --> BS
    CS --> RS
    CS --> GS
    CS --> PS2
    CS --> FX
    Data -.->|load| SE
```

---

## 10. 리스크 및 대안

| 리스크 | 영향도 | 대안 |
|--------|--------|------|
| 3D 모델 제작 리소스 부족 | 높음 | Procedural 생성 (BoxGeometry 조합) + Sketchfab 에셋 활용 |
| 24개 변수 연산 복잡도 | 중간 | Dirty Flag로 부분 재계산, Worker 분리 |
| 키오스크 GPU 성능 부족 | 중간 | LOD 단계 조정, 포스트프로세싱 OFF 옵션 |
| 텍스처/모델 로딩 지연 | 낮음 | 로컬 SSD, 사전 로딩, 스플래시 스크린 |
| 관람객 인터랙션 반복에 의한 메모리 누수 | 중간 | 오브젝트 풀링, 정기 GC, 30분 자동 리셋 |

---

## 11. 구현 우선순위 (Phase)

### Phase 1: Core (Day 1-3)
- [ ] Vite + React + TypeScript 프로젝트 셋업
- [ ] TypeScript 타입 정의 (types/)
- [ ] Zustand 스토어 + Web Worker 브릿지
- [ ] SimulationEngine 3개 도메인 Calculator 구현
- [ ] 기본 R3F 씬 (지형 + 박스 건물 + 하늘)

### Phase 2: UI + Interaction (Day 4-5)
- [ ] ControlPanel (슬라이더, 버튼, 탭)
- [ ] Dashboard (점수 게이지, KPI 차트)
- [ ] LinkedSliderGroup (합계 100% 제약)
- [ ] 시나리오 프리셋 시스템

### Phase 3: 3D Polish (Day 6-7)
- [ ] InstancedMesh 건물 시스템 (유형/재질별)
- [ ] 도로망 생성기 (3종)
- [ ] 파티클 시스템 (연기, 에너지 흐름)
- [ ] 하늘/안개/수질 셰이더
- [ ] LOD + 텍스처 아틀라스

### Phase 4: QA + Deploy (Day 8-10)
- [ ] 시뮬레이션 수식 단위 테스트 (Vitest)
- [ ] 키오스크 전체 시나리오 QA
- [ ] 성능 프로파일링 + 최적화
- [ ] 키오스크 배포 패키지 생성
- [ ] 자동 리셋 + 에러 복구 로직
