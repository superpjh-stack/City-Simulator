import { useRef, useMemo, useEffect, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sky } from '@react-three/drei'
import * as THREE from 'three'
import { useSimulationStore } from '@/store/simulationStore'
import type { VisualState } from '@/types/simulation'
import { soundEngine } from '@/audio/soundEngine'

// ─── Seeded RNG ───────────────────────────────────────────────────────────────
const r = (s: number) => { const x = Math.sin(s + 1) * 43758.5453123; return x - Math.floor(x) }

// ─── Lerp state ───────────────────────────────────────────────────────────────
const L = { greenery: 0.3, smoke: 0.2, traffic: 0.5, fog: 0.004 }

// ══════════════════════════════════════════════════════════════════════════════
// BUILDINGS
// ══════════════════════════════════════════════════════════════════════════════

function WindowPattern({ w, h, d, floors, cols, winColor }: {
  w: number; h: number; d: number; floors: number; cols: number; winColor: string
}) {
  // Procedural window grid on front face
  const windows = useMemo(() => {
    const list: { x: number; y: number }[] = []
    const fx = w / (cols + 1)
    const fy = h / (floors + 1)
    for (let row = 1; row <= floors; row++) {
      for (let col = 1; col <= cols; col++) {
        if (r(row * 13 + col * 7) > 0.15) // ~85% windows lit
          list.push({ x: col * fx - w / 2, y: row * fy - h / 2 })
      }
    }
    return list
  }, [w, h, floors, cols])

  const winW = Math.min(0.28, w / (cols + 1) * 0.55)
  const winH = Math.min(0.38, h / (floors + 1) * 0.55)

  return (
    <group position={[0, 0, d / 2 + 0.02]}>
      {windows.map((win, i) => (
        <mesh key={i} position={[win.x, win.y, 0]}>
          <boxGeometry args={[winW, winH, 0.01]} />
          <meshStandardMaterial
            color={winColor}
            emissive={winColor}
            emissiveIntensity={0.55}
            roughness={0.05}
            metalness={0.3}
          />
        </mesh>
      ))}
    </group>
  )
}

function HighRiseBuilding({ w, d, h, wallColor, winColor, hasSolar, hasGreenRoof }: {
  w: number; d: number; h: number; wallColor: string; winColor: string
  hasSolar: boolean; hasGreenRoof: boolean
}) {
  const floors = Math.max(3, Math.floor(h / 1.1))
  const cols = Math.max(2, Math.floor(w / 0.7))
  return (
    <group>
      {/* Main body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wallColor} roughness={0.35} metalness={0.45} />
      </mesh>
      {/* Windows — all 4 faces */}
      <WindowPattern w={w} h={h} d={d} floors={floors} cols={cols} winColor={winColor} />
      <group rotation={[0, Math.PI, 0]}>
        <WindowPattern w={w} h={h} d={d} floors={floors} cols={cols} winColor={winColor} />
      </group>
      <group rotation={[0, Math.PI / 2, 0]}>
        <WindowPattern w={d} h={h} d={w} floors={floors} cols={Math.max(2, Math.floor(d / 0.7))} winColor={winColor} />
      </group>
      {/* Roof parapet */}
      <mesh position={[0, h / 2 + 0.12, 0]}>
        <boxGeometry args={[w + 0.1, 0.22, d + 0.1]} />
        <meshStandardMaterial color="#1C2333" roughness={0.9} />
      </mesh>
      {/* Rooftop structures */}
      <mesh position={[w * 0.2, h / 2 + 0.5, d * 0.1]} castShadow>
        <boxGeometry args={[0.22, 0.75, 0.22]} />
        <meshStandardMaterial color="#374151" roughness={0.9} />
      </mesh>
      <mesh position={[-w * 0.15, h / 2 + 0.35, -d * 0.2]} castShadow>
        <boxGeometry args={[0.18, 0.55, 0.18]} />
        <meshStandardMaterial color="#4B5563" roughness={0.9} />
      </mesh>
      {/* Solar panels */}
      {hasSolar && (
        <mesh position={[0, h / 2 + 0.3, 0]} rotation={[-0.2, 0.3, 0]} castShadow>
          <boxGeometry args={[w * 0.8, 0.06, d * 0.7]} />
          <meshStandardMaterial color="#1E3A5F" metalness={0.9} roughness={0.08} />
        </mesh>
      )}
      {/* Green roof */}
      {hasGreenRoof && (
        <mesh position={[0, h / 2 + 0.2, 0]}>
          <boxGeometry args={[w * 0.85, 0.18, d * 0.85]} />
          <meshStandardMaterial color="#15803D" roughness={1} />
        </mesh>
      )}
    </group>
  )
}

