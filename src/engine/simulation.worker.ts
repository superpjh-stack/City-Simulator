import type {
  WorkerRequest,
  WorkerResponse,
  CityParameters,
  CityMetrics,
  VisualState,
  CityScore,
} from '@/types/simulation'

// ─── KPI Calculation Engine ───────────────────────────────────────────────────

function calcUrbanMetrics(p: CityParameters['urban']) {
  const transitSharePct = Math.min(95, p.transitCoverage * 0.9 + p.pedestrianZone * 0.1 + p.landUseMix * 0.1)
  const avgCommuteMin = Math.max(10, 55 - p.transitCoverage * 0.25 - p.pedestrianZone * 0.15 - p.landUseMix * 0.05)
  const walkabilityScore = Math.min(100, p.pedestrianZone * 0.6 + p.landUseMix * 0.25 + p.greenInfra * 0.15)
  const landEfficiency = Math.min(100, p.landUseMix * 0.5 + p.mixedUseDensity * 0.3 + p.populationDensity * 0.2)
  const economicVitality = Math.min(100, p.landUseMix * 0.4 + p.transitCoverage * 0.3 + p.populationDensity * 0.3)
  return { transitSharePct, avgCommuteMin, walkabilityScore, landEfficiency, economicVitality }
}

function calcArchMetrics(p: CityParameters['arch']) {
  // kWh/m²/년: 1등급=40, 5등급=250
  const gradeEnergy = [0, 40, 80, 130, 190, 250]
  const baseEnergy = gradeEnergy[p.energyGrade] ?? 130
  const energyConsumption = Math.max(10,
    baseEnergy * (1 - p.passiveHouseRatio / 100 * 0.6)
              * (1 - p.bemsRatio / 100 * 0.25)
              * (1 - p.bipvRatio / 100 * 0.15)
  )
  const carbonNeutralPct = Math.min(100,
    (100 - p.energyGrade * 15)
    + p.bipvRatio * 0.3
    + p.passiveHouseRatio * 0.2
    + p.greenRoofRatio * 0.1
    - p.agingBuildingRatio * 0.3
  )
  const structuralSafetyIdx = Math.max(0, 90 - p.agingBuildingRatio * 0.8 + p.bemsRatio * 0.1)
  const aestheticsScore = Math.min(100, p.greenRoofRatio * 0.4 + (100 - p.agingBuildingRatio) * 0.4 + p.bipvRatio * 0.2)
  const bipvOutputKwh = (p.bipvRatio / 100) * 1200 * 500 // 500개 건물 기준 MWh
  return { energyConsumption, carbonNeutralPct, structuralSafetyIdx, aestheticsScore, bipvOutputKwh }
}

function calcEnvMetrics(p: CityParameters['env']) {
  // 발전원별 CO2 계수 (gCO2/kWh): 석탄=820, LNG=490, 원자력=12, 태양광=45, 풍력=11
  const co2Factor =
    p.coalRatio * 8.2 + p.lngRatio * 4.9 + p.nuclearRatio * 0.12 +
    p.solarRatio * 0.45 + p.windRatio * 0.11
  const co2TonsPerYear = Math.max(0.5, (co2Factor / 100) * 50 * (1 - p.evRatio / 100 * 0.3))

  // AQI: 석탄·소각 → 악화, EV·녹지 → 개선
  const aqi = Math.min(500, Math.max(10,
    p.coalRatio * 2.8 + p.wasteIncineration * 1.2
    - p.greeneryRatio * 0.8 - p.evRatio * 0.5 - p.windRatio * 0.3
    + 30
  ))

  const energyIndependencePct = Math.min(100, p.solarRatio + p.windRatio + p.waterRecycling * 0.1)

  // 수질: 재활용·녹지 → 개선, 매립·소각 → 악화
  const waterQualityGrade = Math.max(1, Math.min(5,
    5 - (p.waterRecycling / 25) - (p.greeneryRatio / 30) + (p.wasteIncineration / 40)
  ))

  // 열섬: 녹지·EV → 감소, 석탄·아스팔트 → 증가
  const heatIslandDeltaC = Math.max(0,
    4.5 - p.greeneryRatio * 0.04 - p.evRatio * 0.02 + p.coalRatio * 0.02
  )

  return { co2TonsPerYear, aqi, energyIndependencePct, waterQualityGrade, heatIslandDeltaC }
}

