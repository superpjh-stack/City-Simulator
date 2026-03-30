import { ControlPanel } from '@/components/ControlPanel'
import { Dashboard } from '@/components/Dashboard'
import { CityScene } from '@/scene/CityScene'
import { useSimulationStore } from '@/store/simulationStore'
import { SCENARIOS } from '@/data/scenarios'

function TopBar() {
  const { metrics } = useSimulationStore()
  const score = metrics?.score
  return (
    <div className="h-11 bg-panel border-b border-border flex items-center px-4 gap-3 flex-shrink-0">
      <div className="flex items-center gap-2">
        <span className="text-lg">🏙</span>
        <h1 className="text-white font-bold text-sm tracking-wide">City Simulator</h1>
        <span className="text-gray-500 text-xs font-medium">by 대진여고</span>
      </div>
      <div className="w-px h-4 bg-gray-700" />
      <span className="text-gray-500 text-xs">미래 스마트·친환경 도시 체험</span>
      {score && (
        <div className="ml-auto flex items-center gap-4">
          <div className="text-xs text-gray-400">
            종합 점수: <span className="text-white font-bold text-sm">{score.total}점</span>
            <span className="ml-1 px-1.5 py-0.5 rounded text-xs font-bold"
              style={{
                backgroundColor:
                  score.total >= 80 ? '#16A34A33' : score.total >= 60 ? '#2563EB33' : '#EF444433',
                color: score.total >= 80 ? '#22C55E' : score.total >= 60 ? '#60A5FA' : '#F87171',
              }}
            >
              {score.grade}
            </span>
          </div>
          <div className="text-xs text-gray-400">
            AQI: <span className="font-mono text-white">{Math.round(metrics.env.aqi)}</span>
          </div>
          <div className="text-xs text-gray-400">
            CO₂: <span className="font-mono text-white">{metrics.env.co2TonsPerYear.toFixed(1)}</span>
            <span className="text-gray-500"> 만t/년</span>
          </div>
        </div>
      )}
    </div>
  )
}

function ScenarioOverlay() {
  const { activeScenario } = useSimulationStore()
  const scenario = SCENARIOS.find(s => s.id === activeScenario)
  if (!scenario) return null
  return (
    <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
      <div
        className="px-5 py-2 rounded-full text-center"
        style={{
          backgroundColor: 'rgba(0,0,0,0.72)',
          border: `2px solid ${scenario.color}`,
          boxShadow: `0 0 16px ${scenario.color}66`,
        }}
      >
        <p className="font-bold text-sm tracking-wide" style={{ color: scenario.color }}>{scenario.nameKo}</p>
        <p className="text-gray-200 text-xs mt-0.5">{scenario.description}</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <div className="h-screen flex flex-col bg-bg text-white overflow-hidden">
      <TopBar />
      <div className="flex flex-1 overflow-hidden">
        <ControlPanel />
        <div className="flex-1 relative">
          <CityScene />
          <ScenarioOverlay />
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/50 text-gray-300 text-xs px-3 py-1.5 rounded-full backdrop-blur-sm pointer-events-none">
            드래그: 회전 · 스크롤: 줌 · 좌측 슬라이더: 도시 변화
          </div>
        </div>
        <Dashboard />
      </div>
    </div>
  )
}
