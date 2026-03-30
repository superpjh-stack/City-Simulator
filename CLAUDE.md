# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**City Simulator** — 과학관 전시용 인터랙티브 3D 도시 시뮬레이터.
도시공학·건축공학·환경공학 관점에서 변수를 조작하면 Three.js 3D 도시가 실시간 반응.
미래 스마트·친환경 도시를 체험하는 교육용 키오스크.

## Commands

```bash
npm run dev       # 개발 서버 (localhost:5173)
npm run build     # 프로덕션 빌드 (dist/)
npm run preview   # 빌드 결과 미리보기
```

## Architecture

```
src/
├── types/simulation.ts      # 전체 TypeScript 타입 (CityParameters, CityMetrics, VisualState)
├── data/scenarios.ts        # 4개 시나리오 프리셋 JSON (1970공업·서울2024·탄소중립·커스텀)
├── engine/
│   └── simulation.worker.ts # Web Worker 시뮬레이션 엔진 (24개 변수 → KPI 계산)
├── store/
│   └── simulationStore.ts   # Zustand 스토어 (파라미터 상태 + Worker 브릿지)
├── scene/
│   └── CityScene.tsx        # @react-three/fiber 3D 씬 (건물·도로·발전소·녹지·연기)
└── components/
    ├── ControlPanel.tsx      # 좌측: 3탭(도시/건축/환경) 슬라이더 + 시나리오 버튼
    └── Dashboard.tsx         # 우측: City Score 게이지·레이더·KPI 6개·에너지 믹스
```

### Data Flow

```
ControlPanel 슬라이더 조작
  → Zustand store (setUrbanParam / setArchParam / setEnvParam)
  → Web Worker (simulation.worker.ts) 50ms 디바운스 계산
  → CityMetrics + VisualState 반환
  → CityScene 3D 변화 (하늘색, 건물, 연기, 녹지)
  → Dashboard KPI 업데이트
```

### Key Design Decisions

- **Web Worker**: 24개 변수 간 의존성 계산을 메인 스레드에서 분리 → 60fps 유지
- **Dirty Flag 패턴**: 변경된 파라미터에 종속된 KPI만 재계산
- **시나리오 프리셋**: `src/data/scenarios.ts` JSON 파일로 분리 → 비개발자도 수치 수정 가능
- **VisualState**: 계산된 수치를 3D 씬 시각 파라미터(하늘색, 연기 강도, 녹지율)로 변환하는 중간층

### Variable Ranges

- **도시공학** (UrbanParams): 8개 변수, 0-100% 슬라이더
- **건축공학** (ArchParams): 8개 변수, 에너지등급 1-5
- **환경공학** (EnvParams): 8개 변수, 에너지 믹스 합산 비율

### City Score Formula

```
City Score = 교통효율(25%) + 환경지수(20%) + 생활편의(25%) + 경제활력(15%) + 에너지효율(15%)
```

## Google Cloud Build / Cloud Run 배포

### 배포 구성 파일

| 파일 | 역할 |
|------|------|
| `Dockerfile` | 2-stage 빌드 (node:20-alpine → nginx:1.27-alpine, 포트 8080) |
| `nginx.conf` | SPA 라우팅(`try_files`), gzip, 해시 에셋 1년 캐시 |
| `cloudbuild.yaml` | build → push(Artifact Registry) → deploy(Cloud Run) |

### 배포 명령

```bash
# 수동 빌드 제출 — SHORT_SHA를 반드시 직접 전달해야 함
SHORT=$(git rev-parse --short HEAD)
gcloud builds submit . --config=cloudbuild.yaml --project=my-city-simulator --substitutions=SHORT_SHA=$SHORT

# Cloud Run URL 확인
gcloud run services describe city-simulator --region=asia-northeast3 --project=my-city-simulator --format="value(status.url)"
```

