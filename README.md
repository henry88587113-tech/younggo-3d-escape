# 🏫 영고학원 3D 영어 방탈출 — 원장님 영업용 데모

영어학원 원장님들께 링크 하나만 보내면 **"우리 학원도 이렇게 3D로 말하고 탈출하면서 공부하면 원생·학부모 반응 터지겠다!"** 소리가 바로 나오는 **프리미엄 실사 분위기 영어학원 3D 방탈출 데모**입니다.

- 라이브: https://henry88587113-tech.github.io/younggo-3d-escape/
- 엔진: Three.js r160 (로컬 번들) · SheetJS (엑셀) · 외부 CDN 없음 · 100% 정적

---

## 🎵 배경음악(BGM)·덕킹 + 👆 클릭하세요 가림 제거 + 💬 동적 보기 (2026-12-28 bgm1 · SW `younggo3d-v41-2026-12-28-bgm1`)

- **₩0 Web Audio 절차적 BGM** `js/core/bgm.js` — 외부 음원 파일 0KB · 마림바/칼림바 + 패드 루프 두 가지 분위기(`bright` / `mystery` 영어 방탈출 3D)
- **자동 오디오 덕킹**: 평소 14% → 성우 TTS·듣기 재생 중 3.5% → 마이크 음성 인식 중 0% → 끝나면 부드럽게 복귀 (`setTargetAtTime`)
- **상단 바 🎵 / 🔇 토글**(`localStorage yg3d_bgm_v1`) · 첫 터치/클릭/키 입력 때 페이드인 · 효과음(정답·문 열림·팡파레, 오답은 부드러운 ‘톡’)
- **`클릭하세요` 가림 제거**: 새 공간·방탈출의 `클릭하세요` 를 작은 칩으로 축소 + 3초 뒤 자동 페이드아웃
- **`#/speak` ‘이렇게 말해 봐요’ 보기 3개가 매 턴 바뀐다**: `/api/tutor` `chips` 우선 → AI 직전 문장 주제 키워드(15개 주제) 스마트 폴백 · 방금 내가 한 말·직전 3개 반복 0 (`js/core/speak-suggest.js`)
- 감사 `tests/bgm-suggest-audit.mjs`

---

## 🧹 싹 정리 단어 퍼즐 (`#/tidy`) — 2026-12-28 3rd Expansion (tidy3)

- **11방 × 30세트 = 카드 360장** · 🍳 부엌 정리(2세트) · 🏪 편의점 진열(2세트) · 🧳 여행 가방(2세트) · 🏫 학교·교실(2세트) · 🛒 마트 장보기(2세트) · 🏥 병원·약국(2세트) · 🏠 집·생활(2세트) · ☕ 카페·식당(2세트) · 🚌 교통·길찾기(2세트) · 🌈 감정·날씨(2세트) · ⏰ 동사 시제 정리(10세트 · 40동사 × 과거·현재·미래)
- 카드마다 **정답 상자 1개** · 틀리면 7칸 임시 트레이 → 다시 넣으면 구출(+5 XP)
- 카드를 누르면 **성우 음성 MP3** `audio/tidy/{id}.mp3` 360개(edge-tts `en-US-JennyNeural` · ₩0 · 24kbps mono · 약 4.9MB)가 바로 재생 — 실패할 때만 speechSynthesis 대체
- **쉬움 = 카운트업 시계**(⏱ 0:00 · 시간 제한 없음) / **도전 = 60초 카운트다운** + 상단 큰 타이머·진행 바(초록→주황→빨강) + 남은 시간 보너스 XP(1초=1XP) + 0초 `시간 종료!` 카드(도전 다시 하기 / 쉬움으로 연습)
- 상자 4/4 → **짝꿍 문장 보너스**(30초 · 정답 1개) · 12/12 → 반짝 청소 → **복습 3문제** → 요약 + `[다음 세트 도전 →]`
- 11방 탭·10세트까지 **가로 스와이프 스크롤**(선택 탭 자동 중앙 · 좌우 페이드 힌트) · 좌우 패딩 10px로 왼쪽 잘림 0 · 7개국어 화면 · 첫 진입 ‘어떻게 하는지’ 3단계 안내 카드(`tutorial-skip` · HUD `?`)
- 홈 상단 **🧹 싹 정리 단어 퍼즐** 입구 카드 · 감사 `tests/tidy-audit.mjs` · SW `younggo3d-v41-2026-12-28-bgm1`
- 2026-12-27 **tidybig**에서 키운 3열×4행·물건 60px·이름표 13px 위에, 12-28 **tidy3**에서 방 4곳·일상동사 4세트·타이머 개편·11방 스크롤 추가
---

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

