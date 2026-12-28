// 영고학원 3D 영어 방탈출 — 3D 영어학원 탈출 플레이 화면
import { createEngine, makeTextureLoader, attachOrbit, THREE, labelSprite, canvasTex } from '../three/engine.js';
import { buildAcademy } from '../three/academy.js';
import { createAvatar } from '../three/avatar.js';
import { createActionRunner } from '../three/action-queue.js';
import { t, pick, getLang, esc, numUnit } from '../core/i18n.js';
import { openModal, closeModal, toast, fmtTime } from '../core/ui.js';
import { generateRound, CATEGORY_KEYS } from '../data/quiz.js';
import { buildMissionRound } from '../data/mission-quiz.js?v=20261228-lingo1';
import { getActions, matchSpoken, buildActionChoices } from '../data/actions.js';
import { COMMANDS, CHAIN_CHIPS, DEST_LABELS, parseChain, matchCommand } from '../data/commands.js?v=20261228-lingo1';
import { pickReviewExpressions } from '../data/review-expressions.js?v=20261228-lingo1';
import { requestAI, readCache, writeCache, cancelAI } from '../core/ai-command.js?v=20261228-lingo1';
import * as sfx from '../core/sfx.js';
import * as bgm from '../core/bgm.js?v=20261228-lingo1';
import { speak, stopSpeak } from '../core/tts.js?v=20261228-lingo1';
import * as store from '../core/store.js';
import { HUB_URL } from './common.js';
import { DICT } from '../data/i18n-dict.js?v=20261228-lingo1';
import { studyBackBoxHtml, missedLessonsHtml, missionStudyBoxHtml, studyQuickLinkHtml, resolveLessonKey, lessonUrl, lessonTitle, missionLessonKey, STUDY_DASHBOARD_URL, SENTENCE_GUIDE_URL } from '../data/study-links.js?v=20261228-lingo1';

const MOVE_KEY_CODES = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const CTRL_KEY = 'yg3d_ctrl_mode_v1';

// 로비 바닥 행동 스테이션 (가구 사이 빈 공간)
const SPOTS = [
  { x: 0.0, z: 2.6 }, { x: 2.4, z: 2.4 }, { x: 4.4, z: 1.8 }, { x: -1.2, z: 0.8 },
  { x: 1.6, z: 0.2 }, { x: 3.8, z: -0.6 }, { x: 0.2, z: -2.2 }, { x: 2.8, z: -3.2 },
  { x: -3.0, z: 2.8 }, { x: 5.2, z: 0.9 }, { x: -0.6, z: -4.0 }, { x: 4.4, z: -3.4 },
];
// 말로 이동하는 구역 목적지 (아바타 도착 지점 + 바라볼 곳 + 안내 문구)
const ZONE_SPOTS = {
  gotoCafe: { x: 5.0, z: -1.2, look: [7.0, -1.4], bubbleKey: 'play.zoneCafe', say: 'Café Zone' },
  gotoAirport: { x: 5.0, z: 3.6, look: [6.4, 4.9], bubbleKey: 'play.zoneAirport', say: 'Airport Zone' },
  gotoBooth: { x: -3.9, z: 4.4, look: [-6.2, 4.85], bubbleKey: 'play.zoneBooth', say: 'Speaking Booth' },
  gotoReception: { x: -0.3, z: -3.5, look: [-0.5, -5.4], bubbleKey: 'play.zoneReception', say: 'Reception' },
};