function MidRiseBuilding({ w, d, h, wallColor, winColor, hasSolar, hasGreenRoof }: {
  w: number; d: number; h: number; wallColor: string; winColor: string
  hasSolar: boolean; hasGreenRoof: boolean
}) {
  const floors = Math.max(2, Math.floor(h / 1.3))
  const cols = Math.max(2, Math.floor(w / 0.9))
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wallColor} roughness={0.75} metalness={0.1} />
      </mesh>
      <WindowPattern w={w} h={h} d={d} floors={floors} cols={cols} winColor={winColor} />
      <group rotation={[0, Math.PI, 0]}>
        <WindowPattern w={w} h={h} d={d} floors={floors} cols={cols} winColor={winColor} />
      </group>
      {/* Balconies on front face */}
      {Array.from({ length: Math.min(floors, 5) }, (_, i) => (
        <mesh key={i} position={[0, -h / 2 + (i + 1) * (h / (floors + 1)), d / 2 + 0.15]} castShadow>
          <boxGeometry args={[w * 0.7, 0.06, 0.3]} />
          <meshStandardMaterial color="#9CA3AF" roughness={0.9} metalness={0.1} />
        </mesh>
      ))}
      <mesh position={[0, h / 2 + 0.08, 0]}>
        <boxGeometry args={[w + 0.08, 0.14, d + 0.08]} />
        <meshStandardMaterial color="#374151" roughness={0.95} />
      </mesh>
      {hasSolar && (
        <mesh position={[0, h / 2 + 0.2, 0]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[w * 0.75, 0.05, d * 0.65]} />
          <meshStandardMaterial color="#1E3A5F" metalness={0.88} roughness={0.1} />
        </mesh>
      )}
      {hasGreenRoof && (
        <mesh position={[0, h / 2 + 0.15, 0]}>
          <boxGeometry args={[w * 0.9, 0.16, d * 0.9]} />
          <meshStandardMaterial color="#16A34A" roughness={1} />
        </mesh>
      )}
    </group>
  )
}

function LowRiseBuilding({ w, d, h, wallColor, winColor, isAging }: {
  w: number; d: number; h: number; wallColor: string; winColor: string; isAging: boolean
}) {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color={wallColor} roughness={isAging ? 0.95 : 0.8} metalness={0} />
      </mesh>
      {/* Simple windows */}
      {[[-w * 0.25, 0], [w * 0.25, 0]].map(([ox], i) => (
        <mesh key={i} position={[ox, 0, d / 2 + 0.02]}>
          <boxGeometry args={[0.3, 0.35, 0.01]} />
          <meshStandardMaterial color={winColor} emissive={winColor} emissiveIntensity={0.35} roughness={0.1} />
        </mesh>
      ))}
      {/* Pitched roof suggestion */}
      <mesh position={[0, h / 2 + 0.18, 0]} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[w * 0.98, 0.35, d * 0.98]} />
        <meshStandardMaterial color={isAging ? '#78350F' : '#374151'} roughness={1} />
      </mesh>
    </group>
  )
}

