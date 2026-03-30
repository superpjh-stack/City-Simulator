# City Simulator - 3D 비주얼 & 씬 디자인 명세서

> **Summary**: Three.js 기반 City Simulator 3D 씬의 오브젝트 카탈로그, 시각적 상태 변화 시스템, 카메라 구성, 애니메이션, 기술 명세 전체 설계
>
> **Project**: City Simulator (과학관 전시용)
> **Author**: 3D 비주얼 & 씬 디자이너
> **Date**: 2026-03-30
> **Status**: Draft
>
> **Related Documents**:
> - 도시공학 기획서: `docs/01-planning/urban-engineering-plan.md`
> - 건축공학 기획서: `docs/01-planning/architectural-engineering-plan.md`
> - 환경공학 기획서: `docs/01-planning/environmental-engineering-plan.md`

---

## 1. 도시 씬 전체 구조

### 1.1 씬 그리드 레이아웃

도시 전체는 **32 × 32 타일** 격자로 구성된다. 타일 1칸은 실제 **50m × 50m** 블록을 표현하며 Three.js 단위로는 **5 units × 5 units**이다.

```
도시 전체 크기: 160 units × 160 units (실제 1.6km × 1.6km)

[격자 구조]
  - 타일 크기: 5 × 5 units
  - 도로 폭: 1 unit (격자 경계선 상에 배치)
  - 블록 내 건축 가능 영역: 4 × 4 units
  - 타일 타입: ROAD / RESIDENTIAL / COMMERCIAL / INDUSTRIAL / GREEN / WATER / MIXED
```

### 1.2 레이어 구조

```
Layer 0 — 지면 (Terrain)
  - 평탄 지형 + 하천/강 구역
  - Plane Geometry + 텍스처맵

Layer 1 — 도로 네트워크
  - BoxGeometry 납작한 박스로 표현
  - 격자형 / 방사형 / 혼합형 프리셋

Layer 2 — 건물 오브젝트
  - 저층 / 중층 / 고층 빌딩 군
  - Instanced Mesh 사용 (동일 유형 건물 묶음 처리)

Layer 3 — 교통 오브젝트
  - 도로 위 차량 이동 애니메이션
  - 지하철(고가) 노선

Layer 4 — 에너지 / 환경 인프라
  - 발전소, 풍력터빈, 공원, 강

Layer 5 — 파티클 이펙트 (VFX)
  - 연기, 매연, 오염, 빛 반짝임

Layer 6 — UI Overlay (CSS2DRenderer)
  - 건물 라벨, KPI 팝업, 수치 표시
```

---

## 2. 3D 오브젝트 카탈로그

### 2.1 건물 오브젝트 (Buildings)

#### JSON 카탈로그 — 건물 타입

```json
{
  "buildings": [
    {
      "id": "B-RES-LOW-STANDARD",
      "name": "저층 일반 주거",
      "category": "residential",
      "subtype": "low-rise",
      "energyClass": "standard",
      "floors": "1~4",
      "geometry": {
        "type": "BoxGeometry",
        "width": 1.6,
        "depth": 1.6,
        "heightRange": [0.6, 1.2]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#C4A882",
        "roughness": 0.85,
        "metalness": 0.0,
        "roofColor": "#8B7355"
      },
      "features": {
        "solarPanel": false,
        "greenRoof": false,
        "bemsGlow": false,
        "passiveWall": false
      },
      "windowColor": "#F5D76E",
      "windowEmissive": "#AA9030"
    },
    {
      "id": "B-RES-LOW-PASSIVE",
      "name": "저층 패시브 주거",
      "category": "residential",
      "subtype": "low-rise",
      "energyClass": "passive",
      "floors": "1~4",
      "geometry": {
        "type": "BoxGeometry",
        "width": 1.6,
        "depth": 1.6,
        "heightRange": [0.6, 1.2]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#E8E0D0",
        "roughness": 0.6,
        "metalness": 0.0,
        "roofColor": "#4A7A4A",
        "externalInsulationLayer": true
      },
      "features": {
        "solarPanel": true,
        "greenRoof": true,
        "bemsGlow": false,
        "passiveWall": true,
        "tripleGlazingWindow": true
      },
      "windowColor": "#B8D4F0",
      "windowEmissive": "#6090C0"
    },
    {
      "id": "B-RES-MID-STANDARD",
      "name": "중층 일반 아파트",
      "category": "residential",
      "subtype": "mid-rise",
      "energyClass": "standard",
      "floors": "5~15",
      "geometry": {
        "type": "BoxGeometry",
        "width": 2.0,
        "depth": 1.4,
        "heightRange": [2.5, 7.5]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#C8C0B4",
        "roughness": 0.8,
        "metalness": 0.05,
        "roofColor": "#909090"
      },
      "features": {
        "solarPanel": false,
        "greenRoof": false,
        "bemsGlow": false
      },
      "windowGrid": { "cols": 5, "rows": 8, "color": "#F5D76E" }
    },
    {
      "id": "B-RES-MID-SMART",
      "name": "중층 스마트 아파트 (BEMS)",
      "category": "residential",
      "subtype": "mid-rise",
      "energyClass": "smart",
      "floors": "5~15",
      "geometry": {
        "type": "BoxGeometry",
        "width": 2.0,
        "depth": 1.4,
        "heightRange": [2.5, 7.5]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#E0EAF4",
        "roughness": 0.4,
        "metalness": 0.15,
        "glassRatio": 0.6
      },
      "features": {
        "solarPanel": true,
        "greenRoof": true,
        "bemsGlow": true,
        "bemsGlowColor": "#4080FF",
        "iotSensorDots": true
      },
      "windowGrid": { "cols": 5, "rows": 8, "color": "#C8E0FF", "emissive": "#3060AA" }
    },
    {
      "id": "B-COM-HIGH-STANDARD",
      "name": "고층 일반 상업 오피스",
      "category": "commercial",
      "subtype": "high-rise",
      "energyClass": "standard",
      "floors": "16~40",
      "geometry": {
        "type": "BoxGeometry",
        "width": 1.8,
        "depth": 1.8,
        "heightRange": [8.0, 20.0]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#909098",
        "roughness": 0.3,
        "metalness": 0.4,
        "envMapIntensity": 0.8
      },
      "features": {
        "solarPanel": false,
        "greenRoof": false,
        "bemsGlow": false,
        "curtainWall": true
      },
      "windowColor": "#B0C8D8",
      "nightEmissive": "#F0CC60"
    },
    {
      "id": "B-COM-HIGH-SMART",
      "name": "고층 스마트 랜드마크 빌딩",
      "category": "commercial",
      "subtype": "high-rise",
      "energyClass": "smart",
      "floors": "30~60",
      "geometry": {
        "type": "ExtrudeGeometry",
        "profile": "tapered",
        "baseWidth": 2.0,
        "topWidth": 1.2,
        "heightRange": [15.0, 30.0]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#C8D8E8",
        "roughness": 0.1,
        "metalness": 0.6,
        "envMapIntensity": 1.2,
        "bipvFacade": true
      },
      "features": {
        "solarPanel": true,
        "greenRoof": false,
        "bemsGlow": true,
        "bemsGlowColor": "#00C8FF",
        "bipvExterior": true,
        "spire": true
      },
      "windowColor": "#80C0FF",
      "nightEmissive": "#4080C0"
    },
    {
      "id": "B-IND-FACTORY",
      "name": "공장",
      "category": "industrial",
      "subtype": "factory",
      "energyClass": "heavy",
      "floors": "1~3",
      "geometry": {
        "type": "BoxGeometry",
        "width": 3.0,
        "depth": 2.5,
        "heightRange": [1.0, 2.0]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#707878",
        "roughness": 0.95,
        "metalness": 0.3
      },
      "features": {
        "smokestacks": 2,
        "smokeParticle": true,
        "smokeColor": "#505050"
      },
      "chimneys": [
        { "offsetX": -0.8, "offsetZ": 0.0, "height": 1.5, "radius": 0.12 },
        { "offsetX": 0.8, "offsetZ": 0.0, "height": 1.5, "radius": 0.12 }
      ]
    },
    {
      "id": "B-IND-RECYCLING",
      "name": "자원순환센터",
      "category": "industrial",
      "subtype": "recycling",
      "energyClass": "green",
      "floors": "2~4",
      "geometry": {
        "type": "BoxGeometry",
        "width": 2.5,
        "depth": 2.0,
        "height": 1.6
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#6AAF6A",
        "roughness": 0.5,
        "metalness": 0.1
      },
      "features": {
        "solarPanel": true,
        "greenRoof": true,
        "smokestacks": 0
      }
    },
    {
      "id": "B-RES-LOW-AGED",
      "name": "저층 노후 건물",
      "category": "residential",
      "subtype": "low-rise",
      "energyClass": "degraded",
      "floors": "1~3",
      "geometry": {
        "type": "BoxGeometry",
        "width": 1.4,
        "depth": 1.4,
        "heightRange": [0.5, 1.0]
      },
      "material": {
        "type": "MeshStandardMaterial",
        "baseColor": "#A09080",
        "roughness": 0.98,
        "metalness": 0.0,
        "normalMap": "crack-normal.png",
        "aoMap": "aged-ao.png"
      },
      "features": {
        "heatLeakParticle": true,
        "heatLeakColor": "#FF4400"
      }
    }
  ]
}
```

