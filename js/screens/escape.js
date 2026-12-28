// 영고학원 3D — 🔐 영어 방탈출 3D (#/escape)
//  · 잠긴 문 3~5개(마지막 문은 👑 보스: 3문제 연속) · 키패드·자물쇠·힌트 메모판·카운트다운·진행등·빛나는 출구
//  · 문제은행: speak-young-go 영어 방탈출 340문항 + 타이핑 40 + 문장 배열 40 → 유형을 섞어(객관식·빈칸·타이핑·문장 조합) 출제
//  · 틀리면 🔒 잠금 피드백 + 힌트, 2번 틀리면 정답 공개 → 따라 누르고 문 열기 · 모든 문을 열면 출구가 활짝! 🎉
import { THREE } from '../three/engine.js?v=20261228-lingo1';
import { buildEscape } from '../three/escape.js?v=20261228-lingo1';
import { createZoneStage } from '../core/zone-stage.js?v=20261228-lingo1';
import { ESCAPE_SPACE, ESCAPE_DOORS, ESCAPE_EXIT, ESCAPE_COURSES, buildCoursePlan, loadEscapeBank, TYPE_LABEL } from '../data/escape-data.js?v=20261228-lingo1';
import { zt } from '../data/zone-i18n.js?v=20261228-lingo1';
import { esc, t } from '../core/i18n.js';
import { openModal, closeModal, toast } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';
import * as sfx from '../core/sfx.js';
import * as store from '../core/store.js';
import { HUB_URL } from './common.js';
import { maybeShowHowTo, showHowTo, isHowToOpen } from '../core/howto-card.js?v=20261228-lingo1';
import { normalizeKo, answerMatches, orderCorrect, pointsFor, isEnUi, wordPattern } from '../core/zone-games.js?v=20261228-lingo1';

