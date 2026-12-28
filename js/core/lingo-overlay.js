// 말문클릭 3D · 영고학원 3D 공용 — 🧩 링고 매치 · 🌧️ 링고 클릭: 워드 레인 (3D 내부 오버레이 플레이 · ₩0)
//
// · 3D 허브·아케이드(PC방·오락실)에서 [🧩 링고 매치] [🌧️ 워드 레인] 버튼을 누르면
//   이 사이트와 같은 출처의 게임(games/lingo-match.html · games/word-rain.html · audio/lingo/*.mp3 138개)을
//   전체 화면 오버레이(iframe)로 띄운다. ✕ 닫기 → 오버레이만 닫고 3D 화면 그대로 복귀 (폰에서 튕김 없음 · 라우트 이동 없음).
// · 3D BGM 은 오버레이가 열려 있는 동안 잠시 끄고(setOn(false)), 닫으면 원래 상태로 되돌린다.
// · 게임 완료(LINGO_GAME_COMPLETE postMessage) → 📊 통합 학생 이력(student_history) 합산 + 이 기기 플레이 기록(store.savePlay).
// · 유료 API 0원 · 외부 요청 0 (같은 출처 정적 파일만).
import { toast } from './ui.js';
import * as store from './store.js';
import { recordLingoHistory, connectKeyFromAuth } from './lingo-history.js?v=20261228-lingo1';

const SITE = 'younggo'; // 'malmun' (말문클릭 3D) | 'younggo' (영고학원 3D)
const GAMES = {
  'lingo-match': { file: 'games/lingo-match.html', emoji: '🧩', title: '링고 매치 · Lingo Match', game: 'lingo_match', kind: 'lingo-match', other: 'word-rain' },
  'word-rain': { file: 'games/word-rain.html', emoji: '🌧️', title: '링고 클릭: 워드 레인 · Word Rain', game: 'word_rain', kind: 'word-rain', other: 'lingo-match' },
};
const STYLE_ID = 'lg3d-style';
const CSS = `
.lg3d{position:fixed; inset:0; z-index:9999; display:flex; flex-direction:column; background:#0b1230; color:#eaf6ff}
.lg3d-bar{display:flex; align-items:center; gap:6px; padding:5px 8px; min-height:46px; flex:none;
  background:linear-gradient(180deg,#101a3f,#0c1433); border-bottom:1px solid rgba(95,245,255,.3)}
.lg3d-ttl{flex:1; min-width:0; font-weight:900; font-size:15px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; padding:0 4px}
.lg3d-btn{border:1.5px solid rgba(95,245,255,.4); background:rgba(255,255,255,.09); color:#eaf6ff; font:inherit; font-weight:900; font-size:14px;
  border-radius:12px; min-height:36px; padding:0 11px; cursor:pointer; white-space:nowrap; flex:none; touch-action:manipulation}
.lg3d-btn:active{transform:translateY(1px)}
.lg3d-x{background:linear-gradient(180deg,#ff8f80,#e5484d); border-color:#ffb3aa; color:#fff}
.lg3d-frame{flex:1; width:100%; border:0; display:block; min-height:0; background:#0b1230}
.lg3d-toast{position:fixed; left:50%; bottom:18px; transform:translateX(-50%); z-index:10001; background:rgba(10,16,44,.95); color:#eaf6ff;
  border:1.5px solid rgba(95,245,255,.55); border-radius:999px; padding:9px 18px; font-weight:900; font-size:13.5px; white-space:nowrap;
  box-shadow:0 10px 26px rgba(0,0,0,.4); pointer-events:none}
.lg3d-toast[hidden]{display:none}
html.lg3d-open, html.lg3d-open body{overflow:hidden !important}
/* 3D 허브 · 아케이드 입구 카드/버튼 */
.lingo-grid{display:grid; grid-template-columns:repeat(auto-fit, minmax(220px, 1fr)); gap:12px}
.lingo-card{display:flex; align-items:center; gap:12px; text-align:left; width:100%; border:2px solid #f6c177; border-radius:20px;
  background:linear-gradient(135deg,#fff8e7,#ffe9c9); color:#3a2408; padding:14px 16px; cursor:pointer; font:inherit; box-shadow:0 8px 22px rgba(120,80,20,.16);
  touch-action:manipulation; transition:transform .08s ease, box-shadow .15s ease}
.lingo-card:active{transform:translateY(2px)}
.lingo-card.rain{border-color:#7dd3fc; background:linear-gradient(135deg,#e6f7ff,#d7ecff); color:#0b2a4a; box-shadow:0 8px 22px rgba(30,100,160,.16)}
.lingo-card .lc-em{font-size:34px; line-height:1}
.lingo-card .lc-tx{display:flex; flex-direction:column; gap:2px; min-width:0}
.lingo-card .lc-badge{font-size:11px; font-weight:900; letter-spacing:.05em; color:#b45309}
.lingo-card.rain .lc-badge{color:#0369a1}
.lingo-card b{font-size:16.5px; font-weight:900}
.lingo-card small{font-size:12px; font-weight:700; opacity:.78; line-height:1.35}
.lingo-card .lc-go{margin-left:auto; flex:none; font-size:13px; font-weight:900; padding:8px 13px; border-radius:999px; background:#ff9f1c; color:#3d2500; white-space:nowrap}
.lingo-card.rain .lc-go{background:#2f8fe0; color:#fff}
.zn-lingo-bar{display:flex; gap:8px; padding:4px 10px 2px; justify-content:center; flex-wrap:wrap}
.zn-lingo-btn{flex:1 1 140px; max-width:260px; border:2px solid #f6c177; border-radius:14px; background:linear-gradient(135deg,#fff8e7,#ffe9c9); color:#3a2408;
  font:inherit; font-weight:900; font-size:13.5px; min-height:40px; padding:4px 10px; cursor:pointer; touch-action:manipulation; box-shadow:0 5px 14px rgba(120,80,20,.16)}
.zn-lingo-btn.rain{border-color:#7dd3fc; background:linear-gradient(135deg,#e6f7ff,#d7ecff); color:#0b2a4a}
.zn-lingo-btn:active{transform:translateY(2px)}
`;