export function mountPlay(root, { room, onExit }) {
  const params = room || {};
  // ---------- 🚶 자동 이동 가드 (성헌님 10번 원칙 · 2026-12-22) ----------
  //  · 혼자 하는 방탈출·훈련 모드(people=solo · escape)에서만 허용!
  //  · 배틀·대회·멀티플레이(mode=battle / tournament / multi · people=duo|team|n)에서는 버튼 자체를 숨기고 호출도 차단!
  function isAutoMoveBlocked() {
    const blockedModes = ['battle', 'tournament', 'multi', 'multiplayer', 'ranked', 'rank'];
    if (params.mode && blockedModes.includes(String(params.mode).toLowerCase())) return true;
    if (params.people && params.people !== 'solo') return true; // 같이 하기(2인·팀·N명) = 멀티플레이 → 자동 금지
    const qlist = [];
    try { qlist.push(new URLSearchParams(location.search)); } catch (_) {}
    try { qlist.push(new URLSearchParams(String(location.hash || '').split('?')[1] || '')); } catch (_) {}
    for (const q of qlist) {
      const m = String(q.get('mode') || '').toLowerCase();
      if (m && blockedModes.includes(m)) return true;
      if (q.get('tournament') != null || q.get('battle') != null) return true;
      if (q.get('people') && q.get('people') !== 'solo') return true;
    }
    return false;
  }
  const AUTO_ALLOWED = !isAutoMoveBlocked();
  const level = params.level === 'inter' ? 'inter' : 'beginner';
  const goal = Math.max(3, Math.min(12, Number(params.goal) || 10));
  const place = params.place || 'lobby';
  const learner = params.learner || store.getSavedName() || '—';
  const roomCode = params.code || 'DEMO';
  const topLessonKey = missionLessonKey(level);
  // ---------- 🧭 목적지 / 좌석 이름 7개국어 (빠른 이동 칩 · 도착 말풍선) ----------
  function destLabel(idOrObj) {
    const id = typeof idOrObj === 'string' ? idOrObj : (idOrObj && idOrObj.id) || '';
    const d = (typeof idOrObj === 'object' && idOrObj) || DEST_LABELS[id] || null;
    const key = (d && d.labelKey) || (DEST_LABELS[id] && DEST_LABELS[id].labelKey);
    if (key) return t(key);
    if (d && d.label) return d.label;
    return id || String(idOrObj || '');
  }
  function seatLabel(seat) {
    if (!seat) return '';
    if (seat.tag === 'window') return t('nav.place.windowSeat');
    if (seat.id === 'chair-cafe-s' || seat.id === 'chair-cafe-n') return t('nav.place.cafeChair');
    return t('nav.place.chair');
  }

  // ---------- 상태 ----------
  let actions = shuffle(getActions(level).slice(0, goal));
  // 🎯 확인 문제(round)는 미션(actions)과 순서·주제가 1:1 로 맞는 문제만 출제한다 (mission-quiz.js · 2026-12-22 quizctx)
  let round = buildMissionRound(actions, level, getLang(), params.seed ?? null);
  const startedAt = Date.now();
  const state = {
    idx: 0, stamps: 0, score: 0, correct: 0, total: 0, answers: [], missions: [],
    phase: 'mission', // mission | acting | quiz | answered | exit | done
    running: true, listening: false, attempts: 0, finished: false,
  };
  // 🎯 30초 오늘의 표현 3개 복습 상태 (라운드 클리어 모달에서 사용)
  const review = { items: [], idx: 0, done: new Set(), completed: false, recog: null, listening: false, active: false, timer: 0, tries: {} };
  // 🚶 자동 이동 상태 — 아바타만 다음 미션 앞까지 걸어갑니다. 문제(미션·퀴즈)는 절대 대신 풀지 않습니다!
  const autoState = { on: false, used: false, walking: false };
  function stopReviewRecog() {
    clearTimeout(review.timer);
    if (review.recog) { try { review.recog.abort ? review.recog.abort() : review.recog.stop(); } catch (_) {} }
    review.recog = null; review.listening = false;
  }
  // 🔁 0.75x 천천히 듣기 → 따라 말하기 (쉐도우 스피킹) 상태
  const shadow = { active: false, tries: 0, passed: false, recog: null, listening: false, timer: 0, target: '', doneTimer: 0 };
  let timerId = 0;
  let cancelled = false;
  let currentQ = null;
  let bubbleTimer = 0;
  let bonusPool = null;

  // ---------- HTML ----------
  root.innerHTML = `
  <div class="play-page">
    <div class="play-top">
      <button class="pt-btn pt-home" id="pg-home">🏠 ${esc(t('nav.home'))}</button>
      <a class="pt-btn" id="pg-hub" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="pt-title">🏫 ${esc(t('place.lobby').replace('🏫 ', ''))}</span>
      <span class="pt-pill hide-sm">${esc(t('play.room'))} <b>${esc(roomCode)}</b></span>
      <span class="pt-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="pt-pill">⭐ <b id="pg-score">0</b></span>
      <span class="pt-pill">⏱ <b id="pg-time">00:00</b></span>
      <span class="spacer"></span>
      <a class="pt-btn wz-top-chip" id="pg-wz" data-testid="study-play-chip" data-lesson="${esc(topLessonKey)}" href="${esc(lessonUrl(topLessonKey))}" target="_blank" rel="noopener" title="${esc(`${t('study.chipTitle')} · ${lessonTitle(topLessonKey)}`)}">${esc(t('study.chipShort'))}</a>
      <button class="pt-btn" id="pg-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
      <button class="pt-btn" id="pg-install">📲</button>
    </div>
    <div class="cmd-bar" id="pg-cmd" title="${esc(t('play.cmdHint'))}">
      <button class="cmd-mic" id="pg-cmd-mic">${esc(t('play.cmdMic'))}</button>
      <div class="cmd-chips" id="pg-cmd-chips">
        ${COMMANDS.map((c) => `<button class="cmd-chip" data-cmd="${c.id}">${c.emoji} ${esc(c.label)}</button>`).join('')}
      </div>
    </div>
    <div class="ctrl-bar" id="pg-ctrlbar">
      <div class="ctrl-switch" role="tablist" aria-label="${esc(t('ctrl.aria'))}">
        <button type="button" class="cs-btn" id="pg-ctrl-voice" data-ctrl="voice" role="tab" aria-selected="true">🎤 ${esc(t('ctrl.voice'))}</button>
        <button type="button" class="cs-btn" id="pg-ctrl-keys" data-ctrl="keys" role="tab" aria-selected="false">⌨️ ${esc(t('ctrl.keys'))}</button>
      </div>
      <div class="voice-bar" id="pg-voicebar">
        <form class="vb-form" id="pg-cmd-form" autocomplete="off">
          <input class="vb-input" id="pg-cmd-input" type="text" enterkeyhint="done" placeholder="${esc(t('ctrl.voicePlaceholder'))}" aria-label="${esc(t('ctrl.voicePlaceholder'))}">
          <button type="submit" class="vb-send" aria-label="${esc(t('ctrl.send'))}">▶</button>
        </form>
        <div class="vb-chips" id="pg-chain-chips"></div>
      </div>
      <div class="keys-hint" id="pg-keyshint">${esc(t('ctrl.keysHint'))}</div>
    </div>
    <div class="nav-strip${AUTO_ALLOWED ? ' auto-wrap' : ''}" id="pg-nav" role="status" aria-live="polite">
      <span class="nav-badge" id="pg-nav-badge">${esc(t('nav.badge'))}</span>
      <span class="nav-info" id="pg-nav-info"></span>
      <button type="button" class="nav-go" id="pg-nav-go">${esc(t('nav.go'))}</button>
      ${AUTO_ALLOWED ? `<button type="button" class="nav-auto" id="pg-auto" data-testid="pg-auto" aria-pressed="false" aria-label="${esc(t('autoMove.aria'))}" title="${esc(t('autoMove.aria'))}" data-auto-used="0">${esc(t('autoMove.off'))}</button>` : ''}
    </div>
    <div class="play-stage" id="pg-stage">
      <div class="play-canvas-wrap" id="pg-canvas"></div>
      <div class="level-badge ${level}" id="pg-level">${esc(level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${esc(numUnit(goal, 'create.stampsUnit'))}</div>
      <div class="exit-hint" id="pg-exit">${esc(t('play.exitLocked'))}</div>
      <div class="stamp-bar" id="pg-stamps"></div>
      <div class="mission-sub" id="pg-missionsub" data-testid="mission-sub" aria-live="polite"></div>
      <div class="move-hint" id="pg-movehint">${esc(t('play.moveHint'))}</div>
      <div class="move-dock" id="pg-movedock">
        <div class="move-pad" id="pg-pad" role="group" aria-label="${esc(t('play.movePad'))}">
          <button type="button" class="mp-btn mp-up" data-dir="up" aria-label="${esc(t('play.moveUp'))}">▲</button>
          <button type="button" class="mp-btn mp-left" data-dir="left" aria-label="${esc(t('play.moveLeft'))}">◀</button>
          <button type="button" class="mp-btn mp-center" data-dir="stop" aria-label="${esc(t('play.moveStop'))}">⏹</button>
          <button type="button" class="mp-btn mp-right" data-dir="right" aria-label="${esc(t('play.moveRight'))}">▶</button>
          <button type="button" class="mp-btn mp-down" data-dir="down" aria-label="${esc(t('play.moveBack'))}">▼</button>
        </div>
      </div>
      <button type="button" class="quick-toggle" id="pg-quick-toggle" data-testid="quick-toggle" aria-expanded="false" aria-controls="pg-quick">${esc(t('play.quickToggle'))}</button>
      <div class="quick-chips" id="pg-quick" aria-label="${esc(t('play.quickMove'))}"></div>
      <div class="cam-ctl" id="pg-camctl" role="group" aria-label="${esc(t('cam.group'))}">
        <button type="button" class="cam-btn" data-cam="left" aria-label="${esc(t('cam.left'))}" title="${esc(t('cam.left'))}">◀</button>
        <button type="button" class="cam-btn cam-reset" data-cam="reset" aria-label="${esc(t('cam.reset'))}" title="${esc(t('cam.reset'))}">🔄</button>
        <button type="button" class="cam-btn" data-cam="right" aria-label="${esc(t('cam.right'))}" title="${esc(t('cam.right'))}">▶</button>
      </div>
      <button type="button" class="arrive-cta" id="pg-arrive-cta" data-testid="arrive-cta" hidden>
        <span class="ac-emoji" id="pg-ac-emoji" aria-hidden="true">🙋</span>
        <span class="ac-text" id="pg-ac-text"></span>
      </button>
      <div class="ai-pill" id="pg-ai-pill" hidden role="status" aria-live="polite"></div>
      <div class="assistant-bubble" id="pg-bubble">${esc(t('play.sayThis'))}</div>
    </div>
    <button type="button" class="panel-slim" id="pg-panelslim" aria-expanded="false"><span class="ps-text" id="pg-panelslim-text"></span><span class="ps-act" id="pg-panelslim-act"></span></button>
    <div class="play-panel" id="pg-panel"></div>
  </div>`;

  const stage = root.querySelector('#pg-stage');
  const canvasWrap = root.querySelector('#pg-canvas');
  const panel = root.querySelector('#pg-panel');
  // 우하단 빠른 이동 칩 (독도 전시관 퀵 칩 감성) — 학교 장소로 바로 걷기
  const quickEl = root.querySelector('#pg-quick');
  const quickToggle = root.querySelector('#pg-quick-toggle');
  function renderQuickChips() {
    if (!quickEl) return;
    const items = ['board', 'teacher_desk', 'bookshelf', 'door', 'cafe'].map((d) => [d, (DEST_LABELS[d] && DEST_LABELS[d].emoji) || '📍', destLabel(d)]);
    quickEl.innerHTML = items.map(([d, ic, lb]) => `<button type="button" class="quick-chip" data-qdest="${d}"><span class="qc-ic">${ic}</span>${esc(lb)}</button>`).join('');
    quickEl.querySelectorAll('.quick-chip').forEach((b) => b.addEventListener('click', () => {
      try { b.blur(); } catch (_) {}
      const d = b.dataset.qdest; if (!d || cancelled) return;
      setQuickOpen(false); // 고른 뒤에는 서랍을 닫아 3D 화면을 보여 줍니다
      stopListen(); stopSpeak();
      cancelCommands(); stopMoving(); move.keys.clear();
      const it = items.find((x) => x[0] === d) || ['', '📍', d];
      runTokens([{ t: 'goto', dest: d, emoji: it[1], label: it[2] }]);
    }));
  }
  // 📍 장소 이동 서랍(모바일 ≤980 · 자판 모드) — 5개 장소 칩은 기본 닫힘, 이 버튼 1번으로 열고 닫기
  function setQuickOpen(open) {
    const on = !!open;
    if (quickEl) quickEl.classList.toggle('open', on);
    if (quickToggle) quickToggle.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  quickToggle?.addEventListener('click', (e) => {
    try { e.currentTarget.blur(); } catch (_) {}
    try { sfx.sfxTap(); } catch (_) {}
    setQuickOpen(!(quickEl && quickEl.classList.contains('open')));
  });
  renderQuickChips();
  // ---------- 모바일 심플 내비게이션: 하단 패널 기본 접힘(1줄 슬림 바 + ▲ 펼치기) ----------
  const panelSlim = root.querySelector('#pg-panelslim');
  const panelSlimText = root.querySelector('#pg-panelslim-text');
  const panelSlimAct = root.querySelector('#pg-panelslim-act');
  let panelExpanded = false;
  function syncPanelSlim() {
    const el = panel.querySelector('.mission-phrase') || panel.querySelector('.mission-title') || panel.querySelector('.pp-title') || panel.querySelector('.pp-step');
    const txt = el && el.textContent ? el.textContent.trim() : '';
    panelSlimText.textContent = txt ? `📍 ${txt}` : '📍';
  }
  function applyPanelUi() {
    const small = window.innerWidth <= 980;
    panel.classList.toggle('desktop', window.innerWidth >= 981);
    panel.classList.toggle('m-collapsed', small && !panelExpanded);
    const _pp = root.querySelector('.play-page'); if (_pp) _pp.classList.toggle('panel-open', small && panelExpanded);
    panelSlim.classList.toggle('is-open', small && panelExpanded);
    panelSlim.setAttribute('aria-expanded', panelExpanded ? 'true' : 'false');
    panelSlimAct.textContent = panelExpanded ? t('ux.hidePanel') : t('ux.showPanel');
    syncPanelSlim();
  }
  // 📱 모바일 패널 열기/닫기 단일 통로 — 도착 CTA · 퀴즈 · EXIT · 다음 미션에서 함께 사용
  function setPanelExpanded(open) {
    panelExpanded = !!open;
    applyPanelUi();
    if (panelExpanded) { try { panel.scrollTop = 0; } catch (_) {} }
  }
  panelSlim.addEventListener('click', () => { setPanelExpanded(!panelExpanded); try { panelSlim.blur(); } catch (_) {} });
  const panelObserver = new MutationObserver(() => syncPanelSlim());
  panelObserver.observe(panel, { childList: true, subtree: true, characterData: true });
  function onPanelResize() { applyPanelUi(); }
  window.addEventListener('resize', onPanelResize);
  applyPanelUi();
  const bubble = root.querySelector('#pg-bubble');
  const aiPill = root.querySelector('#pg-ai-pill');
  const stampBar = root.querySelector('#pg-stamps');
  const exitHint = root.querySelector('#pg-exit');
  const missionSubEl = root.querySelector('#pg-missionsub');
  const arriveCta = root.querySelector('#pg-arrive-cta');
  const arriveCtaEmoji = root.querySelector('#pg-ac-emoji');
  const arriveCtaText = root.querySelector('#pg-ac-text');

  // ---------- 3D ----------
  const engine = createEngine(canvasWrap);
  const tex = makeTextureLoader();
  const academy = buildAcademy(engine.scene, { tex, labels: { lock: t('play.exit3dLock') } });
  const avatar = createAvatar({ look: 'sky' });
  engine.scene.add(avatar.root);
  avatar.root.position.set(0.2, 0, 1.6);
  const isSmall = window.innerWidth <= 720;
  engine.camera.fov = isSmall ? 68 : 58;
  engine.camera.updateProjectionMatrix();
  const orbit = attachOrbit(engine.camera, engine.renderer.domElement, {
    target: new THREE.Vector3(0.4, isSmall ? 1.35 : 1.15, -0.6),
    startTheta: 0.22, startPolar: isSmall ? 1.32 : 1.34,
    startDist: isSmall ? 8.4 : 7.0, minDist: 3.6, maxDist: isSmall ? 10.5 : 8.8, maxPolar: 1.5, minPolar: 0.6,
  
    onTap: handleCanvasTap,
  });
  // ---------- 오른쪽 시선 회전 필(◀ 🔄 ▶) — 톡(≈30°) · 꾹(연속) · 🔄 정면 복귀 (20261221-ctrl1) ----------
  const CAM_HOME = { theta: orbit.state.theta, phi: orbit.state.phi };
  const ROT_SPEED = 2.1, ROT_TAP_STEP = 0.52;
  let rotHold = null;
  const camCtl = root.querySelector('#pg-camctl');
  function endRotHold(e) {
    if (!rotHold) return;
    if (e && e.pointerId != null && rotHold.id != null && e.pointerId !== rotHold.id) return;
    const { btn, applied, dir } = rotHold;
    rotHold = null; btn.classList.remove('active');
    if (applied < ROT_TAP_STEP) orbit.state.theta += dir * (ROT_TAP_STEP - applied);
  }
  camCtl?.querySelectorAll('.cam-btn').forEach((btn) => {
    const kind = btn.dataset.cam;
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    if (kind === 'reset') {
      btn.addEventListener('click', (e) => {
        e.preventDefault(); try { btn.blur(); } catch (_) {}
        try { sfx.sfxTap(); } catch (_) {}
        orbit.state.theta = CAM_HOME.theta; orbit.state.phi = CAM_HOME.phi;
        orbit.apply();
      });
      return;
    }
    const dir = kind === 'left' ? 1 : -1; // ◀ = 시점 왼쪽 · ▶ = 시점 오른쪽
    btn.addEventListener('pointerdown', (e) => {
      if (e.button != null && e.button > 0) return;
      e.preventDefault(); try { sfx.sfxTap(); } catch (_) {}
      try { btn.setPointerCapture && btn.setPointerCapture(e.pointerId); } catch (_) {}
      if (rotHold && rotHold.btn) rotHold.btn.classList.remove('active');
      rotHold = { dir, id: e.pointerId, btn, applied: 0 };
      btn.classList.add('active');
    });
    btn.addEventListener('pointerup', endRotHold);
    btn.addEventListener('pointercancel', endRotHold);
    btn.addEventListener('lostpointercapture', endRotHold);
  });


  // ---------- 2모드 조작 선택 (🎤 말로 움직이기 | ⌨️ 자판으로 움직이기) ----------
  let ctrlMode = 'voice';
  try { ctrlMode = localStorage.getItem(CTRL_KEY) === 'keys' ? 'keys' : 'voice'; } catch (_) {}
  const playPage = root.querySelector('.play-page');
  function layoutDesktopPanel() {
    if (!panel.classList.contains('desktop')) return;
    const bar = root.querySelector('#pg-ctrlbar');
    const cmdBar = root.querySelector('#pg-cmd');
    const navBar = root.querySelector('#pg-nav');
    let bottom = bar ? bar.getBoundingClientRect().bottom : 0;
    if (ctrlMode === 'voice' && cmdBar && cmdBar.offsetParent) bottom = Math.max(bottom, cmdBar.getBoundingClientRect().bottom);
    if (navBar && navBar.offsetParent) bottom = Math.max(bottom, navBar.getBoundingClientRect().bottom);
    const top = Math.round(bottom + 8);
    panel.style.top = top + 'px';
    panel.style.maxHeight = `calc(100vh - ${top + 12}px)`;
  }
  function applyCtrlMode(mode) {
    ctrlMode = mode === 'keys' ? 'keys' : 'voice';
    playPage.classList.toggle('ctrl-voice', ctrlMode === 'voice');
    playPage.classList.toggle('ctrl-keys', ctrlMode === 'keys');
    root.querySelectorAll('.cs-btn').forEach((b) => {
      const on = b.dataset.ctrl === ctrlMode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    setQuickOpen(false); // 모드를 바꾸면 장소 이동 서랍은 항상 닫힘
    if (ctrlMode === 'keys' && typeof stopCmdListen === 'function') stopCmdListen();
    layoutDesktopPanel();
  }
  function setCtrlMode(mode, save = true) {
    applyCtrlMode(mode);
    if (save) { try { localStorage.setItem(CTRL_KEY, ctrlMode); } catch (_) {} }
    return ctrlMode;
  }
  window.addEventListener('resize', layoutDesktopPanel);

  // ---------- 정밀 동선 실행기 (좌표 기반 이동 + 연속 행동 체인) ----------
  const runner = createActionRunner({
    avatar, engine,
    spots: academy.spots, obstacles: academy.obstacles, bounds: academy.walkBounds,
    onBubble: (txt) => { if (txt) setBubble(txt); },
    onSpeak: (txt) => { if (txt) speak(txt); },
  });
  runner.setCameraTarget(orbit.state.target);

  // ---------- 자유 이동 (자판 모드: WASD · 방향키 · 터치 패드 · 바닥 클릭 · 드래그 시점 회전) ----------
  const move = { keys: new Set(), pad: { x: 0, y: 0, active: false }, walk: null, target: null, moving: false, speed: 2.75 };
  const WALK_BOUNDS = academy.walkBounds || { minX: -7.4, maxX: 7.4, minZ: -5.9, maxZ: 6.0 };
  function camBasis() {
    const cam = engine.camera;
    const tgt = orbit.state.target;
    let fx = tgt.x - cam.position.x, fz = tgt.z - cam.position.z;
    const len = Math.hypot(fx, fz) || 1;
    fx /= len; fz /= len;
    return { fx, fz, rx: -fz, rz: fx };
  }
  function clampPos(x, z) {
    return { x: Math.max(WALK_BOUNDS.minX, Math.min(WALK_BOUNDS.maxX, x)), z: Math.max(WALK_BOUNDS.minZ, Math.min(WALK_BOUNDS.maxZ, z)) };
  }
  function stopAvatarWalk() {
    move.moving = false;
    if (!avatar.moveActive) avatar.setWalking(false);
  }
  function stopMoving() {
    move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    move.walk = null; move.target = null;
    if (avatar.moveActive) avatar.cancelMove();
    stopAvatarWalk();
  }
  function walkTarget(x, z, onDone = null) {
    move.walk = null;
    if (avatar.moveActive) avatar.cancelMove();
    move.target = { x, z, onDone };
  }
  function startDirWalk(ix, iz, dist = 2.6, onDone = null) {
    const b = camBasis();
    let wx = b.rx * ix + b.fx * iz, wz = b.rz * ix + b.fz * iz;
    const l = Math.hypot(wx, wz) || 1;
    move.target = null;
    if (avatar.moveActive) avatar.cancelMove();
    move.walk = { dirX: wx / l, dirZ: wz / l, distLeft: dist, onDone };
  }
  let lastMoveTs = 0;
  function applyMove(wx, wz, step, rdt) {
    const len = Math.hypot(wx, wz) || 1;
    wx /= len; wz /= len;
    const p = clampPos(avatar.root.position.x + wx * step, avatar.root.position.z + wz * step);
    avatar.root.position.x = p.x; avatar.root.position.z = p.z;
    avatar.faceDir(Math.atan2(wx, wz), rdt);
    avatar.setWalking(true);
    move.moving = true;
  }
  function updateMove(dt) {
    if (!state.running || cancelled) return;
    const nowTs = performance.now();
    const rdt = lastMoveTs ? Math.min(0.3, (nowTs - lastMoveTs) / 1000) : dt;
    lastMoveTs = nowTs;
    const k = move.keys;
    let ix = 0, iz = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    if (move.pad.active) { ix += move.pad.x; iz += move.pad.y; }
    const step = move.speed * rdt;
    let moved = false;
    if (ix !== 0 || iz !== 0) {
      if (autoState.on || autoState.walking) userTookControl();
      if (move.walk || move.target) { move.walk = null; move.target = null; }
      if (runner.busy && !runner.state.hold) runner.cancel();
      if (avatar.seated) avatar.standInstant();
      if (avatar.moveActive) avatar.cancelMove();
      const b = camBasis();
      applyMove(b.rx * ix + b.fx * iz, b.rz * ix + b.fz * iz, step, rdt);
      moved = true;
    } else if (move.walk) {
      if (avatar.moveActive) avatar.cancelMove();
      const w = move.walk;
      const s = Math.min(w.distLeft, step);
      w.distLeft -= s;
      applyMove(w.dirX, w.dirZ, s, rdt);
      moved = true;
      if (w.distLeft <= 0.001) { const cb = w.onDone; move.walk = null; stopAvatarWalk(); if (cb) cb(); }
    } else if (move.target) {
      if (avatar.moveActive) avatar.cancelMove();
      const dx = move.target.x - avatar.root.position.x, dz = move.target.z - avatar.root.position.z;
      const d = Math.hypot(dx, dz);
      if (d <= Math.max(0.12, step)) {
        avatar.root.position.x = move.target.x; avatar.root.position.z = move.target.z;
        const cb = move.target.onDone; move.target = null;
        stopAvatarWalk();
        if (cb) cb();
      } else { applyMove(dx / d, dz / d, step, rdt); moved = true; }
    }
    if (!moved && move.moving) stopAvatarWalk();
  }
  function isTypingTarget(el) {
    if (!el) return false;
    const tag = (el.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || el.isContentEditable;
  }
  function onKeyDown(e) {
    if (cancelled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (!MOVE_KEY_CODES.has(e.code)) return;
    move.keys.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  }
  function onKeyUp(e) { move.keys.delete(e.code); }
  function onWindowBlur() { move.keys.clear(); releasePad(); }
  function releasePad() {
    move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    root.querySelectorAll('.mp-btn.active').forEach((b) => b.classList.remove('active'));
  }
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', onWindowBlur);

  const raycaster = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const canvasEl = engine.renderer.domElement;
  // 20261221-ctrl1: 드래그(7px 이상)는 attachOrbit 이 시선 회전으로 처리하고, 짧은 탭만 이 함수(onTap)로 들어온다
  function handleCanvasTap(e) {
    if (e.button != null && e.button !== 0) return;
    const rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), engine.camera);
    const pt = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(floorPlane, pt)) return;
    const p = clampPos(pt.x, pt.z);
    userTookControl();
    if (runner.busy && !runner.state.hold) runner.cancel();
    if (avatar.seated) avatar.standInstant();
    walkTarget(p.x, p.z);
    move.keys.clear();
  }

  const PAD_DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  let padHold = null;
  root.querySelectorAll('#pg-pad .mp-btn').forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (dir === 'stop') { stopMoving(); runner.cancel(); runner.state.hold = false; btn.classList.add('active'); return; }
      const v = PAD_DIRS[dir]; if (!v) return;
      userTookControl();
      if (runner.busy && !runner.state.hold) runner.cancel();
      if (avatar.seated) avatar.standInstant();
      if (move.walk || move.target) { move.walk = null; move.target = null; }
      move.pad.x = v[0]; move.pad.y = v[1]; move.pad.active = true;
      padHold = { dir, startT: performance.now() };
      btn.classList.add('active');
    });
    const end = () => {
      btn.classList.remove('active');
      if (dir === 'stop' || !padHold || padHold.dir !== dir) return;
      const held = performance.now() - padHold.startT;
      padHold = null;
      move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
      if (held < 190) { const v = PAD_DIRS[dir]; if (v) startDirWalk(v[0], v[1], 1.1); }
    };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', () => { btn.classList.remove('active'); if (padHold && padHold.dir === dir) { padHold = null; releasePad(); } });
    btn.addEventListener('pointerleave', () => { if (padHold && padHold.dir === dir) { padHold = null; releasePad(); } });
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  engine.onUpdate((dt, time) => {
    if (rotHold) { const nowRot = performance.now(); const rdt = Math.min(0.12, Math.max(0, (nowRot - (rotHold.last || nowRot)) / 1000)); rotHold.last = nowRot; const d = rotHold.dir * ROT_SPEED * rdt; orbit.state.theta += d; rotHold.applied += Math.abs(d); }
    updateMove(dt);
    avatar.update(dt, time);
    academy.update(dt, time);
    // 카메라 목표를 아바타 쪽으로 부드럽게 (정밀 동선 중에도 아바타가 화면 가운데 보이게)
    const tgt = orbit.state.target;
    const ax = Math.max(-5.2, Math.min(5.2, avatar.root.position.x * 0.85 + 0.25));
    const az = Math.max(-3.0, Math.min(2.6, avatar.root.position.z * 0.55 - 0.2));
    tgt.lerp(new THREE.Vector3(ax, isSmall ? 1.35 : 1.15, az), Math.min(1, dt * 1.6));
    orbit.apply();
    // 카메라가 벽 밖으로 나가지 않게 실내로 제한
    const cam = engine.camera;
    cam.position.x = Math.max(-7.4, Math.min(7.4, cam.position.x));
    cam.position.z = Math.max(-5.6, Math.min(6.0, cam.position.z));
    cam.position.y = Math.max(0.9, Math.min(3.8, cam.position.y));
    cam.lookAt(tgt);
  });

  // ---------- 스탬프바 ----------
  function renderStamps() {
    stampBar.innerHTML = Array.from({ length: goal }, (_, i) =>
      `<div class="stamp ${i < state.stamps ? 'got' : ''}">${i < state.stamps ? '✓' : i + 1}</div>`).join('');
    renderMissionSub();
  }
  // 📱 모바일 상단 콤팩트 미션 힌트 — `스탬프 0/10 · EXIT 열기` / `Stamps 0/10 · Open EXIT`
  function renderMissionSub() {
    if (!missionSubEl) return;
    const open = state.phase === 'exit' || state.stamps >= goal;
    const txt = t(open ? 'play.missionSubOpen' : 'play.missionSub', { have: state.stamps, goal });
    if (missionSubEl.textContent !== txt) missionSubEl.textContent = txt;
    missionSubEl.classList.toggle('open', open);
  }
  renderStamps();

  // ---------- 스테이션 마커 ----------
  const markers = [];
  function buildMarkers() {
    markers.forEach((m) => engine.scene.remove(m.group));
    markers.length = 0;
    actions.forEach((a, i) => {
      const spot = SPOTS[i % SPOTS.length];
      const g = new THREE.Group();
      g.position.set(spot.x, 0, spot.z);
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.52, 32), new THREE.MeshBasicMaterial({ color: '#ffd35a', transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.03;
      g.add(ring);
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.16 }));
      disc.rotation.x = -Math.PI / 2; disc.position.y = 0.025;
      g.add(disc);
      const sp = labelSprite(`${a.emoji} ${a.en}`, { bg: 'rgba(255,255,255,.95)', color: '#0f2547', size: 32, border: '#f5b942', pad: 16 });
      sp.scale.multiplyScalar(0.46);
      sp.position.y = 1.72;
      g.add(sp);
      engine.scene.add(g);
      markers.push({ group: g, ring, disc, sprite: sp, action: a, spot });
    });
  }
  buildMarkers();

  function highlightMarker(i) {
    markers.forEach((m, k) => {
      const on = k === i;
      m.ring.material.color.set(on ? '#38e8a0' : '#ffd35a');
      m.ring.material.opacity = on ? 0.95 : 0.45;
      m.disc.material.color.set(on ? '#2fd28c' : '#ffb347');
      m.disc.material.opacity = on ? 0.3 : 0.12;
      m.sprite.material.opacity = on ? 1 : 0.4;
    });
  }
  let pulse = 0;
  engine.onUpdate((dt) => {
    pulse += dt;
    markers.forEach((m, k) => {
      const on = k === state.idx;
      m.ring.scale.setScalar(on ? 1 + Math.sin(pulse * 3) * 0.08 : 1);
      m.sprite.position.y = 1.72 + Math.sin(pulse * 1.8 + k) * 0.05;
    });
  });

  // ---------- 🧭 실시간 바닥 화살표 · 거리 네비게이션 (20261221-nav2 · 말문 월드 쌍둥이) ----------
  // · 상단 1줄: 현재 목표 이름 + 남은 거리(m) + 시선 기준 8방향 · [바로 안내 / Guide me]
  // · 3D: 플레이어 → 목표 방향 바닥 화살표 + 목표 위 황금 링 · 빛기둥 · 바운스 핀 (매 프레임 실시간 갱신)
  // · 목표 반경 안에 들어가면 '도착! ✅' + 다음 미션 목표로 자동 전환 (미션 완료→퀴즈→다음 미션 시 새 목적지)
  const navEl = root.querySelector('#pg-nav');
  const navInfoEl = root.querySelector('#pg-nav-info');
  const navGoEl = root.querySelector('#pg-nav-go');
  const NAV_ACTION_SPOT = {
    orderIcedLatte: 'cafe', askReceipt: 'cafe',
    showPassport: 'airport', checkinBag: 'airport',
    findRestroom: 'reception', askWifi: 'reception',
    borrowPen: 'teacher_desk',
    givePresentation: 'board',
    seeYouNextClass: 'door',
  };
  function navClampZ(z) { return Math.max(WALK_BOUNDS.minZ + 0.55, Math.min(WALK_BOUNDS.maxZ - 0.55, z)); }
  const _navFwd = new THREE.Vector3();
  function navDirText(dx, dz) {
    engine.camera.getWorldDirection(_navFwd);
    let fx = _navFwd.x, fz = _navFwd.z;
    const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    const rx = -fz, rz = fx; // 카메라 기준 오른쪽
    const ang = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz);
    let idx = Math.round(ang / (Math.PI / 4));
    if (idx < 0) idx += 8;
    idx %= 8;
    return t('nav.d' + idx);
  }
  function navTarget() {
    if (cancelled || state.finished || state.phase === 'done') return null;
    if (state.phase === 'exit') {
      const ex = academy.exitPosition || { x: 6.35, z: -5.1 };
      const door = runner.getSpot('door');
      const ax = Math.max(WALK_BOUNDS.minX, Math.min(WALK_BOUNDS.maxX, ex.x - 0.4));
      const az = navClampZ(ex.z + 0.3);
      return {
        x: ex.x, z: ex.z, ax, az,
        faceYaw: door && door.faceYaw != null ? door.faceYaw : Math.PI,
        name: destLabel('door') || 'EXIT', near: 1.1, kind: 'exit', place: true,
      };
    }
    const m = markers[state.idx];
    const a = (m && m.action) || actions[state.idx];
    if (!a) return null;
    const spot = (m && m.spot) || SPOTS[state.idx % SPOTS.length] || { x: 0, z: 0 };
    const ax0 = spot.x, az0 = navClampZ(spot.z + 0.55);
    // 1) 앉기 미션 → 실제로 앉을 의자 (창가 미션은 창가 스툴)
    if (a.id === 'sitDown' || a.id === 'takeSeatWindow') {
      const seat = runner.nearestSeat({ x: ax0, z: az0 }, a.id === 'takeSeatWindow' ? 'window' : null);
      if (seat) {
        const appr = runner.approachPoint(seat);
        return {
          x: seat.x, z: seat.z, ax: appr.x, az: appr.z,
          faceYaw: seat.faceYaw != null ? seat.faceYaw : Math.PI,
          name: seatLabel(seat), near: 1.15, kind: 'mission', place: true, idx: state.idx,
        };
      }
    }
    // 2) 장소 미션 (카페 · 공항 · 안내 데스크 · 선생님 책상 · 화이트보드 · 출구 문)
    const spId = NAV_ACTION_SPOT[a.id];
    if (spId) {
      const sp = runner.getSpot(spId);
      if (sp) {
        return {
          x: sp.x, z: sp.z, ax: sp.x, az: navClampZ(sp.z + 0.55),
          faceYaw: sp.faceYaw != null ? sp.faceYaw : Math.PI,
          name: destLabel(spId), near: 1.35, kind: 'mission', place: true, idx: state.idx,
        };
      }
    }
    // 3) 기본 — 미션 스테이션(SPOTS[idx])에서 행동
    const actKey = 'nav.act.' + a.id;
    const name = actKey && DICT[actKey] ? t(actKey) : (a.en || a.ko || '');
    return {
      x: spot.x, z: spot.z, ax: ax0, az: az0,
      faceYaw: 0, name, near: 1.35, kind: 'mission', place: false, idx: state.idx,
    };
  }
  const navGuide = (() => {
    // 바닥 화살표 — 부드러운 글로우 + 또렷한 속 화살표 (플레이어 → 목표)
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.62); shape.lineTo(-0.44, 0.08); shape.lineTo(-0.16, 0.08); shape.lineTo(-0.16, -0.44); shape.lineTo(0.16, -0.44); shape.lineTo(0.16, 0.08); shape.lineTo(0.44, 0.08); shape.closePath();
    const arrowGeo = new THREE.ShapeGeometry(shape);
    const glowMat = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false });
    const arrowGlow = new THREE.Mesh(arrowGeo, glowMat);
    arrowGlow.rotation.x = Math.PI / 2; arrowGlow.scale.set(1.45, 1.45, 1); arrowGlow.renderOrder = 17;
    const arrowMat = new THREE.MeshBasicMaterial({ color: '#ffb703', transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false });
    const arrow = new THREE.Mesh(arrowGeo, arrowMat);
    arrow.rotation.x = Math.PI / 2; arrow.position.y = 0.012; arrow.renderOrder = 18;
    const arrowPivot = new THREE.Group();
    arrowPivot.add(arrowGlow, arrow);
    arrowPivot.visible = false;
    engine.scene.add(arrowPivot);

    // 목표 비콘 — 황금 링 + 빛기둥 + 바운스 핀
    const beacon = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.52, 0.68, 44), ringMat);
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.renderOrder = 20; beacon.add(ring);
    const discMat = new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.5, 40), discMat);
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.032; disc.renderOrder = 19; beacon.add(disc);
    const beamMat = new THREE.MeshBasicMaterial({ color: '#ffe27a', transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.34, 2.7, 22, 1, true), beamMat);
    beam.position.y = 1.4; beam.renderOrder = 16; beacon.add(beam);
    const pinTex = canvasTex(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, 48, 33, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 25, 71); ctx.lineTo(cx, 114); ctx.lineTo(cx + 25, 71); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2a08'; ctx.font = '900 44px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('↓', cx, 50);
    });
    const pinMat = new THREE.SpriteMaterial({ map: pinTex, transparent: true, depthWrite: false });
    const pin = new THREE.Sprite(pinMat);
    pin.scale.set(0.62, 0.62, 1); pin.position.y = 2.15; pin.renderOrder = 22; beacon.add(pin);
    beacon.visible = false;
    engine.scene.add(beacon);

    let armed = false;
    function setArmed(on) {
      armed = on;
      ringMat.color.set(on ? '#3ce68f' : '#ffd23f');
      discMat.color.set(on ? '#2fd28c' : '#ffcf3a');
      beamMat.color.set(on ? '#8dffc4' : '#ffe27a');
      pinMat.color.set(on ? '#b6ffd9' : '#ffffff');
    }
    function update(target, pos, arrived, time) {
      if (!target) { arrowPivot.visible = false; beacon.visible = false; return; }
      const dx = target.x - pos.x, dz = target.z - pos.z;
      const d = Math.hypot(dx, dz);
      beacon.visible = true;
      beacon.position.set(target.x, 0, target.z);
      const pulse2 = 1 + Math.sin(time * 3.4) * 0.08;
      ring.scale.setScalar(pulse2);
      ringMat.opacity = 0.72 + Math.sin(time * 3.4) * 0.18;
      discMat.opacity = 0.16 + Math.sin(time * 3.4) * 0.06;
      beamMat.opacity = 0.11 + Math.sin(time * 2.2) * 0.045;
      pin.position.y = 2.05 + Math.abs(Math.sin(time * 2.6)) * 0.32;
      pin.material.rotation = Math.sin(time * 1.7) * 0.06;
      const showArrow = !arrived && d > 0.9;
      arrowPivot.visible = showArrow;
      if (showArrow) {
        const l = d || 1;
        const off = 0.95 + Math.sin(time * 2.6) * 0.1;
        arrowPivot.position.set(pos.x + (dx / l) * off, 0.045, pos.z + (dz / l) * off);
        arrowPivot.rotation.y = Math.atan2(dx, dz);
        arrowMat.opacity = 0.78 + Math.sin(time * 5.2) * 0.18;
        glowMat.opacity = 0.24 + Math.sin(time * 5.2) * 0.1;
        const gs = 1.45 + Math.sin(time * 2.6) * 0.08;
        arrowGlow.scale.set(gs, gs, 1);
      }
    }
    return { update, setArmed, get armed() { return armed; }, get arrowVisible() { return arrowPivot.visible; }, get beaconVisible() { return beacon.visible; },
      // QA용: 바닥 화살표의 월드 꼭대기·꼬리 좌표 (목표 방향 검증 — cos > 0.99)
      get arrowWorld() {
        if (!arrowPivot.visible) return null;
        arrow.updateWorldMatrix(true, false);
        const tip = new THREE.Vector3(0, 0.62, 0).applyMatrix4(arrow.matrixWorld);
        const base = new THREE.Vector3(0, -0.44, 0).applyMatrix4(arrow.matrixWorld);
        return { tip: [tip.x, tip.y, tip.z], base: [base.x, base.y, base.z] };
      } };
  })();
  let navLastText = '';
  let navArrived = false;
  let navArmed = false;
  let navLastKey = '';
  // ---------- 🎯 도착 초록불 CTA (초1 직관) — 미션 원에 도착하면 화면 아래 큰 버튼 1개만 ----------
  //  · 1탭 → 모바일은 말하기 문제 패널이 바로 펼쳐지고(말하기 단계), 데스크톱은 패널의 마이크로 포커스
  //  · 음성 인식이 없는 기기에서는 3지선다 선택지가 바로 열려 1탭으로 답할 수 있습니다
  //  · 패널이 이미 열려 있거나(모바일) 미션 중이 아니면 숨김 — 화면에는 초록불 하나만!
  let ctaShown = false;
  let ctaSig = '';
  let missionFocusTimer = 0;
  function ctaSpec() {
    if (state.phase === 'exit') return { emoji: '🚪', text: t('arrive.ctaExit'), id: 'exit', sig: 'exit|' + getLang() };
    const a = actions[state.idx];
    if (!a) return null;
    const actKey = 'nav.act.' + a.id;
    const name = DICT[actKey] ? t(actKey) : (a.en || a.ko || '');
    return { emoji: a.emoji || '🙋', text: t('arrive.cta', { name }), id: a.id, sig: 'mission|' + state.idx + '|' + a.id + '|' + getLang() };
  }
  function setArriveCta(show) {
    if (!arriveCta) return;
    if (show === ctaShown) return;
    ctaShown = show;
    arriveCta.hidden = !show;
  }
  function updateArriveCta(tgt, arrived) {
    if (!arriveCta) return;
    const small = window.innerWidth <= 980;
    const show = !!tgt && arrived && !cancelled && !state.finished
      && (state.phase === 'mission' || state.phase === 'exit')
      && !(small && panelExpanded);
    setArriveCta(show);
    if (!show) { ctaSig = ''; return; }
    const sp = ctaSpec();
    if (!sp) { setArriveCta(false); return; }
    if (sp.sig !== ctaSig) {
      ctaSig = sp.sig;
      if (arriveCtaEmoji) arriveCtaEmoji.textContent = sp.emoji;
      if (arriveCtaText) arriveCtaText.textContent = sp.text;
      arriveCta.setAttribute('aria-label', `${sp.emoji} ${sp.text}`);
      arriveCta.dataset.phase = state.phase;
      arriveCta.dataset.mission = sp.id;
    }
  }
  function openMissionStep() {
    if (cancelled || state.finished || state.phase !== 'mission') return;
    if (window.innerWidth <= 980) setPanelExpanded(true); // 모바일: 말하기 단계 패널을 바로 펼침
    else { try { panel.scrollTop = 0; } catch (_) {} }
    panel.classList.remove('mission-focus');
    void panel.offsetWidth;
    panel.classList.add('mission-focus');
    clearTimeout(missionFocusTimer);
    missionFocusTimer = setTimeout(() => { try { panel.classList.remove('mission-focus'); } catch (_) {} }, 2600);
    if (!recogSupported) {
      try { showFallback(); } catch (_) {} // 마이크 없는 기기 → 선택지 문제를 바로 열기
    } else {
      const mb = panel.querySelector('#pg-mic');
      if (mb) { try { mb.focus({ preventScroll: true }); } catch (_) {} }
    }
  }
  function onArriveCta() {
    if (cancelled || state.finished) return;
    try { sfx.sfxTap(); } catch (_) {}
    if (state.phase === 'exit') { escapeRun(); return; }
    if (state.phase !== 'mission') return;
    openMissionStep();
  }
  arriveCta?.addEventListener('click', (e) => { try { e.currentTarget.blur(); } catch (_) {} onArriveCta(); });
  function updateNavGui(time) {
    if (cancelled) return;
    const tgt = navTarget();
    if (!tgt) {
      navEl.classList.add('nav-empty');
      navEl.classList.remove('arrived');
      const doneTxt = state.finished ? t('nav.allDone') : '';
      if (navInfoEl.textContent !== doneTxt) navInfoEl.textContent = doneTxt;
      navGuide.update(null, avatar.root.position, false, time);
      updateArriveCta(null, false);
      return;
    }
    const pos = avatar.root.position;
    const dx = tgt.x - pos.x, dz = tgt.z - pos.z;
    const d = Math.hypot(dx, dz);
    const arrived = d <= tgt.near;
    const key = (tgt.kind || '') + '|' + (tgt.idx ?? '') + '|' + tgt.name + '|' + (state.phase === 'exit' ? 'x' : '');
    if (key !== navLastKey) { navLastKey = key; navArrived = false; }
    const txt = arrived
      ? t('nav.arrived', { name: tgt.name })
      : t(tgt.place ? 'nav.toPlace' : 'nav.toGoal', { name: tgt.name, dist: d.toFixed(1), dir: navDirText(dx, dz) });
    if (txt !== navLastText) { navLastText = txt; navInfoEl.textContent = txt; }
    navEl.classList.remove('nav-empty');
    navEl.classList.toggle('arrived', arrived);
    if (navArmed !== arrived) { navGuide.setArmed(arrived); navArmed = arrived; }
    if (arrived && !navArrived && state.phase === 'mission') {
      try { sfx.sfxCorrect(); } catch (_) {}
      burstEmoji('✅');
    }
    navArrived = arrived;
    const canGo = state.phase === 'mission' || state.phase === 'exit';
    if (navGoEl) navGoEl.disabled = !canGo;
    navGuide.update(tgt, pos, arrived, time);
    if (navEl.dataset.dist !== d.toFixed(1)) navEl.dataset.dist = d.toFixed(1);
    updateArriveCta(tgt, arrived);
  }
  function navGo() {
    if (cancelled) return;
    if (!(state.phase === 'mission' || state.phase === 'exit')) return;
    const tgt = navTarget();
    if (!tgt) return;
    userTookControl();
    try { sfx.sfxTap(); } catch (_) {}
    stopListen(); stopCmdListen(); stopSpeak();
    cancelCommands(); stopMoving(); move.keys.clear();
    runner.state.hold = false;
    if (avatar.seated) avatar.standInstant();
    const ax = Math.max(WALK_BOUNDS.minX + 0.2, Math.min(WALK_BOUNDS.maxX - 0.2, tgt.ax));
    const az = Math.max(WALK_BOUNDS.minZ + 0.2, Math.min(WALK_BOUNDS.maxZ - 0.2, tgt.az));
    runner.run([{ type: 'walk', x: ax, z: az, face: tgt.faceYaw, bubble: `🧭 ${t('nav.guideBubble', { name: tgt.name })}` }], {});
  }
  navGoEl?.addEventListener('click', () => { try { navGoEl.blur(); } catch (_) {} navGo(); });

  // ---------- 🚶 자동 이동 (혼자 방탈출·훈련 모드) ----------
  //  · 누르면 아바타가 다음 미션/교실 앞까지 자동으로 걸어가 도착하면 멈춥니다.
  //  · 문제(행동 미션 말하기 · 확인 퀴즈)는 반드시 사용자가 직접 풉니다 — 자동 정답/자동 말하기 0!
  //  · 배틀·대회·멀티플레이에서는 버튼이 없고, toggleAuto()/autoGo() 호출도 isAutoMoveBlocked() 로 차단합니다.
  function setAutoButtonUi() {
    const b = root.querySelector('#pg-auto');
    if (!b) return;
    b.classList.toggle('on', !!autoState.on);
    b.setAttribute('aria-pressed', autoState.on ? 'true' : 'false');
    b.textContent = autoState.on ? t('autoMove.on') : t('autoMove.off');
    b.dataset.autoUsed = autoState.used ? '1' : '0';
    b.dataset.autoOn = autoState.on ? '1' : '0';
  }
  function userTookControl() {
    if (!autoState.on && !autoState.walking) return;
    autoState.on = false; autoState.walking = false;
    setAutoButtonUi();
    setBubble(t('autoMove.offToast'));
  }
  function autoArrive(tgt) {
    autoState.walking = false;
    const b = root.querySelector('#pg-auto');
    if (b) { b.dataset.arrived = '1'; b.dataset.autoUsed = '1'; }
    setBubble(t('autoMove.arrived'));
  }
  function autoGo() {
    if (!AUTO_ALLOWED || isAutoMoveBlocked()) return; // 배틀·대회·멀티플레이 호출 차단
    if (!autoState.on || cancelled || state.finished) return;
    if (state.phase !== 'mission') return; // 미션 중에만 이동 — 퀴즈/행동/출구 화면에서는 아무것도 하지 않음
    if (autoState.walking || runner.busy) return;
    const tgt = navTarget();
    if (!tgt) return;
    const pos = avatar.root.position;
    if (Math.hypot(tgt.x - pos.x, tgt.z - pos.z) <= (Number(tgt.near) || 1.3)) { autoArrive(tgt); return; }
    autoState.used = true; autoState.walking = true;
    const b = root.querySelector('#pg-auto');
    if (b) { b.dataset.arrived = '0'; b.dataset.autoUsed = '1'; }
    try { sfx.sfxTap(); } catch (_) {}
    stopListen(); stopCmdListen(); stopSpeak();
    cancelCommands(); stopMoving(); move.keys.clear();
    runner.state.hold = false;
    if (avatar.seated) avatar.standInstant();
    const ax = Math.max(WALK_BOUNDS.minX + 0.2, Math.min(WALK_BOUNDS.maxX - 0.2, tgt.ax));
    const az = Math.max(WALK_BOUNDS.minZ + 0.2, Math.min(WALK_BOUNDS.maxZ - 0.2, tgt.az));
    runner.run([{ type: 'walk', x: ax, z: az, face: tgt.faceYaw, bubble: `🚶 ${t('autoMove.walking', { name: tgt.name })}` }], {}).then(() => {
      autoState.walking = false;
      if (cancelled || state.finished || !autoState.on || isAutoMoveBlocked()) return;
      if (state.phase !== 'mission') return;
      const t2 = navTarget();
      if (!t2) return;
      const p2 = avatar.root.position;
      if (Math.hypot(t2.x - p2.x, t2.z - p2.z) <= (Number(t2.near) || 1.35) + 0.5) autoArrive(t2);
    });
  }
  function toggleAuto() {
    if (!AUTO_ALLOWED || isAutoMoveBlocked()) return; // 배틀·대회·멀티플레이에서는 비활성
    autoState.on = !autoState.on;
    if (autoState.on) autoState.used = true; // 자동 이동을 1회 이상 켰으면 [자동 안내 완주] 배지 대상
    setAutoButtonUi();
    if (autoState.on) {
      setBubble(t('autoMove.hint'));
      autoGo();
    } else {
      autoState.walking = false;
      if (runner.busy && !runner.state.hold) runner.cancel();
      stopMoving();
      setBubble(state.phase === 'mission' ? t('play.sayThis') : t('play.exitReady'));
    }
  }
  root.querySelector('#pg-auto')?.addEventListener('click', (e) => { try { e.currentTarget.blur(); } catch (_) {} toggleAuto(); });
  engine.onUpdate((dt, time) => updateNavGui(time));

  // ---------- 음성 인식 (en-US) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // 🎵 마이크 음성 인식 중에는 BGM 0% (에코·오인식 방지) — 모든 SpeechRecognition 인스턴스를 감싸 시작/종료를 자동 추적
  let micHolds = 0;
  function micDuckBegin() { micHolds += 1; if (micHolds === 1) { try { bgm.setMicActive(true); } catch (_) {} } }
  function micDuckEnd() { if (micHolds > 0) micHolds -= 1; if (micHolds === 0) { try { bgm.setMicActive(false); } catch (_) {} } }
  function newRecog(Base) {
    const r = new Base();
    let held = false;
    const hold = () => { if (!held) { held = true; micDuckBegin(); } };
    const rel = () => { if (held) { held = false; micDuckEnd(); } };
    const _start = r.start ? r.start.bind(r) : null;
    const _stop = r.stop ? r.stop.bind(r) : null;
    const _abort = r.abort ? r.abort.bind(r) : null;
    r.start = (...a) => { hold(); try { return _start ? _start(...a) : undefined; } catch (e) { rel(); throw e; } };
    if (_stop) r.stop = (...a) => { rel(); return _stop(...a); };
    if (_abort) r.abort = (...a) => { rel(); return _abort(...a); };
    try { r.addEventListener('end', rel); r.addEventListener('error', rel); } catch (_) {}
    return r;
  }
  let recog = null;
  let recogSupported = !!SR;

  function stopListen() {
    if (recog) { try { recog.stop(); } catch (_) {} }
    state.listening = false;
    const mb = panel.querySelector('#pg-mic');
    if (mb) { mb.classList.remove('listening'); mb.textContent = t('play.mic'); }
  }
  function startListen() {
    if (!recogSupported) { toast(t('play.noSpeech')); showFallback(); return; }
    if (state.listening) { stopListen(); return; }
    try {
      recog = newRecog(SR);
      recog.lang = 'en-US';
      recog.interimResults = false;
      recog.maxAlternatives = 3;
      recog.continuous = false;
      recog.onstart = () => {
        state.listening = true;
        const mb = panel.querySelector('#pg-mic');
        if (mb) { mb.classList.add('listening'); mb.textContent = t('play.micStop'); }
        setBubble(t('play.micListening'));
        avatar.play('listen');
      };
      recog.onresult = (ev) => {
        const alts = [];
        for (let i = 0; i < ev.results.length; i++) for (let j = 0; j < ev.results[i].length; j++) alts.push(ev.results[i][j].transcript);
        handleSpoken(alts.join(' '), alts);
      };
      recog.onerror = (e) => {
        state.listening = false;
        const mb = panel.querySelector('#pg-mic');
        if (mb) { mb.classList.remove('listening'); mb.textContent = t('play.mic'); }
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {

          try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'mic', code: 'not-allowed', message: '마이크 권한 거부/차단 (' + e.error + ')' }); } catch (_) {}
          toast(t('play.noSpeech'));
          showFallback();
        } else if (e.error === 'no-speech') {
          setBubble(t('play.tryAgain'));
          showShadow();
        }
        avatar.stop();
      };
      recog.onend = () => {
        state.listening = false;
        const mb = panel.querySelector('#pg-mic');
        if (mb) { mb.classList.remove('listening'); mb.textContent = t('play.mic'); }
      };
      recog.start();
    } catch (e) {
      recogSupported = false;
      toast(t('play.noSpeech'));
      showFallback();
    }
  }

  function handleSpoken(text, alts = []) {
    const action = actions[state.idx];
    const heardEl = panel.querySelector('#pg-heard');
    if (heardEl) heardEl.textContent = text ? t('play.heard') + text : '';
    const list = alts.length ? alts : [text];
    for (const alt of list) {
      const matched = action && state.phase === 'mission' && matchSpoken(alt, action);
      const tokens = parseChain(alt);
      if (matched) {
        // 미션 문장 + 복합 명령(예: 미션 'Stand up' + "Stand up and go to the board") → 이어서 전부 실행
        const { missionToken, before, extra } = splitMissionTokens(action, tokens);
        successAction(alt, { beforeTokens: before, extraTokens: extra, missionToken });
        return;
      }
      if (tokens.length) {
        setBubble(`${t('play.cmdHeard')}${alt}`);
        runTokens(tokens);
        // 지금 미션과 다른 동작/순서의 명령을 해도 침묵하지 않게 친절한 1줄 안내 (20261221-nav2)
        if (action && state.phase === 'mission') showMissionHint(action);
        return;
      }
    }
    // 규칙 파서가 못 알아든 자유 문장 → AI 명령 해석 (0원 /api/tutor · 4초 타임아웃). 실패하면 기존처럼 다시 말해 달라고 안내
    const phrase = String(list[0] || text || '').trim();
    if (phrase) {
      handleAiCommand(phrase, { fromSpeak: true }).then((r) => {
        if (!r || r.ok || cancelled || state.phase !== 'mission') return r;
        showMissionHint(actions[state.idx]);
        return r;
      });
      return;
    }
    state.attempts++;
    setBubble(`${t('play.tryAgain')} (${text || '—'})`);
    sfx.sfxWrong();
    avatar.stop();
    showShadow();
  }

  // ---------- 음성 명령 바 (공간 이동·상호작용 · 원클릭 칩 폴백 · 복합 명령 체인) ----------
  let cmdRecog = null;
  let cmdListening = false;
  function resetCmdMic() {
    cmdListening = false;
    const b = root.querySelector('#pg-cmd-mic');
    if (b) { b.classList.remove('listening'); b.textContent = t('play.cmdMic'); }
  }
  function stopCmdListen() {
    if (cmdRecog) { try { cmdRecog.stop(); } catch (_) {} }
    resetCmdMic();
  }
  function flashCommandChips() {
    const bar = root.querySelector('#pg-cmd');
    if (!bar) return;
    bar.classList.add('hint');
    setTimeout(() => bar.classList.remove('hint'), 1800);
  }
  function startCmdListen() {
    if (!recogSupported) { toast(t('play.noSpeech')); flashCommandChips(); return; }
    if (cmdListening) { stopCmdListen(); return; }
    stopListen();
    try {
      cmdRecog = newRecog(SR);
      cmdRecog.lang = 'en-US';
      cmdRecog.interimResults = false;
      cmdRecog.maxAlternatives = 3;
      cmdRecog.continuous = false;
      cmdRecog.onstart = () => {
        cmdListening = true;
        const b = root.querySelector('#pg-cmd-mic');
        if (b) { b.classList.add('listening'); b.textContent = t('play.cmdMicStop'); }
        setBubble(t('play.micListening'));
      };
      cmdRecog.onresult = (ev) => {
        const alts = [];
        for (let i = 0; i < ev.results.length; i++) for (let j = 0; j < ev.results[i].length; j++) alts.push(ev.results[i][j].transcript);
        const joined = alts.join(' ');
        setBubble(`${t('play.cmdHeard')}${alts[0] || joined}`);
        handleCommandHeard(alts.length ? alts : [joined]);
      };
      cmdRecog.onerror = (e) => {
        resetCmdMic();
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {

          try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'mic', code: 'not-allowed', message: '마이크 권한 거부/차단 (' + e.error + ')' }); } catch (_) {} toast(t('play.noSpeech')); flashCommandChips(); }
        else if (e.error === 'no-speech') { setBubble(t('play.tryAgain')); }
      };
      cmdRecog.onend = () => { resetCmdMic(); };
      cmdRecog.start();
    } catch (e) {
      recogSupported = false;
      toast(t('play.noSpeech'));
      flashCommandChips();
    }
  }

  function restoreBubbleLater(ms = 3000) {
    clearTimeout(bubbleTimer);
    bubbleTimer = setTimeout(() => {
      if (cancelled) return;
      if (state.phase === 'mission') setBubble(t('play.sayThis'));
      else if (state.phase === 'exit') setBubble(t('play.exitReady'));
    }, ms);
  }

  // ---------- 토큰 → 정밀 스텝 (좌표 기반 이동 + 연속 행동) ----------
  function seatSpotFor(near) {
    if (near === 'window') return runner.nearestSeat(null, 'window') || runner.nearestSeat();
    return runner.nearestSeat();
  }
  function spotSteps(dest, extra = {}) {
    if (dest === 'chair') {
      const seat = runner.nearestSeat();
      if (!seat) return [];
      const appr = runner.approachPoint(seat);
      return [{ type: 'walk', x: appr.x, z: appr.z, face: seat.faceYaw, bubble: `🪑 ${t('play.cmdGoing')} ${seatLabel(seat)}` }];
    }
    const sp = runner.getSpot(dest);
    if (!sp) return [];
    return [{ type: 'walk', spot: sp.id, face: sp.id, bubble: `${sp.emoji || '📍'} ${t('play.cmdGoing')} ${destLabel(sp)}` }];
  }
  function handleDoorAfterArrive() {
    if (academy.isExitOpen()) {
      setBubble(t('play.doorOpen'));
      speak('The door is open!');
      sfx.sfxDoor();
      if (state.phase === 'exit' && !state.finished) setTimeout(() => { if (!cancelled && state.phase === 'exit' && !state.finished) escapeRun(); }, 800);
    } else {
      setBubble(t('play.doorLocked', { have: state.stamps, goal }));
      speak('The door is locked.');
      sfx.sfxWrong();
      restoreBubbleLater(3400);
    }
  }
  function orderSteps(item = 'One iced latte, please!') {
    return [
      ...spotSteps('cafe'),
      { type: 'anim', name: 'orderIced', bubble: `🧋 ${item}`, say: item },
    ];
  }
  function tokenSteps(tk) {
    if (!tk) return [];
    const label = tk.label || '';
    switch (tk.t) {
      case 'stand': return [{ type: 'stand', bubble: `🧍 ${t('play.standing')}` }];
      case 'sit': {
        const seat = seatSpotFor(tk.near);
        return [{ type: 'sit', spot: seat ? seat.id : null, near: tk.near || null, bubble: `🪑 ${t('play.sitting')}` }];
      }
      case 'goto': {
        if (tk.dest === 'door') return [...spotSteps('door'), { type: 'call', fn: handleDoorAfterArrive }];
        return spotSteps(tk.dest);
      }
      case 'look': {
        if (tk.dest) return [...spotSteps(tk.dest), { type: 'anim', name: 'look', dur: 2.0, bubble: `👀 ${label}` }];
        return [{ type: 'anim', name: 'look', faceCamera: true, bubble: `👀 ${label}` }];
      }
      case 'point': {
        if (tk.dest) return [...spotSteps(tk.dest), { type: 'anim', name: 'point', dur: 1.8, bubble: `👉 ${label}` }];
        return [{ type: 'anim', name: 'point', faceCamera: true, bubble: `👉 ${label}` }];
      }
      case 'wave': return [{ type: 'anim', name: 'greet', faceCamera: true, bubble: `👋 ${t('play.waving')}`, say: 'Hello!' }];
      case 'jump': return [{ type: 'anim', name: 'jump', faceCamera: true, bubble: `🦘 ${t('play.jump')}`, say: 'Jump!' }];
      case 'clap': return [{ type: 'anim', name: 'clap', faceCamera: true, bubble: `👏 ${t('play.clap')}`, say: 'Clap your hands!' }];
      case 'raiseHand': return [{ type: 'anim', name: 'raiseHand', faceCamera: true, bubble: `🙋 ${t('play.raiseHand')}`, say: 'Raise your hand.' }];
      case 'turnAround': return [{ type: 'anim', name: 'turnAround', bubble: `🔄 ${t('play.turnAround')}`, say: 'Turn around.' }];
      case 'thank': return [{ type: 'anim', name: 'thank', faceCamera: true, bubble: `🙏 ${t('play.thanks')}`, say: 'Thank you!' }];
      case 'bow': return [{ type: 'anim', name: 'bow', faceCamera: true, bubble: `🙇 ${label}`, say: 'Thank you very much.' }];
      case 'openBook': return [{ type: 'anim', name: 'openBook', faceCamera: true, bubble: `📖 ${t('play.openBook')}`, say: 'Open your book.' }];
      case 'read': return [{ type: 'anim', name: 'openBook', faceCamera: true, bubble: `📖 ${label}`, say: 'Let us read.' }];
      case 'drink': return [{ type: 'anim', name: 'drinkWater', faceCamera: true, bubble: `🥤 ${t('play.drink')}`, say: 'Drink water.' }];
      case 'order': return orderSteps(tk.item || 'One iced latte, please!');
      case 'passport': return [...spotSteps('airport'), { type: 'anim', name: 'showPassport', bubble: `🛂 ${t('play.showPassport')}`, say: 'Here is my passport.' }];
      case 'checkinBag': return [...spotSteps('airport'), { type: 'anim', name: 'checkinBag', bubble: `🧳 ${t('play.checkinBag')}`, say: 'I would like to check in my bag.' }];
      case 'askReceipt': return [...spotSteps('cafe'), { type: 'anim', name: 'askReceipt', bubble: `🧾 ${t('play.askReceipt')}`, say: 'Can I get a receipt, please?' }];
      case 'askWifi': return [...spotSteps('reception'), { type: 'anim', name: 'askWifi', bubble: `📶 ${t('play.askWifi')}`, say: 'What is the Wi-Fi password?' }];
      case 'findRestroom': return [...spotSteps('reception'), { type: 'anim', name: 'findRestroom', bubble: `🚻 ${t('play.findRestroom')}`, say: 'Where is the restroom?' }];
      case 'borrowPen': return [...spotSteps('teacher_desk'), { type: 'anim', name: 'borrowPen', bubble: `🖊️ ${t('play.borrowPen')}`, say: 'Can I borrow a pen?' }];
      case 'present': return [...spotSteps('board'), { type: 'anim', name: 'present', dur: 2.8, bubble: `🎤 ${t('play.present')}`, say: 'I would like to give a presentation.' }];
      case 'bye': return [...spotSteps('door'), { type: 'anim', name: 'bye', bubble: `👋 ${t('play.bye')}`, say: 'See you next class!' }];
      case 'startQuiz': return [{ type: 'call', fn: () => openQuickQuiz() }];
      case 'walkDir': return [{ type: 'walkDir', vec: tk.vec, dist: 2.6, bubble: `👣 ${label}` }];
      case 'stop': return [];
      default: return [];
    }
  }
  function tokensToSteps(tokens) {
    const steps = [];
    tokens.forEach((tk) => {
      if (!tk || tk.t === 'stop') return;
      tokenSteps(tk).forEach((s) => {
        const last = steps[steps.length - 1];
        // 같은 목적지로 연달아 걷는 중복 스텝은 하나로 합침 (예: go to the board + point)
        if (last && s.type === 'walk' && last.type === 'walk' && s.spot && last.spot === s.spot) return;
        steps.push(s);
      });
    });
    return steps;
  }
  function cancelCommands() { runner.cancel(); runner.state.hold = false; }
  function runTokens(tokens, opts = {}) {
    if (cancelled || state.finished) return;
    if (!tokens || !tokens.length) return;
    userTookControl();
    if (tokens.length === 1 && tokens[0].t === 'stop') {
      cancelCommands(); stopMoving();
      setBubble(`⏹️ ${t('play.cmdStop')}`);
      return;
    }
    const steps = tokensToSteps(tokens);
    if (!steps.length) return;
    stopMoving();
    runner.state.hold = false;
    runner.run(steps, { onDone: opts.onDone || null });
  }

  // 미션 문장 ↔ 체인 토큰 매칭
  function missionTokenTypes(actionId) {
    const map = {
      sitDown: ['sit'], standUp: ['stand'], waveHello: ['wave'], openBook: ['openBook'], drinkWater: ['drink'],
      clapHands: ['clap'], raiseHand: ['raiseHand'], turnAround: ['turnAround'], jumpUp: ['jump'], sayThankYou: ['thank'],
      orderIcedLatte: ['order'], showPassport: ['passport'], askReceipt: ['askReceipt'], checkinBag: ['checkinBag'],
      findRestroom: ['findRestroom'], takeSeatWindow: ['sit'], askWifi: ['askWifi'], borrowPen: ['borrowPen'],
      givePresentation: ['present'], seeYouNextClass: ['bye'],
    };
    return map[actionId] || [actionId];
  }
  function isMissionToken(actionId, tk) {
    if (!tk) return false;
    return missionTokenTypes(actionId).includes(tk.t);
  }
  function splitMissionTokens(action, tokens) {
    const idx = tokens.findIndex((tk) => isMissionToken(action.id, tk));
    if (idx < 0) return { missionToken: null, before: [], extra: tokens };
    const missionToken = tokens[idx];
    const before = tokens.slice(0, idx).filter((tk) => !isMissionToken(action.id, tk));
    const extra = tokens.slice(idx + 1).filter((tk) => !isMissionToken(action.id, tk));
    return { missionToken, before, extra };
  }
  let missionHintTimer = 0;
  function showMissionHint(a) {
    if (!a) return;
    const say = pick(a.tr) || a.en || a.ko || '';
    const actKey = a.id ? 'nav.act.' + a.id : '';
    const goalName = actKey && DICT[actKey] ? t(actKey) : (a.en || a.ko || '');
    const msg = t('play.missionHint', { goal: goalName, say });
    setBubble(`💡 ${msg}`);
    setAiPill(`💡 ${msg}`, { ms: 5000 });
    clearTimeout(missionHintTimer);
    missionHintTimer = setTimeout(() => { if (!cancelled && state.phase === 'mission') setAiPill(''); }, 5200);
  }
  function handleCommandHeard(alts) {
    const list = (Array.isArray(alts) ? alts : [alts]).filter(Boolean).map(String);
    const text = list[0] || '';
    if (!list.length) return;
    const curA = state.phase === 'mission' ? actions[state.idx] : null;
    for (const alt of list) {
      const tokens = parseChain(alt);
      if (curA && matchSpoken(alt, curA)) {
        const { missionToken, before, extra } = splitMissionTokens(curA, tokens);
        successAction(alt, { beforeTokens: before, extraTokens: extra, missionToken });
        return;
      }
      if (tokens.length) {
        setBubble(`${t('play.cmdHeard')}${alt}`);
        runTokens(tokens);
        // 지금 미션과 다른 동작/순서의 명령을 해도 침묵하지 않게 친절한 1줄 안내 (20261221-nav2)
        if (curA) showMissionHint(curA);
        return;
      }
    }
    // 규칙 파서가 못 알아듣 자유 문장 → AI 명령 해석 (0원 /api/tutor · 4초 타임아웃 · 실패 시 안내 문구 + 미션 1줄 안내)
    return handleAiCommand(text).then((r) => {
      if (!r || r.ok || cancelled || state.phase !== 'mission') return r;
      showMissionHint(actions[state.idx]);
      return r;
    });
  }

  // ---------- 🤖 자유 문장 AI 명령 해석 (플레이어가 만든 토큰만 허용 목록으로 실행) ----------
  let aiPillTimer = 0;
  let aiSeq = 0;
  let aiLast = null;
  let _aiSpec = null;

  function setAiPill(txt, { sticky = false, ms = 4500 } = {}) {
    if (!aiPill) return;
    clearTimeout(aiPillTimer);
    if (!txt) { aiPill.hidden = true; aiPill.textContent = ''; return; }
    aiPill.hidden = false;
    aiPill.textContent = txt;
    if (!sticky) aiPillTimer = setTimeout(() => { if (!cancelled) { aiPill.hidden = true; aiPill.textContent = ''; } }, ms);
  }
  function aiSpec() {
    if (_aiSpec) return _aiSpec;
    const dests = Object.keys(DEST_LABELS).map((id) => ({ id, label: DEST_LABELS[id].label || id, emoji: DEST_LABELS[id].emoji || '📍' }));
    _aiSpec = { dests, sitAllowed: true, sitNear: ['window'] };
    return _aiSpec;
  }
  function aiCacheKey(text) {
    return ['lobby', level, getLang(), String(text || '').trim().toLowerCase().replace(/\s+/g, ' ')].join('|');
  }
  function applyAiTokens(tokens, reply) {
    if (cancelled || state.finished) return false;
    const list = Array.isArray(tokens) ? tokens : [];
    if (!list.length) { setAiPill(''); setBubble(t('ai.failed')); return false; }
    const say = String(reply || '').trim() || t('ai.ack');
    clearTimeout(bubbleTimer);
    setAiPill(`🤖 ${say}`, { ms: 5000 });
    stopListen(); stopCmdListen();
    if (state.phase === 'acting') return true;
    if (list.length === 1 && list[0].t === 'stop') { cancelCommands(); stopMoving(); setBubble(`⏹️ ${t('play.cmdStop')}`); return true; }
    runTokens(list);
    return true;
  }
  async function handleAiCommand(text, opts = {}) {
    const raw = String(text || '').trim();
    if (!raw || raw.length < 2 || raw.length > 120 || cancelled || state.finished) {
      setBubble(`${t('play.tryAgain')} (${raw || '—'})`);
      if (opts.fromSpeak && state.phase === 'mission') showShadow();
      return null;
    }
    const key = aiCacheKey(raw);
    const hit = readCache(key);
    if (hit && Array.isArray(hit.actions) && hit.actions.length) {
      aiLast = { text: raw, source: 'cache', ok: true, actions: hit.actions, reply: hit.reply || '', latencyMs: 0, ts: Date.now() };
      applyAiTokens(hit.actions, hit.reply);
      return aiLast;
    }
    const my = ++aiSeq;
    setAiPill(t('ai.thinking'), { sticky: true });
    const res = await requestAI(raw, aiSpec(), { lang: getLang(), timeoutMs: 4000 });
    if (cancelled || my !== aiSeq || state.finished) return null;
    if (res.ok && res.actions && res.actions.length) {
      writeCache(key, { actions: res.actions, reply: res.reply || '' });
      aiLast = { text: raw, source: 'ai', ok: true, actions: res.actions, reply: res.reply || '', latencyMs: res.latencyMs, provider: res.provider || '', model: res.model || '', reason: '', ts: Date.now() };
      applyAiTokens(res.actions, res.reply);
      return aiLast;
    }
    aiLast = { text: raw, source: 'ai', ok: false, actions: [], reply: res.reply || '', latencyMs: res.latencyMs, reason: res.reason || 'no_actions', provider: res.provider || '', model: res.model || '', ts: Date.now() };
    setAiPill('');
    setBubble(t('ai.failed'));
    if (opts.fromSpeak && state.phase === 'mission') { state.attempts++; sfx.sfxWrong(); avatar.stop(); showShadow(); }
    return aiLast;
  }

  function runCommand(id) {
    if (cancelled || state.finished) return;
    clearTimeout(bubbleTimer);
    if (id === 'startQuiz') { openQuickQuiz(); return; }
    if (id === 'openDoor') { runTokens([{ t: 'goto', dest: 'door' }]); missionHintIfNeeded(); return; }
    if (id === 'checkExit') {
      const open = academy.isExitOpen();
      setBubble(open ? t('play.exitStatusOpen') : t('play.exitStatusLocked', { have: state.stamps, goal }));
      speak(open ? 'The exit is open.' : 'The exit is locked.');
      restoreBubbleLater(3000);
      return;
    }
    const map = { gotoCafe: 'cafe', gotoAirport: 'airport', gotoBooth: 'booth', gotoReception: 'reception' };
    if (map[id]) {
      const zone = ZONE_SPOTS[id];
      if (zone) { setBubble(t(zone.bubbleKey)); speak(zone.say); }
      runTokens([{ t: 'goto', dest: map[id] }]);
      missionHintIfNeeded();
      restoreBubbleLater(3200);
      return;
    }
    if (id === 'sitDown') {
      if (state.phase === 'mission' && actions[state.idx] && actions[state.idx].id === 'sitDown') { successAction('Sit down'); return; }
      runTokens([{ t: 'sit', emoji: '🪑', label: 'Sit down' }]);
      missionHintIfNeeded();
      return;
    }
    if (id === 'standUp') {
      if (state.phase === 'mission' && actions[state.idx] && actions[state.idx].id === 'standUp') { successAction('Stand up'); return; }
      runTokens([{ t: 'stand', emoji: '🧍', label: 'Stand up' }]);
      missionHintIfNeeded();
      return;
    }
  }
  function missionHintIfNeeded() {
    if (state.phase === 'mission' && actions[state.idx]) showMissionHint(actions[state.idx]);
  }

  // ---------- 즉석 영어 확인 퀴즈 (Start quiz) ----------
  function openQuickQuiz() {
    const used = new Set(round.map((q) => q.id));
    if (!bonusPool || !bonusPool.length) {
      const n = level === 'inter' ? 20 : 12;
      bonusPool = generateRound({ level, count: n, lang: getLang(), custom: store.listCustom() }).filter((q) => !used.has(q.id));
    }
    if (!bonusPool.length) { toast(t('play.quizCorrect')); return; }
    const q = bonusPool.shift();
    const catName = CATEGORY_KEYS[q.cat] ? t(CATEGORY_KEYS[q.cat]) : q.cat;
    const showVal = String(q.show.value ?? '');
    const showHtml = q.show.type === 'swatch'
      ? `<div class="quiz-show"><span class="swatch" style="background:${esc(q.show.hex)}"></span>${esc(showVal)}</div>`
      : q.show.type === 'emoji'
        ? `<div class="quiz-show"><span style="font-size:40px">${esc(q.show.emoji || '')}</span><span class="quiz-show-val ${showVal.length > 18 ? 'sm' : ''}">${esc(showVal)}</span></div>`
        : `<div class="quiz-show" style="font-size:${showVal.length > 22 ? 20 : showVal.length > 12 ? 24 : 34}px">${esc(showVal)}</div>`;
    const modal = openModal(`<div class="quick-quiz">
      <button class="x" data-close>✕</button>
      <h3>${esc(t('play.quickQuizTitle'))}</h3>
      <p style="font-size:12.5px;margin-bottom:8px">${esc(t('play.quickQuizSub'))}</p>
      <div class="quiz-box">
        <span class="quiz-cat">${esc(catName)}</span>
        <div class="quiz-prompt">${esc(q.promptText || t(q.promptKey))}</div>
        ${showHtml}
        <div class="quiz-opts ${q.options.some((o) => String(o).length > 14) ? 'long' : ''}" id="qq-opts">
          ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}
        </div>
        <div class="quiz-feedback" id="qq-fb"></div>
      </div>
      <button class="btn btn-white" style="width:100%;margin-top:10px" data-close>${esc(t('common.close'))}</button>
    </div>`, { cls: 'modal-quiz', onMount: (el) => {
      const opts = el.querySelectorAll('.quiz-opt');
      opts.forEach((btn) => btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const choice = Number(btn.dataset.i);
        const ok = choice === q.answer;
        state.total++;
        if (ok) { state.correct++; state.score += 10; }
        state.answers.push({ qid: q.id, cat: q.cat, correct: ok, bonus: true, lesson: resolveLessonKey(q, level), text: String(q.tts || (q.show && q.show.value) || ''), correctText: String((q.options && q.options[q.answer]) || '') });
        const sc = root.querySelector('#pg-score');
        if (sc) sc.textContent = String(state.score);
        opts.forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); else if (i === choice) b.classList.add('wrong'); });
        const fb = el.querySelector('#qq-fb');
        if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
        else {
          fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')}`; fb.className = 'quiz-feedback no'; sfx.sfxWrong();
          // 📖 오답 직행: 틀린 문제 아래에 영고 교재 새 창 링크 (20261221-nav2)
          fb.insertAdjacentHTML('afterend', studyQuickLinkHtml(q, level));
        }
      }));
    } });
    return modal;
  }

  // ---------- 패널: 미션 ----------
  function setBubble(txt) {
    bubble.textContent = txt;
    bubble.classList.remove('hide');
  }
  function hideBubble() { bubble.classList.add('hide'); }

  function sizeClass(en) {
    const n = String(en || '').length;
    return n > 24 ? 'xsmall' : n > 14 ? 'small' : '';
  }

  // ---------- 🔁 0.75x 천천히 듣기 → 따라 말하기 (쉐도우 스피킹 · 절대 혼내지 않는 격려 코스) ----------
  function shadowTarget(a) { return a ? String(a.en || a.phrase || '') : ''; }
  function resetShadow() {
    clearTimeout(shadow.timer); clearTimeout(shadow.doneTimer);
    if (shadow.recog) { try { shadow.recog.abort ? shadow.recog.abort() : shadow.recog.stop(); } catch (_) {} }
    shadow.active = false; shadow.tries = 0; shadow.passed = false; shadow.recog = null; shadow.listening = false; shadow.target = '';
  }
  function stopShadowListen(keepState = false) {
    clearTimeout(shadow.timer);
    if (shadow.recog) { try { shadow.recog.abort ? shadow.recog.abort() : shadow.recog.stop(); } catch (_) {} }
    shadow.recog = null; shadow.listening = false;
    const sb = panel.querySelector('#pg-shadow-speak');
    if (sb) { sb.classList.remove('listening'); sb.textContent = t('shadow.speak'); }
    if (!keepState) return;
  }
  function revealMissionStudy() {
    const el = panel.querySelector('#pg-mission-study');
    if (el) el.hidden = false;
  }
  function showShadow() {
    if (state.phase !== 'mission' || cancelled) return;
    const a = actions[state.idx];
    const card = panel.querySelector('#pg-shadow');
    if (!a || !card) return;
    shadow.target = shadowTarget(a);
    if (!shadow.active) { shadow.active = true; shadow.tries = 0; shadow.passed = false; }
    revealMissionStudy();
    card.hidden = false;
    const skip = panel.querySelector('#pg-shadow-skip');
    if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
    const st = panel.querySelector('#pg-shadow-status');
    if (st && !shadow.passed && !shadow.listening) st.textContent = '';
    try { panel.scrollTop = Math.max(0, card.offsetTop - 10); } catch (_) {}
  }
  function bindShadow() {
    const card = panel.querySelector('#pg-shadow');
    if (!card) return;
    card.querySelector('#pg-shadow-listen')?.addEventListener('click', () => {
      const a = actions[state.idx]; const target = shadowTarget(a);
      if (!target) return;
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(target, { rate: 0.75 }); } catch (_) {}
      const st = panel.querySelector('#pg-shadow-status');
      if (st && !shadow.passed) st.textContent = `🔊 ${t('shadow.listen')}`;
    });
    card.querySelector('#pg-shadow-normal')?.addEventListener('click', () => {
      const target = shadowTarget(actions[state.idx]);
      if (!target) return;
      try { stopSpeak(); speak(target, { rate: 1 }); } catch (_) {}
    });
    card.querySelector('#pg-shadow-speak')?.addEventListener('click', startShadowListen);
    card.querySelector('#pg-shadow-skip')?.addEventListener('click', skipShadow);
  }
  function startShadowListen() {
    const a = actions[state.idx];
    const card = panel.querySelector('#pg-shadow');
    if (!a || !card || state.phase !== 'mission' || cancelled) return;
    if (shadow.listening) { stopShadowListen(true); return; }
    const st = panel.querySelector('#pg-shadow-status');
    const sb = panel.querySelector('#pg-shadow-speak');
    if (shadow.passed) return;
    if (!recogSupported) { toast(t('play.noSpeech')); if (st) st.textContent = t('play.noSpeech'); return; }
    try {
      stopListen(); stopSpeak();
      const r = newRecog(SR);
      r.lang = 'en-US';
      r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
      r.onstart = () => {
        shadow.listening = true;
        if (sb) { sb.classList.add('listening'); sb.textContent = t('shadow.listening'); }
        if (st) { st.classList.remove('ok'); st.textContent = t('shadow.listening'); }
      };
      r.onresult = (ev) => {
        const alts = [];
        let finalText = ''; let interim = '';
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
          if (res.isFinal) finalText += (res[0] && res[0].transcript) || '';
          else if (res[0] && res[0].transcript) interim += res[0].transcript;
        }
        if (interim && st && !finalText) st.textContent = `🎤 ${interim}`;
        if (finalText) finishShadowAttempt(finalText.trim(), alts);
      };
      r.onerror = (e) => {
        stopShadowListen(true);
        if (!st) return;
        if (e && e.error === 'no-speech') {
          shadow.tries += 1;
          st.textContent = t('shadow.tryAgain');
          const skip = panel.querySelector('#pg-shadow-skip'); if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
        } else if (e && (e.error === 'not-allowed' || e.error === 'service-not-allowed')) {

          try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'mic', code: 'not-allowed', message: '마이크 권한 거부/차단 (' + e.error + ')' }); } catch (_) {}
          st.textContent = t('play.noSpeech');
        }
      };
      r.onend = () => { if (shadow.listening) stopShadowListen(true); };
      shadow.recog = r; shadow.listening = true;
      if (sb) { sb.classList.add('listening'); sb.textContent = t('shadow.listening'); }
      if (st) { st.classList.remove('ok'); st.textContent = t('shadow.listening'); }
      shadow.timer = setTimeout(() => {
        if (!shadow.listening) return;
        stopShadowListen(true);
        shadow.tries += 1;
        const s2 = panel.querySelector('#pg-shadow-status'); if (s2) s2.textContent = t('shadow.tryAgain');
        const skip = panel.querySelector('#pg-shadow-skip'); if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
      }, 9000);
      r.start();
    } catch (_) { if (st) st.textContent = t('play.noSpeech'); }
  }
  function finishShadowAttempt(said, alts = []) {
    if (state.phase !== 'mission' || cancelled) return;
    const a = actions[state.idx]; if (!a) return;
    const target = shadowTarget(a);
    const st = panel.querySelector('#pg-shadow-status');
    const sb = panel.querySelector('#pg-shadow-speak');
    const card = panel.querySelector('#pg-shadow');
    const list = [said, ...(Array.isArray(alts) ? alts : [])].filter(Boolean);
    const ok = list.some((s) => shadowMatch(s, target));
    stopShadowListen(true);
    if (sb) { sb.classList.remove('listening'); sb.textContent = t('shadow.speak'); }
    if (ok) {
      shadow.passed = true;
      if (card) card.classList.add('passed');
      const title = panel.querySelector('#pg-shadow-title'); if (title) title.textContent = t('shadow.pass');
      if (st) { st.classList.add('ok'); st.textContent = `${t('shadow.heard')}${said || target} · ${t('shadow.pass')}`; }
      const norm = panel.querySelector('#pg-shadow-normal'); if (norm) norm.hidden = false;
      try { sfx.sfxCorrect(); toast(t('shadow.pass')); } catch (_) {}
      shadow.doneTimer = setTimeout(() => { if (!cancelled && state.phase === 'mission' && shadow.passed) successAction(said || target); }, 950);
      return;
    }
    shadow.tries += 1;
    if (st) { st.classList.remove('ok'); st.textContent = `${t('shadow.heard')}${said || '—'} · ${t('shadow.tryAgain')}`; }
    try { sfx.sfxWrong(); } catch (_) {}
    const skip = panel.querySelector('#pg-shadow-skip'); if (skip) { skip.hidden = shadow.tries < 2; if (!skip.hidden) { try { skip.scrollIntoView({ block: 'nearest' }); } catch (_) {} } }
  }
  function skipShadow() {
    if (state.phase !== 'mission' || cancelled) return;
    const a = actions[state.idx]; if (!a) return;
    stopShadowListen(true);
    try { sfx.sfxTap(); } catch (_) {}
    successAction(shadowTarget(a));
  }

  function renderMission() {
    const a = actions[state.idx];
    state.phase = 'mission';
    resetShadow();
    clearTimeout(bubbleTimer);
    const trText = pick(a.tr);
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${state.idx + 1} / ${actions.length} · ${esc(t('play.actionMission'))}</span>
        <span class="pp-emoji" style="font-size:34px">${a.emoji}</span>
      </div>
      <div class="mission-title">${esc(t('play.sayThis'))}</div>
      <div class="mission-phrase ${sizeClass(a.en)}">${esc(a.en)}</div>
      <div class="mission-tr">${esc(trText)}</div>
      <div class="mission-hint">${esc(t('play.sayHint'))}</div>
      <div class="mic-row">
        <button class="mic-btn" id="pg-mic">${esc(t('play.mic'))}</button>
        <button class="speak-btn" id="pg-listen" title="${esc(t('play.listen'))}">${esc(t('play.listen'))}</button>
      </div>
      <div class="shadow-card" id="pg-shadow" hidden>
        <div class="sh-title" id="pg-shadow-title">${esc(t('shadow.title'))}</div>
        <div class="sh-btns">
          <button type="button" class="sh-btn sh-listen" id="pg-shadow-listen">${esc(t('shadow.listen'))}</button>
          <button type="button" class="sh-btn sh-speak" id="pg-shadow-speak">${esc(t('shadow.speak'))}</button>
        </div>
        <div class="sh-extra">
          <button type="button" class="sh-btn sh-normal" id="pg-shadow-normal" hidden>${esc(t('shadow.normal'))}</button>
          <button type="button" class="sh-btn sh-skip" id="pg-shadow-skip" hidden>${esc(t('shadow.skip'))}</button>
        </div>
        <div class="sh-status" id="pg-shadow-status" aria-live="polite"></div>
      </div>
      <div class="mic-row">
        <button class="fallback-btn" id="pg-fallback">${esc(t('play.fallback'))}</button>
      </div>
      ${missionStudyBoxHtml(level)}
      <div class="mission-hint" id="pg-heard" style="background:transparent;padding:2px 0;min-height:16px"></div>
      <div class="pp-progress"><i style="width:${(state.stamps / goal) * 100}%"></i></div>`;
    panel.querySelector('#pg-mic').addEventListener('click', startListen);
    root.querySelector('#pg-listen').addEventListener('click', () => speak(a.en));
    panel.querySelector('#pg-fallback').addEventListener('click', showFallback);
    bindShadow();
    if (state.idx === 0) setBubble(t('play.sayThis'));
    highlightMarker(state.idx);
    // 아바타는 스테이션 근처로 이동해 대기 (정밀 동선 실행 중에는 방해하지 않음)
    if (!runner.busy && !avatar.seated && !autoState.on) {
      const spot = SPOTS[state.idx % SPOTS.length];
      avatar.walkTo(spot.x, spot.z + 0.55, {});
      // 카메라 쪽(+z)을 바라보게 해서 아바타의 행동이 정면으로 보이게
      avatar.faceTo(spot.x * 0.35, spot.z + 0.55 + 6, true);
    }
    // 🚶 자동 이동 ON — 새 미션이 시작되면 다음 미션 앞까지 자동으로 걸어갑니다 (문제는 직접 풀기!)
    if (autoState.on && AUTO_ALLOWED && !isAutoMoveBlocked()) {
      setTimeout(() => {
        if (cancelled || state.finished || !autoState.on) return;
        if (state.phase === 'mission') autoGo();
      }, 520);
    }
  }

  function showFallback() {
    const a = actions[state.idx];
    const choices = buildActionChoices(a, level);
    const html = `
      <div class="quiz-box" style="margin-top:10px">
        <div class="quiz-cat">${esc(t('play.fallbackTitle'))}</div>
        <div class="choice-list">
          ${choices.map((c) => `<button class="choice-btn" data-correct="${c.correct ? '1' : '0'}"><b>${esc(c.en)}</b><small>${esc(pick(c.tr))}</small></button>`).join('')}
        </div>
      </div>`;
    const wrap = panel.querySelector('#pg-fallback-list');
    if (wrap) { wrap.innerHTML = html; bindChoices(wrap); return; }
    const div = document.createElement('div');
    div.id = 'pg-fallback-list';
    div.innerHTML = html;
    panel.appendChild(div);
    bindChoices(div);
  }
  function bindChoices(scope) {
    scope.querySelectorAll('.choice-btn').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.correct === '1') successAction(b.querySelector('b')?.textContent || b.textContent);
      else {
        b.style.borderColor = '#e8453c'; b.style.background = '#ffe3e0'; sfx.sfxWrong(); setBubble(t('play.tryAgain'));
        // 미션 실패 → 영고 교재 복습 링크 박스 펼치기 + 1줄 안내 (20261221-nav2)
        revealMissionStudy();
        if (actions[state.idx]) showMissionHint(actions[state.idx]);
      }
    }));
  }

  // ---------- 행동 성공 (정밀 동선 체인으로 실행) ----------
  function actionSteps(a, missionToken) {
    const say = a.en;
    switch (a.id) {
      case 'sitDown': return [{ type: 'sit', bubble: `🪑 ${t('play.sitting')}` }];
      case 'standUp': return [{ type: 'stand', bubble: `🧍 ${t('play.standing')}` }];
      case 'waveHello': return [{ type: 'anim', name: 'greet', faceCamera: true, bubble: `👋 ${say}`, say }];
      case 'openBook': return [{ type: 'anim', name: 'openBook', faceCamera: true, bubble: `📖 ${say}`, say }];
      case 'drinkWater': return [{ type: 'anim', name: 'drinkWater', faceCamera: true, bubble: `🥤 ${say}`, say }];
      case 'clapHands': return [{ type: 'anim', name: 'clap', faceCamera: true, bubble: `👏 ${say}`, say }];
      case 'raiseHand': return [{ type: 'anim', name: 'raiseHand', faceCamera: true, bubble: `🙋 ${say}`, say }];
      case 'turnAround': return [{ type: 'anim', name: 'turnAround', bubble: `🔄 ${say}`, say }];
      case 'jumpUp': return [{ type: 'anim', name: 'jump', faceCamera: true, bubble: `🦘 ${say}`, say }];
      case 'sayThankYou': return [{ type: 'anim', name: 'thank', faceCamera: true, bubble: `🙏 ${say}`, say }];
      case 'orderIcedLatte': return orderSteps((missionToken && missionToken.item) || 'One iced latte, please!');
      case 'showPassport': return [...spotSteps('airport'), { type: 'anim', name: 'showPassport', bubble: `🛂 ${say}`, say: 'Here is my passport.' }];
      case 'askReceipt': return [...spotSteps('cafe'), { type: 'anim', name: 'askReceipt', bubble: `🧾 ${say}`, say: 'Can I get a receipt, please?' }];
      case 'checkinBag': return [...spotSteps('airport'), { type: 'anim', name: 'checkinBag', bubble: `🧳 ${say}`, say: 'I would like to check in my bag.' }];
      case 'findRestroom': return [...spotSteps('reception'), { type: 'anim', name: 'findRestroom', bubble: `🚻 ${say}`, say: 'Where is the restroom?' }];
      case 'takeSeatWindow': return [{ type: 'sit', near: 'window', bubble: `🪑 ${t('play.sitting')}` }];
      case 'askWifi': return [...spotSteps('reception'), { type: 'anim', name: 'askWifi', bubble: `📶 ${say}`, say: 'What is the Wi-Fi password?' }];
      case 'borrowPen': return [...spotSteps('teacher_desk'), { type: 'anim', name: 'borrowPen', bubble: `🖊️ ${say}`, say: 'Can I borrow a pen?' }];
      case 'givePresentation': return [...spotSteps('board'), { type: 'anim', name: 'present', dur: 2.8, bubble: `🎤 ${say}`, say: 'I would like to give a presentation.' }];
      case 'seeYouNextClass': return [...spotSteps('door'), { type: 'anim', name: 'bye', bubble: `👋 ${say}`, say: 'See you next class!' }];
      default: return [{ type: 'anim', name: a.anim, faceCamera: true, bubble: `${a.emoji} ${say}`, say }];
    }
  }

  function successAction(spokenText, opts = {}) {
    if (state.phase !== 'mission') return;
    stopListen();
    stopCmdListen();
    clearTimeout(bubbleTimer);
    stopSpeak();
    const a = actions[state.idx];
    state.phase = 'acting';
    panel.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    setBubble(`${a.emoji} ${t('play.avatarDoing')}`);
    stopMoving();
    autoState.walking = false;
    runner.state.hold = true;
    const steps = [...tokensToSteps(opts.beforeTokens || []), ...actionSteps(a, opts.missionToken || null)];
    let finished = false;
    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      runner.state.hold = false;
      state.stamps++;
      state.missions.push({ id: a.id, en: a.en, ko: a.ko });
      renderStamps();
      sfx.sfxStamp();
      burstEmoji(a.emoji);
      setBubble(`${t('play.stampPlus')} 🎉`);
      const prog = panel.querySelector('.pp-progress i');
      if (prog) prog.style.width = `${Math.min(100, (state.stamps / goal) * 100)}%`;
      const extra = opts.extraTokens || [];
      setTimeout(() => {
        if (cancelled) return;
        renderQuiz();
        if (extra.length) setTimeout(() => { if (!cancelled) runTokens(extra); }, 650);
      }, 480);
    };
    runner.run(steps, { onDone: finish }).then((ok) => {
      if (!ok && !cancelled && state.phase === 'acting' && !finished) finish();
    });
  }

  function burstEmoji(emoji) {
    for (let i = 0; i < 5; i++) {
      const el = document.createElement('div');
      el.className = 'emoji-burst';
      el.textContent = emoji;
      el.style.left = `${38 + Math.random() * 24}%`;
      el.style.top = `${40 + Math.random() * 18}%`;
      el.style.animationDelay = `${i * 0.08}s`;
      stage.appendChild(el);
      setTimeout(() => el.remove(), 1800);
    }
  }

  // ---------- 영어 확인 문제 ----------
  function renderQuiz() {
    state.phase = 'quiz';
    const curA = actions[state.idx];
    // 🎯 방금 수행한 미션(curA)과 같은 동작·상황 주제의 확인 문제만 나온다 (독립 랜덤 출제 금지)
    const q = round[state.idx] || (curA && round.find((x) => x.missionId === curA.id)) || round[state.idx % round.length];
    currentQ = q || null;
    if (!q) { nextMission(); return; }
    const catName = CATEGORY_KEYS[q.cat] ? t(CATEGORY_KEYS[q.cat]) : q.cat;
    const showVal = String(q.show.value ?? '');
    const showHtml = q.show.type === 'swatch'
      ? `<div class="quiz-show"><span class="swatch" style="background:${esc(q.show.hex)}"></span>${esc(showVal)}</div>`
      : q.show.type === 'emoji'
        ? `<div class="quiz-show"><span style="font-size:40px">${esc(q.show.emoji || '')}</span><span class="quiz-show-val ${showVal.length > 18 ? 'sm' : ''}">${esc(showVal)}</span></div>`
        : `<div class="quiz-show" style="font-size:${showVal.length > 22 ? 20 : showVal.length > 12 ? 24 : 34}px">${esc(showVal)}</div>`;
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${state.idx + 1} / ${actions.length} · ${esc(t('play.quizMission'))}</span>
        <span class="pp-emoji">🧩</span>
      </div>
      <div class="quiz-box" style="margin-top:8px" data-qid="${esc(q.id || '')}" data-mission="${esc(q.missionId || (curA && curA.id) || '')}" data-cat="${esc(q.cat || '')}">
        <span class="quiz-cat">${esc(catName)}</span>
        <div class="quiz-prompt">${esc(q.promptText || t(q.promptKey))}</div>
        ${showHtml}
        <div class="quiz-opts ${q.options.some((o) => String(o).length > 14) ? 'long' : ''}" id="pg-quiz-opts">
          ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}
        </div>
        <div class="quiz-feedback" id="pg-fb"></div>
      </div>
      <div class="pp-progress"><i style="width:${(state.stamps / goal) * 100}%"></i></div>`;
    setBubble(t('play.quizPrompt'));
    const opts = panel.querySelectorAll('.quiz-opt');
    opts.forEach((btn) => btn.addEventListener('click', () => answerQuiz(q, Number(btn.dataset.i), opts)));
    // 📱 모바일: 확인 문제는 열린 패널에서 바로 풀 수 있게 자동으로 펼침 (초1 직관)
    if (window.innerWidth <= 980 && !panelExpanded) setPanelExpanded(true);
  }

  function answerQuiz(q, choice, opts) {
    if (state.phase !== 'quiz') return;
    state.phase = 'answered';
    const ok = choice === q.answer;
    state.total++;
    if (ok) state.correct++;
    state.score += ok ? 10 : 0;
    state.answers.push({ qid: q.id, cat: q.cat, correct: ok, lesson: resolveLessonKey(q, level), text: String(q.tts || (q.show && q.show.value) || ''), correctText: String((q.options && q.options[q.answer]) || '') });
    const sc = root.querySelector('#pg-score');
    if (sc) sc.textContent = String(state.score);
    const fb = panel.querySelector('#pg-fb');
    opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === choice) b.classList.add('wrong');
    });
    if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
    else {
      fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')}`; fb.className = 'quiz-feedback no'; sfx.sfxWrong();
      // 📖 오답 직행: 틀린 문제 바로 아래에 '다시 영고에서 공부하세요!' + 영고 교재 새 창 링크 박스 (20261221-nav2)
      fb.insertAdjacentHTML('afterend', studyBackBoxHtml(q, level));
    }
    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn btn-gold quiz-next';
    nextBtn.textContent = t('play.quizNext');
    nextBtn.addEventListener('click', nextMission);
    panel.appendChild(nextBtn);
  }

  // ---------- 다음 미션 / 출구 ----------
  function nextMission() {
    state.idx++;
    if (state.stamps >= goal) { openExit(); return; }
    if (state.idx >= actions.length) {
      const extra = shuffle(getActions(level).filter((a) => !actions.some((b) => b.id === a.id)));
      if (extra.length) {
        actions = actions.concat(extra);
        round = round.concat(buildMissionRound(extra, level, getLang())); // 확인 문제도 미션과 1:1 로 함께 연장
      }
      if (actions.length <= state.idx) { openExit(); return; }
    }
    // 📱 다음 미션으로 넘어가면 모바일 패널을 접어 3D 화면으로 돌아갑니다 — 도착하면 초록불 CTA가 다시 나타나요!
    if (window.innerWidth <= 980 && panelExpanded) setPanelExpanded(false);
    renderMission();
  }

  function openExit() {
    state.phase = 'exit';
    academy.setExitOpen(true);
    sfx.sfxDoor();
    exitHint.textContent = t('play.exitOpen');
    exitHint.classList.add('open');
    setBubble(t('play.exitReady'));
    highlightMarker(-1);
    panel.innerHTML = `
      <div class="pp-head">
        <span class="pp-step">${esc(t('play.exitOpen'))}</span>
        <span class="pp-emoji" style="font-size:34px">🚪</span>
      </div>
      <div class="mission-title">${esc(t('play.exitReady'))}</div>
      <div class="mission-phrase" style="font-size:30px">EXIT 🔓</div>
      <div class="mission-hint">${esc(t('play.stampPlus'))} × ${state.stamps} · ⭐ ${state.score}</div>
      <div class="mic-row">
        <button class="btn btn-green btn-big" id="pg-exit-go" style="width:100%">${esc(t('play.exitBtn'))}</button>
      </div>`;
    panel.querySelector('#pg-exit-go').addEventListener('click', escapeRun);
    renderMissionSub();
    if (window.innerWidth <= 980 && !panelExpanded) setPanelExpanded(true); // 모바일에서도 탈출 버튼이 바로 보이게
    if (avatar.seated) avatar.standInstant();
    if (!runner.busy) {
      avatar.walkTo(academy.exitPosition.x - 0.4, academy.exitPosition.z + 0.3, {});
      avatar.faceTo(academy.exitPosition.x + 2, academy.exitPosition.z, true);
    }
    setTimeout(() => { if (!cancelled) speak('You escaped! Great job!'); }, 400);
  }

  function escapeRun() {
    if (state.finished) return;
    state.finished = true;
    state.phase = 'done';
    sfx.sfxFanfare();
    avatar.play('celebrate');
    burstEmoji('🎉'); burstEmoji('🏫'); burstEmoji('✨');
    const endAt = Date.now();
    const durationMs = endAt - startedAt;
    const play = {
      id: 'p' + endAt.toString(36), roomCode, learner, level, place, goal,
      stamps: state.stamps, score: state.score, correct: state.correct, total: state.total,
      durationMs, completed: true, startedAt: new Date(startedAt).toISOString(), endedAt: new Date(endAt).toISOString(),
      answers: state.answers, missions: state.missions, attempts: state.attempts,
      autoGuided: !!autoState.used, // 🚶 자동 이동을 1회 이상 사용 → [자동 안내 완주] 배지 · 일반 랭킹과 분리
    };
    store.savePlay(play);
    showComplete(play);
  }

  function showComplete(play) {
    const cats = new Map();
    state.answers.forEach((a) => {
      if (!cats.has(a.cat)) cats.set(a.cat, { correct: 0, total: 0 });
      const c = cats.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
    const rows = [...cats.entries()].map(([cat, c]) => ({ cat, pct: Math.round((c.correct / c.total) * 100), ...c }));
    const weak = rows.filter((r) => r.pct < 70).sort((a, b) => a.pct - b.pct);
    const strong = rows.filter((r) => r.pct >= 70).sort((a, b) => b.pct - a.pct);
    const acc = state.total ? Math.round((state.correct / state.total) * 100) : 0;
    // 🎯 30초 오늘의 표현 3개 복습 — 틀린 문제(오답 우선) → 만난 퀴즈·미션 → 로비 대표 생활 영어
    const wrongTexts = state.answers.filter((x) => !x.correct).map((x) => `${x.text || ''} ${x.correctText || ''}`);
    const seenTexts = [...state.missions.map((m) => m.en), ...state.answers.map((x) => `${x.text || ''} ${x.correctText || ''}`)];
    const reviewItems = pickReviewExpressions({ place: 'lobby', level, wrongTexts, seenTexts, count: 3 });
    openModal(`
      <div class="complete-modal">
        <button class="x" data-close>✕</button>
        <div class="big">🎉</div>
        <h2>${esc(t('play.completeTitle'))}</h2>
        <p>${esc(t('play.completeSub'))}</p>
        ${autoState.used ? `<div class="complete-auto-wrap" data-testid="pg-auto-badge-wrap"><span class="complete-auto-badge" data-testid="pg-auto-badge">🚶 ${esc(t('autoMove.badge'))}</span><small style="display:block;font-size:11.5px;font-weight:800;color:#8a5a1f;margin-bottom:6px">${esc(t('autoMove.badgeHint'))}</small></div>` : ''}
        <div class="complete-stats">
          <div class="cstat"><b>${fmtTime(play.durationMs)}</b><span>${esc(t('play.completeTime'))}</span></div>
          <div class="cstat"><b>${play.score}</b><span>${esc(t('play.completeScore'))}</span></div>
          <div class="cstat"><b>${acc}%</b><span>${esc(t('play.completeAcc'))}</span></div>
        </div>
        <div class="cbars">
          <div style="font-weight:900;color:var(--navy);margin-top:6px">${esc(t('admin.weakTitle'))}</div>
          ${weak.length ? weak.map((r) => barRow(r)).join('') : `<div style="font-size:13px;color:#0c8a55;font-weight:800;margin-top:6px">${esc(t('play.completeNone'))}</div>`}
          ${strong.length ? `<div style="font-weight:900;color:var(--navy);margin-top:10px">${esc(t('admin.strongTitle'))}</div>${strong.slice(0, 3).map((r) => barRow(r, true)).join('')}` : ''}
        </div>
        ${missedLessonsHtml(state.answers, level)}
        <div class="row" style="justify-content:center">
          <button class="btn btn-gold" id="pg-again">${esc(t('play.again'))}</button>
          <a class="btn btn-white" href="#/admin">${esc(t('play.goAdmin'))}</a>
          <button class="btn btn-ghost" id="pg-home">${esc(t('play.goHome'))}</button>
        </div>
        <div class="complete-study-links" data-testid="complete-study-links">
          <a class="cs-history" id="pg-study-history" data-testid="pg-study-history" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener">${esc(t('study.historyBtn'))}</a>
          <a class="cs-guide" id="pg-sentence-guide" data-testid="pg-sentence-guide" href="${esc(SENTENCE_GUIDE_URL)}" target="_blank" rel="noopener">${esc(t('study.sentenceGuideBtn'))}</a>
        </div>
        <div class="review-box" id="pg-review" data-review>
          <div class="rv-head">
            <span class="rv-title">${esc(t('review.title'))}</span>
            <span class="rv-prog" id="rv-prog">1/${reviewItems.length}</span>
          </div>
          <div class="rv-sub">${esc(t('review.sub'))}</div>
          <div class="rv-card" id="rv-card">
            <div class="rv-tag" id="rv-tag" hidden></div>
            <div class="rv-text" id="rv-text"></div>
            <div class="rv-meaning" id="rv-meaning"></div>
            <div class="rv-tip" id="rv-tip"></div>
            <div class="rv-actions">
              <button type="button" class="rv-btn rv-listen" id="rv-listen">${esc(t('review.listen'))}</button>
              <button type="button" class="rv-btn rv-speak" id="rv-speak">${esc(t('review.speak'))}</button>
              <button type="button" class="rv-btn rv-normal" id="rv-normal">${esc(t('shadow.normal'))}</button>
              <button type="button" class="rv-btn rv-tap" id="rv-tap">${esc(t('review.tap'))}</button>
              <button type="button" class="rv-btn rv-skip" id="rv-skip" hidden>${esc(t('shadow.skip'))}</button>
            </div>
            <div class="rv-status" id="rv-status" aria-live="polite"></div>
          </div>
          <div class="rv-done" id="rv-done" hidden>${esc(t('review.done'))}</div>
        </div>
      </div>`, {
      onMount: () => {
        document.querySelector('#pg-again')?.addEventListener('click', () => { closeModal(); restart(); });
        document.querySelector('#pg-home')?.addEventListener('click', () => { closeModal(); leave(); });
        mountReview(reviewItems);
      },
    });
  }

  // ---------- 🎯 30초 오늘의 표현 3개 복습 — 0.75배속 성우 듣기 · 따라 말하기(또는 ✅ 읽었어요) · 1/3→3/3 ----------
  function mountReview(items) {
    stopReviewRecog();
    review.items = Array.isArray(items) ? items : [];
    review.idx = 0; review.done = new Set(); review.completed = false; review.active = true; review.tries = {};
    const box = document.querySelector('#pg-review');
    if (!box || !review.items.length) return;
    const el = {
      prog: box.querySelector('#rv-prog'), tag: box.querySelector('#rv-tag'), text: box.querySelector('#rv-text'),
      meaning: box.querySelector('#rv-meaning'), tip: box.querySelector('#rv-tip'), status: box.querySelector('#rv-status'),
      card: box.querySelector('#rv-card'), done: box.querySelector('#rv-done'),
      listen: box.querySelector('#rv-listen'), speak: box.querySelector('#rv-speak'), tap: box.querySelector('#rv-tap'),
      normal: box.querySelector('#rv-normal'), skip: box.querySelector('#rv-skip'),
    };
    function draw() {
      const it = review.items[review.idx];
      if (!it) return;
      el.prog.textContent = `${review.idx + 1}/${review.items.length}`;
      el.tag.hidden = it.tag !== 'wrong';
      el.tag.textContent = it.tag === 'wrong' ? t('review.wrongTag') : '';
      el.text.textContent = it.text;
      el.meaning.textContent = pick(it.meaning);
      el.tip.textContent = `💡 ${pick(it.tip)}`;
      el.status.textContent = '';
      el.status.classList.remove('ok');
      el.speak.textContent = t('review.speak');
      el.speak.classList.remove('listening');
      if (el.skip) el.skip.hidden = (review.tries[review.idx] || 0) < 2;
    }
    function advance() {
      if (!review.active || review.completed) return;
      review.done.add(review.idx);
      stopReviewRecog(); stopSpeak();
      try { sfx.sfxCorrect(); } catch (_) {}
      if (review.done.size >= review.items.length) {
        review.completed = true;
        el.prog.textContent = `${review.items.length}/${review.items.length}`;
        el.card.hidden = true;
        el.done.hidden = false;
        try { sfx.sfxFanfare(); } catch (_) {}
        return;
      }
      review.idx = review.items.findIndex((_, i) => !review.done.has(i));
      draw();
    }
    el.listen.addEventListener('click', () => {
      const it = review.items[review.idx];
      if (!it || review.completed) return;
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(it.text, { rate: 0.75, lang: 'en' }); } catch (_) {}
      el.status.classList.remove('ok');
      el.status.textContent = `🔊 ${t('shadow.listen')} · ${t('shadow.title')}`;
    });
    el.normal?.addEventListener('click', () => {
      const it = review.items[review.idx];
      if (!it || review.completed) return;
      try { stopSpeak(); speak(it.text, { rate: 1, lang: 'en' }); } catch (_) {}
    });
    el.tap.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} advance(); });
    el.skip?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} advance(); });
    el.speak.addEventListener('click', () => {
      const it = review.items[review.idx];
      if (!it || review.completed) return;
      if (review.listening) { stopReviewRecog(); draw(); return; }
      const SRr = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SRr) { el.status.textContent = t('review.noSpeech'); return; }
      try {
        stopReviewRecog(); stopSpeak();
        const r = newRecog(SRr);
        r.lang = 'en-US'; r.interimResults = true; r.maxAlternatives = 3; r.continuous = false;
        r.onstart = () => { review.listening = true; el.speak.classList.add('listening'); el.speak.textContent = t('review.listening'); el.status.textContent = t('review.listening'); };
        r.onresult = (ev) => {
          let said = ''; let interim = ''; const alts = [];
          for (let i = 0; i < ev.results.length; i++) {
            const res = ev.results[i];
            for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
            if (res.isFinal) said += (res[0] && res[0].transcript) || '';
            else if (res[0] && res[0].transcript) interim += res[0].transcript;
          }
          if (interim && !said) el.status.textContent = `🎤 ${interim}`;
          if (!said) return;
          said = said.trim();
          stopReviewRecog();
          const ok = [said, ...alts].some((s) => shadowMatch(s, it.text));
          if (ok) {
            el.status.classList.add('ok');
            el.status.textContent = `${t('shadow.heard')}${said} · ${t('shadow.pass')}`;
            try { toast(t('shadow.pass')); } catch (_) {}
            review.timer = setTimeout(() => { if (review.active && !review.done.has(review.idx)) advance(); }, 900);
          } else {
            review.tries[review.idx] = (review.tries[review.idx] || 0) + 1;
            el.status.classList.remove('ok');
            el.status.textContent = `${t('shadow.heard')}${said} · ${t('shadow.tryAgain')}`;
            if (el.skip) el.skip.hidden = review.tries[review.idx] < 2;
            try { sfx.sfxWrong(); } catch (_) {}
          }
        };
        r.onerror = (e) => {
          stopReviewRecog();
          el.speak.classList.remove('listening');
          el.speak.textContent = t('review.speak');
          if (e && e.error === 'no-speech') {
            review.tries[review.idx] = (review.tries[review.idx] || 0) + 1;
            el.status.textContent = t('shadow.tryAgain');
            if (el.skip) el.skip.hidden = review.tries[review.idx] < 2;
          } else {
            el.status.textContent = t('review.noSpeech');
          }
        };
        r.onend = () => { review.listening = false; el.speak.classList.remove('listening'); el.speak.textContent = t('review.speak'); };
        review.recog = r;
        // 듣기 시작을 바로 표시(마이크 권한 응답이 늦어도 멈춘 것처럼 보이지 않게) · 9초 동안 아무 응답 없으면 탭 안내로 폴백
        review.listening = true;
        el.speak.classList.add('listening'); el.speak.textContent = t('review.listening'); el.status.textContent = t('review.listening');
        review.timer = setTimeout(() => {
          if (!review.active || !review.listening) return;
          stopReviewRecog();
          el.speak.classList.remove('listening'); el.speak.textContent = t('review.speak');
          el.status.textContent = t('review.speakNo');
        }, 9000);
        r.start();
      } catch (_) { el.status.textContent = t('review.noSpeech'); }
    });
    draw();
  }
  function barRow(r, good) {
    const nm = CATEGORY_KEYS[r.cat] ? t(CATEGORY_KEYS[r.cat]) : t(r.cat);
    return `<div class="cbar-row"><span class="lb">${esc(nm)}</span><span class="bar"><i style="width:${r.pct}%;background:${good ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span>${r.pct}%</span></div>`;
  }

  function restart() {
    state.idx = 0; state.stamps = 0; state.score = 0; state.correct = 0; state.total = 0;
    state.answers = []; state.missions = []; state.phase = 'mission'; state.finished = false; state.attempts = 0;
    review.active = false; review.items = []; review.done = new Set(); review.completed = false;
    stopReviewRecog(); cancelAI(); setAiPill('');
    actions = shuffle(getActions(level).slice(0, goal));
    round = buildMissionRound(actions, level, getLang());
    academy.setExitOpen(false);
    exitHint.textContent = t('play.exitLocked');
    exitHint.classList.remove('open');
    root.querySelector('#pg-score').textContent = '0';
    navLastKey = ''; navLastText = ''; navArrived = false;
    ctaSig = '';
    if (panelExpanded) setPanelExpanded(false);
    setQuickOpen(false);
    autoState.on = false; autoState.used = false; autoState.walking = false;
    setAutoButtonUi();
    buildMarkers(); renderStamps(); renderMission();
    stopMoving(); cancelCommands(); move.keys.clear();
    avatar.standInstant();
    avatar.root.position.set(0.2, 0, 1.6);
    avatar.root.rotation.y = 0;
    avatar.play('idle');
  }

  function leave() {
    cleanup();
    if (onExit) onExit(); else location.hash = '#/';
  }

  root.querySelector('#pg-home').addEventListener('click', leave);
  root.querySelector('#pg-sound').addEventListener('click', (e) => {
    sfx.setMuted(!sfx.isMuted());
    e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊';
  });
  root.querySelector('#pg-install').addEventListener('click', async () => {
    const { triggerInstall } = await import('../core/pwa.js');
    triggerInstall();
  });
  // 말로 이동·행동 명령 바 (원클릭 칩 폴백 + 말로 명령 마이크 + 복합 명령 입력창)
  root.querySelectorAll('.cmd-chip').forEach((b) => b.addEventListener('click', () => runCommand(b.dataset.cmd)));
  root.querySelector('#pg-cmd-mic').addEventListener('click', startCmdListen);
  root.querySelectorAll('.cs-btn').forEach((b) => b.addEventListener('click', () => setCtrlMode(b.dataset.ctrl)));
  {
    const chipsEl = root.querySelector('#pg-chain-chips');
    if (chipsEl) {
      chipsEl.innerHTML = CHAIN_CHIPS.map((c) => `<button type="button" class="vb-chip" data-chain="${esc(c.text)}">${esc(c.chip)}</button>`).join('');
      chipsEl.querySelectorAll('.vb-chip').forEach((b) => b.addEventListener('click', () => {
        setBubble(`${t('play.cmdHeard')}${b.dataset.chain}`);
        handleCommandHeard([b.dataset.chain]);
      }));
    }
    const form = root.querySelector('#pg-cmd-form');
    const input = root.querySelector('#pg-cmd-input');
    if (form) form.addEventListener('submit', (e) => {
      e.preventDefault();
      const txt = (input.value || '').trim();
      if (!txt) return;
      input.value = '';
      try { input.blur(); } catch (_) {} // 입력 후 바로 자판 이동이 되도록 포커스 해제
      setBubble(`${t('play.cmdHeard')}${txt}`);
      handleCommandHeard([txt]);
    });
  }

  // 타이머
  timerId = setInterval(() => {
    const el = root.querySelector('#pg-time');
    if (el) el.textContent = fmtTime(Date.now() - startedAt);
    if (Date.now() - startedAt > 1000 * 60 * 60) clearInterval(timerId);
  }, 500);

  function cleanup() {
    cancelled = true;
    try { bgm.setMicActive(false); } catch (_) {}
    state.running = false;
    review.active = false;
    clearInterval(timerId);
    clearTimeout(bubbleTimer);
    clearTimeout(aiPillTimer);
    clearTimeout(missionHintTimer);
    cancelAI();
    stopReviewRecog();
    resetShadow();
    stopListen();
    stopCmdListen();
    stopSpeak();
    cancelCommands();
    move.keys.clear();
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('blur', onWindowBlur);
    try { panelObserver.disconnect(); } catch (_) {}
    window.removeEventListener('resize', onPanelResize);
    window.removeEventListener('resize', layoutDesktopPanel);
    runner.dispose();
    orbit.dispose();
    engine.dispose();
    tex.disposeAll();
  }

  // 느린 기기(소프트웨어 렌더러 등) 자동 품질 조정 — 3초 뒤 평균 FPS 확인
  setTimeout(() => {
    if (cancelled) return;
    if (engine.fps && engine.fps < 24) engine.setLowQuality(true);
  }, 3000);
  setTimeout(() => {
    if (cancelled) return;
    if (engine.fps && engine.fps < 12) engine.setLowQuality(true);
  }, 7000);

  // 시작
  applyCtrlMode(ctrlMode);
  renderMission();
  setTimeout(() => { if (!cancelled) { bubble.classList.remove('hide'); } }, 100);
  if (window.innerWidth >= 981) panel.classList.add('desktop');
  layoutDesktopPanel();

  // QA · 개발용 퀵 점프 (스탬프 10개 채운 출구 오픈 상태로)
  function skipToExit() {
    if (cancelled || state.finished) return;
    state.stamps = goal; state.idx = actions.length;
    renderStamps(); openExit();
  }

  return {
    cleanup,
    debug: {
      state, engine, runCommand, matchCommand, skipToExit, runner, orbit, parseChain, move,
      get question() { return currentQ; },
      get round() { return round; },
      get actions() { return actions; },
      get academy() { return academy; },
      get avatar() { return avatar; },
      get ctrlMode() { return ctrlMode; },
      setCtrlMode,
      runCommandText(text) { const tokens = parseChain(text); if (tokens.length) runTokens(tokens); return tokens; },
      spoken(text, alts = null) { handleSpoken(text, alts || [text]); },
      commandSpoken(text) { handleCommandHeard(Array.isArray(text) ? text : [text]); },
      stop() { stopMoving(); cancelCommands(); },
      // 🧪 QA · 디버그: 자유 문장 AI 명령 · 복습 상태
      aiCommand(text) { return handleAiCommand(text); },
      aiSpec,
      get lastAi() { return aiLast; },
      get aiPillText() { return aiPill && !aiPill.hidden ? aiPill.textContent : ''; },
      get bubbleText() { return bubble ? bubble.textContent : ''; },
      // 🧭 네비게이션 QA 훅 (말문 월드 쌍둥이)
      navTarget, navGo, navGuide,
      // 🚶 자동 이동 QA 훅 (10번 원칙)
      autoAllowed: AUTO_ALLOWED, isAutoMoveBlocked, toggleAuto, autoGo,
      get auto() { return { allowed: AUTO_ALLOWED, blocked: isAutoMoveBlocked(), on: autoState.on, used: autoState.used, walking: autoState.walking, btn: !!root.querySelector('#pg-auto'), label: root.querySelector('#pg-auto') ? root.querySelector('#pg-auto').textContent : '' }; },
      get navInfo() { return { text: navInfoEl ? navInfoEl.textContent : '', arrived: navEl ? navEl.classList.contains('arrived') : false, dist: navEl ? (navEl.dataset.dist || '') : '', disabled: navGoEl ? navGoEl.disabled : null, arrow: navGuide.arrowVisible, beacon: navGuide.beaconVisible, arrowWorld: navGuide.arrowWorld, target: (() => { const tg = navTarget(); return tg ? { x: tg.x, z: tg.z, ax: tg.ax, az: tg.az, name: tg.name, near: tg.near, kind: tg.kind } : null; })() }; },
      // 🎯 도착 초록불 CTA · 📍 장소 이동 서랍 · 모바일 미션 힌트 QA 훅 (2026-12-23 arrival1)
      get arriveCta() { if (!arriveCta) return null; const b = arriveCta.getBoundingClientRect(); return { hidden: arriveCta.hidden, visible: !arriveCta.hidden && b.width > 0, text: arriveCtaText ? arriveCtaText.textContent : '', emoji: arriveCtaEmoji ? arriveCtaEmoji.textContent : '', phase: arriveCta.dataset.phase || '', mission: arriveCta.dataset.mission || '', rect: { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) } }; },
      get quickUi() { return { open: !!(quickEl && quickEl.classList.contains('open')), toggleVisible: !!(quickToggle && quickToggle.offsetParent), chipsVisible: quickEl ? [...quickEl.querySelectorAll('.quick-chip')].filter((e) => e.offsetParent).length : 0, toggleText: quickToggle ? quickToggle.textContent.trim() : '' }; },
      get missionSub() { return missionSubEl ? missionSubEl.textContent : ''; },
      get panelState() { return { open: panelExpanded, visible: !!(panel && panel.offsetParent), collapsed: panel.classList.contains('m-collapsed'), hasQuiz: !!panel.querySelector('.quiz-box'), hasMic: !!panel.querySelector('#pg-mic'), hasFallbackList: !!panel.querySelector('#pg-fallback-list') }; },
      tapArriveCta() { onArriveCta(); return this.arriveCta; },
      get review() { return { items: review.items, idx: review.idx, done: [...review.done], completed: review.completed, listening: review.listening }; },
      // 🔁 쉐도우 스피킹 QA 훅 (0.75x 듣기 → 따라 말하기)
      get shadow() { return { active: shadow.active, tries: shadow.tries, passed: shadow.passed, listening: shadow.listening, target: shadow.target, cardHidden: (() => { const c = panel.querySelector('#pg-shadow'); return !c || c.hidden; })() }; },
      debugShowShadow() { showShadow(); return this.shadow; },
      debugShadowSpoken(said) { finishShadowAttempt(String(said || ''), [String(said || '')]); return this.shadow; },
      debugShadowSkip() { skipShadow(); return this.shadow; },
    },
  };
}