export function mountEscape(root, { rerender, query = {} } = {}) {
  const learner = (query && query.name) || store.getSavedName() || t('play.guest');
  const state = {
    bank: null, course: null, plan: [], doorIdx: 0, doorsOpen: new Set(), atDoor: false, quiz: null,
    score: 0, hints: 0, wrongTotal: 0, correctFirst: 0, answered: 0, review: [], escaped: false, startedAt: 0,
    timerLeft: 0, timeUp: false, bubble: '', finished: false,
  };
  let cancelled = false;

  root.innerHTML = `
  <div class="sal-page es-page">
    <div class="sal-top">
      <button type="button" class="sal-topbtn sal-home" id="es-home">🏠 ${esc(t('nav.home'))}</button>
      <a class="sal-topbtn hide-sm" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="sal-title">${esc(zt('sp.escape'))}</span>
      <span class="sal-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="sal-pill">⭐ <b id="es-score">0</b></span>
      <span class="sal-pill">⏳ <b id="es-time" data-testid="escape-timer">--:--</b></span>
      <span class="sal-spacer"></span>
      <button type="button" class="sal-topbtn" id="es-help" data-testid="escape-help">${esc(zt('z.help'))}</button>
      <button type="button" class="sal-topbtn" id="es-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
    </div>
    <div class="sal-prog" id="es-prog">
      <div class="sal-dots" id="es-dots" aria-hidden="true"></div>
      <span class="sal-qnum" id="es-qnum" data-testid="escape-qnum">1/3</span>
      <div class="sal-steps" id="es-steps" aria-hidden="true"></div>
      <div class="sal-prog-txt" id="es-prog-txt" role="status" aria-live="polite" data-testid="escape-todo"></div>
      <span class="sal-mode-chip solo" id="es-mode">${esc(zt('e.solo'))}</span>
    </div>
    <div class="sal-stage" id="es-stage">
      <div class="sal-canvas" id="es-canvas"></div>
      <div class="sal-bubble" id="es-bubble" role="status" aria-live="polite"></div>
      <button type="button" class="sal-camreset" id="es-camreset" aria-label="camera reset" title="🔄">🔄</button>
      <div class="sal-pad" id="es-pad" role="group" aria-label="move pad">
        <button type="button" class="sal-padbtn up" data-dir="up" aria-label="up">▲</button>
        <button type="button" class="sal-padbtn left" data-dir="left" aria-label="left">◀</button>
        <button type="button" class="sal-padbtn center" data-dir="stop" aria-label="stop">⏹</button>
        <button type="button" class="sal-padbtn right" data-dir="right" aria-label="right">▶</button>
        <button type="button" class="sal-padbtn down" data-dir="down" aria-label="down">▼</button>
      </div>
      <button type="button" class="zn-clickhere es-clickhere" id="es-clickhere" data-testid="escape-clickhere" hidden>${esc(zt('z.clickHere'))}</button>
    </div>
    <div class="sal-panel" id="es-panel" data-testid="escape-panel"></div>
  </div>`;

  const el = (id) => root.querySelector('#' + id);
  const panel = el('es-panel');
  const bubble = el('es-bubble');
  const clickHereBtn = el('es-clickhere');
  const progTxt = el('es-prog-txt');
  const qnumEl = el('es-qnum');
  const dotsEl = el('es-dots');
  const stepsEl = el('es-steps');

  // ---------- 3D 무대 ----------
  const stage = createZoneStage({
    canvasWrap: el('es-canvas'), stageEl: el('es-stage'), buildRoom: buildEscape, space: ESCAPE_SPACE,
    signs: ESCAPE_DOORS.map((d) => ({ id: 'door' + d.n, label: zt('e.door', { n: d.n }) })),
    padEl: el('es-pad'), camResetEl: el('es-camreset'),
    onTick: (dt, time) => tick(dt, time),
    onFloorTap: (tx, tz) => { if (!state.quiz) stage.walkTo(tx, tz, { type: 'tap' }); },
  });
  const world = stage.world;

  function setBubble(txt) { state.bubble = txt || ''; if (bubble && bubble.textContent !== txt) bubble.textContent = txt || ''; }
  function setTxt(elm, txt) { if (elm && elm.textContent !== txt) elm.textContent = txt; }
  function fmtMMSS(sec) { const s = Math.max(0, Math.ceil(sec)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function fmtClock(ms) { const s = Math.max(0, Math.round((ms || 0) / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; }
  function burst(emoji) {
    for (let i = 0; i < 6; i++) { const d = document.createElement('div'); d.className = 'sal-burst'; d.textContent = emoji; d.style.left = `${30 + Math.random() * 36}%`; d.style.top = `${36 + Math.random() * 20}%`; d.style.animationDelay = `${i * 0.07}s`; el('es-stage').appendChild(d); setTimeout(() => d.remove(), 1750); }
  }
  function curPlanDoor() { return state.plan[state.doorIdx] || null; }
  function doorInfo(n) { return ESCAPE_DOORS.find((d) => d.n === n) || null; }
  function doorTypeText(door) { return door.boss ? zt('e.boss') : zt(TYPE_LABEL[door.items[0]?.type] || 'e.choice'); }

  // ---------- 진행 HUD ----------
  function refreshHud() {
    const total = state.course ? state.course.doors : 3;
    dotsEl.innerHTML = state.plan.map((p, i) => `<span class="sal-dot ${state.doorsOpen.has(p.n) ? 'open' : (i === state.doorIdx && state.course && !state.escaped ? 'cur' : '')}">${state.doorsOpen.has(p.n) ? '✓' : p.n}</span>`).join('') || [1, 2, 3].map((n) => `<span class="sal-dot">${n}</span>`).join('');
    setTxt(qnumEl, state.escaped ? `${total}/${total}` : `${Math.min(total, state.doorIdx + 1)}/${total}`);
    if (stepsEl) stepsEl.innerHTML = (state.plan.length ? state.plan : Array.from({ length: total }, (_, i) => ({ n: i + 1 }))).map((p, i) => `<i class="sal-step ${state.doorsOpen.has(p.n) ? 'done' : (i === state.doorIdx && state.course && !state.escaped ? 'cur' : '')}"></i>`).join('');
    setTxt(el('es-score'), String(state.score));
    setTxt(progTxt, todoLine());
  }
  function todoLine() {
    if (state.escaped) return `🚪 ${zt('e.exitOpen')}`;
    if (!state.course) return `📍 ${zt('e.courseTitle')}`;
    const d = curPlanDoor(); if (!d) return '';
    return d.boss ? zt('e.todoBoss', { n: d.n, k: d.items.length }) : zt('e.todoBefore', { n: d.n });
  }
  function tick(dt) {
    if (state.finished) return;
    if (state.course && !state.escaped) {
      if (!state.timeUp) {
        state.timerLeft = Math.max(0, state.timerLeft - dt);
        world.setTimer(fmtMMSS(state.timerLeft), state.timerLeft <= 30);
        setTxt(el('es-time'), fmtMMSS(state.timerLeft));
        if (state.timerLeft <= 0) { state.timeUp = true; world.setTimer('00:00', true); setBubble(zt('e.timeUp')); }
      }
    }
    const d = curPlanDoor();
    if (d && !state.atDoor && !state.quiz && !state.escaped) {
      const di = doorInfo(d.n); const p = stage.pos;
      if (di && Math.hypot(p.x - di.ax, p.z - di.az) <= 0.62) arriveDoor();
    }
  }

  // ---------- 코스 고르기 ----------
  function renderCoursePicker() {
    panel.innerHTML = `
      <div class="sal-guide zn-guide es-picker" data-testid="escape-course-picker">
        <div class="sal-qhead"><span class="sal-chip zone">${esc(zt('z.todo'))}</span><span class="sal-chip game">🔐 ${esc(zt('sp.escape'))}</span></div>
        <div class="sal-guide-title">${esc(zt('e.courseTitle'))}</div>
        <div class="sal-guide-sub">${esc(zt('e.courseSub'))}</div>
        <div class="es-courses">
          ${ESCAPE_COURSES.map((c) => `<button type="button" class="es-course" data-course="${c.id}" data-testid="escape-course-${c.id}"><b>${esc(zt(c.nameKey))}</b><span>${esc(zt(c.descKey))}</span><i>${esc(zt('e.pick'))}</i></button>`).join('')}
        </div>
      </div>`;
    panel.querySelectorAll('.es-course').forEach((b) => b.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} startCourse(b.dataset.course); }));
  }

  function startCourse(courseId) {
    const c = ESCAPE_COURSES.find((x) => x.id === courseId) || ESCAPE_COURSES[0];
    state.course = c;
    state.plan = buildCoursePlan(state.bank, c);
    state.doorIdx = 0; state.doorsOpen = new Set(); state.atDoor = false; state.quiz = null;
    state.escaped = false; state.timeUp = false; state.timerLeft = c.seconds; state.startedAt = Date.now();
    state.score = 0; state.hints = 0; state.wrongTotal = 0; state.correctFirst = 0; state.answered = 0; state.review = [];
    // 문 보이기/숨기기 + 초기 상태
    ESCAPE_DOORS.forEach((d) => { const used = d.n <= c.doors; world.setDoorVisible(d.n, used); if (used) { const grp = world.doors.find((x) => x.n === d.n); if (grp) { grp.open = false; grp.ledMat.color.set('#ff3b30'); grp.doorLight.color.set('#ff4030'); grp.keyMat.map = grp.keyMat.map; } } });
    world.setLamps(0, c.doors);
    world.setExitOpen(false);
    world.setBoard(zt('e.boardTitle2'), state.plan.map((p) => `${p.n}. ${p.boss ? zt('e.boss') : zt(TYPE_LABEL[p.items[0]?.type] || 'e.choice')}`));
    world.setTimer(fmtMMSS(state.timerLeft), false);
    setTxt(el('es-time'), fmtMMSS(state.timerLeft));
    const d0 = curPlanDoor(); const di = doorInfo(d0.n);
    stage.teleport(0, 3.4);
    stage.setNavTarget(di.ax, di.az, { visible: true, color: '#ffd24a' });
    setBubble(zt('e.courseTitle') + ' · ' + zt(c.nameKey));
    refreshHud(); renderGuide();
  }

  // ---------- 문 안내 패널 ----------
  function renderGuide() {
    const d = curPlanDoor(); if (!d) return;
    const di = doorInfo(d.n);
    if (state.atDoor) {
      panel.innerHTML = `
      <div class="sal-guide zn-guide" data-testid="escape-guide">
        <div class="sal-qhead"><span class="sal-chip zone">${esc(zt('z.todo'))}</span><span class="sal-chip door">🔒 ${esc(zt('e.door', { n: d.n }))}</span><span class="sal-chip game">${esc(doorTypeText(d))}</span></div>
        <div class="sal-guide-title">${d.boss ? '👑 ' + esc(zt('e.boss')) + ' · ' : ''}${esc(zt('e.door', { n: d.n }))}</div>
        <div class="sal-guide-sub">${esc(zt(d.boss ? 'e.todoBoss' : 'e.todoBefore', { n: d.n, k: d.items.length }))}</div>
        <div class="sal-guide-btns"><button type="button" class="sal-btn sal-btn-amber sal-btn-big sal-btn-glow" id="es-enter" data-testid="escape-enter">${esc(zt('z.clickHere'))} · 🔢 ${esc(zt('e.door', { n: d.n }))}</button></div>
        <div class="sal-guide-tip">${esc(zt('z.here'))}</div>
      </div>`;
      panel.querySelector('#es-enter')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} enterDoor(); });
      return;
    }
    panel.innerHTML = `
      <div class="sal-guide zn-guide" data-testid="escape-guide">
        <div class="sal-qhead"><span class="sal-chip zone">${esc(zt('z.todo'))}</span><span class="sal-chip door">${esc(zt('e.step', { n: state.doorIdx + 1, total: state.plan.length }))}</span><span class="sal-chip game">${esc(doorTypeText(d))}</span></div>
        <div class="sal-guide-title" data-testid="escape-guide-title">${d.boss ? '👑 ' + esc(zt('e.boss')) + ' · ' : ''}${esc(zt('e.door', { n: d.n }))}</div>
        <div class="sal-guide-sub">${esc(zt('e.todoBefore', { n: d.n }))}</div>
        <div class="zn-st-list" data-testid="escape-door-list">
          ${state.plan.map((p, i) => `<div class="zn-st-row ${state.doorsOpen.has(p.n) ? 'done' : (i === state.doorIdx ? 'cur' : '')}"><span class="zn-st-no">${state.doorsOpen.has(p.n) ? '✅' : p.n}</span><span class="zn-st-em">${state.doorsOpen.has(p.n) ? '🔓' : '🔒'}</span><span class="zn-st-nm">${esc(zt('e.door', { n: p.n }))}</span><span class="zn-st-tag">${esc(doorTypeText(p))}</span></div>`).join('')}
        </div>
        <div class="sal-guide-btns"><button type="button" class="sal-btn sal-btn-amber sal-btn-big sal-btn-glow" id="es-go" data-testid="escape-go">${esc(zt('e.go'))}</button></div>
        <div class="sal-guide-tip">${esc(zt('e.todoBefore', { n: d.n }))} · ${esc(zt('e.exitLocked'))}</div>
      </div>`;
    panel.querySelector('#es-go')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} goToDoor(); });
  }
  let clickHereTimer = 0; // 2026-12-28: 3D 화면 가림 방지 — 잠깐 보였다가 자동 페이드
  function showClickHere(text) {
    clickHereBtn.textContent = text;
    clickHereBtn.hidden = false;
    clickHereBtn.classList.remove('is-faded');
    clearTimeout(clickHereTimer);
    clickHereTimer = setTimeout(() => { if (!clickHereBtn.hidden) clickHereBtn.classList.add('is-faded'); }, 3500);
  }
  function hideClickHere() { clearTimeout(clickHereTimer); clickHereBtn.hidden = true; }
  function goToDoor() {
    const d = curPlanDoor(); if (!d || state.quiz || state.escaped) return;
    const di = doorInfo(d.n); hideClickHere();
    stage.setNavTarget(di.ax, di.az, { visible: true, color: '#ffd24a' });
    setBubble(zt('e.todoBefore', { n: d.n }));
    stage.walkTo(di.ax, di.az, { type: 'auto', onDone: () => { if (curPlanDoor() && !state.atDoor) arriveDoor(); } });
  }
  function arriveDoor() {
    const d = curPlanDoor(); if (!d || state.atDoor || state.quiz) return;
    state.atDoor = true; stage.stopWalker(); stage.setNavTarget(0, 0, { visible: false });
    setBubble(zt('z.here'));
    showClickHere(`${zt('z.clickHere')} · 🔢 ${zt('e.door', { n: d.n })}`);
    renderGuide(); refreshHud();
  }
  clickHereBtn.addEventListener('click', () => { try { clickHereBtn.blur(); } catch (_) {} try { sfx.sfxTap(); } catch (_) {} clickHereBtn.classList.add('is-faded'); enterDoor(); });

  // ---------- 문 문제 (같은 문에서 보스면 3문제 연속) ----------
  function setupItem(Q) {
    const item = Q.items[Q.bi]; Q.item = item; Q.wrong = 0; Q.revealed = false; Q.passed = false; Q.fb = ''; Q.fbKind = ''; Q.hintShown = false; Q.typed = '';
    if (item.type === 'order') { Q.tokens = item.tokens.map((w, i) => ({ w, id: i })); Q.placed = []; if (Q.tokens.map((x) => x.w).join(' ') === (item.answer || '').replace(/\.$/, '')) Q.tokens.reverse(); }
  }
  function enterDoor() {
    const d = curPlanDoor(); if (!d) return;
    hideClickHere();
    state.quiz = { door: d, boss: d.boss, items: d.items, bi: 0, item: null, wrong: 0, revealed: false, passed: false, fb: '', fbKind: '', hintShown: false, typed: '', tokens: [], placed: [], opened: false };
    setupItem(state.quiz);
    setBubble(`${d.boss ? '👑 ' + zt('e.boss') : '🔒 ' + zt('e.door', { n: d.n })} — ${doorTypeText(d)}`);
    renderQuiz(true);
  }

  function hintText(item) {
    if (item.type === 'typing') return (isEnUi() ? '' : (item.hint || '')) || wordPattern(item.answer);
    if (item.type === 'order') return `${zt('e.orderHint')} · ‘${String(item.answer || '').split(' ')[0]}’`;
    return wordPattern(item.answer);
  }

  function renderQuiz(focus = false) {
    const Q = state.quiz; if (!Q) return;
    const it = Q.item; const locked = Q.passed || Q.revealed;
    const typeName = zt(TYPE_LABEL[it.type] || 'e.choice');
    let body = '';
    if (it.type === 'choice' || it.type === 'blank') {
      body = `<div class="sal-prompt">${it.type === 'blank' ? '📝 ' + esc(zt('e.blank')) : '🔍 ' + esc(zt('e.choice'))}</div>
        <div class="sal-sentence big"><span class="sal-sentence-ko">${esc(it.prompt)}</span></div>
        <div class="sal-opts col" data-testid="escape-options">${it.options.map((o, i) => `<button type="button" class="sal-opt word2 ${Q.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}><b>${esc(o.t)}</b></button>`).join('')}</div>`;
    } else if (it.type === 'typing') {
      body = `<div class="sal-prompt">⌨️ ${esc(zt('e.typing'))}</div>
        <div class="sal-sentence big"><span class="sal-sentence-ko">${esc(it.prompt)}</span></div>
        <div class="sal-type-row">
          <input id="es-type-input" class="sal-type-input" data-testid="escape-type-input" type="text" value="${esc(Q.typed || '')}" placeholder="${esc(zt('b.inputPh'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${locked ? 'disabled' : ''}>
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="es-type-check" data-testid="escape-type-check" ${locked ? 'disabled' : ''}>${esc(zt('b.check'))}</button>
        </div>`;
    } else if (it.type === 'order') {
      const slots = Q.tokens.map((_, i) => { const t2 = Q.placed[i]; return `<span class="sal-slot ${t2 ? 'filled' : ''}">${t2 ? esc(t2.w) : '＿'}</span>`; }).join('<span class="sal-slot-plus">+</span>');
      body = `<div class="sal-prompt">🧩 ${esc(zt('e.order'))}</div>
        <div class="sal-note">${esc(it.prompt)}</div>
        <div class="sal-slots" data-testid="escape-slots">${slots}</div>
        <div class="sal-tiles" data-testid="escape-tiles">${Q.tokens.map((t2) => { const used = Q.placed.some((p) => p.id === t2.id); return `<button type="button" class="sal-tile ${used ? 'used' : ''}" data-tile="${t2.id}" ${locked || used ? 'disabled' : ''}>${esc(t2.w)}</button>`; }).join('')}</div>`;
    }
    panel.innerHTML = `
      <div class="sal-quiz es-quiz" data-testid="escape-quiz" data-type="${esc(it.type)}">
        <div class="sal-qhead">
          <span class="sal-chip door" data-testid="escape-door-chip">${Q.boss ? '👑 ' : '🔒 '}${esc(zt('e.door', { n: Q.door.n }))} · ${esc(typeName)}</span>
          <span class="sal-chip zoneq" data-testid="escape-step-chip">${esc(zt('e.step', { n: state.doorIdx + 1, total: state.plan.length }))}</span>
          ${Q.boss ? `<span class="sal-chip game" data-testid="escape-boss-chip">${esc(zt('e.bossProg', { i: Q.bi + 1, n: Q.items.length }))}</span>` : ''}
          ${Q.hintShown && !locked ? `<span class="sal-chip hinton">${esc(zt('b.hint'))}</span>` : ''}
        </div>
        ${body}
        ${Q.passed ? `<div class="sal-passed" data-testid="escape-passed"><div class="sal-passed-ans"><b>${esc(it.answer)}</b>${it.why ? `<span>${esc(it.why)}</span>` : ''}</div></div>` : ''}
        ${Q.fb ? `<div class="sal-fb ${Q.fbKind}" data-testid="escape-fb">${esc(Q.fb)}</div>` : ''}
        ${!Q.passed && !Q.revealed && Q.hintShown ? `<div class="sal-hint" data-testid="escape-hint"><b>${esc(zt('b.hint'))}</b><span>${esc(hintText(it))}</span></div>` : ''}
        ${Q.revealed && !Q.passed ? `<div class="sal-reveal" data-testid="escape-reveal">
            <div class="sal-reveal-top"><span class="sal-reveal-tag">${esc(zt('b.answer'))}</span><b class="sal-reveal-ans">${esc(it.answer)}</b></div>
            ${it.why ? `<div class="sal-reveal-tip">${esc(it.why)}</div>` : ''}
            <span class="sal-badge review">${esc(zt('b.reviewLater'))}</span>
            <button type="button" class="sal-btn sal-btn-green sal-btn-big sal-follow" id="es-follow" data-testid="escape-follow">${esc(zt('e.follow'))}</button>
          </div>` : ''}
        ${Q.passed ? `<div class="sal-opening">${esc(Q.fbKind === 'ok2' ? zt('b.reviewLater') : zt('e.pass'))}</div>` : ''}
      </div>`;
    // ---- 이벤트 ----
    panel.querySelectorAll('.sal-opt[data-i]').forEach((b) => b.addEventListener('click', () => {
      if (Q.passed || Q.revealed) return;
      const o = it.options[Number(b.dataset.i)]; if (!o) return;
      if (o.correct) onCorrect(); else onWrong();
    }));
    const inp = panel.querySelector('#es-type-input');
    if (inp) {
      inp.addEventListener('input', () => { Q.typed = inp.value; });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitType(); } });
    }
    panel.querySelector('#es-type-check')?.addEventListener('click', submitType);
    function submitType() {
      if (Q.passed || Q.revealed) return;
      const v = inp ? inp.value : Q.typed; Q.typed = v;
      if (!normalizeKo(v)) return toast(zt('b.tryAgain'));
      if (answerMatches(v, [it.answer, ...(it.accept || [])])) onCorrect(); else onWrong();
    }
    panel.querySelectorAll('.sal-tile[data-tile]').forEach((b) => b.addEventListener('click', () => {
      if (Q.passed || Q.revealed) return;
      const id = Number(b.dataset.tile); if (Q.placed.some((p) => p.id === id)) return;
      const tile = Q.tokens.find((x) => x.id === id); if (!tile) return;
      Q.placed.push(tile); try { sfx.sfxTap(); } catch (_) {}
      if (Q.placed.length === Q.tokens.length) {
        if (orderCorrect(Q.tokens.map((x) => x.w), Q.placed.map((x) => x.w), it.answer)) onCorrect(); else onWrong();
      } else renderQuiz();
    }));
    panel.querySelector('#es-follow')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} follow(); });
    panel.scrollTop = 0;
    if (focus) { const ip = panel.querySelector('#es-type-input'); if (ip) { try { ip.focus({ preventScroll: true }); } catch (_) {} } }
  }

  function onCorrect() {
    const Q = state.quiz; if (!Q || Q.passed || Q.revealed) return;
    const pts = pointsFor(Q.wrong, false);
    Q.passed = true; state.score += pts; state.answered++; if (Q.wrong === 0) state.correctFirst++;
    Q.fb = zt('fb.correct'); Q.fbKind = 'ok';
    try { sfx.sfxCorrect(); } catch (_) {} burst('✅');
    setBubble(`${zt('fb.correct')} +${pts}`);
    renderQuiz(); refreshHud();
    const ref = Q;
    setTimeout(() => { if (!cancelled && state.quiz === ref && Q.passed) advanceDoorQuiz(); }, 900);
  }
  function onWrong() {
    const Q = state.quiz; if (!Q || Q.passed || Q.revealed) return;
    Q.wrong++; state.wrongTotal++;
    try { sfx.sfxWrong(); } catch (_) {}
    world.flashLock(Q.door.n);
    if (Q.wrong === 1) { Q.hintShown = true; state.hints++; Q.fb = zt('e.wrong1'); Q.fbKind = 'no1'; if (Q.item.type === 'order') Q.placed = []; }
    else { Q.revealed = true; Q.fb = zt('e.wrong2'); Q.fbKind = 'no2'; state.review.push(Q.item.id); if (Q.item.type === 'order') Q.placed = []; }
    setBubble(Q.fb);
    renderQuiz(); refreshHud();
  }
  function follow() {
    const Q = state.quiz; if (!Q || !Q.revealed || Q.passed) return;
    Q.passed = true; Q.fb = zt('b.reviewLater'); Q.fbKind = 'ok2'; state.score += 20; state.answered++;
    try { sfx.sfxCorrect(); } catch (_) {}
    renderQuiz(); refreshHud();
    const ref = Q;
    setTimeout(() => { if (!cancelled && state.quiz === ref && Q.passed) advanceDoorQuiz(); }, 650);
  }
  function advanceDoorQuiz() {
    const Q = state.quiz; if (!Q) return;
    if (Q.boss && Q.bi < Q.items.length - 1) { Q.bi++; setupItem(Q); renderQuiz(true); return; }
    openDoor();
  }
  function openDoor() {
    const Q = state.quiz; if (!Q || Q.opened) return;
    Q.opened = true;
    const d = Q.door; state.quiz = null; state.atDoor = false;
    state.doorsOpen.add(d.n);
    world.setDoorOpen(d.n, true);
    world.setLamps(state.doorsOpen.size, state.course.doors);
    world.setBoard(zt('e.boardTitle2'), state.plan.map((p) => `${state.doorsOpen.has(p.n) ? '✅' : p.n}. ${p.boss ? zt('e.boss') : zt(TYPE_LABEL[p.items[0]?.type] || 'e.choice')}`));
    try { sfx.sfxDoor(); } catch (_) {} burst('🔓');
    setBubble(zt('e.openDoor', { n: d.n }));
    if (state.doorsOpen.size >= state.plan.length) { escapeComplete(); return; }
    state.doorIdx++;
    const nd = curPlanDoor(); const di = doorInfo(nd.n);
    stage.setNavTarget(di.ax, di.az, { visible: true, color: '#ffd24a' });
    refreshHud(); renderGuide();
  }

  // ---------- 탈출 완료 ----------
  function escapeComplete() {
    state.escaped = true;
    const elapsed = Date.now() - state.startedAt;
    world.setExitOpen(true);
    stage.setNavTarget(ESCAPE_EXIT.ax, ESCAPE_EXIT.az, { visible: true, color: '#3cff9c' });
    try { sfx.sfxFanfare(); } catch (_) {}
    burst('🎉'); burst('✨'); burst('🚪'); burst('💛');
    setBubble(zt('e.exitOpen'));
    refreshHud();
    const total = state.plan.length;
    panel.innerHTML = `
      <div class="sal-donepanel" data-testid="escape-donepanel">
        <div class="sal-done-title">${esc(zt('e.escaped'))}</div>
        <div class="sal-done-sub">${esc(zt('e.escapedSub', { n: total }))}</div>
        <div class="sal-c-stats"><div class="sal-cstat"><b>${fmtClock(elapsed)}</b><span>${esc(zt('e.time'))}</span></div><div class="sal-cstat"><b>${state.score}</b><span>${esc(zt('e.score'))}</span></div><div class="sal-cstat"><b>${state.hints}</b><span>${esc(zt('e.hints'))}</span></div></div>
        <div class="sal-done-btns">
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="es-again" data-testid="escape-again">${esc(zt('e.again'))}</button>
          <button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="es-other" data-testid="escape-other">${esc(zt('e.otherCourse'))}</button>
          <button type="button" class="sal-btn sal-btn-white" id="es-tohome">${esc(zt('z.toHome'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-escape' })}
      </div>`;
    panel.querySelector('#es-again')?.addEventListener('click', () => retrySameCourse());
    panel.querySelector('#es-other')?.addEventListener('click', () => backToCourses());
    panel.querySelector('#es-tohome')?.addEventListener('click', () => { location.hash = '#/'; });
    openModal(`
      <div class="sal-complete es-complete" data-testid="escape-complete">
        <button class="x" data-close>✕</button>
        <div class="sal-c-big">🔓</div>
        <h2>${esc(zt('e.escaped'))}</h2>
        <p class="sal-c-sub">${esc(zt('e.escapedSub', { n: total }))}</p>
        <div class="sal-c-badges"><span class="sal-badge battle">${esc(zt('e.escapedBadge'))}</span><span class="sal-badge review">${esc(zt('e.hintTaken', { n: state.hints }))}</span></div>
        <div class="sal-c-stats">
          <div class="sal-cstat"><b>${fmtClock(elapsed)}</b><span>${esc(zt('e.time'))}</span></div>
          <div class="sal-cstat"><b>${state.score}</b><span>${esc(zt('e.score'))}</span></div>
          <div class="sal-cstat"><b>${total}</b><span>${esc(zt('e.boardTitle2'))}</span></div>
        </div>
        <div class="sal-c-actions">
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="es-m-again" data-testid="escape-modal-again">${esc(zt('e.again'))}</button>
          <button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="es-m-other" data-testid="escape-modal-other">${esc(zt('e.otherCourse'))}</button>
          <button type="button" class="sal-btn sal-btn-white" id="es-m-home">${esc(zt('z.toHome'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-escape-m' })}
      </div>`, { onMount: (m) => {
        m.querySelector('#es-m-again')?.addEventListener('click', () => { closeModal(); retrySameCourse(); });
        m.querySelector('#es-m-other')?.addEventListener('click', () => { closeModal(); backToCourses(); });
        m.querySelector('#es-m-home')?.addEventListener('click', () => { closeModal(); location.hash = '#/'; });
      } });
    try { store.savePlay({ id: 'e' + Date.now().toString(36), roomCode: 'ESCAPE-' + state.course.id.toUpperCase(), learner, level: state.course.id, place: 'escape', goal: total, stamps: total, score: state.score, correct: state.correctFirst, total, questions: total, durationMs: elapsed, completed: true, startedAt: new Date(state.startedAt).toISOString(), endedAt: new Date().toISOString(), answers: [], attempts: state.wrongTotal, mode: 'escape-3d', hintsUsed: state.hints }); } catch (_) {}
  }
  function resetRoom3D() {
    try { closeModal(); } catch (_) {}
    ESCAPE_DOORS.forEach((d) => world.setDoorOpen(d.n, false));
    world.setExitOpen(false);
    state.escaped = false;
  }
  function retrySameCourse() {
    resetRoom3D();
    // 문을 다시 잠그기: setDoorOpen(false)만으로는 🔓 라벨이 남으므로 다시 그릴 수 있게 위치만 초기화 → page reload 대신 같은 코스 재시작
    const cid = state.course.id;
    // 문 라벨 초기화를 위해 공개 API 대신 화면 새로 열기
    location.hash = `#/escape?course=${encodeURIComponent(cid)}&r=${Date.now().toString(36)}`;
  }
  function backToCourses() {
    resetRoom3D();
    state.course = null; state.plan = []; state.doorIdx = 0; state.doorsOpen = new Set(); state.quiz = null; state.atDoor = false;
    clickHereBtn.hidden = true; stage.setNavTarget(0, 0, { visible: false });
    world.setLamps(0, 0);
    stage.teleport(0, 3.4);
    refreshHud(); renderCoursePicker();
  }

  // ---------- 시작 ----------
  refreshHud();
  panel.innerHTML = `<div class="sal-donepanel"><div class="sal-done-sub">⏳ …</div></div>`;
  loadEscapeBank().then((bank) => {
    if (cancelled) return;
    state.bank = bank;
    const wanted = query && query.course && ESCAPE_COURSES.find((c) => c.id === query.course);
    if (wanted) startCourse(wanted.id); else { refreshHud(); renderCoursePicker(); }
  }).catch((e) => { console.warn('[escape] bank', e); panel.innerHTML = `<div class="sal-donepanel"><div class="sal-done-sub">⚠️ 문제를 불러오지 못했어요. 새로고침해 주세요.</div></div>`; });

  setTimeout(() => { if (!cancelled) maybeShowHowTo('space.escape'); }, 30);

  el('es-sound').addEventListener('click', (e) => { sfx.setMuted(!sfx.isMuted()); e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊'; });
  el('es-help').addEventListener('click', () => showHowTo('space.escape'));
  el('es-home').addEventListener('click', () => { cleanup(); location.hash = '#/'; });

  function cleanup() {
    if (cancelled) return; cancelled = true;
    try { stage.dispose(); } catch (_) {}
  }

  // ---------- QA · 디버그 훅 ----------
  const inst = {
    cleanup, stage, state,
    debug: {
      get state() {
        const Q = state.quiz;
        return { course: state.course ? state.course.id : null, doorIdx: state.doorIdx, atDoor: state.atDoor, doorsOpen: [...state.doorsOpen], escaped: state.escaped, score: state.score, hints: state.hints, wrongTotal: state.wrongTotal, timeLeft: +state.timerLeft.toFixed(1), timeUp: state.timeUp, plan: state.plan.map((p) => ({ n: p.n, boss: p.boss, types: p.items.map((i) => i.type), ids: p.items.map((i) => i.id) })), quiz: Q ? { door: Q.door.n, bi: Q.bi, id: Q.item.id, type: Q.item.type, wrong: Q.wrong, revealed: Q.revealed, passed: Q.passed, fb: Q.fb } : null };
      },
      get current() {
        const Q = state.quiz; if (!Q) return null; const it = Q.item;
        return { id: it.id, type: it.type, prompt: it.prompt, answer: it.answer, accept: it.accept || [], options: it.options || null, tokens: Q.tokens ? Q.tokens.map((x) => x.w) : null, placed: Q.placed ? Q.placed.map((x) => x.w) : null };
      },
      get orderAnswer() { const Q = state.quiz; return Q ? Q.item.answer : null; },
      get avatar() { const p = stage.pos; return { x: +p.x.toFixed(2), z: +p.z.toFixed(2) }; },
      doorPos(n) { const d = doorInfo(n); return d ? { ax: d.ax, az: d.az } : null; },
      pickCourse(id) { startCourse(id); },
      go() { goToDoor(); },
      arrive() { arriveDoor(); },
      enter() { enterDoor(); },
      teleport(x, z) { stage.teleport(x, z); },
      backToCourses() { backToCourses(); },
      setTimerLeft(s) { state.timerLeft = s; },
      answerCorrect() {
        const Q = state.quiz; if (!Q || Q.passed || Q.revealed) return false;
        const it = Q.item;
        if (it.type === 'choice' || it.type === 'blank') { const i = it.options.findIndex((o) => o.correct); if (i >= 0) onCorrect(); return true; }
        if (it.type === 'typing') { Q.typed = it.answer; onCorrect(); return true; }
        if (it.type === 'order') {
          const norm = (s) => String(s || '').toLowerCase().replace(/[.,!?;:]+/g, '').trim();
          const words = String(it.answer || '').replace(/[.,!?;:]+$/, '').split(/\s+/);
          const used = new Set(); const placed = [];
          for (const w of words) { const t = Q.tokens.find((x) => !used.has(x.id) && norm(x.w) === norm(w)) || Q.tokens.find((x) => !used.has(x.id)); if (t) { used.add(t.id); placed.push(t); } }
          Q.placed = placed; onCorrect(); return true;
        }
        return false;
      },
      answerWrong() { const Q = state.quiz; if (Q && !Q.passed && !Q.revealed) onWrong(); },
      follow() { follow(); },
    },
  };
  window.__escape = inst;
  return inst;
}