const st = {
  open: false, game: 'lingo-match', el: null, frame: null, prevBgm: false,
  bound: false, last: null, rewardTimer: 0, onHash: null,
};

function ensureStyle() {
  try {
    if (document.getElementById(STYLE_ID)) return;
    const s = document.createElement('style');
    s.id = STYLE_ID;
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  } catch (_) {}
}
ensureStyle();

function pause3dBgm() {
  try {
    if (window.__bgm && typeof window.__bgm.isOn === 'function' && window.__bgm.isOn()) {
      st.prevBgm = true;
      window.__bgm.setOn(false);
    } else {
      st.prevBgm = false;
    }
  } catch (_) { st.prevBgm = false; }
}
function restore3dBgm() {
  try {
    if (st.prevBgm && window.__bgm && typeof window.__bgm.setOn === 'function') window.__bgm.setOn(true);
  } catch (_) {}
  st.prevBgm = false;
}

function showOverlayToast(msg) {
  try {
    const t = st.el && st.el.querySelector('.lg3d-toast');
    if (!t) return;
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(st.rewardTimer);
    st.rewardTimer = setTimeout(() => { if (t) t.hidden = true; }, 3600);
  } catch (_) {}
}

function setGame(game) {
  const cfg = GAMES[game] ? game : 'lingo-match';
  st.game = cfg;
  const g = GAMES[cfg];
  if (!st.el) return;
  const ttl = st.el.querySelector('.lg3d-ttl');
  if (ttl) ttl.textContent = `${g.emoji} ${g.title}`;
  if (st.frame) {
    const url = new URL(g.file, document.baseURI).href;
    if (st.frame.src !== url) st.frame.src = url;
    st.frame.title = g.title;
  }
  st.el.setAttribute('data-game', g.kind);
}