---

### 2.2 에너지 인프라 오브젝트 (Energy Infrastructure)

```json
{
  "energyInfrastructure": [
    {
      "id": "E-COAL-PLANT",
      "name": "석탄화력발전소",
      "type": "fossil",
      "energySource": "coal",
      "footprint": { "width": 8.0, "depth": 6.0 },
      "components": [
        {
          "part": "mainBuilding",
          "geometry": "BoxGeometry",
          "size": [5.0, 2.5, 4.0],
          "color": "#606068"
        },
        {
          "part": "coolingTower",
          "geometry": "CylinderGeometry",
          "radiusBottom": 1.2, "radiusTop": 0.8, "height": 4.0,
          "color": "#D0D0CC",
          "count": 2,
          "positions": [[-2.0, 0, 0], [2.0, 0, 0]]
        },
        {
          "part": "smokestack",
          "geometry": "CylinderGeometry",
          "radiusBottom": 0.2, "radiusTop": 0.15, "height": 6.0,
          "color": "#404040",
          "count": 3,
          "positions": [[0, 0, -1.5], [-1.5, 0, -1.5], [1.5, 0, -1.5]]
        }
      ],
      "vfx": {
        "smokeEmitter": {
          "type": "particle",
          "color": "#303030",
          "opacity": 0.7,
          "riseSpeed": 0.02,
          "spread": 0.4,
          "particleCount": 200,
          "intensityVar": "coalRatio"
        }
      }
    },
    {
      "id": "E-LNG-PLANT",
      "name": "LNG 가스복합발전소",
      "type": "fossil",
      "energySource": "lng",
      "footprint": { "width": 7.0, "depth": 5.0 },
      "components": [
        {
          "part": "mainBuilding",
          "geometry": "BoxGeometry",
          "size": [4.0, 2.0, 3.0],
          "color": "#7080A0"
        },
        {
          "part": "smokestack",
          "geometry": "CylinderGeometry",
          "radiusBottom": 0.15, "radiusTop": 0.12, "height": 4.5,
          "color": "#505060",
          "count": 2
        }
      ],
      "vfx": {
        "smokeEmitter": {
          "type": "particle",
          "color": "#B0B0B8",
          "opacity": 0.35,
          "riseSpeed": 0.025,
          "spread": 0.25,
          "particleCount": 80,
          "intensityVar": "lngRatio"
        }
      }
    },
    {
      "id": "E-NUCLEAR-PLANT",
      "name": "원자력 발전소",
      "type": "lowCarbon",
      "energySource": "nuclear",
      "footprint": { "width": 10.0, "depth": 8.0 },
      "components": [
        {
          "part": "containmentDome",
          "geometry": "SphereGeometry",
          "radius": 2.5,
          "heightScale": 0.85,
          "color": "#E8E4DC"
        },
        {
          "part": "reactorBuilding",
          "geometry": "BoxGeometry",
          "size": [3.0, 3.0, 3.0],
          "color": "#D0CCC4"
        },
        {
          "part": "coolingTower",
          "geometry": "CylinderGeometry",
          "radiusBottom": 1.5, "radiusTop": 0.9, "height": 5.0,
          "color": "#D8D8D4",
          "count": 2
        }
      ],
      "vfx": {
        "steamEmitter": {
          "type": "particle",
          "color": "#FFFFFF",
          "opacity": 0.25,
          "riseSpeed": 0.03,
          "spread": 0.5,
          "particleCount": 60,
          "note": "수증기만 방출, 연기 없음"
        }
      }
    },
    {
      "id": "E-SOLAR-FARM",
      "name": "태양광 발전소",
      "type": "renewable",
      "energySource": "solar",
      "footprint": { "width": 10.0, "depth": 8.0 },
      "components": [
        {
          "part": "solarPanel",
          "geometry": "BoxGeometry",
          "size": [0.8, 0.05, 0.5],
          "tilt": 30,
          "color": "#1A2A4A",
          "specularColor": "#6080C0",
          "count": 120,
          "gridLayout": { "cols": 12, "rows": 10, "spacingX": 0.9, "spacingZ": 0.7 }
        }
      ],
      "vfx": {
        "solarGlint": {
          "type": "lerp",
          "color": "#FFFFFF",
          "intensity": 0.3,
          "frequency": 0.5,
          "drivenBy": "timeOfDay"
        }
      }
    },
    {
      "id": "E-WIND-TURBINE",
      "name": "육상 풍력터빈",
      "type": "renewable",
      "energySource": "wind",
      "footprint": { "width": 2.0, "depth": 2.0 },
      "components": [
        {
          "part": "tower",
          "geometry": "CylinderGeometry",
          "radiusBottom": 0.12, "radiusTop": 0.07, "height": 6.0,
          "color": "#E8E8E4"
        },
        {
          "part": "nacelle",
          "geometry": "BoxGeometry",
          "size": [0.4, 0.3, 0.3],
          "color": "#D8D8D4",
          "yOffset": 6.0
        },
        {
          "part": "blade",
          "geometry": "custom-blade",
          "length": 3.0,
          "width": 0.3,
          "color": "#ECECE8",
          "count": 3,
          "rotationAxis": "Z",
          "animationRPM": 12
        }
      ],
      "vfx": {
        "rotation": {
          "axis": "Z",
          "rpm": 12,
          "drivenBy": "windRatio"
        }
      }
    }
  ]
}
```

---

### 2.3 교통 오브젝트 (Transportation)

