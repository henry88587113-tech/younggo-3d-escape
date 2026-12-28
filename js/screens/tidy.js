// 🧹 싹 정리 단어 퍼즐 (Tidy-Up Word Puzzle) — 정식 탑재판 (#/tidy)
// · 11방(부엌 · 편의점 · 여행 가방 · 학교·교실 · 마트 · 병원·약국 · 집·생활 · 카페·식당 · 교통·길찾기 · 감정·날씨 · 동사 시제) × 30세트 = 카드 360장
// · 규칙: 카드마다 정답 상자(분류)는 언제나 딱 1개 ("무조건 정답은 한개야 두개가 없어")
// · 소리: 카드마다 미리 만든 성우 음성 audio/tidy/{id}.mp3 (edge-tts · ₩0) + 무료 효과음
// · 첫 진입 '어떻게 하는지' 안내 카드 3단계(howto-card.js, data-testid="tutorial-skip") + HUD [?] 다시 보기
// · 7개국어 화면(상자·버튼·안내·결과) · 배우는 말은 세계별 고정(말문=한국어 / 영고=영어)
// · 쉬움↔도전 · 7칸 임시 트레이 · 상자 4/4 보너스 문장(30초·정답 1개) · 12/12 반짝 청소 → 복습 3문제 → 요약
// · 2026-12-28 tidy3: 쉬움 = 카운트업 시계(제한 없음) / 도전 = 60초 카운트다운 + 상단 진행 바(초록→주황→빨강) + 남은 시간 보너스 XP(1초=1XP) + 시간 종료 카드
// · 11방 탭 · 10세트까지 가로 스와이프 스크롤(선택 탭 자동 중앙) · 세트 버튼 ✓ · 결과 화면 [다음 세트 도전 →]
import { esc, getLang } from '../core/i18n.js';
import {
  TIDY_CONF, TIDY_CATS, TIDY_CAT_ORDER, TIDY_ROOMS, TIDY_TOTAL_SETS,
  tidyRoom, tidySet, tidyNextSet,
} from '../data/tidy-data.js?v=20261228-lingo1';
import { tt, tPick } from '../data/tidy-i18n.js?v=20261228-lingo1';
import { TIDY_ICON, TIDY_BG } from '../data/tidy-art.js?v=20261228-lingo1';
import { createTidyAudio } from '../core/tidy-audio.js?v=20261228-lingo1';
import { maybeShowHowTo, showHowTo, closeHowToCard, hasSeenHowTo } from '../core/howto-card.js?v=20261228-lingo1';

const HUB_URL = 'https://henry88587113-tech.github.io/playon-3d/#/';
const TRAY_MAX = 7;
const BONUS_MS = 30000;
// 2026-12-28 tidy3: 도전 모드는 60초 카운트다운 — 0초가 되면 시간 종료 카드(다시 도전 / 쉬움으로 연습)
const CHALLENGE_MS = 60000;
// 2026-12-27 tidybig: 3열 × 4행 (한 칸 120×76) — 초1·70대도 크게 보고 누르기 쉽게
//   · 아이콘 58 (버튼 68) · 이름표 13px · 선반 y = 165·241·318·394 (배경 7장도 같은 높이)
const POS12 = [
  { x: 60,  y: 130, s: 58 }, { x: 180, y: 130, s: 58 }, { x: 300, y: 130, s: 58 },
  { x: 60,  y: 206, s: 58 }, { x: 180, y: 206, s: 58 }, { x: 300, y: 206, s: 58 },
  { x: 60,  y: 283, s: 58 }, { x: 180, y: 283, s: 58 }, { x: 300, y: 283, s: 58 },
  { x: 60,  y: 359, s: 58 }, { x: 180, y: 359, s: 58 }, { x: 300, y: 359, s: 58 },
];
// 긴 이름표(바나나맛 우유·가르칠 거예요·triangle rice ball…)는 한 줄을 지키도록 글자만 살짝 줄인다
const TAG_MAX = 100;
const CHIP_MAX = 90;
function fitCls(word, base, max) {
  try {
    let cm = fitCls._m;
    if (cm === undefined) {
      const c = document.createElement('canvas');
      cm = (c.getContext && c.getContext('2d')) || null;
      fitCls._m = cm;
    }
    if (!cm) return '';
    const font = (px) => `900 ${px}px Pretendard, "Apple SD Gothic Neo", "Noto Sans CJK KR", "Noto Sans KR", "Malgun Gothic", "Segoe UI", system-ui, sans-serif`;
    cm.font = font(base);
    const w = cm.measureText(String(word)).width;
    if (w <= max) return '';
    if (w * ((base - 1.5) / base) <= max) return ' sm';
    return ' xs';
  } catch (_) { return ''; }
}
const tagCls = (word) => fitCls(word, 13, TAG_MAX);
const chipCls = (word) => fitCls(word, 12.5, CHIP_MAX);

