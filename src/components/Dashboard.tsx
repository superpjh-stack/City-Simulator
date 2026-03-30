import { useSimulationStore } from '@/store/simulationStore'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts'
import type { CityScore } from '@/types/simulation'

// ─── Grade colors ─────────────────────────────────────────────────────────────
const GRADE_COLORS: Record<CityScore['grade'], string> = {
  'F': '#EF4444', 'D': '#F97316', 'C': '#EAB308',
  'B': '#84CC16', 'A': '#22C55E', 'A+': '#06B6D4',
}

// ─── Compact Score Badge + Radar (side by side) ───────────────────────────────
function ScoreSection({ score }: { score: CityScore }) {
  const color = GRADE_COLORS[score.grade]
  const data = [
    { axis: '교통', value: Math.round(score.transport) },
    { axis: '환경', value: Math.round(score.environment) },
    { axis: '생활', value: Math.round(score.living) },
    { axis: '경제', value: Math.round(score.economy) },
    { axis: '에너지', value: Math.round(score.energy) },
  ]
  return (
    <div className="flex items-center gap-1 bg-gray-800 rounded-lg px-2 py-1.5 border border-gray-700">
      {/* Badge */}
      <div className="flex flex-col items-center flex-shrink-0">
        <div
          className="w-14 h-14 rounded-full flex flex-col items-center justify-center border-[3px]"
          style={{ borderColor: color, boxShadow: `0 0 12px ${color}44` }}
        >
          <span className="text-lg font-black leading-none" style={{ color }}>{score.grade}</span>
          <span className="text-xs text-gray-400 leading-none mt-0.5">{score.total}점</span>
        </div>
        <span className="text-[10px] text-gray-500 mt-0.5">City Score</span>
      </div>
      {/* Radar */}
      <div className="flex-1" style={{ height: 110 }}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} margin={{ top: 8, right: 16, bottom: 8, left: 16 }}>
            <PolarGrid stroke="#374151" />
            <PolarAngleAxis dataKey="axis" tick={{ fill: '#9CA3AF', fontSize: 9 }} />
            <Radar dataKey="value" stroke="#2563EB" fill="#2563EB" fillOpacity={0.25} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

// ─── AQI inline ───────────────────────────────────────────────────────────────
function AqiRow({ aqi }: { aqi: number }) {
  const color =
    aqi <= 50 ? '#22C55E' : aqi <= 100 ? '#84CC16' :
    aqi <= 150 ? '#EAB308' : aqi <= 200 ? '#F97316' :
    aqi <= 300 ? '#EF4444' : '#7C3AED'
  const label =
    aqi <= 50 ? '좋음' : aqi <= 100 ? '보통' :
    aqi <= 150 ? '나쁨' : aqi <= 200 ? '매우나쁨' : '위험'
  const pct = Math.min(100, (aqi / 500) * 100)
  return (
    <div className="bg-gray-800 rounded-lg px-2.5 py-2 border border-gray-700">
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[11px] text-gray-400">🌫 대기질 (AQI)</span>
        <div className="flex items-center gap-1.5">
          <span className="text-sm font-bold font-mono" style={{ color }}>{Math.round(aqi)}</span>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded" style={{ backgroundColor: color + '22', color }}>{label}</span>
        </div>
      </div>
      <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, background: `linear-gradient(90deg, #22C55E, #EAB308, #EF4444)` }} />
      </div>
    </div>
  )
}

// ─── 2-col compact KPI grid ────────────────────────────────────────────────────
function KpiGrid({ items }: { items: { icon: string; label: string; value: string; unit: string; color: string }[] }) {
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {items.map(item => (
        <div key={item.label} className="bg-gray-800 rounded-lg px-2.5 py-2 border border-gray-700">
          <div className="text-[10px] text-gray-500 mb-0.5">{item.icon} {item.label}</div>
          <div className="flex items-baseline gap-1">
            <span className="text-base font-bold leading-none" style={{ color: item.color }}>{item.value}</span>
            <span className="text-[10px] text-gray-500">{item.unit}</span>
          </div>
        </div>
      ))}
    </div>
  )
}