```json
{
  "transportation": [
    {
      "id": "T-CAR-GASOLINE",
      "name": "가솔린 승용차",
      "type": "vehicle",
      "propulsion": "ICE",
      "geometry": {
        "body": "BoxGeometry",
        "size": [0.35, 0.15, 0.18],
        "wheelRadius": 0.05
      },
      "colors": ["#6A6A6A", "#808088", "#505058", "#987060"],
      "vfx": {
        "exhaustSmoke": {
          "type": "particle",
          "color": "#A0A0A0",
          "opacity": 0.4,
          "emitRate": 5,
          "intensityVar": "iceProportion"
        }
      },
      "animation": {
        "pathFollowing": true,
        "speed": 0.04,
        "avoidanceRadius": 0.5
      }
    },
    {
      "id": "T-CAR-ELECTRIC",
      "name": "전기차",
      "type": "vehicle",
      "propulsion": "EV",
      "geometry": {
        "body": "BoxGeometry",
        "size": [0.36, 0.14, 0.18],
        "wheelRadius": 0.05
      },
      "colors": ["#E8F0FF", "#B0C8E0", "#A0D0C0", "#F0F0F0"],
      "vfx": {
        "exhaustSmoke": null,
        "movingGlow": {
          "type": "pointLight",
          "color": "#4080FF",
          "intensity": 0.05,
          "distance": 0.8
        }
      },
      "animation": {
        "pathFollowing": true,
        "speed": 0.05,
        "avoidanceRadius": 0.5
      }
    },
    {
      "id": "T-BUS-STANDARD",
      "name": "일반 버스",
      "type": "vehicle",
      "propulsion": "ICE",
      "geometry": {
        "body": "BoxGeometry",
        "size": [0.65, 0.22, 0.22],
        "wheelRadius": 0.06
      },
      "colors": ["#4A7AC8", "#2A5AA0"],
      "animation": {
        "pathFollowing": true,
        "speed": 0.03,
        "stopDwell": 2.0
      }
    },
    {
      "id": "T-BUS-ELECTRIC",
      "name": "전기버스",
      "type": "vehicle",
      "propulsion": "EV",
      "geometry": {
        "body": "BoxGeometry",
        "size": [0.65, 0.22, 0.22]
      },
      "colors": ["#40C890", "#20A870"],
      "animation": {
        "pathFollowing": true,
        "speed": 0.03
      }
    },
    {
      "id": "T-SUBWAY-ELEVATED",
      "name": "지상 지하철 (고가)",
      "type": "rail",
      "propulsion": "electric",
      "geometry": {
        "car": "BoxGeometry",
        "carSize": [1.2, 0.25, 0.30],
        "carCount": 4,
        "viaductPillar": { "radius": 0.08, "color": "#C8C4C0" }
      },
      "colors": ["#3060A0", "#204880"],
      "animation": {
        "loopPath": true,
        "speed": 0.08,
        "stopDwell": 3.0
      }
    },
    {
      "id": "T-BICYCLE-LANE",
      "name": "자전거 도로 (인프라)",
      "type": "infrastructure",
      "geometry": {
        "lane": "BoxGeometry",
        "width": 0.3,
        "height": 0.01
      },
      "color": "#60C060",
      "markingColor": "#FFFFFF"
    }
  ]
}
```

---

### 2.4 환경 오브젝트 (Environment)

```json
{
  "environment": [
    {
      "id": "ENV-PARK-SMALL",
      "name": "소공원",
      "type": "greenspace",
      "footprint": { "width": 5.0, "depth": 5.0 },
      "components": [
        {
          "part": "grass",
          "geometry": "PlaneGeometry",
          "color": "#5A9A3A",
          "roughness": 0.9
        },
        {
          "part": "deciduousTree",
          "geometry": "custom-tree-round",
          "trunkColor": "#6B4226",
          "foliageColor": "#4A8A2A",
          "foliageRadius": 0.4,
          "height": 1.2,
          "count": 8,
          "densityVar": "greenCoverage"
        },
        {
          "part": "bench",
          "geometry": "BoxGeometry",
          "color": "#8B6A3E",
          "count": 4
        }
      ]
    },
    {
      "id": "ENV-URBAN-FOREST",
      "name": "도시숲",
      "type": "greenspace",
      "footprint": { "width": 10.0, "depth": 10.0 },
      "components": [
        {
          "part": "tallTree",
          "geometry": "custom-tree-conifer",
          "trunkColor": "#5A3818",
          "foliageColor": "#2A6818",
          "height": 2.5,
          "count": 40,
          "densityVar": "greenCoverage"
        }
      ],
      "vfx": {
        "ambientAO": true,
        "subsurfaceScatter": {
          "color": "#4A8A2A",
          "intensity": 0.2
        }
      }
    },
    {
      "id": "ENV-RIVER",
      "name": "강 / 하천",
      "type": "water",
      "geometry": {
        "type": "PlaneGeometry",
        "subdivisions": 32
      },
      "material": {
        "type": "MeshStandardMaterial",
        "colorClean": "#4AB0D0",
        "colorPolluted": "#7A6040",
        "roughness": 0.05,
        "metalness": 0.0,
        "transparent": true,
        "opacity": 0.85,
        "normalMap": "water-normal.png",
        "normalMapAnimSpeed": 0.003
      },
      "colorVar": "waterQualityGrade"
    },
    {
      "id": "ENV-INCINERATOR",
      "name": "소각장",
      "type": "waste",
      "footprint": { "width": 5.0, "depth": 4.0 },
      "components": [
        {
          "part": "mainBuilding",
          "geometry": "BoxGeometry",
          "size": [3.5, 2.0, 2.5],
          "color": "#707070"
        },
        {
          "part": "smokestack",
          "geometry": "CylinderGeometry",
          "radiusBottom": 0.2, "radiusTop": 0.15, "height": 4.5,
          "color": "#505050"
        }
      ],
      "vfx": {
        "smokeEmitter": {
          "type": "particle",
          "color": "#606060",
          "opacity": 0.55,
          "riseSpeed": 0.018,
          "spread": 0.35,
          "particleCount": 100,
          "intensityVar": "incinerationRatio"
        }
      }
    },
    {
      "id": "ENV-LANDFILL",
      "name": "매립지",
      "type": "waste",
      "footprint": { "width": 12.0, "depth": 10.0 },
      "components": [
        {
          "part": "mound",
          "geometry": "custom-terrain-mound",
          "color": "#8B7A50",
          "height": 1.5
        }
      ],
      "vfx": {
        "gasHaze": {
          "type": "volumetric",
          "color": "#C0B860",
          "opacity": 0.12,
          "intensityVar": "landfillRatio"
        }
      }
    }
  ]
}
```

---

### 2.5 인프라 오브젝트 (Infrastructure)

```json
{
  "infrastructure": [
    {
      "id": "INF-ROAD-STANDARD",
      "name": "일반 도로 (2차선)",
      "type": "road",
      "geometry": {
        "type": "BoxGeometry",
        "width": 1.0,
        "height": 0.02,
        "length": 5.0
      },
      "material": {
        "baseColor": "#383838",
        "roughness": 0.95,
        "centerLine": "#FFFF00",
        "sideWalk": "#B0A890"
      },
      "congestionColorMap": {
        "free":    "#4CAF50",
        "mild":    "#FFC107",
        "moderate":"#FF9800",
        "heavy":   "#F44336",
        "jam":     "#B71C1C"
      }
    },
    {
      "id": "INF-ROAD-WIDE",
      "name": "간선도로 (6차선)",
      "type": "road",
      "geometry": {
        "type": "BoxGeometry",
        "width": 3.0,
        "height": 0.02,
        "length": 5.0
      },
      "material": {
        "baseColor": "#303030",
        "roughness": 0.9,
        "laneMarkings": true
      }
    },
    {
      "id": "INF-BRIDGE",
      "name": "교량",
      "type": "bridge",
      "geometry": {
        "deck": "BoxGeometry",
        "deckSize": [5.0, 0.15, 1.2],
        "pylon": "CylinderGeometry",
        "pylonRadius": 0.12,
        "pylonHeight": 2.0,
        "cableCount": 8
      },
      "material": {
        "deck": { "color": "#A0A0A0", "roughness": 0.7 },
        "pylon": { "color": "#C8C8C8", "roughness": 0.5 },
        "cable": { "color": "#808080", "metalness": 0.8 }
      }
    },
    {
      "id": "INF-SUBWAY-STATION",
      "name": "지하철역",
      "type": "transit",
      "geometry": {
        "entrance": "BoxGeometry",
        "entranceSize": [0.6, 0.5, 0.6],
        "canopy": "BoxGeometry",
        "canopySize": [1.2, 0.05, 0.8]
      },
      "material": {
        "entrance": { "color": "#4060A0", "roughness": 0.4, "metalness": 0.3 },
        "signage": { "emissive": "#3060FF", "intensity": 0.8 }
      }
    }
  ]
}
```