function Buildings() {
  const { params } = useSimulationStore()
  const arch = params.arch

  const items = useMemo(() => {
    const list: {
      pos: [number, number, number]
      w: number; d: number; h: number
      type: 'high' | 'mid' | 'low'
      wallColor: string; winColor: string
      hasSolar: boolean; hasGreenRoof: boolean; isAging: boolean
    }[] = []

    const GRID = 16
    const BLOCK = 5.0

    for (let gx = 0; gx < GRID; gx++) {
      for (let gz = 0; gz < GRID; gz++) {
        if (gx % 5 === 0 || gz % 5 === 0) continue

        const s = gx * 200 + gz
        const r1 = r(s), r2 = r(s + 1000), r3 = r(s + 2000), r4 = r(s + 3000)

        const cx = (gx - GRID / 2) * BLOCK + (r1 - 0.5) * 0.8
        const cz = (gz - GRID / 2) * BLOCK + (r2 - 0.5) * 0.8

        const hiT = arch.highRiseRatio / 100
        const midT = hiT + arch.midRiseRatio / 100

        let type: 'high' | 'mid' | 'low'
        let h: number, w: number, d: number
        let wallColor: string, winColor: string

        if (r1 < hiT) {
          type = 'high'
          h = 14 + r2 * 20
          w = 1.6 + r3 * 0.7
          d = 1.6 + r4 * 0.7
          const isSmart = arch.bemsRatio > 55
          wallColor = isSmart
            ? `hsl(${210 + r3 * 15},${45 + r3 * 20}%,${22 + r2 * 12}%)`
            : `hsl(${200 + r3 * 25},${12 + r3 * 15}%,${20 + r2 * 15}%)`
          winColor = arch.energyGrade <= 2 ? '#93C5FD' : isSmart ? '#BAE6FD' : '#FDE68A'
        } else if (r1 < midT) {
          type = 'mid'
          h = 5 + r2 * 8
          w = 1.8 + r3 * 0.6
          d = 1.8 + r4 * 0.6
          const isPassive = arch.passiveHouseRatio > 45
          wallColor = isPassive
            ? `hsl(${145 + r3 * 25},${22 + r3 * 18}%,${32 + r2 * 14}%)`
            : `hsl(${20 + r3 * 35},${18 + r3 * 20}%,${40 + r2 * 15}%)`
          winColor = arch.energyGrade <= 2 ? '#BAE6FD' : '#FEF3C7'
        } else {
          type = 'low'
          h = 2.0 + r2 * 2.5
          w = 2.0 + r3 * 0.5
          d = 2.0 + r4 * 0.5
          const aging = arch.agingBuildingRatio / 100
          wallColor = `hsl(${22 + r3 * 40},${18 + r3 * 18 - aging * 10}%,${42 + r2 * 18 - aging * 12}%)`
          winColor = '#FEF9C3'
        }

        list.push({
          pos: [cx, h / 2, cz],
          w, d, h, type, wallColor, winColor,
          hasSolar: arch.bipvRatio > 25 && r2 > 0.45,
          hasGreenRoof: arch.greenRoofRatio > 30 && r1 > 0.5,
          isAging: arch.agingBuildingRatio > 50 && r(s + 500) > 0.6,
        })
      }
    }
    return list
  }, [params.arch])

  return (
    <group>
      {items.map((b, i) => (
        <group key={i} position={b.pos}>
          {b.type === 'high' && (
            <HighRiseBuilding w={b.w} d={b.d} h={b.h}
              wallColor={b.wallColor} winColor={b.winColor}
              hasSolar={b.hasSolar} hasGreenRoof={b.hasGreenRoof} />
          )}
          {b.type === 'mid' && (
            <MidRiseBuilding w={b.w} d={b.d} h={b.h}
              wallColor={b.wallColor} winColor={b.winColor}
              hasSolar={b.hasSolar} hasGreenRoof={b.hasGreenRoof} />
          )}
          {b.type === 'low' && (
            <LowRiseBuilding w={b.w} d={b.d} h={b.h}
              wallColor={b.wallColor} winColor={b.winColor}
              isAging={b.isAging} />
          )}
        </group>
      ))}
    </group>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// ROADS — 차선·횡단보도·인도·연석
// ══════════════════════════════════════════════════════════════════════════════

function Roads({ visual }: { visual: VisualState }) {
  const GRID = 16
  const BLOCK = 5.0
  const ROAD_W = 2.2   // 왕복 2차선
  const CURB_W = 0.18
  const SIDE_W = 0.55

  const asphalt = visual.trafficDensity > 0.72 ? '#1A1A1A' : '#252525'
  const total = GRID * BLOCK

  const lanePositions = useMemo(() => {
    const lanes: number[] = []
    for (let i = 0; i < GRID; i++) if (i % 5 === 0) lanes.push((i - GRID / 2) * BLOCK)
    return lanes
  }, [])

  return (
    <group>
      {lanePositions.map((p, li) => (
        <group key={li}>
          {/* ── Horizontal road ── */}
          {/* Asphalt base */}
          <mesh position={[0, 0.03, p]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[total, ROAD_W]} />
            <meshStandardMaterial color={asphalt} roughness={0.97} />
          </mesh>
          {/* Centre line */}
          <mesh position={[0, 0.04, p]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[total, 0.045]} />
            <meshStandardMaterial color="#F5D060" roughness={1} />
          </mesh>
          {/* Lane dashes (right lane) */}
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} position={[-total / 2 + i * (total / 14) + total / 28, 0.041, p + ROAD_W * 0.27]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.4, 0.03]} />
              <meshStandardMaterial color="#FFFFFF" roughness={1} transparent opacity={0.55} />
            </mesh>
          ))}
          {/* Curbs */}
          {[-1, 1].map(s => (
            <mesh key={s} position={[0, 0.05, p + s * (ROAD_W / 2 + CURB_W / 2)]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[total, CURB_W]} />
              <meshStandardMaterial color="#6B7280" roughness={0.85} />
            </mesh>
          ))}
          {/* Sidewalks */}
          {[-1, 1].map(s => (
            <mesh key={s} position={[0, 0.025, p + s * (ROAD_W / 2 + CURB_W + SIDE_W / 2)]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[total, SIDE_W]} />
              <meshStandardMaterial color="#9CA3AF" roughness={0.88} />
            </mesh>
          ))}

          {/* ── Vertical road ── */}
          <mesh position={[p, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[ROAD_W, total]} />
            <meshStandardMaterial color={asphalt} roughness={0.97} />
          </mesh>
          <mesh position={[p, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.045, total]} />
            <meshStandardMaterial color="#F5D060" roughness={1} />
          </mesh>
          {Array.from({ length: 14 }, (_, i) => (
            <mesh key={i} position={[p + ROAD_W * 0.27, 0.041, -total / 2 + i * (total / 14) + total / 28]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.03, 1.4]} />
              <meshStandardMaterial color="#FFFFFF" roughness={1} transparent opacity={0.55} />
            </mesh>
          ))}
          {[-1, 1].map(s => (
            <mesh key={s} position={[p + s * (ROAD_W / 2 + CURB_W / 2), 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[CURB_W, total]} />
              <meshStandardMaterial color="#6B7280" roughness={0.85} />
            </mesh>
          ))}
          {[-1, 1].map(s => (
            <mesh key={s} position={[p + s * (ROAD_W / 2 + CURB_W + SIDE_W / 2), 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[SIDE_W, total]} />
              <meshStandardMaterial color="#9CA3AF" roughness={0.88} />
            </mesh>
          ))}
        </group>
      ))}

      {/* ── 횡단보도 at intersections ── */}
      {lanePositions.flatMap((px, i) =>
        lanePositions.map((pz, j) => (
          <group key={`cross-${i}-${j}`}>
            {/* H-direction crosswalk */}
            {Array.from({ length: 5 }, (_, k) => (
              <mesh key={k} position={[px + (k - 2) * 0.28, 0.045, pz + ROAD_W * 0.62 + 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.18, ROAD_W * 0.38]} />
                <meshStandardMaterial color="#E5E7EB" roughness={1} transparent opacity={0.8} />
              </mesh>
            ))}
            {Array.from({ length: 5 }, (_, k) => (
              <mesh key={k} position={[px + (k - 2) * 0.28, 0.045, pz - ROAD_W * 0.62 - 0.02]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.18, ROAD_W * 0.38]} />
                <meshStandardMaterial color="#E5E7EB" roughness={1} transparent opacity={0.8} />
              </mesh>
            ))}
          </group>
        ))
      )}
    </group>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// CARS — 현실적 차체 형상
