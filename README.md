# 🏫 영고학원 3D 영어 방탈출 — 원장님 영업용 데모

영어학원 원장님들께 링크 하나만 보내면 **"우리 학원도 이렇게 3D로 말하고 탈출하면서 공부하면 원생·학부모 반응 터지겠다!"** 소리가 바로 나오는 **프리미엄 실사 분위기 영어학원 3D 방탈출 데모**입니다.

- 라이브: https://henry88587113-tech.github.io/younggo-3d-escape/
- 엔진: Three.js r160 (로컬 번들) · SheetJS (엑셀) · 외부 CDN 없음 · 100% 정적

## ✨ 핵심 기능

1. **세련된 실사 분위기 영어학원 3D**
   - 프리미엄 리셉션 로비(`YOUNGGO ACADEMY` 간판 · 네온 `SPEAK UP!`) · 우드/유리 파티션 교실(화이트보드) · ☕ Café Zone · ✈️ Airport Zone(출발 안내판·체크인 카운터) · 🎤 Speaking Booth(`ON AIR`) · `EXIT` 출구 문
   - 유리창 햇살/빛줄기 · 먼지 입자 · 커피 김 · 움직이는 아바타 · 네온/조명 사인 · 효과음/팡파레
   - 로비 카드: `🏫 영고학원 3D (LIVE)` + `☕ Café Zone · ✈️ Airport Zone · 🎤 Speaking Booth` 미리보기 카드
2. **영어 10개 음성 행동 아바타 (TPR) + 스탬프 탈출**
   - `🟢 Beginner (초등/기초)` / `🔵 Intermediate (중등/실전)` 2단계
   - 브라우저 음성인식(`en-US`) + 마이크 없는 환경 클릭 폴백 → 3D 아바타가 실제 동작을 따라 하고 스탬프 +1 + 영어 확인 퀴즈
   - **🎙️ 말로 이동·행동 명령 (en-US + 원클릭 칩 폴백)**: `Go to Café Zone` · `Go to Airport Zone` · `Go to Speaking Booth` · `Go to Reception` · `Open the door` · `Check the exit` · `Start quiz` · `Sit down` · `Stand up` → 말하거나 칩을 누르면 3D 아바타가 실제로 그 구역까지 걸어가고, 문을 열고, 즉석 영어 퀴즈를 시작합니다.
   - **📝 문제 풀이만 모드**: 홈 또는 방 설정에서 선택 → 음성·미니게임 없이 스마트 출제 영어 문제만 집중 풀이(한 판 중복 0건 · Beginner 필수 4영역 포함)
   - 스마트 출제: 한 판 중복 0건 · 보기 순서 랜덤 · Beginner 필수 Numbers · Days · Colors · Core Words 100% 포함
3. **원장님 전용 학습 분석 관리자 (`#/admin`)**
   - 불빛 순서 가이드 상단 바 · 학생별 학습 시간/전체 이력/점수/스탬프 달성률/영역별 취약점 분석 · 엑셀(`.xlsx`) 원클릭 다운로드 (5시트: 요약·학생별·전체이력·문제별상세·방목록)
   - **🧪 샘플 데모 데이터 기본 탑재**: 시연용 학생 20명 · 88판의 학습 시간·점수·스탬프 달성률·취약 영역이 실제처럼 채워져 있고, `샘플 데이터 초기화 / 다시 채우기` 버튼으로 토글
   - **📈 최근 7일 학습량 막대 그래프** + 영역별 정답률 바 + 취약/강한 영역 칩
   - 학원 브랜딩 데모: "월 구독 도입 시 학원 이름·로고로 즉시 맞춤 변경!"
   - Wang & Tahir (2020) 게임 기반 학습 국제 연구 미니 그래프 (DOI 링크 + 법적 안전 고지)