## 2026-12-22 🧸 쌍둥이 풀 패키지 — 60동사·3시제·Chibi 아바타·오늘 3분 습관 엔진·[🚶 자동 이동] (v=20261222-twin · SW `younggo3d-v19-2026-12-22-twin`)
- **귀여운 2등신 Chibi 아바타** (`js/three/avatar.js` · 말문 월드 36f83d0 쌍둥이): 후드티+멜빵+스니커즈, 반짝 눈 하이라이트·볼터치·숨쉬기·깜빡임, `setMood('idle'|'happy'|'oops')`(^ ^ / • •), 컬러·모자 4종(`AVATAR_LOOKS` coral·mint·sky·berry · 영고 기본 sky). 멜빵 배 반경 +0.010·곡면 스트랩으로 z-fighting 0, 앞머리 경계 0.48π·모자 테두리 위로 올려 눈웃음(^ ^)·눈썹이 가리지 않게. 영고 TPR 미션 9종 애니(openBook·raiseHand·turnAround·showPassport·checkinBag·findRestroom·takeSeat·borrowPen·present)와 소품(여권·펜·여행 가방) 합침.
- **10팩 60동사 × 3시제 = 180표현** (`js/data/verbs.json` schema v3): 아침 루틴→교통·약속 10팩, 각 6동사. `Now / Yesterday ⏪ / Tomorrow ⏩` 시제 스위치로 단어·IPA·뜻·보기·글자 블록·따라 말하기가 전부 선택 시제로 전환.
- **겹침 0px**: 단어 카드(`.vb-word`)를 3D 아바타 무대 **밖(위쪽 배너)**으로 분리, 시제·반복 배지도 배너 안 칩으로.
- **3단계 온보딩 + ▶ 오늘 3분 시작 + 습관 엔진** (`js/core/verbs-habit.js`): 🌱 처음이에요/🌿 조금 해요/🌳 혼자 다녀요(첫 1회), 🔥 스트릭, 🔁 틀린 동사 SRS 자동 재출제, 성장 카드·실력 게이지·영고학원 3D 지도 4곳(로비·카페 존·스피킹 부스·공항 존) 색칠, 🎤 색깔 교정 카드(초록=맞힘 / 주황=빠짐 / 빨강=달라짐), `yg3d_verbs_progress_v1` 호환 저장(speak-young-go '내 공부 이력' 자동 연동).
- **무료 오픈**: 1팩은 로그인 없이 무료, 완료 시 `[🔐 구글 1초 로그인으로 내 도장·기록 저장하기]` 카드 → 무료 로그인 1번으로 2~10팩 전체 오픈 + 계정 저장(`js/core/auth.js` · `js/core/verb-account.js` · Firestore `younggo3d_verbs_progress/{uid}`). `[📤 친구에게 공유하기]`(`?from=share`) 유지.
- **방탈출·훈련 `[🚶 자동 이동]`** (`js/screens/play.js`): 혼자(solo) 방탈출에서만 토글(44px+ · 7개국어) — 아바타가 다음 미션 앞까지 자동으로 걷고 도착 정지, **문제는 사용자가 직접 풀기**(자동 정답·자동 말하기 0). 배틀·대회·멀티플레이(`mode=battle|tournament` · `people=duo|team|n`)에서는 버튼 자체를 숨기고 호출 차단. 자동 이동을 쓴 판은 완료 화면 `[자동 안내 완주]` 배지 + 기록 `autoGuided:true`.
- **왕복 연결**: 홈·동사 선택·완료 화면·3D 완료 모달에 `📚 내 공부 이력`(`speak-young-go/#/dashboard`) · `🧱 영어 문장 만들기 웹진`(`speak-young-go/#/sentence-guide`) 새 탭 버튼.

