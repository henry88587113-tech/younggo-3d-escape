// 영고학원 3D — 🎮 새 게임 공간 4곳 + ☕ 카페 토크 테이블 (#/studio · #/classroom · #/arcade · #/gallery · #/talk)
//  · 걸어 다니며 자리(스테이션)마다 다른 게임을 풀어요: 바닥 노란 화살표 → 빛나는 자리 → [👆 클릭하세요] → 게임!
//  · 첫 진입/첫 게임마다 '어떻게 하는지' 안내 카드(howto-card.js) · [?] 버튼으로 언제든 다시 보기
//  · 게임 13종: 영어 듣기 · 받아쓰기 · 빈칸 · 문장 변환 · 틀린 문장 · 타이핑(초·중·고) · 동사 타이핑(초·중·고) · 워드 러시 · 단어 짝 · 글자 퍼즐 · 그림 단어 · 문장 잇기 AI · 티키타카
import { THREE } from '../three/engine.js?v=20261228-lingo1';
import { buildStudio, buildClassroom, buildArcade, buildGallery, buildTalk } from '../three/zone-rooms.js?v=20261228-lingo1';
import { createZoneStage } from '../core/zone-stage.js?v=20261228-lingo1';
import { SPACES, GAMES } from '../data/zone-data.js?v=20261228-lingo1';
import { zt } from '../data/zone-i18n.js?v=20261228-lingo1';
import { esc, t } from '../core/i18n.js';
import { openModal, closeModal, toast } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';
import * as sfx from '../core/sfx.js';
import { speak, stopSpeak } from '../core/tts.js?v=20261228-lingo1';
import * as store from '../core/store.js';
import { HUB_URL } from './common.js';
import { maybeShowHowTo, showHowTo, isHowToOpen } from '../core/howto-card.js?v=20261228-lingo1';
import { openLingo } from '../core/lingo-overlay.js?v=20261228-lingo1';
import {
  loadZoneBank, makeSession, setupNext, renderBody, bindPanel, renderFeedback, renderReveal, renderPassed, chipGameName,
  pointsFor, normalizeKo, hasLatin, latinWords, askChainAI, RUSH_SECONDS,
} from '../core/zone-games.js?v=20261228-lingo1';

const BUILDERS = { studio: buildStudio, classroom: buildClassroom, arcade: buildArcade, gallery: buildGallery, talk: buildTalk };
const NEXT_SPACE = { studio: 'classroom', classroom: 'arcade', arcade: 'gallery', gallery: 'talk', talk: 'studio' };
const LEVEL_LABEL = { b: 'z.level.b', i: 'z.level.i', a: 'z.level.a' };

