import { useRef, useMemo, useEffect, useCallback } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sky } from '@react-three/drei'
import * as THREE from 'three'
import { useSimulationStore } from '@/store/simulationStore'
import type { VisualState } from '@/types/simulation'
import { soundEngine } from '@/audio/soundEngine'

// ─── Seeded pseudo-random ──────────────────────────────────────────────────────
const rng = (seed: number) => {
  const x = Math.sin(seed) * 43758.5453123
  return x - Math.floor(x)
}

// ─── Smooth visual lerp state ──────────────────────────────────────────────────
const lerpedVisual = {
  greenery: 0.3,
  smokeIntensity: 0.2,
  trafficDensity: 0.5,
  evRatio: 0.2,
  skyTurbidity: 4,
  skyAzimuth: 0.25,
  fogDensity: 0.005,
}

// ─── Buildings ────────────────────────────────────────────────────────────────

type BuildingData = {
  pos: [number, number, number]
  w: number; d: number; h: number
  wallColor: string
  windowColor: string
  roofColor: string
  hasGreenRoof: boolean
  hasSolar: boolean
  type: 'high' | 'mid' | 'low' | 'industrial' | 'special'
}

function useBuildings() {
  const { params } = useSimulationStore()
  const arch = params.arch

  return useMemo<BuildingData[]>(() => {
    const list: BuildingData[] = []
    const GRID = 18
    const BLOCK = 4.5   // meters per cell
    const ROAD = 1.4    // road width in cells

    for (let gx = 0; gx < GRID; gx++) {
      for (let gz = 0; gz < GRID; gz++) {
        // Road grid: every 5 cells
        if (gx % 5 === 0 || gz % 5 === 0) continue

        const seed = gx * 100 + gz
        const r1 = rng(seed)
        const r2 = rng(seed + 1000)
        const r3 = rng(seed + 2000)
        const r4 = rng(seed + 3000)

        const cx = (gx - GRID / 2) * BLOCK
        const cz = (gz - GRID / 2) * BLOCK

        // Jitter within block
        const jx = (r1 - 0.5) * 0.6
        const jz = (r2 - 0.5) * 0.6

        const highT = arch.highRiseRatio / 100
        const midT = highT + arch.midRiseRatio / 100

        let type: BuildingData['type']
        let h: number, w: number, d: number
        let wallColor: string, windowColor: string, roofColor: string

        if (r1 < highT) {
          type = 'high'
          h = 12 + r2 * 18
          w = 1.4 + r3 * 0.6
          d = 1.4 + r4 * 0.6
          // Glass facades: smart=blue-grey, normal=dark grey
          wallColor = arch.bemsRatio > 60
            ? `hsl(${210 + r3 * 20},${40 + r3 * 20}%,${30 + r2 * 15}%)`
            : `hsl(${200 + r3 * 30},${10 + r3 * 20}%,${22 + r2 * 18}%)`
          windowColor = arch.bemsRatio > 60 ? '#93C5FD' : '#FDE68A'
          roofColor = arch.greenRoofRatio > 50 && r1 > 0.5 ? '#166534' : '#1F2937'
        } else if (r1 < midT) {
          type = 'mid'
          h = 4 + r2 * 7
          w = 1.6 + r3 * 0.5
          d = 1.6 + r4 * 0.5
          wallColor = arch.passiveHouseRatio > 50
            ? `hsl(${140 + r3 * 30},${25 + r3 * 20}%,${30 + r2 * 15}%)`
            : `hsl(${25 + r3 * 30},${15 + r3 * 20}%,${38 + r2 * 18}%)`
          windowColor = arch.energyGrade <= 2 ? '#BAE6FD' : '#FEF3C7'
          roofColor = arch.greenRoofRatio > 35 && r2 > 0.4 ? '#15803D' : '#374151'
        } else if (r1 < 0.85) {
          type = 'low'
          h = 1.5 + r2 * 2.5
          w = 1.8 + r3 * 0.4
          d = 1.8 + r4 * 0.4
          const oldness = arch.agingBuildingRatio / 100
          wallColor = `hsl(${25 + r3 * 40},${15 + r3 * 20 - oldness * 10}%,${40 + r2 * 20 - oldness * 15}%)`
          windowColor = '#FEF9C3'
          roofColor = arch.greenRoofRatio > 20 && r3 > 0.6 ? '#16A34A' : '#4B5563'
        } else {
          type = 'special'
          h = 3 + r2 * 3
          w = 2.2
          d = 2.2
          wallColor = `hsl(${200 + r3 * 60},${20}%,${35 + r2 * 10}%)`
          windowColor = '#E0F2FE'
          roofColor = '#1E40AF'
        }

        list.push({
          pos: [cx + jx, h / 2, cz + jz],
          w, d, h, wallColor, windowColor, roofColor,
          hasGreenRoof: roofColor === '#166534' || roofColor === '#15803D' || roofColor === '#16A34A',
          hasSolar: arch.bipvRatio > 30 && r1 > 0.5,
          type,
        })
      }
    }
    return list
  }, [params.arch])
}

