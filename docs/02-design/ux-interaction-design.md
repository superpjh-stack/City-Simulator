# City Simulator - UX/인터랙션 디자인 명세서

> **Summary**: 과학관 전시용 City Simulator의 컨트롤 패널 레이아웃, 인터랙션 플로우, HUD 설계
>
> **Project**: City Simulator (과학관 전시용)
> **Author**: UI/UX 인터랙션 디자이너
> **Date**: 2026-03-30
> **Status**: Draft
>
> **Related Documents**:
> - `docs/01-planning/urban-engineering-plan.md`
> - `docs/01-planning/architectural-engineering-plan.md`
> - `docs/01-planning/environmental-engineering-plan.md`

---

## 1. 설계 철학 및 원칙

### 1.1 핵심 설계 원칙

| 원칙 | 설명 | 적용 방식 |
|------|------|---------|
| **직관적 발견** | 조작법을 배우지 않아도 사용 가능 | 큰 버튼, 시각적 힌트, 핸드 아이콘 |
| **즉각적 인과관계** | 조작 → 결과의 연결이 즉시 보임 | 0.5초 내 첫 시각 반응 |
| **점진적 복잡성** | 어린이는 쉽게, 어른은 깊이 있게 | 기본 모드 / 전문가 모드 토글 |
| **실패 없는 탐험** | 어떤 조작도 되돌릴 수 있음 | 리셋 버튼 항상 노출 |
| **감탄 순간 설계** | 극적인 변화 시 시각/청각 피드백 | 탄소중립 달성 시 축하 이펙트 |

### 1.2 대상 사용자별 인터랙션 목표

```
초등학생 (8~13세)
  목표: "버튼을 눌렀더니 하늘이 파래졌다!" 경험
  조작: 시나리오 프리셋 버튼 + 단순 슬라이더
  시간: 3~5분 체험

중학생~고등학생 (14~19세)
  목표: "이 변수가 저 지표에 이렇게 연결되는구나" 이해
  조작: 개별 변수 조작 + KPI 대시보드 관찰
  시간: 5~10분 체험

성인/가족
  목표: "실제 도시 정책이 이런 트레이드오프가 있구나" 인식
  조작: 전문가 탭 + 상세 수치 + 시나리오 비교
  시간: 10~15분 체험
```

---

## 2. 전체 화면 레이아웃 (HUD 구조)

### 2.1 55인치 터치스크린 기준 화면 분할

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                         상단 상태바 (80px)                                    │
│  [CITY SIMULATOR]  시나리오: 현재 서울     KO | EN     [?] 도움말  [⟳] 리셋   │
├──────────────────┬──────────────────────────────┬──────────────────────────┤
│                  │                              │                          │
│   좌측 컨트롤    │       중앙 3D 도시 뷰          │    우측 지표 패널         │
│   패널           │                              │                          │
│   (380px)        │      (중앙 나머지 공간)        │    (340px)               │
│                  │                              │                          │
│  ┌────────────┐  │   ┌──────────────────────┐   │  ┌──────────────────┐   │
│  │ 전문가 탭  │  │   │                      │   │  │  CITY SCORE      │   │
│  │ [도시][건축]│  │   │    Three.js 3D 뷰    │   │  │    72 / 100      │   │
│  │ [환경][종합]│  │   │                      │   │  │  [■■■■■■■□□□]    │   │
│  └────────────┘  │   │                      │   │  ├──────────────────┤   │
│                  │   │                      │   │  │  개별 KPI 게이지  │   │
│  ┌────────────┐  │   │                      │   │  │  교통  환경  생활 │   │
│  │  변수 조작  │  │   │                      │   │  │  경제  에너지     │   │
│  │  컨트롤    │  │   └──────────────────────┘   │  ├──────────────────┤   │
│  │  영역      │  │                              │  │  실시간 수치 패널  │   │
│  │           │  │   ┌──────────────────────┐   │  │  인구/일자리/탄소  │   │
│  └────────────┘  │   │  하단 시나리오 바    │   │  ├──────────────────┤   │
│                  │   │  [70년대][현재서울]   │   │  │  이벤트 알림 영역  │   │
│  ┌────────────┐  │   │  [2050탄중][나만의]  │   │  └──────────────────┘   │
│  │ 비교 모드  │  │   └──────────────────────┘   │                          │
│  │ Before/After│  │                              │                          │
│  └────────────┘  │                              │                          │
└──────────────────┴──────────────────────────────┴──────────────────────────┘
                                하단 네비게이션 바 (60px)
                    [뷰 전환: 항공/보행자/단면] [속도: 1x 5x 10x] [공유]
```

### 2.2 화면 영역 비율 (1920px 기준)

| 영역 | 너비 | 비율 | 역할 |
|------|------|------|------|
| 좌측 컨트롤 패널 | 380px | 20% | 변수 조작 탭 + 슬라이더/버튼 |
| 중앙 3D 뷰 | 1200px | 62% | Three.js 도시 시각화 |
| 우측 지표 패널 | 340px | 18% | KPI 대시보드 + 알림 |

---

## 3. 색상 코드 시스템 (도메인별)

### 3.1 탭 도메인 색상

```css
/* 도시공학 탭 - 파란 계열 (도시, 인프라, 이동) */
--urban-primary:    #1E6BB8;   /* 탭 활성화 배경 */
--urban-light:      #D6E8F7;   /* 탭 비활성화 배경 */
--urban-accent:     #4A9FE0;   /* 슬라이더 핸들, 강조 */
--urban-dark:       #0D4A85;   /* 텍스트, 아이콘 */

/* 건축공학 탭 - 오렌지 계열 (건물, 구조, 에너지) */
--arch-primary:     #D4681A;
--arch-light:       #FAE5D3;
--arch-accent:      #F0883E;
--arch-dark:        #9E4A0D;

/* 환경공학 탭 - 초록 계열 (자연, 기후, 생태) */
--env-primary:      #2D8A4E;
--env-light:        #D4EDDB;
--env-accent:       #52C274;
--env-dark:         #1A5C33;

/* 종합 탭 - 보라 계열 (통합, 전체, 결과) */
--overview-primary: #6B3FA0;
--overview-light:   #E8DAFA;
--overview-accent:  #9B6FD0;
--overview-dark:    #472880;
```

### 3.2 상태 색상 (KPI 등급)

```css
/* KPI A등급 (80~100) */
--grade-a: #00C851;   /* 초록 - 쾌적 */

/* KPI B등급 (60~79) */
--grade-b: #4AC8E8;   /* 하늘 - 양호 */

/* KPI C등급 (40~59) */
--grade-c: #F4B942;   /* 노란 - 보통 */

/* KPI D등급 (0~39) */
--grade-d: #E85C3A;   /* 빨강 - 혼잡/나쁨 */

/* 중립 기본 */
--bg-panel:   #0D1117;   /* 패널 배경 (다크) */
--bg-card:    #161B22;   /* 카드 배경 */
--text-primary: #E6EDF3; /* 기본 텍스트 */
--text-muted:   #8B949E; /* 보조 텍스트 */
--border:       #30363D; /* 구분선 */
```

### 3.3 에너지 믹스 색상 (환경공학 변수)

```css
--energy-coal:    #5D4037;   /* 석탄 - 갈색 */
--energy-lng:     #78909C;   /* LNG - 청회색 */
--energy-nuclear: #9C27B0;   /* 원자력 - 보라 */
--energy-solar:   #FFD600;   /* 태양광 - 노랑 */
--energy-wind:    #00BCD4;   /* 풍력 - 청록 */
--energy-hydro:   #1976D2;   /* 수력 - 파랑 */
```

---

## 4. 좌측 컨트롤 패널 상세 설계

### 4.1 전문가 탭 구조

```
┌─────────────────────────────────────────┐
│  [  도시공학  ] [  건축공학  ]           │
│  [  환경공학  ] [    종합    ]           │
└─────────────────────────────────────────┘