export function mountZone(root, { rerender, query = {}, spaceId = 'studio' } = {}) {
  const space = SPACES[spaceId] || SPACES.studio;
  const stations = (space.stationOrder || []).map((id) => space.stations.find((s) => s.id === id)).filter(Boolean);
  const learner = (query && query.name) || store.getSavedName() || t('play.guest');

  const state = {
    curIdx: 0, done: new Set(), atStation: false, session: null, bank: null, loading: true,
    level: 'b', startedAt: Date.now(), finished: false, wrongTotal: 0, hintsUsed: 0, correctFirst: 0, answered: 0,
    bubble: '', timerId: 0, speakToken: 0,
  };

  root.innerHTML = `
  <div class="sal-page zn-page" data-space="${esc(spaceId)}">
    <div class="sal-top">
      <button type="button" class="sal-topbtn sal-home" id="zn-home">🏠 ${esc(t('nav.home'))}</button>
      <a class="sal-topbtn hide-sm" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="sal-title">${esc(zt(space.titleKey))}</span>
      <span class="sal-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="sal-pill">⭐ <b id="zn-score">0</b></span>
      <span class="sal-pill">⏱ <b id="zn-time">00:00</b></span>
      <span class="sal-spacer"></span>
      <button type="button" class="sal-topbtn" id="zn-help" data-testid="zone-help">${esc(zt('z.help'))}</button>
      <button type="button" class="sal-topbtn" id="zn-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
    </div>
    <div class="sal-prog" id="zn-prog">
      <div class="sal-dots" id="zn-dots" aria-hidden="true"></div>
      <span class="sal-qnum" id="zn-qnum" data-testid="zone-qnum">1/${stations.length}</span>
      <div class="sal-steps" id="zn-steps" aria-hidden="true"></div>
      <div class="sal-prog-txt" id="zn-prog-txt" role="status" aria-live="polite" data-testid="zone-todo"></div>
      <span class="sal-mode-chip solo" id="zn-mode">${esc(zt('z.solo'))}</span>
    </div>
    ${spaceId === 'arcade' ? `<div class="zn-lingo-bar" data-testid="zone-lingo-bar">
      <button type="button" class="zn-lingo-btn" data-lingo="lingo-match" data-testid="zone-lingo-match">🧩 링고 매치 · Play</button>
      <button type="button" class="zn-lingo-btn rain" data-lingo="word-rain" data-testid="zone-lingo-rain">🌧️ 워드 레인 · Play</button>
    </div>` : ''}
    <div class="sal-stage" id="zn-stage">
      <div class="sal-canvas" id="zn-canvas"></div>
      <div class="sal-bubble" id="zn-bubble" role="status" aria-live="polite"></div>
      <button type="button" class="sal-camreset" id="zn-camreset" aria-label="camera reset" title="🔄">🔄</button>
      <div class="sal-pad" id="zn-pad" role="group" aria-label="move pad">
        <button type="button" class="sal-padbtn up" data-dir="up" aria-label="up">▲</button>
        <button type="button" class="sal-padbtn left" data-dir="left" aria-label="left">◀</button>
        <button type="button" class="sal-padbtn center" data-dir="stop" aria-label="stop">⏹</button>
        <button type="button" class="sal-padbtn right" data-dir="right" aria-label="right">▶</button>
        <button type="button" class="sal-padbtn down" data-dir="down" aria-label="down">▼</button>
      </div>
      <button type="button" class="zn-clickhere" id="zn-clickhere" data-testid="zone-clickhere" hidden>${esc(zt('z.clickHere'))}</button>
    </div>
    <div class="sal-panel" id="zn-panel" data-testid="zone-panel"></div>
  </div>`;

  const el = (id) => root.querySelector('#' + id);
  root.querySelectorAll('[data-lingo]').forEach((b) => b.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} openLingo(b.dataset.lingo); }));
  const panel = el('zn-panel');
  const stageEl = el('zn-stage');
  const bubble = el('zn-bubble');
  const clickHereBtn = el('zn-clickhere');
  const progTxt = el('zn-prog-txt');
  const qnumEl = el('zn-qnum');
  const dotsEl = el('zn-dots');
  const stepsEl = el('zn-steps');

  // ---------- 3D 무대 (동기 생성 → WebGL 실패는 app.js 안전 화면이 받음) ----------
  const stage = createZoneStage({
    canvasWrap: el('zn-canvas'), stageEl, buildRoom: BUILDERS[spaceId] || buildStudio, space,
    signs: stations.map((s) => ({ id: s.id, label: zt(s.labelKey) })),
    padEl: el('zn-pad'), camResetEl: el('zn-camreset'),
    onTick: (dt, time) => tick(dt, time),
    onFloorTap: (tx, tz) => { if (!state.session) stage.walkTo(tx, tz, { type: 'tap' }); },
  });
  const world = stage.world;

  function setBubble(txt) { state.bubble = txt || ''; if (bubble && bubble.textContent !== txt) bubble.textContent = txt || ''; }
  function setTxt(elm, txt) { if (elm && elm.textContent !== txt) elm.textContent = txt; }
  function curStation() { return stations[state.curIdx] || null; }
  function curGame() { const st = curStation(); return st ? GAMES[st.game] : null; }
  function fmtClock(ms) { const s = Math.max(0, Math.round((ms || 0) / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function burst(emoji) {
    for (let i = 0; i < 5; i++) {
      const d = document.createElement('div'); d.className = 'sal-burst'; d.textContent = emoji;
      d.style.left = `${34 + Math.random() * 30}%`; d.style.top = `${38 + Math.random() * 16}%`; d.style.animationDelay = `${i * 0.07}s`;
      stageEl.appendChild(d); setTimeout(() => d.remove(), 1700);
    }
  }

  // ---------- HUD ----------
  function refreshStations() {
    stations.forEach((st) => stage.setStationState(st.id, state.done.has(st.id) ? 'done' : (st.id === curStation()?.id && !state.session ? 'active' : state.done.has(st.id) ? 'done' : 'idle')));
    const cur = curStation();
    if (cur && !state.session && !state.atStation) stage.setStationState(cur.id, 'active');
    dotsEl.innerHTML = stations.map((st, i) => `<span class="sal-dot ${state.done.has(st.id) ? 'open' : (i === state.curIdx ? 'cur' : '')}">${state.done.has(st.id) ? '✓' : i + 1}</span>`).join('');
    setTxt(qnumEl, `${Math.min(stations.length, state.curIdx + 1)}/${stations.length}`);
    if (stepsEl) stepsEl.innerHTML = stations.map((st, i) => `<i class="sal-step ${state.done.has(st.id) ? 'done' : (i === state.curIdx ? 'cur' : '')}"></i>`).join('');
  }
  function todoLine() {
    if (state.finished) return zt('z.todoDone');
    const st = curStation(); if (!st) return zt('z.todoDone');
    if (state.atStation) return zt('z.todoGame', { emoji: st.emoji, game: zt(GAMES[st.game].nameKey) });
    return zt('z.todoGo', { st: zt(st.labelKey) });
  }
  function tick(dt) {
    if (state.finished) return;
    setTxt(el('zn-score'), String(state.session ? Math.round(state.session.score) : 0));
    setTxt(el('zn-time'), fmtClock(Date.now() - state.startedAt));
    setTxt(progTxt, todoLine());
    // 워드 러시 타이머
    const S = state.session;
    if (S && S.game === 'wordrush' && S.rush && !S.rush.ended && !S.done && !isHowToOpen()) {
      S.rush.left = Math.max(0, S.rush.left - dt);
      const tm = panel.querySelector('#zone-rush-time'); if (tm) tm.textContent = `⏱ ${Math.ceil(S.rush.left)}s`;
      if (S.rush.left <= 0) { S.rush.ended = true; finishStation(zt('r.timeUp', { n: S.rush.hits })); }
    }
    // 자리 도착 판정 (걸어가다 0.5m 안에 들면 도착)
    const st = curStation();
    if (st && !state.atStation && !state.session) {
      const p = stage.pos;
      if (Math.hypot(p.x - st.x, p.z - st.z) <= 0.55) arriveAtStation(st);
    }
  }

  // ---------- 안내 패널 ----------
  function renderGuide() {
    if (state.finished) return;
    const st = curStation(); if (!st) return;
    const g = GAMES[st.game];
    const levelHtml = g.levels ? `<div class="zn-levels"><span class="zn-levels-lbl">${esc(zt('z.levelPick'))}</span>${g.levels.map((lv) => `<button type="button" class="zn-lv ${state.level === lv ? 'on' : ''}" data-lv="${lv}" data-testid="zone-level-${lv}">${esc(zt(LEVEL_LABEL[lv]))}</button>`).join('')}</div>` : '';
    if (state.atStation) {
      panel.innerHTML = `
      <div class="sal-guide zn-guide" data-testid="zone-guide">
        <div class="sal-qhead"><span class="sal-chip zone">${esc(zt('z.todo'))}</span><span class="sal-chip game">${esc(zt(st.labelKey))}</span><span class="sal-chip door">${esc(zt('z.stationN', { i: state.curIdx + 1, n: stations.length }))}</span></div>
        <div class="sal-guide-title">${st.emoji} ${esc(zt(g.nameKey))}</div>
        <div class="sal-guide-sub">${esc(zt(g.descKey))}</div>
        ${levelHtml}
        <div class="sal-guide-btns">
          <button type="button" class="sal-btn sal-btn-amber sal-btn-big sal-btn-glow" id="zn-enter" data-testid="zone-enter">${esc(zt('z.clickHere'))} · ${esc(zt(g.nameKey))}</button>
        </div>
        <div class="sal-guide-tip">${esc(zt('z.here'))}</div>
      </div>`;
      panel.querySelector('#zn-enter')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} enterStation(); });
      bindLevels();
      return;
    }
    panel.innerHTML = `
      <div class="sal-guide zn-guide" data-testid="zone-guide">
        <div class="sal-qhead"><span class="sal-chip zone">${esc(zt('z.todo'))}</span><span class="sal-chip game">${esc(zt(st.labelKey))}</span><span class="sal-chip door">${esc(zt('z.stationN', { i: state.curIdx + 1, n: stations.length }))}</span></div>
        <div class="sal-guide-title" data-testid="zone-guide-title">${st.emoji} ${esc(zt(g.nameKey))}</div>
        <div class="sal-guide-sub">${esc(zt(g.descKey))}</div>
        ${levelHtml}
        <div class="zn-st-list" data-testid="zone-station-list">
          ${stations.map((x, i) => `<div class="zn-st-row ${state.done.has(x.id) ? 'done' : (i === state.curIdx ? 'cur' : '')}" data-testid="zone-st-${x.id}"><span class="zn-st-no">${state.done.has(x.id) ? '✅' : i + 1}</span><span class="zn-st-em">${x.emoji}</span><span class="zn-st-nm">${esc(zt(GAMES[x.game].nameKey))}</span><span class="zn-st-tag">${state.done.has(x.id) ? esc(zt('z.done')) : esc(zt(x.labelKey))}</span></div>`).join('')}
        </div>
        <div class="sal-guide-btns">
          <button type="button" class="sal-btn sal-btn-amber sal-btn-big sal-btn-glow" id="zn-go" data-testid="zone-go">${esc(zt('z.go'))}</button>
        </div>
        <div class="sal-guide-tip">${esc(zt('z.todoGo', { st: zt(st.labelKey) }))}</div>
      </div>`;
    panel.querySelector('#zn-go')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} goToStation(); });
    bindLevels();
    function bindLevels() {
      panel.querySelectorAll('.zn-lv').forEach((b) => b.addEventListener('click', () => { state.level = b.dataset.lv; renderGuide(); }));
    }
  }

  function goToStation() {
    const st = curStation(); if (!st || state.session || state.finished) return;
    hideClickHere();
    stage.setNavTarget(st.x, st.z, { visible: true, color: '#ffd24a' });
    setBubble(zt('z.todoGo', { st: zt(st.labelKey) }));
    stage.walkTo(st.x, st.z, { type: 'auto', onDone: () => { const s2 = curStation(); if (s2) arriveAtStation(s2); } });
  }
  function arriveAtStation(st) {
    if (state.atStation || state.session) return;
    state.atStation = true;
    stage.stopWalker();
    stage.setNavTarget(st.x, st.z, { visible: false });
    stage.setStationState(st.id, 'active');
    setBubble(zt('z.here'));
    showClickHere(`${zt('z.clickHere')} · ${st.emoji} ${zt(GAMES[st.game].nameKey)}`);
    renderGuide();
  }
  let clickHereTimer = 0; // 2026-12-28: 3D 화면 가림 방지 — 잠깐 보였다가 자동 페이드
  function showClickHere(label) {
    clickHereBtn.textContent = label;
    clickHereBtn.hidden = false;
    clickHereBtn.classList.remove('is-faded');
    clearTimeout(clickHereTimer);
    clickHereTimer = setTimeout(() => { if (!clickHereBtn.hidden) clickHereBtn.classList.add('is-faded'); }, 3200);
  }
  function hideClickHere() { clearTimeout(clickHereTimer); clickHereBtn.hidden = true; }
  clickHereBtn.addEventListener('click', () => { try { clickHereBtn.blur(); } catch (_) {} try { sfx.sfxTap(); } catch (_) {} clickHereBtn.classList.add('is-faded'); enterStation(); });

  // ---------- 자리 진입 → (첫 1번 '어떻게 하는지' 카드) → 게임 시작 ----------
  function enterStation() {
    const st = curStation(); if (!st) return;
    const g = GAMES[st.game];
    hideClickHere();
    maybeShowHowTo(g.howtoKey, { onDone: () => startSession(st) });
  }
  function startSession(st) {
    if (!state.bank) { toast('⏳'); return; }
    state.atStation = true;
    state.session = makeSession(state.bank, st.game, state.level);
    setBubble(`${st.emoji} ${zt(GAMES[st.game].nameKey)} — ${zt('z.levelPick')} ${zt(LEVEL_LABEL[state.level] || 'z.level.b')}`);
    renderQuiz(true);
    if (st.game === 'listening' || st.game === 'dictation') scheduleSpeak();
  }
  function scheduleSpeak() {
    const S = state.session; if (!S) return;
    const token = ++state.speakToken;
    const text = S.item && (S.item.s || S.item.sentence);
    if (!text) return;
    setTimeout(() => { if (!cancelled && state.session === S && token === state.speakToken && !S.passed && !S.revealed) doSpeak(text, 1); }, 320);
  }
  function doSpeak(text, rate = 1) { try { stopSpeak(); speak(text, { rate, lang: 'en' }); } catch (_) {} }

  // ---------- 게임 패널 ----------
  function renderQuiz(focus = false) {
    const S = state.session; const st = curStation(); if (!S || !st) return;
    const g = GAMES[S.game];
    const locked = S.passed || S.revealed;
    const stepTxt = S.game === 'wordmatch' ? `${S.round + 1}/${S.total}` : `${Math.min(S.total, S.idx + 1)}/${S.total}`;
    panel.innerHTML = `
      <div class="sal-quiz zn-quiz" data-testid="zone-quiz" data-game="${esc(S.game)}">
        <div class="sal-qhead">
          <span class="sal-chip game" data-testid="zone-game-chip">${esc(chipGameName(S, ctx))}</span>
          <span class="sal-chip zoneq" data-testid="zone-step-q">${esc(stepTxt)}</span>
          <span class="sal-chip door">${esc(zt(st.labelKey))}</span>
          ${S.hintShown && !locked ? `<span class="sal-chip hinton">${esc(zt('b.hint'))}</span>` : ''}
        </div>
        ${S.game === 'wordrush' ? '' : renderBody(S, ctx)}
        ${S.game === 'wordrush' ? renderBody(S, ctx) : ''}
        ${renderPassed(S, ctx)}
        ${renderFeedback(S, ctx)}
        ${renderReveal(S, ctx)}
        ${S.passed && S.game !== 'wordmatch' && S.game !== 'wordrush' && S.game !== 'imageword' && S.game !== 'sentencechain' ? `<div class="sal-opening">${esc(S.fbKind === 'ok2' ? zt('b.reviewLater') : (S.idx >= S.total - 1 ? zt('fb.correct') : zt('fb.correctNext')))}</div>` : ''}
      </div>`;
    bindPanel(panel, S, ctx);
    panel.querySelector('#zone-follow')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} follow(); });
    panel.scrollTop = 0;
    if (focus || S.game === 'wordrush') { const inp = panel.querySelector('#zone-type-input'); if (inp && !locked) { try { inp.focus({ preventScroll: true }); } catch (_) {} } }
  }

  const ctx = {
    zt, esc, sfx, toast,
    speak: (text, rate) => doSpeak(text, rate || 1),
    stopSpeak: () => { try { stopSpeak(); } catch (_) {} },
    rerender: () => renderQuiz(),
    onCorrect: () => {
      const S = state.session; if (!S || S.passed || S.revealed) return;
      const pts = pointsFor(S.wrong, false);
      S.passed = true; S.score += pts; state.answered++; if (S.wrong === 0) state.correctFirst++;
      const last = S.idx >= S.total - 1;
      S.fb = zt(last ? 'fb.correct' : 'fb.correctNext'); S.fbKind = 'ok';
      try { sfx.sfxCorrect(); } catch (_) {} burst('✅');
      setBubble(`${zt('fb.correct')} +${pts}`);
      renderQuiz();
      const ref = S;
      setTimeout(() => { if (!cancelled && state.session === ref && S.passed) advance(); }, 900);
    },
    onWrong: () => {
      const S = state.session; if (!S || S.passed || S.revealed) return;
      S.wrong++; state.wrongTotal++;
      try { sfx.sfxWrong(); } catch (_) {}
      if (S.wrong === 1) { S.hintShown = true; state.hintsUsed++; S.fb = zt('fb.wrong1'); S.fbKind = 'no1'; }
      else { S.revealed = true; S.fb = zt('fb.wrong2'); S.fbKind = 'no2'; S.review.push(S.item && S.item.id || (S.game + S.idx)); }
      renderQuiz();
    },
    onFollow: () => follow(),
    // wordmatch
    wmHint: () => { const S = state.session; S.fb = zt('m.needEn'); S.fbKind = 'no1'; renderQuiz(); },
    wmWrong: () => {
      const S = state.session; S.roundWrong++; state.wrongTotal++;
      try { sfx.sfxWrong(); } catch (_) {}
      S.fb = zt('m.wrongPair'); S.fbKind = 'no1'; renderQuiz();
    },
    wmMatch: (id) => {
      const S = state.session;
      try { sfx.sfxTap(); } catch (_) {}
      S.fb = zt('m.matched', { n: S.matched.length, total: S.pairs.length }); S.fbKind = 'ok';
      if (S.matched.length >= S.pairs.length) {
        S.roundDone = true; S.fb = zt('m.matchAllDone'); S.fbKind = 'ok';
        const pts = Math.max(20, 100 - S.roundWrong * 20);
        S.score += pts; state.answered++; if (S.roundWrong === 0) state.correctFirst++;
        try { sfx.sfxCorrect(); } catch (_) {} burst('🃏');
        renderQuiz();
        const ref = S;
        setTimeout(() => {
          if (cancelled || state.session !== ref) return;
          if (S.round < S.total - 1) { S.round++; setupNext(S); S.fb = ''; renderQuiz(); }
          else finishStation(zt('m.matchAllDone'));
        }, 950);
      } else renderQuiz();
    },
    // wordrush
    rushHit: () => {
      const S = state.session; const r = S.rush; if (!r || r.ended) return;
      r.hits++; r.combo++; r.best = Math.max(r.best, r.combo);
      const pts = 10 + Math.min(10, r.combo) * 2; S.score += pts; state.correctFirst++;
      r.qi = (r.qi + 1) % r.pool.length; r.item = r.pool[r.qi]; S.typed = '';
      S.fb = `${zt('fb.stepNext', { n: pts })}${r.combo > 1 ? ' · ' + zt('r.combo', { n: r.combo }) : ''}`; S.fbKind = 'ok';
      try { sfx.sfxCorrect(); } catch (_) {}
      renderQuiz(true);
    },
    rushMiss: () => {
      const S = state.session; const r = S.rush; if (!r || r.ended) return;
      r.combo = 0; state.wrongTotal++; S.typed = '';
      S.fb = zt('fb.rushWrong'); S.fbKind = 'no1';
      try { sfx.sfxWrong(); } catch (_) {}
      renderQuiz(true);
    },
    rushSkip: () => {
      const S = state.session; const r = S.rush; if (!r || r.ended) return;
      r.qi = (r.qi + 1) % r.pool.length; r.item = r.pool[r.qi]; r.combo = 0; S.typed = ''; S.fb = ''; S.fbKind = '';
      renderQuiz(true);
    },
    // imageword
    imageHit: (w) => {
      const S = state.session; S.found.push(w); S.score += 25; state.correctFirst++; S.typed = '';
      const tc = S.item.tc || 4;
      try { sfx.sfxCorrect(); } catch (_) {}
      if (S.found.length >= tc) {
        S.passed = true; S.fb = zt('fb.correctNext'); S.fbKind = 'ok'; burst('🎨'); setBubble(`${zt('fb.correct')} +25`);
        renderQuiz();
        const ref = S;
        setTimeout(() => { if (!cancelled && state.session === ref && S.passed) nextImage(); }, 1000);
      } else {
        S.fb = zt('m.found', { n: S.found.length, total: tc }); S.fbKind = 'ok'; renderQuiz(true);
      }
    },
    imageDup: () => { const S = state.session; S.fb = zt('m.dup'); S.fbKind = 'no1'; renderQuiz(true); },
    imageMiss: () => {
      const S = state.session; S.imgWrong++; state.wrongTotal++; S.typed = '';
      try { sfx.sfxWrong(); } catch (_) {}
      if (S.imgWrong === 1) { S.hintShown = true; state.hintsUsed++; S.fb = zt('fb.wrong1'); S.fbKind = 'no1'; }
      else {
        const remain = (S.item.w || []).filter((w) => !S.found.includes(w));
        if (remain.length) { S.found.push(remain[0]); S.review.push(S.item.id); }
        S.fb = zt('fb.wrong2'); S.fbKind = 'no2';
        const tc = S.item.tc || 4;
        if (S.found.length >= tc) { S.passed = true; const ref = S; setTimeout(() => { if (!cancelled && state.session === ref) nextImage(); }, 1100); }
      }
      renderQuiz(true);
    },
    // sentencechain
    chainSend: (val) => sendChain(val),
  };

  function advance() {
    const S = state.session; if (!S) return;
    if (S.idx < S.total - 1) { S.idx++; setupNext(S); renderQuiz(true); scheduleSpeak(); }
    else finishStation();
  }
  function nextImage() {
    const S = state.session; if (!S) return;
    if (S.idx < S.total - 1) { S.idx++; setupNext(S); renderQuiz(true); }
    else finishStation();
  }
  function follow() {
    const S = state.session; if (!S || !S.revealed || S.passed) return;
    S.passed = true; S.fb = zt('b.reviewLater'); S.fbKind = 'ok2';
    S.score += 20; state.answered++;
    try { sfx.sfxCorrect(); } catch (_) {}
    renderQuiz();
    const ref = S;
    setTimeout(() => { if (!cancelled && state.session === ref && S.passed) advance(); }, 650);
  }
  function sendChain(val) {
    const S = state.session; if (!S || S.chain.busy || S.done) return;
    const c = S.chain; const mine = String(val || '').trim();
    if (!mine) return toast(zt('b.tryAgain'));
    if (!hasLatin(mine)) { c.input = mine; S.chain.note = zt('c.nonKo'); S.fb = zt('c.nonKo'); S.fbKind = 'no1'; S.typed = mine; renderQuiz(); return; }
    if (latinWords(mine).length < 2) { S.fb = zt('c.tooShort'); S.fbKind = 'no1'; S.typed = mine; renderQuiz(); return; }
    const prevAi = [...c.turns].reverse().find((t2) => t2.who === 'ai');
    c.busy = true; c.input = ''; S.typed = ''; S.fb = ''; S.fbKind = '';
    renderQuiz();
    const token = ++state.speakToken;
    askChainAI({ prev: prevAi ? prevAi.text : '', mine }).then((res) => {
      if (cancelled || state.session !== S || token !== state.speakToken) return;
      c.busy = false;
      S.answered++; state.correctFirst++; S.score += 100;
      c.turns.push({ who: 'me', text: mine });
      const nextStarter = c.nexts[c.turn % Math.max(1, c.nexts.length)];
      let reply; let next;
      if (res.ok) { reply = res.reply; next = res.next || (nextStarter && nextStarter.en) || ''; }
      else { reply = zt('c.fallback' + ((c.turn % 3) + 1)); next = (nextStarter && nextStarter.en) || ''; c.usedFallback = true; }
      c.turns.push({ who: 'ai', text: next ? `${reply} ${next}` : reply, next });
      c.turn++;
      try { sfx.sfxCorrect(); } catch (_) {} burst('💬');
      if (c.turn >= S.total) { S.fb = zt('c.turnDone'); S.fbKind = 'ok'; S.passed = true; renderQuiz(); const ref = S; setTimeout(() => { if (!cancelled && state.session === ref) finishStation(zt('c.turnDone')); }, 1000); }
      else { S.fb = zt(res.ok ? 'fb.correct' : 'c.aiOff'); S.fbKind = 'ok'; renderQuiz(true); }
    });
  }

  // ---------- 자리 완료 · 전체 완료 ----------
  function finishStation(summary = '') {
    const S = state.session; const st = curStation();
    if (S) { state.done.add(st.id); stage.setStationState(st.id, 'done'); }
    state.session = null; state.atStation = false;
    try { stopSpeak(); } catch (_) {}
    setBubble(`✅ ${zt('z.done')} · ${summary || ''}`.trim());
    state.curIdx = Math.max(0, stations.findIndex((x) => !state.done.has(x.id)));
    if (stations.every((x) => state.done.has(x.id))) { completeSpace(); return; }
    refreshStations(); renderGuide();
    const nx = curStation(); if (nx) stage.setNavTarget(nx.x, nx.z, { visible: true, color: '#ffd24a' });
  }
  function completeSpace() {
    state.finished = true;
    stage.setNavTarget(0, 0, { visible: false }); hideClickHere();
    try { sfx.sfxFanfare(); } catch (_) {}
    burst('🎉'); burst('✨');
    const elapsed = Date.now() - state.startedAt;
    const score = Math.round(state.score);
    const nx = NEXT_SPACE[spaceId];
    refreshStations();
    panel.innerHTML = `
      <div class="sal-donepanel" data-testid="zone-donepanel">
        <div class="sal-done-title">${esc(zt('z.doneTitle', { place: zt(space.titleKey) }))}</div>
        <div class="sal-done-sub">${esc(zt('z.doneSub', { n: stations.length, k: stations.length }))}</div>
        <div class="sal-c-stats"><div class="sal-cstat"><b>${fmtClock(elapsed)}</b><span>${esc(zt('z.doneTime'))}</span></div><div class="sal-cstat"><b>${score}</b><span>${esc(zt('z.doneScore'))}</span></div><div class="sal-cstat"><b>${state.correctFirst}/${stations.length}</b><span>${esc(zt('z.doneCorrect'))}</span></div></div>
        <div class="sal-done-btns">
          <a class="sal-btn sal-btn-blue sal-btn-big" href="#/${esc(nx || 'studio')}" id="zn-next-space" data-testid="zone-next-space">${esc(zt('z.nextSpace'))} · ${esc(zt(SPACES[nx || 'studio'].titleKey))}</a>
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="zn-again" data-testid="zone-again">${esc(zt('z.again'))}</button>
          <button type="button" class="sal-btn sal-btn-white" id="zn-tohome">${esc(zt('z.toHome'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-zone' })}
      </div>`;
    panel.querySelector('#zn-again')?.addEventListener('click', () => location.reload());
    panel.querySelector('#zn-tohome')?.addEventListener('click', () => { location.hash = '#/'; });
    openModal(`
      <div class="sal-complete" data-testid="zone-complete">
        <button class="x" data-close>✕</button>
        <div class="sal-c-big">🎉</div>
        <h2>${esc(zt('z.doneTitle', { place: zt(space.titleKey) }))}</h2>
        <p class="sal-c-sub">${esc(zt('z.doneSub', { n: stations.length, k: stations.length }))}</p>
        <div class="sal-c-stats">
          <div class="sal-cstat"><b>${fmtClock(elapsed)}</b><span>${esc(zt('z.doneTime'))}</span></div>
          <div class="sal-cstat"><b>${score}</b><span>${esc(zt('z.doneScore'))}</span></div>
          <div class="sal-cstat"><b>${state.hintsUsed}</b><span>${esc(zt('b.hint'))}</span></div>
        </div>
        <div class="sal-c-actions">
          <a class="sal-btn sal-btn-blue sal-btn-big" href="#/${esc(nx || 'studio')}">${esc(zt('z.nextSpace'))} · ${esc(zt(SPACES[nx || 'studio'].titleKey))}</a>
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="zn-m-again">${esc(zt('z.again'))}</button>
          <button type="button" class="sal-btn sal-btn-white" id="zn-m-home">${esc(zt('z.toHome'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-zone-m' })}
      </div>`, { onMount: (m) => {
        m.querySelector('#zn-m-again')?.addEventListener('click', () => { closeModal(); location.reload(); });
        m.querySelector('#zn-m-home')?.addEventListener('click', () => { closeModal(); location.hash = '#/'; });
      } });
    try { store.savePlay({ id: 'z' + Date.now().toString(36), roomCode: 'ZONE-' + spaceId, learner, level: 'beginner', place: spaceId, goal: stations.length, stamps: stations.length, score, correct: state.correctFirst, total: stations.length, questions: stations.length, durationMs: elapsed, completed: true, startedAt: new Date(state.startedAt).toISOString(), endedAt: new Date().toISOString(), answers: [], attempts: state.wrongTotal, mode: 'zone-' + spaceId, hintsUsed: state.hintsUsed }); } catch (_) {}
  }

  // ---------- 처음 시작 ----------
  refreshStations();
  const st0 = curStation();
  setBubble(zt('z.todoGo', { st: `${st0.emoji} ${zt(st0.labelKey)}` }));
  stage.setNavTarget(st0.x, st0.z, { visible: true, color: '#ffd24a' });
  panel.innerHTML = `<div class="sal-donepanel"><div class="sal-done-sub">⏳ …</div></div>`;
  loadZoneBank().then((bank) => {
    if (cancelled) return;
    state.bank = bank; state.loading = false;
    renderGuide(); refreshStations();
  }).catch((e) => {
    console.warn('[zone] bank load', e);
    panel.innerHTML = `<div class="sal-donepanel"><div class="sal-done-sub">⚠️ 문제를 불러오지 못했어요. 새로고침해 주세요.</div></div>`;
  });

  // 첫 '어떻게 하는지' 안내 카드 (처음 1번)
  const intro = () => maybeShowHowTo(space.howtoKey);
  if (state.bank) intro(); else setTimeout(() => { if (!cancelled) intro(); }, 30);

  el('zn-sound').addEventListener('click', (e) => { sfx.setMuted(!sfx.isMuted()); e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊'; });
  el('zn-help').addEventListener('click', () => {
    const S = state.session;
    if (S) showHowTo(GAMES[S.game].howtoKey); else showHowTo(space.howtoKey);
  });
  const onClickHome = () => { cleanup(); location.hash = '#/'; };
  el('zn-home').addEventListener('click', onClickHome);

  let cancelled = false;
  function cleanup() {
    if (cancelled) return;
    cancelled = true;
    clearInterval(state.timerId);
    try { stopSpeak(); } catch (_) {}
    try { stage.dispose(); } catch (_) {}
  }

  // QA · 디버그 훅
  const inst = {
    cleanup, stage, state, space, stations,
    debug: {
      get state() {
        const S = state.session;
        return {
          space: spaceId, curIdx: state.curIdx, curStation: curStation() ? curStation().id : null, atStation: state.atStation,
          done: [...state.done], finished: state.finished, level: state.level,
          session: S ? { game: S.game, idx: S.idx, total: S.total, score: S.score, wrong: S.wrong, revealed: S.revealed, passed: S.passed, fb: S.fb, round: S.round, found: S.found ? [...S.found] : null, rush: S.rush ? { left: +S.rush.left.toFixed(1), hits: S.rush.hits, ended: S.rush.ended } : null, chainTurn: S.chain ? S.chain.turn : null } : null,
          wrongTotal: state.wrongTotal, hintsUsed: state.hintsUsed, correctFirst: state.correctFirst,
        };
      },
      get quiz() { const S = state.session; if (!S) return null; return { game: S.game, itemId: S.item && S.item.id, opts: S.opts ? S.opts.map((o) => ({ t: o.t, c: o.correct })) : null, wrong: S.wrong, revealed: S.revealed, passed: S.passed, fb: S.fb, typed: S.typed }; },
      get answer() { const S = state.session; if (!S) return null; const it = S.item; if (!it) return null; return { id: it.id, s: it.s || '', w: it.w || '', m: it.m || '', a: it.a || '', p: it.p || '', key: it.key || '', ini: it.ini || '', tc: it.tc || 0, pool: it.w && Array.isArray(it.w) ? it.w : null, tf: S.tfAnswer || '', tokens: it.tokens || null, full: it.full || '' }; },
      get rush() { const S = state.session; return S && S.rush ? { left: S.rush.left, hits: S.rush.hits, item: S.rush.item, pool: S.rush.pool.slice(0, 3) } : null; },
      get chain() { const S = state.session; return S && S.chain ? { turn: S.chain.turn, turns: S.chain.turns.slice(), busy: S.chain.busy, nexts: S.chain.nexts } : null; },
      get match() { const S = state.session; return S && S.pairs ? { pairs: S.pairs, left: S.left, right: S.right, matched: S.matched, selEn: S.selEn, round: S.round } : null; },
      get avatar() { const p = stage.pos; return { x: +p.x.toFixed(2), z: +p.z.toFixed(2), yaw: +stage.avatar.root.rotation.y.toFixed(2) }; },
      get stationPos() { const s = curStation(); return s ? { id: s.id, x: s.x, z: s.z, game: s.game } : null; },
      teleport(x, z) { stage.teleport(x, z); },
      go() { goToStation(); },
      arrive() { const s = curStation(); if (s) arriveAtStation(s); },
      enter() { enterStation(); },
      render() { renderGuide(); refreshStations(); },
      selectLevel(lv) { state.level = lv; renderGuide(); },
      setCur(idx) { state.curIdx = idx; state.atStation = false; state.session = null; renderGuide(); refreshStations(); const s = curStation(); if (s) stage.setNavTarget(s.x, s.z, { visible: true }); },
      skipRush() { const S = state.session; if (S && S.rush) { S.rush.left = 0; } },
    },
  };
  window.__zone = inst;
  return inst;
}