function BuildingMesh({ b }: { b: BuildingData }) {
  return (
    <group position={b.pos}>
      {/* Main body */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[b.w, b.h, b.d]} />
        <meshStandardMaterial color={b.wallColor} roughness={0.7} metalness={0.15} />
      </mesh>
      {/* Window rows — emissive stripes */}
      {b.type !== 'low' && (
        <mesh position={[0, 0, b.d / 2 + 0.01]}>
          <boxGeometry args={[b.w * 0.7, b.h * 0.85, 0.02]} />
          <meshStandardMaterial
            color={b.windowColor}
            emissive={b.windowColor}
            emissiveIntensity={0.4}
            transparent
            opacity={0.25}
            roughness={0.1}
          />
        </mesh>
      )}
      {/* Roof */}
      <mesh position={[0, b.h / 2 + 0.05, 0]} receiveShadow>
        <boxGeometry args={[b.w, 0.1, b.d]} />
        <meshStandardMaterial color={b.roofColor} roughness={0.9} />
      </mesh>
      {/* Green roof vegetation */}
      {b.hasGreenRoof && (
        <mesh position={[0, b.h / 2 + 0.18, 0]}>
          <boxGeometry args={[b.w * 0.8, 0.15, b.d * 0.8]} />
          <meshStandardMaterial color="#16A34A" roughness={1} />
        </mesh>
      )}
      {/* Solar panels */}
      {b.hasSolar && (
        <mesh position={[0, b.h / 2 + 0.25, 0]} rotation={[-0.3, 0, 0]}>
          <boxGeometry args={[b.w * 0.9, 0.06, b.d * 0.7]} />
          <meshStandardMaterial color="#1E3A5F" metalness={0.9} roughness={0.1} />
        </mesh>
      )}
    </group>
  )
}

function Buildings() {
  const buildings = useBuildings()
  return (
    <group>
      {buildings.map((b, i) => <BuildingMesh key={i} b={b} />)}
    </group>
  )
}

// ─── Roads & Sidewalks ────────────────────────────────────────────────────────