---

## 3. 색상 팔레트 시스템

### 3.1 건물 에너지 등급 색상 매핑

```
에너지 등급별 창문 발광 색상 (Emissive Color):

1등급 (최고 효율)  →  #4080FF  (파란색)
2등급             →  #40C080  (청록색)
3등급 (기본값)    →  #F5D76E  (노란색)
4등급             →  #FF8C00  (주황색)
5등급 (최저 효율)  →  #FF3020  (빨간색)
```

### 3.2 하늘색 대기오염 그라디언트

```
대기질 지수(AQI)별 하늘 색상 (FogColor / Sky Color):

AQI  0~ 50   좋음       →  배경: #87CEEB  안개: #CCE8FF  (맑고 청명)
AQI 51~100   보통       →  배경: #A8C8D8  안개: #D0D8C8
AQI 101~150  민감군 주의 →  배경: #C8B890  안개: #D8C890  (황색조 시작)
AQI 151~200  나쁨       →  배경: #A89060  안개: #C0A870  (스모그)
AQI 201~300  매우 나쁨  →  배경: #8B7355  안개: #A08050  (짙은 스모그)
AQI 300+     위험       →  배경: #704030  안개: #906040  (적갈색 오염)
```

### 3.3 도로 혼잡도 색상

```
교통 혼잡 상태별 도로 오버레이 색상:

A등급 (TEI 80~100)  →  #4CAF50  (녹색, 원활)
B등급 (TEI 60~79)   →  #8BC34A  (연녹색)
C등급 (TEI 40~59)   →  #FFC107  (노란색, 서행)
D등급 (TEI 20~39)   →  #FF5722  (주황, 정체)
F등급 (TEI 0~19)    →  #C62828  (빨간색, 극혼잡)
```

### 3.4 수질 색상 팔레트

```
수질 등급별 강/하천 색상:

1등급 (매우 좋음)  →  #2EC0D0  (맑은 청록)
2등급 (좋음)       →  #50A8B0
3등급 (보통)       →  #788880
4등급 (나쁨)       →  #8A7050
5등급 (매우 나쁨)  →  #7A5030  (탁한 갈색)
```

### 3.5 녹지 채도 팔레트

```
녹지율에 따른 나무/잔디 색상 변화:

녹지율 5%   →  #6B8B3A  (건조, 채도 낮음)
녹지율 15%  →  #5A9A3A  (기본값)
녹지율 30%  →  #3DAA2A  (건강한 녹색)
녹지율 50%  →  #2ABB18  (풍성한 녹색)
녹지율 60%+ →  #18CC10  (코펜하겐 수준, 매우 선명)
```

### 3.6 BEMS 스마트 빌딩 글로우

```
BEMS 도입률에 따른 건물 글로우 강도:

도입률  0~15%  →  글로우 없음
도입률 16~40%  →  #4080FF  intensity: 0.15  (은은한 파랑)
도입률 41~70%  →  #00A0FF  intensity: 0.35
도입률 71~90%  →  #00C8FF  intensity: 0.55  (밝은 청색)
도입률 90%+    →  #40E8FF  intensity: 0.80  (완전 스마트 시티)
```

### 3.7 낮/밤 사이클 조명 팔레트

```
낮 시간대:
  하늘   →  #87CEEB
  태양광  →  #FFF8E0  (웜 화이트)
  주광    →  DirectionalLight #FFFCE8  intensity: 1.2
  환경광  →  HemisphereLight sky #B8D4FF / ground #806040

황혼 (18:00~20:00):
  하늘   →  #FF7040 → #FF4820 → #201040  (그라디언트)
  태양광  →  #FF8040  intensity: 0.4

야간 (20:00~06:00):
  하늘   →  #080820
  달빛    →  DirectionalLight #B0C0D8  intensity: 0.15
  건물 조명  →  창문 Emissive 활성화 (에너지 등급별 색상)
  가로등  →  PointLight #FFE080  intensity: 0.6  decay: 2

일출 (06:00~08:00):
  하늘   →  #C04020 → #FF8040 → #87CEEB
```

---

## 4. 시각적 상태 변화 시스템

### 4.1 시나리오별 전체 씬 상태 정의

```json
{
  "scenarios": [
    {
      "id": "S-URBAN-01",
      "name": "자동차 중심 교외 도시",
      "source": "urban-engineering-plan.md / 시나리오 1",
      "skyState": {
        "bgColor": "#A89060",
        "fogColor": "#C0A870",
        "fogDensity": 0.025,
        "aqi": 165
      },
      "trafficDensity": 0.95,
      "vehicleMix": { "gasoline": 0.92, "electric": 0.08 },
      "buildingEnergyGrade": 4.2,
      "greenCoverage": 0.10,
      "activeSmokestacks": ["E-COAL-PLANT", "E-LNG-PLANT", "E-INCINERATOR"],
      "roadCongestionLevel": "F"
    },
    {
      "id": "S-URBAN-02",
      "name": "압축 스마트 도시",
      "source": "urban-engineering-plan.md / 시나리오 2",
      "skyState": {
        "bgColor": "#87CEEB",
        "fogColor": "#CCE8FF",
        "fogDensity": 0.003,
        "aqi": 28
      },
      "trafficDensity": 0.35,
      "vehicleMix": { "gasoline": 0.30, "electric": 0.70 },
      "buildingEnergyGrade": 1.8,
      "greenCoverage": 0.60,
      "activeSmokestacks": [],
      "roadCongestionLevel": "A"
    },
    {
      "id": "S-ENV-01",
      "name": "화석연료 의존 도시",
      "source": "environmental-engineering-plan.md / S-ENV-01",
      "skyState": {
        "bgColor": "#8B7355",
        "fogColor": "#A08050",
        "fogDensity": 0.04,
        "aqi": 260
      },
      "energyMix": { "coal": 0.70, "lng": 0.20, "nuclear": 0.05, "solar": 0.03, "wind": 0.02 },
      "activeSmokestacks": ["E-COAL-PLANT", "E-COAL-PLANT-2", "E-LNG-PLANT"],
      "smokeIntensity": 1.0
    },
    {
      "id": "S-ENV-04",
      "name": "탄소중립 스마트 도시",
      "source": "environmental-engineering-plan.md / S-ENV-04",
      "skyState": {
        "bgColor": "#7ACFEB",
        "fogColor": "#D0EEFF",
        "fogDensity": 0.001,
        "aqi": 12
      },
      "energyMix": { "coal": 0, "lng": 0.05, "nuclear": 0.15, "solar": 0.45, "wind": 0.30, "hydro": 0.05 },
      "activeSmokestacks": [],
      "smokeIntensity": 0.0,
      "greenCoverage": 0.55,
      "evRate": 0.95
    }
  ]
}
```

### 4.2 파라미터 → 시각 상태 변환 매핑 테이블

| 파라미터 변화 | 시각 변화 | 전환 방식 | 소요 시간 |
|-------------|---------|---------|---------|
| 석탄 비율 증가 | 굴뚝 연기 파티클 밀도 증가, 하늘 탁해짐 | lerp | 1.5s |
| 전기차 전환율 증가 | 차량 색상 흰/파란 계열로 전환, 배기 파티클 소멸 | lerp | 2.0s |
| 녹지율 증가 | 나무 밀도/채도 증가, 잔디 선명도 상승 | lerp + instancingCount | 2.5s |
| BEMS 도입률 증가 | 건물 청색 글로우 강도 상승, IoT 도트 점등 | lerp emissive | 1.0s |
| 하수처리 수준 향상 | 강 색상 갈색 → 청록 | lerp color | 2.0s |
| 에너지 등급 개선 | 창문 노랑 → 파랑 전환, 외단열 외관 적용 | lerp + material swap | 3.0s |
| 대중교통 커버리지 증가 | 도로 차량 밀도 감소, 지하철/버스 증가 | lerp count | 2.0s |
| 건물 노후화 비율 증가 | 노멀맵 균열 강도 증가, 열 방출 파티클 추가 | lerp normalScale | 1.5s |

