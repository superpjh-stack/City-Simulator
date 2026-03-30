# City Simulator - 데이터 시각화 & 대시보드 설계서

> **Summary**: City Simulator 실시간 지표 패널, 차트, 대시보드 완전 명세
>
> **Project**: City Simulator (과학관 전시용)
> **Author**: Frontend Architect / Data Visualization Designer
> **Date**: 2026-03-30
> **Status**: Design Draft
>
> **Related Documents**:
> - 도시공학 기획서: `docs/01-planning/urban-engineering-plan.md`
> - 건축공학 기획서: `docs/01-planning/architectural-engineering-plan.md`
> - 환경공학 기획서: `docs/01-planning/environmental-engineering-plan.md`

---

## 목차

1. [색상 시스템 (Design Tokens)](#1-색상-시스템-design-tokens)
2. [컴포넌트 계층 구조](#2-컴포넌트-계층-구조)
3. [종합 도시 점수 대시보드](#3-종합-도시-점수-대시보드)
4. [도메인별 지표 패널](#4-도메인별-지표-패널)
5. [비교 분석 뷰](#5-비교-분석-뷰)
6. [실시간 이벤트 피드](#6-실시간-이벤트-피드)
7. [차트 라이브러리 선택 및 기술 명세](#7-차트-라이브러리-선택-및-기술-명세)
8. [애니메이션 전략](#8-애니메이션-전략)
9. [반응형 레이아웃 (55인치 터치스크린)](#9-반응형-레이아웃-55인치-터치스크린)
10. [JSON 스키마 명세](#10-json-스키마-명세)

---

## 1. 색상 시스템 (Design Tokens)

### 1.1 도메인별 브랜드 색상

각 공학 도메인은 고유한 색상 팔레트를 가집니다. 동일한 채도-명도 체계를 유지하여 UI 일관성을 확보합니다.

```json
{
  "domain": {
    "urban": {
      "name": "도시공학",
      "primary": "#2563EB",
      "light": "#DBEAFE",
      "dark": "#1E3A8A",
      "accent": "#60A5FA",
      "muted": "#93C5FD"
    },
    "architecture": {
      "name": "건축공학",
      "primary": "#EA580C",
      "light": "#FED7AA",
      "dark": "#7C2D12",
      "accent": "#FB923C",
      "muted": "#FDBA74"
    },
    "environment": {
      "name": "환경공학",
      "primary": "#16A34A",
      "light": "#DCFCE7",
      "dark": "#14532D",
      "accent": "#4ADE80",
      "muted": "#86EFAC"
    },
    "economy": {
      "name": "경제활력",
      "primary": "#CA8A04",
      "light": "#FEF9C3",
      "dark": "#713F12",
      "accent": "#FACC15",
      "muted": "#FDE047"
    },
    "smart": {
      "name": "스마트도시",
      "primary": "#7C3AED",
      "light": "#EDE9FE",
      "dark": "#3B0764",
      "accent": "#A78BFA",
      "muted": "#C4B5FD"
    }
  }
}
```

### 1.2 상태(State) 색상 토큰

KPI 등급, AQI, 에너지 등급 등 상태 표시에 공통으로 쓰이는 시맨틱 팔레트입니다.

```json
{
  "status": {
    "excellent": { "bg": "#052E16", "fg": "#4ADE80", "label": "최우수/A+" },
    "good":      { "bg": "#14532D", "fg": "#86EFAC", "label": "우수/A"   },
    "fair":      { "bg": "#365314", "fg": "#BEF264", "label": "양호/B"   },
    "average":   { "bg": "#713F12", "fg": "#FDE047", "label": "보통/C"   },
    "poor":      { "bg": "#7C2D12", "fg": "#FB923C", "label": "미흡/D"   },
    "critical":  { "bg": "#450A0A", "fg": "#F87171", "label": "위기/F"   }
  },
  "aqi": {
    "good":       "#22C55E",
    "moderate":   "#EAB308",
    "sensitive":  "#F97316",
    "unhealthy":  "#EF4444",
    "very_bad":   "#A855F7",
    "hazardous":  "#7F1D1D"
  },
  "energy_grade": {
    "1ppp": "#0EA5E9",
    "1pp":  "#22C55E",
    "1p":   "#84CC16",
    "1":    "#A3E635",
    "2":    "#EAB308",
    "3":    "#F97316",
    "4":    "#EF4444",
    "5":    "#991B1B"
  }
}
```

### 1.3 기반 UI 토큰

```json
{
  "base": {
    "background": {
      "primary":   "#0A0F1E",
      "secondary": "#0F172A",
      "panel":     "#111827",
      "card":      "#1F2937",
      "overlay":   "rgba(0,0,0,0.7)"
    },
    "text": {
      "primary":   "#F9FAFB",
      "secondary": "#9CA3AF",
      "muted":     "#4B5563",
      "inverse":   "#111827"
    },
    "border": {
      "default":   "#374151",
      "subtle":    "#1F2937",
      "highlight": "#4B5563"
    },
    "grid": {
      "line":      "rgba(255,255,255,0.05)",
      "tick":      "rgba(255,255,255,0.1)"
    }
  },
  "animation": {
    "duration": {
      "fast":   "150ms",
      "normal": "300ms",
      "slow":   "600ms",
      "pulse":  "2000ms"
    },
    "easing": {
      "bounce": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      "smooth": "cubic-bezier(0.4, 0, 0.2, 1)",
      "spring": "cubic-bezier(0.175, 0.885, 0.32, 1.275)"
    }
  }
}
```

---

## 2. 컴포넌트 계층 구조

### 2.1 전체 아키텍처

```
CityDashboard (루트)
├── CityScorePanel          ← 종합 점수 + 등급 게이지
│   ├── MainGauge           ← 반원형 아크 게이지 (0~100)
│   ├── GradeDisplay        ← 등급 문자 (F~A+)
│   ├── DomainRadarChart    ← 5개 도메인 레이더
│   ├── ScoreCounter        ← 숫자 카운터 애니메이션
│   └── ParticleEffect      ← A등급 달성 축하 이펙트
│
├── DomainPanelGrid         ← 3개 도메인 패널 그리드
│   ├── UrbanPanel          ← 도시공학 패널 (파란)
│   │   ├── TransitGaugeBar       ← 대중교통 분담률
│   │   ├── WalkTimeHeatmap       ← 보행 이동시간 히트맵
│   │   ├── LandUsePieChart       ← 토지이용 파이차트
│   │   └── FifteenMinCoverageMap ← 15분 생활권 커버리지
│   │
│   ├── ArchitecturePanel   ← 건축공학 패널 (주황)
│   │   ├── EnergyBarChart        ← 건물 에너지 소비 바 차트
│   │   ├── CarbonProgressBar     ← 탄소중립 달성도
│   │   ├── EnergyGradeStack      ← 에너지 등급 분포 스택 바
│   │   └── BIPVLiveMetric        ← BIPV 발전량 실시간 수치
│   │
│   └── EnvironmentPanel    ← 환경공학 패널 (초록)
│       ├── AQIGauge              ← AQI 원형 게이지
│       ├── CO2LineChart          ← CO2 배출 라인 차트
│       ├── EnergyMixDonut        ← 에너지 믹스 도넛 차트
│       └── HeatIslandHeatmap     ← 도시 열섬 히트맵
│
├── ComparisonView          ← 비교 분석 뷰
│   ├── ScenarioBarComparison    ← A vs B 나란히 바 차트
│   ├── SeoulDiffDisplay         ← 현재 서울과 차이
│   └── HistoricalTimeline       ← 1970→2050 타임라인
│
└── EventFeed               ← 실시간 이벤트 피드
    ├── EventCard                ← 개별 알림 카드
    ├── BenchmarkBadge           ← 국제 도시 벤치마크 뱃지
    └── ImpactMessage            ← 직관적 영향 메시지
```

### 2.2 Props 인터페이스 정의

```typescript
// types/dashboard.types.ts

export interface CityScore {
  total: number;           // 0~100
  grade: Grade;            // "F" | "D" | "C" | "B" | "A" | "A+"
  domains: {
    urban: number;         // 교통효율 0~100
    environment: number;   // 환경지수 0~100
    livability: number;    // 생활편의 0~100
    economy: number;       // 경제활력 0~100
    energy: number;        // 에너지효율 0~100
  };
  timestamp: number;       // Unix ms
}

export type Grade = "F" | "D" | "C" | "B" | "A" | "A+";

export interface UrbanMetrics {
  transitShare: number;          // 대중교통 분담률 % (0~100)
  walkTimeMatrix: number[][];    // 15x15 격자, 분 단위
  landUse: {
    residential: number;         // %
    commercial: number;
    industrial: number;
    green: number;
  };
  fifteenMinCoverage: number;    // % (0~100)
}

export interface ArchitectureMetrics {
  energyConsumption: {
    current: number;             // kWh/m²/년
    target: number;              // 목표선
    breakdown: EnergyByType[];
  };
  carbonNeutralProgress: number; // % (0~100)
  energyGradeDistribution: {
    grade: string;
    count: number;
    percentage: number;
  }[];
  bipvGeneration: number;        // kWh 실시간
}

export interface EnvironmentMetrics {
  aqi: number;                   // 0~500
  aqiCategory: AQICategory;
  co2History: TimeSeriesPoint[]; // 시계열
  energyMix: {
    fossil: number;              // %
    renewable: number;
    nuclear: number;
    breakdown: EnergySource[];
  };
  heatIslandMatrix: number[][];  // 온도 격자 (°C)
}

export type AQICategory =
  | "good" | "moderate" | "sensitive" | "unhealthy" | "very_bad" | "hazardous";

export interface TimeSeriesPoint {
  timestamp: number;
  value: number;
}

export interface EnergyByType {
  type: string;
  value: number;
  color: string;
}

export interface EnergySource {
  name: string;
  percentage: number;
  co2Factor: number;  // gCO2eq/kWh
}

export interface ComparisonData {
  scenarioA: Partial<CityScore>;
  scenarioB: Partial<CityScore>;
  seoulBaseline: Partial<CityScore>;
  historicalPoints: {
    year: number;
    score: CityScore;
    label: string;
  }[];
}

export interface EventItem {
  id: string;
  timestamp: number;
  type: "improvement" | "warning" | "achievement" | "benchmark";
  domain: "urban" | "architecture" | "environment" | "economy" | "smart";
  title: string;
  message: string;
  impact: string;           // "CO2 연간 15만톤 감소"
  benchmark?: {
    city: string;           // "코펜하겐"
    value: string;
  };
}
```

---

## 3. 종합 도시 점수 대시보드

### 3.1 메인 게이지 (City Score Gauge)

반원형 SVG 아크 게이지. 0~100점, F~A+ 등급 표시.

#### 시각 명세

```
         A+
      A     A+
   B
  C      72
   D   [점수]
    F  [등급: B]
         |
  [■■■■■■■■■□□]
  0              100
```

#### 색상 그라데이션 규칙

```
0~19점  → 빨강   (#DC2626) → 등급 F
20~39점 → 주황   (#EA580C) → 등급 D
40~59점 → 노랑   (#CA8A04) → 등급 C
60~79점 → 연두   (#65A30D) → 등급 B
80~94점 → 초록   (#16A34A) → 등급 A
95~100점 → 청록  (#0891B2) → 등급 A+
```

#### JSON 스키마

```json
{
  "component": "MainGauge",
  "type": "semi-arc",
  "config": {
    "min": 0,
    "max": 100,
    "startAngle": -135,
    "endAngle": 135,
    "arcWidth": 20,
    "innerRadius": 120,
    "outerRadius": 140,
    "backgroundColor": "#1F2937",
    "needle": {
      "enabled": true,
      "color": "#F9FAFB",
      "length": 100
    },
    "ticks": {
      "count": 11,
      "color": "#4B5563",
      "labels": [0, 20, 40, 60, 80, 100]
    },
    "gradient": [
      { "stop": 0,    "color": "#DC2626" },
      { "stop": 0.2,  "color": "#EA580C" },
      { "stop": 0.4,  "color": "#CA8A04" },
      { "stop": 0.6,  "color": "#65A30D" },
      { "stop": 0.8,  "color": "#16A34A" },
      { "stop": 1.0,  "color": "#0891B2" }
    ],
    "animation": {
      "duration": 800,
      "easing": "cubic-bezier(0.4, 0, 0.2, 1)"
    }
  }
}
```

### 3.2 도메인 레이더 차트

5개 도메인(교통/건축/환경/경제/스마트)을 정오각형으로 배치한 레이더 차트.

#### JSON 스키마

```json
{
  "component": "DomainRadarChart",
  "type": "radar",
  "config": {
    "dimensions": [
      { "key": "urban",       "label": "교통효율",   "color": "#2563EB", "max": 100 },
      { "key": "environment", "label": "환경지수",   "color": "#16A34A", "max": 100 },
      { "key": "livability",  "label": "생활편의",   "color": "#7C3AED", "max": 100 },
      { "key": "economy",     "label": "경제활력",   "color": "#CA8A04", "max": 100 },
      { "key": "energy",      "label": "에너지효율", "color": "#EA580C", "max": 100 }
    ],
    "polygon": {
      "fill": "rgba(37, 99, 235, 0.15)",
      "stroke": "#2563EB",
      "strokeWidth": 2
    },
    "grid": {
      "levels": 5,
      "color": "rgba(255,255,255,0.08)",
      "labelColor": "#6B7280"
    },
    "dots": {
      "radius": 5,
      "fill": "#FFFFFF",
      "stroke": "#2563EB"
    },
    "tooltip": {
      "enabled": true,
      "format": "{label}: {value}점"
    },
    "animation": {
      "enter": "scale-in",
      "duration": 600
    }
  }
}
```

### 3.3 점수 카운터 애니메이션

점수 변경 시 현재 값에서 목표 값까지 숫자가 롤링되는 애니메이션.

#### 구현 전략

```typescript
// hooks/useAnimatedCounter.ts
interface UseAnimatedCounterOptions {
  from: number;
  to: number;
  duration?: number;     // ms, 기본 800
  easing?: (t: number) => number;
  onComplete?: () => void;
}

// easing: easeOutCubic = t => 1 - Math.pow(1 - t, 3)
// requestAnimationFrame 기반 - setTimeout 대신 사용
```

#### 등급 변화 판정 로직

```
이전 등급 → 새 등급 확인
  동일 → 일반 카운터 애니메이션만 실행
  상승 → 카운터 + 등급 문자 플립 애니메이션 + 도메인 색상 펄스
  A 달성 (80점 이상) → 파티클 이펙트 트리거
  A+ 달성 (95점 이상) → 풀스크린 파티클 + 사운드 큐
```

### 3.4 A등급 파티클 축하 이펙트

```json
{
  "component": "ParticleEffect",
  "config": {
    "trigger": "grade_achievement",
    "threshold": { "A": 80, "A+": 95 },
    "particles": {
      "count": 120,
      "colors": ["#F9FAFB", "#4ADE80", "#60A5FA", "#FACC15", "#A78BFA"],
      "shapes": ["circle", "star", "confetti"],
      "gravity": 0.3,
      "spread": 360,
      "startVelocity": 45,
      "decay": 0.92,
      "scalar": 1.2
    },
    "duration": 3000,
    "origin": { "x": 0.5, "y": 0.3 },
    "library": "canvas-confetti"
  }
}
```

---

## 4. 도메인별 지표 패널

### 4.1 도시공학 패널 (Urban Panel)

도메인 색상: 파란색 계열 (`#2563EB`)

#### 4.1.1 대중교통 분담률 게이지 바

현재 서울(65%), 목표(80%), WHO 기준선과 함께 표시.

```json
{
  "component": "TransitGaugeBar",
  "type": "horizontal-gauge",
  "config": {
    "min": 0,
    "max": 100,
    "unit": "%",
    "label": "대중교통 분담률",
    "color": "#2563EB",
    "benchmarks": [
      { "value": 65,  "label": "서울", "color": "#F59E0B" },
      { "value": 90,  "label": "도쿄", "color": "#10B981" },
      { "value": 10,  "label": "LA",   "color": "#EF4444" }
    ],
    "thresholds": [
      { "min": 0,  "max": 30, "color": "#EF4444", "label": "자동차 의존" },
      { "min": 30, "max": 60, "color": "#F59E0B", "label": "버스/BRT 주도" },
      { "min": 60, "max": 80, "color": "#84CC16", "label": "대중교통 우세" },
      { "min": 80, "max": 100,"color": "#22C55E", "label": "통합 대중교통" }
    ],
    "bar": {
      "height": 24,
      "borderRadius": 6,
      "animated": true,
      "showValue": true
    }
  }
}
```

#### 4.1.2 보행자 이동시간 히트맵

도시를 15×15 격자로 분할. 각 셀은 해당 구역에서 가장 가까운 생활 서비스(학교/병원/공원/마트)까지의 평균 도보 이동 시간(분)을 색상으로 표현.

```json
{
  "component": "WalkTimeHeatmap",
  "type": "grid-heatmap",
  "config": {
    "gridSize": { "rows": 15, "cols": 15 },
    "unit": "분",
    "label": "도보 이동시간 (최단 생활서비스)",
    "colorScale": {
      "type": "sequential",
      "domain": [0, 30],
      "range": ["#22C55E", "#FACC15", "#F97316", "#EF4444"],
      "nullColor": "#1F2937"
    },
    "cell": {
      "size": 28,
      "gap": 2,
      "borderRadius": 3
    },
    "tooltip": {
      "format": "{row},{col} 구역: 평균 {value}분"
    },
    "legend": {
      "position": "bottom",
      "labels": ["0분 (즉시)", "15분 (목표)", "30분 이상"]
    },
    "highlight": {
      "threshold15min": true,
      "highlightColor": "#FFFFFF",
      "highlightOpacity": 0.3
    }
  }
}
```

#### 4.1.3 토지이용 현황 파이차트

4개 토지 유형의 비율. 변수 변경 시 파이 조각이 실시간으로 회전하며 크기 변화.

```json
{
  "component": "LandUsePieChart",
  "type": "donut",
  "config": {
    "innerRadius": "55%",
    "outerRadius": "80%",
    "padAngle": 0.02,
    "label": "토지이용 현황",
    "segments": [
      { "key": "residential", "label": "주거",  "color": "#2563EB" },
      { "key": "commercial",  "label": "상업",  "color": "#F59E0B" },
      { "key": "industrial",  "label": "공업",  "color": "#6B7280" },
      { "key": "green",       "label": "녹지",  "color": "#16A34A" }
    ],
    "centerLabel": {
      "enabled": true,
      "primary": "토지 균형",
      "secondary": "혼합도 지수"
    },
    "tooltip": {
      "format": "{label}: {value}% ({formattedArea} km²)"
    },
    "animation": {
      "enter": "rotate-in",
      "update": "arc-tween",
      "duration": 500,
      "easing": "cubic-bezier(0.4, 0, 0.2, 1)"
    },
    "legend": {
      "position": "right",
      "fontSize": 13
    }
  }
}
```

#### 4.1.4 15분 생활권 커버리지 맵

원형 커버리지 표시. 도시 면적 대비 15분 생활권 충족 구역의 비율.

```json
{
  "component": "FifteenMinCoverageMap",
  "type": "coverage-gauge",
  "config": {
    "label": "15분 생활권 커버리지",
    "unit": "%",
    "target": 80,
    "benchmarks": [
      { "city": "파리",    "value": 80, "year": 2024 },
      { "city": "서울",    "value": 52, "year": 2024 },
      { "city": "암스테르담", "value": 71, "year": 2024 }
    ],
    "display": {
      "type": "arc-fill",
      "color": "#2563EB",
      "trackColor": "#1F2937",
      "showBenchmarkLines": true
    },
    "animation": {
      "duration": 700,
      "type": "arc-grow"
    }
  }
}
```

---

### 4.2 건축공학 패널 (Architecture Panel)

도메인 색상: 주황색 계열 (`#EA580C`)

#### 4.2.1 건물 에너지 소비량 바 차트 (목표선 포함)

건물 유형별(저층/중층/고층) 에너지 소비량과 목표 에너지 기준선을 함께 표시.

```json
{
  "component": "EnergyBarChart",
  "type": "grouped-bar",
  "config": {
    "label": "건물 에너지 소비량",
    "unit": "kWh/m²/년",
    "xAxis": {
      "categories": ["저층(1~4층)", "중층(5~15층)", "고층(16층+)", "평균"]
    },
    "yAxis": {
      "min": 0,
      "max": 250,
      "gridLines": true,
      "gridColor": "rgba(255,255,255,0.06)"
    },
    "series": [
      {
        "key": "current",
        "label": "현재 소비량",
        "color": "#EA580C"
      },
      {
        "key": "passive",
        "label": "패시브 하우스 기준",
        "color": "#FB923C",
        "opacity": 0.5
      }
    ],
    "referenceLine": {
      "value": 60,
      "label": "1+++ 등급 목표 (60 kWh)",
      "color": "#22C55E",
      "strokeDash": "6,3",
      "labelPosition": "right"
    },
    "bars": {
      "borderRadius": 4,
      "gap": 0.25
    },
    "tooltip": {
      "format": "{category} {series}: {value} kWh/m²/년"
    },
    "animation": {
      "type": "grow-up",
      "duration": 600,
      "stagger": 80
    }
  }
}
```

#### 4.2.2 탄소중립 달성도 프로그레스 바

```json
{
  "component": "CarbonProgressBar",
  "type": "stepped-progress",
  "config": {
    "label": "탄소중립 달성도",
    "unit": "%",
    "milestones": [
      { "value": 0,   "label": "현재 상태",    "color": "#6B7280" },
      { "value": 25,  "label": "감축 1단계",   "color": "#F97316" },
      { "value": 50,  "label": "감축 2단계",   "color": "#EAB308" },
      { "value": 75,  "label": "감축 3단계",   "color": "#84CC16" },
      { "value": 100, "label": "탄소중립 달성", "color": "#22C55E" }
    ],
    "bar": {
      "height": 32,
      "borderRadius": 8,
      "gradient": true,
      "gradientColors": ["#EA580C", "#EAB308", "#22C55E"]
    },
    "currentValueDisplay": {
      "showAbove": true,
      "format": "{value}% 달성",
      "animateOnChange": true
    },
    "animation": {
      "duration": 900,
      "easing": "cubic-bezier(0.34, 1.56, 0.64, 1)"
    }
  }
}
```

#### 4.2.3 에너지 등급 분포 스택 바

1+++~5등급까지 건물 분포 비율을 가로 스택 바로 표시.

```json
{
  "component": "EnergyGradeStackBar",
  "type": "stacked-bar-horizontal",
  "config": {
    "label": "에너지 등급 분포",
    "bar": {
      "height": 40,
      "borderRadius": 6
    },
    "segments": [
      { "key": "grade_1ppp", "label": "1+++",  "color": "#0EA5E9" },
      { "key": "grade_1pp",  "label": "1++",   "color": "#22C55E" },
      { "key": "grade_1p",   "label": "1+",    "color": "#84CC16" },
      { "key": "grade_1",    "label": "1등급", "color": "#A3E635" },
      { "key": "grade_2",    "label": "2등급", "color": "#EAB308" },
      { "key": "grade_3",    "label": "3등급", "color": "#F97316" },
      { "key": "grade_4",    "label": "4등급", "color": "#EF4444" },
      { "key": "grade_5",    "label": "5등급", "color": "#991B1B" }
    ],
    "tooltip": {
      "format": "{label}: {value}% ({count}동)"
    },
    "legend": {
      "position": "bottom",
      "columns": 4,
      "showColorSwatch": true
    },
    "animation": {
      "type": "slide-right",
      "duration": 700,
      "stagger": 50
    }
  }
}
```

#### 4.2.4 BIPV/태양광 발전량 실시간 수치

```json
{
  "component": "BIPVLiveMetric",
  "type": "live-metric-card",
  "config": {
    "label": "BIPV 실시간 발전량",
    "metrics": [
      {
        "key": "current_output",
        "label": "현재 출력",
        "unit": "MW",
        "color": "#FACC15",
        "icon": "solar-panel",
        "animate": true,
        "pulseOnChange": true
      },
      {
        "key": "daily_kwh",
        "label": "오늘 발전량",
        "unit": "MWh",
        "color": "#FB923C"
      },
      {
        "key": "co2_offset",
        "label": "CO2 상쇄",
        "unit": "tCO2",
        "color": "#4ADE80"
      },
      {
        "key": "coverage_rate",
        "label": "BIPV 적용률",
        "unit": "%",
        "color": "#EA580C"
      }
    ],
    "sparkline": {
      "enabled": true,
      "dataKey": "current_output",
      "height": 40,
      "color": "#FACC15",
      "fillOpacity": 0.2
    },
    "updateInterval": 2000,
    "animation": {
      "counter": true,
      "duration": 500
    }
  }
}
```

---

### 4.3 환경공학 패널 (Environment Panel)

도메인 색상: 초록색 계열 (`#16A34A`)

#### 4.3.1 AQI 대기질 원형 게이지

AQI 0~500 범위의 아크 게이지. 현재 단계에 따라 배경 색상이 변화.

```json
{
  "component": "AQIGauge",
  "type": "arc-gauge",
  "config": {
    "label": "대기질 지수 (AQI)",
    "min": 0,
    "max": 500,
    "arcWidth": 16,
    "innerRadius": 90,
    "segments": [
      { "min": 0,   "max": 50,  "color": "#22C55E", "label": "좋음",         "pm25": "0~12 μg/m³" },
      { "min": 50,  "max": 100, "color": "#EAB308", "label": "보통",         "pm25": "12~35 μg/m³" },
      { "min": 100, "max": 150, "color": "#F97316", "label": "민감군 주의",  "pm25": "35~55 μg/m³" },
      { "min": 150, "max": 200, "color": "#EF4444", "label": "나쁨",         "pm25": "55~150 μg/m³" },
      { "min": 200, "max": 300, "color": "#A855F7", "label": "매우 나쁨",   "pm25": "150~250 μg/m³" },
      { "min": 300, "max": 500, "color": "#7F1D1D", "label": "위험",         "pm25": "250+ μg/m³" }
    ],
    "centerDisplay": {
      "showValue": true,
      "showCategory": true,
      "categoryFontSize": 14,
      "valueFontSize": 36
    },
    "backgroundGlow": {
      "enabled": true,
      "matchSegmentColor": true,
      "blur": 40,
      "opacity": 0.25
    },
    "animation": {
      "duration": 600,
      "colorTransition": 400
    }
  }
}
```

#### 4.3.2 CO2 배출량 라인 차트 (시간 경과)

슬라이더 조작 시 CO2 값이 시계열로 기록되어 변화 추이를 보여줌.

```json
{
  "component": "CO2LineChart",
  "type": "line",
  "config": {
    "label": "CO2 배출량 추이",
    "unit": "만 tCO2/년",
    "xAxis": {
      "type": "time",
      "tickCount": 10,
      "format": "HH:mm:ss",
      "label": "시뮬레이션 경과 시간"
    },
    "yAxis": {
      "min": 0,
      "max": 600,
      "gridLines": true,
      "gridColor": "rgba(255,255,255,0.06)"
    },
    "series": [
      {
        "key": "total_co2",
        "label": "총 탄소배출량",
        "color": "#EF4444",
        "strokeWidth": 2.5,
        "fill": "gradient",
        "fillOpacity": 0.2
      }
    ],
    "referenceLine": {
      "value": 50,
      "label": "IPCC 1.5°C 목표치",
      "color": "#22C55E",
      "strokeDash": "8,4"
    },
    "points": {
      "radius": 4,
      "hoverRadius": 6
    },
    "tooltip": {
      "crosshair": true,
      "format": "{time}: {value}만 tCO2/년"
    },
    "maxDataPoints": 60,
    "animation": {
      "enter": "draw-line",
      "update": "shift-left",
      "duration": 300
    }
  }
}
```

#### 4.3.3 에너지 믹스 도넛 차트

화석/신재생/원자력 비율. 조작 시 파이 조각이 실시간 변화.

```json
{
  "component": "EnergyMixDonut",
  "type": "donut",
  "config": {
    "label": "에너지 믹스",
    "innerRadius": "50%",
    "outerRadius": "75%",
    "padAngle": 0.015,
    "segments": [
      { "key": "coal",    "label": "석탄",   "color": "#374151", "co2Factor": 820 },
      { "key": "lng",     "label": "LNG",    "color": "#6B7280", "co2Factor": 490 },
      { "key": "nuclear", "label": "원자력", "color": "#2563EB", "co2Factor": 12  },
      { "key": "solar",   "label": "태양광", "color": "#FACC15", "co2Factor": 41  },
      { "key": "wind",    "label": "풍력",   "color": "#22C55E", "co2Factor": 11  },
      { "key": "hydro",   "label": "수력",   "color": "#0EA5E9", "co2Factor": 24  }
    ],
    "centerLabel": {
      "primary": "신재생",
      "secondary": "{renewablePercent}%",
      "dynamicValue": true
    },
    "innerRing": {
      "enabled": true,
      "showFossilVsRenewable": true,
      "fossilColor": "#374151",
      "renewableColor": "#22C55E"
    },
    "tooltip": {
      "format": "{label}: {value}% (CO2: {co2Factor} gCO2eq/kWh)"
    },
    "animation": {
      "update": "arc-tween",
      "duration": 500
    },
    "legend": {
      "position": "right",
      "showCO2Badge": true
    }
  }
}
```

#### 4.3.4 도시 열섬 온도 히트맵

도시 구역별 여름 표면 온도(°C) 히트맵. 녹지율, BIPV, 그린 루프 변수와 연동.

```json
{
  "component": "HeatIslandHeatmap",
  "type": "grid-heatmap",
  "config": {
    "label": "도시 열섬 강도 (여름 표면 온도)",
    "unit": "°C",
    "gridSize": { "rows": 20, "cols": 20 },
    "colorScale": {
      "type": "diverging",
      "domain": [25, 45],
      "range": ["#0EA5E9", "#22C55E", "#FACC15", "#F97316", "#EF4444", "#7F1D1D"],
      "midpoint": 33
    },
    "overlay": {
      "showLandmarks": true,
      "landmarkColor": "rgba(255,255,255,0.6)",
      "showGreenZones": true,
      "greenZoneColor": "rgba(34, 197, 94, 0.4)"
    },
    "cell": {
      "size": 22,
      "gap": 1,
      "borderRadius": 2
    },
    "legend": {
      "position": "right",
      "type": "gradient-bar",
      "labels": ["25°C (쾌적)", "33°C (더움)", "45°C (위험"]
    },
    "tooltip": {
      "format": "구역 ({row},{col}): {value}°C"
    },
    "animation": {
      "update": "color-transition",
      "duration": 400
    }
  }
}
```

---

## 5. 비교 분석 뷰

### 5.1 시나리오 A vs B 바 차트

두 시나리오의 5개 도메인 점수를 나란히 그룹 바 차트로 비교.

```json
{
  "component": "ScenarioBarComparison",
  "type": "grouped-bar-horizontal",
  "config": {
    "label": "시나리오 비교 분석",
    "categories": ["교통효율", "환경지수", "생활편의", "경제활력", "에너지효율"],
    "series": [
      { "key": "scenarioA", "label": "시나리오 A", "color": "#2563EB" },
      { "key": "scenarioB", "label": "시나리오 B", "color": "#EA580C" },
      { "key": "seoul",     "label": "현재 서울",  "color": "#4B5563", "dashed": true }
    ],
    "xAxis": {
      "min": 0,
      "max": 100,
      "unit": "점"
    },
    "bars": {
      "height": 20,
      "gap": 4,
      "borderRadius": 4
    },
    "deltaDisplay": {
      "enabled": true,
      "reference": "seoul",
      "showArrow": true,
      "positiveColor": "#22C55E",
      "negativeColor": "#EF4444"
    },
    "tooltip": {
      "format": "{series} - {category}: {value}점 (서울 대비 {delta:+}점)"
    },
    "animation": {
      "type": "slide-right",
      "duration": 600,
      "stagger": 100
    }
  }
}
```

### 5.2 현재 서울과의 차이 표시

각 지표에 대해 현재 서울 기준값과의 차이를 델타 표시.

```json
{
  "component": "SeoulDiffDisplay",
  "type": "delta-table",
  "config": {
    "label": "현재 서울(2024) 대비 변화",
    "baseline": {
      "city": "서울",
      "year": 2024,
      "values": {
        "transitShare":       65,
        "fifteenMinCoverage": 52,
        "aqi":                85,
        "co2PerCapita":       6.1,
        "greenCoverage":      27,
        "energyGradeAvg":     3.2,
        "renewableRatio":     8
      }
    },
    "columns": [
      { "key": "metric",    "label": "지표",       "width": "35%" },
      { "key": "seoul",     "label": "현재 서울",  "width": "20%" },
      { "key": "simulated", "label": "시뮬레이션", "width": "20%" },
      { "key": "delta",     "label": "차이",       "width": "25%" }
    ],
    "deltaStyle": {
      "positive": { "color": "#4ADE80", "prefix": "+" },
      "negative": { "color": "#F87171", "prefix": "" },
      "neutral":  { "color": "#9CA3AF", "prefix": "±" }
    },
    "animation": {
      "deltaCounter": true,
      "duration": 600
    }
  }
}
```

### 5.3 역사적 추이 타임라인

1970 → 2000 → 2024 → 2050(시뮬레이션) 타임라인으로 도시 발전 궤적 시각화.

```json
{
  "component": "HistoricalTimeline",
  "type": "timeline-chart",
  "config": {
    "label": "도시 발전 궤적 (1970~2050)",
    "dataPoints": [
      {
        "year": 1970,
        "label": "자동차 도시",
        "icon": "car",
        "color": "#6B7280",
        "description": "급속 산업화, 자동차 중심 도시 건설"
      },
      {
        "year": 2000,
        "label": "밀도 성장기",
        "icon": "building",
        "color": "#F97316",
        "description": "고밀 아파트 중심 개발, 인프라 확충"
      },
      {
        "year": 2024,
        "label": "현재 서울",
        "icon": "city",
        "color": "#2563EB",
        "description": "대중교통 세계 최고, 환경 과제 잔존",
        "isBaseline": true
      },
      {
        "year": 2050,
        "label": "시뮬레이션 목표",
        "icon": "leaf",
        "color": "#22C55E",
        "description": "탄소중립, 15분 생활권 80%, A+ 도시",
        "isDynamic": true
      }
    ],
    "chart": {
      "type": "area-line",
      "metrics": ["cityScore", "co2", "renewableRatio", "transitShare"],
      "colors":  ["#F9FAFB", "#EF4444", "#22C55E", "#2563EB"]
    },
    "timeline": {
      "position": "bottom",
      "markerSize": 16,
      "connectorColor": "#4B5563"
    },
    "animation": {
      "enter": "draw-path",
      "duration": 1200,
      "easing": "cubic-bezier(0.4, 0, 0.2, 1)"
    }
  }
}
```

---

## 6. 실시간 이벤트 피드

### 6.1 이벤트 카드 컴포넌트

변수 변경 시 화면 우측 하단에 슬라이드업 알림 카드.

```json
{
  "component": "EventCard",
  "type": "notification-card",
  "config": {
    "position": "bottom-right",
    "maxVisible": 5,
    "stackOffset": 8,
    "card": {
      "width": 380,
      "borderRadius": 12,
      "padding": "16px",
      "glassmorphism": {
        "backdropBlur": 20,
        "background": "rgba(17, 24, 39, 0.85)",
        "border": "1px solid rgba(255,255,255,0.1)"
      }
    },
    "types": {
      "improvement": {
        "iconColor": "#4ADE80",
        "borderColor": "#16A34A",
        "icon": "trending-up"
      },
      "warning": {
        "iconColor": "#F59E0B",
        "borderColor": "#D97706",
        "icon": "alert-triangle"
      },
      "achievement": {
        "iconColor": "#A78BFA",
        "borderColor": "#7C3AED",
        "icon": "trophy"
      },
      "benchmark": {
        "iconColor": "#60A5FA",
        "borderColor": "#2563EB",
        "icon": "globe"
      }
    },
    "animation": {
      "enter": "slide-up-fade",
      "exit": "slide-down-fade",
      "duration": 300
    },
    "autoDismiss": {
      "enabled": true,
      "duration": 6000,
      "progressBar": true
    }
  }
}
```

### 6.2 이벤트 메시지 템플릿

```typescript
// 이벤트 메시지 생성 규칙

const eventTemplates = {
  // 에너지 믹스 변경
  energyMixChange: (from: number, to: number, source: string) => ({
    title: `${source} 비율 변경`,
    message: `${source}을(를) ${from}%에서 ${to}%로 조정했습니다`,
    impact: `연간 CO2 ${Math.abs(calcCO2Delta(from, to, source)).toLocaleString()}톤 ${to > from ? '증가' : '감소'}`
  }),

  // BIPV 전환
  bipvIncrease: (rate: number, co2Saved: number) => ({
    title: "태양광 전환 확대",
    message: `BIPV 적용률이 ${rate}%에 도달했습니다`,
    impact: `CO2 연간 ${(co2Saved / 10000).toFixed(1)}만톤 감소`
  }),

  // 대중교통 커버리지
  transitIncrease: (coverage: number) => ({
    title: "대중교통망 확충",
    message: `대중교통 커버리지 ${coverage}% 달성`,
    impact: `자동차 통행량 ${Math.round(coverage * 0.4)}% 감소 예상`
  }),

  // 벤치마크 도달
  benchmarkReached: (city: string, metric: string, value: string) => ({
    type: "benchmark",
    title: `${city} 수준 달성`,
    message: `${metric}이(가) ${city}의 ${value} 수준에 도달했습니다`,
    benchmark: { city, value }
  }),

  // 등급 달성
  gradeAchieved: (grade: string) => ({
    type: "achievement",
    title: `도시 등급 ${grade} 달성!`,
    message: `모든 도메인에서 균형 잡힌 발전을 이루었습니다`,
    impact: `관람객의 ${grade} 도시 설계 성공`
  })
};
```

### 6.3 국제 벤치마크 뱃지

```json
{
  "component": "BenchmarkBadge",
  "benchmarks": [
    {
      "city": "코펜하겐",
      "metrics": {
        "greenCoverage": 40,
        "transitShare": 55,
        "co2PerCapita": 2.3,
        "renewableRatio": 85
      },
      "flag": "dk",
      "description": "탄소중립 1호 수도 (2025년 달성)"
    },
    {
      "city": "서울",
      "metrics": {
        "transitShare": 65,
        "fifteenMinCoverage": 52,
        "aqi": 85
      },
      "flag": "kr",
      "description": "세계 최고 대중교통 시스템"
    },
    {
      "city": "도쿄",
      "metrics": {
        "transitShare": 90,
        "walkability": 78,
        "energyEfficiency": 72
      },
      "flag": "jp",
      "description": "지하철 중심 초고밀 도시"
    },
    {
      "city": "싱가포르",
      "metrics": {
        "rainwaterHarvesting": 50,
        "greenCoverage": 47,
        "smartCity": 88
      },
      "flag": "sg",
      "description": "스마트시티 및 물 순환 선도"
    }
  ]
}
```

---

## 7. 차트 라이브러리 선택 및 기술 명세

### 7.1 라이브러리 비교 분석

| 기준 | Chart.js | D3.js | Recharts |
|------|----------|-------|----------|
| **학습 곡선** | 낮음 | 매우 높음 | 낮음 |
| **커스터마이징** | 중간 | 극히 높음 | 중간 |
| **애니메이션** | 내장 (기본) | 완전 자유 | 내장 (기본) |
| **React 통합** | react-chartjs-2 래퍼 필요 | 직접 통합 or 래퍼 | 네이티브 React |
| **TypeScript** | 타입 양호 | 타입 양호 | 타입 우수 |
| **SVG vs Canvas** | Canvas | SVG | SVG |
| **번들 크기** | ~60KB | ~80KB | ~80KB |
| **터치 지원** | 기본 | 직접 구현 | 기본 |
| **반응형** | 자동 | 수동 | 자동 |
| **히트맵** | 플러그인 필요 | 네이티브 | 직접 구현 필요 |
| **실시간 업데이트** | 보통 | 우수 | 보통 |

### 7.2 최종 권장 전략: 하이브리드 접근

City Simulator의 요구사항(55인치 터치, 실시간 업데이트, 고커스터마이징 히트맵)을 고려하면 단일 라이브러리로는 부족합니다.

```
[권장 조합]

Recharts   → 표준 차트 (바, 라인, 레이더, 도넛)
           → 이유: React 네이티브, TypeScript 우수, 선언적 API

D3.js      → 커스텀 시각화 (히트맵, 게이지, 타임라인)
           → 이유: 히트맵·아크 게이지는 Recharts 기본 지원 없음

canvas-confetti → 파티클 효과 (A등급 달성 이펙트)
             → 이유: Canvas 기반 고성능, 3KB 경량

Framer Motion → UI 애니메이션 (카드, 패널, 카운터)
             → 이유: React 생태계 표준, 스프링 물리 엔진
```

### 7.3 컴포넌트별 라이브러리 매핑

```json
{
  "libraryMapping": {
    "MainGauge":              "D3.js (SVG arc)",
    "DomainRadarChart":       "Recharts (RadarChart)",
    "ScoreCounter":           "Framer Motion (useMotionValue)",
    "ParticleEffect":         "canvas-confetti",
    "TransitGaugeBar":        "Recharts (custom BarChart)",
    "WalkTimeHeatmap":        "D3.js (grid heatmap)",
    "LandUsePieChart":        "Recharts (PieChart)",
    "FifteenMinCoverageMap":  "D3.js (arc fill)",
    "EnergyBarChart":         "Recharts (BarChart)",
    "CarbonProgressBar":      "Framer Motion (motion.div)",
    "EnergyGradeStackBar":    "Recharts (BarChart stacked)",
    "BIPVLiveMetric":         "Recharts (Sparkline) + Framer Motion",
    "AQIGauge":               "D3.js (arc gauge)",
    "CO2LineChart":           "Recharts (LineChart)",
    "EnergyMixDonut":         "Recharts (PieChart)",
    "HeatIslandHeatmap":      "D3.js (grid heatmap)",
    "ScenarioBarComparison":  "Recharts (BarChart grouped)",
    "SeoulDiffDisplay":       "Framer Motion (table)",
    "HistoricalTimeline":     "Recharts (AreaChart) + D3 axis",
    "EventCard":              "Framer Motion (AnimatePresence)"
  }
}
```

### 7.4 패키지 설치

```bash
# 핵심 차트 라이브러리
npm install recharts d3

# 애니메이션
npm install framer-motion canvas-confetti

# 타입 정의
npm install -D @types/d3 @types/canvas-confetti

# 유틸리티
npm install clsx tailwind-merge
```

---

## 8. 애니메이션 전략

### 8.1 성능 최적화 원칙

55인치 터치스크린에서 60fps를 안정적으로 유지하기 위한 규칙:

```
1. CSS Transform/Opacity만 애니메이션 → GPU 가속 활용
   - width, height 변경 금지 (리플로우 유발)
   - transform: scaleX() 로 바 차트 확장 표현
   - opacity로 페이드 in/out

2. requestAnimationFrame 기반 루프
   - setTimeout/setInterval 사용 금지
   - D3 transition → 내부적으로 rAF 사용
   - Framer Motion → rAF 기반

3. Canvas vs SVG 선택 기준
   - 데이터 포인트 수 < 500 → SVG (Recharts/D3 SVG)
   - 데이터 포인트 수 > 500 → Canvas (히트맵 특히)
   - 히트맵 20×20 = 400셀 → SVG rect 허용 범위

4. React 렌더링 최적화
   - 차트 컴포넌트 → React.memo() 적용
   - 데이터 변환 → useMemo() 적용
   - 이벤트 핸들러 → useCallback() 적용
   - 실시간 피드 → React.useTransition() 으로 UI 블로킹 방지
```

### 8.2 애니메이션 우선순위 체계

```
Priority 1 (즉시, 16ms): 슬라이더 드래그 중 수치 변경
Priority 2 (150ms):      카운터 숫자 업데이트
Priority 3 (300ms):      바 차트, 프로그레스 바 길이 변화
Priority 4 (600ms):      레이더 차트 폴리곤 변형
Priority 5 (800ms):      게이지 아크 이동
Priority 6 (3000ms):     파티클 이펙트 (별도 레이어)
```

### 8.3 실시간 데이터 업데이트 패턴

```typescript
// 슬라이더 변경 → 디바운싱 → 계산 → 차트 업데이트 흐름

const DEBOUNCE_DELAY = 50; // ms (터치 반응성 고려)

function useSimulationUpdate() {
  const [metrics, setMetrics] = useState<DashboardMetrics>(defaultMetrics);

  const updateMetrics = useDeferredValue(
    useCallback(
      debounce((params: SimulationParams) => {
        const calculated = calculateAllKPIs(params);
        startTransition(() => setMetrics(calculated));
      }, DEBOUNCE_DELAY),
      []
    )
  );

  return { metrics, updateMetrics };
}
```

---

## 9. 반응형 레이아웃 (55인치 터치스크린)

### 9.1 타겟 디스플레이 스펙

```
디스플레이: 55인치 4K 터치스크린
해상도:     3840 × 2160 (4K UHD)
픽셀 밀도:  약 80 PPI
뷰잉 거리:  0.5m ~ 2m (전시관람 거리)
터치:       멀티터치 10포인트 이상
방향:       가로(Landscape) 고정
```

### 9.2 그리드 시스템

```
전체 너비: 3840px (4K) / CSS: 100vw
그리드: 24컬럼, 거터 24px, 좌우 패딩 48px

Panel 배치:
  City Score Panel:    컬럼 1~8  (너비 32%)
  Event Feed:          컬럼 9~10 (너비 8%, 사이드)
  Domain Panels:       컬럼 11~24 (너비 58%, 3분할)
    Urban Panel:       컬럼 11~16 (너비 ~19%)
    Architecture:      컬럼 17~21 (너비 ~19%)
    Environment:       컬럼 22~24 (너비 ~19%)

  (두 번째 행)
  Comparison View:     컬럼 1~14 (너비 56%)
  Historical Timeline: 컬럼 15~24 (너비 40%)
```

### 9.3 터치 인터랙션 가이드라인

```
최소 터치 타겟 크기: 56px × 56px (전시 관람객용 - 일반 44px 기준보다 큼)
슬라이더 핸들 크기: 40px 직경 이상
버튼 텍스트 크기:   최소 20px (가독성)
차트 툴팁:          터치 시 즉시 표시, 2초 자동 사라짐
히트맵 셀:          28px × 28px (손가락으로 구분 가능)
패널 간 여백:       32px 이상 (오터치 방지)
```

### 9.4 폰트 스케일 (4K 기준)

```css
/* 4K 터치스크린 전용 폰트 스케일 */
:root {
  --font-size-xs:   16px;   /* 작은 레이블 */
  --font-size-sm:   20px;   /* 보조 텍스트 */
  --font-size-base: 24px;   /* 본문 */
  --font-size-lg:   32px;   /* 패널 제목 */
  --font-size-xl:   40px;   /* 섹션 제목 */
  --font-size-2xl:  56px;   /* 점수 숫자 */
  --font-size-3xl:  80px;   /* 메인 City Score */
  --font-size-4xl:  120px;  /* 등급 문자 (A, B, C...) */
}
```

---

## 10. JSON 스키마 명세

### 10.1 대시보드 전체 데이터 스키마

```json
{
  "$schema": "http://json-schema.org/draft-07/schema",
  "$id": "city-dashboard-schema",
  "title": "City Simulator Dashboard Data Schema",
  "type": "object",
  "required": ["cityScore", "urban", "architecture", "environment", "meta"],
  "properties": {
    "meta": {
      "type": "object",
      "properties": {
        "timestamp":    { "type": "integer", "description": "Unix timestamp ms" },
        "sessionId":    { "type": "string"  },
        "scenarioName": { "type": "string"  },
        "version":      { "type": "string"  }
      }
    },
    "cityScore": {
      "type": "object",
      "required": ["total", "grade", "domains"],
      "properties": {
        "total": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "종합 City Score (0~100)"
        },
        "grade": {
          "type": "string",
          "enum": ["F", "D", "C", "B", "A", "A+"],
          "description": "도시 등급"
        },
        "domains": {
          "type": "object",
          "properties": {
            "urban":       { "type": "number", "minimum": 0, "maximum": 100 },
            "environment": { "type": "number", "minimum": 0, "maximum": 100 },
            "livability":  { "type": "number", "minimum": 0, "maximum": 100 },
            "economy":     { "type": "number", "minimum": 0, "maximum": 100 },
            "energy":      { "type": "number", "minimum": 0, "maximum": 100 }
          }
        },
        "previousGrade": {
          "type": "string",
          "enum": ["F", "D", "C", "B", "A", "A+"],
          "description": "이전 등급 (등급 변화 애니메이션 트리거용)"
        }
      }
    },
    "urban": {
      "type": "object",
      "properties": {
        "transitShare": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "대중교통 분담률 (%)"
        },
        "walkTimeMatrix": {
          "type": "array",
          "items": { "type": "array", "items": { "type": "number" } },
          "description": "15x15 보행 이동시간 격자 (분)"
        },
        "landUse": {
          "type": "object",
          "properties": {
            "residential": { "type": "number" },
            "commercial":  { "type": "number" },
            "industrial":  { "type": "number" },
            "green":       { "type": "number" }
          }
        },
        "fifteenMinCoverage": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "15분 생활권 커버리지 (%)"
        }
      }
    },
    "architecture": {
      "type": "object",
      "properties": {
        "energyConsumption": {
          "type": "object",
          "properties": {
            "lowRise":    { "type": "number", "description": "저층 kWh/m²/년" },
            "midRise":    { "type": "number" },
            "highRise":   { "type": "number" },
            "average":    { "type": "number" },
            "target":     { "type": "number", "description": "목표치 (60)" }
          }
        },
        "carbonNeutralProgress": {
          "type": "number",
          "minimum": 0,
          "maximum": 100,
          "description": "탄소중립 달성도 (%)"
        },
        "energyGradeDistribution": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "grade":      { "type": "string" },
              "percentage": { "type": "number" },
              "count":      { "type": "integer" }
            }
          }
        },
        "bipv": {
          "type": "object",
          "properties": {
            "coverageRate":   { "type": "number", "description": "BIPV 적용률 %" },
            "currentOutputMW":{ "type": "number", "description": "현재 출력 MW" },
            "dailyMWh":       { "type": "number" },
            "co2OffsetTon":   { "type": "number" }
          }
        }
      }
    },
    "environment": {
      "type": "object",
      "properties": {
        "aqi": {
          "type": "integer",
          "minimum": 0,
          "maximum": 500,
          "description": "대기질 지수 (AQI)"
        },
        "aqiCategory": {
          "type": "string",
          "enum": ["good", "moderate", "sensitive", "unhealthy", "very_bad", "hazardous"]
        },
        "co2History": {
          "type": "array",
          "maxItems": 60,
          "items": {
            "type": "object",
            "properties": {
              "timestamp": { "type": "integer" },
              "value":     { "type": "number", "description": "만 tCO2/년" }
            }
          }
        },
        "energyMix": {
          "type": "object",
          "properties": {
            "coal":    { "type": "number" },
            "lng":     { "type": "number" },
            "nuclear": { "type": "number" },
            "solar":   { "type": "number" },
            "wind":    { "type": "number" },
            "hydro":   { "type": "number" }
          }
        },
        "heatIslandMatrix": {
          "type": "array",
          "items": { "type": "array", "items": { "type": "number" } },
          "description": "20x20 도시 표면 온도 격자 (°C)"
        },
        "heatIslandIntensity": {
          "type": "number",
          "description": "도심-외곽 온도차 (°C, Oke 기준)"
        }
      }
    },
    "comparison": {
      "type": "object",
      "properties": {
        "scenarioA":      { "$ref": "#/properties/cityScore" },
        "scenarioB":      { "$ref": "#/properties/cityScore" },
        "seoulBaseline":  { "$ref": "#/properties/cityScore" }
      }
    },
    "events": {
      "type": "array",
      "maxItems": 20,
      "items": {
        "type": "object",
        "required": ["id", "timestamp", "type", "domain", "title", "message", "impact"],
        "properties": {
          "id":        { "type": "string" },
          "timestamp": { "type": "integer" },
          "type": {
            "type": "string",
            "enum": ["improvement", "warning", "achievement", "benchmark"]
          },
          "domain": {
            "type": "string",
            "enum": ["urban", "architecture", "environment", "economy", "smart"]
          },
          "title":   { "type": "string" },
          "message": { "type": "string" },
          "impact":  { "type": "string", "description": "'CO2 연간 15만톤 감소' 형식" },
          "benchmark": {
            "type": "object",
            "properties": {
              "city":  { "type": "string" },
              "value": { "type": "string" }
            }
          }
        }
      }
    }
  }
}
```

### 10.2 모의 데이터 샘플

```json
{
  "meta": {
    "timestamp": 1743321000000,
    "sessionId": "vis-2026-0330-001",
    "scenarioName": "그린 전환 시나리오",
    "version": "1.0.0"
  },
  "cityScore": {
    "total": 72,
    "grade": "B",
    "previousGrade": "C",
    "domains": {
      "urban": 65,
      "environment": 58,
      "livability": 80,
      "economy": 71,
      "energy": 75
    }
  },
  "urban": {
    "transitShare": 62,
    "walkTimeMatrix": [
      [5, 8, 12, 18, 22, 15, 9, 7, 6, 8, 11, 14, 18, 21, 25],
      [8, 6, 9,  14, 18, 12, 7, 5, 5, 7, 10, 12, 16, 19, 22]
    ],
    "landUse": {
      "residential": 40,
      "commercial":  20,
      "industrial":  20,
      "green":       20
    },
    "fifteenMinCoverage": 54
  },
  "architecture": {
    "energyConsumption": {
      "lowRise":  145,
      "midRise":  110,
      "highRise": 130,
      "average":  120,
      "target":    60
    },
    "carbonNeutralProgress": 38,
    "energyGradeDistribution": [
      { "grade": "1+++", "percentage": 2,  "count": 400   },
      { "grade": "1+",   "percentage": 8,  "count": 1600  },
      { "grade": "2",    "percentage": 25, "count": 5000  },
      { "grade": "3",    "percentage": 35, "count": 7000  },
      { "grade": "4",    "percentage": 20, "count": 4000  },
      { "grade": "5",    "percentage": 10, "count": 2000  }
    ],
    "bipv": {
      "coverageRate":    35,
      "currentOutputMW": 124.7,
      "dailyMWh":        892,
      "co2OffsetTon":    411
    }
  },
  "environment": {
    "aqi": 85,
    "aqiCategory": "moderate",
    "co2History": [
      { "timestamp": 1743320940000, "value": 241 },
      { "timestamp": 1743320970000, "value": 238 },
      { "timestamp": 1743321000000, "value": 235 }
    ],
    "energyMix": {
      "coal": 40, "lng": 30, "nuclear": 10,
      "solar": 10, "wind": 5, "hydro": 5
    },
    "heatIslandMatrix": [],
    "heatIslandIntensity": 3.5
  },
  "events": [
    {
      "id": "evt-001",
      "timestamp": 1743321000000,
      "type": "improvement",
      "domain": "environment",
      "title": "태양광 전환 확대",
      "message": "BIPV 적용률이 35%에 도달했습니다",
      "impact": "CO2 연간 15만톤 감소"
    },
    {
      "id": "evt-002",
      "timestamp": 1743320960000,
      "type": "benchmark",
      "domain": "urban",
      "title": "암스테르담 수준 도달",
      "message": "대중교통 분담률이 암스테르담(55%) 수준에 도달했습니다",
      "impact": "자동차 통행 하루 22만대 감소",
      "benchmark": { "city": "암스테르담", "value": "55%" }
    }
  ]
}
```

---

## 부록: 컴포넌트 Next.js 매핑 테이블

| 설계 컴포넌트 | Next.js 파일 경로 | Props 타입 파일 |
|-------------|-----------------|---------------|
| `CityDashboard` | `components/dashboard/CityDashboard.tsx` | `types/dashboard.types.ts` |
| `MainGauge` | `components/charts/MainGauge.tsx` | `types/gauge.types.ts` |
| `DomainRadarChart` | `components/charts/DomainRadarChart.tsx` | `types/dashboard.types.ts` |
| `ScoreCounter` | `components/ui/ScoreCounter.tsx` | inline |
| `ParticleEffect` | `components/effects/ParticleEffect.tsx` | inline |
| `UrbanPanel` | `components/panels/UrbanPanel.tsx` | `types/dashboard.types.ts` |
| `TransitGaugeBar` | `components/charts/TransitGaugeBar.tsx` | inline |
| `WalkTimeHeatmap` | `components/charts/WalkTimeHeatmap.tsx` | `types/heatmap.types.ts` |
| `LandUsePieChart` | `components/charts/LandUsePieChart.tsx` | `types/dashboard.types.ts` |
| `ArchitecturePanel` | `components/panels/ArchitecturePanel.tsx` | `types/dashboard.types.ts` |
| `EnergyBarChart` | `components/charts/EnergyBarChart.tsx` | `types/dashboard.types.ts` |
| `CarbonProgressBar` | `components/ui/CarbonProgressBar.tsx` | inline |
| `EnergyGradeStackBar` | `components/charts/EnergyGradeStackBar.tsx` | `types/dashboard.types.ts` |
| `BIPVLiveMetric` | `components/metrics/BIPVLiveMetric.tsx` | `types/dashboard.types.ts` |
| `EnvironmentPanel` | `components/panels/EnvironmentPanel.tsx` | `types/dashboard.types.ts` |
| `AQIGauge` | `components/charts/AQIGauge.tsx` | `types/dashboard.types.ts` |
| `CO2LineChart` | `components/charts/CO2LineChart.tsx` | `types/dashboard.types.ts` |
| `EnergyMixDonut` | `components/charts/EnergyMixDonut.tsx` | `types/dashboard.types.ts` |
| `HeatIslandHeatmap` | `components/charts/HeatIslandHeatmap.tsx` | `types/heatmap.types.ts` |
| `ComparisonView` | `components/panels/ComparisonView.tsx` | `types/dashboard.types.ts` |
| `EventCard` | `components/feed/EventCard.tsx` | `types/dashboard.types.ts` |
| `BenchmarkBadge` | `components/feed/BenchmarkBadge.tsx` | `types/dashboard.types.ts` |

---

*이 문서는 City Simulator Phase 3 Mockup 및 Phase 5 Design System의 기반 설계 명세입니다.*
*다음 단계: `mockup/pages/dashboard.html` 프로토타입 구현*