## 2026-12-22 🧩 영어 문장 나열 — Lv 1 기초 → 무한 확장형 JSON (`#/scramble` · v=20261222-scramble1 · SW `younggo3d-v20-2026-12-22-scramble1`)
- **홈 진입 카드** `🧩 영어 문장 나열 (NEW)` → `#/scramble` (레벨 완료 시 홈 카드에 `🏆 N` 배지)
- **무한 확장형 데이터** `js/data/sentence-scramble.json`: 기본 **5레벨 × 6문장 = 30문장**
  - Lv 1 기초(3단어) · Lv 2 초급(4단어 · He/She `-s/-es`, `sWord`) · Lv 3 시제(과거·미래 4~5단어) · Lv 4 질문(5~6단어) · Lv 5 확장(5~6단어 실생활·부탁)
  - 항목: `id, level, en, words[], distractors[], ko, mean[6개국어], hint[7개국어], tense(present|past|future|question|request), sWord(선택)`
  - `sentences`에 새 `level` 번호의 문장 1개만 추가하면 **레벨 카드가 자동 생성** (`levels` 메타는 선택 · 없으면 `Lv N · 확장`). `levels[]`에 `emoji/color/title[7]/subtitle[7]`을 넣으면 이름·색을 지정할 수 있습니다.
- **초1 쉬운 UI — 드래그·타이핑 0**: 상단 5~N개 레벨 카드(전 레벨 무료, 잠금 없음) → 큰 단어 블록(데스크톱 56px / 모바일 48px+)을 톡톡 탭해 위 빈칸 완성, 채워진 칸을 다시 탭하면 반환. 모든 칸이 차면 0.38초 뒤 자동 채점.
- **`🔊 듣기` / `🐢 0.75x 천천히 듣기`**: 영고 성우 TTS(`en-US-JennyNeural`, 0원) · 실패 시 Web Speech 폴백.
- **2회 틀림 막힘 방지 규칙**:
  - 1회 틀림 → **힌트 1줄 자동 공개** + 첫 단어 타일 반짝(`.hint-glow`) + Lv 2 `-s/-es` 규칙 타일 색깔 강조(`.sc-s-rule`, `-s` 배지) + 아바타 `oops` 표정, 블록 반환.
  - 2회 틀림 → **정답 공개**(초록 슬롯) + `0.75x` 자동 듣기 + `[👉 따라 누르고 다음으로]`(정답 단어를 순서대로 탭하면 ✓, 다 누르면 버튼 발광) + **복습 자동 저장**(`progress.review`).
- **완료 화면**: 점수(첫 시도 10점 / 힌트 6점 / 정답 확인 0점, 만점 60) · 정확도(첫 시도 정답률) · 첫 시도/힌트/정답 확인 칩 · 다시 볼 문장 · `[📤 친구에게 공유하기]`(`?from=share#/scramble` 유입 배너) · `[▶ Lv N 도전하기]` · `[📚 내 공부 이력]` · `[🧱 영어 문장 만들기 웹진]`(`speak-young-go/#/sentence-guide`).
- **7개국어**(KO·EN·JA·ZH·VI·ID·ES · EN 화면 한글 누출 0 — 한국어 뜻은 한국어 화면의 학습 보조로만 표시, EN은 영어 안내 문구) · 진행도 `localStorage yg3d_scramble_progress_v1` · 3D Chibi 아바타 무대(WebGL 실패 시 2D 폴백) · PWA `sw.js` v20.

## 2026-12-22 🎤 문장 나열 2회 반복 따라 읽기 + 비니·상단 바 다듬기 (`#/scramble` · v=20261222-scread2 · SW `younggo3d-v21-2026-12-22-scread2`)
- **조립 성공 직후 → `🎤 2회 반복 따라 읽기` 단계** (`js/screens/scramble.js`): 문장 블록을 맞히면(또는 2회 틀림 후 `[👉 따라 누르고 다음으로]` 통과하면) 바로 다음 문장으로 넘어가지 않고, 큰 문장 + `🔊 듣기` / `🐢 0.75x 천천히 듣기` + 큰 `🎤 따라 읽기` 버튼(48px+)을 띄웁니다.
  - 진행 점 `○ ○ → ● ○ → ● ●` (`0 / 2 → 1 / 2 → 2 / 2`) · 1회차 성공 → 아바타 `happy ^ ^` + `"잘했어요! 한 번 더 읽어 보세요! (1 / 2)"` + `[🎤 한 번 더 읽기]` 강조.
  - 2회차 성공 → 아바타 happy 폴짝 + 폭죽 + `"🎉 2번 완주! 정말 잘했어요!"` → 0.8초 뒤(또는 `[다음 문장 →]`) 다음 문장 이동.
  - 틀리면 `speechDiff` 색깔 교정 카드(초록=맞힘 / 주황 밑줄=빠짐 / 빨강 밑줄=달라짐) + `"조금만 더! 다시 읽어 보세요!"` · 2회 실패 또는 마이크 미지원/거부 → `[🐢 0.75x 듣고 넘어가기]` 폴백(화면 안으로 자동 스크롤) · 하단 작은 `[이번엔 건너뛰기 →]` 링크(주 버튼은 항상 `🎤 따라 읽기`).
  - 7개국어 `sc.read*` 13키 추가(EN 한글 누출 0) · `SpeechRecognition` 미지원 기기는 즉시 폴백.
