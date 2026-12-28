// 영고학원 3D 영어 방탈출 — 앱 라우터 (#/ , #/create, #/admin, #/play/:code, #/verbs, #/tidy)
import { mountHome } from './screens/home.js?v=20261228-lingo1';
import { mountMore } from './screens/more.js?v=20261228-lingo1';
import { mountCreate } from './screens/create.js?v=20261228-lingo1';
import { mountAdmin } from './screens/admin.js?v=20261228-lingo1';
import { mountPlay } from './screens/play.js?v=20261228-lingo1';
import { mountQuizOnly } from './screens/quiz.js?v=20261228-lingo1';
import { mountVerbs } from './screens/verbs.js?v=20261228-lingo1';
import { mountScramble } from './screens/scramble.js?v=20261228-lingo1';
import { mountSpeak } from './screens/speak.js?v=20261228-lingo1';
// 🎮 2026-12-26 — 새 게임 공간 5곳 (#/studio · #/classroom · #/arcade · #/gallery · #/talk · #/escape)
import { mountZone } from './screens/zone.js?v=20261228-lingo1';
import { mountEscape } from './screens/escape.js?v=20261228-lingo1';
// 🧹 2026-12-28 — 싹 정리 단어 퍼즐 (#/tidy) · 11방 30세트 360장 · 영어 성우 음성 · 쉬움/도전 60초 타이머
import { mountTidy } from './screens/tidy.js?v=20261228-lingo1';
import { mountSalon } from './screens/salon.js?v=20261228-lingo1';
import { mountSalonBroadcast } from './screens/salon-broadcast.js?v=20261228-lingo1';
import { mountRestaurant } from './screens/restaurant.js?v=20261228-lingo1';
import { mountRestaurantBroadcast } from './screens/restaurant-broadcast.js?v=20261228-lingo1';
import { mountAirport } from './screens/airport.js?v=20261228-lingo1';
import { mountAirportBroadcast } from './screens/airport-broadcast.js?v=20261228-lingo1';
import { closeModal } from './core/ui.js';
import { getLang, t, esc } from './core/i18n.js';
import { initPwa } from './core/pwa.js';
import { initAuth } from './core/auth.js?v=20261228-lingo1';
import { isWebGLError, reportWebGLError, showWebGLFallback } from './core/webgl-fallback.js';
import * as store from './core/store.js';
import * as tutorial from './core/tutorial-overlay.js?v=20261228-lingo1';
import * as bgm from './core/bgm.js?v=20261228-lingo1';

const root = document.getElementById('app');
let cleanup = null;
let current = { name: 'home' };

function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '');
  const [pathPart, queryStr] = raw.split('?');
  const path = pathPart || '/';
  const query = {};
  new URLSearchParams(queryStr || '').forEach((v, k) => { query[k] = v; });
  let m;
  if (path === '/' || path === '') return { name: 'home', query };
  if (path.match(/^\/more\/?$/)) return { name: 'more', query };
  if (path.match(/^\/create\/?$/)) return { name: 'create', query };
  if (path.match(/^\/admin\/?$/)) return { name: 'admin', query };
  if (path.match(/^\/verbs\/?$/)) return { name: 'verbs', query };
  if (path.match(/^\/scramble\/?$/)) return { name: 'scramble', query };
  if (path.match(/^\/speak\/?$/)) return { name: 'speak', query };
  // 🎮 새 게임 공간 5곳 (2026-12-26)
  if ((m = path.match(/^\/(studio|classroom|arcade|gallery|talk)\/?$/))) return { name: 'zone', query, params: { space: m[1] } };
  if (path.match(/^\/escape\/?$/)) return { name: 'escape', query };
  if (path.match(/^\/tidy\/?$/)) return { name: 'tidy', query };
  if (path.match(/^\/airport-broadcast\/?$/)) return { name: 'airport-broadcast', query };
  if (path.match(/^\/airport\/?$/)) return { name: 'airport', query };
  if (path.match(/^\/restaurant-broadcast\/?$/)) return { name: 'restaurant-broadcast', query };
  if (path.match(/^\/restaurant\/?$/)) return { name: 'restaurant', query };
  if (path.match(/^\/salon-broadcast\/?$/)) return { name: 'salon-broadcast', query };
  if (path.match(/^\/salon\/?$/)) return { name: 'salon', query };
  if ((m = path.match(/^\/play\/([A-Za-z0-9_-]+)\/?$/))) return { name: 'play', query, params: { code: m[1] } };
  if (path.match(/^\/play\/?$/)) return { name: 'play', query, params: {} };
  return { name: 'home', query };
}

