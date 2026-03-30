import { useRef } from 'react'
import { useSimulationStore } from '@/store/simulationStore'
import { SCENARIOS } from '@/data/scenarios'
import type { ScenarioId } from '@/types/simulation'
import { clsx } from 'clsx'
import { soundEngine } from '@/audio/soundEngine'

// ─── Ensure audio init on first interaction ───────────────────────────────────
function ensureAudio() {
  if (!soundEngine.ready) soundEngine.init()
}

// ─── Slider Component ─────────────────────────────────────────────────────────

function Slider({
  label, value, min = 0, max = 100, step = 1, unit = '%',
  color, domain, onChange,
}: {
  label: string; value: number; min?: number; max?: number; step?: number
  unit?: string; color: string; domain: 'urban' | 'arch' | 'env'
  onChange: (v: number) => void
}) {
  const pct = ((value - min) / (max - min)) * 100

  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-300">{label}</span>
        <span className="font-mono text-white">{value}{unit}</span>
      </div>
      <div className="relative">
        <input
          type="range"
          min={min} max={max} step={step}
          value={value}
          onMouseDown={ensureAudio}
          onTouchStart={ensureAudio}
          onChange={e => {
            const v = Number(e.target.value)
            soundEngine.sliderTick(v, domain)
            onChange(v)
          }}
          className="w-full h-2 rounded-full appearance-none cursor-pointer bg-gray-700"
          style={{ accentColor: color }}
        />
        {/* Value indicator pip */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-1 h-3 rounded-sm pointer-events-none"
          style={{ left: `${pct}%`, backgroundColor: color, opacity: 0.7 }}
        />
      </div>
    </div>
  )
}

// ─── Tab Panels ───────────────────────────────────────────────────────────────