- **상단 바 잘림 수리**: 문장 나열 플레이 중에는 공통 헤더 고정을 풀고(`body.sc-in-play .topbar{position:static}`) `Lv 1 기초` 상단 바(`.sc-play .sc-top`)를 `position: sticky; top:0; padding-top:8px`로 고정 → 스크롤해도 위쪽이 잘리지 않음. `body{overflow-x:clip}`(지원 브라우저)로 모바일 웹뷰에서도 sticky 동작.
- **노란 비니 모자 위 머리카락 3점 비침 수리** (`js/three/avatar.js`): 비니 반경 0.345→0.360(+0.015) · 높이 0.112→0.116(+0.004) · z 1.05 · 밴드·폼폼 위치 보정 → 모자 캡 안쪽 앞머리 정점 0 돌출(기하 검사).
- QA: `/workspace/qa-younggo-scramble-read2.mjs` (`CASE=unit|1|2|3|4|all`, `LIVE=1`) — 로컬·라이브 62/62 PASS · 대표 스크린샷 `downloads/qa-younggo-scramble-read2/`.

## 2026-12-22 🎙️ 한영 입트임 — 한국어·영어 말하기 훈련 + 말하기 성장 이력 (`#/speak` · v=20261222-speak1 · SW `younggo3d-v22-2026-12-22-speak1`)
- **홈 상단 진입 카드** `🎙️ 한영 입트임 · 영어 말하기 훈련` (`NEW` 배지 · 7개국어) → `#/speak` · 말하기 이력이 있으면 홈 카드에 `🔥 N일 연속!` / `💬 N` 배지
- **전용 화면 `#/speak`** (`js/screens/speak.js` · `js/core/speak-core.js`) — 말문클릭 3D '한영 입트임'의 영어 쌍둥이
  - **연습 언어:** 기본 `🇺🇸 English` (영고학원 특성상 영어 우선) · 원탭 `🇺🇸 English / 🇰🇷 한국어` (`yg3d_speak_lang_v1` 기억 · EN UI 에선 `Korean` 으로 표기)
  - **초보자 기본 속도 `0.8x`** — 원탭 순환 `0.8x → 1.0x → 0.75x → 0.8x` (`yg3d_speak_rate_v1` 기억)
  - **무료 AI 대화 + 말로 바로 교정:** 기존 무료 `younggo-voice-api /api/tutor` (`tier:'free'` · `outputMode:'canonical'`) + 성우 TTS `younggo-voice-api/api/tts` (실패 시 무료 `speechSynthesis` 폴백 · `js/core/tts.js` 가 `onEnd/onError` 전달)
    - 프롬프트: *"비난 없이 한 번만 바른 표현으로 교정 + 짧은 1문장 질문 (1~2문장 이내)"* — `correction{original,corrected,issues,hasIssues}` · `reply` · `nextQuestion` 활용
    - `🎤 말하기`(SpeechRecognition · `en-US`/`ko-KR`) + 키보드 입력(보내기) 둘 다 지원 · 추천 문장 칩 1탭
  - **📈 말하기 성장 이력 카드(핵심):** `localStorage yg3d_speak_history_v1` (로그인 없이 이 기기에 저장 · 안내 1줄)
    - **누적 대화 횟수** · **내가 말한 문장 수** · **오늘 말한 수** · **연속 말하기 일수(스트릭 · 오늘/어제 기준 유지)**
    - **📝 AI가 고쳐 준 표현 복습 노트** (최근 20건: `내가 한 말` → `자연스러운 표현` + **`🔊 0.75x 다시 듣기`**)
    - **`📚 내 공부 이력 (영고)`** (`speak-young-go/#/dashboard`) 직행 링크 · **`[📤 친구에게 공유하기]`** (`?from=share#/speak` 유입 배너)
  - **🚗 운전·산책할 땐 단독 앱 →** (`https://henry88587113-tech.github.io/drive-tikitaka/?from=younggo3d`)
  - 제자리 Chibi 아바타 3D 무대(WebGL 실패 시 2D 폴백 · 말하는 중/듣는 중/행복/교정 표정) · `🔄 새 대화`(말풍선만 초기화, 이력 유지) · 7개국어(EN 화면 한글 누출 0)