---

## 5. 카메라 & 씬 구성

### 5.1 기본 카메라 설정

```typescript
// 기본 아이소메트릭 뷰
const defaultCamera = {
  type: "PerspectiveCamera",
  fov: 45,
  position: { x: 60, y: 80, z: 60 },
  target: { x: 0, y: 0, z: 0 },
  near: 0.1,
  far: 500,
};

// OrbitControls 설정
const orbitControls = {
  enableDamping: true,
  dampingFactor: 0.08,
  enablePan: true,
  panSpeed: 1.2,
  enableZoom: true,
  zoomSpeed: 1.0,
  minDistance: 10,
  maxDistance: 180,
  minPolarAngle: 0.3,          // 수평 이하 내려가지 않음
  maxPolarAngle: Math.PI / 2.4, // 바닥 뚫고 들어가지 않음
  autoRotate: false,
};
```

### 5.2 오브젝트 클릭 줌인 카메라 이동

```typescript
// 오브젝트 클릭 시 줌인 카메라 애니메이션
interface CameraFocusConfig {
  objectId: string;
  targetOffset: { x: number; y: number; z: number };
  cameraOffset: { x: number; y: number; z: number };
  duration: number;   // ms
  easing: string;
}

const focusConfigs: Record<string, CameraFocusConfig> = {
  "E-COAL-PLANT": {
    objectId: "E-COAL-PLANT",
    targetOffset:  { x: 0, y: 2, z: 0 },
    cameraOffset:  { x: 12, y: 8, z: 12 },
    duration: 1200,
    easing: "easeInOutCubic",
  },
  "E-WIND-TURBINE": {
    objectId: "E-WIND-TURBINE",
    targetOffset:  { x: 0, y: 4, z: 0 },
    cameraOffset:  { x: 6, y: 5, z: 6 },
    duration: 1000,
    easing: "easeInOutCubic",
  },
  "ENV-RIVER": {
    objectId: "ENV-RIVER",
    targetOffset:  { x: 0, y: 0.5, z: 0 },
    cameraOffset:  { x: 10, y: 6, z: 6 },
    duration: 1400,
    easing: "easeInOutSine",
  },
};

// GSAP 또는 커스텀 lerp로 구현
function focusOnObject(config: CameraFocusConfig) {
  const startPos = camera.position.clone();
  const endPos = objectWorldPos.clone().add(config.cameraOffset);
  const startTarget = controls.target.clone();
  const endTarget = objectWorldPos.clone().add(config.targetOffset);

  gsap.to(startPos, {
    duration: config.duration / 1000,
    x: endPos.x, y: endPos.y, z: endPos.z,
    ease: config.easing,
    onUpdate: () => {
      camera.position.copy(startPos);
      controls.target.lerpVectors(startTarget, endTarget, gsap.getProperty(startPos, "progress"));
      controls.update();
    },
  });
}
```

### 5.3 시나리오 자동 카메라 투어

```typescript
// 시나리오 시작 시 자동 카메라 투어 시퀀스
interface TourKeyframe {
  position: THREE.Vector3;
  target: THREE.Vector3;
  duration: number;
  holdTime: number;
  label?: string;
}

const scenarioTours: Record<string, TourKeyframe[]> = {
  "S-ENV-01": [
    // 1. 전체 도시 조감 (오염 하늘 강조)
    {
      position: new THREE.Vector3(0, 120, 80),
      target: new THREE.Vector3(0, 0, 0),
      duration: 2000, holdTime: 3000,
      label: "화석연료 도시 전경"
    },
    // 2. 발전소 줌인 (굴뚝 연기 클로즈업)
    {
      position: new THREE.Vector3(20, 15, 20),
      target: new THREE.Vector3(12, 5, 0),
      duration: 1800, holdTime: 2500,
      label: "석탄화력발전소 굴뚝"
    },
    // 3. 도로 정체 구간
    {
      position: new THREE.Vector3(-20, 10, 30),
      target: new THREE.Vector3(-10, 0, 10),
      duration: 1500, holdTime: 2000,
      label: "극심한 교통 정체"
    },
    // 4. 강 수질 오염 구간
    {
      position: new THREE.Vector3(30, 8, -20),
      target: new THREE.Vector3(10, 0, -10),
      duration: 1500, holdTime: 2000,
      label: "오염된 하천"
    },
    // 5. 다시 전체 뷰로 복귀
    {
      position: new THREE.Vector3(60, 80, 60),
      target: new THREE.Vector3(0, 0, 0),
      duration: 2000, holdTime: 0,
      label: ""
    }
  ],
  "S-ENV-04": [
    // 탄소중립 도시 투어 — 밝고 청명한 씬 강조
    {
      position: new THREE.Vector3(0, 120, 80),
      target: new THREE.Vector3(0, 0, 0),
      duration: 2000, holdTime: 3000,
      label: "탄소중립 도시 전경"
    },
    {
      position: new THREE.Vector3(-25, 12, 15),
      target: new THREE.Vector3(-10, 3, 5),
      duration: 1500, holdTime: 2500,
      label: "풍력터빈 회전"
    },
    {
      position: new THREE.Vector3(20, 10, -10),
      target: new THREE.Vector3(8, 2, -5),
      duration: 1500, holdTime: 2000,
      label: "태양광 발전소"
    },
    {
      position: new THREE.Vector3(0, 18, 5),
      target: new THREE.Vector3(0, 5, 0),
      duration: 1200, holdTime: 2000,
      label: "스마트 빌딩 BEMS 글로우"
    },
    {
      position: new THREE.Vector3(60, 80, 60),
      target: new THREE.Vector3(0, 0, 0),
      duration: 2500, holdTime: 0,
      label: ""
    }
  ]
};
```

---

## 6. 애니메이션 시스템

### 6.1 차량 이동 경로 애니메이션

```typescript
// 도로 그래프 기반 차량 경로 계산
interface VehicleAgent {
  id: string;
  mesh: THREE.Mesh;
  path: THREE.Vector3[];
  pathIndex: number;
  speed: number;
  type: "gasoline" | "electric" | "bus" | "subway";
}

class TrafficAnimationSystem {
  private agents: VehicleAgent[] = [];
  private roadGraph: RoadGraph;

  spawnVehicle(type: string, spawnPoint: THREE.Vector3) {
    const path = this.roadGraph.findRandomPath(spawnPoint);
    const agent: VehicleAgent = {
      id: `vehicle-${Date.now()}`,
      mesh: this.createVehicleMesh(type),
      path,
      pathIndex: 0,
      speed: type === "subway" ? 0.08 : type === "bus" ? 0.03 : 0.04,
      type: type as VehicleAgent["type"],
    };
    this.agents.push(agent);
  }

  update(delta: number) {
    for (const agent of this.agents) {
      if (agent.pathIndex >= agent.path.length - 1) {
        this.respawnOrRemove(agent);
        continue;
      }

      const target = agent.path[agent.pathIndex + 1];
      const dir = target.clone().sub(agent.mesh.position).normalize();
      agent.mesh.position.addScaledVector(dir, agent.speed * delta * 60);

      // 진행 방향으로 메시 회전
      agent.mesh.lookAt(target);

      // 목표 지점 도달 확인
      if (agent.mesh.position.distanceTo(target) < 0.1) {
        agent.pathIndex++;
      }
    }
  }
}
```

### 6.2 건물 건설 / 변환 애니메이션

