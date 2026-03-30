---
name: City Simulator UX Interaction Design
description: UX/인터랙션 디자인 설계 완료 - 컨트롤 패널, HUD, 인터랙션 플로우, 시나리오 프리셋, 접근성, Next.js 컴포넌트 매핑
type: project
---

UX 인터랙션 디자인 문서가 `docs/02-design/ux-interaction-design.md`에 완성되었다.

**Why:** 과학관 전시용 55인치 터치스크린에서 어린이~성인 모두가 직관적으로 조작할 수 있는 UI 설계가 필요했음. 기획서의 24개 변수(도시 8개 V-01~08, 건축 8개 AV-01~08, 환경 8개 EV-01~08)를 4개 탭으로 구조화.

**How to apply:** 향후 컴포넌트 구현 시 이 문서의 명세를 기준으로 삼을 것. 특히 컴포넌트 ID(UC-01~UC-08, AC-01~AC-08, EC-01~EC-16), Props 인터페이스, 색상 토큰, 피드백 타이밍(0.5s/1s/3s)은 이 문서를 참고.

## 주요 설계 결정사항

- 3열 레이아웃: 좌측 컨트롤(380px) | 중앙 3D(나머지) | 우측 KPI(340px)
- 4개 전문가 탭: 도시공학(파랑) / 건축공학(오렌지) / 환경공학(초록) / 종합(보라)
- 4종 시나리오 프리셋: 1970년대 공업도시(Score 32) / 현재 서울(Score 72) / 2050 탄소중립(Score 91) / 나만의 도시
- LinkedSlider: 토지이용 4개, 에너지믹스 6개, 폐기물처리 4개 — 합계 100% 연동
- 인터랙션 피드백: 0ms 햅틱 → 100ms 팝오버 → 500ms 3D 변화 → 1000ms KPI 업데이트 → 3000ms 연쇄 반응
- 연쇄 반응 체계: 전기차 증가 → 대기질 개선 → NPC 증가 → 경제지수 상승 (15초 시퀀스)
- 색약 접근성: 색상+아이콘+패턴 병행, KPI 등급 텍스트 배지 필수

## 컴포넌트 파일 구조

```
components/
  layout/         (TopBar, BottomNav, SimulatorLayout)
  control-panel/  (ExpertTabs, UrbanControls, ArchControls, EnvControls, OverviewTab)
  ui/             (DomainSlider, LinkedSliders, SegmentedButton, KpiBar, ToastNotification, DonutChart)
  kpi-panel/      (CityScoreCard, KpiList, RealtimeStats, NotificationStack)
  city-view/      (ThreeCanvas, ScenarioBar)
  modals/         (HelpModal, ResetConfirmModal)
```

## 핵심 TypeScript 인터페이스

- SimulatorState, UrbanParams, ArchParams, EnvParams, KpiScores
- DomainSliderProps, KpiBarProps, ToastProps
