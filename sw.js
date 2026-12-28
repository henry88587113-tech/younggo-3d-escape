// 영고학원 3D 영어 방탈출 — 서비스 워커 (PWA 앱 설치 · 오프라인 재방문용 핵심 파일 캐시)
// · GitHub Pages 하위 경로(/younggo-3d-escape/)에서도 스코프가 정확히 맞도록 모든 경로를 상대 경로로 씁니다.
// · HTML·CSS·JS(앱 껍데기)는 항상 네트워크 우선(no-cache 재검증) → 오프라인일 때만 캐시 사용.
//   (2026-12-20 more1: 옛 캐시가 폰에 남아 새 배포가 늦게 보이던 문제를 막기 위해 network-first로 전환)
// · 나머지 요청(이미지 등)은 서비스 워커가 가로채지 않습니다.
const VERSION = 'younggo3d-v42-2026-12-28-lingo1';
const V = '20261228-lingo1';
const CORE = [
  './',
  './index.html',
  `./css/style.css?v=${V}`,
  `./js/app.js?v=${V}`,
  `./js/core/wadiz-banner.js?v=${V}`,
  './js/core/i18n.js',
  `./js/core/tutorial-overlay.js?v=${V}`,
  './js/data/i18n-dict.js',
  './js/core/pwa.js',
  `./js/core/tts.js?v=${V}`,
  `./js/core/neural-tts.js?v=${V}`,
  `./js/core/ai-command.js?v=${V}`,
  `./js/data/review-expressions.js?v=${V}`,
  `./js/data/mission-quiz.js?v=${V}`,
  './js/data/commands.js',
  `./js/data/study-links.js?v=${V}`,
  './js/core/webgl-fallback.js',
  `./js/core/error-reporter.js?v=${V}`,
  `./js/data/verbs.json?v=${V}`,
  `./js/data/sentence-scramble.json?v=${V}`,
  `./js/screens/verbs.js?v=${V}`,
  `./js/screens/scramble.js?v=${V}`,
  `./js/screens/speak.js?v=${V}`,
  `./js/core/speak-core.js?v=${V}`,
  // 🎵 2026-12-28 — ₩0 배경음악(BGM)·덕킹 + AI 질문 맞춤 '이렇게 말해 봐요' 보기 3개
  `./js/core/bgm.js?v=${V}`,
  `./js/core/speak-suggest.js?v=${V}`,
  `./js/screens/home.js?v=${V}`,
  `./js/screens/play.js?v=${V}`,
  `./js/data/salon.js?v=${V}`,
  `./js/core/salon-live.js?v=${V}`,
  `./js/core/salon-map.js?v=${V}`,
  `./js/three/salon.js?v=${V}`,
  `./js/screens/salon.js?v=${V}`,
  `./js/screens/salon-broadcast.js?v=${V}`,
  `./js/data/restaurant.js?v=${V}`,
  `./js/core/restaurant-live.js?v=${V}`,
  `./js/core/restaurant-map.js?v=${V}`,
  `./js/three/restaurant.js?v=${V}`,
  `./js/screens/restaurant.js?v=${V}`,
  `./js/screens/restaurant-broadcast.js?v=${V}`,
  `./js/data/airport.js?v=${V}`,
  `./js/core/airport-live.js?v=${V}`,
  `./js/core/airport-map.js?v=${V}`,
  `./js/three/airport.js?v=${V}`,
  `./js/screens/airport.js?v=${V}`,
  `./js/screens/airport-broadcast.js?v=${V}`,
  `./js/screens/more.js?v=${V}`,
  `./js/screens/create.js?v=${V}`,
  `./js/screens/admin.js?v=${V}`,
  `./js/screens/quiz.js?v=${V}`,
  `./js/core/store.js`,
  `./js/core/ui.js`,
  `./js/core/sfx.js`,
  `./js/core/verbs-habit.js?v=${V}`,
  `./js/core/loop-focus.js?v=${V}`,
  `./js/core/auth.js?v=${V}`,
  `./js/core/verb-account.js?v=${V}`,
  `./js/three/avatar.js?v=${V}`,
  // 🎮 2026-12-26 — 새 게임 공간 5곳 + 게임 13종 + 영어 방탈출 3D
  `./js/screens/zone.js?v=${V}`,
  // 🧩🌧️ 2026-12-28 — 링고 매치 · 링고 클릭: 워드 레인 (3D 오버레이 · 같은 웹 게임 + MP3 138개 · 통합 이력 합산)
  `./js/core/lingo-overlay.js?v=${V}`,
  `./js/core/lingo-history.js?v=${V}`,
  './games/lingo-match.html',
  './games/word-rain.html',
  './lingo-writer.html',
  `./js/screens/escape.js?v=${V}`,
  `./js/three/zone-rooms.js?v=${V}`,
  `./js/three/escape.js?v=${V}`,
  `./js/core/zone-stage.js?v=${V}`,
  `./js/core/zone-games.js?v=${V}`,
  `./js/core/howto-card.js?v=${V}`,
  `./js/data/zone-data.js?v=${V}`,
  `./js/data/zone-i18n.js?v=${V}`,
  `./js/data/escape-data.js?v=${V}`,
  `./js/data/zone-bank.json?v=${V}`,
  `./js/data/escape-bank.json?v=${V}`,
  `./assets/studio-hero.svg?v=${V}`,
  `./assets/classroom-hero.svg?v=${V}`,
  `./assets/arcade-hero.svg?v=${V}`,
  `./assets/gallery-hero.svg?v=${V}`,
  `./assets/escape-hero.svg?v=${V}`,
  // 🧹 2026-12-27 — 싹 정리 단어 퍼즐 (#/tidy) · 4방 9세트 108장 · 영어 성우 음성(audio/tidy/*.mp3 는 SW 가 가로채지 않음)
  `./css/tidy.css?v=${V}`,
  `./js/screens/tidy.js?v=${V}`,
  `./js/core/tidy-audio.js?v=${V}`,
  `./js/data/tidy-data.js?v=${V}`,
  `./js/data/tidy-i18n.js?v=${V}`,
  `./js/data/tidy-art.js?v=${V}`,
  `./assets/zone-iw-01.svg?v=${V}`,
  `./assets/zone-iw-02.svg?v=${V}`,
  `./assets/zone-iw-03.svg?v=${V}`,
  `./assets/zone-iw-04.svg?v=${V}`,
  `./assets/zone-iw-05.svg?v=${V}`,
  `./assets/zone-iw-06.svg?v=${V}`,
  `./assets/zone-iw-07.svg?v=${V}`,
  `./assets/zone-iw-08.svg?v=${V}`,
  `./assets/zone-iw-09.svg?v=${V}`,
  `./assets/zone-iw-10.svg?v=${V}`,
  `./assets/zone-iw-11.svg?v=${V}`,
  `./assets/zone-iw-12.svg?v=${V}`,
  './js/vendor/three.module.min.js',
  './js/vendor/xlsx.full.min.js',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
];
const CORE_PATHS = new Set(CORE.map((p) => new URL(p, self.location.href).pathname));
const SCOPE_PATH = new URL('./', self.location.href).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(CORE.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' && url.pathname.startsWith(SCOPE_PATH);
  const isAppCode = url.pathname.startsWith(SCOPE_PATH + 'js/') || url.pathname.startsWith(SCOPE_PATH + 'css/');
  const isCore = isNav || CORE_PATHS.has(url.pathname) || isAppCode;
  if (!isCore) return;
  event.respondWith(
    fetch(req, CORE_PATHS.has(url.pathname) || isNav ? { cache: 'no-cache' } : undefined).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req)
      .then((hit) => hit || caches.match(req, { ignoreSearch: true }))
      .then((hit) => hit || (isNav ? caches.match('./index.html') : undefined)))
  );
});