function UrbanTab() {
  const { params, setUrbanParam } = useSimulationStore()
  const u = params.urban
  const C = '#2563EB'
  return (
    <div>
      <Slider label="대중교통 커버리지" value={u.transitCoverage} color={C} domain="urban" onChange={v => setUrbanParam('transitCoverage', v)} />
      <Slider label="복합용도개발 비율" value={u.landUseMix} color={C} domain="urban" onChange={v => setUrbanParam('landUseMix', v)} />
      <Slider label="보행자 전용 구역" value={u.pedestrianZone} color={C} domain="urban" onChange={v => setUrbanParam('pedestrianZone', v)} />
      <Slider label="녹색 인프라 밀도" value={u.greenInfra} color={C} domain="urban" onChange={v => setUrbanParam('greenInfra', v)} />
      <Slider label="인구 밀도" value={u.populationDensity} color={C} domain="urban" onChange={v => setUrbanParam('populationDensity', v)} />
      <Slider label="신재생에너지 비율" value={u.renewableRatio} color={C} domain="urban" onChange={v => setUrbanParam('renewableRatio', v)} />
      <div className="mt-3">
        <p className="text-xs text-gray-400 mb-1">도로 네트워크</p>
        <div className="flex gap-1">
          {(['grid', 'radial', 'hybrid'] as const).map(type => (
            <button
              key={type}
              onClick={() => {
                ensureAudio()
                soundEngine.buttonClick('road')
                setUrbanParam('roadNetwork', type)
              }}
              className={clsx(
                'flex-1 py-1 text-xs rounded border transition-colors',
                u.roadNetwork === type
                  ? 'bg-blue-600 border-blue-600 text-white'
                  : 'border-gray-600 text-gray-400 hover:border-blue-500'
              )}
            >
              {type === 'grid' ? '격자형' : type === 'radial' ? '방사형' : '혼합형'}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

function ArchTab() {
  const { params, setArchParam } = useSimulationStore()
  const a = params.arch
  const C = '#EA580C'
  return (
    <div>
      <div className="mb-3">
        <p className="text-xs text-gray-400 mb-1">건물 에너지 등급</p>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map(g => (
            <button
              key={g}
              onClick={() => {
                ensureAudio()
                soundEngine.buttonClick('grade')
                setArchParam('energyGrade', g)
              }}
              className={clsx(
                'flex-1 py-1 text-xs rounded border transition-colors',
                a.energyGrade === g
                  ? 'bg-orange-600 border-orange-600 text-white'
                  : 'border-gray-600 text-gray-400 hover:border-orange-500'
              )}
            >
              {g}등급
            </button>
          ))}
        </div>
      </div>
      <Slider label="패시브 하우스 비율" value={a.passiveHouseRatio} color={C} domain="arch" onChange={v => setArchParam('passiveHouseRatio', v)} />
      <Slider label="그린 루프(옥상녹화)" value={a.greenRoofRatio} color={C} domain="arch" onChange={v => setArchParam('greenRoofRatio', v)} />
      <Slider label="BIPV 태양광 비율" value={a.bipvRatio} color={C} domain="arch" onChange={v => setArchParam('bipvRatio', v)} />
      <Slider label="스마트 빌딩(BEMS)" value={a.bemsRatio} color={C} domain="arch" onChange={v => setArchParam('bemsRatio', v)} />
      <Slider label="노후 건물 비율" value={a.agingBuildingRatio} color={C} domain="arch" onChange={v => setArchParam('agingBuildingRatio', v)} />
    </div>
  )
}

function EnvTab() {
  const { params, setEnvParam } = useSimulationStore()
  const e = params.env
  const C = '#16A34A'
  return (
    <div>
      <p className="text-xs text-gray-400 mb-2 font-medium">⚡ 에너지 믹스</p>
      <Slider label="석탄 발전" value={e.coalRatio} color="#6B7280" domain="env" onChange={v => setEnvParam('coalRatio', v)} />
      <Slider label="LNG 발전" value={e.lngRatio} color="#F59E0B" domain="env" onChange={v => setEnvParam('lngRatio', v)} />
      <Slider label="태양광" value={e.solarRatio} color="#FCD34D" domain="env" onChange={v => setEnvParam('solarRatio', v)} />
      <Slider label="풍력" value={e.windRatio} color={C} domain="env" onChange={v => setEnvParam('windRatio', v)} />
      <p className="text-xs text-gray-400 mb-2 mt-4 font-medium">🌍 환경 관리</p>
      <Slider label="전기차 전환율" value={e.evRatio} color={C} domain="env" onChange={v => setEnvParam('evRatio', v)} />
      <Slider label="재활용/자원순환" value={e.recyclingRatio} color={C} domain="env" onChange={v => setEnvParam('recyclingRatio', v)} />
      <Slider label="녹지율" value={e.greeneryRatio} color={C} domain="env" onChange={v => setEnvParam('greeneryRatio', v)} />
      <Slider label="빗물 재활용" value={e.waterRecycling} color="#0EA5E9" domain="env" onChange={v => setEnvParam('waterRecycling', v)} />
    </div>
  )
}

// ─── Scenario Presets ─────────────────────────────────────────────────────────

function ScenarioBar() {
  const { activeScenario, loadScenario, metrics } = useSimulationStore()
  const prevScore = useRef(metrics?.score.total ?? 0)

  return (
    <div className="flex gap-2 mt-auto pt-4 border-t border-gray-700">
      {SCENARIOS.map(s => (
        <button
          key={s.id}
          onClick={() => {
            ensureAudio()
            soundEngine.scenarioLoad(s.expectedScore)
            const oldScore = prevScore.current
            loadScenario(s.id as ScenarioId)
            // score change notification after engine recalculates
            setTimeout(() => {
              const newScore = useSimulationStore.getState().metrics?.score.total ?? 0
              soundEngine.scoreChange(oldScore, newScore)
              prevScore.current = newScore
            }, 300)
          }}
          className={clsx(
            'flex-1 py-2 px-1 text-xs rounded-lg border transition-all',
            activeScenario === s.id
              ? 'border-2 text-white font-semibold'
              : 'border-gray-600 text-gray-400 hover:text-white'
          )}
          style={activeScenario === s.id ? { borderColor: s.color, backgroundColor: s.color + '22' } : {}}
        >
          {s.nameKo}
        </button>
      ))}
    </div>
  )
}

// ─── Volume Control ───────────────────────────────────────────────────────────

function VolumeControl() {
  return (
    <div className="flex items-center gap-2 px-4 py-2 border-t border-border">
      <span className="text-gray-500 text-xs">🔊</span>
      <input
        type="range" min={0} max={1} step={0.05} defaultValue={0.65}
        className="flex-1 h-1 appearance-none cursor-pointer rounded-full bg-gray-700"
        style={{ accentColor: '#6B7280' }}
        onMouseDown={ensureAudio}
        onTouchStart={ensureAudio}
        onChange={e => {
          soundEngine.init()
          soundEngine.setVolume(Number(e.target.value))
        }}
      />
      <span className="text-gray-500 text-xs">🔕</span>
    </div>
  )
}

// ─── Main Control Panel ───────────────────────────────────────────────────────

const TABS = [
  { id: 'urban', label: '도시공학', color: '#2563EB', icon: '🏙' },
  { id: 'arch', label: '건축공학', color: '#EA580C', icon: '🏢' },
  { id: 'env', label: '환경공학', color: '#16A34A', icon: '🌿' },
] as const

export function ControlPanel() {
  const { activeTab, setActiveTab } = useSimulationStore()

  return (
    <div className="w-80 flex-shrink-0 bg-panel border-r border-border flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border">
        <h2 className="text-white font-bold text-sm">🎛 변수 조작 패널</h2>
        <p className="text-gray-400 text-xs mt-0.5">슬라이더를 조작해 도시를 변화시켜보세요</p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => {
              ensureAudio()
              soundEngine.buttonClick('tab')
              setActiveTab(tab.id)
            }}
            className={clsx(
              'flex-1 py-2.5 text-xs font-medium transition-colors border-b-2',
              activeTab === tab.id ? 'text-white border-current' : 'text-gray-500 border-transparent hover:text-gray-300'
            )}
            style={activeTab === tab.id ? { borderColor: tab.color, color: tab.color } : {}}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {activeTab === 'urban' && <UrbanTab />}
        {activeTab === 'arch' && <ArchTab />}
        {activeTab === 'env' && <EnvTab />}
      </div>

      {/* Scenario presets */}
      <div className="px-4 pb-3">
        <ScenarioBar />
      </div>

      {/* Volume */}
      <VolumeControl />
    </div>
  )
}