4. **기본기 · PLAY ON 3D 통합**
   - 상단 헤더 `🏠 홈` → PLAY ON 3D 통합 허브(`https://henry88587113-tech.github.io/playon-3d/#/`), `← PLAY ON 3D` → 대여소(`#/rentals`), 내부 로비는 `🏫 학원 로비`로 구분
   - 7개국어 (`KO · EN · JA · ZH · VI · ID · ES`) + `notranslate` 자동번역 봉인
   - 히어로 `🎮 다른 영어 3D 게임하러 가기 →` 버튼 → `#/more` 모음 화면 (`🏙️ 리얼 라이프 3D 마을` · `🐾 AI 동물 헌터 3D` · `🏠 우리 집 · 일상 3D` · `🚗 AI 드라이브 · 내비게이션 3D`, 새 게임은 `js/screens/more.js`의 `MORE_GAMES` 배열에 1줄 추가)
   - PWA `📲 앱 설치` (`manifest.webmanifest` + `sw.js` + 192/512 아이콘 + iOS/Android/PC 안내 모달)

## 📸 사진 · 라이선스

모든 사진·텍스처는 상업적 이용이 가능한 **CC0 / CC BY / Public Domain** 자료만 사용했습니다. 화면 오른쪽 아래 **`ⓘ 출처`** 버튼을 누르면 전체 목록(Wikimedia 링크·저자·라이선스)을 확인할 수 있습니다.

- 코드: Three.js r160 (MIT) · SheetJS Community Edition (Apache-2.0)
- 3D 공간·아바타·애니메이션·간판·메뉴판·포스터는 자체 제작
- 연구 인용: Wang, A. I., & Tahir, R. (2020). *The effect of using Kahoot! for learning – A literature review.* Computers & Education, 149, 103818. https://doi.org/10.1016/j.compedu.2020.103818 (자체 측정 결과 아님)

## 2026-12-20 🎙️ 성우 음성(neural TTS) 업그레이드 (v=20261220-tts1)
- `js/core/tts.js` — 브라우저 내장 기계음(`speechSynthesis`) 대신 무료 성우 서버(`https://younggo-voice-api.vercel.app/api/tts`) **영어 `en-US-JennyNeural`** 로 부드러운 발음 재생(0원)
- 공용 `js/core/neural-tts.js` 모듈: 메모리 캐시(같은 문장 재요청 0회) · 3초 타임아웃 · 오프라인/오류 시 `window.speechSynthesis` 자동 폴백 · 재생 중 새 호출/중단 시 겹침 0 · 0.75배속은 `rate=-25%` 로 지원
- 캐시 버스팅 `?v=20261220-tts1`, 서비스워커 `younggo3d-v9-2026-12-20-tts1` (network-first)
- 이후 `20261220-more4`(SW `younggo3d-v10`): `#/more` 4번째 카드 `🚗 AI 드라이브 · 내비게이션 3D` 추가 + 카운트 배지 `4개`

## 2026-12-22 🎯 미션 ↔ 확인 문제 1:1 맥락 일치 (v=20261222-quizctx · SW `younggo3d-v18`)
- `js/data/mission-quiz.js` 신설: 미션을 마친 직후 나오는 **확인 문제**가 그 미션과 같은 동작·상황 주제로만 출제됩니다. (기존에는 독립 랜덤 출제라 `1/5 일어서기` 뒤에 `요일: 토요일` 같은 딴 주제 문제가 나오던 문제 수정)
  - 예: `Stand up` 미션 → `🧍 일어서세요` → 보기 `Stand up / Sit down / Run` · English UI 는 상황 힌트(`You are sitting. Now get on your feet.`)
  - Beginner 10개 동작 미션 + Intermediate 10개 상황 미션 = 20개 미션 1:1 매핑 · 7개국어(EN 누출 0) · 정답 1개 · 보기 3개 랜덤 셔플
  - 완료 화면·오답 복습 링크도 `행동 미션 (Action)` 영역으로 집계 (`cat:'action'`)
- `renderQuiz()` 는 미션 순서와 1:1 로 만든 `round[state.idx]` 만 사용, `nextMission()` 미션 연장 시 확인 문제도 함께 연장
- 좁은 폰 세로(≤480px) 자판 모드에서 이동 패드·빠른 이동 칩과 바짝 붙거나(긴 언어 라벨) 겹치던 회전 필(◀ 🔄 ▶)을 그 위 줄로 올림 (`bottom: 214px`)
- i18n 키 `play.quizMissionPrompt` 추가 (7개국어)