- **기존 화면·게임 무변경:** `#/verbs` · `#/scramble` · 방탈출 로직은 그대로 (버전 쿼리만 `?v=20261222-speak1` 로 갱신)
- QA: `/workspace/qa-younggo-speak.mjs` (`CASE=unit|1|2|3|4|5|all`, `LIVE=1`) — 로컬 55/55 PASS · 대표 스크린샷 `downloads/qa-speak-in-worlds/younggo_speak_390.png`

## 2026-12-22 🧹 홈 동사 카드 문구 수리 — `3팩·18동사` → `10팩 · 60동사 · 180표현` (`v=20261222-v60copy` · SW `younggo3d-v23-2026-12-22-v60copy`)
- **홈 동사 카드 메타 문구(`vb.homeMeta`) 7개국어 갱신:** 옛 `3팩 · 18동사` 수치를 실제 구성인 `10팩 · 60동사 · 180표현`으로 교체 (EN `10 packs · 60 verbs · 180 expressions` · JA `10パック・60動詞・180表現` · ZH `10包 · 60个动词 · 180个表达` · VI `10 gói · 60 động từ · 180 biểu đạt` · ID `10 paket · 60 kata kerja · 180 ungkapan` · ES `10 paquetes · 60 verbos · 180 expresiones`).
- **기능 로직 무변경:** `#/verbs` · `#/scramble` · `#/speak` · 방탈출 로직 그대로, 문구와 버전 쿼리만 갱신.
- **캐시 갱신:** 서비스워커 `younggo3d-v23-2026-12-22-v60copy`, `?v=20261222-v60copy`.

## 2026-12-22 🍽️ 영어 레스토랑 3D 미로 방탈출 (`#/restaurant` · 15문제) + 16:9 실시간 중계 (`#/restaurant-broadcast`) — v=20261222-restaurant1 · SW `younggo3d-v25-2026-12-22-restaurant1`
- **`#/salon` 쌍둥이 아키텍처**: 8×6 미로 · 구역 5개 · 문 5개 · 문당 3문제 × 5문 = **15문제** (선택·빈칸·듣기·나열·타이핑 각 3문제 · 정답 1개) · 한국인 학습자 기본 `ko` UI/힌트 + 원어민 영어 목표 표현 · 7개국어 토글(🌐 · EN 한글 누출 0) · 2등신 Chibi 아바타
  - **A 자리 안내 & 입장** (문 1): `Table for two, please.` · `I have a reservation for two at seven.` · `Could we see the menu, please?`
  - **B 주문하기** (문 2): `Could I have the pasta?` · `Is it spicy? I'm allergic to peanuts.` · `Could I have a glass of lemonade?`
  - **C 맛 & 맞춤 주문** (문 3): `No onions, please.` · `Could I have the dressing on the side?` · `Could I get some extra sauce?`
  - **D 식사 & 리필** (문 4): `Could I get some water?` · `Could I get an extra fork, please?` · `Excuse me, I think this is the wrong dish.`
  - **E 계산 & 포장** (문 5 · EXIT): `Could we get the check?` · `Could I get this to go, please?` · `Can we split the bill?`