function Roads({ visual }: { visual: VisualState }) {
  const GRID = 18
  const BLOCK = 4.5
  const ROAD_W = 1.4

  // Color: high traffic = darker / worn asphalt
  const asphaltColor = visual.trafficDensity > 0.75 ? '#1C1C1C' : '#2D2D2D'

  const roadSegments = useMemo(() => {
    const segs: { x: number; z: number; dir: 'h' | 'v' }[] = []
    const total = GRID * BLOCK
    for (let i = 0; i < GRID; i++) {
      if (i % 5 !== 0) continue
      const p = (i - GRID / 2) * BLOCK
      segs.push({ x: 0, z: p, dir: 'h' })
      segs.push({ x: p, z: 0, dir: 'v' })
    }
    return segs
  }, [])

  return (
    <group>
      {roadSegments.map((s, i) => (
        <group key={i}>
          {/* Asphalt */}
          <mesh
            position={[s.dir === 'v' ? s.x : 0, 0.02, s.dir === 'h' ? s.z : 0]}
            rotation={[-Math.PI / 2, 0, s.dir === 'v' ? Math.PI / 2 : 0]}
            receiveShadow
          >
            <planeGeometry args={[GRID * BLOCK, ROAD_W]} />
            <meshStandardMaterial color={asphaltColor} roughness={0.95} />
          </mesh>
          {/* Center dashed line */}
          <mesh
            position={[s.dir === 'v' ? s.x : 0, 0.03, s.dir === 'h' ? s.z : 0]}
            rotation={[-Math.PI / 2, 0, s.dir === 'v' ? Math.PI / 2 : 0]}
          >
            <planeGeometry args={[GRID * BLOCK, 0.04]} />
            <meshStandardMaterial color="#F5D060" roughness={1} />
          </mesh>
          {/* Sidewalk strips */}
          {[-1, 1].map(side => (
            <mesh
              key={side}
              position={[
                s.dir === 'v' ? s.x + side * (ROAD_W / 2 + 0.18) : 0,
                0.015,
                s.dir === 'h' ? s.z + side * (ROAD_W / 2 + 0.18) : 0,
              ]}
              rotation={[-Math.PI / 2, 0, s.dir === 'v' ? Math.PI / 2 : 0]}
              receiveShadow
            >
              <planeGeometry args={[GRID * BLOCK, 0.35]} />
              <meshStandardMaterial color="#9CA3AF" roughness={0.9} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

// ─── Moving Cars ─────────────────────────────────────────────────────────────

type CarData = { lane: number; offset: number; speed: number; dir: 'x' | 'z'; isEV: boolean }

function Cars({ visual }: { visual: VisualState }) {
  const { params } = useSimulationStore()
  const carCount = Math.floor((1 - params.urban.transitCoverage / 120) * 24)

  const cars = useMemo<CarData[]>(() => {
    const GRID = 18; const BLOCK = 4.5
    const lanes: number[] = []
    for (let i = 0; i < GRID; i++) {
      if (i % 5 === 0) lanes.push((i - GRID / 2) * BLOCK)
    }
    return Array.from({ length: carCount }, (_, i) => ({
      lane: lanes[i % lanes.length] + (i % 2 === 0 ? 0.3 : -0.3),
      offset: rng(i * 99) * GRID * BLOCK - (GRID * BLOCK) / 2,
      speed: 3 + rng(i * 77) * 4,
      dir: i % 2 === 0 ? 'x' : 'z',
      isEV: rng(i * 55) < visual.evRatio,
    }))
  }, [carCount, visual.evRatio])

  const refs = useRef<(THREE.Group | null)[]>([])

  useFrame((_, delta) => {
    const HALF = (18 * 4.5) / 2
    cars.forEach((car, i) => {
      const mesh = refs.current[i]
      if (!mesh) return
      if (car.dir === 'x') {
        mesh.position.x += delta * car.speed
        if (mesh.position.x > HALF) mesh.position.x = -HALF
      } else {
        mesh.position.z += delta * car.speed
        if (mesh.position.z > HALF) mesh.position.z = -HALF
      }
    })
  })

  return (
    <group>
      {cars.map((car, i) => (
        <group
          key={i}
          ref={el => { refs.current[i] = el }}
          position={[
            car.dir === 'x' ? car.offset : car.lane,
            0.18,
            car.dir === 'z' ? car.offset : car.lane,
          ]}
          rotation={[0, car.dir === 'x' ? 0 : Math.PI / 2, 0]}
        >
          {/* Car body */}
          <mesh castShadow>
            <boxGeometry args={[0.7, 0.22, 0.35]} />
            <meshStandardMaterial
              color={car.isEV
                ? `hsl(${200 + i * 17},70%,55%)`
                : `hsl(${i * 37 % 360},20%,${35 + (i % 3) * 15}%)`}
              roughness={0.4}
              metalness={0.5}
            />
          </mesh>
          {/* Cabin */}
          <mesh position={[0, 0.17, 0]}>
            <boxGeometry args={[0.35, 0.17, 0.3]} />
            <meshStandardMaterial color="#1E293B" roughness={0.1} metalness={0.3} transparent opacity={0.85} />
          </mesh>
          {/* Headlights */}
          <mesh position={[0.36, 0, 0]}>
            <boxGeometry args={[0.02, 0.06, 0.25]} />
            <meshStandardMaterial color="#FEFCE8" emissive="#FBBF24" emissiveIntensity={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ─── Trees ────────────────────────────────────────────────────────────────────

function Trees({ visual }: { visual: VisualState }) {
  const treePositions = useMemo(() => {
    const GRID = 18; const BLOCK = 4.5
    const list: { x: number; z: number; h: number; type: 'pine' | 'round'; seed: number }[] = []

    // Street trees along roads
    for (let i = 0; i < GRID; i++) {
      if (i % 5 !== 0) continue
      const lane = (i - GRID / 2) * BLOCK
      for (let j = 0; j < GRID; j++) {
        if (j % 5 === 0) continue
        const along = (j - GRID / 2) * BLOCK
        const s = i * 100 + j
        if (rng(s) > 0.6) continue
        const side = rng(s + 50) > 0.5 ? 1.2 : -1.2
        list.push({
          x: i % 10 === 0 ? lane + side : along,
          z: i % 10 === 0 ? along : lane + side,
          h: 1.8 + rng(s) * 1.5,
          type: rng(s + 77) > 0.4 ? 'round' : 'pine',
          seed: s,
        })
      }
    }

    // Park trees
    const parks = [[0, 0], [18, 18], [-18, -18], [18, -18], [-18, 18]]
    parks.forEach(([px, pz]) => {
      for (let k = 0; k < 12; k++) {
        const s = 9000 + px * 10 + pz * 10 + k
        list.push({
          x: px + (rng(s) - 0.5) * 7,
          z: pz + (rng(s + 1) - 0.5) * 7,
          h: 2.5 + rng(s + 2) * 2,
          type: 'round',
          seed: s,
        })
      }
    })
    return list
  }, [])

  const visibleCount = Math.floor(treePositions.length * (0.2 + visual.greenery * 0.8))
  const treeColor = new THREE.Color().setHSL(0.3, 0.5 + visual.greenery * 0.3, 0.22 + visual.greenery * 0.15)
  const darkGreen = new THREE.Color().setHSL(0.32, 0.6, 0.18)

  return (
    <group>
      {treePositions.slice(0, visibleCount).map((t, i) => (
        <group key={i} position={[t.x, 0, t.z]}>
          {/* Trunk */}
          <mesh position={[0, t.h * 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.1, t.h * 0.5, 5]} />
            <meshStandardMaterial color="#5C3D11" roughness={1} />
          </mesh>
          {t.type === 'pine' ? (
            <>
              <mesh position={[0, t.h * 0.6, 0]} castShadow>
                <coneGeometry args={[t.h * 0.35, t.h * 0.65, 7]} />
                <meshStandardMaterial color={darkGreen} roughness={0.95} />
              </mesh>
              <mesh position={[0, t.h * 0.9, 0]} castShadow>
                <coneGeometry args={[t.h * 0.22, t.h * 0.45, 7]} />
                <meshStandardMaterial color={treeColor} roughness={0.95} />
              </mesh>
            </>
          ) : (
            <>
              <mesh position={[0, t.h * 0.75, 0]} castShadow>
                <sphereGeometry args={[t.h * 0.38, 7, 5]} />
                <meshStandardMaterial color={treeColor} roughness={0.95} />
              </mesh>
              <mesh position={[(rng(t.seed + 5) - 0.5) * 0.3, t.h * 0.95, (rng(t.seed + 6) - 0.5) * 0.3]} castShadow>
                <sphereGeometry args={[t.h * 0.25, 6, 4]} />
                <meshStandardMaterial color={darkGreen} roughness={0.95} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  )
}

// ─── Parks ────────────────────────────────────────────────────────────────────

function Parks({ visual }: { visual: VisualState }) {
  const parks = [
    [0, 0, 6, 6],
    [18, 18, 5, 5],
    [-18, -18, 5, 5],
    [18, -18, 4, 4],
    [-18, 18, 4, 4],
  ]
  const grassColor = new THREE.Color().setHSL(0.3, 0.5 + visual.greenery * 0.3, 0.2 + visual.greenery * 0.15)
  return (
    <group>
      {parks.map(([x, z, w, d], i) => (
        <mesh key={i} position={[x, 0.01, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[w, d]} />
          <meshStandardMaterial color={grassColor} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

// ─── River ────────────────────────────────────────────────────────────────────

function River() {
  const riverRef = useRef<THREE.Mesh>(null)
  useFrame(({ clock }) => {
    if (riverRef.current) {
      const mat = riverRef.current.material as THREE.MeshStandardMaterial
      mat.color.setHSL(0.58, 0.5, 0.28 + Math.sin(clock.elapsedTime * 0.5) * 0.03)
    }
  })
  return (
    <group>
      {/* River bed */}
      <mesh ref={riverRef} position={[38, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0.15]} receiveShadow>
        <planeGeometry args={[5, 90]} />
        <meshStandardMaterial color="#1E3A5F" roughness={0.1} metalness={0.3} />
      </mesh>
      {/* River banks */}
      {[-1, 1].map(side => (
        <mesh key={side} position={[38 + side * 2.8, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0.15]}>
          <planeGeometry args={[1.2, 90]} />
          <meshStandardMaterial color="#4B5563" roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Power Plants & Facilities ────────────────────────────────────────────────

function WindTurbine({ pos }: { pos: [number, number, number] }) {
  const blades = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (blades.current) blades.current.rotation.z += delta * 1.2
  })
  return (
    <group position={pos}>
      <mesh position={[0, 6, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.22, 12, 7]} />
        <meshStandardMaterial color="#E5E7EB" roughness={0.3} />
      </mesh>
      <group ref={blades} position={[0, 12.1, 0.18]}>
        {[0, 120, 240].map((deg, i) => (
          <mesh key={i} rotation={[0, 0, deg * Math.PI / 180]} castShadow>
            <boxGeometry args={[0.12, 4.5, 0.06]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.3} metalness={0.1} />
          </mesh>
        ))}
      </group>
      {/* Hub */}
      <mesh position={[0, 12.1, 0]}>
        <sphereGeometry args={[0.25, 8, 6]} />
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
      {/* Coal / LNG plant - far corner */}
      {env.coalRatio > 8 && (
        <group position={[-42, 0, -35]}>
          {/* Main building */}
          <mesh position={[0, 3, 0]} castShadow>
            <boxGeometry args={[6, 6, 5]} />
            <meshStandardMaterial color="#374151" roughness={0.9} />
          </mesh>
          {/* Chimney stacks */}
          {[[-1.5, 0], [1.5, 0]].map(([ox], ci) => (
            <group key={ci} position={[ox, 0, -1]}>
              <mesh position={[0, 7, 0]} castShadow>
                <cylinderGeometry args={[0.5, 0.65, 14, 8]} />
                <meshStandardMaterial color="#4B5563" roughness={0.9} />
              </mesh>
              {/* Red warning band */}
              <mesh position={[0, 13, 0]}>
                <cylinderGeometry args={[0.52, 0.52, 0.5, 8]} />
                <meshStandardMaterial color="#DC2626" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Solar farm */}
      {env.solarRatio > 12 && (
        <group position={[-42, 0, 20]}>
          {Array.from({ length: 15 }, (_, i) => (
            <mesh
              key={i}
              position={[(i % 5) * 2.8 - 5.6, 0.6, Math.floor(i / 5) * 2.2]}
              rotation={[-0.35, 0, 0]}
              castShadow
            >
              <boxGeometry args={[2.2, 0.08, 1.4]} />
              <meshStandardMaterial color="#1E3A5F" metalness={0.85} roughness={0.1} />
            </mesh>
          ))}
          {/* Support legs */}
          {Array.from({ length: 15 }, (_, i) => (
            <mesh key={i} position={[(i % 5) * 2.8 - 5.6, 0.28, Math.floor(i / 5) * 2.2]}>
              <cylinderGeometry args={[0.04, 0.04, 0.55, 4]} />
              <meshStandardMaterial color="#6B7280" />
            </mesh>
          ))}
        </group>
      )}

      {/* Wind turbines */}
      {env.windRatio > 10 && (
        <group>
          <WindTurbine pos={[48, 0, -10]} />
          <WindTurbine pos={[48, 0, 5]} />
          <WindTurbine pos={[48, 0, 20]} />
          {env.windRatio > 30 && <WindTurbine pos={[54, 0, -3]} />}
          {env.windRatio > 50 && <WindTurbine pos={[54, 0, 12]} />}
        </group>
      )}

      {/* Incinerator / Recycling center */}
      <group position={[42, 0, -35]}>
        <mesh position={[0, 2.5, 0]} castShadow>
          <boxGeometry args={[5, 5, 4]} />
          <meshStandardMaterial
            color={env.recyclingRatio > 60 ? '#065F46' : '#78350F'}
            roughness={0.8}
          />
        </mesh>
        <mesh position={[0, 7.5, 0]} castShadow>
          <cylinderGeometry args={[0.4, 0.5, 5, 8]} />
          <meshStandardMaterial color={env.recyclingRatio > 60 ? '#059669' : '#92400E'} roughness={0.8} />
        </mesh>
        {/* Sign */}
        <mesh position={[0, 6, 2.2]}>
          <boxGeometry args={[2.5, 0.8, 0.1]} />
          <meshStandardMaterial color={env.recyclingRatio > 60 ? '#10B981' : '#D97706'} />
        </mesh>
      </group>
    </group>
  )
}

// ─── Smoke Particles (animated) ───────────────────────────────────────────────

function SmokeParticles({ visual }: { visual: VisualState }) {
  const particleRef = useRef<THREE.Points>(null)
  const count = 80

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = -42 + (rng(i) - 0.5) * 4
      pos[i * 3 + 1] = 14 + rng(i + 100) * 10
      pos[i * 3 + 2] = -35 + (rng(i + 200) - 0.5) * 4
      vel[i * 3] = (rng(i + 300) - 0.5) * 0.3
      vel[i * 3 + 1] = 0.5 + rng(i + 400) * 1.0
      vel[i * 3 + 2] = (rng(i + 500) - 0.5) * 0.3
    }
    return [pos, vel]
  }, [])

  useFrame((_, delta) => {
    if (!particleRef.current) return
    const pos = particleRef.current.geometry.attributes.position.array as Float32Array
    for (let i = 0; i < count; i++) {
      pos[i * 3] += velocities[i * 3] * delta
      pos[i * 3 + 1] += velocities[i * 3 + 1] * delta
      pos[i * 3 + 2] += velocities[i * 3 + 2] * delta
      if (pos[i * 3 + 1] > 35) {
        pos[i * 3] = -42 + (rng(i * 99) - 0.5) * 4
        pos[i * 3 + 1] = 14
        pos[i * 3 + 2] = -35 + (rng(i * 77) - 0.5) * 4
      }
    }
    particleRef.current.geometry.attributes.position.needsUpdate = true
  })

  if (visual.smokeIntensity < 0.05) return null

  return (
    <points ref={particleRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.7 + visual.smokeIntensity * 0.8}
        color="#78716C"
        transparent
        opacity={visual.smokeIntensity * 0.45}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}

// ─── Ground ───────────────────────────────────────────────────────────────────

function Ground({ visual }: { visual: VisualState }) {
  const groundRef = useRef<THREE.Mesh>(null)

  useFrame(() => {
    if (!groundRef.current) return
    const mat = groundRef.current.material as THREE.MeshStandardMaterial
    lerpedVisual.greenery += (visual.greenery - lerpedVisual.greenery) * 0.03
    mat.color.setHSL(0.28, 0.25 + lerpedVisual.greenery * 0.3, 0.18 + lerpedVisual.greenery * 0.12)
  })

  return (
    <mesh ref={groundRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[160, 160]} />
      <meshStandardMaterial color="#2D3B22" roughness={1} />
    </mesh>
  )
}

// ─── Dynamic Sky ──────────────────────────────────────────────────────────────

function DynamicSky({ visual }: { visual: VisualState }) {
  const { scene } = useThree()
  const skyRef = useRef({ turbidity: 4, rayleigh: 1 })

  useEffect(() => {
    // Fog changes with pollution
    scene.fog = new THREE.FogExp2('#87CEEB', 0.003)
  }, [scene])

  useFrame(() => {
    lerpedVisual.fogDensity += (visual.sky.fogDensity * 0.018 - lerpedVisual.fogDensity) * 0.04
    lerpedVisual.skyTurbidity += ((visual.sky.haze * 18 + 2) - lerpedVisual.skyTurbidity) * 0.04
    if (scene.fog) {
      (scene.fog as THREE.FogExp2).density = lerpedVisual.fogDensity
      const fogColor = new THREE.Color(visual.sky.color)
      ;(scene.fog as THREE.FogExp2).color.lerp(fogColor, 0.03)
    }
    scene.background = new THREE.Color(visual.sky.color)
  })

  // turbidity: clear=2, polluted=20
  const turbidity = 2 + visual.sky.haze * 18
  const rayleigh = Math.max(0.1, 1.5 - visual.sky.haze * 1.2)

  return (
    <Sky
      distance={450000}
      sunPosition={[100, 20, -100]}
      turbidity={turbidity}
      rayleigh={rayleigh}
      mieCoefficient={0.005 + visual.sky.haze * 0.03}
      mieDirectionalG={0.8}
    />
  )
}

// ─── Sun Light ────────────────────────────────────────────────────────────────

function SunLight({ visual }: { visual: VisualState }) {
  const lightRef = useRef<THREE.DirectionalLight>(null)
  useFrame(() => {
    if (!lightRef.current) return
    lerpedVisual.smokeIntensity += (visual.smokeIntensity - lerpedVisual.smokeIntensity) * 0.04
    // Dim sunlight proportional to pollution
    lightRef.current.intensity = 1.8 - lerpedVisual.smokeIntensity * 0.9
    lightRef.current.color.setHSL(0.1, 0.3 - lerpedVisual.smokeIntensity * 0.2, 0.95 - lerpedVisual.smokeIntensity * 0.2)
  })
  return (
    <directionalLight
      ref={lightRef}
      position={[60, 80, 40]}
      intensity={1.8}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-camera-far={200}
      shadow-camera-left={-80}
      shadow-camera-right={80}
      shadow-camera-top={80}
      shadow-camera-bottom={-80}
    />
  )
}

// ─── EV Charging Stations ─────────────────────────────────────────────────────

function EVStations({ visual }: { visual: VisualState }) {
  if (visual.evRatio < 0.2) return null
  const count = Math.floor(visual.evRatio * 8)
  const positions = Array.from({ length: count }, (_, i) => ({
    x: (rng(i * 33) - 0.5) * 55,
    z: (rng(i * 44) - 0.5) * 55,
  }))
  return (
    <group>
      {positions.map((p, i) => (
        <group key={i} position={[p.x, 0, p.z]}>
          <mesh position={[0, 0.8, 0]}>
            <boxGeometry args={[0.3, 1.6, 0.2]} />
            <meshStandardMaterial color="#2563EB" roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.45, 0.1]}>
            <boxGeometry args={[0.2, 0.3, 0.05]} />
            <meshStandardMaterial color="#DBEAFE" emissive="#93C5FD" emissiveIntensity={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// ─── Ambient sound updater ────────────────────────────────────────────────────

function AmbientSoundUpdater({ visual }: { visual: VisualState }) {
  const { params } = useSimulationStore()
  const frameCount = useRef(0)

  useFrame(() => {
    // Update ambient every 60 frames (~1s) to avoid excessive calls
    frameCount.current++
    if (frameCount.current % 60 !== 0) return
    if (!soundEngine.ready) return
    soundEngine.updateAmbient({
      trafficDensity: visual.trafficDensity,
      greenery: visual.greenery,
      smokeIntensity: visual.smokeIntensity,
      windRatio: params.env.windRatio,
    })
  })
  return null
}

// ─── Main Scene ───────────────────────────────────────────────────────────────

function CityContent() {
  const { visual } = useSimulationStore()
  const orbitRef = useRef<any>(null)
  const cameraMoving = useRef(false)
  const stopTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Camera movement sound via pointer events on the canvas
  const handlePointerDown = useCallback(() => {
    if (!soundEngine.ready) return
    cameraMoving.current = true
    soundEngine.onCameraStart()
  }, [])

  const handlePointerUp = useCallback(() => {
    if (!soundEngine.ready) return
    if (!cameraMoving.current) return
    cameraMoving.current = false
    if (stopTimer.current) clearTimeout(stopTimer.current)
    stopTimer.current = setTimeout(() => soundEngine.onCameraStop(), 80)
  }, [])

  const handleWheel = useCallback(() => {
    if (!soundEngine.ready) return
    soundEngine.onCameraStart()
    if (stopTimer.current) clearTimeout(stopTimer.current)
    stopTimer.current = setTimeout(() => soundEngine.onCameraStop(), 250)
  }, [])

  if (!visual) return null

  return (
    <>
      <DynamicSky visual={visual} />
      <ambientLight intensity={0.35} color="#C7D5E8" />
      <SunLight visual={visual} />
      <hemisphereLight args={['#87CEEB', '#2D3B22', 0.25]} />

      <Ground visual={visual} />
      <Parks visual={visual} />
      <Roads visual={visual} />
      <Buildings />
      <Trees visual={visual} />
      <River />
      <PowerPlants visual={visual} />
      <Cars visual={visual} />
      <EVStations visual={visual} />
      <SmokeParticles visual={visual} />
      <AmbientSoundUpdater visual={visual} />

      <OrbitControls
        ref={orbitRef}
        enablePan
        enableZoom
        enableRotate
        minDistance={8}
        maxDistance={150}
        maxPolarAngle={Math.PI / 2.1}
        target={[0, 2, 0]}
        dampingFactor={0.08}
        enableDamping
      />

      {/* Invisible event catcher for camera sounds */}
      <mesh
        visible={false}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <planeGeometry args={[1000, 1000]} />
        <meshBasicMaterial />
      </mesh>
    </>
  )
}

export function CityScene() {
  const handleWheel = useCallback(() => {
    if (soundEngine.ready) {
      soundEngine.onCameraStart()
      setTimeout(() => soundEngine.onCameraStop(), 280)
    }
  }, [])

  return (
    <Canvas
      onWheel={handleWheel}
      camera={{ position: [45, 38, 45], fov: 45 }}
      shadows="soft"
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.1,
        outputColorSpace: THREE.SRGBColorSpace,
      }}
    >
      <CityContent />
    </Canvas>
  )
}