// ══════════════════════════════════════════════════════════════════════════════

function RealisticCar({ isEV, colorH, colorS, colorL }: {
  isEV: boolean; colorH: number; colorS: number; colorL: number
}) {
  const bodyColor = `hsl(${colorH},${colorS}%,${colorL}%)`
  const glassColor = '#1C2333'
  const wheelColor = '#111111'
  const lightColor = isEV ? '#93C5FD' : '#FEFCE8'

  return (
    <group>
      {/* Hood */}
      <mesh position={[0.28, 0.13, 0]} castShadow>
        <boxGeometry args={[0.32, 0.14, 0.38]} />
        <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.6} />
      </mesh>
      {/* Main body */}
      <mesh position={[0, 0.14, 0]} castShadow>
        <boxGeometry args={[0.52, 0.16, 0.42]} />
        <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.6} />
      </mesh>
      {/* Trunk */}
      <mesh position={[-0.28, 0.13, 0]} castShadow>
        <boxGeometry args={[0.28, 0.13, 0.38]} />
        <meshStandardMaterial color={bodyColor} roughness={0.35} metalness={0.6} />
      </mesh>
      {/* Cabin / windshield */}
      <mesh position={[0.06, 0.27, 0]}>
        <boxGeometry args={[0.36, 0.16, 0.37]} />
        <meshStandardMaterial color={glassColor} roughness={0.05} metalness={0.1} transparent opacity={0.82} />
      </mesh>
      {/* Wheels x4 */}
      {[[0.25, -0.01, 0.22], [0.25, -0.01, -0.22], [-0.25, -0.01, 0.22], [-0.25, -0.01, -0.22]].map(([wx, wy, wz], i) => (
        <mesh key={i} position={[wx, wy, wz]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.085, 0.085, 0.09, 8]} />
          <meshStandardMaterial color={wheelColor} roughness={0.9} />
        </mesh>
      ))}
      {/* Headlights */}
      <mesh position={[0.44, 0.14, 0.12]}>
        <boxGeometry args={[0.04, 0.055, 0.12]} />
        <meshStandardMaterial color={lightColor} emissive={lightColor} emissiveIntensity={1.2} />
      </mesh>
      <mesh position={[0.44, 0.14, -0.12]}>
        <boxGeometry args={[0.04, 0.055, 0.12]} />
        <meshStandardMaterial color={lightColor} emissive={lightColor} emissiveIntensity={1.2} />
      </mesh>
      {/* Taillights */}
      <mesh position={[-0.43, 0.14, 0.13]}>
        <boxGeometry args={[0.03, 0.06, 0.1]} />
        <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.9} />
      </mesh>
      <mesh position={[-0.43, 0.14, -0.13]}>
        <boxGeometry args={[0.03, 0.06, 0.1]} />
        <meshStandardMaterial color="#EF4444" emissive="#EF4444" emissiveIntensity={0.9} />
      </mesh>
    </group>
  )
}