```typescript
// 건물 생성 시 블록 쌓기 애니메이션
class BuildingConstructionAnimator {
  // 건물이 Y축으로 아래서 위로 스케일링되며 등장
  playConstruct(buildingMesh: THREE.Mesh, duration: number = 1200) {
    buildingMesh.scale.set(1, 0.01, 1);
    buildingMesh.visible = true;

    gsap.to(buildingMesh.scale, {
      y: 1,
      duration: duration / 1000,
      ease: "back.out(1.2)",
    });
  }

  // 노후 건물 철거 후 신축 건물 등장
  playRebuild(
    oldMesh: THREE.Mesh,
    newMesh: THREE.Mesh,
    duration: number = 2000
  ) {
    // 1단계: 기존 건물 Y 스케일 0으로 축소 (철거)
    gsap.to(oldMesh.scale, {
      y: 0, duration: duration / 1000 * 0.4,
      ease: "power2.in",
      onComplete: () => {
        oldMesh.visible = false;
        // 2단계: 먼지 파티클 burst
        this.emitDustBurst(oldMesh.position);
        // 3단계: 신축 건물 등장
        setTimeout(() => this.playConstruct(newMesh, duration * 0.6), 300);
      }
    });
  }

  // 건물 에너지 등급 업그레이드 — 창문 색상 페이드 전환
  playEnergyUpgrade(
    buildingMesh: THREE.Mesh,
    fromGrade: number,
    toGrade: number,
    duration: number = 1500
  ) {
    const gradeColors: Record<number, string> = {
      1: "#4080FF", 2: "#40C080", 3: "#F5D76E", 4: "#FF8C00", 5: "#FF3020"
    };
    const fromColor = new THREE.Color(gradeColors[fromGrade]);
    const toColor = new THREE.Color(gradeColors[toGrade]);

    const windows = buildingMesh.children.filter(c => c.name === "window");
    windows.forEach(w => {
      const mat = (w as THREE.Mesh).material as THREE.MeshStandardMaterial;
      gsap.to(mat.emissive, {
        r: toColor.r, g: toColor.g, b: toColor.b,
        duration: duration / 1000,
        ease: "power2.inOut",
      });
    });
  }
}
```

### 6.3 오염 확산 파티클 시스템

```typescript
// 굴뚝 연기 파티클 시스템
class SmokeParticleSystem {
  private particles: THREE.Points;
  private positions: Float32Array;
  private velocities: Float32Array;
  private lifetimes: Float32Array;
  private count: number;

  constructor(
    private emitterPosition: THREE.Vector3,
    private config: {
      count: number;
      color: THREE.Color;
      opacity: number;
      riseSpeed: number;
      spread: number;
    }
  ) {
    this.count = config.count;
    this.initParticles();
  }

  private initParticles() {
    this.positions = new Float32Array(this.count * 3);
    this.velocities = new Float32Array(this.count * 3);
    this.lifetimes = new Float32Array(this.count);

    for (let i = 0; i < this.count; i++) {
      this.resetParticle(i);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(this.positions, 3));

    const material = new THREE.PointsMaterial({
      color: this.config.color,
      size: 0.3,
      transparent: true,
      opacity: this.config.opacity,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.particles = new THREE.Points(geometry, material);
  }

  private resetParticle(i: number) {
    const s = this.config.spread;
    this.positions[i * 3]     = this.emitterPosition.x + (Math.random() - 0.5) * s;
    this.positions[i * 3 + 1] = this.emitterPosition.y;
    this.positions[i * 3 + 2] = this.emitterPosition.z + (Math.random() - 0.5) * s;

    this.velocities[i * 3]     = (Math.random() - 0.5) * 0.005;
    this.velocities[i * 3 + 1] = this.config.riseSpeed * (0.8 + Math.random() * 0.4);
    this.velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.005;

    this.lifetimes[i] = Math.random();  // 0~1, 1에 가까울수록 소멸 직전
  }

  update(delta: number, intensityMultiplier: number = 1.0) {
    const attr = this.particles.geometry.getAttribute("position") as THREE.BufferAttribute;

    for (let i = 0; i < this.count; i++) {
      this.lifetimes[i] += delta * 0.3 * intensityMultiplier;

      if (this.lifetimes[i] >= 1.0) {
        this.resetParticle(i);
        this.lifetimes[i] = 0;
      }

      this.positions[i * 3]     += this.velocities[i * 3];
      this.positions[i * 3 + 1] += this.velocities[i * 3 + 1];
      this.positions[i * 3 + 2] += this.velocities[i * 3 + 2];

      // 위로 올라갈수록 퍼지는 확산 효과
      this.velocities[i * 3]     += (Math.random() - 0.5) * 0.0002;
      this.velocities[i * 3 + 2] += (Math.random() - 0.5) * 0.0002;
    }

    attr.needsUpdate = true;
  }
}
```

### 6.4 풍력터빈 회전 애니메이션

```typescript
class WindTurbineAnimator {
  private bladeGroup: THREE.Group;
  private currentRPM: number = 0;
  private targetRPM: number = 0;

  constructor(turbineMesh: THREE.Group) {
    this.bladeGroup = turbineMesh.getObjectByName("bladeGroup") as THREE.Group;
  }

  setWindRatio(windRatio: number) {
    // 풍력 비율 0~1에 따라 목표 RPM 설정 (0~18 RPM)
    this.targetRPM = windRatio * 18;
  }

  update(delta: number) {
    // 현재 RPM을 목표 RPM으로 부드럽게 변화
    this.currentRPM += (this.targetRPM - this.currentRPM) * delta * 0.5;

    // 초당 회전각 (라디안)
    const angularSpeed = (this.currentRPM / 60) * Math.PI * 2;
    this.bladeGroup.rotation.z += angularSpeed * delta;
  }
}
```

### 6.5 태양광 패널 반짝임 (Glint) 애니메이션

```typescript
class SolarPanelGlintAnimator {
  private panels: THREE.Mesh[];
  private time: number = 0;

  update(delta: number, solarRatio: number, timeOfDay: number) {
    this.time += delta;

    // 태양이 있는 낮 시간대에만 글린트 활성화
    const isDaytime = timeOfDay > 6 && timeOfDay < 20;
    const glintIntensity = isDaytime ? solarRatio * 0.4 : 0;

    this.panels.forEach((panel, idx) => {
      const mat = panel.material as THREE.MeshStandardMaterial;
      // 각 패널마다 위상 다르게 주어 랜덤한 느낌
      const phase = idx * 0.37;
      const glint = Math.max(0, Math.sin(this.time * 1.5 + phase)) * glintIntensity;
      mat.emissiveIntensity = glint;
    });
  }
}
```

### 6.6 낮/밤 사이클

```typescript
class DayNightCycleController {
  private sun: THREE.DirectionalLight;
  private ambient: THREE.AmbientLight;
  private hemisphere: THREE.HemisphereLight;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;

  // 하루 = 120초 (전시 환경 기준, 조정 가능)
  private dayDuration: number = 120;
  private currentTime: number = 10;  // 0~24

  update(delta: number) {
    this.currentTime = (this.currentTime + delta / this.dayDuration * 24) % 24;
    const t = this.currentTime;

    // 태양 위치 계산 (반원 궤도)
    const sunAngle = ((t - 6) / 12) * Math.PI;  // 06:00~18:00
    this.sun.position.set(
      Math.cos(sunAngle) * 80,
      Math.sin(sunAngle) * 80,
      40
    );
    this.sun.lookAt(0, 0, 0);

    // 시간대별 조명 강도
    const dayIntensity = Math.max(0, Math.sin(sunAngle));
    this.sun.intensity = dayIntensity * 1.2;

    // 하늘색 보간
    const nightColor = new THREE.Color("#080820");
    const dayColor = new THREE.Color("#87CEEB");
    const sunriseColor = new THREE.Color("#FF7040");

    let skyColor: THREE.Color;
    if (t >= 6 && t <= 8) {
      skyColor = sunriseColor.lerp(dayColor, (t - 6) / 2);
    } else if (t > 8 && t < 18) {
      skyColor = dayColor;
    } else if (t >= 18 && t <= 20) {
      skyColor = dayColor.lerp(nightColor, (t - 18) / 2);
    } else {
      skyColor = nightColor;
    }

    this.renderer.setClearColor(skyColor);
    this.scene.fog!.color.copy(skyColor);

    // 야간 건물 조명 활성화
    const isNight = t < 6 || t > 20;
    this.setNightLighting(isNight);
  }

  private setNightLighting(isNight: boolean) {
    // 건물 창문 emissive intensity 조정
    const targetIntensity = isNight ? 1.0 : 0.0;
    // 씬 내 모든 window 머티리얼에 적용 (배치는 BuildingManager가 관리)
    this.scene.traverse(obj => {
      if (obj.name === "window") {
        const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          targetIntensity * mat.userData.baseEmissiveIntensity,
          0.05
        );
      }
    });
  }
}
```