탭 크기: 각 180px × 60px (터치 최적화)
폰트: 18px Bold
탭 간격: 4px
활성 탭: 도메인 컬러 배경 + 흰색 텍스트
비활성 탭: 연한 도메인 컬러 배경 + 도메인 다크 텍스트
```

### 4.2 도시공학 탭 컨트롤 (V-01 ~ V-08)

```
┌─────────────────────────────────────────┐
│  도시공학  컨트롤                        │
├─────────────────────────────────────────┤
│                                         │
│  토지이용 비율                           │
│  ┌──────────────────────────────────┐  │
│  │ 주거 [████████░░░░░░░░] 40%      │  │
│  │ 상업 [████░░░░░░░░░░░░] 20%      │  │
│  │ 공업 [████░░░░░░░░░░░░] 20%      │  │
│  │ 녹지 [████░░░░░░░░░░░░] 20%      │  │
│  │          (합계: 100%)             │  │
│  └──────────────────────────────────┘  │
│                                         │
│  인구밀도 등급                           │
│  ┌──────────────────────────────────┐  │
│  │  [  저밀  ]  [ 중밀 ●]  [ 고밀  ] │  │
│  └──────────────────────────────────┘  │
│                                         │
│  도로 네트워크                           │
│  ┌──────────────────────────────────┐  │
│  │ [격자형●] [방사형 ] [혼합형 ]      │  │
│  └──────────────────────────────────┘  │
│                                         │
│  대중교통 커버리지                        │
│  ┌──────────────────────────────────┐  │
│  │ [버스] ────●────────── [완전통합]  │  │
│  │              30%                  │  │
│  └──────────────────────────────────┘  │
│                                         │
│  복합용도개발 비율                        │
│  ────────●──────────────────  10%      │
│                                         │
│  보행자 전용 구역 비율                    │
│  ────●────────────────────   5%        │
│                                         │
│  신재생에너지 비율                        │
│  ────────●──────────────────  20%      │
│                                         │
│  녹색 인프라 밀도                         │
│  ───────●───────────────────  15%      │
│                                         │
└─────────────────────────────────────────┘
```

**컴포넌트 명세 - 도시공학 탭**

| 컴포넌트 ID | 변수 | 타입 | 최소 | 최대 | 기본값 | 스텝 |
|------------|------|------|------|------|--------|------|
| UC-01a | 주거 비율 | LinkedSlider | 0 | 100 | 40 | 5 |
| UC-01b | 상업 비율 | LinkedSlider | 0 | 100 | 20 | 5 |
| UC-01c | 공업 비율 | LinkedSlider | 0 | 100 | 20 | 5 |
| UC-01d | 녹지 비율 | LinkedSlider | 0 | 100 | 20 | 5 |
| UC-02 | 인구밀도 | SegmentedButton | - | - | 중밀 | - |
| UC-03 | 도로유형 | SegmentedButton | - | - | 격자형 | - |
| UC-04 | 대중교통 | Slider | 0 | 100 | 30 | 5 |
| UC-05 | 복합용도 | Slider | 0 | 100 | 10 | 5 |
| UC-06 | 보행구역 | Slider | 0 | 50 | 5 | 5 |
| UC-07 | 신재생에너지 | Slider | 0 | 100 | 20 | 5 |
| UC-08 | 녹색인프라 | Slider | 0 | 100 | 15 | 5 |

> LinkedSlider: 4개 슬라이더 합계가 항상 100%를 유지. 하나를 올리면 나머지가 비례 감소.

### 4.3 건축공학 탭 컨트롤 (AV-01 ~ AV-08)

```
┌─────────────────────────────────────────┐
│  건축공학  컨트롤                        │
├─────────────────────────────────────────┤
│                                         │
│  건물 유형 비율 (층수)                   │
│  ┌──────────────────────────────────┐  │
│  │ 저층(1~4F) [████████░░░░░░] 40%  │  │
│  │ 중층(5~15F)[████████░░░░░░] 40%  │  │
│  │ 고층(16F+) [████░░░░░░░░░░] 20%  │  │
│  └──────────────────────────────────┘  │
│                                         │
│  건물 구조재                             │
│  ┌──────────────────────────────────┐  │
│  │ [목조] [RC●] [철골] [친환경복합]   │  │
│  │                                   │  │
│  │ 선택: RC 콘크리트 중심             │  │
│  │ 탄소 발자국: 200~400 kgCO2e/m²   │  │
│  └──────────────────────────────────┘  │
│                                         │
│  건물 에너지 등급 (도시 평균)            │
│  ┌──────────────────────────────────┐  │
│  │ 1등급    2등급  ●3등급  4등급  5등급 │  │
│  │  [●────────────●────────────]    │  │
│  │  최고효율            최저효율      │  │
│  └──────────────────────────────────┘  │
│                                         │
│  패시브 하우스 비율                      │
│  ──●──────────────────────────  5%     │
│                                         │
│  그린 루프 (옥상녹화) 비율               │
│  ───●─────────────────────────  10%    │
│                                         │
│  BIPV 태양광 통합 비율                   │
│  ──●──────────────────────────   8%    │
│                                         │
│  스마트 빌딩(BEMS) 도입률               │
│  ────●─────────────────────── 15%      │
│                                         │
│  건물 노후화 비율                         │
│  ───────────●───────────────── 30%     │
│                                         │
└─────────────────────────────────────────┘
```

**컴포넌트 명세 - 건축공학 탭**

| 컴포넌트 ID | 변수 | 타입 | 최소 | 최대 | 기본값 | 스텝 |
|------------|------|------|------|------|--------|------|
| AC-01a | 저층 비율 | LinkedSlider | 0 | 100 | 40 | 5 |
| AC-01b | 중층 비율 | LinkedSlider | 0 | 100 | 40 | 5 |
| AC-01c | 고층 비율 | LinkedSlider | 0 | 100 | 20 | 5 |
| AC-02 | 구조재 | RadioButton x4 | - | - | RC | - |
| AC-03 | 에너지등급 | StepSlider | 1 | 5 | 3 | 1 |
| AC-04 | 패시브하우스 | Slider | 0 | 100 | 5 | 5 |
| AC-05 | 그린루프 | Slider | 0 | 100 | 10 | 5 |
| AC-06 | BIPV | Slider | 0 | 100 | 8 | 2 |
| AC-07 | BEMS | Slider | 0 | 100 | 15 | 5 |
| AC-08 | 노후화비율 | Slider | 0 | 80 | 30 | 5 |

### 4.4 환경공학 탭 컨트롤 (EV-01 ~ EV-08)

```
┌─────────────────────────────────────────┐
│  환경공학  컨트롤                        │
├─────────────────────────────────────────┤
│                                         │
│  에너지 믹스                              │
│  ┌──────────────────────────────────┐  │
│  │ ■ 석탄   [████████░░] 40%        │  │
│  │ ■ LNG    [██████░░░░] 30%        │  │
│  │ ■ 원자력 [██░░░░░░░░] 10%        │  │
│  │ ■ 태양광 [██░░░░░░░░] 10%        │  │
│  │ ■ 풍력   [█░░░░░░░░░]  5%        │  │
│  │ ■ 수력   [█░░░░░░░░░]  5%        │  │
│  │              합계: 100%           │  │
│  └──────────────────────────────────┘  │
│                                         │
│  폐기물 처리                              │
│  ┌──────────────────────────────────┐  │
│  │ 매립   [██████░░░░] 30%          │  │
│  │ 소각   [████████░░] 40%          │  │
│  │ 재활용 [████░░░░░░] 20%          │  │
│  │ 자원순환[██░░░░░░░░] 10%         │  │
│  └──────────────────────────────────┘  │
│                                         │
│  하수처리 수준                            │
│  [ 1차처리 ] [ 2차처리● ] [ 3차처리 ]    │
│                                         │
│  빗물 재활용률                           │
│  ●──────────────────────────────  5%   │
│                                         │
│  녹지율                                  │
│  ────●──────────────────────── 15%     │
│                                         │
│  전기차 전환율                           │
│  ──●────────────────────────── 10%     │
│                                         │
│  탄소 포집(CCS) 기술                    │
│  [ 미도입● ] [ 부분도입 ] [ 전면도입 ]   │
│                                         │
│  대기오염 규제 강도                       │
│  [ 저규제 ] [ 중규제● ] [ 고규제 ]       │
│                                         │
└─────────────────────────────────────────┘
```

**컴포넌트 명세 - 환경공학 탭**

| 컴포넌트 ID | 변수 | 타입 | 최소 | 최대 | 기본값 | 스텝 |
|------------|------|------|------|------|--------|------|
| EC-01a | 석탄 비율 | LinkedSlider | 0 | 100 | 40 | 5 |
| EC-01b | LNG 비율 | LinkedSlider | 0 | 100 | 30 | 5 |
| EC-01c | 원자력 비율 | LinkedSlider | 0 | 100 | 10 | 5 |
| EC-01d | 태양광 비율 | LinkedSlider | 0 | 100 | 10 | 5 |
| EC-01e | 풍력 비율 | LinkedSlider | 0 | 100 | 5 | 5 |
| EC-01f | 수력 비율 | LinkedSlider | 0 | 100 | 5 | 5 |
| EC-02a | 매립 비율 | LinkedSlider | 0 | 100 | 30 | 5 |
| EC-02b | 소각 비율 | LinkedSlider | 0 | 100 | 40 | 5 |
| EC-02c | 재활용 비율 | LinkedSlider | 0 | 100 | 20 | 5 |
| EC-02d | 자원순환 비율 | LinkedSlider | 0 | 100 | 10 | 5 |
| EC-03 | 하수처리 | SegmentedButton | - | - | 2차처리 | - |
| EC-04 | 빗물재활용 | Slider | 0 | 80 | 5 | 5 |
| EC-05 | 녹지율 | Slider | 5 | 60 | 15 | 5 |
| EC-06 | 전기차전환 | Slider | 0 | 100 | 10 | 5 |
| EC-07 | CCS도입 | SegmentedButton | - | - | 미도입 | - |
| EC-08 | 대기규제 | SegmentedButton | - | - | 중규제 | - |

### 4.5 종합 탭 (Overview)

```
┌─────────────────────────────────────────┐
│  종합  결과 보기                          │
├─────────────────────────────────────────┤
│                                         │
│  도시 종합 점수                           │
│  ┌──────────────────────────────────┐  │
│  │                                   │  │
│  │         72 / 100                  │  │
│  │    ████████████████░░░░░░         │  │
│  │         등급: B (양호)             │  │
│  │                                   │  │
│  └──────────────────────────────────┘  │
│                                         │
│  5개 KPI 레이더 차트                     │
│  ┌──────────────────────────────────┐  │
│  │          교통효율(65)             │  │
│  │         /            \            │  │
│  │ 에너지(75)             환경(58)   │  │
│  │         \            /            │  │
│  │   경제(71)──────생활(80)          │  │
│  └──────────────────────────────────┘  │
│                                         │
│  핵심 수치 요약                           │
│  ┌──────────────────────────────────┐  │
│  │ 인구      245,000명               │  │
│  │ 일자리     87,000개               │  │
│  │ 탄소       45 tCO2/ha/년          │  │
│  │ 대중교통    62%                   │  │
│  │ AQI        120 (나쁨)             │  │
│  │ 수질        3등급                  │  │
│  │ 열섬       3.5°C                  │  │
│  └──────────────────────────────────┘  │
│                                         │
│  현재 설정 저장/공유                      │
│  ┌──────────────────────────────────┐  │
│  │  [QR 코드 생성] [스크린샷 저장]   │  │
│  └──────────────────────────────────┘  │
│                                         │
└─────────────────────────────────────────┘
```

---

## 5. 우측 지표 패널 상세 설계

### 5.1 실시간 KPI 대시보드

```
┌───────────────────────────────────────┐
│  CITY SCORE                           │
│  ┌─────────────────────────────────┐  │
│  │                                  │  │
│  │   ╔══════════╗                   │  │
│  │   ║    72    ║  B 등급           │  │
│  │   ╚══════════╝  양호             │  │
│  │   ████████████████░░░░           │  │
│  │                                  │  │
│  └─────────────────────────────────┘  │
├───────────────────────────────────────┤
│  KPI 개별 지표                         │
│                                        │
│  교통효율  ████████████░░░░░  65  B    │
│  환경지수  ███████████░░░░░░  58  C    │
│  생활편의  ████████████████░  80  A    │
│  경제활력  ██████████████░░░  71  B    │
│  에너지    ███████████████░░  75  B    │
│                                        │
├───────────────────────────────────────┤
│  실시간 수치                            │
│                                        │
│  인구        245,000  명               │
│  일자리       87,000  개               │
│  탄소배출   2,800,000  tCO2/년         │
│  대중교통분담     62  %                │
│  AQI               120  나쁨          │
│  수질               3  등급            │
│  도시 열섬        3.5  °C             │
│  에너지자립도      20  %               │
│                                        │
├───────────────────────────────────────┤
│  이벤트 알림                            │
│  ┌─────────────────────────────────┐  │
│  │ [!] 대중교통 30%↑ → 교통효율 +8  │  │
│  │ [!] 석탄 10%↓ → 대기질 개선중   │  │
│  └─────────────────────────────────┘  │
└───────────────────────────────────────┘
```

### 5.2 KPI 바 컴포넌트 색상 규칙

```
점수 80~100 → grade-a (#00C851) 초록
점수 60~79  → grade-b (#4AC8E8) 하늘파랑
점수 40~59  → grade-c (#F4B942) 노랑
점수 0~39   → grade-d (#E85C3A) 빨강

KPI 바 높이: 24px
KPI 바 배경: #30363D (미충족 영역)
KPI 텍스트: 16px Bold, 오른쪽 정렬
등급 배지: 20px × 20px 원형
```

---

## 6. 인터랙션 플로우 설계

### 6.1 관람객 전체 여정 (User Journey)

```
[진입]
  │
  ▼
[어트랙트 루프]
  - 자동 실행 중인 도시 애니메이션
  - "화면을 터치하여 시작하세요"
  - 15초 후 반복
  │
  ▼  (터치)
[언어 선택 화면 - 3초]
  [한국어]  [English]
  │
  ▼
[시나리오 선택 화면 - 프리셋 4종]
  ┌──────────┐ ┌──────────┐
  │1970년대  │ │ 현재 서울 │
  │공업도시  │ │(기본값)  │
  └──────────┘ └──────────┘
  ┌──────────┐ ┌──────────┐
  │ 2050년   │ │나만의 도시│
  │탄소중립  │ │(자유설정)│
  └──────────┘ └──────────┘
  │
  ▼  (시나리오 선택)
[메인 인터랙션 화면]
  - 3D 도시 + 컨트롤 패널 + KPI 패널
  │
  ▼  (변수 조작)
[실시간 피드백 루프]
  0.5s → 건물/도로 시각 변화 시작
  1.0s → KPI 수치 업데이트
  3.0s → 연쇄 반응 완성 + 알림 팝업
  │
  ▼
[비교 모드 진입 (선택)]
  - Before/After 슬라이드 뷰
  - 현재 vs 최적 시나리오 비교
  │
  ▼
[결과 화면]
  - 도시 점수 + 5개 KPI 요약
  - QR 코드 (결과 공유)
  - "다시 하기" / "다른 시나리오"
  │
  ▼  (60초 미조작)
[어트랙트 루프로 귀환]
```

### 6.2 슬라이더 조작 피드백 시퀀스

```
[사용자 슬라이더 드래그 시작]
  │
  ▼ 즉시 (0ms)
  - 슬라이더 핸들: 크기 1.0 → 1.2 확대 (scale animation)
  - 햅틱 피드백 (터치 진동, 3ms)
  - 슬라이더 트랙 색상: 도메인 accent 색상으로 빛남 (glow)
  │
  ▼ 100ms 후
  - 슬라이더 위 팝오버: 현재 값 숫자 표시 (예: "35%")
  │
  ▼ 300ms 후 (드래그 중 실시간)
  - 3D 도시: 해당 변수 관련 요소들 하이라이트 (노란 테두리 펄스)
  │
  ▼ 500ms 후 (드래그 끝)
  - 3D 도시 시각 변화 시작 (점진적 morphing 애니메이션)
  - 예: 대중교통 슬라이더 → 버스 노선 선들이 화면에 그려짐
  │
  ▼ 1000ms 후
  - 우측 KPI 패널: 영향받는 지표의 수치 카운터 애니메이션
  - 변화량 표시: "+8" 또는 "-12" 델타 배지 (fade in)
  │
  ▼ 3000ms 후
  - 연쇄 반응 완성 (예: 전기차 증가 → 대기질 개선 → 공원에 사람 증가)
  - 알림 팝업 (우측 상단 toast): "대중교통 확대 → 교통효율 +8점!"
  - 팝업 자동 닫힘: 4초 후
  │
  ▼ 이후 지속
  - 3D 도시 새 상태로 안정화
  - KPI 새 값으로 정착 (숫자 더 이상 변하지 않음)
```

### 6.3 버튼 (세그먼트 버튼) 조작 피드백

```
[사용자 버튼 탭]
  │
  ▼ 즉시 (0ms)
  - 버튼 배경: 선택 색상으로 즉시 전환 (no delay)
  - 눌림 효과: scale(0.95) → scale(1.0) 80ms 바운스
  - 진동: 짧은 햅틱 (5ms)
  │
  ▼ 200ms 후
  - 3D 도시: 전환 애니메이션 시작
  - 예: 격자형 → 방사형 도로 전환 시 도로 선들이 재배치 morphing
  │
  ▼ 1500ms 후
  - 전환 완료
  - KPI 수치 업데이트
  - 이전 선택값 페이드 아웃
```

### 6.4 연쇄 반응 체계 (Cascade Effect)

```
전기차 전환율 +30% 조작 시:

즉시 (0~500ms):
  - 도로 위 차량 텍스처: 회색 내연기관 → 흰색/컬러 전기차로 교체
  - 연기 파티클 시스템: 서서히 소멸

1~3초 (1차 반응):
  - KPI: 교통부문 탄소 -18% 표시
  - AQI 수치: 120 → 96 (카운트다운 애니메이션)
  - 하늘 색상: 연한 갈색 → 조금 더 파랗게

3~8초 (2차 연쇄 반응):
  - 환경지수 KPI: 자동 상승 애니메이션
  - 대기질 개선 → 공원/광장에 NPC(사람들) 수 증가
  - 도시 거리 상점 문 열리는 애니메이션 (경제 활력 연계)

8~15초 (3차 파급 효과):
  - 생활편의 지수 소폭 상승
  - 종합 City Score 재계산 완료
  - 알림: "전기차 확대로 도시 환경이 개선되었습니다! +5점"
```

---

## 7. 시나리오 프리셋 버튼 설계

### 7.1 4종 프리셋 레이아웃

```
┌─────────────────────────────────────────────────────────────────────┐
│                      시나리오 선택 (하단 바)                           │
│                                                                       │
│  ┌───────────────┐ ┌───────────────┐ ┌───────────────┐ ┌──────────┐  │
│  │  1970년대     │ │   현재 서울   │ │  2050         │ │나만의    │  │
│  │  공업도시     │ │               │ │  탄소중립도시  │ │도시      │  │
│  │               │ │  ●현재 선택   │ │               │ │          │  │
│  │  City: 32/100 │ │  City: 72/100 │ │  City: 91/100 │ │          │  │
│  │  [갈색 썸네일]│ │  [현재 썸네일]│ │  [녹색 썸네일]│ │[+아이콘] │  │
│  └───────────────┘ └───────────────┘ └───────────────┘ └──────────┘  │
│                                                                       │
└─────────────────────────────────────────────────────────────────────┘

버튼 크기: 각 200px × 100px
간격: 12px
하단 바 높이: 120px
배경: 반투명 다크 (#0D1117/90%)
```

### 7.2 프리셋별 변수값 명세

#### 프리셋 1: "1970년대 공업도시"

```
테마 색상: #8B6914 (갈색 계열)
썸네일 이미지: 공장 굴뚝 + 회색 스카이라인

도시공학:
  토지이용 = 주거35/상업10/공업45/녹지10
  인구밀도 = 저밀
  도로유형 = 격자형
  대중교통 = 15%
  복합용도 = 3%
  보행구역 = 2%
  신재생에너지 = 5%
  녹색인프라 = 8%

건축공학:
  건물유형 = 저층60/중층30/고층10
  구조재 = RC 중심
  에너지등급 = 5등급
  패시브하우스 = 0%
  그린루프 = 0%
  BIPV = 0%
  BEMS = 0%
  노후화 = 60%

환경공학:
  에너지믹스 = 석탄80/LNG15/원자력5/태양광0/풍력0/수력0
  폐기물 = 매립70/소각25/재활용5/자원순환0
  하수처리 = 1차처리
  빗물재활용 = 0%
  녹지율 = 8%
  전기차 = 0%
  CCS = 미도입
  대기규제 = 저규제

예상 City Score: 28~35 / 100
대표 수치: AQI 280 (나쁨), 탄소 5,200,000 tCO2/년, 열섬 5.8°C
```

#### 프리셋 2: "현재 서울" (기본값)

```
테마 색상: #1E6BB8 (파란 계열)
썸네일 이미지: 현대 도시 + 아파트 + 부분 녹지

모든 변수 기본값 사용 (각 탭의 기본값과 동일)

예상 City Score: 68~74 / 100
대표 수치: AQI 120 (보통), 탄소 2,800,000 tCO2/년, 열섬 3.5°C
```

#### 프리셋 3: "2050 탄소중립 도시"

```
테마 색상: #2D8A4E (초록 계열)
썸네일 이미지: 녹색 옥상 + 태양광 패널 + 파란 하늘

도시공학:
  토지이용 = 주거35/상업25/공업5/녹지35
  인구밀도 = 고밀
  도로유형 = 혼합형
  대중교통 = 90%
  복합용도 = 65%
  보행구역 = 35%
  신재생에너지 = 85%
  녹색인프라 = 70%

건축공학:
  건물유형 = 저층20/중층55/고층25
  구조재 = 친환경복합재
  에너지등급 = 1등급
  패시브하우스 = 60%
  그린루프 = 75%
  BIPV = 70%
  BEMS = 90%
  노후화 = 5%

환경공학:
  에너지믹스 = 석탄0/LNG5/원자력10/태양광50/풍력25/수력10
  폐기물 = 매립0/소각5/재활용40/자원순환55
  하수처리 = 3차처리
  빗물재활용 = 50%
  녹지율 = 40%
  전기차 = 90%
  CCS = 전면도입
  대기규제 = 고규제

예상 City Score: 88~94 / 100
대표 수치: AQI 28 (좋음), 탄소 350,000 tCO2/년, 열섬 0.8°C
```

#### 프리셋 4: "나만의 도시" (자유 설정)

```
테마 색상: #6B3FA0 (보라 계열)
썸네일 이미지: + 아이콘 + "직접 설계하세요"

동작: 현재 설정값 유지, 모든 컨트롤 활성화
선택 시 모달: "현재 설정에서 자유롭게 변경해보세요!"
자동완성 힌트 해제
```

### 7.3 시나리오 전환 애니메이션

```
시나리오 A → 시나리오 B 전환 시:

0ms:     프리셋 버튼 누름 (눌림 효과)
100ms:   3D 뷰 위에 흰색 플래시 오버레이 (opacity 0→0.6, 200ms)
300ms:   새 시나리오 변수값으로 점진 모핑 시작
300~2000ms: 건물 교체 애니메이션 (높이/텍스처 변화)
300~2000ms: KPI 수치 롤링 애니메이션 (이전값→새값)
300~2000ms: 하늘 색상/안개 밀도 전환
2000ms:  흰색 오버레이 페이드아웃
2200ms:  전환 완료 사운드 효과 (짧은 차임 음)
2500ms:  새 시나리오 이름 팝업 (2초 표시 후 사라짐)
```

---

## 8. Before/After 비교 모드 설계

### 8.1 비교 모드 레이아웃

```
┌─────────────────────────────────────────────────────────────┐
│              비교 모드: Before / After                        │
├──────────────────────────┬──────────────────────────────────┤
│         BEFORE           │           AFTER                  │
│      1970년대 도시        │       2050 탄소중립              │
│                           │                                  │
│   [3D 도시 - 회색/갈색]   │   [3D 도시 - 초록/파랑]          │
│                           │                                  │
│   City Score: 32          │   City Score: 91                 │
│   탄소: 5.2M tCO2         │   탄소: 350K tCO2               │
│   AQI: 280 (나쁨)         │   AQI: 28 (좋음)                │
│                           │                                  │
├──────────────────────────┴──────────────────────────────────┤
│  [◀ 슬라이드 비교]  ─────────────────●─────  [비교 슬라이더] │
│  좌: 1970 공업도시          중앙: 동등 분할     우: 탄소중립  │
└─────────────────────────────────────────────────────────────┘

중앙 구분선: 수직 드래그 가능 (터치 핸들 40px × 80px)
```

### 8.2 비교 모드 진입 방법

```
진입 방법 1: 좌측 패널 하단 [Before/After 비교] 버튼 탭
진입 방법 2: 두 손가락으로 화면 좌우 스와이프 제스처
진입 방법 3: 종합 탭에서 [비교 보기] 버튼

나가기: [X 닫기] 버튼 또는 ESC 키
```

---

## 9. HUD 요소 상세 명세

### 9.1 상단 상태바 컴포넌트

```
┌─────────────────────────────────────────────────────────────────────┐
│ ◉ CITY SIMULATOR    시나리오: 현재 서울    [KO] [EN]   [?]  [⟳ 리셋] │
│ 로고 40px           140px 텍스트                    도움말  40px 버튼 │
└─────────────────────────────────────────────────────────────────────┘

높이: 80px
배경: #0D1117 (불투명)
좌측 로고: CITY SIMULATOR 글자 + 도시 아이콘
시나리오명: 현재 선택된 프리셋명 표시 (동적)
언어 전환: KO/EN 토글 (탭 방식, 즉시 전환)
도움말(?): 탭 시 현재 탭의 조작 가이드 모달 표시
리셋(⟳): 탭 시 확인 모달 → "모든 설정을 초기화할까요?" → [예] [아니오]
```

### 9.2 하단 네비게이션 바 컴포넌트

```
┌─────────────────────────────────────────────────────────────────────┐
│  뷰 전환: [항공뷰] [보행자뷰] [단면뷰]   속도: [1x] [5x●] [10x]  [공유]│
└─────────────────────────────────────────────────────────────────────┘

높이: 60px
배경: #0D1117/80% 반투명

뷰 전환:
  - 항공뷰: 45° 내려다보기 (기본)
  - 보행자뷰: 1인칭 시점 (도시 거리 레벨)
  - 단면뷰: 도시 횡단면 (지하~지상 구조 표시)

시뮬레이션 속도:
  - 1x: 실시간 (건물 짓는 속도 실제감)
  - 5x: 5배속
  - 10x: 10배속 (빠른 비교용)

공유 버튼: QR 코드 팝업 (결과 URL)
```

### 9.3 알림/이벤트 팝업 디자인

```
┌──────────────────────────────────────────────┐
│  [아이콘]  제목 텍스트                  [×]   │
│            부가 설명 텍스트 (선택)            │
│            수치 변화: +8점 / -15%            │
└──────────────────────────────────────────────┘

위치: 우측 상단 (right: 20px, top: 100px 기준)
크기: 320px × 80~100px
배경: 도메인 컬러 + 80% 불투명 (#0D1117)
테두리: 2px solid 도메인 accent 색상
등장: 우측에서 슬라이드인 (translateX +100% → 0, 300ms ease-out)
퇴장: 우측으로 슬라이드아웃 (4초 후 자동)
최대 동시 표시: 3개 (스택 쌓임)

아이콘 타입별:
  긍정 변화: ▲ 초록 화살표
  부정 변화: ▼ 빨간 화살표
  정보: ● 파란 원
  경고: ⚠ 노란 삼각형
  축하: ★ 금색 별 (목표 달성 시)
```

### 9.4 축하/특별 이벤트 화면 (대형 피드백)

```
탄소중립 달성 시 (탄소배출 목표값 이하):
  - 전체 화면 녹색 파티클 이펙트 (3초)
  - 중앙 팝업: "탄소중립 달성!" 대형 텍스트
  - 배경 음악: 밝은 팡파르 사운드 (2초)
  - City Score A등급 달성 배지 애니메이션

도시 위기 발생 시 (Score < 30):
  - 화면 가장자리 빨간 테두리 펄스
  - 알림: "도시가 위기입니다! 환경 지표를 확인하세요"
  - 관련 KPI 게이지 빨간색 깜박임

특정 조합 달성 시:
  - "보행자 천국!": 보행구역 30% + 복합용도 50% 이상
  - "에너지 독립!": 재생에너지 80% 이상
  - "대기질 우수!": AQI 50 이하
  각각 3초 팝업 + 소형 배지 우측 KPI 패널에 고정 표시
```

---

## 10. UI 컴포넌트 상세 명세

### 10.1 슬라이더 컴포넌트 (Slider)

```
일반 슬라이더 규격:
  트랙 높이: 8px
  트랙 배경: #30363D
  트랙 채움: 도메인 accent 색상
  핸들 크기: 32px × 32px (터치 최적화, 실제 히트 영역 48px)
  핸들 색상: 흰색 + 도메인 accent 테두리 3px
  핸들 눌림: scale(1.3) + 그림자 확장

수치 표시:
  현재값 팝오버: 핸들 위 8px, 배경 도메인 accent, 흰 텍스트 14px
  좌측 레이블: 변수명 16px, text-muted
  우측 현재값: 24px Bold, text-primary

연결된 슬라이더 (LinkedSlider):
  합계 표시기: 슬라이더 그룹 하단 "합계: XX%" 표시
  합계 100% 초과 시: 표시기 빨간색으로 변경
  다른 슬라이더 자동 조정 시: 해당 슬라이더 짧은 애니메이션
```

### 10.2 세그먼트 버튼 컴포넌트 (SegmentedButton)

```
크기: 컨테이너 너비 100%, 높이 52px
각 옵션 높이: 52px, 균등 분할 너비
폰트: 16px Medium
배경 (비선택): 도메인 light 색상
배경 (선택): 도메인 primary 색상
텍스트 (비선택): 도메인 dark 색상
텍스트 (선택): 흰색
전환 애니메이션: background-color 150ms ease

3개 옵션 예시:
[  저밀  |  중밀  |  고밀  ]
  비선택  | 선택됨 | 비선택
```

### 10.3 에너지 믹스 도넛 차트 (보조 시각화)

```
에너지 믹스 탭에 소형 도넛 차트 포함:
  위치: 에너지 믹스 슬라이더 그룹 위
  크기: 120px × 120px
  중앙 텍스트: 총 탄소강도 "XXX gCO2/kWh"
  슬라이더 변경 시 실시간 업데이트 (requestAnimationFrame)

색상: 에너지원별 지정 색상 사용
      (석탄 갈색, LNG 청회색, 원자력 보라, ...)
```

### 10.4 KPI 게이지 컴포넌트

```
형태: 가로 바 게이지 (Horizontal Progress Bar)
너비: 200px (우측 패널 내 전체 너비)
높이: 20px
배경: #30363D
채움 색상: 점수에 따라 grade-a/b/c/d 자동 적용
전환 애니메이션: width 500ms cubic-bezier(0.4, 0, 0.2, 1)
수치 변경 시: 숫자 카운트업/다운 애니메이션 (300ms)
등급 배지: 우측 20px 원형 (A/B/C/D 텍스트)
```

### 10.5 도움말 모달 컴포넌트

```
진입: 상단 [?] 버튼 탭
크기: 560px × 480px (화면 중앙)
배경: #161B22 + 반투명 어두운 오버레이 뒤
닫기: [X] 버튼 또는 모달 외부 탭

내용 탭 구조 (현재 선택된 전문가 탭에 맞춤):
  [도시공학] [건축공학] [환경공학] [전체 조작법]

각 탭 내용:
  - 해당 도메인 변수 설명 (아이콘 + 한 줄 설명)
  - "이렇게 해보세요" 추천 조작 힌트
  - 실제 도시 사례 (서울, 도쿄, 싱가포르 비교)
```

---

## 11. 접근성 설계

### 11.1 터치 인터페이스 최적화 (55인치 대형 화면)

```
최소 터치 영역:
  일반 버튼: 60px × 60px
  슬라이더 핸들: 히트 영역 56px × 56px (시각 32px)
  탭 버튼: 전체 탭 영역 180px × 60px

어린이 조작 배려:
  모든 인터랙티브 요소 손가락 두께(18~20mm) 기준 설계
  실수 방지: 두 번 확인 필요한 액션 (리셋, 시나리오 전환)
  실수해도 안전: 모든 조작 즉시 되돌리기 가능 (Undo 없이 슬라이더로 복구)

화면 높이별 조작 영역:
  어린이 도달 가능 높이: 하단 60cm ~ 120cm 높이 집중
  성인 편의 영역: 하단 80cm ~ 160cm
  주요 컨트롤 패널: 하단 70cm ~ 130cm 배치 (최우선)
```

### 11.2 색약 대응

```
색약 보조 모드 (설정에서 토글):
  - 색상 + 아이콘 + 패턴 병행 사용
  - KPI 등급: A/B/C/D 텍스트 배지 필수 표시 (색상만 의존 금지)
  - 슬라이더 트랙: 색상 외 굵기 변화로도 진행도 표시
  - 에너지 믹스: 색상 외 빗금 패턴 적용 옵션

도넛 차트 레전드: 색상 + 텍스트 레이블 동시 표기
```

### 11.3 한국어/영어 전환

```
전환 방식: 상단 [KO] [EN] 버튼 즉시 전환 (페이지 리로드 없음)
전환 범위:
  - 탭명, 변수명, 레이블 전체
  - 도움말 모달 내용
  - KPI 지표명
  - 알림 팝업 텍스트
  - 시나리오명

유지 항목 (번역 불필요):
  - 수치 (숫자)
  - 단위 (%, tCO2, °C)
  - 고유명사 (AQI, BIPV, BEMS, CCS)

폰트:
  한국어: Noto Sans KR (400/700 weight)
  영어: Inter (400/600/700 weight)
  숫자: JetBrains Mono (고정폭, 수치 가독성)
```

---

## 12. HTML 와이어프레임 (핵심 화면)

### 12.1 메인 화면 와이어프레임

```html
<!-- 전체 화면 구조 -->
<div id="city-simulator-root" class="simulator-root dark-theme">

  <!-- 상단 상태바 -->
  <header class="top-bar">
    <div class="logo">
      <span class="logo-icon">◉</span>
      <span class="logo-text">CITY SIMULATOR</span>
    </div>
    <div class="scenario-label" id="current-scenario-name">
      시나리오: 현재 서울
    </div>
    <div class="top-actions">
      <button class="lang-btn active" data-lang="ko">KO</button>
      <button class="lang-btn" data-lang="en">EN</button>
      <button class="help-btn" id="help-toggle">?</button>
      <button class="reset-btn" id="reset-all">⟳ 리셋</button>
    </div>
  </header>

  <!-- 메인 콘텐츠 영역 -->
  <main class="main-content">

    <!-- 좌측 컨트롤 패널 -->
    <aside class="control-panel" id="left-panel">

      <!-- 전문가 탭 -->
      <nav class="expert-tabs">
        <button class="tab-btn urban active" data-tab="urban">도시공학</button>
        <button class="tab-btn arch" data-tab="arch">건축공학</button>
        <button class="tab-btn env" data-tab="env">환경공학</button>
        <button class="tab-btn overview" data-tab="overview">종합</button>
      </nav>

      <!-- 탭 콘텐츠 -->
      <div class="tab-content" id="tab-urban">
        <!-- 도시공학 컨트롤 -->
        <section class="control-section">
          <h3 class="section-label">토지이용 비율</h3>
          <div class="linked-sliders" data-group="land-use">
            <div class="slider-row">
              <label>주거</label>
              <input type="range" id="v-residential" min="0" max="100"
                     value="40" step="5" class="slider urban">
              <span class="slider-value">40%</span>
            </div>
            <div class="slider-row">
              <label>상업</label>
              <input type="range" id="v-commercial" min="0" max="100"
                     value="20" step="5" class="slider urban">
              <span class="slider-value">20%</span>
            </div>
            <div class="slider-row">
              <label>공업</label>
              <input type="range" id="v-industrial" min="0" max="100"
                     value="20" step="5" class="slider urban">
              <span class="slider-value">20%</span>
            </div>
            <div class="slider-row">
              <label>녹지</label>
              <input type="range" id="v-green" min="0" max="100"
                     value="20" step="5" class="slider urban">
              <span class="slider-value">20%</span>
            </div>
            <div class="linked-sum">합계: <span id="land-use-sum">100</span>%</div>
          </div>
        </section>

        <section class="control-section">
          <h3 class="section-label">인구밀도 등급</h3>
          <div class="segmented-btn" data-var="density">
            <button class="seg-opt" value="low">저밀</button>
            <button class="seg-opt active" value="medium">중밀</button>
            <button class="seg-opt" value="high">고밀</button>
          </div>
        </section>

        <section class="control-section">
          <h3 class="section-label">도로 네트워크</h3>
          <div class="segmented-btn" data-var="road-type">
            <button class="seg-opt active" value="grid">격자형</button>
            <button class="seg-opt" value="radial">방사형</button>
            <button class="seg-opt" value="hybrid">혼합형</button>
          </div>
        </section>

        <section class="control-section">
          <h3 class="section-label">대중교통 커버리지</h3>
          <div class="slider-row">
            <span class="hint-left">버스</span>
            <input type="range" id="v-transit" min="0" max="100"
                   value="30" step="5" class="slider urban">
            <span class="hint-right">완전통합</span>
          </div>
          <div class="slider-current-val">30%</div>
        </section>

        <!-- 이하 V-05 ~ V-08 동일 패턴 반복 -->
      </div>

      <!-- 건축공학 탭 콘텐츠 (hidden) -->
      <div class="tab-content hidden" id="tab-arch">
        <!-- AV-01 ~ AV-08 컨트롤 -->
      </div>

      <!-- 환경공학 탭 콘텐츠 (hidden) -->
      <div class="tab-content hidden" id="tab-env">
        <!-- EV-01 ~ EV-08 컨트롤 -->
        <!-- 에너지 믹스 도넛 차트 포함 -->
        <div class="donut-chart-mini" id="energy-mix-chart">
          <canvas id="energy-donut" width="120" height="120"></canvas>
          <div class="donut-center-text">
            <span id="carbon-intensity">482</span>
            <small>gCO2/kWh</small>
          </div>
        </div>
      </div>

      <!-- 종합 탭 콘텐츠 (hidden) -->
      <div class="tab-content hidden" id="tab-overview">
        <!-- 레이더 차트 + 핵심 수치 -->
        <canvas id="kpi-radar" width="320" height="280"></canvas>
        <div class="summary-stats">
          <!-- 핵심 수치 목록 -->
        </div>
      </div>

      <!-- 비교 모드 버튼 -->
      <div class="compare-mode-btn-wrap">
        <button class="compare-btn" id="toggle-compare">
          ⧎ Before / After 비교
        </button>
      </div>

    </aside>

    <!-- 중앙 3D 뷰 -->
    <section class="city-view" id="center-view">
      <canvas id="three-canvas"></canvas>

      <!-- 하단 시나리오 바 (3D 뷰 내 오버레이) -->
      <div class="scenario-bar">
        <button class="preset-btn" data-preset="1970s">
          <span class="preset-thumb preset-1970s"></span>
          <span class="preset-title">1970년대<br>공업도시</span>
          <span class="preset-score">32/100</span>
        </button>
        <button class="preset-btn active" data-preset="current">
          <span class="preset-thumb preset-current"></span>
          <span class="preset-title">현재 서울</span>
          <span class="preset-score">72/100</span>
        </button>
        <button class="preset-btn" data-preset="2050">
          <span class="preset-thumb preset-2050"></span>
          <span class="preset-title">2050<br>탄소중립도시</span>
          <span class="preset-score">91/100</span>
        </button>
        <button class="preset-btn" data-preset="custom">
          <span class="preset-thumb preset-custom">+</span>
          <span class="preset-title">나만의<br>도시</span>
        </button>
      </div>
    </section>

    <!-- 우측 KPI 패널 -->
    <aside class="kpi-panel" id="right-panel">

      <!-- 종합 점수 -->
      <div class="city-score-card">
        <div class="score-label">CITY SCORE</div>
        <div class="score-value" id="city-score">72</div>
        <div class="score-max">/ 100</div>
        <div class="score-bar">
          <div class="score-fill" id="score-bar-fill" style="width: 72%"></div>
        </div>
        <div class="score-grade" id="score-grade">B 등급 - 양호</div>
      </div>

      <!-- 개별 KPI -->
      <div class="kpi-list">
        <div class="kpi-row" id="kpi-traffic">
          <span class="kpi-name">교통효율</span>
          <div class="kpi-bar-wrap">
            <div class="kpi-bar-fill" style="width: 65%"></div>
          </div>
          <span class="kpi-num">65</span>
          <span class="kpi-grade grade-b">B</span>
        </div>
        <!-- 환경지수, 생활편의, 경제활력, 에너지 동일 패턴 -->
      </div>

      <!-- 실시간 수치 -->
      <div class="realtime-stats">
        <div class="stat-row">
          <span class="stat-label">인구</span>
          <span class="stat-value" id="stat-population">245,000</span>
          <span class="stat-unit">명</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">탄소배출</span>
          <span class="stat-value" id="stat-carbon">2,800,000</span>
          <span class="stat-unit">tCO2/년</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">AQI</span>
          <span class="stat-value aqi-bad" id="stat-aqi">120</span>
          <span class="stat-unit">나쁨</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">열섬</span>
          <span class="stat-value" id="stat-heat">3.5</span>
          <span class="stat-unit">°C</span>
        </div>
      </div>

      <!-- 이벤트 알림 스택 -->
      <div class="notification-stack" id="notification-area">
        <!-- JS로 동적 추가 -->
      </div>

    </aside>

  </main>

  <!-- 하단 네비게이션 바 -->
  <footer class="bottom-nav">
    <div class="view-switch">
      <button class="view-btn active" data-view="aerial">항공뷰</button>
      <button class="view-btn" data-view="street">보행자뷰</button>
      <button class="view-btn" data-view="section">단면뷰</button>
    </div>
    <div class="sim-speed">
      <button class="speed-btn" data-speed="1">1x</button>
      <button class="speed-btn active" data-speed="5">5x</button>
      <button class="speed-btn" data-speed="10">10x</button>
    </div>
    <button class="share-btn" id="share-result">공유</button>
  </footer>

  <!-- 알림 팝업 (오버레이) -->
  <div class="toast-container" id="toast-area" aria-live="polite"></div>

  <!-- 도움말 모달 -->
  <div class="modal-overlay hidden" id="help-modal">
    <div class="modal-content help-modal">
      <button class="modal-close" id="help-close">×</button>
      <h2>조작 가이드</h2>
      <!-- 탭별 도움말 내용 -->
    </div>
  </div>

</div>
```

### 12.2 CSS 변수 및 핵심 스타일

```css
/* ===== Design Tokens ===== */
:root {
  /* 레이아웃 */
  --top-bar-height: 80px;
  --bottom-nav-height: 60px;
  --left-panel-width: 380px;
  --right-panel-width: 340px;

  /* 도메인 색상 */
  --urban-primary:    #1E6BB8;
  --urban-light:      #D6E8F7;
  --urban-accent:     #4A9FE0;
  --urban-dark:       #0D4A85;

  --arch-primary:     #D4681A;
  --arch-light:       #FAE5D3;
  --arch-accent:      #F0883E;
  --arch-dark:        #9E4A0D;

  --env-primary:      #2D8A4E;
  --env-light:        #D4EDDB;
  --env-accent:       #52C274;
  --env-dark:         #1A5C33;

  --overview-primary: #6B3FA0;
  --overview-light:   #E8DAFA;
  --overview-accent:  #9B6FD0;
  --overview-dark:    #472880;

  /* KPI 등급 색상 */
  --grade-a: #00C851;
  --grade-b: #4AC8E8;
  --grade-c: #F4B942;
  --grade-d: #E85C3A;

  /* 다크 테마 기본값 */
  --bg-panel:      #0D1117;
  --bg-card:       #161B22;
  --text-primary:  #E6EDF3;
  --text-muted:    #8B949E;
  --border:        #30363D;

  /* 슬라이더 */
  --slider-track-height: 8px;
  --slider-handle-size: 32px;
  --slider-hit-area: 56px;

  /* 타이포그래피 */
  --font-ui: 'Noto Sans KR', 'Inter', sans-serif;
  --font-num: 'JetBrains Mono', monospace;

  /* 애니메이션 */
  --transition-fast: 150ms ease;
  --transition-normal: 300ms ease;
  --transition-slow: 500ms cubic-bezier(0.4, 0, 0.2, 1);
}

/* ===== 레이아웃 ===== */
.simulator-root {
  display: grid;
  grid-template-rows: var(--top-bar-height) 1fr var(--bottom-nav-height);
  height: 100vh;
  width: 100vw;
  overflow: hidden;
  background: var(--bg-panel);
  color: var(--text-primary);
  font-family: var(--font-ui);
}

.main-content {
  display: grid;
  grid-template-columns: var(--left-panel-width) 1fr var(--right-panel-width);
  overflow: hidden;
}

/* ===== 탭 시스템 ===== */
.expert-tabs {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  padding: 8px;
  background: var(--bg-card);
}

.tab-btn {
  height: 60px;
  border-radius: 8px;
  font-size: 18px;
  font-weight: 700;
  border: none;
  cursor: pointer;
  transition: var(--transition-fast);
}

.tab-btn.urban { background: var(--urban-light); color: var(--urban-dark); }
.tab-btn.urban.active { background: var(--urban-primary); color: white; }

.tab-btn.arch { background: var(--arch-light); color: var(--arch-dark); }
.tab-btn.arch.active { background: var(--arch-primary); color: white; }

.tab-btn.env { background: var(--env-light); color: var(--env-dark); }
.tab-btn.env.active { background: var(--env-primary); color: white; }

.tab-btn.overview { background: var(--overview-light); color: var(--overview-dark); }
.tab-btn.overview.active { background: var(--overview-primary); color: white; }

/* ===== 슬라이더 ===== */
.slider {
  -webkit-appearance: none;
  width: 100%;
  height: var(--slider-track-height);
  border-radius: 4px;
  background: var(--border);
  outline: none;
}

.slider.urban::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: var(--slider-handle-size);
  height: var(--slider-handle-size);
  border-radius: 50%;
  background: white;
  border: 3px solid var(--urban-accent);
  cursor: pointer;
  transition: transform var(--transition-fast);
}

.slider.urban::-webkit-slider-thumb:active {
  transform: scale(1.3);
  box-shadow: 0 0 0 8px rgba(74, 159, 224, 0.2);
}

/* ===== KPI 바 ===== */
.kpi-bar-wrap {
  flex: 1;
  height: 20px;
  background: var(--border);
  border-radius: 10px;
  overflow: hidden;
}

.kpi-bar-fill {
  height: 100%;
  border-radius: 10px;
  transition: width var(--transition-slow);
}

/* ===== 알림 토스트 ===== */
.toast-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  border-radius: 8px;
  border: 2px solid;
  background: var(--bg-card);
  min-width: 300px;
  max-width: 380px;
  animation: slideInRight 300ms ease-out;
}

@keyframes slideInRight {
  from { transform: translateX(120%); opacity: 0; }
  to   { transform: translateX(0);    opacity: 1; }
}

/* ===== 시나리오 바 ===== */
.scenario-bar {
  display: flex;
  gap: 12px;
  padding: 12px 20px;
  background: rgba(13, 17, 23, 0.85);
  backdrop-filter: blur(12px);
}

.preset-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px 16px;
  border-radius: 12px;
  border: 2px solid var(--border);
  background: var(--bg-card);
  cursor: pointer;
  transition: var(--transition-normal);
  min-width: 160px;
}

.preset-btn.active {
  border-color: var(--urban-accent);
  background: rgba(74, 159, 224, 0.15);
}

.preset-btn:hover {
  border-color: var(--text-muted);
  transform: translateY(-2px);
}
```

---

## 13. 반응형 / 전시 환경 고려사항

### 13.1 화면 크기별 레이아웃 조정

| 화면 크기 | 레이아웃 전략 |
|----------|-------------|
| 55인치 (메인) | 3열 고정 레이아웃 |
| 43인치 | 좌측 패널 300px, 우측 280px로 축소 |
| 32인치 | 하단 시나리오 바 숨김, 탭 내 선택 |
| 터치 테이블 | 회전형 레이아웃 (상단=컨트롤, 하단=뷰) |

### 13.2 전시관 특수 환경 대응

```
밝은 조명 대응:
  - 고대비 다크 테마 기본
  - 모든 텍스트 최소 4.5:1 대비율 (WCAG AA)
  - 중요 수치: 7:1 이상 (WCAG AAA)

장갑/손 인식:
  - 최소 터치 히트 영역 60px 이상
  - 손가락 두께 20mm 기준 간격 확보

연속 사용 (피로도):
  - 자동 리셋 타이머 (60초 미조작 시)
  - 부드러운 애니메이션 (가속도 있는 이징)

다국어 가변 길이 대응:
  - 레이블 컨테이너: min-width 설정 + overflow hidden
  - 영어 레이블이 한국어보다 긴 경우 폰트 사이즈 자동 축소 (clamp)
```

### 13.3 성능 최적화 (55인치 터치스크린 렌더링)

```
60fps 목표:
  - 슬라이더 이벤트: requestAnimationFrame 사용
  - KPI 수치 업데이트: 16ms 이하 목표
  - 3D 뷰 업데이트: debounce 100ms (슬라이더 릴리즈 후 실행)

CSS 애니메이션 최적화:
  - transform/opacity만 사용 (layout reflow 방지)
  - will-change: transform 사전 레이어 분리

메모리:
  - 알림 토스트: DOM 최대 5개 유지 (초과 시 오래된 것 제거)
  - 히스토리: 마지막 10개 상태만 보관 (비교 모드용)
```

---

## 14. Next.js 컴포넌트 매핑

### 14.1 컴포넌트 구조 계획

```
components/
├── layout/
│   ├── TopBar.tsx             # 상단 상태바
│   ├── BottomNav.tsx          # 하단 네비게이션
│   └── SimulatorLayout.tsx   # 3열 그리드 레이아웃
│
├── control-panel/
│   ├── ExpertTabs.tsx         # 도시/건축/환경/종합 탭
│   ├── UrbanControls.tsx      # 도시공학 변수 컨트롤
│   ├── ArchControls.tsx       # 건축공학 변수 컨트롤
│   ├── EnvControls.tsx        # 환경공학 변수 컨트롤
│   ├── OverviewTab.tsx        # 종합 탭 (레이더 차트)
│   └── CompareButton.tsx      # Before/After 버튼
│
├── ui/
│   ├── DomainSlider.tsx       # 도메인 색상 슬라이더
│   ├── LinkedSliders.tsx      # 합계 100% 연동 슬라이더 그룹
│   ├── SegmentedButton.tsx    # 3개 옵션 세그먼트 버튼
│   ├── KpiBar.tsx             # KPI 점수 게이지 바
│   ├── ToastNotification.tsx  # 이벤트 알림 팝업
│   └── DonutChart.tsx         # 에너지 믹스 미니 차트
│
├── kpi-panel/
│   ├── CityScoreCard.tsx      # 종합 점수 카드
│   ├── KpiList.tsx            # 5개 KPI 목록
│   ├── RealtimeStats.tsx      # 실시간 수치 패널
│   └── NotificationStack.tsx  # 알림 스택
│
├── city-view/
│   ├── ThreeCanvas.tsx        # Three.js 3D 뷰
│   └── ScenarioBar.tsx        # 하단 시나리오 프리셋 바
│
└── modals/
    ├── HelpModal.tsx           # 조작 가이드 모달
    └── ResetConfirmModal.tsx   # 리셋 확인 모달
```

### 14.2 핵심 Props 인터페이스

```typescript
// 전체 시뮬레이터 상태
interface SimulatorState {
  urban: UrbanParams;
  arch: ArchParams;
  env: EnvParams;
  kpi: KpiScores;
  activeTab: 'urban' | 'arch' | 'env' | 'overview';
  activePreset: 'current' | '1970s' | '2050' | 'custom';
  compareMode: boolean;
  language: 'ko' | 'en';
}

// 도시공학 파라미터
interface UrbanParams {
  landUse: { residential: number; commercial: number; industrial: number; green: number; };
  density: 'low' | 'medium' | 'high';
  roadType: 'grid' | 'radial' | 'hybrid';
  transitCoverage: number;      // 0~100
  mixedUseDev: number;          // 0~100
  pedestrianZone: number;       // 0~50
  renewableEnergy: number;      // 0~100
  greenInfra: number;           // 0~100
}

// 건축공학 파라미터
interface ArchParams {
  buildingType: { low: number; mid: number; high: number; };
  structure: 'wood' | 'rc' | 'steel' | 'eco';
  energyGrade: 1 | 2 | 3 | 4 | 5;
  passiveHouseRatio: number;    // 0~100
  greenRoofRatio: number;       // 0~100
  bipvRatio: number;            // 0~100
  bemsRatio: number;            // 0~100
  agingRatio: number;           // 0~80
}

// 환경공학 파라미터
interface EnvParams {
  energyMix: { coal: number; lng: number; nuclear: number; solar: number; wind: number; hydro: number; };
  wasteManagement: { landfill: number; incineration: number; recycling: number; circular: number; };
  wastewaterLevel: '1st' | '2nd' | '3rd';
  rainwaterRecycling: number;   // 0~80
  greenCoverage: number;        // 5~60
  evAdoption: number;           // 0~100
  ccsLevel: 'none' | 'partial' | 'full';
  airRegulation: 'low' | 'medium' | 'high';
}

// KPI 점수
interface KpiScores {
  cityScore: number;            // 0~100
  trafficEfficiency: number;    // 0~100
  environmentIndex: number;     // 0~100
  livabilityIndex: number;      // 0~100
  economicVitality: number;     // 0~100
  energyEfficiency: number;     // 0~100
  carbon: number;               // tCO2/년
  aqi: number;                  // 0~500
  waterQuality: 1 | 2 | 3 | 4 | 5;
  heatIsland: number;           // °C
  population: number;
  jobs: number;
}

// DomainSlider 컴포넌트
interface DomainSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  domain: 'urban' | 'arch' | 'env';
  unit?: string;
  hintLeft?: string;
  hintRight?: string;
  onChange: (value: number) => void;
}

// KpiBar 컴포넌트
interface KpiBarProps {
  name: string;
  score: number;       // 0~100
  previousScore?: number;
}

// ToastNotification 컴포넌트
interface ToastProps {
  id: string;
  type: 'positive' | 'negative' | 'info' | 'warning' | 'celebrate';
  message: string;
  detail?: string;
  delta?: number;
  domain?: 'urban' | 'arch' | 'env';
  duration?: number;  // ms, 기본 4000
}
```

---

## 15. 구현 우선순위 로드맵

### Phase 1 (핵심 MVP)
- [ ] 기본 3열 레이아웃 구현
- [ ] 4개 탭 전환 기능
- [ ] 슬라이더 + 세그먼트 버튼 컴포넌트
- [ ] KPI 수치 계산 엔진 (기획서 공식 구현)
- [ ] 우측 KPI 바 실시간 업데이트

### Phase 2 (시각적 피드백)
- [ ] 알림 토스트 시스템
- [ ] 슬라이더 조작 애니메이션 (핸들 확대, 팝오버)
- [ ] KPI 수치 카운터 애니메이션
- [ ] 4종 시나리오 프리셋 (변수값 세트)
- [ ] 시나리오 전환 페이드 이펙트

### Phase 3 (고급 인터랙션)
- [ ] Three.js 3D 도시 뷰 연동
- [ ] Before/After 비교 모드
- [ ] 연쇄 반응 딜레이 시스템
- [ ] 도움말 모달 (탭별 가이드)
- [ ] 한국어/영어 i18n 전환

### Phase 4 (완성도)
- [ ] 어트랙트 루프 (자동 재생)
- [ ] QR 코드 결과 공유
- [ ] 축하/경고 특별 이벤트
- [ ] 색약 접근성 모드
- [ ] 60초 자동 리셋 타이머