async function onComplete(d) {
  try {
    const cfg = GAMES[st.game] || GAMES['lingo-match'];
    const isMatch = d.game === 'lingo-match';
    const total = Number(d.total) || 0;
    const correct = isMatch ? Number(d.matched) || 0 : Number(d.correct) || 0;
    const wrong = isMatch ? Number(d.wrong) || 0 : Number(d.misses) || 0;
    const accuracy = Number(d.accuracy) || (total > 0 ? Math.round((correct / total) * 100) : 0);
    const durationSec = Math.max(1, Math.round(Number(d.durationSec) || 60));
    const words = Array.isArray(d.words) ? d.words : [];
    const wrongItems = words.filter((it) => it && it.ok === false).map((it) => ({ item: String(it.w || it.ko || ''), answer: String(it.w || ''), given: '' })).slice(0, 40);

    // 1) 이 기기 3D 플레이 기록 (기존 store.savePlay 형식 그대로 — 싹 정리·방탈출 기록과 같은 목록)
    try {
      const now = new Date();
      const startedAt = new Date(now.getTime() - durationSec * 1000).toISOString();
      store.savePlay({
        id: 'lg' + now.getTime().toString(36),
        roomCode: 'LINGO-' + (isMatch ? 'MATCH' : 'RAIN'),
        learner: store.getSavedName() || '',
        level: isMatch ? ('grid_' + (d.gridKey || '6x4') + '_l' + (d.level || 1)) : String(d.difficulty || 'normal'),
        place: 'arcade',
        goal: total,
        stamps: total,
        score: Number(d.score) || 0,
        correct,
        total,
        questions: total,
        durationMs: durationSec * 1000,
        completed: true,
        startedAt,
        endedAt: now.toISOString(),
        answers: [],
        attempts: wrong,
        mode: cfg.game,
        hintsUsed: 0,
      });
    } catch (_) {}

    // 2) 📊 통합 학생 이력(student_history/{key}) 합산 — 4개 사이트(말문클릭·영고·읽기클릭·PLAY ON 3D) 공용 문서
    let res = { ok: false };
    try {
      connectKeyFromAuth();
      res = await recordLingoHistory({
        site: SITE,
        game: cfg.game,
        minutes: Math.max(1, Math.round(durationSec / 60)),
        score: Number(d.score) || 0,
        total,
        accuracy,
        wrongItems,
        at: new Date().toISOString(),
      });
    } catch (_) {}

    st.last = {
      at: new Date().toISOString(), game: cfg.game, kind: cfg.kind, site: SITE,
      score: Number(d.score) || 0, total, correct, accuracy, durationSec,
      history: res || { ok: false },
    };
    window.__lingo3dLast = st.last;
    try { window.dispatchEvent(new CustomEvent('lingo3d:complete', { detail: st.last })); } catch (_) {}
    showOverlayToast(`🏆 학습 이력에 기록했어요! (정확도 ${accuracy}%)`);
  } catch (_) {}
}

function bindGlobal() {
  if (st.bound) return;
  st.bound = true;
  window.addEventListener('message', (e) => {
    try {
      if (!st.open || !st.frame || e.source !== st.frame.contentWindow) return;
      const d = e.data;
      if (!d || typeof d !== 'object' || d.type !== 'LINGO_GAME_COMPLETE') return;
      onComplete(d);
    } catch (_) {}
  });
  window.addEventListener('hashchange', () => { if (st.open) closeLingo(); });
}

/** 🧩🌧️ 3D 오버레이로 링고 매치 · 워드 레인 열기 (이미 열려 있으면 게임만 바꾼다) */
export function openLingo(game = 'lingo-match') {
  ensureStyle();
  bindGlobal();
  const cfg = GAMES[game] ? game : 'lingo-match';
  if (!st.open) {
    const el = document.createElement('div');
    el.className = 'lg3d';
    el.id = 'lg3d-root';
    el.setAttribute('data-testid', 'lg3d-overlay');
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.innerHTML = `
      <div class="lg3d-bar">
        <span class="lg3d-ttl" data-testid="lg3d-title"></span>
        <button type="button" class="lg3d-btn" data-act="switch" data-testid="lg3d-switch" aria-label="다른 게임으로 바꾸기">🔁 다른 게임</button>
        <button type="button" class="lg3d-btn lg3d-x" data-act="close" data-testid="lg3d-close" aria-label="닫고 3D로 돌아가기">✕ 닫기</button>
      </div>
      <iframe class="lg3d-frame" data-testid="lg3d-frame" allow="autoplay; microphone; fullscreen"></iframe>
      <div class="lg3d-toast" data-testid="lg3d-reward" hidden></div>`;
    document.body.appendChild(el);
    st.el = el;
    st.frame = el.querySelector('iframe');
    st.open = true;
    document.documentElement.classList.add('lg3d-open');
    pause3dBgm();
    el.querySelector('[data-act="close"]').addEventListener('click', () => closeLingo());
    el.querySelector('[data-act="switch"]').addEventListener('click', () => {
      const cur = GAMES[st.game] || GAMES['lingo-match'];
      setGame(cur.other);
    });
  }
  setGame(cfg);
  return cfg;
}

/** ✕ 닫기 → 오버레이 제거 · 3D BGM 복원 · 3D 화면 그대로 */
export function closeLingo() {
  if (!st.open) return;
  try {
    if (st.frame) { st.frame.src = 'about:blank'; }
    if (st.el && st.el.parentNode) st.el.parentNode.removeChild(st.el);
  } catch (_) {}
  st.el = null; st.frame = null; st.open = false;
  document.documentElement.classList.remove('lg3d-open');
  clearTimeout(st.rewardTimer);
  restore3dBgm();
}

export function isLingoOpen() { return !!st.open; }
export function currentLingoGame() { return st.game; }

try {
  window.__lingo3d = {
    open: openLingo,
    close: closeLingo,
    isOpen: isLingoOpen,
    current: currentLingoGame,
    last: () => st.last,
    site: SITE,
  };
} catch (_) {}