function Cars({ visual }: { visual: VisualState }) {
  const { params } = useSimulationStore()
  const GRID = 16; const BLOCK = 5.0
  const HALF = (GRID * BLOCK) / 2
  const carCount = Math.max(4, Math.floor((1 - params.urban.transitCoverage / 120) * 30))

  const lanes = useMemo(() => {
    const ls: number[] = []
    for (let i = 0; i < GRID; i++) if (i % 5 === 0) ls.push((i - GRID / 2) * BLOCK)
    return ls
  }, [])

  const cars = useMemo(() => Array.from({ length: carCount }, (_, i) => {
    const isEV = r(i * 55) < visual.evRatio
    const hue = isEV
      ? 195 + r(i * 33) * 40            // EV: 파랑/청록
      : Math.floor(r(i * 77) * 360)     // 내연차: 랜덤
    const sat = isEV ? 65 : 15 + r(i * 21) * 30
    const lit = isEV ? 55 : 30 + r(i * 43) * 35
    return {
      lane: lanes[i % lanes.length] + (i % 2 === 0 ? 0.48 : -0.48),
      offset: r(i * 99) * GRID * BLOCK - HALF,
      speed: (2.5 + r(i * 77) * 3.5) * (isEV ? 1.1 : 1),
      dir: i % 2 === 0 ? 'x' : 'z' as 'x' | 'z',
      isEV, hue, sat, lit,
    }
  }), [carCount, visual.evRatio, lanes])

  const refs = useRef<(THREE.Group | null)[]>([])

  useFrame((_, dt) => {
    cars.forEach((c, i) => {
      const m = refs.current[i]
      if (!m) return
      if (c.dir === 'x') { m.position.x += dt * c.speed; if (m.position.x > HALF) m.position.x = -HALF }
      else                { m.position.z += dt * c.speed; if (m.position.z > HALF) m.position.z = -HALF }
    })
  })

  return (
    <group>
      {cars.map((c, i) => (
        <group
          key={i}
          ref={el => { refs.current[i] = el }}
          position={[c.dir === 'x' ? c.offset : c.lane, 0.1, c.dir === 'z' ? c.offset : c.lane]}
          rotation={[0, c.dir === 'x' ? 0 : Math.PI / 2, 0]}
        >
          <RealisticCar isEV={c.isEV} colorH={c.hue} colorS={c.sat} colorL={c.lit} />
        </group>
      ))}
    </group>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// FOREST — 군락 클러스터 + 침엽수·활엽수 혼합
// ══════════════════════════════════════════════════════════════════════════════

function TreePine({ h, darkColor, lightColor }: { h: number; darkColor: THREE.Color; lightColor: THREE.Color }) {
  return (
    <group>
      <mesh position={[0, h * 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.12, h * 0.44, 6]} />
        <meshStandardMaterial color="#4A2E0A" roughness={1} />
      </mesh>
      <mesh position={[0, h * 0.55, 0]} castShadow>
        <coneGeometry args={[h * 0.32, h * 0.55, 7]} />
        <meshStandardMaterial color={darkColor} roughness={0.95} />
      </mesh>
      <mesh position={[0, h * 0.82, 0]} castShadow>
        <coneGeometry args={[h * 0.22, h * 0.40, 7]} />
        <meshStandardMaterial color={lightColor} roughness={0.95} />
      </mesh>
      <mesh position={[0, h * 1.02, 0]} castShadow>
        <coneGeometry args={[h * 0.13, h * 0.28, 6]} />
        <meshStandardMaterial color={lightColor} roughness={0.95} />
      </mesh>
    </group>
  )
}

function TreeBroad({ h, color }: { h: number; color: THREE.Color }) {
  return (
    <group>
      <mesh position={[0, h * 0.28, 0]} castShadow>
        <cylinderGeometry args={[0.09, 0.14, h * 0.56, 7]} />
        <meshStandardMaterial color="#3D1F08" roughness={1} />
      </mesh>
      <mesh position={[0, h * 0.75, 0]} castShadow>
        <sphereGeometry args={[h * 0.36, 8, 6]} />
        <meshStandardMaterial color={color} roughness={0.92} />
      </mesh>
      <mesh position={[h * 0.15, h * 0.88, h * 0.1]} castShadow>
        <sphereGeometry args={[h * 0.24, 7, 5]} />
        <meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.85)} roughness={0.94} />
      </mesh>
      <mesh position={[-h * 0.1, h * 0.9, -h * 0.1]} castShadow>
        <sphereGeometry args={[h * 0.2, 6, 4]} />
        <meshStandardMaterial color={new THREE.Color(color).multiplyScalar(0.9)} roughness={0.94} />
      </mesh>
    </group>
  )
}

