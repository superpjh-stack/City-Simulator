import { create } from 'zustand'
import type { CityParameters, CityMetrics, VisualState, ScenarioId } from '@/types/simulation'
import { SCENARIOS } from '@/data/scenarios'
import type { WorkerRequest, WorkerResponse } from '@/types/simulation'

interface SimulationStore {
  // State
  params: CityParameters
  metrics: CityMetrics | null
  visual: VisualState | null
  activeScenario: ScenarioId
  isCalculating: boolean
  activeTab: 'urban' | 'arch' | 'env' | 'overview'

  // Actions
  setUrbanParam: <K extends keyof CityParameters['urban']>(key: K, value: CityParameters['urban'][K]) => void
  setArchParam: <K extends keyof CityParameters['arch']>(key: K, value: CityParameters['arch'][K]) => void
  setEnvParam: <K extends keyof CityParameters['env']>(key: K, value: CityParameters['env'][K]) => void
  loadScenario: (id: ScenarioId) => void
  setActiveTab: (tab: SimulationStore['activeTab']) => void
  setMetrics: (metrics: CityMetrics, visual: VisualState) => void
}

// ─── Default params (서울 2024 기준) ─────────────────────────────────────────
const defaultScenario = SCENARIOS.find(s => s.id === 'seoul2024')!

export const useSimulationStore = create<SimulationStore>((set, get) => ({
  params: defaultScenario.params,
  metrics: null,
  visual: null,
  activeScenario: 'seoul2024',
  isCalculating: false,
  activeTab: 'urban',

  setUrbanParam: (key, value) => {
    set(state => ({
      params: { ...state.params, urban: { ...state.params.urban, [key]: value } },
      activeScenario: 'custom',
    }))
    scheduleCalculation(get)
  },

  setArchParam: (key, value) => {
    set(state => ({
      params: { ...state.params, arch: { ...state.params.arch, [key]: value } },
      activeScenario: 'custom',
    }))
    scheduleCalculation(get)
  },

  setEnvParam: (key, value) => {
    set(state => ({
      params: { ...state.params, env: { ...state.params.env, [key]: value } },
      activeScenario: 'custom',
    }))
    scheduleCalculation(get)
  },

  loadScenario: (id) => {
    const scenario = SCENARIOS.find(s => s.id === id)
    if (!scenario) return
    set({ params: scenario.params, activeScenario: id })
    scheduleCalculation(get)
  },

  setActiveTab: (tab) => set({ activeTab: tab }),

  setMetrics: (metrics, visual) => set({ metrics, visual, isCalculating: false }),
}))

// ─── Web Worker singleton ──────────────────────────────────────────────────────
let worker: Worker | null = null
let debounceTimer: ReturnType<typeof setTimeout> | null = null

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('../engine/simulation.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (e: MessageEvent<WorkerResponse>) => {
      if (e.data.type === 'RESULT') {
        useSimulationStore.getState().setMetrics(e.data.metrics, e.data.visual)
      }
    }
  }
  return worker
}

function scheduleCalculation(get: () => SimulationStore) {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    const { params } = get()
    const req: WorkerRequest = { type: 'CALCULATE', params }
    getWorker().postMessage(req)
  }, 50)
}

// Trigger initial calculation on first store creation
setTimeout(() => {
  const { params } = useSimulationStore.getState()
  const req: WorkerRequest = { type: 'CALCULATE', params }
  getWorker().postMessage(req)
}, 0)