- **3D 레스토랑 공간** (`js/three/restaurant.js`): 구역별 바닥·소품·간판·조명 — A 호스트 데스크·대기 벤치·예약 키오스크·오늘의 메뉴판·웰컴 매트 / B 대형 메뉴판(PASTA·PIZZA·STEAK·SALAD)·주문 카운터·파스타 식탁 / C 샐러드 토핑 바(ONION·OLIVES·TOMATO·CHEESE·LETTUCE)·소스·드레싱 선반·음료 냉장고·알레르기 입간판 / D 파스타·피자·스테이크 식탁·물·리필 스테이션·정수기 / E 계산대·포스기·카드 리더·영수증 프린터·TO GO 포장대·종이봉투 적재대·EXIT + 구역별 핵심 영어 문장 보드
- **학습 UX**: `[🚶 자동 이동]`(혼자 연습 ON · 배틀/대회 차단 · 벽 관통 0 · 문제는 직접) · 2회 틀림 힌트→정답 공개→따라 누르기→`🔄 나중에 복습` · `🐢 0.75x`/`🔊 1.0x` 성우 듣기 · 배틀 `?mode=battle` 문제당 20초
- **16:9 중계** (`#/restaurant-broadcast`): `BroadcastChannel` + `localStorage` 0.1초 실시간 연동 · ▶ AI 관전 데모 15문제(1460점) · 완주 배너 · 실시간 이벤트 로그
- **홈 NEW 카드**: `🍽️ 영어 레스토랑 3D 미로 · 15문제` (`rs.*` 7개국어 · 최고 점수 배지 `yg3d_restaurant_best_v1`)
- QA: `/workspace/qa-restaurant-en/qa.mjs` (`CASE=unit|solo|battle|broadcast|mobile|en|home|shots|all`, `LIVE=1`) — 로컬 106/106 PASS · 대표 스크린샷 `downloads/qa-younggo-restaurant/`

## 2026-12-22 🔁 오늘의 3분 완료 → 이어하기 3버튼 루프 (`#/verbs` · v=20261222-loop1 · SW `younggo3d-v26-2026-12-22-loop1`)
- **완료 화면이 막다른 축하가 아니라 계속 이어지는 학습 루프가 됩니다** (`renderDailyDone`)
  - **주 버튼 1개**: `▶ [현재 구역] X개 더 채우기` — 지도 색칠 기준 현재 구역(로비 → 카페 존 → 스피킹 부스 → 공항 존 순서의 첫 미완성 구역)의 남은 동사 수. 예: 로비 7/10 → `▶ 로비 3개 더 채우기`. 누르면 그 구역의 '아직 안 한' 동사로 바로 다음 미션 시작(최대 5개 · 3분) → 10/10이 되면 자동으로 다음 구역(`▶ 카페 존 20개 더 채우기`)이나 다음 팩으로 넘어가고, 60동사 지도까지 다 채우면 오늘의 복습 순환(`▶ 오늘 3분 더 하기`). 비로그인으로 잠긴 동사만 남으면 무료 로그인 안내.
  - **보조 버튼 2**: `🧩 방금 배운 동사로 문장 만들기 →` → `#/scramble?focus=put_on,wash_up,brush_teeth,eat,wake_up`. `#/scramble` 은 오늘 배운 동사(활용형·동의 표현 포함: eat/ate, wash/washes, wake up/get up)가 들어간 문장만 모아 가상 레벨 `🎯 오늘 배운 동사로 문장 만들기` 로 먼저 출제하고, 문제 배너를 주황 강조 + `🎯 오늘 배운 동사: eat` 칩 표시. 매칭 문장이 없거나 알 수 없는 focus면 평소 레벨 선택 화면으로 조용히 폴백.
  - **보조 버튼 3**: `🗣️ 오늘 N동사로 AI랑 1분 대화 →` → `#/speak?focus=...`. `#/speak` 은 상단에 `🎯 오늘 배운 동사로 1분 대화` 포커스 바(동사 칩 탭 = 발음 듣기)를 띄우고, 무료 `/api/tutor` 로 그 동사 1~2개를 넣은 자연스러운 첫 질문을 열어 줍니다(예: `Awesome job finishing your verb mission today! Did you wake up early and put on ...?`). 5초 안에 응답이 없거나 오프라인이면 로컬 첫 질문(`Nice job! What did you put on today? ...`)으로 바로 시작(로컬 폴백).