function Forest({ visual }: { visual: VisualState }) {
  const GRID = 16; const BLOCK = 5.0

  // 숲 클러스터 위치 (도시 외곽 + 공원 구역)
  const clusters = useMemo(() => [
    { cx: 0,   cz: 0,   radius: 5,  count: 18, isPark: true  },
    { cx: 28,  cz: 28,  radius: 7,  count: 25, isPark: false },
    { cx: -28, cz: -28, radius: 7,  count: 25, isPark: false },
    { cx: 28,  cz: -28, radius: 6,  count: 20, isPark: false },
    { cx: -28, cz: 28,  radius: 6,  count: 20, isPark: false },
    { cx: 48,  cz: 0,   radius: 9,  count: 35, isPark: false },
    { cx: -48, cz: 0,   radius: 9,  count: 35, isPark: false },
    { cx: 0,   cz: 48,  radius: 8,  count: 30, isPark: false },
    { cx: 0,   cz: -48, radius: 8,  count: 30, isPark: false },
  ], [])

  const trees = useMemo(() => {
    const list: {
      x: number; z: number; h: number
      type: 'pine' | 'broad'; seed: number
    }[] = []
    clusters.forEach((cl, ci) => {
      for (let k = 0; k < cl.count; k++) {
        const s = ci * 500 + k * 17
        const angle = r(s) * Math.PI * 2
        const rad = r(s + 1) * cl.radius
        list.push({
          x: cl.cx + Math.cos(angle) * rad,
          z: cl.cz + Math.sin(angle) * rad,
          h: cl.isPark ? 2.8 + r(s + 2) * 1.5 : 3.5 + r(s + 2) * 3.5,
          type: r(s + 3) > 0.45 ? 'broad' : 'pine',
          seed: s,
        })
      }
    })
    return list
  }, [clusters])

  // 녹지율에 따라 표시 비율 결정
  const visibleCount = Math.floor(trees.length * (0.15 + visual.greenery * 0.85))

  // 녹지율 → 나무 색상
  const pineLight = new THREE.Color().setHSL(0.32, 0.55 + visual.greenery * 0.25, 0.20 + visual.greenery * 0.12)
  const pineDark  = new THREE.Color().setHSL(0.32, 0.50 + visual.greenery * 0.20, 0.14 + visual.greenery * 0.08)
  const broadLeaf = new THREE.Color().setHSL(0.29, 0.50 + visual.greenery * 0.30, 0.22 + visual.greenery * 0.14)

  return (
    <group>
      {/* 공원 잔디 패치 */}
      {clusters.filter(c => c.isPark).map((cl, i) => (
        <mesh key={i} position={[cl.cx, 0.01, cl.cz]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[cl.radius * 1.3, 16]} />
          <meshStandardMaterial color={new THREE.Color().setHSL(0.3, 0.5 + visual.greenery * 0.3, 0.2 + visual.greenery * 0.15)} roughness={1} />
        </mesh>
      ))}
      {/* 외곽 녹지 베이스 */}
      {clusters.filter(c => !c.isPark).map((cl, i) => (
        <mesh key={i} position={[cl.cx, 0.005, cl.cz]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[cl.radius * 1.15, 12]} />
          <meshStandardMaterial color={new THREE.Color().setHSL(0.31, 0.45 + visual.greenery * 0.25, 0.18 + visual.greenery * 0.1)} roughness={1} />
        </mesh>
      ))}
      {/* 나무들 */}
      {trees.slice(0, visibleCount).map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          {t.type === 'pine'
            ? <TreePine h={t.h} darkColor={pineDark} lightColor={pineLight} />
            : <TreeBroad h={t.h} color={broadLeaf} />
          }
        </group>
      ))}
    </group>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// GROUND
// ══════════════════════════════════════════════════════════════════════════════

