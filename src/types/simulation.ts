// ─── Domain Parameter Types ───────────────────────────────────────────────────

export interface UrbanParams {
  landUseMix: number          // 0-100: 복합용도개발 비율
  populationDensity: number   // 0-100: 인구밀도 (저밀→고밀)
  transitCoverage: number     // 0-100: 대중교통 커버리지 %
  pedestrianZone: number      // 0-100: 보행자 전용 구역 %
  greenInfra: number          // 0-100: 녹색 인프라 밀도 %
  roadNetwork: 'grid' | 'radial' | 'hybrid'
  renewableRatio: number      // 0-100: 신재생에너지 비율
  mixedUseDensity: number     // 0-100: 복합 용도 밀도
}

export interface ArchParams {
  lowRiseRatio: number        // 0-100: 저층 건물 비율
  midRiseRatio: number        // 0-100: 중층 건물 비율
  highRiseRatio: number       // 0-100: 고층 건물 비율
  energyGrade: number         // 1-5: 건물 에너지 등급 (1=최고)
  passiveHouseRatio: number   // 0-100: 패시브 하우스 비율
  greenRoofRatio: number      // 0-100: 그린 루프(옥상녹화) 비율
  bipvRatio: number           // 0-100: BIPV(건물일체형 태양광) 비율
  bemsRatio: number           // 0-100: 스마트 빌딩(BEMS) 도입률
  agingBuildingRatio: number  // 0-100: 노후 건물 비율
}

export interface EnvParams {
  coalRatio: number           // 0-100: 석탄 발전 비율
  lngRatio: number            // 0-100: LNG 발전 비율
  nuclearRatio: number        // 0-100: 원자력 비율
  solarRatio: number          // 0-100: 태양광 비율
  windRatio: number           // 0-100: 풍력 비율
  evRatio: number             // 0-100: 전기차 전환율
  recyclingRatio: number      // 0-100: 재활용/자원순환 비율
  greeneryRatio: number       // 0-100: 녹지율
  wasteIncineration: number   // 0-100: 소각 처리 비율
  waterRecycling: number      // 0-100: 빗물 재활용률
}

export interface CityParameters {
  urban: UrbanParams
  arch: ArchParams
  env: EnvParams
}

// ─── Metrics / KPIs ───────────────────────────────────────────────────────────

export interface UrbanMetrics {
  transitSharePct: number       // 대중교통 분담률 %
  avgCommuteMin: number         // 평균 통근 시간 (분)
  walkabilityScore: number      // 보행 편의 지수 0-100
  landEfficiency: number        // 토지 활용률 0-100
  economicVitality: number      // 경제 활력 지수 0-100
}

export interface ArchMetrics {
  energyConsumption: number     // 건물 에너지 소비 kWh/m²/년
  carbonNeutralPct: number      // 탄소중립 달성도 %
  structuralSafetyIdx: number   // 구조 안전성 지수 0-100
  aestheticsScore: number       // 도시 심미성 점수 0-100
  bipvOutputKwh: number         // BIPV 연간 발전량 MWh
}

export interface EnvMetrics {
  co2TonsPerYear: number        // 탄소배출량 만tCO2eq/년
  aqi: number                   // 대기질 지수 0-500
  energyIndependencePct: number // 에너지 자립도 %
  waterQualityGrade: number     // 수질 등급 1-5
  heatIslandDeltaC: number      // 도시 열섬 강도 ℃
}

export interface CityScore {
  total: number                 // 종합 City Score 0-100
  grade: 'F' | 'D' | 'C' | 'B' | 'A' | 'A+'
  transport: number             // 교통효율 0-100 (가중치 25%)
  environment: number           // 환경지수 0-100 (가중치 20%)
  living: number                // 생활편의 0-100 (가중치 25%)
  economy: number               // 경제활력 0-100 (가중치 15%)
  energy: number                // 에너지효율 0-100 (가중치 15%)
}

export interface CityMetrics {
  urban: UrbanMetrics
  arch: ArchMetrics
  env: EnvMetrics
  score: CityScore
}

// ─── Scenarios ────────────────────────────────────────────────────────────────

export type ScenarioId = 'industrial1970' | 'seoul2024' | 'neutral2050' | 'custom'

export interface ScenarioPreset {
  id: ScenarioId
  nameKo: string
  nameEn: string
  description: string
  params: CityParameters
  expectedScore: number
  color: string
}

// ─── Visual State ─────────────────────────────────────────────────────────────

export interface SkyState {
  color: string       // hex
  fogDensity: number  // 0-1
  haze: number        // 0-1
}

export interface VisualState {
  sky: SkyState
  trafficDensity: number      // 0-1
  evRatio: number             // 0-1 (차량 색상 비율)
  greenery: number            // 0-1
  smokeIntensity: number      // 0-1 (발전소/소각장)
  buildingLightColor: string  // 창문 빛 색상
  nightMode: boolean
}

// ─── Worker Messages ──────────────────────────────────────────────────────────

export interface WorkerRequest {
  type: 'CALCULATE'
  params: CityParameters
}

export interface WorkerResponse {
  type: 'RESULT'
  metrics: CityMetrics
  visual: VisualState
}