const iconOf = (c) => TIDY_ICON[c.icon || c.id] || '';
const catName = (cat) => tPick(TIDY_CATS[cat].name);
const catIcon = (cat) => TIDY_ICON[TIDY_CATS[cat].icon] || '';
const escRe = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const hashStr = (str) => { let h = 0; for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0; return h; };
const shuffle = (a) => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fmtTime = (ms) => { const t = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
const fmtSecs = (s) => { const t = Math.max(0, Math.ceil(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; }; 

function loadDone() { try { return JSON.parse(localStorage.getItem(TIDY_CONF.progressKey) || '{}') || {}; } catch (_) { return {}; } }
function saveDone(map) { try { localStorage.setItem(TIDY_CONF.progressKey, JSON.stringify(map)); } catch (_) {} }

export function mountTidy(root, { rerender, query = {} } = {}) {
  let roomId = query.room;
  let setId = query.set;
  if (!roomId) {
    try {
      const last = JSON.parse(localStorage.getItem(TIDY_CONF.lastKey) || 'null');
      if (last && TIDY_ROOMS.some((r) => r.id === last.roomId)) { roomId = last.roomId; setId = last.setId; }
    } catch (_) {}
  }
  let room = tidyRoom(roomId);
  let set = tidySet(room.id, setId);
  let cards = set.cards;
  let itemMap = {};
  cards.forEach((c) => { itemMap[c.id] = c; });
  const cats = TIDY_CAT_ORDER[room.id];
  const isVerbs = room.kind === 'verbs';
  const lang = getLang();
  try { localStorage.setItem(TIDY_CONF.lastKey, JSON.stringify({ roomId: room.id, setId: set.id })); } catch (_) {}

  const audio = createTidyAudio({
    base: TIDY_CONF.audioBase, speechLang: TIDY_CONF.speechLang,
    muted: (() => { try { return localStorage.getItem(TIDY_CONF.soundKey) === '1'; } catch (_) { return false; } })(),
  });

  root.innerHTML = `
  <div class="td-page" data-testid="tidy-page" data-room="${esc(room.id)}" data-set="${esc(set.id)}" data-lang="${esc(lang)}">
    <div class="sal-top td-topbar">
      <button type="button" class="sal-topbtn sal-home" id="td-home" data-testid="tidy-home">${esc(tt('td.home'))}</button>
      <a class="sal-topbtn hide-sm" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="sal-title">🧹 ${esc(tt('td.title'))}</span>
      <span class="sal-spacer"></span>
      <span class="sal-pill" id="td-done-pill" data-testid="tidy-done-pill"></span>
    </div>
    <div class="td-body">
      <aside class="td-tabs" aria-label="${esc(tt('td.roomAria'))}">
        <div class="td-scroll td-rooms-wrap" id="td-rooms-wrap">
          <div class="td-rooms" id="td-rooms" role="tablist" data-testid="room-tabs"></div>
        </div>
        <div class="td-scroll td-sets-wrap" id="td-sets-wrap">
          <div class="td-sets" id="td-sets" role="tablist" aria-label="${esc(tt('td.setAria'))}" data-testid="set-tabs"></div>
        </div>
      </aside>
      <div class="td-stage">
        <main class="td-cabinet" id="td-cabinet" aria-live="off">
          <header class="td-hud">
            <div class="td-hud-row1">
              <h1 class="td-title" id="td-title">🧹 ${esc(tt('td.title'))}</h1>
            </div>
            <div class="td-hud-row2">
              <span class="td-room-chip" id="td-room-chip" data-testid="tidy-room-chip">${esc(room.emoji)} ${esc(tt('td.room.' + room.id))} · ${esc(tt('td.setN', { n: set.id }))}</span>
              <div class="td-hud-mini">
                <button type="button" class="td-icon-btn" id="td-help" data-testid="help-btn" aria-label="${esc(tt('td.help'))}">?</button>
                <button type="button" class="td-icon-btn" id="td-sound" data-testid="sound-btn" aria-label="sound">🔊</button>
              </div>
              <div class="td-seg" role="group" aria-label="${esc(tt('td.modeAria'))}">
                <button type="button" class="td-seg-btn" id="td-easy" data-testid="mode-easy">${esc(tt('td.easy'))}</button>
                <button type="button" class="td-seg-btn" id="td-hard" data-testid="mode-hard">${esc(tt('td.hard'))}</button>
              </div>
            </div>
          </header>
          <div class="td-powerbar easy" id="td-powerbar" data-testid="timer-bar" data-level="green">
            <span class="td-timer" id="td-timer" data-testid="top-timer">⏱ 0:00</span>
            <div class="td-progress" id="td-progress" role="progressbar" aria-valuemin="0" aria-valuemax="60" aria-valuenow="60" data-testid="timer-progress"><i id="td-progress-fill"></i></div>
            <span class="td-stat td-pb-stat" id="td-stat-combo" data-testid="stat-combo">🔥 x0</span>
            <span class="td-stat td-pb-stat" id="td-stat-prog" data-testid="stat-progress">0/12</span>
          </div>
          <section class="td-boxes" id="td-boxes" data-testid="boxes"></section>
          <section class="td-tray-wrap" id="td-tray-wrap">
            <div class="td-tray-head"><span class="td-tray-title" id="td-tray-label" data-testid="tray-label"></span><span class="td-tray-num" id="td-tray-num" data-testid="tray-count">0/7</span></div>
            <div class="td-tray" id="td-tray" data-testid="tray"></div>
          </section>
          <section class="td-scene-fit" id="td-scene-fit">
            <div class="td-scene" id="td-scene" data-testid="scene">
              <div class="td-bg" id="td-bg"></div>
              <div class="td-items" id="td-items" data-testid="scene-items"></div>
              <div class="td-clean-fx" id="td-clean-fx"></div>
              <div class="td-clean-banner" id="td-clean-banner"></div>
            </div>
          </section>
          <section class="td-flash-dock" id="td-flash" data-testid="flashcard"></section>
          <footer class="td-status">
            <div class="td-hint" id="td-hint" data-testid="hint" aria-live="polite"></div>
          </footer>
        </main>
      </div>
    </div>
    <div class="td-overlay" id="td-modal-overlay" data-testid="modal-overlay">
      <div class="td-panel td-modal-panel" id="td-modal" role="dialog" aria-modal="true"></div>
    </div>
  </div>`;

  const q = (sel) => root.querySelector(sel);
  const elBoxes = q('#td-boxes'), elTray = q('#td-tray'), elTrayWrap = q('#td-tray-wrap'), elTrayLabel = q('#td-tray-label'), elTrayNum = q('#td-tray-num');
  const elSceneFit = q('#td-scene-fit'), elScene = q('#td-scene'), elItems = q('#td-items'), elBg = q('#td-bg');
  const elFlash = q('#td-flash'), elHint = q('#td-hint'), elCombo = q('#td-stat-combo'), elProg = q('#td-stat-prog');
  const elPowerbar = q('#td-powerbar'), elTimer = q('#td-timer'), elProgress = q('#td-progress'), elProgressFill = q('#td-progress-fill');
  const elCabinet = q('#td-cabinet'), elCleanFx = q('#td-clean-fx'), elCleanBanner = q('#td-clean-banner');
  const elRooms = q('#td-rooms'), elSets = q('#td-sets'), elRoomsWrap = q('#td-rooms-wrap'), elSetsWrap = q('#td-sets-wrap'), elDonePill = q('#td-done-pill'), elTitle = q('#td-title'), elChip = q('#td-room-chip');
  const elModalOverlay = q('#td-modal-overlay'), elModal = q('#td-modal');
  const elSound = q('#td-sound'), elEasy = q('#td-easy'), elHard = q('#td-hard'), elHelp = q('#td-help');

  let state = freshState();
  let lastTick = performance.now();
  let howtoOpen = false;
  let cancelled = false;

  /* ============================================================
     STATE
     ============================================================ */
  function freshState() {
    const items = {};
    cards.forEach((c) => { items[c.id] = { flag: false, peek: false, placed: false, tray: false }; });
    const boxes = {};
    cats.forEach((c) => { boxes[c] = []; });
    return { phase: 'playing', busy: false, selected: null, items, boxes, tray: [], combo: 0, maxCombo: 0, xp: 0, timeMs: 0, timeLeft: CHALLENGE_MS, timeBonusXp: 0, hint: { type: 'default', args: [] }, bonus: null, review: null, mode: 'easy', finished: false };
  }
  const placedCount = () => cards.filter((c) => state.items[c.id].placed).length;
  const allPlaced = () => cards.every((c) => state.items[c.id].placed);
  const boxElOf = (cat) => elBoxes.querySelector(`.td-box[data-cat="${cat}"]`);
  const itemElFor = (id) => elItems.querySelector(`.td-item[data-id="${id}"]`);
  const traySlotFor = (id) => elTray.querySelector(`.td-slot[data-tray-id="${id}"]`);
  const wordOf = (id) => itemMap[id].word;
  const fullText = (id) => `${itemMap[id].word}. ${itemMap[id].ex}`;

  /* ============================================================
     RENDER
     ============================================================ */
  function fitScene() {
    const w = elSceneFit.clientWidth, h = elSceneFit.clientHeight;
    if (!w || !h) return;
    const s = Math.min(w / 360, h / 430);
    elScene.style.transform = `scale(${s.toFixed(4)})`;
  }
  function updateScrollHint(wrap, box) {
    if (!wrap || !box) return;
    const max = box.scrollWidth - box.clientWidth;
    wrap.classList.toggle('more-left', box.scrollLeft > 4);
    wrap.classList.toggle('more-right', max > 4 && box.scrollLeft < max - 4);
  }
  function centerActiveTab(box, wrap, sel) {
    if (!box) return;
    const btn = box.querySelector(sel);
    if (btn) {
      const cw = box.clientWidth;
      const left = btn.offsetLeft - (cw - btn.offsetWidth) / 2;
      const max = Math.max(0, box.scrollWidth - cw);
      box.scrollLeft = Math.max(0, Math.min(max, left));
    }
    updateScrollHint(wrap, box);
  }
  function centerTabs() {
    centerActiveTab(elRooms, elRoomsWrap, '.td-room-btn.on');
    centerActiveTab(elSets, elSetsWrap, '.td-set-btn.on');
  }
  function renderTabs() {
    const done = loadDone();
    elRooms.innerHTML = TIDY_ROOMS.map((r) => {
      const dn = r.sets.filter((s) => done[r.id + ':' + s.id]).length;
      const on = r.id === room.id;
      const all = dn === r.sets.length;
      return `<button type="button" class="td-room-btn${on ? ' on' : ''}${all ? ' all' : ''}" data-room="${r.id}" data-testid="room-tab-${r.id}" role="tab" aria-selected="${on}">
        <span class="td-room-emoji" aria-hidden="true">${r.emoji}</span>
        <span class="td-room-txt"><b>${esc(tt('td.roomShort.' + r.id))}</b><i>${dn}/${r.sets.length}${all ? ' ✓' : ''}</i></span>
      </button>`;
    }).join('');
    elSets.innerHTML = room.sets.map((s) => {
      const on = s.id === set.id;
      const dn = !!done[room.id + ':' + s.id];
      return `<button type="button" class="td-set-btn${on ? ' on' : ''}${dn ? ' done' : ''}" data-set="${s.id}" data-testid="set-tab-${s.id}" role="tab" aria-selected="${on}">${esc(tt('td.setN', { n: s.id }))}${dn ? `<span class="td-set-ok" data-testid="set-done-${s.id}">✓</span>` : ''}</button>`;
    }).join('');
    const n = Object.keys(done).filter((k) => done[k]).length;
    elDonePill.textContent = tt('td.donePill', { n: Math.min(n, TIDY_TOTAL_SETS), t: TIDY_TOTAL_SETS });
    requestAnimationFrame(centerTabs);
  }
  function renderBoxes() {
    elBoxes.innerHTML = cats.map((cat) => {
      const c = TIDY_CATS[cat];
      const got = state.boxes[cat];
      const minis = [0, 1, 2, 3].map((i) => (got[i] ? `<span class="td-mini">${iconOf(itemMap[got[i]])}</span>` : '<span class="td-mini td-empty-mini"></span>')).join('');
      const done = got.length === 4;
      return `<button type="button" class="td-box ${c.cls}${done ? ' done' : ''}" data-cat="${cat}" data-testid="box-${cat}" aria-label="${esc(catName(cat))} ${got.length}/4">
        <span class="td-box-inner">
          <span class="td-box-top"><span class="td-box-ico">${catIcon(cat)}</span><span class="td-box-name">${esc(catName(cat))}</span></span>
          <span class="td-box-count" data-testid="box-count">${got.length}/4</span>
          <span class="td-box-minis">${minis}</span>
        </span>
      </button>`;
    }).join('');
  }
  function renderTray() {
    const full = state.tray.length >= TRAY_MAX;
    elTrayWrap.classList.toggle('full', full);
    elTrayLabel.textContent = full ? tt('td.trayFull') : tt('td.tray');
    elTrayNum.textContent = `${state.tray.length}/${TRAY_MAX}`;
    let html = '';
    for (let i = 0; i < TRAY_MAX; i++) {
      const id = state.tray[i];
      if (id) {
        const sel = state.selected && state.selected.from === 'tray' && state.selected.id === id;
        html += `<button type="button" class="td-slot filled${sel ? ' sel' : ''}" data-idx="${i}" data-tray-id="${id}" data-testid="tray-slot" aria-label="${esc(wordOf(id))}"><span class="td-slot-ic">${iconOf(itemMap[id])}</span><span class="td-slot-warn">!</span></button>`;
      } else {
        html += '<button type="button" class="td-slot empty" disabled aria-hidden="true" data-testid="tray-slot-empty"></button>';
      }
    }
    elTray.innerHTML = html;
  }
  function renderItems() {
    let html = '';
    cards.forEach((c, i) => {
      const it = state.items[c.id];
      if (it.placed || it.tray) return;
      const P = POS12[i];
      const sel = state.selected && state.selected.from === 'scene' && state.selected.id === c.id;
      const BS = P.s + 10;
      const bd = ((hashStr(c.id) % 17) / 10).toFixed(1);
      html += `<button type="button" class="td-item${sel ? ' sel' : ''}" data-id="${c.id}" data-testid="item-${c.id}" style="left:${P.x - BS / 2}px;top:${P.y - BS / 2}px;width:${BS}px;height:${BS}px;--rot:${P.r || 0}deg;--bd:${bd}s" aria-label="${esc(c.word)}">
        <span class="td-art">${iconOf(c)}</span>
        <span class="td-tag${tagCls(c.word)}">${esc(c.word)}</span>
      </button>`;
    });
    elItems.innerHTML = html;
  }
  function renderFlashcard() {
    const sel = state.selected;
    if (!sel) {
      elFlash.innerHTML = `<div class="td-flash-idle" data-testid="flashcard-idle">${esc(tt('td.idleCard'))}</div>`;
      return;
    }
    const c = itemMap[sel.id];
    const ch = state.mode === 'challenge';
    const peek = state.items[sel.id].peek;
    if (ch && !peek) {
      elFlash.innerHTML = `<div class="td-flash" data-testid="flashcard-active" data-id="${c.id}">
        <div class="td-flash-ico">${iconOf(c)}</div>
        <div class="td-flash-txt"><div class="td-flash-top"><span class="td-flash-word">???</span></div><div class="td-flash-ex">${esc(tt('td.challengeCard'))}</div></div>
        <button type="button" class="td-flash-peek" data-testid="peek-btn">${esc(tt('td.peekBtn'))}</button>
        <button type="button" class="td-flash-speak" data-testid="flash-speak" aria-label="replay">🔊</button>
      </div>`;
    } else {
      elFlash.innerHTML = `<div class="td-flash" data-testid="flashcard-active" data-id="${c.id}">
        <div class="td-flash-ico">${iconOf(c)}</div>
        <div class="td-flash-txt">
          <div class="td-flash-top"><span class="td-flash-word" data-testid="flash-word">${esc(c.word)}</span><span class="td-flash-other" data-testid="flash-gloss">${esc(c.gloss)}</span>${ch ? `<span class="td-flash-note">${esc(tt('td.peekUsed'))}</span>` : ''}</div>
          <div class="td-flash-ex">${esc(c.ex)}</div>
        </div>
        <button type="button" class="td-flash-speak" data-testid="flash-speak" aria-label="replay">🔊</button>
      </div>`;
    }
  }
  function hintText() {
    const h = state.hint || { type: 'default', args: [] };
    switch (h.type) {
      case 'pick': return tt('td.hintPick');
      case 'placed': return tt('td.hintPlaced', { w: wordOf(h.args[0]) });
      case 'rescue': return tt('td.hintRescue', { w: wordOf(h.args[0]) });
      case 'wrong': return tt('td.hintWrong', { w: wordOf(h.args[0]), c: catName(h.args[1]) });
      case 'trayfull': return tt('td.hintTrayFull');
      default: return tt('td.hintDefault');
    }
  }
  function renderHint() {
    elHint.textContent = hintText();
    elHint.classList.toggle('warn', state.hint.type === 'wrong' || state.hint.type === 'trayfull' || state.hint.type === 'pick');
    elHint.classList.toggle('good', state.hint.type === 'placed' || state.hint.type === 'rescue');
  }
  function updateClock() {
    const ch = state.mode === 'challenge';
    if (ch) {
      const sec = Math.max(0, Math.ceil(state.timeLeft / 1000));
      elTimer.textContent = '⏱ ' + fmtSecs(sec);
      elTimer.classList.toggle('low', sec <= 10 && state.phase === 'playing');
      const ratio = Math.max(0, Math.min(1, state.timeLeft / CHALLENGE_MS));
      elProgressFill.style.width = (ratio * 100).toFixed(1) + '%';
      elPowerbar.dataset.level = ratio > 0.5 ? 'green' : ratio > 0.25 ? 'orange' : 'red';
      elProgress.setAttribute('aria-valuenow', String(sec));
      elProgress.setAttribute('aria-valuetext', sec + 's');
    } else {
      elTimer.textContent = '⏱ ' + fmtTime(state.timeMs);
      elTimer.classList.remove('low');
      elProgressFill.style.width = '100%';
      elPowerbar.dataset.level = 'green';
    }
    elPowerbar.classList.toggle('easy', !ch);
    elPowerbar.classList.toggle('hard', ch);
    elPowerbar.setAttribute('aria-label', ch ? tt('td.timerHardAria') : tt('td.timerEasyAria'));
  }
  function renderStatus() {
    updateClock();
    elCombo.textContent = '🔥 x' + state.combo;
    elProg.textContent = placedCount() + '/' + cards.length;
    renderHint();
  }
  function renderHeaderBits() {
    elTitle.textContent = '🧹 ' + tt('td.title');
    elChip.textContent = `${room.emoji} ${tt('td.room.' + room.id)} · ${tt('td.setN', { n: set.id })}`;
    elEasy.textContent = tt('td.easy'); elHard.textContent = tt('td.hard');
    elEasy.classList.toggle('active', state.mode === 'easy'); elHard.classList.toggle('active', state.mode === 'challenge');
    elEasy.setAttribute('aria-pressed', String(state.mode === 'easy')); elHard.setAttribute('aria-pressed', String(state.mode === 'challenge'));
    elSound.textContent = audio.isMuted() ? '🔇' : '🔊';
    elSound.setAttribute('aria-label', audio.isMuted() ? tt('td.soundOffAria') : tt('td.soundOnAria'));
    elHelp.setAttribute('aria-label', tt('td.help'));
  }
  function renderModal() {
    const open = ['bonus', 'review', 'done', 'timeup'].includes(state.phase);
    if (state.phase === 'bonus' && state.bonus) elModal.innerHTML = bonusHTML();
    else if (state.phase === 'review' && state.review) elModal.innerHTML = reviewHTML();
    else if (state.phase === 'done') elModal.innerHTML = summaryHTML();
    else if (state.phase === 'timeup') elModal.innerHTML = timeUpHTML();
    else elModal.innerHTML = '';
    elModalOverlay.classList.toggle('show', open);
    if (open) elModal.scrollTop = 0;
  }
  function renderAll() {
    renderHeaderBits();
    renderTabs(); renderBoxes(); renderTray(); renderItems(); renderFlashcard(); renderStatus();
    elCleanBanner.textContent = tt('td.cleanBanner');
    renderModal();
    fitScene();
  }

  /* ============================================================
     MODAL: BONUS — 상자 4/4 짝꿍 문장 보너스 (30초 · 정답 1개)
     ============================================================ */
  function bonusHTML() {
    const B = state.bonus; const BQ = set.bonus[B.cat]; const c = TIDY_CATS[B.cat];
    const answered = B.chosen !== null;
    const secs = Math.max(0, Math.ceil(B.left / 1000));
    const sentence = esc(BQ.q).replace('___', '<span class="td-blank">?</span>');
    const opts = B.order.map((ci) => {
      const txt = BQ.opts[ci];
      let cls = 'td-opt';
      if (answered) { if (ci === 0) cls += ' right'; else if (B.chosen === ci) cls += ' wrong'; }
      return `<button type="button" class="${cls}" data-bonus-opt="${ci}" data-testid="bonus-option" data-correct="${ci === 0 ? 1 : 0}" ${answered ? 'disabled' : ''}>${esc(txt)}</button>`;
    }).join('');
    let fb = '';
    if (answered) {
      if (B.correct) {
        const trayId = state.tray[0];
        const rewardTxt = trayId ? tt('td.bonusRewardTray', { w: wordOf(trayId), c: catName(itemMap[trayId].cat) }) : tt('td.bonusRewardXp');
        fb = `<div class="td-fb right" data-testid="bonus-feedback"><b>${esc(tt('td.bonusRight'))}</b><br>${esc(BQ.full)}<br><span class="td-fb-reward">+20 XP · ${esc(rewardTxt)}</span></div>
        <button type="button" class="td-btn primary big" data-testid="bonus-continue">${esc(tt('td.bonusContinue'))}</button>`;
      } else {
        fb = `<div class="td-fb wrong" data-testid="bonus-feedback"><b>${esc(B.timedOut ? tt('td.bonusTimeout') : tt('td.bonusWrong'))}</b> <u>${esc(BQ.ans)}</u><br>${esc(BQ.full)}</div>
        <button type="button" class="td-btn primary big" data-testid="bonus-continue">${esc(tt('td.bonusContinue'))}</button>`;
      }
    }
    return `<div class="td-modal bonus ${c.cls}" data-testid="bonus-quiz" data-cat="${B.cat}">
      <div class="td-modal-top">
        <span class="td-bonus-pill">${catIcon(B.cat)}${esc(catName(B.cat))} 4/4 ✓</span>
        <h2>${esc(tt('td.bonusTitle'))}</h2>
        <p class="td-modal-sub">${esc(tt('td.bonusSub', { c: catName(B.cat) }))}</p>
      </div>
      ${answered ? '' : `<div class="td-bonus-timer"><div class="td-tbar"><i id="td-bonus-bar" style="width:${(Math.max(0, B.left) / BONUS_MS * 100).toFixed(1)}%"></i></div><span class="td-tsec" id="td-bonus-secs" data-testid="bonus-secs">${secs}s</span></div>`}
      <div class="td-bonus-sentence" data-testid="bonus-sentence">${sentence}</div>
      <div class="td-opts" data-testid="bonus-opts">${opts}</div>
      ${fb}
    </div>`;
  }

  /* ============================================================
     MODAL: REVIEW — 틀린 것 우선 복습 3문제
     ============================================================ */
  function reviewHTML() {
    const R = state.review; const qq = R.list[R.i]; const c = itemMap[qq.id];
    const answered = R.chosen !== null;
    const opts = qq.options.map((o) => {
      let cls = 'td-opt';
      if (answered) { if (o.id === qq.id) cls += ' right'; else if (R.chosen === o.id) cls += ' wrong'; }
      return `<button type="button" class="${cls}" data-review-opt="${o.id}" data-testid="review-option" data-correct="${o.id === qq.id ? 1 : 0}" data-id="${o.id}" ${answered ? 'disabled' : ''}>${esc(o.text)}</button>`;
    }).join('');
    let fb = '';
    if (answered) {
      fb = `<div class="td-fb ${R.correct ? 'right' : 'wrong'}" data-testid="review-feedback">
        <b>${esc(R.correct ? tt('td.reviewRight') : tt('td.reviewWrong'))}</b>
        <div class="td-fb-word">${esc(c.word)} · ${esc(c.gloss)}</div>
        <div class="td-fb-ex">${esc(c.ex)}</div>
      </div>`;
    }
    const art = isVerbs
      ? `<div class="td-q-verbs"><div class="td-q-ico ${TIDY_CATS[c.cat].cls}">${iconOf(c)}</div><div class="td-q-clue" data-testid="review-clue">${esc(qq.clue).replace('___', '<span class="td-blank">?</span>')}</div></div>`
      : `<div class="td-q-art"><div class="td-q-ico ${TIDY_CATS[c.cat].cls}">${iconOf(c)}</div><button type="button" class="td-flash-speak" data-testid="review-speak" aria-label="${esc(tt('td.reviewSpeakAria'))}">🔊</button></div>`;
    return `<div class="td-modal review" data-testid="review-quiz" data-qid="${qq.id}">
      <div class="td-q-head">
        <span class="td-q-prog" data-testid="review-progress">${esc(tt('td.reviewProg', { i: R.i + 1, n: R.list.length }))}</span>
        <span class="td-q-note">${esc(R.hadFlagged ? tt('td.reviewSubFlag') : tt('td.reviewSubPlain'))}</span>
      </div>
      <h2>${esc(isVerbs ? tt('td.reviewQV') : tt('td.reviewQ'))}</h2>
      ${art}
      <div class="td-opts grid2" data-testid="review-opts">${opts}</div>
      ${fb}
      ${answered ? `<button type="button" class="td-btn primary big" data-testid="review-next">${esc(R.i < R.list.length - 1 ? tt('td.reviewNext') : tt('td.reviewFinish'))}</button>` : ''}
    </div>`;
  }

  /* ============================================================
     MODAL: TIME UP — 도전 모드 60초 종료 카드 (다시 도전 / 쉬움으로 연습)
     ============================================================ */
  function timeUpHTML() {
    const done = placedCount();
    return `<div class="td-modal timeup" data-testid="timeup-card">
      <div class="td-modal-top">
        <div class="td-timeup-ico">⏰</div>
        <h2>${esc(tt('td.timeUpTitle'))}</h2>
        <p class="td-modal-sub">${esc(tt('td.timeUpSub'))}</p>
        <div class="td-timeup-prog" data-testid="timeup-progress">${esc(tt('td.timeUpProg', { n: done, t: cards.length }))}</div>
      </div>
      <div class="td-timeup-actions">
        <button type="button" class="td-btn primary big" data-testid="timeup-retry">${esc(tt('td.tryAgain'))}</button>
        <button type="button" class="td-btn ghost" data-testid="timeup-easy">${esc(tt('td.practiceEasy'))}</button>
      </div>
    </div>`;
  }

  /* ============================================================
     MODAL: SUMMARY — 12장 요약 + 다음 세트 도전
     ============================================================ */
  function summaryHTML() {
    const flagged = cards.filter((c) => state.items[c.id].flag);
    const chips = cards.map((c) => {
      const f = state.items[c.id].flag;
      return `<div class="td-wchip ${f ? 'again' : 'done'}" data-testid="word-chip" data-id="${c.id}" data-flag="${f ? 1 : 0}">
        <span class="td-wchip-ico">${iconOf(c)}</span>
        <span class="td-wchip-txt"><b class="${chipCls(c.word).trim()}">${esc(c.word)}</b><i>${esc(c.gloss)}</i></span>
        <span class="td-wchip-mark">${f ? esc(tt('td.flagAgain')) : '✓'}</span>
      </div>`;
    }).join('');
    const rightCount = state.review ? state.review.results.filter(Boolean).length : 0;
    const totalQ = state.review ? state.review.list.length : 3;
    const nx = tidyNextSet(room.id, set.id);
    const nextRow = nx
      ? `<button type="button" class="td-next-btn" id="td-next-set" data-testid="next-set" data-next-room="${nx.roomId}" data-next-set="${nx.setId}">
          <span class="td-next-main">${esc(tt('td.nextSet'))}</span>
          <span class="td-next-sub">${esc(tt('td.nextSetName', { room: tt('td.room.' + nx.roomId), set: tt('td.setN', { n: nx.setId }) }))}</span>
        </button>`
      : `<p class="td-all-done" data-testid="all-done-note">${esc(tt('td.allDoneNote'))}</p>`;
    return `<div class="td-modal summary" data-testid="summary">
      <div class="td-sum-hero">
        <div class="td-sum-star">🌟</div>
        <h2>${esc(tt('td.sumTitle'))}</h2>
        <p>${esc(tt('td.sumSub', { room: tt('td.room.' + room.id), set: tt('td.setN', { n: set.id }) }))}</p>
      </div>
      <div class="td-sum-stats">
        <div class="td-stat-card"><span>${esc(tt('td.statTime'))}</span><b data-testid="sum-time">${fmtTime(state.timeMs)}</b></div>
        <div class="td-stat-card"><span>${esc(tt('td.statCombo'))}</span><b data-testid="sum-combo">x${state.maxCombo}</b></div>
        <div class="td-stat-card"><span>${esc(tt('td.statReview'))}</span><b data-testid="sum-review">${rightCount}/${totalQ}</b></div>
      </div>
      <div class="td-sum-xp" data-testid="sum-xp"><span>${esc(tt('td.statXp'))}</span><b>+${state.xp} XP</b></div>
      ${state.timeBonusXp > 0 ? `<div class="td-timebonus" data-testid="sum-timebonus"><span>${esc(tt('td.timeBonus'))}</span><b>+${state.timeBonusXp} XP</b></div>` : ''}
      <div class="td-words-box">
        <div class="td-words-head"><span>${esc(tt('td.wordsTitle'))}</span><button type="button" class="td-btn small" data-testid="listen-all">${esc(tt('td.listenAll'))}</button></div>
        <div class="td-word-grid" data-testid="word-list">${chips}</div>
        <p class="td-words-note">${esc(flagged.length ? tt('td.wordsNoteFlag', { n: flagged.length }) : tt('td.wordsNoteAll'))}</p>
      </div>
      <div class="td-next-box">
        <div class="td-nr-title">${esc(tt('td.nextSetLabel'))}</div>
        ${nextRow}
      </div>
      <div class="td-sum-actions">
        <button type="button" class="td-btn ghost" data-testid="restart">${esc(tt('td.restart'))}</button>
        <button type="button" class="td-btn ghost" data-testid="summary-home">${esc(tt('td.home'))}</button>
      </div>
    </div>`;
  }

  /* ============================================================
     FLY / POP ANIMATIONS
     ============================================================ */
  function flyTo(srcEl, targetEl, scale = 0.5, spin = 0) {
    return new Promise((res) => {
      if (!srcEl || !targetEl) { res(); return; }
      let a, b;
      try { a = srcEl.getBoundingClientRect(); b = targetEl.getBoundingClientRect(); } catch (_) { res(); return; }
      if (!a.width || !b.width) { res(); return; }
      let clone;
      try {
        clone = srcEl.cloneNode(true);
        const rotVar = srcEl.style.getPropertyValue('--rot') || '0deg';
        clone.className = 'td-flyer';
        clone.removeAttribute('data-testid');
        clone.querySelectorAll('[data-testid]').forEach((n) => n.removeAttribute('data-testid'));
        clone.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;margin:0;padding:0;border:0;background:none;z-index:400;pointer-events:none;transform:none;--rot:${rotVar};`;
        document.body.appendChild(clone);
        const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
        const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
        const mid = (1 + scale) / 2 + 0.06;
        const anim = clone.animate([
          { transform: 'translate(0px,0px) scale(1) rotate(0deg)' },
          { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 26}px) scale(${mid}) rotate(${spin - 9}deg)`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(${scale}) rotate(${spin}deg)` },
        ], { duration: 420, easing: 'cubic-bezier(.34,.9,.4,1)', fill: 'forwards' });
        let finished = false;
        const done = () => { if (finished) return; finished = true; try { clone.remove(); } catch (_) {} res(); };
        anim.onfinish = done; anim.oncancel = done;
        setTimeout(done, 1000);
      } catch (_) { try { clone && clone.remove(); } catch (_) {} res(); }
    });
  }
  function floatPop(text, anchorEl, cls = '') {
    try {
      const r = anchorEl.getBoundingClientRect();
      const node = document.createElement('div');
      node.className = 'td-pop ' + cls;
      node.textContent = text;
      node.style.left = (r.left + r.width / 2) + 'px';
      node.style.top = (r.top + 4) + 'px';
      document.body.appendChild(node);
      setTimeout(() => { try { node.remove(); } catch (_) {} }, 980);
    } catch (_) {}
  }
  function burstAt(target) {
    try {
      const r = target.getBoundingClientRect();
      const colors = ['#FFC93C', '#FF9B3D', '#58B368', '#4BA3D3', '#FFD84A', '#FF8575'];
      for (let i = 0; i < 6; i++) {
        const s = document.createElement('span');
        s.className = 'td-burst';
        const ang = (Math.PI * 2 / 6) * i + Math.random() * 0.5;
        const dist = 24 + Math.random() * 20;
        s.style.left = (r.left + r.width / 2) + 'px';
        s.style.top = (r.top + r.height / 2) + 'px';
        s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
        s.style.setProperty('--dy', (Math.sin(ang) * dist).toFixed(1) + 'px');
        s.style.background = colors[i % colors.length];
        document.body.appendChild(s);
        setTimeout(() => { try { s.remove(); } catch (_) {} }, 640);
      }
    } catch (_) {}
  }

  /* ============================================================
     GAME FLOW
     ============================================================ */
  function setHint(type, args) { state.hint = { type: type || 'default', args: args || [] }; renderHint(); }

  function selectItem(id, from) {
    if (state.phase !== 'playing' || howtoOpen || state.busy) return;
    if (from === 'tray' && !state.tray.includes(id)) return;
    if (from === 'scene' && (state.items[id].placed || state.items[id].tray)) return;
    state.selected = { id, from };
    audio.sfx.pop();
    audio.unlock();
    audio.play(id, fullText(id));
    renderItems(); renderTray(); renderFlashcard();
  }
  function deselect() { state.selected = null; renderItems(); renderTray(); renderFlashcard(); }

  async function onBoxTap(cat) {
    if (state.phase !== 'playing' || howtoOpen || state.busy) return;
    const boxEl = boxElOf(cat);
    if (!state.selected) {
      setHint('pick'); audio.sfx.boop();
      if (boxEl) { boxEl.classList.remove('shake'); void boxEl.offsetWidth; boxEl.classList.add('shake'); setTimeout(() => boxEl.classList.remove('shake'), 460); }
      return;
    }
    const { id, from } = state.selected;
    if (itemMap[id].cat === cat) await placeItem(id, cat, from, from === 'tray');
    else await wrongItem(id, cat, from);
  }

  async function placeItem(id, cat, from, rescue) {
    const boxElBefore = boxElOf(cat);
    const srcEl = from === 'tray' ? traySlotFor(id) : itemElFor(id);
    state.busy = true;
    state.selected = null;
    if (from === 'tray') { state.tray = state.tray.filter((x) => x !== id); state.items[id].tray = false; }
    state.items[id].placed = true;
    state.boxes[cat].push(id);
    state.combo += 1;
    state.maxCombo = Math.max(state.maxCombo, state.combo);
    const xp = rescue ? 5 : 10;
    state.xp += xp;
    state.hint = { type: rescue ? 'rescue' : 'placed', args: [id] };
    audio.sfx.snap();
    const spin = Math.random() * 28 - 14;
    const fly = flyTo(srcEl, boxElBefore, 0.42, spin);
    renderItems(); renderTray(); renderBoxes(); renderFlashcard(); renderStatus();
    const boxNow = boxElOf(cat);
    if (boxNow) { boxNow.classList.add('pop'); setTimeout(() => { if (boxNow.isConnected) boxNow.classList.remove('pop'); }, 360); }
    burstAt(boxNow || boxElBefore);
    floatPop(state.combo >= 3 ? `+${xp} XP · 🔥x${state.combo}` : `+${xp} XP`, boxNow || boxElBefore, state.combo >= 3 ? 'combo' : '');
    await fly;
    if (state.boxes[cat].length === 4) {
      const boxDone = boxElOf(cat);
      if (boxDone) { boxDone.classList.remove('pop'); boxDone.classList.add('done'); }
      audio.sfx.chime();
      await wait(620);
      state.busy = false;
      openBonus(cat);
      return;
    }
    state.busy = false;
  }

  async function wrongItem(id, cat, from) {
    const boxEl = boxElOf(cat);
    state.busy = true;
    audio.sfx.wrong();
    state.combo = 0;
    state.items[id].flag = true;
    if (boxEl) {
      boxEl.classList.remove('shake'); void boxEl.offsetWidth; boxEl.classList.add('shake');
      setTimeout(() => { if (boxEl.isConnected) boxEl.classList.remove('shake'); }, 480);
      floatPop('✗', boxEl, 'warn');
    }
    if (from === 'tray') {
      setHint('wrong', [id, itemMap[id].cat]);
      state.selected = null;
      renderTray(); renderFlashcard(); renderItems(); renderStatus();
      await wait(120);
      state.busy = false;
      return;
    }
    if (state.tray.length >= TRAY_MAX) {
      setHint('trayfull');
      elTray.classList.remove('shake'); void elTray.offsetWidth; elTray.classList.add('shake');
      setTimeout(() => elTray.classList.remove('shake'), 480);
      state.selected = null;
      renderFlashcard(); renderItems(); renderStatus();
      await wait(120);
      state.busy = false;
      return;
    }
    const slotIdx = state.tray.length;
    const slotEl = elTray.querySelectorAll('.td-slot')[slotIdx];
    const srcEl = itemElFor(id);
    const fly = flyTo(srcEl, slotEl, 0.68, 0);
    state.tray.push(id);
    state.items[id].tray = true;
    state.selected = null;
    state.hint = { type: 'wrong', args: [id, itemMap[id].cat] };
    renderItems(); renderTray(); renderFlashcard(); renderStatus();
    await fly;
    const slotNow = elTray.querySelectorAll('.td-slot')[slotIdx];
    if (slotNow) { slotNow.classList.add('landed'); setTimeout(() => { if (slotNow.isConnected) slotNow.classList.remove('landed'); }, 480); }
    state.busy = false;
  }

  function onTrayTap(idx) {
    if (state.phase !== 'playing' || howtoOpen || state.busy) return;
    const id = state.tray[idx];
    if (!id) return;
    if (state.selected && state.selected.from === 'tray' && state.selected.id === id) { deselect(); return; }
    selectItem(id, 'tray');
  }

  function openBonus(cat) {
    state.phase = 'bonus';
    state.selected = null;
    state.busy = false;
    state.bonus = { cat, order: shuffle([0, 1, 2]), chosen: null, correct: false, timedOut: false, left: BONUS_MS };
    renderFlashcard();
    renderModal();
  }
  function bonusChoose(idx) {
    const B = state.bonus;
    if (!B || B.chosen !== null) return;
    B.chosen = idx;
    B.timedOut = idx === -1;
    B.correct = idx === 0;
    const BQ = set.bonus[B.cat];
    if (B.correct) { state.xp += 20; audio.sfx.correct(); }
    else { state.items[BQ.wordId].flag = true; audio.sfx.wrong(); }
    audio.play(BQ.wordId, BQ.full);
    renderModal();
  }
  async function bonusContinue() {
    const B = state.bonus;
    if (!B) return;
    const doReward = B.correct && state.tray.length > 0;
    state.bonus = null;
    state.phase = 'playing';
    elModalOverlay.classList.remove('show');
    elModal.innerHTML = '';
    if (doReward) {
      const id = state.tray[0];
      await placeItem(id, itemMap[id].cat, 'tray', true);
      if (state.phase === 'bonus') return;
    }
    checkFinish();
  }

  function checkFinish() { if (state.phase === 'playing' && allPlaced()) startClean(); }

  function startClean() {
    if (state.phase !== 'playing') return;
    state.phase = 'clean';
    state.selected = null;
    state.busy = false;
    audio.stop(); audio.sfx.sparkle();
    let html = '';
    for (let i = 0; i < 16; i++) {
      const x = 6 + Math.random() * 88, y = 6 + Math.random() * 88;
      const sz = 10 + Math.random() * 15, d = (Math.random() * 1.3).toFixed(2);
      const svg = i % 2 === 0
        ? '<svg viewBox="0 0 32 32"><path d="M16 2 C17.5 10 20 13 30 16 C20 19 17.5 22 16 30 C14.5 22 12 19 2 16 C12 13 14.5 10 16 2 Z" fill="#FFD84A" stroke="#F2A900" stroke-width="1.5"/></svg>'
        : '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="10" fill="#FFFFFF" opacity=".9"/><circle cx="16" cy="16" r="5" fill="#FFE27A"/></svg>';
      html += `<span class="td-spark" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px;animation-delay:${d}s">${svg}</span>`;
    }
    elCleanFx.innerHTML = html;
    elCleanBanner.textContent = tt('td.cleanBanner');
    elScene.classList.add('clean');
    renderFlashcard(); renderStatus();
    const token = state;
    setTimeout(() => { if (!cancelled && state === token && state.phase === 'clean') openReview(); }, 1550);
  }

  const clueOf = (c) => c.ex.replace(new RegExp(escRe(c.word), 'i'), '___');

  function openReview() {
    const flagged = cards.filter((c) => state.items[c.id].flag);
    const rest = shuffle(cards.filter((c) => !state.items[c.id].flag));
    let picks = shuffle(flagged).slice(0, 3);
    if (picks.length < 3) picks = picks.concat(rest.slice(0, 3 - picks.length));
    picks = shuffle(picks);
    const list = picks.map((c) => {
      let options;
      if (isVerbs) {
        const group = cards.filter((x) => x.verb === c.verb);
        options = shuffle(group.map((x) => ({ id: x.id, text: x.word })));
      } else {
        const distract = shuffle(cards.filter((x) => x.id !== c.id)).slice(0, 3);
        options = shuffle([c, ...distract].map((x) => ({ id: x.id, text: x.word })));
      }
      return { id: c.id, clue: clueOf(c), options };
    });
    state.review = { list, i: 0, chosen: null, correct: false, results: new Array(list.length).fill(false), hadFlagged: flagged.length > 0 };
    state.phase = 'review';
    renderModal();
  }
  function reviewChoose(id) {
    const R = state.review;
    if (!R || R.chosen !== null) return;
    const qq = R.list[R.i];
    R.chosen = id;
    R.correct = id === qq.id;
    R.results[R.i] = R.correct;
    const c = itemMap[qq.id];
    if (R.correct) { state.xp += 10; audio.sfx.correct(); }
    else { state.items[qq.id].flag = true; audio.sfx.wrong(); }
    renderModal();
    audio.play(qq.id, fullText(qq.id));
    if (!audio.isMuted()) { /* noop */ }
    void c;
  }
  function reviewNext() {
    const R = state.review;
    if (!R || R.chosen === null) return;
    if (R.i < R.list.length - 1) {
      R.i += 1; R.chosen = null; R.correct = false;
      renderModal();
    } else finishGame();
  }
  function finishGame() {
    if (state.mode === 'challenge' && state.timeLeft > 0 && !state.timeBonusXp) {
      state.timeBonusXp = Math.ceil(state.timeLeft / 1000);
      state.xp += state.timeBonusXp;
    }
    state.phase = 'done';
    state.finished = true;
    audio.sfx.chime();
    const done = loadDone();
    done[room.id + ':' + set.id] = true;
    saveDone(done);
    renderTabs();
    renderModal();
    renderStatus();
  }
  function restart(modeOverride) {
    audio.stop();
    const nextMode = modeOverride || state.mode;
    state = freshState();
    state.mode = nextMode;
    elModalOverlay.classList.remove('show');
    elModal.innerHTML = '';
    elScene.classList.remove('clean');
    elCleanFx.innerHTML = '';
    elCabinet.classList.toggle('challenge', state.mode === 'challenge');
    state.hint = { type: 'default', args: [] };
    renderAll();
    lastTick = performance.now();
  }
  function setMode(mode) {
    if (state.mode === mode) return;
    state.mode = mode;
    state.timeLeft = CHALLENGE_MS;
    state.timeMs = 0;
    state.timeBonusXp = 0;
    lastTick = performance.now();
    elCabinet.classList.toggle('challenge', mode === 'challenge');
    renderHeaderBits();
    updateClock();
    elFlash.innerHTML = '';
    renderFlashcard();
  }
  function onTimeUp() {
    if (state.phase !== 'playing') return;
    state.phase = 'timeup';
    state.selected = null;
    state.busy = false;
    state.timeLeft = 0;
    audio.stop(); audio.sfx.wrong();
    renderItems(); renderTray(); renderFlashcard(); renderStatus();
    renderModal();
  }
  function toggleSound() {
    const muted = audio.toggleMuted();
    try { localStorage.setItem(TIDY_CONF.soundKey, muted ? '1' : '0'); } catch (_) {}
    renderHeaderBits();
    if (!muted) audio.sfx.click();
  }
  function goRoute(rid, sid) {
    let s = sid;
    if (!s) {
      const done = loadDone(); const r = tidyRoom(rid);
      const inc = r.sets.find((x) => !done[rid + ':' + x.id]);
      s = (inc || r.sets[0]).id;
    }
    const hash = `#/tidy?room=${rid}&set=${s}`;
    if (location.hash === hash) return;
    location.hash = hash;
  }

  /* ============================================================
     EVENT WIRING
     ============================================================ */
  elItems.addEventListener('click', (e) => {
    const b = e.target.closest('.td-item');
    if (!b || state.busy) return;
    const id = b.dataset.id;
    if (state.selected && state.selected.from === 'scene' && state.selected.id === id) { deselect(); return; }
    selectItem(id, 'scene');
  });
  elBoxes.addEventListener('click', (e) => {
    const b = e.target.closest('.td-box');
    if (!b) return;
    onBoxTap(b.dataset.cat);
  });
  elTray.addEventListener('click', (e) => {
    const s = e.target.closest('.td-slot');
    if (!s || s.classList.contains('empty')) return;
    onTrayTap(+s.dataset.idx);
  });
  elFlash.addEventListener('click', (e) => {
    const sel = state.selected; if (!sel) return;
    if (e.target.closest('[data-testid="flash-speak"]')) { audio.sfx.click(); audio.play(sel.id, fullText(sel.id)); return; }
    if (e.target.closest('[data-testid="peek-btn"]')) {
      if (state.phase !== 'playing' || state.busy) return;
      state.items[sel.id].peek = true;
      state.items[sel.id].flag = true;
      audio.sfx.pop();
      renderFlashcard();
    }
  });
  elModal.addEventListener('click', (e) => {
    const bopt = e.target.closest('[data-bonus-opt]');
    if (bopt) { if (!bopt.disabled) bonusChoose(+bopt.dataset.bonusOpt); return; }
    if (e.target.closest('[data-testid="bonus-continue"]')) { audio.sfx.click(); bonusContinue(); return; }
    const ropt = e.target.closest('[data-review-opt]');
    if (ropt) { if (!ropt.disabled) reviewChoose(ropt.dataset.reviewOpt); return; }
    if (e.target.closest('[data-testid="review-next"]')) { audio.sfx.click(); reviewNext(); return; }
    if (e.target.closest('[data-testid="review-speak"]')) { if (state.review) { audio.sfx.click(); const qq = state.review.list[state.review.i]; audio.play(qq.id, fullText(qq.id)); } return; }
    if (e.target.closest('[data-testid="timeup-retry"]')) { audio.sfx.click(); restart('challenge'); return; }
    if (e.target.closest('[data-testid="timeup-easy"]')) { audio.sfx.click(); restart('easy'); return; }
    if (e.target.closest('[data-testid="restart"]')) { audio.sfx.click(); restart(); return; }
    if (e.target.closest('[data-testid="listen-all"]')) { audio.sfx.click(); audio.playSeq(cards.map((c) => c.id), fullText); return; }
    const nx = e.target.closest('#td-next-set');
    if (nx) { audio.sfx.click(); audio.stop(); goRoute(nx.dataset.nextRoom, nx.dataset.nextSet); return; }
    if (e.target.closest('[data-testid="summary-home"]')) { audio.sfx.click(); audio.stop(); location.hash = '#/'; return; }
  });
  elRooms.addEventListener('click', (e) => {
    const rb = e.target.closest('[data-room]');
    if (!rb) return;
    audio.sfx.click();
    if (rb.dataset.room === room.id) return;
    goRoute(rb.dataset.room, null);
  });
  elSets.addEventListener('click', (e) => {
    const sb = e.target.closest('[data-set]');
    if (!sb) return;
    audio.sfx.click();
    if (sb.dataset.set === set.id) return;
    goRoute(room.id, sb.dataset.set);
  });
  elEasy.addEventListener('click', () => { if (state.mode !== 'easy') { audio.sfx.click(); setMode('easy'); } });
  elHard.addEventListener('click', () => { if (state.mode !== 'challenge') { audio.sfx.click(); audio.unlock(); setMode('challenge'); } });
  elSound.addEventListener('click', toggleSound);
  elHelp.addEventListener('click', () => { audio.sfx.click(); showHowTo(TIDY_CONF.howtoKey); });
  q('#td-home').addEventListener('click', () => { audio.stop(); location.hash = '#/'; });

  const unlockOnce = () => audio.unlock();
  document.addEventListener('pointerdown', unlockOnce, { capture: true, once: true });
  document.addEventListener('keydown', unlockOnce, { capture: true, once: true });
  const onResize = () => {
    fitScene();
    updateScrollHint(elRoomsWrap, elRooms);
    updateScrollHint(elSetsWrap, elSets);
  };
  window.addEventListener('resize', onResize);
  elRooms.addEventListener('scroll', () => updateScrollHint(elRoomsWrap, elRooms), { passive: true });
  elSets.addEventListener('scroll', () => updateScrollHint(elSetsWrap, elSets), { passive: true });
  let ro = null;
  if (typeof ResizeObserver !== 'undefined') { ro = new ResizeObserver(fitScene); ro.observe(elSceneFit); }

  /* ============================================================
     MAIN LOOP (타이머 · 보너스 30초 카운트다운)
     ============================================================ */
  let lastTickTimer = setInterval(() => {
    const now = performance.now();
    const dt = Math.min(2000, now - lastTick);
    lastTick = now;
    if (state.phase === 'playing' && !howtoOpen) {
      state.timeMs += dt;
      if (state.mode === 'challenge') {
        state.timeLeft = Math.max(0, state.timeLeft - dt);
        if (state.timeLeft <= 0) onTimeUp(); else updateClock();
      } else {
        updateClock();
      }
    }
    if (state.phase === 'bonus' && state.bonus && state.bonus.chosen === null) {
      state.bonus.left -= dt;
      const bar = q('#td-bonus-bar');
      const sec = q('#td-bonus-secs');
      const pct = Math.max(0, state.bonus.left / BONUS_MS * 100);
      if (bar) bar.style.width = pct.toFixed(1) + '%';
      if (sec) sec.textContent = Math.max(0, Math.ceil(state.bonus.left / 1000)) + 's';
      if (state.bonus.left <= 0) bonusChoose(-1);
    }
  }, 150);

  /* ============================================================
     BOOT
     ============================================================ */
  elBg.innerHTML = TIDY_BG[room.id] || TIDY_BG.kitchen;
  elCabinet.classList.toggle('challenge', state.mode === 'challenge');
  renderAll();
  requestAnimationFrame(fitScene);
  setTimeout(fitScene, 60);

  // 첫 진입 '어떻게 하는지' 안내 카드 — 1번만 자동 · [?] 버튼으로 언제든 다시 보기
  setTimeout(() => {
    if (cancelled || hasSeenHowTo(TIDY_CONF.howtoKey)) return;
    howtoOpen = true;
    maybeShowHowTo(TIDY_CONF.howtoKey, { onDone: () => { howtoOpen = false; audio.unlock(); lastTick = performance.now(); } });
  }, 40);

  /* 검수·디버그용 읽기 전용 핸들 */
  window.__tidy = {
    get state() { return state; },
    get roomId() { return room.id; },
    get setId() { return set.id; },
    get timeLeft() { return state.timeLeft; },
    get timeBonusXp() { return state.timeBonusXp; },
    setTimeLeft: (ms) => {
      state.timeLeft = Math.max(0, ms);
      if (state.mode === 'challenge' && state.phase === 'playing') {
        if (state.timeLeft <= 0) onTimeUp(); else updateClock();
      }
    },
    centerTabs,
    cards: () => cards,
    audioLog: audio.audioLog,
    select: (id) => selectItem(id, state.items[id].tray ? 'tray' : 'scene'),
    place: (cat) => onBoxTap(cat),
    bonusChoose, bonusContinue, reviewChoose, reviewNext, restart, setMode, finishGame,
    openTutorial: () => showHowTo(TIDY_CONF.howtoKey),
    closeTutorial: () => { closeHowToCard(); howtoOpen = false; },
    version: TIDY_CONF.version,
  };

  return {
    cleanup() {
      cancelled = true;
      clearInterval(lastTickTimer);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('pointerdown', unlockOnce, { capture: true });
      document.removeEventListener('keydown', unlockOnce, { capture: true });
      try { ro && ro.disconnect(); } catch (_) {}
      try { closeHowToCard(); } catch (_) {}
      audio.stop();
    },
  };
}