- **동사 칩이 눌러 듣기 버튼으로**: 완료 화면의 5개 동사 칩이 `🔊 1.0x / 🐢 0.75x` 속도 토글 + 1탭 발음 듣기(성우 TTS → speechSynthesis 폴백) + 작은 뜻 부제(한국어 UI `옷을 입어요`, EN `put on clothes`)로 바뀌었습니다.
- **동네 지도 라벨 정리**: 390px 모바일에서 `카페 / 존`, `스피킹 / 부스` 로 세로로 꺾이던 라벨을 이모지 중복 제거 + 짧은 라벨(`vb.mapName.*` 7개국어) + `nowrap` 으로 한 줄 정렬. 다음에 채울 구역 타일에는 주황 테두리 강조.
- **7개국어**: 신규 문구 27개 `vb.* · sc.* · sp.*` 전부 7개국어(EN 화면 한글 누출 0). 기존 `📤 공유` · `📚 팩 목록` · `📚 내 공부 이력` 등은 아래 보조 행으로 유지.
- QA: `downloads/qa-yg-loop/_scripts/loop_qa.py` (로컬 55/55 PASS · 390×844 + 1280×720 · KO/EN) · 스크린샷 `downloads/qa-yg-loop/`.

## 2026-12-23 🎯 영고학원 3D 도착 화면 초1 직관 개편 — 도착 초록불 CTA · 📍 장소 이동 서랍 · 우상단 회전 필 · 스탬프/EXIT 힌트 (`v=20261223-arrival1` · SW `younggo3d-v28-2026-12-23-arrival1`)
- **도착 초록불 CTA 1개 (`#pg-arrive-cta`)**: 미션 원에 서면(`arrived`) 화면 아래에 **`🙋 "손 들기" 문제 풀기 →`** (미션 이모지 + 7개국어 미션 이름) 큰 초록 버튼이 자동으로 펄스 글로우와 함께 나타납니다. **1탭 → 모바일은 말하기 문제 패널이 바로 펼쳐지고**(영어 문장 + 🎤 눌러서 말하기 + 🔊 듣기 + 선택지), 데스크톱은 패널의 마이크로 포커스. 음성 인식이 없는 기기에서는 3지선다 선택지가 바로 열려 1탭으로 답합니다. **EXIT가 열리면 `🚪 EXIT 문 열고 탈출하기 →`** 로 바뀌어 1탭 탈출. 도착한 순간에는 `🧭 바로 안내`를 숨겨 화면에는 초록불 하나만 남기고, 미션 원 밖으로 나가면 CTA가 숨고 `🧭 바로 안내`가 다시 돌아옵니다.
- **확인 문제·EXIT에서 모바일 패널 자동 펼침 · 다음 미션에서 자동 접힘**: 스탬프+1 확인 문제(`renderQuiz`)와 EXIT 화면은 모바일에서도 패널이 자동으로 열려 바로 풀 수 있고, 다음 미션으로 넘어가면 패널이 접혀 3D 화면으로 돌아갑니다.
- **모바일(≤980px) 컨트롤 정리**:
  - 5개 장소 칩(`화이트보드·선생님 책상·책장·출구 문·카페 카운터`)을 **`📍 장소 이동`** 토글 서랍 뒤로 접음(기본 닫힘 · 자판 모드 전용 · 칩을 고르면 자동 닫힘).
  - `◀ 🔄 ▶` 시선 회전 필을 화면 가운데(캐릭터·미션 원 위)에서 **오른쪽 위 모서리로 작게 이동**.
  - 왼쪽 위에 콤팩트 미션 힌트 **`스탬프 0/10 · EXIT 열기` / `Stamps 0/10 · Open EXIT`** (EXIT 열리면 `스탬프 10/10 · EXIT 열림!`).
  - 이동 패드·장소 토글은 도착 CTA 자리를 비워 두고 한 줄 위로(bottom 72px), 말로 모드 CTA는 하단 음성 바 위(bottom 62px) — 겹침 0.
- **7개국어 신규 문구 5개**: `arrive.cta` · `arrive.ctaExit` · `play.quickToggle` · `play.missionSub` · `play.missionSubOpen` (EN 등 비한국어 한글 누출 0).
- **무손상**: `#/salon` · `#/restaurant` · `#/speak` · `#/scramble` · `#/verbs` · `#/home` · 와디즈 `#436288` 배너 그대로 (와디즈 감사 46 PASS · 도착 감사 63 PASS `tests/arrival-audit.mjs`).
- QA: `/workspace/qa-younggo-arrival.mjs` (`CASE=mobile_ko_keys,mobile_en_keys,mobile_ko_voice,desktop_ko,desktop_en,routes,sw` · `BASE=` 로컬/라이브) — 스크린샷 `downloads/qa-younggo-arrival/`.