// 🎮 인터랙티브 튜토리얼 — 라우트 화면이 열리면 [?] 버튼을 달고, 처음 1번만 자동 표시한다.
//    live(실시간 대결·멀티 방)면 자동 표시 OFF — [?] 버튼으로만 수동 열람.
function armTutorial(key, { live = false, ready = null, delay = 350 } = {}) {
  try {
    tutorial.setTutorialLang(() => getLang());
    tutorial.mountHelpButton();
    tutorial.setTutorialCurrentKey(key);
    tutorial.maybeAutoShowTutorial(key, { live, ready, delay });
  } catch (e) { console.warn('[tutorial]', e && e.message); }
}
const isBattleQuery = (q) => !!(q && (q.mode === 'battle' || q.mode === 'tournament' || q.tournament === '1' || q.tournament === 'true'));

function render() {
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  try { closeModal(); } catch (_) {}
  try { tutorial.closeTutorial(); tutorial.setTutorialCurrentKey(''); } catch (_) {}
  document.body.classList.remove('play-mode');
  const route = parseHash();
  current = route;
  // 🎵 배경음악 분위기: 방탈출 3D(#/escape)는 라이트 미스터리, 나머지(카페·마을·싹 정리 등)는 밝은 캐주얼 루프
  //    + 새 화면의 상단 바에 🎵/🔇 토글을 다시 붙인다
  try { bgm.setMood(route.name === 'escape' ? 'mystery' : 'bright'); } catch (_) {}
  setTimeout(() => { try { bgm.syncToggle(); } catch (_) {} }, 0);
  const rerender = () => render();
  let fallbackRoom = null;

  try {
    if (route.name === 'play') {
      document.body.classList.add('play-mode');
      // 방 설정 읽기: 저장된 방 → 없으면 기본 데모(로비·Beginner·10개)
      let room = route.params.code ? store.getRoom(route.params.code) : null;
      if (route.params.code && !room) {
        // 🚨 방 코드로 들어왔는데 저장된 방이 없어 조용히 데모로 대체됨 — 관제탑에 신고(개인정보 0)
        try { if (typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'room_join', code: 'not-found', message: '방 코드로 저장된 방을 찾지 못해 데모로 대체 (' + String(route.params.code).slice(0, 12) + ')' }); } catch (_) {}
      }
      if (!room) {
        room = {
          code: route.params.code || 'DEMO', place: 'lobby', people: 'solo', level: route.query.level === 'inter' ? 'inter' : 'beginner',
          goal: Number(route.query.goal) || 10, learner: route.query.name || store.getSavedName() || '—', demo: true,
        };
      }
      if (route.query.level) room = { ...room, level: route.query.level === 'inter' ? 'inter' : 'beginner' };
      if (route.query.goal) room = { ...room, goal: Number(route.query.goal) || 10 };
      room = { ...room, learner: room.name || room.learner || store.getSavedName() || '—' };
      fallbackRoom = room;
      if (room.mode === 'quiz' || route.query.mode === 'quiz') {
        // 📝 문제 풀이만 — 음성·미니게임 없이 영어 문제만 집중 풀이 (3D 없음)
        const inst = mountQuizOnly(root, { room, onExit: () => { location.hash = '#/'; } });
        cleanup = () => inst.cleanup();
        window.__ygPlay = inst;
        armTutorial('quiz', { ready: () => !!root.querySelector('#qz-opts') });
        return;
      }
      const inst = mountPlay(root, { room, onExit: () => { location.hash = '#/'; } });
      cleanup = () => inst.cleanup();
      window.__ygPlay = inst;
      armTutorial('play', { live: !!(room.people && room.people !== 'solo') || isBattleQuery(route.query) || !!(route.query.people && route.query.people !== 'solo'), ready: () => !!root.querySelector('#pg-canvas') });
      return;
    }

    if (route.name === 'more') { mountMore(root, { rerender }); cleanup = null; }
    else if (route.name === 'create') { mountCreate(root, { rerender }); cleanup = null; }
    else if (route.name === 'admin') { mountAdmin(root, { rerender }); cleanup = null; }
    else if (route.name === 'verbs') { document.body.classList.remove('play-mode'); cleanup = mountVerbs(root, { rerender, query: route.query }); armTutorial('verbs', { ready: () => { const p = root.querySelector('#vb-play'); return !!p && !p.hidden; } }); return; }
    else if (route.name === 'scramble') { document.body.classList.remove('play-mode'); cleanup = mountScramble(root, { rerender, query: route.query }); armTutorial('scramble'); return; }
    else if (route.name === 'speak') { document.body.classList.remove('play-mode'); cleanup = mountSpeak(root, { rerender, query: route.query }); armTutorial('speak', { ready: () => !!root.querySelector('#sp-chips') }); return; }
    else if (route.name === 'zone') {
      // 🎮 새 게임 공간 (#/studio · #/classroom · #/arcade · #/gallery · #/talk) — 자리마다 다른 영어 게임 13종
      document.body.classList.add('play-mode');
      const inst = mountZone(root, { rerender, query: route.query, spaceId: route.params.space });
      cleanup = () => inst.cleanup();
      window.__zoneInst = inst;
      return;
    }
    else if (route.name === 'tidy') {
      // 🧹 싹 정리 단어 퍼즐 (#/tidy?room=kitchen|…|home|cafe|transit|feel|verbs&set=1~10) — 11방 30세트 360장 · 영어 성우 음성
      document.body.classList.remove('play-mode');
      const inst = mountTidy(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__tidyPage = inst;
      return;
    }
    else if (route.name === 'escape') {
      // 🔐 영어 방탈출 3D (#/escape) — 잠긴 문 3~5개(보스 3연속) · 빛나는 출구
      document.body.classList.add('play-mode');
      const inst = mountEscape(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__escapeInst = inst;
      return;
    }
    else if (route.name === 'salon') {
      // 💇 영어 헤어샵 3D 미로 방탈출 (#/salon · ?mode=battle · ?tournament=1)
      document.body.classList.add('play-mode');
      const inst = mountSalon(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__salonPlay = inst;
      armTutorial('salon', { live: isBattleQuery(route.query), ready: () => !!root.querySelector('#sal-pad') });
      return;
    }
    else if (route.name === 'salon-broadcast') {
      // 📺 영어 헤어샵 3D 미로 16:9 실시간 중계화면 (#/salon-broadcast)
      document.body.classList.remove('play-mode');
      const inst = mountSalonBroadcast(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      return;
    }
    else if (route.name === 'restaurant') {
      // 🍽️ 영어 레스토랑 3D 미로 방탈출 (#/restaurant · ?mode=battle · ?tournament=1)
      document.body.classList.add('play-mode');
      const inst = mountRestaurant(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__restaurantPlay = inst;
      armTutorial('restaurant', { live: isBattleQuery(route.query), ready: () => !!root.querySelector('#sal-pad') });
      return;
    }
    else if (route.name === 'restaurant-broadcast') {
      // 📺 영어 레스토랑 3D 미로 16:9 실시간 중계화면 (#/restaurant-broadcast)
      document.body.classList.remove('play-mode');
      const inst = mountRestaurantBroadcast(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      return;
    }
    else if (route.name === 'airport') {
      // ✈️ 영어 공항 3D 미로 방탈출 (#/airport · ?mode=battle · ?tournament=1)
      document.body.classList.add('play-mode');
      const inst = mountAirport(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      window.__airportPlay = inst;
      armTutorial('airport', { live: isBattleQuery(route.query), ready: () => !!root.querySelector('#sal-pad') });
      return;
    }
    else if (route.name === 'airport-broadcast') {
      // 📺 영어 공항 3D 미로 16:9 실시간 중계화면 (#/airport-broadcast)
      document.body.classList.remove('play-mode');
      const inst = mountAirportBroadcast(root, { rerender, query: route.query });
      cleanup = () => inst.cleanup();
      return;
    }
    else { mountHome(root, { rerender }); cleanup = null; }

    window.scrollTo({ top: 0, behavior: 'auto' });
  } catch (e) {
    if (isWebGLError(e)) {
      // 3D 화면을 열지 못한 경우: 영문 오류 대신 친절한 7개국어 안전 화면 + [📝 2D 문제 풀이만 바로 열기]
      console.warn('[webgl] 3D 화면을 열지 못해 안전 화면으로 전환', e && e.message);
      reportWebGLError(e);
      document.body.classList.remove('play-mode');
      cleanup = null;
      window.__ygPlay = null;
      window.__ygWebglError = String((e && e.message) || e).slice(0, 200);
      const lv = fallbackRoom && fallbackRoom.level === 'inter' ? 'inter' : 'beginner';
      const goal = (fallbackRoom && fallbackRoom.goal) || 10;
      const code = (fallbackRoom && fallbackRoom.code) || 'DEMO';
      const quizHash = `#/play/${encodeURIComponent(code)}?mode=quiz&level=${lv}&goal=${goal}`;
      showWebGLFallback(root, {
        error: e,
        roomLabel: fallbackRoom ? `${t('place.lobby')} · ${t('play.room')} ${code}` : '',
        onRetry: () => render(),
        onQuiz: () => { location.hash = quizHash; },
      });
    } else {
      console.error(e);
      root.innerHTML = `<div class="fatal-err"><h2>${esc(t('webgl.title'))}</h2><p>${esc(String((e && e.message) || e))}</p><a class="btn btn-gold" href="#/">${esc(t('webgl.home'))}</a></div>`;
    }
  }
  window.__ygRoute = route.name;
}

window.addEventListener('hashchange', render);
window.__ygTutorial = tutorial; // QA·디버그용 (튜토리얼 모듈)
render();

// 🎵 2026-12-28: ₩0 Web Audio 절차적 배경음악 + TTS 덕킹 + 마이크 음소거 + 상단 바 🎵/🔇 토글 (localStorage yg3d_bgm_v1)
try { bgm.initBgm({ storageKey: 'yg3d_bgm_v1' }); } catch (e) { console.warn('[bgm]', e && e.message); }

// 🌐 2026-12-26 gostop1: PLAY ON 3D 허브로 돌아가는 링크(← PLAY ON 3D)에 지금 화면 언어를 붙여 보낸다.
//   → 허브도 사용자가 고른 언어 그대로 열린다 (허브 ↔ 하위 3D 월드 언어 동기화).
try {
  document.addEventListener('click', (ev) => {
    const t = ev.target;
    const a = t && t.closest ? t.closest('a[href*="playon-3d"]') : null;
    if (!a) return;
    try {
      const u = new URL(a.getAttribute('href'), location.href);
      u.searchParams.set('lang', getLang());
      a.setAttribute('href', u.toString());
    } catch (_) {}
  }, true);
} catch (_) {}

// 부트 로딩 숨김
setTimeout(() => {
  const b = document.getElementById('boot-loading');
  if (b) { b.classList.add('done'); setTimeout(() => b.remove(), 420); }
}, 220);

initPwa();
// 🔐 구글 1초 로그인 리다이렉트로 돌아온 경우 결과를 받아 세션으로 저장 (어느 화면에서 돌아와도 1회 처리)
initAuth().catch(() => {});

// 다국어 초기 언어 적용
document.documentElement.lang = ({ ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-CN', vi: 'vi', id: 'id', es: 'es' })[getLang()] || 'ko';

// QA · 개발용 훅
window.__yg = {
  store,
  route: () => window.__ygRoute,
  goto(hash) { location.hash = hash; },
};