---

## 7. Three.js 기술 명세

### 7.1 지오메트리 전략

```typescript
// LOD(Level of Detail) 시스템
import * as THREE from "three";

class CityLODSystem {
  createBuildingLOD(
    highDetailMesh: THREE.Mesh,
    mediumDetailMesh: THREE.Mesh,
    lowDetailMesh: THREE.Mesh
  ): THREE.LOD {
    const lod = new THREE.LOD();

    lod.addLevel(highDetailMesh, 0);    // 0~30 units: 고해상도 (창문 디테일 포함)
    lod.addLevel(mediumDetailMesh, 30); // 30~80 units: 중간 (창문 텍스처만)
    lod.addLevel(lowDetailMesh, 80);    // 80~150 units: 단순 박스

    return lod;
  }
}

// Instanced Mesh — 동일 유형 건물 대량 배치 최적화
class BuildingInstanceManager {
  private instancedMeshes: Map<string, THREE.InstancedMesh> = new Map();

  registerBuildingType(typeId: string, geometry: THREE.BufferGeometry, material: THREE.Material, maxCount: number) {
    const instancedMesh = new THREE.InstancedMesh(geometry, material, maxCount);
    instancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedMeshes.set(typeId, instancedMesh);
  }

  placeBuilding(typeId: string, index: number, position: THREE.Vector3, rotation: number, scale: THREE.Vector3) {
    const mesh = this.instancedMeshes.get(typeId)!;
    const matrix = new THREE.Matrix4();
    matrix.compose(
      position,
      new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotation),
      scale
    );
    mesh.setMatrixAt(index, matrix);
    mesh.instanceMatrix.needsUpdate = true;
  }
}
```

### 7.2 머티리얼 시스템

```typescript
// PBR 기반 표준 머티리얼 팩토리
class MaterialFactory {
  // 환경맵 (HDRI Equirectangular)
  private envMap: THREE.Texture | null = null;

  setEnvironmentMap(hdriPath: string, renderer: THREE.WebGLRenderer, scene: THREE.Scene) {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    new THREE.RGBELoader().load(hdriPath, (hdrTexture) => {
      this.envMap = pmremGenerator.fromEquirectangular(hdrTexture).texture;
      scene.environment = this.envMap;
      hdrTexture.dispose();
      pmremGenerator.dispose();
    });
  }

  createBuildingMaterial(config: {
    color: string;
    roughness: number;
    metalness: number;
    emissiveColor?: string;
    emissiveIntensity?: number;
  }): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color(config.color),
      roughness: config.roughness,
      metalness: config.metalness,
      envMap: this.envMap,
      envMapIntensity: config.metalness > 0.3 ? 0.8 : 0.2,
      emissive: config.emissiveColor
        ? new THREE.Color(config.emissiveColor)
        : new THREE.Color(0x000000),
      emissiveIntensity: config.emissiveIntensity ?? 0,
    });
  }

  createWaterMaterial(): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({
      color: new THREE.Color("#4AB0D0"),
      roughness: 0.05,
      metalness: 0.0,
      transparent: true,
      opacity: 0.85,
      envMap: this.envMap,
      envMapIntensity: 0.6,
    });
  }
}
```

### 7.3 조명 구성

```typescript
function setupSceneLighting(scene: THREE.Scene): {
  sun: THREE.DirectionalLight;
  ambient: THREE.AmbientLight;
  hemisphere: THREE.HemisphereLight;
} {
  // 1. 반구형 배경광 (하늘 + 지면)
  const hemisphere = new THREE.HemisphereLight(
    "#B8D4FF",  // 하늘 색상
    "#806040",  // 지면 색상
    0.4
  );
  scene.add(hemisphere);

  // 2. 주 태양광 (그림자 생성)
  const sun = new THREE.DirectionalLight("#FFFCE8", 1.2);
  sun.position.set(60, 80, 40);
  sun.castShadow = true;

  // 그림자 품질 설정
  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 300;
  sun.shadow.camera.left = -80;
  sun.shadow.camera.right = 80;
  sun.shadow.camera.top = 80;
  sun.shadow.camera.bottom = -80;
  sun.shadow.bias = -0.001;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  // 3. 환경광 (전체 밝기 기반)
  const ambient = new THREE.AmbientLight("#FFFFFF", 0.25);
  scene.add(ambient);

  return { sun, ambient, hemisphere };
}
```

### 7.4 포스트 프로세싱

```typescript
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass";
import { SSAOPass } from "three/examples/jsm/postprocessing/SSAOPass";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass";
import { FXAAShader } from "three/examples/jsm/shaders/FXAAShader";

function setupPostProcessing(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera
): EffectComposer {
  const composer = new EffectComposer(renderer);

  // 1. 기본 렌더 패스
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  // 2. SSAO (화면 공간 주변 폐색) — 건물 아래 자연스러운 그림자
  const ssaoPass = new SSAOPass(scene, camera, window.innerWidth, window.innerHeight);
  ssaoPass.kernelRadius = 0.6;
  ssaoPass.minDistance = 0.001;
  ssaoPass.maxDistance = 0.02;
  composer.addPass(ssaoPass);

  // 3. Bloom — BEMS 글로우, 야간 조명, 태양광 패널 반짝임
  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.4,   // strength
    0.6,   // radius
    0.85   // threshold (밝은 오브젝트만 블룸)
  );
  composer.addPass(bloomPass);

  // 4. FXAA 안티앨리어싱 (최종 단계)
  const fxaaPass = new ShaderPass(FXAAShader);
  fxaaPass.material.uniforms["resolution"].value.x = 1 / window.innerWidth;
  fxaaPass.material.uniforms["resolution"].value.y = 1 / window.innerHeight;
  composer.addPass(fxaaPass);

  return composer;
}

// 시나리오 전환 시 포스트 프로세싱 파라미터 동적 조정
function updatePostProcessingForScenario(
  bloomPass: UnrealBloomPass,
  ssaoPass: SSAOPass,
  scenario: string
) {
  const configs: Record<string, { bloom: number; ssaoRadius: number }> = {
    "S-ENV-01": { bloom: 0.15, ssaoRadius: 0.8 },  // 오염 도시: 블룸 줄이고 어둡게
    "S-ENV-04": { bloom: 0.55, ssaoRadius: 0.5 },  // 스마트 도시: BEMS 글로우 강화
    "S-URBAN-02": { bloom: 0.45, ssaoRadius: 0.6 }, // 스마트 도시 압축형
  };

  const cfg = configs[scenario] ?? { bloom: 0.4, ssaoRadius: 0.6 };
  gsap.to(bloomPass, { strength: cfg.bloom, duration: 2 });
  ssaoPass.kernelRadius = cfg.ssaoRadius;
}
```

### 7.5 퍼포먼스 최적화 전략

