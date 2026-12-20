// 영고학원 3D 영어 방탈출 — 서비스 워커 (PWA 앱 설치 · 오프라인 재방문용 핵심 파일 캐시)
// GitHub Pages 하위 경로(/younggo-3d-escape/)에서도 스코프가 정확히 맞도록 모든 경로를 상대 경로로 씁니다.
const VERSION = 'younggo3d-v5-2026-12-20-vmove1';
const CORE = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/core/i18n.js',
  './js/data/i18n-dict.js',
  './js/core/pwa.js',
  './js/core/webgl-fallback.js',
  './js/core/error-reporter.js?v=20261220-err1',
  './js/vendor/three.module.min.js',
  './js/vendor/xlsx.full.min.js',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())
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
  // 페이지 이동(HTML)은 네트워크 우선 → 최신 배포를 바로 받고, 오프라인이면 캐시 사용
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res; })
        .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
    );
    return;
  }
  // 정적 자원은 캐시 우선(빠름) → 없으면 네트워크에서 받아 캐시에 저장
  event.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.ok && url.pathname.includes('/younggo-3d-escape/')) {
        const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy));
      }
      return res;
    }).catch(() => hit))
  );
});