// ─── Energy mix bar ───────────────────────────────────────────────────────────
function EnergyMix() {
  const { params } = useSimulationStore()
  const e = params.env
  const total = e.coalRatio + e.lngRatio + e.nuclearRatio + e.solarRatio + e.windRatio || 1
  const segments = [
    { name: '석탄', pct: e.coalRatio / total * 100, color: '#6B7280' },
    { name: 'LNG', pct: e.lngRatio / total * 100, color: '#F59E0B' },
    { name: '원자력', pct: e.nuclearRatio / total * 100, color: '#818CF8' },
    { name: '태양광', pct: e.solarRatio / total * 100, color: '#FCD34D' },
    { name: '풍력', pct: e.windRatio / total * 100, color: '#34D399' },
  ]
  return (
    <div className="bg-gray-800 rounded-lg px-2.5 py-2 border border-gray-700">
      <p className="text-[10px] text-gray-400 mb-1.5">⚡ 에너지 믹스</p>
      <div className="flex rounded overflow-hidden h-2.5 mb-1.5">
        {segments.map(s => s.pct > 0 && (
          <div key={s.name} style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-2.5 gap-y-0.5">
        {segments.map(s => (
          <div key={s.name} className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: s.color }} />
            <span className="text-[10px] text-gray-400">{s.name} {Math.round(s.pct)}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Score breakdown bars ──────────────────────────────────────────────────────
function ScoreBars({ score }: { score: CityScore }) {
  const items = [
    { label: '교통', val: score.transport, color: '#2563EB', w: '25%' },
    { label: '환경', val: score.environment, color: '#16A34A', w: '20%' },
    { label: '생활', val: score.living, color: '#7C3AED', w: '25%' },
    { label: '경제', val: score.economy, color: '#EA580C', w: '15%' },
    { label: '에너지', val: score.energy, color: '#0EA5E9', w: '15%' },
  ]
  return (
    <div className="bg-gray-800 rounded-lg px-2.5 py-2 border border-gray-700">
      <p className="text-[10px] text-gray-400 mb-1.5">📈 영역별 점수</p>
      <div className="space-y-1.5">
        {items.map(item => (
          <div key={item.label}>
            <div className="flex justify-between text-[10px] mb-0.5">
              <span className="text-gray-400">{item.label} <span className="text-gray-600">({item.w})</span></span>
              <span style={{ color: item.color }}>{Math.round(item.val)}점</span>
            </div>
            <div className="h-1 bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, item.val)}%`, backgroundColor: item.color }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export function Dashboard() {
  const { metrics } = useSimulationStore()

  if (!metrics) {
    return (
      <div className="w-64 flex-shrink-0 bg-panel border-l border-border flex items-center justify-center">
        <p className="text-gray-500 text-xs">계산 중...</p>
      </div>
    )
  }

  const { score, urban, arch, env } = metrics

  return (
    <div className="w-64 flex-shrink-0 bg-panel border-l border-border flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2 border-b border-border flex-shrink-0">
        <h2 className="text-white font-bold text-xs">📊 도시 현황 대시보드</h2>
      </div>

      {/* Scrollable content — fits without scroll at normal screen heights */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-2">
        {/* Score + Radar */}
        <ScoreSection score={score} />

        {/* AQI */}
        <AqiRow aqi={env.aqi} />

        {/* 6 KPI cards */}
        <KpiGrid items={[
          { icon: '💨', label: '탄소 배출', value: env.co2TonsPerYear.toFixed(1), unit: '만tCO₂/년', color: '#EF4444' },
          { icon: '⚡', label: '에너지 자립', value: Math.round(env.energyIndependencePct).toString(), unit: '%', color: '#22C55E' },
          { icon: '🏢', label: '건물에너지', value: Math.round(arch.energyConsumption).toString(), unit: 'kWh/m²', color: '#EA580C' },
          { icon: '🚇', label: '대중교통', value: Math.round(urban.transitSharePct).toString(), unit: '%', color: '#2563EB' },
          { icon: '🌡', label: '열섬 강도', value: env.heatIslandDeltaC.toFixed(1), unit: '℃', color: '#F97316' },
          { icon: '🌱', label: '탄소중립', value: Math.max(0, Math.round(arch.carbonNeutralPct)).toString(), unit: '%', color: '#06B6D4' },
        ]} />

        {/* Energy mix */}
        <EnergyMix />

        {/* Score breakdown */}
        <ScoreBars score={score} />
      </div>
    </div>
  )
}