function Ground({ visual }: { visual: VisualState }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(() => {
    if (!ref.current) return
    L.greenery += (visual.greenery - L.greenery) * 0.025
    ;(ref.current.material as THREE.MeshStandardMaterial).color
      .setHSL(0.28, 0.22 + L.greenery * 0.28, 0.17 + L.greenery * 0.10)
  })
  return (
    <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[200, 200, 4, 4]} />
      <meshStandardMaterial color="#2D3B22" roughness={1} />
    </mesh>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// RIVER
// ══════════════════════════════════════════════════════════════════════════════

function River() {
  const ref = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (!ref.current) return
    ;(ref.current.material as THREE.MeshStandardMaterial).color
      .setHSL(0.58, 0.55, 0.25 + Math.sin(clock.elapsedTime * 0.4) * 0.03)
  })
  return (
    <group>
      <mesh ref={ref} position={[52, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0.12]}>
        <planeGeometry args={[7, 130]} />
        <meshStandardMaterial color="#1E3A5F" roughness={0.08} metalness={0.4} />
      </mesh>
      {[-1, 1].map(s => (
        <mesh key={s} position={[52 + s * 4, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0.12]}>
          <planeGeometry args={[1.5, 130]} />
          <meshStandardMaterial color="#374151" roughness={0.9} />
        </mesh>
      ))}
    </group>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// ENERGY FACILITIES
// ══════════════════════════════════════════════════════════════════════════════

function WindTurbine({ pos }: { pos: [number, number, number] }) {
  const blades = useRef<THREE.Group>(null)
  useFrame((_, dt) => { if (blades.current) blades.current.rotation.z += dt * 1.0 })
  return (
    <group position={pos}>
      <mesh position={[0, 7, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.2, 14, 7]} />
        <meshStandardMaterial color="#E5E7EB" roughness={0.25} />
      </mesh>
      <group ref={blades} position={[0, 14.1, 0.2]}>
        {[0, 120, 240].map((deg, i) => (
          <mesh key={i} rotation={[0, 0, deg * Math.PI / 180]} castShadow>
            <boxGeometry args={[0.1, 5.2, 0.055]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.25} metalness={0.1} />
          </mesh>
        ))}
      </group>
      <mesh position={[0, 14.1, 0]}>
        <sphereGeometry args={[0.22, 8, 6]} />
        <meshStandardMaterial color="#D1D5DB" />
      </mesh>
    </group>
  )
}

function PowerPlants({ visual }: { visual: VisualState }) {
  const { params } = useSimulationStore()
  const env = params.env
  return (
    <group>
      {env.coalRatio > 8 && (
        <group position={[-55, 0, -40]}>
          <mesh position={[0, 4, 0]} castShadow>
            <boxGeometry args={[8, 8, 6]} />
            <meshStandardMaterial color="#374151" roughness={0.9} />
          </mesh>
          {[[-2, 0], [2, 0]].map(([ox], ci) => (
            <group key={ci} position={[ox, 0, -1]}>
              <mesh position={[0, 9, 0]} castShadow>
                <cylinderGeometry args={[0.55, 0.7, 18, 8]} />
                <meshStandardMaterial color="#4B5563" roughness={0.9} />
              </mesh>
              <mesh position={[0, 17.5, 0]}>
                <cylinderGeometry args={[0.57, 0.57, 0.6, 8]} />
                <meshStandardMaterial color="#DC2626" />
              </mesh>
            </group>
          ))}
        </group>
      )}
      {env.solarRatio > 12 && (
        <group position={[-55, 0, 25]}>
          {Array.from({ length: 20 }, (_, i) => (
            <mesh key={i} position={[(i % 5) * 3.2 - 6.4, 0.7, Math.floor(i / 5) * 2.5]} rotation={[-0.32, 0, 0]} castShadow>
              <boxGeometry args={[2.6, 0.07, 1.6]} />
              <meshStandardMaterial color="#1E3A5F" metalness={0.9} roughness={0.07} />
            </mesh>
          ))}
        </group>
      )}
      {env.windRatio > 10 && (
        <group>
          {[[-8], [0], [8]].map(([z], i) => <WindTurbine key={i} pos={[62, 0, z]} />)}
          {env.windRatio > 35 && [[-14], [14]].map(([z], i) => <WindTurbine key={i} pos={[68, 0, z]} />)}
        </group>
      )}
      <group position={[55, 0, -40]}>
        <mesh position={[0, 3, 0]} castShadow>
          <boxGeometry args={[6, 6, 5]} />
          <meshStandardMaterial color={env.recyclingRatio > 55 ? '#065F46' : '#78350F'} roughness={0.8} />
        </mesh>
        <mesh position={[0, 8.5, 0]} castShadow>
          <cylinderGeometry args={[0.45, 0.55, 6, 8]} />
          <meshStandardMaterial color={env.recyclingRatio > 55 ? '#059669' : '#92400E'} roughness={0.8} />
        </mesh>
      </group>
    </group>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// SMOKE PARTICLES
// ══════════════════════════════════════════════════════════════════════════════

function SmokeParticles({ visual }: { visual: VisualState }) {
  const ref = useRef<THREE.Points>(null)
  const COUNT = 100
  const [pos, vel] = useMemo(() => {
    const p = new Float32Array(COUNT * 3)
    const v = new Float32Array(COUNT * 3)
    for (let i = 0; i < COUNT; i++) {
      p[i*3]   = -55 + (r(i) - 0.5) * 5
      p[i*3+1] = 18 + r(i+100) * 12
      p[i*3+2] = -40 + (r(i+200) - 0.5) * 5
      v[i*3]   = (r(i+300) - 0.5) * 0.35
      v[i*3+1] = 0.6 + r(i+400) * 1.0
      v[i*3+2] = (r(i+500) - 0.5) * 0.35
    }
    return [p, v]
  }, [])

  useFrame((_, dt) => {
    if (!ref.current) return
    const arr = ref.current.geometry.attributes.position.array as Float32Array
    for (let i = 0; i < COUNT; i++) {
      arr[i*3]   += vel[i*3]   * dt
      arr[i*3+1] += vel[i*3+1] * dt
      arr[i*3+2] += vel[i*3+2] * dt
      if (arr[i*3+1] > 40) {
        arr[i*3]   = -55 + (r(i*99) - 0.5) * 5
        arr[i*3+1] = 18
        arr[i*3+2] = -40 + (r(i*77) - 0.5) * 5
      }
    }
    ref.current.geometry.attributes.position.needsUpdate = true
  })

  if (visual.smokeIntensity < 0.04) return null
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[pos, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.85} color="#78716C" transparent
        opacity={visual.smokeIntensity * 0.42} sizeAttenuation depthWrite={false} />
    </points>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// EV CHARGING STATIONS
// ══════════════════════════════════════════════════════════════════════════════

function EVStations({ visual }: { visual: VisualState }) {
  if (visual.evRatio < 0.18) return null
  const count = Math.floor(visual.evRatio * 10)
  const pos = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (r(i*33) - 0.5) * 60, z: (r(i*44) - 0.5) * 60,
  })), [count])
  return (
    <group>
      {pos.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.9, 0]}>
            <boxGeometry args={[0.28, 1.8, 0.18]} />
            <meshStandardMaterial color="#1D4ED8" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.6, 0.1]}>
            <boxGeometry args={[0.18, 0.28, 0.04]} />
            <meshStandardMaterial color="#BFDBFE" emissive="#93C5FD" emissiveIntensity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// SKY + LIGHTING