## 2026-12-23 ✈️ 영어 공항 3D 미로 방탈출 (`#/airport` · 15문제) + 16:9 실시간 중계 (`#/airport-broadcast`) — v=20261223-airport1 · SW `younggo3d-v29-2026-12-23-airport1`
- **`#/salon` · `#/restaurant` 쌍둥이 아키텍처**: 8×6 미로 · 구역 5개 · 게이트 5개 · 게이트당 3문제 × 5 = **15문제** (선택·빈칸·듣기·나열·타이핑 각 3문제 · 정답 1개) · 한국인 학습자 기본 `ko` UI/힌트 + 원어민 영어 목표 표현 · 7개국어 토글(🌐 · EN 한글 누출 0) · 2등신 Chibi 아바타
  - **A 체크인 · 수하물 위탁** (게이트 1): `I'd like a window seat, please.` · `I'd like to check my bag.` · `May I see your passport, please?`
  - **B 보안 검색대** (게이트 2): `Do I need to take out my laptop?` · `Do I have to take off my shoes?` · `Please take everything out of your pockets.`
  - **C 출국심사 · 면세점** (게이트 3): `What is the purpose of your visit?` · `I'm here for sightseeing.` · `Where is the duty-free shop?`
  - **D 탑승구** (게이트 4): `What time does boarding start?` · `The gate has changed to 15.` · `Is this the right gate for my flight?`
  - **E 기내 · 입국/수하물 찾기** (게이트 5 · EXIT): `Where is the baggage claim?` · `Could I have a blanket, please?` · `How do I get to the arrivals hall?`
- **3D 공항 터미널 공간** (`js/three/airport.js`): 체크인 카운터 3·셀프 체크인 키오스크·수하물 컨베이어·출발 안내판 FIDS / 금속 탐지 아치·X-ray 검사기·트레이 선반 / 출국심사 부스 2·면세 선반·향수 진열대 / GATE 15 카운터·대기 좌석·활주로 창가 벽화·탑승 안내판 / 기내 객실 단면·수하물 찾는 컨베이어(움직이는 가방)·도착 안내판·EXIT + 구역별 핵심 영어 문장 보드
- **🟢 도착 초록불 CTA (초1·70대 쉬운 모드)**: 게이트 도착 시 3D 무대 아래 큰 초록 버튼 1개(`#sal-arrive-cta`)만 띄우고 이동 패드·자동 이동은 숨김 → 1탭으로 문제 카드로 스크롤 + 강조 + 첫 보기/입력칸 포커스(듣기는 0.75x 자동 재생)
- **학습 UX**: `[🚶 자동 이동]`(혼자 연습 ON · 배틀/대회 차단 · 벽 관통 ≤0.06m · 문제는 직접) · 2회 틀림 힌트→정답 공개→따라 누르기→`🔄 나중에 복습` · `🐢 0.75x`/`🔊 1.0x` 듣기 · 배틀 `?mode=battle` 문제당 20초 · 완료 모달에 와디즈 `#436288` 배너 + `🎙️ 한영 입트임(#/speak)` · `🎬 다음 미션(#/verbs)` 링크
- **16:9 중계** (`#/airport-broadcast`): `BroadcastChannel` + `localStorage`(`younggo_airport_live_v1` / `yg3d_airport_live_v1`) 0.1초 실시간 연동 · ▶ AI 관전 데모 15문제(1460점) · 완주 배너 · 실시간 이벤트 로그
- **홈 NEW 카드**: `✈️ 영어 공항 3D 미로 · 15문제` (`ap.*` 7개국어 · 최고 점수 배지 `yg3d_airport_best_v1`) · 장소 카드 `airport` = `status: live` · `route: '#/airport'` · `isNew: true`
- **무손상**: `#/play` (arrival1 도착 초록불 CTA) · `#/salon` · `#/restaurant` · `#/speak` · `#/scramble` · `#/verbs` · 와디즈 `#436288` 배너 그대로
- QA: `/workspace/qa-airport-en/qa.mjs` (`CASE=unit|solo|battle|broadcast|mobile|en|home|shots|all`, `LIVE=1`) · `tests/airport-audit.mjs` 51 PASS · `tests/arrival-audit.mjs` 63 PASS · `tests/wadiz-audit.mjs` 46 PASS · 스크린샷 `downloads/qa-younggo-airport/`