function calcCityScore(p: CityParameters): CityScore {
  const u = calcUrbanMetrics(p.urban)
  const a = calcArchMetrics(p.arch)
  const e = calcEnvMetrics(p.env)

  const transport = Math.min(100, u.transitSharePct * 0.6 + u.walkabilityScore * 0.4)
  const environment = Math.min(100,
    (1 - e.aqi / 500) * 40 +
    (1 - e.heatIslandDeltaC / 6) * 20 +
    e.energyIndependencePct * 0.3 +
    (6 - e.waterQualityGrade) * 2
  )
  const living = Math.min(100, u.walkabilityScore * 0.4 + a.aestheticsScore * 0.3 + (60 - u.avgCommuteMin) * 0.5)
  const economy = Math.min(100, u.economicVitality * 0.6 + u.landEfficiency * 0.4)
  const energy = Math.min(100, a.carbonNeutralPct * 0.5 + e.energyIndependencePct * 0.5)

  const total = Math.round(
    transport * 0.25 + environment * 0.20 + living * 0.25 + economy * 0.15 + energy * 0.15
  )

  const grade =
    total >= 90 ? 'A+' :
    total >= 80 ? 'A' :
    total >= 70 ? 'B' :
    total >= 55 ? 'C' :
    total >= 40 ? 'D' : 'F'

  return { total, grade, transport, environment, living, economy, energy }
}

function calcVisualState(p: CityParameters, metrics: CityMetrics): VisualState {
  const aqi = metrics.env.aqi
  // AQI 기반 하늘 색상
  const skyColor =
    aqi <= 50  ? '#87CEEB' :
    aqi <= 100 ? '#B8D4E8' :
    aqi <= 150 ? '#C4B89A' :
    aqi <= 200 ? '#A89070' :
    aqi <= 300 ? '#8B7355' : '#6B5B45'

  const fogDensity = Math.min(0.9, aqi / 500)
  const haze = Math.min(1, aqi / 400)
  const trafficDensity = Math.max(0.1, 1 - p.urban.transitCoverage / 100)
  const evRatio = p.env.evRatio / 100
  const greenery = p.env.greeneryRatio / 100

  const smokeIntensity = Math.min(1,
    (p.env.coalRatio * 0.015 + p.env.wasteIncineration * 0.008)
  )

  const buildingLightColor =
    p.arch.energyGrade === 1 ? '#E0F2FE' :
    p.arch.energyGrade === 2 ? '#BAE6FD' :
    p.arch.bemsRatio > 60   ? '#93C5FD' : '#FDE68A'

  return {
    sky: { color: skyColor, fogDensity, haze },
    trafficDensity,
    evRatio,
    greenery,
    smokeIntensity,
    buildingLightColor,
    nightMode: false,
  }
}

// ─── Worker Message Handler ───────────────────────────────────────────────────

self.onmessage = (e: MessageEvent<WorkerRequest>) => {
  if (e.data.type !== 'CALCULATE') return
  const { params } = e.data

  const urbanMetrics = calcUrbanMetrics(params.urban)
  const archMetrics = calcArchMetrics(params.arch)
  const envMetrics = calcEnvMetrics(params.env)
  const score = calcCityScore(params)

  const metrics: CityMetrics = {
    urban: urbanMetrics,
    arch: archMetrics,
    env: envMetrics,
    score,
  }

  const visual = calcVisualState(params, metrics)

  const response: WorkerResponse = { type: 'RESULT', metrics, visual }
  self.postMessage(response)
}