// 🔁 쉐도우 스피킹 — 발음 점수 없이 "알아들었는지"만 부드럽게 비교 (정규화 글자·2글자 묶음 유사도)
function normShadow(s) {
  let v = String(s || '');
  try { v = v.normalize('NFKC'); } catch (_) {}
  return v.toLowerCase().replace(/[\p{P}\p{S}]/gu, ' ').replace(/\s+/g, ' ').trim();
}
function shadowSim(a, b) {
  const x = normShadow(a), y = normShadow(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  const x2 = x.replace(/\s+/g, ''), y2 = y.replace(/\s+/g, '');
  if (x2 === y2) return 1;
  const bigrams = (s) => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const g = s.slice(i, i + 2); m.set(g, (m.get(g) || 0) + 1); } return m; };
  const A = bigrams(x2), B = bigrams(y2);
  let hit = 0, tot = 0;
  for (const [g, n] of A) { tot += n; if (B.has(g)) hit += Math.min(n, B.get(g)); }
  for (const [, n] of B) tot += n;
  return tot ? (2 * hit) / tot : 0;
}
function shadowMatch(said, target) {
  if (!normShadow(said) || !normShadow(target)) return false;
  if (shadowSim(said, target) >= 0.55) return true;
  const a = normShadow(said).replace(/\s+/g, ''), b = normShadow(target).replace(/\s+/g, '');
  if (a.length >= 2 && b.length >= 2 && (b.includes(a) || a.includes(b))) {
    const shortL = Math.min(a.length, b.length), longL = Math.max(a.length, b.length);
    if (longL && shortL / longL >= 0.45) return true;
  }
  return false;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