> **주의**: `gcloud builds submit` 수동 실행 시 `$SHORT_SHA`·`$COMMIT_SHA`는 자동 주입되지 않는다.
> `--substitutions=SHORT_SHA=$(git rev-parse --short HEAD)` 를 반드시 붙인다.
> GitHub Trigger 자동 빌드 시에는 `$SHORT_SHA`가 자동 주입된다.

### Cloud Build 최초 설정 체크리스트

새 GCP 프로젝트에서 Cloud Build로 Cloud Run 배포 시 **아래 7가지를 미리 준비**해야 한다.
(2026-03-30 실전 배포에서 7번의 시도 끝에 도출한 필수 사전 작업 목록)

```bash
PROJECT_ID=my-city-simulator
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')
COMPUTE_SA="${PROJECT_NUMBER}-compute@developer.gserviceaccount.com"
BUILD_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"

# 1. 필수 API 활성화
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  artifactregistry.googleapis.com \
  --project=$PROJECT_ID

# 2. Artifact Registry 레포 생성
gcloud artifacts repositories create city-simulator \
  --repository-format=docker \
  --location=asia-northeast3 \
  --project=$PROJECT_ID

# 3. Compute SA → Artifact Registry push 권한
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${COMPUTE_SA}" \
  --role="roles/artifactregistry.writer"

# 4. Compute SA → Cloud Run 배포 권한
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${COMPUTE_SA}" \
  --role="roles/run.admin"

# 5. Compute SA → 자기 자신으로 actAs (Cloud Run 배포 시 필수)
gcloud iam service-accounts add-iam-policy-binding ${COMPUTE_SA} \
  --member="serviceAccount:${COMPUTE_SA}" \
  --role="roles/iam.serviceAccountUser" \
  --project=$PROJECT_ID

# 6. Compute SA → Cloud Logging 쓰기
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${COMPUTE_SA}" \
  --role="roles/logging.logWriter"

# 7. Cloud Build SA → Storage 접근 (소스 업로드용)
gcloud projects add-iam-policy-binding $PROJECT_ID \
  --member="serviceAccount:${BUILD_SA}" \
  --role="roles/storage.admin"
```

### 실패 이력 (참고)

| 시도 | 실패 단계 | 오류 원인 | 해결책 |
|------|-----------|-----------|--------|
| 1차 | Docker push | Artifact Registry 레포 없음 | 레포 생성 (위 #2) |
| 2차 | 소스 업로드 | Compute SA GCS 권한 없음 | Storage 권한 (위 #7) |
| 3차 | 빌드 제출 | `$COMMIT_SHA` 빈 값 | `$SHORT_SHA` + `--substitutions` |
| 4차 | Docker push | Compute SA AR 권한 없음 | `artifactregistry.writer` (위 #3) |
| 5차 | Cloud Run deploy | `run.googleapis.com` API 비활성 | API 활성화 (위 #1) |
| 6차 | Cloud Run deploy | `iam.serviceaccounts.actAs` 거부 | Compute SA self-binding (위 #5) |
| **7차** | — | **성공** | — |

### 배포 정보

- **URL**: https://city-simulator-65g43jhnra-du.a.run.app
- **리전**: asia-northeast3 (서울)
- **이미지**: `asia-northeast3-docker.pkg.dev/my-city-simulator/city-simulator/app`
- **스펙**: 256Mi / CPU 1 / min-instances 0 / max-instances 3

## Planning & Design Docs

```
docs/01-planning/
  urban-engineering-plan.md          # 도시공학 시나리오 기획
  architectural-engineering-plan.md  # 건축공학 시나리오 기획
  environmental-engineering-plan.md  # 환경공학 시나리오 기획
docs/02-design/
  ux-interaction-design.md           # UX/인터랙션 설계
  3d-visual-design.md                # 3D 씬 오브젝트 명세
  data-visualization-design.md       # 대시보드 차트 명세
  system-architecture.md             # 기술 아키텍처 설계
```