// ══════════════════════════════════════════════════════════════════════════════

function DynamicSky({ visual }: { visual: VisualState }) {
  const { scene } = useThree()
  useEffect(() => { scene.fog = new THREE.FogExp2('#87CEEB', 0.003) }, [scene])
  useFrame(() => {
    L.fog += (visual.sky.fogDensity * 0.016 - L.fog) * 0.04
    if (scene.fog) {
      (scene.fog as THREE.FogExp2).density = L.fog
      ;(scene.fog as THREE.FogExp2).color.lerp(new THREE.Color(visual.sky.color), 0.03)
    }
  })
  const turbidity = 2 + visual.sky.haze * 18
  return (
    <Sky distance={450000} sunPosition={[80, 22, -60]}
      turbidity={turbidity} rayleigh={Math.max(0.1, 1.4 - visual.sky.haze)}
      mieCoefficient={0.005 + visual.sky.haze * 0.028} mieDirectionalG={0.82} />
  )
}

function SunLight({ visual }: { visual: VisualState }) {
  const ref = useRef<THREE.DirectionalLight>(null)
  useFrame(() => {
    if (!ref.current) return
    L.smoke += (visual.smokeIntensity - L.smoke) * 0.04
    ref.current.intensity = 1.9 - L.smoke * 0.9
    ref.current.color.setHSL(0.1, 0.28 - L.smoke * 0.18, 0.96 - L.smoke * 0.18)
  })
  return (
    <directionalLight ref={ref} position={[60, 80, 40]} intensity={1.9} castShadow
      shadow-mapSize={[2048, 2048]} shadow-camera-far={220}
      shadow-camera-left={-90} shadow-camera-right={90}
      shadow-camera-top={90} shadow-camera-bottom={-90} />
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// AMBIENT SOUND UPDATER
// ══════════════════════════════════════════════════════════════════════════════

function AmbientSoundUpdater({ visual }: { visual: VisualState }) {
  const { params } = useSimulationStore()
  const frame = useRef(0)
  useFrame(() => {
    if (++frame.current % 60 !== 0 || !soundEngine.ready) return
    soundEngine.updateAmbient({
      trafficDensity: visual.trafficDensity,
      greenery: visual.greenery,
      smokeIntensity: visual.smokeIntensity,
      windRatio: params.env.windRatio,
    })
  })
  return null
}

// ══════════════════════════════════════════════════════════════════════════════
// SCENE ASSEMBLY
// ══════════════════════════════════════════════════════════════════════════════

function CityContent() {
  const { visual } = useSimulationStore()
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const onDown = useCallback(() => { if (soundEngine.ready) soundEngine.onCameraStart() }, [])
  const onUp   = useCallback(() => {
    if (!soundEngine.ready) return
    if (stopTimer.current) clearTimeout(stopTimer.current)
    stopTimer.current = setTimeout(() => soundEngine.onCameraStop(), 80)
  }, [])

  if (!visual) return null
  return (
    <>
      <DynamicSky visual={visual} />
      <ambientLight intensity={0.32} color="#C8D8EA" />
      <SunLight visual={visual} />
      <hemisphereLight args={['#87CEEB', '#2D3B22', 0.22]} />

      <Ground visual={visual} />
      <Roads visual={visual} />
      <Buildings />
      <Forest visual={visual} />
      <River />
      <PowerPlants visual={visual} />
      <Cars visual={visual} />
      <EVStations visual={visual} />
      <SmokeParticles visual={visual} />
      <AmbientSoundUpdater visual={visual} />

      <OrbitControls enablePan enableZoom enableRotate
        minDistance={8} maxDistance={160}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 2, 0]} dampingFactor={0.07} enableDamping />

      <mesh visible={false} onPointerDown={onDown} onPointerUp={onUp} onPointerLeave={onUp}>
        <planeGeometry args={[1000, 1000]} />
        <meshBasicMaterial />
      </mesh>
    </>
  )
}

export function CityScene() {
  const onWheel = useCallback(() => {
    if (soundEngine.ready) {
      soundEngine.onCameraStart()
      setTimeout(() => soundEngine.onCameraStop(), 280)
    }
  }, [])

  return (
    <Canvas onWheel={onWheel}
      camera={{ position: [42, 36, 42], fov: 46 }}
      shadows="soft"
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15, outputColorSpace: THREE.SRGBColorSpace }}>
      <CityContent />
    </Canvas>
  )
}