```typescript
// 1. Frustum Culling — Three.js 기본 지원, mesh.frustumCulled = true (기본값)

// 2. 머티리얼 공유 — 동일 타입 건물은 동일 머티리얼 인스턴스 재사용
const sharedMaterials = new Map<string, THREE.Material>();

function getOrCreateMaterial(key: string, factory: () => THREE.Material): THREE.Material {
  if (!sharedMaterials.has(key)) {
    sharedMaterials.set(key, factory());
  }
  return sharedMaterials.get(key)!;
}

// 3. 지오메트리 공유 — BoxGeometry 크기 별도 scale로 처리
const BASE_BOX_GEOMETRY = new THREE.BoxGeometry(1, 1, 1);

function placeBox(
  position: THREE.Vector3,
  scale: THREE.Vector3,
  material: THREE.Material,
  scene: THREE.Scene
): THREE.Mesh {
  const mesh = new THREE.Mesh(BASE_BOX_GEOMETRY, material);
  mesh.position.copy(position);
  mesh.scale.copy(scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

// 4. 파티클 풀링 — 파티클 시스템 재사용
class ParticlePool {
  private pool: SmokeParticleSystem[] = [];
  private active: SmokeParticleSystem[] = [];

  acquire(config: SmokeConfig): SmokeParticleSystem {
    return this.pool.pop() ?? new SmokeParticleSystem(config);
  }

  release(system: SmokeParticleSystem) {
    system.deactivate();
    this.pool.push(system);
  }
}

// 5. 애니메이션 틱 분산 — 차량 위치 업데이트를 짝수/홀수 프레임으로 분리
class StaggeredUpdater {
  private updateGroups: (() => void)[][] = [[], []];
  private frame: number = 0;

  register(fn: () => void, groupIndex: 0 | 1) {
    this.updateGroups[groupIndex].push(fn);
  }

  tick(delta: number) {
    const group = this.updateGroups[this.frame % 2];
    group.forEach(fn => fn());
    this.frame++;
  }
}

// 6. 렌더러 설정 최적화
function createOptimizedRenderer(): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: false,     // FXAA로 대체
    powerPreference: "high-performance",
    stencil: false,
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));  // 레티나 대응, 최대 2x
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  return renderer;
}
```

---

## 8. UI Overlay 시스템 (CSS2DRenderer)

### 8.1 오브젝트 라벨

```typescript
import { CSS2DRenderer, CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer";

function createBuildingLabel(text: string, position: THREE.Vector3): CSS2DObject {
  const div = document.createElement("div");
  div.className = "building-label";
  div.textContent = text;

  const label = new CSS2DObject(div);
  label.position.copy(position);
  return label;
}

// CSS
/*
.building-label {
  color: #FFFFFF;
  font-size: 11px;
  font-family: 'Noto Sans KR', sans-serif;
  background: rgba(0, 0, 0, 0.55);
  padding: 2px 6px;
  border-radius: 3px;
  pointer-events: none;
  white-space: nowrap;
}
*/
```

### 8.2 KPI 실시간 패널 (React 컴포넌트와 분리)

3D 씬 오버레이가 아닌 React DOM으로 처리하며, 씬과 동기화는 Zustand store를 통해 이루어진다.

```typescript
// store/cityStore.ts (Zustand)
interface CityState {
  kpi: {
    trafficEfficiency: number;
    environmentIndex: number;
    livabilityIndex: number;
    economicVitality: number;
    energyEfficiency: number;
    cityScore: number;
  };
  scenario: string;
  parameters: {
    coalRatio: number;
    evRate: number;
    greenCoverage: number;
    bemsRate: number;
    waterQualityGrade: number;
    buildingEnergyGrade: number;
  };
  setParameter: (key: string, value: number) => void;
}
```

---

## 9. 시나리오 전환 플로우

### 9.1 전체 전환 시퀀스

```
사용자 [시나리오 버튼 클릭]
  │
  ▼
1. UI 잠금 (전환 중 조작 방지)
  │
  ▼
2. 카메라 투어 시작 (씬 전체 조감)
  │
  ▼
3. 파라미터 lerp 시작 (1.5s~3.0s)
   - 하늘색 전환
   - 연기 파티클 on/off
   - 차량 밀도/색상 변화
   - 건물 창문 색상 변화
   - 강 색상 변화
   - 녹지 채도 변화
  │
  ▼
4. KPI 수치 카운팅 애니메이션 (1.0s)
  │
  ▼
5. 학습 메시지 팝업 표시
  │
  ▼
6. UI 잠금 해제
```

### 9.2 파라미터 보간 유틸리티

```typescript
class SceneStateInterpolator {
  private current: SceneParameters;
  private target: SceneParameters;
  private duration: number;
  private elapsed: number = 0;
  private isTransitioning: boolean = false;

  startTransition(to: SceneParameters, duration: number = 2000) {
    this.current = { ...this.getCurrent() };
    this.target = to;
    this.duration = duration;
    this.elapsed = 0;
    this.isTransitioning = true;
  }

  update(delta: number): SceneParameters {
    if (!this.isTransitioning) return this.current;

    this.elapsed += delta * 1000;
    const t = Math.min(this.elapsed / this.duration, 1);
    const eased = this.easeInOutCubic(t);

    const result = lerpParameters(this.current, this.target, eased);

    if (t >= 1) this.isTransitioning = false;

    return result;
  }

  private easeInOutCubic(t: number): number {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}
```

---

## 10. 성능 목표 및 타겟 환경

| 항목 | 목표값 | 비고 |
|------|--------|------|
| 프레임레이트 | 60 FPS (최소 30 FPS) | 과학관 키오스크 PC 기준 |
| Draw Call | 200 이하 | Instancing으로 건물 묶음 처리 |
| GPU 메모리 | 500 MB 이하 | 텍스처 압축 (KTX2/Basis) 적용 |
| 씬 초기 로딩 | 3초 이하 | Progressive loading + LOD 선로딩 |
| 파티클 수 | 씬 전체 최대 1,000개 | Pool 재사용으로 GC 최소화 |
| 모바일 대응 | 선택적 (태블릿 30 FPS) | PixelRatio 1x, 포스트 프로세싱 Off |

---

## 11. 파일 구조 (구현 시 참고)

```
src/
├── scene/
│   ├── CityScene.ts          # 씬 메인 클래스
│   ├── SceneConfig.ts        # 씬 기본 설정
│   └── layers/
│       ├── TerrainLayer.ts
│       ├── RoadLayer.ts
│       ├── BuildingLayer.ts
│       ├── TransportLayer.ts
│       └── VFXLayer.ts
├── objects/
│   ├── buildings/
│   │   ├── BuildingFactory.ts
│   │   ├── BuildingInstanceManager.ts
│   │   └── BuildingAnimator.ts
│   ├── energy/
│   │   ├── PowerPlantFactory.ts
│   │   └── WindTurbineAnimator.ts
│   ├── transport/
│   │   ├── VehicleAgent.ts
│   │   └── TrafficSystem.ts
│   └── environment/
│       ├── GreenspaceFactory.ts
│       └── WaterSystem.ts
├── vfx/
│   ├── SmokeParticleSystem.ts
│   ├── SolarGlintAnimator.ts
│   └── ParticlePool.ts
├── camera/
│   ├── CameraController.ts
│   ├── FocusAnimator.ts
│   └── TourSequencer.ts
├── lighting/
│   ├── DayNightController.ts
│   └── SceneLighting.ts
├── postprocessing/
│   └── PostProcessingSetup.ts
├── materials/
│   ├── MaterialFactory.ts
│   └── MaterialLibrary.ts
├── store/
│   └── cityStore.ts          # Zustand 상태 (파라미터 → 씬 동기화)
└── data/
    ├── building-catalog.json
    ├── energy-catalog.json
    ├── transport-catalog.json
    └── scenario-presets.json
```

---

*이 문서는 Three.js 구현 단계에서 건물 카탈로그 JSON, 색상 팔레트, 코드 스니펫을 그대로 참조하여 사용할 수 있도록 설계되었다.*
