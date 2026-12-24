// 영고학원 3D 영어 방탈출 — ✈️ 영어 공항 3D 미로형 방탈출 (#/airport)
// · 8×6 미로(구역 5개 · 게이트 5개) · 게이트 앞에서 그 구역의 공항 실생활 영어 3문제(게이트당 3문제 = 총 15문제)
// · A 체크인 · 수하물 위탁 → B 보안 검색대 → C 출국심사 · 면세점 → D 탑승구 → E 기내 · 입국/수하물 찾기 → EXIT
// · 미니게임 5종(표현 고르기 · 빈칸 · 문장 나열 · 듣기 · 타이핑) 각 3문제
// · 한국인 학습자 기본: UI 안내·힌트 한국어(ko) + 목표 표현은 자연스러운 원어민 영어(en) · 상단 🌐 언어 토글(7개국어)
// · 2회 틀림 황금 규칙(1회 힌트 + oops · 2회 정답 공개 + 따라 누르고 계속 + 🔄 나중에 복습) · 0.75x 천천히 듣기
// · 🟢 도착 초록불 CTA (초1·70대 쉬운 모드: 게이트 도착 시 큰 초록 버튼 1개 → 1탭으로 문제 카드로) · 완료 화면 #/speak · 다음 미션 링크
// · 혼자 연습 모드: [🚶 자동 이동] (BFS 웨이포인트 · 벽 관통 0 · 문제는 직접!) / 배틀 모드(?mode=battle · ?tournament=1): 자동 이동 숨김·차단 · 문제당 20초
// · 같은 브라우저 0.1초 실시간 중계: js/core/airport-live.js → #/airport-broadcast
import { createEngine, makeTextureLoader, attachOrbit, THREE, canvasTex, labelSprite } from '../three/engine.js';
import { buildAirport } from '../three/airport.js?v=20261224-userblock1';
import { createAvatar } from '../three/avatar.js?v=20261224-userblock1';
import {
  MAZE, DOORS, DOOR_OPENING, APPROACH_RADIUS, START_CELL, ZONE_EMOJI,
  QUIZZES, quizForDoor, quizByNo, quizzesForDoor, doorByN, cellCenter, worldToCell, zoneAtWorld, zoneAt,
  computeCollisionBoxes, doorCollisionBox, routeToDoor, findCellPath, nextLockedDoor,
  st, pickLang, SCORE_RULES, BATTLE_SECONDS, SOFT_HINT_MS, isTypingCorrect, normalizeEnAnswer,
  shuffleArr, fmtClock, AIRPORT_I18N, QUESTIONS_PER_DOOR, TOTAL_QUESTIONS, MAX_SCORE,
} from '../data/airport.js?v=20261224-userblock1';
import { t, esc, getLang, setLang, LANGS } from '../core/i18n.js';
import { openModal, closeModal, toast } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';
import * as sfx from '../core/sfx.js';
import { speak, stopSpeak } from '../core/tts.js?v=20261224-userblock1';
import * as store from '../core/store.js';
import { publishLive } from '../core/airport-live.js?v=20261224-userblock1';
import { drawAirportMap } from '../core/airport-map.js?v=20261224-userblock1';
import { HUB_URL } from './common.js?v=20261224-userblock1';

const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const AV_R = 0.24; // 아바타 충돌 반지름
const SPEED = 2.7;
const BEST_KEY = 'yg3d_airport_best_v1';

export function mountAirport(root, { rerender, query = {} } = {}) {
  const q = query || {};
  const isBattle = q.mode === 'battle' || q.mode === 'tournament' || q.tournament === '1' || q.tournament === 'true';
  const learner = q.name || store.getSavedName() || t('play.guest');

  // ---------- 상태 ----------
  const state = {
    phase: 'play', doorIdx: 0, qIdx: 0, qNo: 1, doneQ: 0, doorsOpen: new Set(), score: 0,
    startedAt: Date.now(), elapsedMs: 0, finished: false,
    wrongCount: 0, hintsUsed: 0, hintShown: false, softHintShown: false,
    reviewLater: [], answers: [],
    autoUsed: false, autoOn: false, atDoor: false,
    doorStartedAt: Date.now(), doorTimeLeftMs: BATTLE_SECONDS * 1000,
    log: [], arrivedLogged: -1,
  };
  let quiz = null; // 현재 문의 미니게임 상태
  let overhead = false; // QA용 전체 조감 카메라
  let cancelled = false;
  let timerId = 0;

  root.innerHTML = `
  <div class="sal-page">
    <div class="sal-top">
      <button type="button" class="sal-topbtn sal-home" id="sal-home">🏠 ${esc(t('nav.home'))}</button>
      <a class="sal-topbtn hide-sm" href="${HUB_URL}">← PLAY ON 3D</a>
      <span class="sal-title">✈️ ${esc(st('air.title'))}</span>
      <span class="sal-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="sal-pill">⭐ <b id="sal-score">0</b></span>
      <span class="sal-pill">⏱ <b id="sal-time">00:00</b></span>
      <span class="sal-spacer"></span>
      <select class="sal-topbtn sal-langsel" id="sal-lang" data-testid="airport-lang-select" aria-label="🌐 ${esc(t('lang.select'))}">
        ${LANGS.map((l) => `<option value="${esc(l.code)}" ${getLang() === l.code ? 'selected' : ''}>🌐 ${esc(l.name)}</option>`).join('')}
      </select>
      <a class="sal-topbtn sal-bcast" id="sal-bcast" href="#/airport-broadcast" target="_blank" rel="noopener" data-testid="airport-broadcast-link">📺 <span class="hide-sm">${esc(st('air.broadcastOpen').replace('📺 ', ''))}</span></a>
      <button type="button" class="sal-topbtn" id="sal-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
    </div>
    <div class="sal-prog" id="sal-prog">
      <div class="sal-dots" id="sal-dots" aria-hidden="true"></div>
      <div class="sal-prog-txt" id="sal-prog-txt" role="status" aria-live="polite"></div>
      <span class="sal-qchip" id="sal-qcount" data-testid="airport-qcount">${esc(st('air.qCount', { k: 1 }))}</span>
      <span class="sal-mode-chip ${isBattle ? 'battle' : 'solo'}" id="sal-mode" data-full="${esc(st(isBattle ? 'air.battle' : 'air.solo'))}" data-short="${esc(st(isBattle ? 'air.battleShort' : 'air.soloShort'))}">${esc(st(isBattle ? (window.innerWidth <= 560 ? 'air.battleShort' : 'air.battle') : (window.innerWidth <= 560 ? 'air.soloShort' : 'air.solo')))}</span>
      <span class="sal-door-timer" id="sal-doortimer" hidden></span>
    </div>
    <div class="sal-stage" id="sal-stage">
      <div class="sal-canvas" id="sal-canvas"></div>
      <div class="sal-bubble" id="sal-bubble" role="status" aria-live="polite"></div>
      <div class="sal-minimap-box" data-testid="airport-minimap-box">
        <canvas id="sal-minimap" class="sal-minimap" aria-label="maze minimap"></canvas>
        <div class="sal-zonechip" id="sal-zonechip"></div>
      </div>
      <button type="button" class="sal-camreset" id="sal-camreset" aria-label="camera reset" title="🔄">🔄</button>
      <button type="button" class="sal-auto" id="sal-auto" data-testid="airport-auto-btn" aria-pressed="false">${esc(st('guide.auto'))}</button>
      <button type="button" class="arrive-cta sal-arrive-cta" id="sal-arrive-cta" data-testid="airport-arrive-cta" hidden>
        <span class="ac-emoji" id="sal-arrive-emoji" aria-hidden="true">🙋</span>
        <span class="ac-text" id="sal-arrive-text"></span>
      </button>
      <div class="sal-pad" id="sal-pad" role="group" aria-label="move pad">
        <button type="button" class="sal-padbtn up" data-dir="up" aria-label="up">▲</button>
        <button type="button" class="sal-padbtn left" data-dir="left" aria-label="left">◀</button>
        <button type="button" class="sal-padbtn center" data-dir="stop" aria-label="stop">⏹</button>
        <button type="button" class="sal-padbtn right" data-dir="right" aria-label="right">▶</button>
        <button type="button" class="sal-padbtn down" data-dir="down" aria-label="down">▼</button>
      </div>
    </div>
    <div class="sal-panel" id="sal-panel" data-testid="airport-panel"></div>
  </div>`;

  const el = (id) => root.querySelector('#' + id);
  const stageEl = el('sal-stage');
  const canvasWrap = el('sal-canvas');
  const panel = el('sal-panel');
  const bubble = el('sal-bubble');
  const minimapCanvas = el('sal-minimap');
  const autoBtn = el('sal-auto');
  const progTxt = el('sal-prog-txt');
  const dotsEl = el('sal-dots');
  const zoneChip = el('sal-zonechip');
  const doorTimerEl = el('sal-doortimer');
  const arriveCta = el('sal-arrive-cta');
  const arriveEmoji = el('sal-arrive-emoji');
  const arriveText = el('sal-arrive-text');
  const pageEl = root.querySelector('.sal-page');
  if (isBattle) { autoBtn.hidden = true; autoBtn.style.display = 'none'; }

  // ---------- 3D ----------
  const engine = createEngine(canvasWrap);
  const tex = makeTextureLoader();
  engine.scene.background = new THREE.Color('#0f2236');
  if (engine.scene.fog) { engine.scene.fog.color.set('#0f2236'); engine.scene.fog.near = 30; engine.scene.fog.far = 60; }
  const world = buildAirport(engine.scene, { tex });
  const avatar = createAvatar({ shirt: '#2f7fd0' });
  engine.scene.add(avatar.root);
  const startC = cellCenter(START_CELL[0], START_CELL[1]);
  avatar.root.position.set(startC.x, 0, startC.z);
  avatar.root.rotation.y = Math.PI; // 뒤쪽(미로 안)을 바라보고 시작

  const isSmall = window.innerWidth <= 720;
  engine.camera.fov = isSmall ? 58 : 52;
  engine.camera.updateProjectionMatrix();
  // 데스크톱은 [왼쪽 퀴즈 패널 | 오른쪽 3D 무대] 2열 그리드(CSS) 라서 무대 가운데 = 아바타
  const orbit = attachOrbit(engine.camera, engine.renderer.domElement, {
    target: new THREE.Vector3(startC.x, 1.0, startC.z),
    startTheta: 0.04, startPolar: isSmall ? 0.94 : 0.86,
    startDist: isSmall ? 11.2 : 9.6, minDist: 5.5, maxDist: 15,
    minPolar: 0.35, maxPolar: 1.25,
    onTap: handleCanvasTap,
  });
  const CAM_HOME = { theta: orbit.state.theta, phi: orbit.state.phi, dist: orbit.state.dist };
  el('sal-camreset').addEventListener('click', () => {
    orbit.state.theta = CAM_HOME.theta; orbit.state.phi = CAM_HOME.phi; orbit.state.dist = CAM_HOME.dist; orbit.apply();
    try { sfx.sfxTap(); } catch (_) {}
  });

  // ---------- 충돌 ----------
  const staticBoxes = computeCollisionBoxes();
  function activeBoxes() {
    const out = staticBoxes.slice();
    DOORS.forEach((d) => { if (!state.doorsOpen.has(d.n)) out.push(doorCollisionBox(d)); });
    return out;
  }
  const OBST = world.obstacles || [];
  function resolveCollision(x, z) {
    const boxes = activeBoxes();
    for (let iter = 0; iter < 3; iter++) {
      let hit = false;
      for (let bi = 0; bi < boxes.length; bi++) {
        const b = boxes[bi];
        const cx = Math.max(b.x1, Math.min(x, b.x2));
        const cz = Math.max(b.z1, Math.min(z, b.z2));
        const dx = x - cx, dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 < AV_R * AV_R) {
          hit = true;
          if (d2 > 1e-9) { const d = Math.sqrt(d2); x = cx + (dx / d) * AV_R; z = cz + (dz / d) * AV_R; }
          else {
            const pl = x - b.x1 + AV_R, pr = b.x2 - x + AV_R, pt = z - b.z1 + AV_R, pb = b.z2 - z + AV_R;
            const m = Math.min(pl, pr, pt, pb);
            if (m === pl) x = b.x1 - AV_R; else if (m === pr) x = b.x2 + AV_R; else if (m === pt) z = b.z1 - AV_R; else z = b.z2 + AV_R;
          }
        }
      }
      for (let oi = 0; oi < OBST.length; oi++) {
        const o = OBST[oi];
        const dx = x - o.x, dz = z - o.z;
        const rr = o.r + AV_R;
        const d2 = dx * dx + dz * dz;
        if (d2 < rr * rr) {
          hit = true;
          const d = Math.sqrt(d2) || 0.001;
          x = o.x + (dx / d) * rr; z = o.z + (dz / d) * rr;
        }
      }
      if (!hit) break;
    }
    const wb = world.walkBounds;
    x = Math.max(wb.minX, Math.min(wb.maxX, x));
    z = Math.max(wb.minZ, Math.min(wb.maxZ, z));
    return { x, z };
  }

  // ---------- 이동 상태 ----------
  const move = { keys: new Set(), pad: { x: 0, y: 0, active: false }, moving: false, lastTs: 0 };
  const walker = { queue: [], type: null, onDone: null };
  let padHold = null;
  let autoSpeedMult = 1; // QA·시연용 자동 이동 배속 (기본 1 · 수동 조작에는 영향 없음)

  function stopWalker() { walker.queue = []; walker.type = null; walker.onDone = null; }
  function startWalk(points, { type = 'tap', onDone = null } = {}) {
    walker.queue = (points || []).map((p) => ({ x: p.x, z: p.z }));
    walker.type = walker.queue.length ? type : null;
    walker.onDone = onDone;
  }
  function camBasis() {
    const cam = engine.camera, tgt = orbit.state.target;
    let fx = tgt.x - cam.position.x, fz = tgt.z - cam.position.z;
    const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    return { fx, fz, rx: -fz, rz: fx };
  }
  function stepMove(wx, wz, step, rdt) {
    const p0 = avatar.root.position;
    const l = Math.hypot(wx, wz) || 1;
    const nx = p0.x + (wx / l) * step, nz = p0.z + (wz / l) * step;
    const p = resolveCollision(nx, nz);
    avatar.root.position.x = p.x; avatar.root.position.z = p.z;
    avatar.faceDir(Math.atan2(wx, wz), rdt);
    avatar.setWalking(true);
    move.moving = true;
  }

  function onManualInput() {
    if (walker.type) stopWalker();
    if (state.autoOn) { state.autoOn = false; logEvent('log.autoOff'); syncAutoBtn(); }
  }

  function updateMove(dt) {
    if (cancelled || state.finished) { if (move.moving) { move.moving = false; if (!avatar.moveActive) avatar.setWalking(false); } return; }
    const nowTs = performance.now();
    const rdt = move.lastTs ? Math.min(0.3, (nowTs - move.lastTs) / 1000) : dt;
    move.lastTs = nowTs;
    const k = move.keys;
    let ix = 0, iz = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    if (move.pad.active) { ix += move.pad.x; iz += move.pad.y; }
    let moved = false;
    if (ix !== 0 || iz !== 0) {
      if (walker.type) onManualInput();
      const b = camBasis();
      const wx = b.rx * ix + b.fx * iz, wz = b.rz * ix + b.fz * iz;
      stepMove(wx, wz, SPEED * rdt, rdt);
      moved = true;
    } else if (walker.queue.length) {
      const wp = walker.queue[0];
      const p0 = avatar.root.position;
      const dx = wp.x - p0.x, dz = wp.z - p0.z;
      const d = Math.hypot(dx, dz);
      const sp = (walker.type === 'auto' ? 3.0 * autoSpeedMult : 2.8) * rdt;
      if (d <= Math.max(0.05, sp)) {
        const p = resolveCollision(wp.x, wp.z);
        p0.x = p.x; p0.z = p.z;
        walker.queue.shift();
        moved = true;
        if (!walker.queue.length) {
          const cb = walker.onDone; walker.type = null; walker.onDone = null;
          if (cb) cb();
        }
      } else {
        stepMove(dx / d, dz / d, sp, rdt);
        moved = true;
      }
    }
    if (!moved && move.moving) { move.moving = false; if (!avatar.moveActive) avatar.setWalking(false); }
  }

  // ---------- 키보드 · 방향 패드 ----------
  function isTypingTarget(elm) {
    if (!elm) return false;
    const tag = (elm.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || elm.isContentEditable;
  }
  function onKeyDown(e) {
    if (cancelled) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (!MOVE_KEYS.has(e.code)) return;
    move.keys.add(e.code);
    if (e.code.startsWith('Arrow')) e.preventDefault();
  }
  function onKeyUp(e) { move.keys.delete(e.code); }
  function onBlur() { move.keys.clear(); releasePad(); }
  function releasePad() {
    move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    root.querySelectorAll('.sal-padbtn.active').forEach((b) => b.classList.remove('active'));
    padHold = null;
  }
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', onBlur);

  const PAD_DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  root.querySelectorAll('#sal-pad .sal-padbtn').forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { sfx.sfxTap(); } catch (_) {}
      if (dir === 'stop') { stopWalker(); onManualInput(); releasePad(); btn.classList.add('active'); setTimeout(() => btn.classList.remove('active'), 150); move.keys.clear(); return; }
      const v = PAD_DIRS[dir]; if (!v) return;
      onManualInput();
      if (walker.type) walker.queue = [];
      move.pad.x = v[0]; move.pad.y = v[1]; move.pad.active = true;
      padHold = { dir };
      btn.classList.add('active');
      try { btn.setPointerCapture && btn.setPointerCapture(e.pointerId); } catch (_) {}
    });
    const end = () => {
      btn.classList.remove('active');
      if (!padHold || padHold.dir !== dir) return;
      padHold = null; move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    };
    btn.addEventListener('pointerup', end);
    btn.addEventListener('pointercancel', end);
    btn.addEventListener('lostpointercapture', end);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // ---------- 바닥 탭 → 그 자리까지 BFS 로 걸어가기 ----------
  const raycaster = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const canvasEl = engine.renderer.domElement;
  function reachableMap(fromCell, openSet) {
    const prev = new Map(); const dist = new Map();
    const key = (c, r) => r * MAZE.COLS + c;
    const start = key(fromCell[0], fromCell[1]);
    prev.set(start, -1); dist.set(start, 0);
    const qq = [start];
    while (qq.length) {
      const cur = qq.shift();
      const c = cur % MAZE.COLS, r = Math.floor(cur / MAZE.COLS);
      const cell = [c, r];
      // 인접 칸 (열린 경계 + 열린 문)
      const nbrs = [];
      const tryAdd = (cc, rr) => { if (cc < 0 || rr < 0 || cc >= MAZE.COLS || rr >= MAZE.ROWS) return; nbrs.push([cc, rr]); };
      // BFS from data graph via findCellPath is heavy; instead use routeToDoor helpers: use adjacency from data by checking path existence
      // 간단하고 정확하게: 4방향 후보 칸마다 findCellPath(cur→후보) 길이 2 인지 확인
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dc, dr]) => {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= MAZE.COLS || nr >= MAZE.ROWS) return;
        const p = findCellPath(cell, [nc, nr], openSet);
        if (p && p.length === 2) nbrs.push([nc, nr]);
      });
      nbrs.forEach(([nc, nr]) => {
        const kk = key(nc, nr);
        if (prev.has(kk)) return;
        prev.set(kk, cur); dist.set(kk, dist.get(cur) + 1); qq.push(kk);
      });
    }
    return { prev, dist };
  }
  function handleCanvasTap(e) {
    if (e.button != null && e.button !== 0) return;
    if (state.finished || cancelled) return;
    const rect = canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), engine.camera);
    const pt = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(floorPlane, pt)) return;
    const wb = world.walkBounds;
    const tx = Math.max(wb.minX, Math.min(wb.maxX, pt.x));
    const tz = Math.max(wb.minZ, Math.min(wb.maxZ, pt.z));
    onManualInput();
    if (walker.type === 'auto') walker.queue = [];
    const p0 = avatar.root.position;
    const from = worldToCell(p0.x, p0.z);
    const to = worldToCell(tx, tz);
    const path = findCellPath(from, to, state.doorsOpen);
    if (path) {
      const pts = path.slice(1).map(([c, r]) => cellCenter(c, r));
      pts.push({ x: tx, z: tz });
      startWalk(pts, { type: 'tap' });
    } else {
      // 못 가는 곳(잠긴 문 너머·벽 안쪽) → 지금 갈 수 있는 가장 가까운 칸으로
      const { dist } = reachableMap(from, state.doorsOpen);
      let best = null, bd = Infinity;
      dist.forEach((_, kk) => { const c = kk % MAZE.COLS, r = Math.floor(kk / MAZE.COLS); const cc = cellCenter(c, r); const dd = Math.hypot(cc.x - tx, cc.z - tz); if (dd < bd) { bd = dd; best = [c, r]; } });
      if (best) {
        const p2 = findCellPath(from, best, state.doorsOpen);
        if (p2 && p2.length > 1) startWalk(p2.slice(1).map(([c, r]) => cellCenter(c, r)), { type: 'tap' });
      }
    }
  }

  // ---------- 바닥 화살표 네비게이션 (BFS 경로를 따라 ~0.85m 간격 화살표 + 문 앞 비콘) ----------
  const navGuide = (() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.34); shape.lineTo(-0.26, 0.02); shape.lineTo(-0.1, 0.02); shape.lineTo(-0.1, -0.24); shape.lineTo(0.1, -0.24); shape.lineTo(0.1, 0.02); shape.lineTo(0.26, 0.02); shape.closePath();
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(Math.PI / 2);
    const arrows = [];
    for (let i = 0; i < 48; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
      m.position.y = 0.035; m.renderOrder = 18; m.visible = false; engine.scene.add(m); arrows.push(m);
    }
    // 비콘 (문 앞 링 + 핀)
    const beacon = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.6, 40), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; ring.renderOrder = 20; beacon.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.44, 36), new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.032; disc.renderOrder = 19; beacon.add(disc);
    const pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h); const cx = w / 2;
      ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, 48, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 24, 70); ctx.lineTo(cx, 114); ctx.lineTo(cx + 24, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2a08'; ctx.font = '900 46px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🚪', cx, 49);
    }), transparent: true, depthWrite: false }));
    pin.scale.set(0.62, 0.62, 1); pin.position.y = 2.0; beacon.add(pin);
    beacon.visible = false; engine.scene.add(beacon);
    return { arrows, beacon, ring, ringMat, pin, visibleCount: 0 };
  })();

  function polylineLength(pts, from) {
    let len = 0, prev = from;
    pts.forEach((p) => { len += Math.hypot(p.x - prev.x, p.z - prev.z); prev = p; });
    return len;
  }
  let navInfo = { text: '', dist: 0, arrived: false, route: null, at: 0 };
  function recomputeNav() {
    const d = currentDoor();
    if (!d || state.finished) {
      navInfo = { text: '', dist: 0, arrived: false, route: null, at: performance.now() };
      navGuide.arrows.forEach((a) => { a.visible = false; });
      navGuide.beacon.visible = false;
      navGuide.visibleCount = 0;
      return;
    }
    const p0 = avatar.root.position;
    const route = routeToDoor(d, state.doorsOpen, p0.x, p0.z);
    if (!route) { navInfo = { text: '', dist: 0, arrived: false, route: null, at: performance.now() }; return; }
    const dist = polylineLength(route.points, { x: p0.x, z: p0.z });
    navInfo = { text: '', route, dist, arrived: false, door: d, at: performance.now() };
  }
  function updateNavArrows(time) {
    const d = currentDoor();
    if (!d || state.finished || !navInfo.route) { navGuide.beacon.visible = false; return; }
    const p0 = avatar.root.position;
    // 폴리라인: 현재 위치 → route.points
    const pts = [{ x: p0.x, z: p0.z }, ...navInfo.route.points];
    navGuide.beacon.visible = true;
    navGuide.beacon.position.set(d.approach.x, 0, d.approach.z);
    const pulse = 1 + Math.sin(time * 3.4) * 0.08;
    navGuide.ring.scale.setScalar(pulse);
    navGuide.ringMat.opacity = 0.72 + Math.sin(time * 3.4) * 0.18;
    navGuide.pin.position.y = 1.9 + Math.abs(Math.sin(time * 2.6)) * 0.26;
    // 화살표 배치 (경로 0.45m 앞부터 ~0.9m 간격 · 최대 48개)
    let ci = 0, nextAt = 0.5, acc = 0;
    for (let s = 0; s < pts.length - 1 && ci < navGuide.arrows.length; s++) {
      const a = pts[s], b = pts[s + 1];
      const segLen = Math.hypot(b.x - a.x, b.z - a.z);
      if (segLen < 1e-4) continue;
      const ux = (b.x - a.x) / segLen, uz = (b.z - a.z) / segLen;
      while (nextAt <= acc + segLen && ci < navGuide.arrows.length) {
        const t = nextAt - acc;
        const ar = navGuide.arrows[ci++];
        ar.visible = true;
        ar.position.set(a.x + ux * t, 0.035, a.z + uz * t);
        ar.rotation.y = Math.atan2(ux, uz);
        ar.material.opacity = 0.62 + Math.sin(time * 5 - nextAt * 1.6) * 0.24;
        ar.scale.setScalar(0.9 + Math.sin(time * 4 - nextAt * 1.6) * 0.08);
        nextAt += 0.92;
      }
      acc += segLen;
    }
    for (let i = ci; i < navGuide.arrows.length; i++) navGuide.arrows[i].visible = false;
    navGuide.visibleCount = ci;
  }

  // ---------- 현재 문 ----------
  function currentDoor() { return state.doorIdx < DOORS.length ? DOORS[state.doorIdx] : null; }
  function nextDoorAfter(n) { return DOORS.find((d) => d.n === n + 1) || null; }

  // ---------- 실시간 중계 스냅샷 ----------
  function buildSnapshot() {
    const d = currentDoor();
    const qNow = quiz && quiz.q ? quiz.q : (d ? quizForDoor(d.n, state.qIdx) : null);
    const p0 = avatar.root.position;
    return publishLive({
      phase: state.finished ? 'done' : 'play',
      mode: isBattle ? 'battle' : 'solo',
      battle: isBattle,
      door: d ? d.n : 6, doorIdx: state.doorIdx, qIdx: state.qIdx, qDone: state.doneQ, qTotal: TOTAL_QUESTIONS,
      qNo: qNow ? qNow.no : TOTAL_QUESTIONS + 1,
      game: qNow ? qNow.game : 'exit', zone: qNow ? qNow.zone : 'EXIT',
      doorsOpen: [...state.doorsOpen],
      score: state.score, maxScore: MAX_SCORE,
      elapsedMs: state.finished ? state.elapsedMs : Date.now() - state.startedAt,
      autoUsed: state.autoUsed, autoOn: state.autoOn, autoAvailable: !isBattle,
      atDoor: state.atDoor, wrongCount: state.wrongCount, hintsUsed: state.hintsUsed,
      reviewLater: state.reviewLater.length,
      avatar: { x: +p0.x.toFixed(2), z: +p0.z.toFixed(2), yaw: +avatar.root.rotation.y.toFixed(3) },
      zoneNow: zoneAtWorld(p0.x, p0.z),
      log: state.log.slice(0, 24).map((e) => ({ code: e.code, params: e.params || {}, t: e.t })),
      done: state.finished,
    });
  }
  function logEvent(code, params = {}) {
    state.log.unshift({ code, params, t: Date.now() });
    if (state.log.length > 30) state.log.length = 30;
  }

  // ---------- HUD ----------
  function renderDots() {
    dotsEl.innerHTML = DOORS.map((d, i) => {
      const open = state.doorsOpen.has(d.n);
      const cur = !open && i === state.doorIdx;
      return `<span class="sal-dot ${open ? 'open' : cur ? 'cur' : ''}" data-door="${d.n}">${open ? '✓' : d.n}</span>`;
    }).join('');
  }
  function updateHud(time) {
    if (cancelled) return;
    const p0 = avatar.root.position;
    const zz = zoneAtWorld(p0.x, p0.z);
    zoneChip.textContent = `${ZONE_EMOJI[zz] || ''} ${st('zone.' + zz)}`;
    drawAirportMap(minimapCanvas, {
      doorsOpen: state.doorsOpen, avatar: { x: p0.x, z: p0.z, yaw: avatar.root.rotation.y },
      targetDoor: currentDoor() ? currentDoor().n : null, mode: 'mini', dpr: Math.min(2, window.devicePixelRatio || 1),
      now: time,
    });
    // 상단 진행 텍스트
    const d = currentDoor();
    if (state.finished) {
      setTxt(progTxt, `🏆 ${st('done.title')}`);
    } else if (d) {
      if (state.atDoor) setTxt(progTxt, st('air.arrivedTop', { n: d.n }));
      else setTxt(progTxt, st('air.distTop', { n: d.n, zone: doorZoneName(d), dist: navInfo.dist.toFixed(1) }));
    }
    // 문제 번호 칩 (문당 3문제)
    const qc = el('sal-qcount');
    if (qc) {
      if (state.finished) setTxt(qc, `${TOTAL_QUESTIONS}/${TOTAL_QUESTIONS}`);
      else setTxt(qc, st('air.qCount', { k: Math.min(QUESTIONS_PER_DOOR, state.qIdx + 1) }));
    }
    // 점수 · 시간
    const sc = el('sal-score'); if (sc) setTxt(sc, String(state.score));
    const tm = el('sal-time'); if (tm) setTxt(tm, fmtClock(state.finished ? state.elapsedMs : Date.now() - state.startedAt));
    // 배틀 카운트다운
    if (isBattle) {
      doorTimerEl.hidden = false;
      if (state.atDoor && quiz && !quiz.passed && !quiz.revealed) setTxt(doorTimerEl, st('air.timerLeft', { s: Math.max(0, Math.ceil(state.doorTimeLeftMs / 1000)) }));
      else setTxt(doorTimerEl, st('air.timerLeft', { s: BATTLE_SECONDS }));
    }
    updateArriveCta();
  }
  function setTxt(elm, txt) { if (elm && elm.textContent !== txt) elm.textContent = txt; }
  function doorZoneName(d) { return d.zone === 'EXIT' ? st('air.nextZoneExit') : st('zone.' + d.zone); }
  function qOf(d, kIdx) { return quizForDoor(d.n, kIdx); }

  // ---------- 🟢 도착 초록불 CTA (초1·70대 쉬운 모드) ----------
  // · 게이트에 도착해 문제를 풀 차례가 되면 3D 무대 아래에 큰 초록 버튼 1개만 띄워요.
  // · 1탭 → 문제 카드로 스크롤 + 강조 + 첫 보기/입력칸 포커스(듣기 문제는 0.75x 자동 재생).
  let arriveCtaSig = '';
  function updateArriveCta() {
    if (!arriveCta) return;
    const d = currentDoor();
    const show = !cancelled && !state.finished && !isBattle && !!d && state.atDoor && !!quiz && !quiz.passed && !quiz.revealed;
    if (arriveCta.hidden === show) arriveCta.hidden = !show;
    if (pageEl) pageEl.classList.toggle('at-door', show);
    if (!show) { arriveCtaSig = ''; return; }
    const zoneName = doorZoneName(d);
    const sig = `${d.n}|${quiz.k}|${zoneName}|${getLang()}`;
    if (sig !== arriveCtaSig) {
      arriveCtaSig = sig;
      const emoji = ZONE_EMOJI[d.zone] || '🙋';
      const label = st('air.arriveCta', { zone: zoneName });
      if (arriveEmoji) arriveEmoji.textContent = emoji;
      if (arriveText) arriveText.textContent = label;
      arriveCta.setAttribute('aria-label', `${emoji} ${label}`);
      arriveCta.dataset.door = String(d.n);
      arriveCta.dataset.zone = d.zone;
    }
  }
  function onArriveCta() {
    if (cancelled || state.finished || !quiz || quiz.passed || quiz.revealed) return;
    try { sfx.sfxTap(); } catch (_) {}
    if (quiz.q && quiz.game === 'listen') safeSpeak(quiz.q.say, 0.75);
    try { panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
    panel.classList.remove('sal-quiz-focus');
    void panel.offsetWidth;
    panel.classList.add('sal-quiz-focus');
    clearTimeout(onArriveCta._t);
    onArriveCta._t = setTimeout(() => { try { panel.classList.remove('sal-quiz-focus'); } catch (_) {} }, 1600);
    let first = panel.querySelector('.sal-opt');
    if (!first) first = panel.querySelector('.sal-tile');
    if (!first) first = panel.querySelector('#sal-type-input');
    if (first) { try { first.focus({ preventScroll: true }); } catch (_) {} }
  }
  arriveCta?.addEventListener('click', (e) => { try { e.currentTarget.blur(); } catch (_) {} onArriveCta(); });

  function syncAutoBtn() {
    if (isBattle) return;
    autoBtn.textContent = st(state.autoOn ? 'guide.autoOn' : 'guide.autoOff');
    autoBtn.classList.toggle('on', state.autoOn);
    autoBtn.setAttribute('aria-pressed', state.autoOn ? 'true' : 'false');
  }
  function setBubble(txt) { if (bubble && bubble.textContent !== txt) bubble.textContent = txt; }

  function burst(emoji) {
    for (let i = 0; i < 5; i++) {
      const d = document.createElement('div');
      d.className = 'sal-burst'; d.textContent = emoji;
      d.style.left = `${34 + Math.random() * 30}%`; d.style.top = `${38 + Math.random() * 16}%`;
      d.style.animationDelay = `${i * 0.07}s`;
      stageEl.appendChild(d);
      setTimeout(() => d.remove(), 1700);
    }
  }

  // ---------- 자동 이동 (혼자 연습 모드 전용 · 배틀 숨김/차단) ----------
  function startAutoWalk() {
    if (isBattle || !state.autoOn || state.finished) return false;
    const d = currentDoor(); if (!d) return false;
    const p0 = avatar.root.position;
    const route = routeToDoor(d, state.doorsOpen, p0.x, p0.z);
    if (!route || !route.points.length) return false;
    startWalk(route.points, { type: 'auto', onDone: () => { /* atDoor 판정이 이어받음 */ } });
    publishNow();
    return true;
  }
  function setAuto(on, { silent = false } = {}) {
    if (isBattle) return false; // 배틀·대회 모드: 자동 이동 호출 차단
    if (on) {
      state.autoUsed = true; state.autoOn = true;
      logEvent('log.autoOn');
      if (!state.atDoor) startAutoWalk();
      try { sfx.sfxTap(); } catch (_) {}
    } else {
      state.autoOn = false;
      if (walker.type === 'auto') stopWalker();
      if (!silent) logEvent('log.autoOff');
    }
    syncAutoBtn(); publishNow();
    return true;
  }
  autoBtn.addEventListener('click', () => {
    try { autoBtn.blur(); } catch (_) {}
    setAuto(!state.autoOn);
    if (!state.atDoor && !quiz) renderPanel();
  });

  // ---------- 문 도착 · 타이머 ----------
  function enterDoor(d) {
    state.atDoor = true;
    state.qIdx = 0;
    state.wrongCount = 0; state.hintShown = false; state.softHintShown = false;
    state.doorStartedAt = Date.now(); state.doorTimeLeftMs = BATTLE_SECONDS * 1000;
    quiz = makeQuizState(d, 0);
    state.qNo = quiz.q.no;
    if (state.arrivedLogged !== d.n) {
      state.arrivedLogged = d.n;
      logEvent('log.arrive', { n: d.n, zone: doorZoneName(d) });
    }
    if (walker.type === 'auto') { stopWalker(); logEvent('log.autoArrive'); }
    setBubble(st('guide.arrivedBanner'));
    try { sfx.sfxTap(); } catch (_) {}
    renderPanel();
    publishNow();
    const firstQuiz = quiz;
    if (firstQuiz.game === 'listen') setTimeout(() => { if (!cancelled && quiz === firstQuiz && state.atDoor && !firstQuiz.passed && !firstQuiz.revealed) safeSpeak(firstQuiz.q.say, 0.75); }, 260);
  }

  function makeQuizState(d, kIdx = 0) {
    const q = quizForDoor(d.n, kIdx);
    const stt = { door: d.n, k: kIdx + 1, q, game: q.game, wrongCount: 0, revealed: false, passed: false, timedOut: false, advanced: false, fb: '', fbKind: '', hintShown: false, opts: [], placed: [], tiles: [], chips: [], typed: '' };
    if (q.game === 'choice' || q.game === 'fill' || q.game === 'listen') {
      const indeces = shuffleArr(q.options.map((_, i) => i));
      stt.opts = indeces.map((i) => ({ text: q.options[i], correct: i === q.correct, idx: i }));
    } else if (q.game === 'scramble') {
      stt.tiles = shuffleArr(q.tiles.map((w, i) => ({ w, id: i })));
      if (stt.tiles.every((t2, i) => t2.id === i)) stt.tiles.reverse();
      stt.placed = [];
    } else if (q.game === 'type') {
      stt.chips = shuffleArr(q.chips.map((c, i) => ({ c, id: i })));
    }
    return stt;
  }
  function safeSpeak(text, rate) { try { stopSpeak(); speak(text, { rate, lang: 'en' }); } catch (_) {} }

  function onWrong() {
    if (!quiz || quiz.passed || quiz.revealed) return;
    state.wrongCount++;
    quiz.wrongCount = state.wrongCount;
    avatar.setMood('oops');
    try { sfx.sfxWrong(); } catch (_) {}
    if (state.wrongCount === 1) {
      quiz.hintShown = true; quiz.fb = st('quiz.wrong1'); quiz.fbKind = 'no1';
      if (!state.hintShown) { state.hintShown = true; state.hintsUsed++; logEvent('log.hint', { n: quiz.door, k: quiz.k }); }
      if (quiz.game === 'scramble') quiz.placed = [];
    } else {
      quiz.revealed = true; quiz.fb = st('quiz.wrong2'); quiz.fbKind = 'no2';
      if (quiz.game === 'scramble') quiz.placed = [];
      if (!state.reviewLater.includes(quiz.q.no)) state.reviewLater.push(quiz.q.no);
    }
    renderPanel();
    publishNow();
  }
  function onCorrect() {
    if (!quiz || quiz.passed || quiz.revealed) return;
    const thisQuiz = quiz;
    const pts = state.wrongCount === 0 ? SCORE_RULES.first : SCORE_RULES.oneWrong;
    const isLast = thisQuiz.k >= QUESTIONS_PER_DOOR;
    thisQuiz.passed = true; thisQuiz.fb = st(isLast ? 'quiz.correctOpen' : 'quiz.correct'); thisQuiz.fbKind = 'ok';
    state.score += pts;
    state.answers.push({ qid: 'airport-q-' + thisQuiz.q.no, cat: 'airport-en', correct: state.wrongCount === 0, revealed: false, door: thisQuiz.door, qNo: thisQuiz.q.no, k: thisQuiz.k, label: thisQuiz.q.answer, text: thisQuiz.q.answer });
    avatar.setMood('happy'); try { sfx.sfxCorrect(); } catch (_) {}
    burst('✅');
    logEvent('log.pass', { n: thisQuiz.door, k: thisQuiz.k, pts });
    setBubble(`${st(thisQuiz.k >= QUESTIONS_PER_DOOR ? 'quiz.correctOpen' : 'quiz.correct')} +${pts}`);
    renderPanel(); renderDots(); publishNow();
    setTimeout(() => { if (!cancelled && quiz === thisQuiz && thisQuiz.passed && !thisQuiz.advanced) advanceQuestion(pts); }, 950);
  }
  function followAnswer() {
    if (!quiz || quiz.revealed === false || quiz.passed) return;
    const thisQuiz = quiz;
    thisQuiz.passed = true; thisQuiz.fb = st('quiz.reviewLater'); thisQuiz.fbKind = 'ok2';
    state.score += SCORE_RULES.revealed;
    state.answers.push({ qid: 'airport-q-' + thisQuiz.q.no, cat: 'airport-en', correct: false, revealed: true, door: thisQuiz.door, qNo: thisQuiz.q.no, k: thisQuiz.k, label: thisQuiz.q.answer, text: thisQuiz.q.answer });
    if (!state.reviewLater.includes(thisQuiz.q.no)) state.reviewLater.push(thisQuiz.q.no);
    avatar.setMood('happy'); try { sfx.sfxCorrect(); } catch (_) {}
    logEvent('log.review', { n: thisQuiz.door, k: thisQuiz.k, pts: SCORE_RULES.revealed });
    setBubble(`${st('quiz.reviewLater')} +${SCORE_RULES.revealed}`);
    renderPanel(); renderDots(); publishNow();
    setTimeout(() => { if (!cancelled && quiz === thisQuiz && thisQuiz.passed && !thisQuiz.advanced) advanceQuestion(SCORE_RULES.revealed); }, 650);
  }
  function onDoorTimeout() {
    if (!quiz || quiz.passed || quiz.revealed) return;
    const thisQuiz = quiz;
    thisQuiz.timedOut = true; thisQuiz.revealed = true; thisQuiz.fb = st('air.timeout'); thisQuiz.fbKind = 'no2';
    if (!state.reviewLater.includes(thisQuiz.q.no)) state.reviewLater.push(thisQuiz.q.no);
    state.answers.push({ qid: 'airport-q-' + thisQuiz.q.no, cat: 'airport-en', correct: false, revealed: true, timeout: true, door: thisQuiz.door, qNo: thisQuiz.q.no, k: thisQuiz.k, label: thisQuiz.q.answer, text: thisQuiz.q.answer });
    avatar.setMood('oops'); try { sfx.sfxWrong(); } catch (_) {}
    logEvent('log.timeout', { n: thisQuiz.door, k: thisQuiz.k });
    setBubble(st('air.timeout'));
    renderPanel(); publishNow();
    setTimeout(() => { if (!cancelled && quiz === thisQuiz && thisQuiz.timedOut && !thisQuiz.advanced) advanceQuestion(0, { timeout: true }); }, 1300);
  }
  function softHintTimeout() {
    if (!quiz || quiz.passed || quiz.revealed || quiz.hintShown) return;
    quiz.hintShown = true; state.hintShown = true; state.softHintShown = true; state.hintsUsed++;
    logEvent('log.timeHint', { n: quiz.door, k: quiz.k });
    renderPanel(); publishNow();
  }

  // 한 문제가 끝났을 때: 같은 문의 다음 문제(2/3 → 3/3) 또는 다 풀었으면 문 열기
  function advanceQuestion(pts, { timeout = false } = {}) {
    if (!quiz || quiz.advanced) return;
    const cur = quiz; cur.advanced = true;
    state.doneQ++;
    const d = currentDoor(); if (!d) return;
    if (state.qIdx + 1 < QUESTIONS_PER_DOOR) {
      state.qIdx++;
      state.wrongCount = 0; state.hintShown = false; state.softHintShown = false;
      state.doorStartedAt = Date.now(); state.doorTimeLeftMs = BATTLE_SECONDS * 1000;
      quiz = makeQuizState(d, state.qIdx);
      state.qNo = quiz.q.no;
      renderDots(); renderPanel(); publishNow();
      const nextQ = quiz;
      if (nextQ.game === 'listen') setTimeout(() => { if (!cancelled && quiz === nextQ && !nextQ.passed && !nextQ.revealed) safeSpeak(nextQ.q.say, 0.75); }, 260);
    } else {
      openDoor(d.n, pts, { timeout });
    }
  }

  function openDoor(n, pts, { timeout = false } = {}) {
    if (state.doorsOpen.has(n)) return;
    if (quiz) quiz.opened = true;
    state.doorsOpen.add(n);
    world.setDoorOpen(n, true);
    try { sfx.sfxDoor(); } catch (_) {}
    burst('🚪');
    logEvent('log.open', { n });
    renderDots();
    if (n >= DOORS.length) { setBubble(`🏆 ${st('done.title')}`); finishEscape(); return; }
    // 다음 문으로
    state.doorIdx = n; state.atDoor = false; state.qIdx = 0; state.wrongCount = 0; state.hintShown = false; state.softHintShown = false;
    state.doorStartedAt = Date.now(); state.doorTimeLeftMs = BATTLE_SECONDS * 1000;
    const nq = quizForDoor(n + 1, 0); state.qNo = nq ? nq.no : state.qNo;
    quiz = null;
    recomputeNav();
    setBubble(st('quiz.doorOpened'));
    renderPanel(); publishNow();
    if (state.autoOn && !isBattle) setTimeout(() => { if (!cancelled && state.autoOn) startAutoWalk(); }, 420);
  }

  // ---------- 완료 ----------
  function finishEscape() {
    if (state.finished) return;
    state.finished = true; state.phase = 'done';
    state.elapsedMs = Date.now() - state.startedAt;
    stopWalker(); state.autoOn = state.autoOn && false; state.autoOn = false;
    avatar.setMood('happy'); avatar.play('celebrate');
    try { sfx.sfxFanfare(); } catch (_) {}
    burst('🎉'); burst('✨'); burst('✈️');
    logEvent('log.done', { score: state.score, time: fmtClock(state.elapsedMs) });
    if (state.autoUsed) logEvent('log.autoBadge');
    const endAt = Date.now();
    const play = {
      id: 's' + endAt.toString(36), roomCode: 'AIRPORT', learner, level: 'beginner', place: 'airport', goal: 5,
      stamps: state.doorsOpen.size, score: state.score, maxScore: MAX_SCORE,
      correct: state.answers.filter((a) => a.correct).length, total: TOTAL_QUESTIONS,
      durationMs: state.elapsedMs, completed: true, startedAt: new Date(state.startedAt).toISOString(), endedAt: new Date(endAt).toISOString(),
      answers: state.answers.slice(), attempts: state.answers.filter((a) => !a.correct).length,
      mode: 'airport-en-maze', battle: isBattle, autoUsed: state.autoUsed, autoAssist: state.autoUsed,
      reviewLater: state.reviewLater.slice(), hintsUsed: state.hintsUsed,
    };
    try { store.savePlay(play); } catch (_) {}
    // 홈 카드용 최고 점수 기록
    try {
      const prev = JSON.parse(localStorage.getItem(BEST_KEY) || 'null') || null;
      if (!prev || play.score > (Number(prev.score) || 0)) {
        localStorage.setItem(BEST_KEY, JSON.stringify({ score: play.score, max: MAX_SCORE, time: fmtClock(play.durationMs), at: new Date(endAt).toISOString() }));
      }
    } catch (_) {}
    renderDots(); renderPanel(); publishNow();
    showComplete(play);
  }

  function showComplete(play) {
    const time = fmtClock(play.durationMs);
    const reviewQuizzes = (play.reviewLater || []).map((no) => quizByNo(no)).filter(Boolean);
    openModal(`
      <div class="sal-complete" data-testid="airport-complete">
        <button class="x" data-close>✕</button>
        <div class="sal-c-big">🏆</div>
        <h2>${esc(st('done.title'))}</h2>
        <p class="sal-c-sub">${esc(st('done.sub'))}</p>
        <div class="sal-c-badges">
          ${play.autoUsed ? `<span class="sal-badge auto" data-testid="airport-auto-badge">${esc(st('done.autoBadge'))}</span>` : `<span class="sal-badge manual">${esc(st('b.manual'))}</span>`}
          ${isBattle ? `<span class="sal-badge battle">${esc(st('air.battle'))}</span>` : ''}
          ${play.reviewLater && play.reviewLater.length ? `<span class="sal-badge review">${esc(st('done.reviewBadge', { n: play.reviewLater.length }))}</span>` : ''}
        </div>
        <div class="sal-c-stats">
          <div class="sal-cstat"><b>${esc(time)}</b><span>${esc(st('done.time'))}</span></div>
          <div class="sal-cstat"><b>${play.score}</b><span>${esc(st('done.score'))}</span></div>
          <div class="sal-cstat"><b>${play.hintsUsed || 0}</b><span>${esc(st('done.hints'))}</span></div>
        </div>
        ${reviewQuizzes.length ? `
        <div class="sal-c-review">
          <div class="sal-c-rtitle">${esc(st('done.reviewTitle'))}</div>
          <div class="sal-c-rnote">${esc(st('done.reviewNote'))}</div>
          ${reviewQuizzes.map((qq) => `<div class="sal-c-ritem"><b>${esc(qq.answer)}</b><span>${esc(pickLang(qq.meaning))}</span></div>`).join('')}
        </div>` : ''}
        <div class="sal-c-actions">
          <a class="sal-btn sal-btn-amber sal-btn-big" href="#/airport-broadcast" target="_blank" rel="noopener" data-testid="airport-done-broadcast">${esc(st('done.broadcast'))}</a>
          <a class="sal-btn sal-btn-blue sal-btn-big" id="sal-speak" href="#/speak" data-testid="airport-done-speak">${esc(st('done.speak'))}</a>
          <a class="sal-btn sal-btn-green sal-btn-big" id="sal-next-mission" href="#/verbs" data-testid="airport-done-next">${esc(st('done.nextMission'))}</a>
          <button type="button" class="sal-btn sal-btn-white sal-btn-big" id="sal-again">${esc(st('done.again'))}</button>
          <button type="button" class="sal-btn sal-btn-white" id="sal-tohome">${esc(st('done.home'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-airport' })}
      </div>`, {
      onMount: (m) => {
        m.querySelector('#sal-again')?.addEventListener('click', () => { closeModal(); location.reload(); });
        m.querySelector('#sal-tohome')?.addEventListener('click', () => { closeModal(); location.hash = '#/'; });
      },
    });
  }

  // ---------- 패널 렌더 ----------
  function renderPanel() {
    if (cancelled) return;
    panel.scrollTop = 0;
    if (state.finished) { renderDonePanel(); return; }
    const d = currentDoor();
    if (!d) return;
    if (state.atDoor && quiz) { renderQuiz(); return; }
    renderGuide(d);
  }

  function renderGuide(d) {
    const zoneName = doorZoneName(d);
    const justOpened = d.n > 1 && state.doorsOpen.has(d.n - 1);
    const qFirst = quizForDoor(d.n, 0);
    panel.innerHTML = `
      <div class="sal-guide" data-testid="airport-guide">
        <div class="sal-qhead">
          <span class="sal-chip door">🚪 ${esc(st('quiz.doorOf', { n: d.n }))}</span>
          <span class="sal-chip zone">${esc(ZONE_EMOJI[d.zone] || '')} ${esc(zoneName)}</span>
          <span class="sal-chip game">${esc(st('air.qCount', { k: 1 }))} · ${esc(st('game.' + (qFirst ? qFirst.game : 'choice')))}</span>
        </div>
        ${justOpened ? `<div class="sal-opened-banner">🟢 ${esc(st('quiz.doorOpened'))}</div>` : ''}
        <div class="sal-guide-title">${esc(st('guide.title', { n: d.n, zone: zoneName }))}</div>
        <div class="sal-guide-sub">${esc(st('guide.sub'))}</div>
        <div class="sal-guide-dist">${esc(st('air.distTop', { n: d.n, zone: zoneName, dist: (navInfo.route ? navInfo.dist : 0).toFixed(1) }))}</div>
        <div class="sal-guide-btns">
          <button type="button" class="sal-btn sal-btn-amber sal-btn-big" id="sal-goto">${esc(st('guide.go'))}</button>
          ${isBattle ? '' : `<button type="button" class="sal-btn sal-btn-blue sal-btn-big" id="sal-guide-auto" data-testid="airport-guide-auto">${esc(st(state.autoOn ? 'guide.autoOn' : 'guide.auto'))}</button>`}
        </div>
        <div class="sal-guide-tip">${esc(isBattle ? st('air.battle') : st('guide.autoTip'))}</div>
      </div>`;
    panel.querySelector('#sal-goto')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} guideMe(); });
    panel.querySelector('#sal-guide-auto')?.addEventListener('click', () => { if (isBattle) return; setAuto(!state.autoOn); renderPanel(); });
  }

  function guideMe() {
    if (state.finished || cancelled) return;
    if (state.atDoor) return; // 이미 문 앞 → 퀴즈
    const d = currentDoor(); if (!d) return;
    const p0 = avatar.root.position;
    const route = routeToDoor(d, state.doorsOpen, p0.x, p0.z);
    if (!route || !route.points.length) return;
    if (state.autoOn) { state.autoOn = false; syncAutoBtn(); }
    startWalk(route.points, { type: 'tap' });
  }

  function timerHtml() {
    if (!isBattle) return state.softHintShown ? `<span class="sal-chip hinton">${esc(st('air.hintOn'))}</span>` : '';
    const s = Math.max(0, Math.ceil(state.doorTimeLeftMs / 1000));
    return `<span class="sal-chip timer ${s <= 5 ? 'low' : ''}">⏰ ${s}s</span>`;
  }

  function headHtml(d) {
    const zoneName = doorZoneName(d);
    const q = quiz.q;
    return `<div class="sal-qhead">
      <span class="sal-chip door">🚪 ${esc(st('quiz.doorOf', { n: d.n }))} · ${esc(zoneName)}</span>
      <span class="sal-chip game">${esc(st('game.' + q.game))}</span>
      <span class="sal-chip qchip">${esc(st('air.qCount', { k: quiz.k }))}</span>
      ${timerHtml()}
    </div>`;
  }

  function listenBtnsHtml(q, prefix = 'sal-listen') {
    return `<div class="sal-listen-row">
      <button type="button" class="sal-btn sal-btn-teal sal-btn-big" data-listen="${prefix}" data-rate="0.75">${esc(st('quiz.listenSlow'))}</button>
      <button type="button" class="sal-btn sal-btn-ghost" data-listen="${prefix}" data-rate="1">${esc(st('quiz.listenNormal'))}</button>
    </div>`;
  }

  function feedbackHtml() {
    if (!quiz.fb) return '';
    return `<div class="sal-fb ${quiz.fbKind}" data-testid="airport-fb">${esc(quiz.fb)}</div>`;
  }
  function hintHtml() {
    if (!quiz.revealed && quiz.hintShown && !quiz.passed) {
      return `<div class="sal-hint" data-testid="airport-hint"><b>${esc(st('quiz.hint'))}</b><span>${esc(pickLang(quiz.q.hint))}</span></div>`;
    }
    return '';
  }
  function revealHtml() {
    if (!quiz.revealed || quiz.passed) return '';
    const q = quiz.q;
    const meaning = pickLang(q.meaning);
    return `<div class="sal-reveal" data-testid="airport-reveal">
      <div class="sal-reveal-top"><span class="sal-reveal-tag">${esc(st('quiz.answer'))}</span><b class="sal-reveal-ans">${esc(q.answer)}</b></div>
      ${meaning && meaning !== q.answer ? `<div class="sal-reveal-tr">${esc(meaning)}</div>` : ''}
      ${q.hint2 ? `<div class="sal-reveal-note">${esc(pickLang(q.hint2))}</div>` : ''}
      <div class="sal-reveal-btns">
        <button type="button" class="sal-btn sal-btn-teal" data-listen="sal-rev" data-rate="0.75">${esc(st('quiz.listenSlow'))}</button>
        <button type="button" class="sal-btn sal-btn-ghost" data-listen="sal-rev" data-rate="1">${esc(st('quiz.listenNormal'))}</button>
      </div>
      <span class="sal-badge review">${esc(st('quiz.reviewLater'))}</span>
      ${quiz.timedOut ? `<div class="sal-timeout-note">${esc(st('air.timeout'))}</div>` : `<button type="button" class="sal-btn sal-btn-green sal-btn-big sal-follow" id="sal-follow" data-testid="airport-follow">${esc(st('quiz.follow'))}</button>`}
    </div>`;
  }
  function passedHtml() {
    if (!quiz.passed) return '';
    const q = quiz.q;
    const meaning = pickLang(q.meaning);
    return `<div class="sal-passed" data-testid="airport-passed">
      <div class="sal-passed-ans"><b>${esc(q.answer)}</b>${meaning && meaning !== q.answer ? `<span>${esc(meaning)}</span>` : ''}</div>
      ${listenBtnsHtml(q)}
    </div>`;
  }

  function renderQuiz() {
    if (!quiz) return;
    const d = DOORS.find((x) => x.n === quiz.door) || currentDoor();
    const q = quiz.q;
    const locked = quiz.passed || quiz.revealed;
    let body = '';
    if (quiz.game === 'choice') {
      body = `
        <div class="sal-prompt">${esc(st('quiz.choicePrompt'))}</div>
        <div class="sal-situation"><span class="sal-situation-ko">${esc(pickLang(q.prompt))}</span></div>
        <div class="sal-opts col" data-testid="airport-options">
          ${quiz.opts.map((o, i) => `<button type="button" class="sal-opt en ${quiz.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}>${esc(o.text)}</button>`).join('')}
        </div>`;
    } else if (quiz.game === 'fill') {
      const parts = String(q.show).split(/\[\s*___\s*\]/);
      body = `
        <div class="sal-prompt">${esc(st('quiz.fillPrompt'))}</div>
        <div class="sal-sentence big"><span class="sal-sentence-ko">${esc(parts[0])}<span class="sal-blank">___</span>${esc(parts[1] || '')}</span>
          <span class="sal-sentence-btns">
            <button type="button" class="sal-mini-listen" data-listen="sal-sent" data-rate="0.75" aria-label="listen">🐢</button>
            <button type="button" class="sal-mini-listen" data-listen="sal-sent" data-rate="1" aria-label="listen">🔊</button>
          </span>
        </div>
        <div class="sal-order-tr">${esc(pickLang(q.meaning))}</div>
        <div class="sal-opts row3" data-testid="airport-options">
          ${quiz.opts.map((o, i) => `<button type="button" class="sal-opt word ${quiz.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}><b>${esc(o.text)}</b></button>`).join('')}
        </div>`;
    } else if (quiz.game === 'scramble') {
      const slots = q.tiles.map((_, i) => { const t2 = quiz.placed[i]; return `<span class="sal-slot ${t2 ? 'filled' : ''}">${t2 ? esc(t2.w) : '＿'}</span>`; }).join('<span class="sal-slot-plus">+</span>');
      body = `
        <div class="sal-prompt">${esc(st('quiz.scramblePrompt'))}</div>
        <div class="sal-slots" data-testid="airport-slots">${slots}</div>
        <div class="sal-tiles" data-testid="airport-tiles">
          ${quiz.tiles.map((t2) => { const used = quiz.placed.some((p) => p.id === t2.id); return `<button type="button" class="sal-tile ${used ? 'used' : ''}" data-tile="${t2.id}" ${locked || used ? 'disabled' : ''}>${esc(t2.w)}</button>`; }).join('')}
        </div>
        <div class="sal-order-tr">${esc(pickLang(q.meaning))}</div>`;
    } else if (quiz.game === 'listen') {
      body = `
        <div class="sal-prompt">${esc(st('quiz.listenPrompt'))}</div>
        ${listenBtnsHtml(q)}
        <div class="sal-opts col" data-testid="airport-options">
          ${quiz.opts.map((o, i) => `<button type="button" class="sal-opt word2 ${quiz.passed && o.correct ? 'correct' : ''}" data-i="${i}" data-correct="${o.correct ? '1' : '0'}" ${locked ? 'disabled' : ''}><b>${esc(o.text)}</b></button>`).join('')}
        </div>`;
    } else if (quiz.game === 'type') {
      body = `
        <div class="sal-prompt">${esc(st('quiz.typePrompt'))}</div>
        <div class="sal-type-mean">${esc(st('quiz.meaningLabel'))} → <b>${esc(pickLang(q.meaning))}</b>
          <button type="button" class="sal-mini-listen" data-listen="sal-typeq" data-rate="0.75" aria-label="listen">🐢</button>
          <button type="button" class="sal-mini-listen" data-listen="sal-typeq" data-rate="1" aria-label="listen">🔊</button>
        </div>
        <div class="sal-type-row">
          <input id="sal-type-input" class="sal-type-input" data-testid="airport-type-input" type="text" value="${esc(quiz.typed)}" placeholder="${esc(st('quiz.inputPh'))}" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${locked ? 'disabled' : ''}>
          <button type="button" class="sal-btn sal-btn-green sal-btn-big" id="sal-type-check" data-testid="airport-type-check" ${locked ? 'disabled' : ''}>${esc(st('quiz.check'))}</button>
        </div>
        <div class="sal-chips-label">${esc(st('quiz.chipsLabel'))}</div>
        <div class="sal-chips" data-testid="airport-chips">
          ${quiz.chips.map((c) => `<button type="button" class="sal-chipbtn word" data-chip="${c.id}" ${locked ? 'disabled' : ''}>${esc(c.c)}</button>`).join('')}
          <button type="button" class="sal-chipbtn del" id="sal-chip-del" ${locked ? 'disabled' : ''}>⌫</button>
        </div>`;
    }

    panel.innerHTML = `
      <div class="sal-quiz" data-testid="airport-quiz" data-game="${esc(quiz.game)}">
        ${headHtml(d)}
        ${body}
        ${quiz.passed ? passedHtml() : ''}
        ${feedbackHtml()}
        ${hintHtml()}
        ${revealHtml()}
        ${quiz.passed && !quiz.revealed ? `<div class="sal-opening">${esc(st(quiz.k >= QUESTIONS_PER_DOOR ? 'quiz.correctOpen' : 'quiz.correct'))}</div>` : ''}
      </div>`;

    // ---------- 이벤트 바인딩 ----------
    panel.querySelectorAll('[data-listen]').forEach((b) => b.addEventListener('click', () => {
      const rate = Number(b.dataset.rate) || 1;
      try { sfx.sfxTap(); } catch (_) {}
      safeSpeak(q.say, rate);
    }));
    // 선택형 (choice / fill / listen)
    panel.querySelectorAll('.sal-opt').forEach((b) => b.addEventListener('click', () => {
      if (!quiz || quiz.passed || quiz.revealed) return;
      const i = Number(b.dataset.i);
      const opt = quiz.opts[i];
      if (!opt) return;
      if (opt.correct) onCorrect(); else onWrong();
    }));
    // 문장 나열
    panel.querySelectorAll('.sal-tile').forEach((b) => b.addEventListener('click', () => {
      if (!quiz || quiz.passed || quiz.revealed) return;
      const id = Number(b.dataset.tile);
      if (quiz.placed.some((p) => p.id === id)) return;
      const tile = quiz.tiles.find((t2) => t2.id === id);
      if (!tile) return;
      quiz.placed.push(tile);
      try { sfx.sfxTap(); } catch (_) {}
      if (quiz.placed.length === quiz.tiles.length) {
        const ok = quiz.placed.every((p, i) => p.w === q.tiles[i]);
        if (ok) { onCorrect(); }
        else { onWrong(); }
      } else renderQuiz();
    }));
    // 타이핑
    const ti = panel.querySelector('#sal-type-input');
    if (ti) {
      ti.addEventListener('input', () => { if (quiz) quiz.typed = ti.value; });
      ti.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitType(); } });
    }
    panel.querySelector('#sal-type-check')?.addEventListener('click', submitType);
    panel.querySelectorAll('.sal-chipbtn[data-chip]').forEach((b) => b.addEventListener('click', () => {
      if (!quiz || quiz.passed || quiz.revealed) return;
      const id = Number(b.dataset.chip);
      const ch = quiz.chips.find((c) => c.id === id);
      if (!ch) return;
      const cur = quiz.typed || '';
      quiz.typed = cur && !/\s$/.test(cur) ? `${cur} ${ch.c}` : `${cur}${ch.c}`;
      if (ti) ti.value = quiz.typed;
      try { sfx.sfxTap(); } catch (_) {}
    }));
    panel.querySelector('#sal-chip-del')?.addEventListener('click', () => {
      if (!quiz || quiz.passed || quiz.revealed) return;
      quiz.typed = (quiz.typed || '').slice(0, -1);
      if (ti) ti.value = quiz.typed;
    });
    panel.querySelector('#sal-follow')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} followAnswer(); });
    panel.scrollTop = 0;
  }
  function submitType() {
    if (!quiz || quiz.passed || quiz.revealed) return;
    const inp = panel.querySelector('#sal-type-input');
    const val = inp ? inp.value : quiz.typed;
    quiz.typed = val;
    if (!normalizeEnAnswer(val)) { toast(st('quiz.tryAgain')); return; }
    if (isTypingCorrect(quiz.q, val)) onCorrect(); else onWrong();
  }

  function renderDonePanel() {
    panel.innerHTML = `
      <div class="sal-donepanel" data-testid="airport-donepanel">
        <div class="sal-done-title">${esc(st('done.title'))}</div>
        <div class="sal-done-sub">${esc(st('done.sub'))}</div>
        <div class="sal-done-btns">
          <a class="sal-btn sal-btn-amber sal-btn-big" href="#/airport-broadcast" target="_blank" rel="noopener">${esc(st('done.broadcast'))}</a>
          <a class="sal-btn sal-btn-blue sal-btn-big" href="#/speak" data-testid="airport-done-speak">${esc(st('done.speak'))}</a>
          <a class="sal-btn sal-btn-green sal-btn-big" href="#/verbs" data-testid="airport-done-next">${esc(st('done.nextMission'))}</a>
          <button type="button" class="sal-btn sal-btn-white sal-btn-big" id="sal-p-again">${esc(st('done.again'))}</button>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-airport' })}
      </div>`;
    panel.querySelector('#sal-p-again')?.addEventListener('click', () => location.reload());
  }

  // ---------- 실시간 publish ----------
  let lastPublish = 0;
  function publishNow(force = true) {
    const now = performance.now();
    if (!force && now - lastPublish < 90) return;
    lastPublish = now;
    try { buildSnapshot(); } catch (_) {}
  }

  // ---------- 메인 루프 ----------
  let navTick = 0;
  engine.onUpdate((dt, time) => {
    if (cancelled) return;
    updateMove(dt);
    avatar.update(dt, time);
    world.update(dt, time);
    // 카메라가 아바타를 부드럽게 따라감 · 카메라가 외벽 밖으로 나가지 않게 실내로 제한(외벽이 시야 가리지 않음)
    const tgt = orbit.state.target;
    const p0 = avatar.root.position;
    const want = new THREE.Vector3(
      Math.max(-6.9, Math.min(6.9, p0.x)), 1.0, Math.max(-5.0, Math.min(5.0, p0.z)),
    );
    tgt.lerp(want, Math.min(1, dt * 2.4));
    orbit.apply();
    const cam = engine.camera;
    if (overhead) {
      cam.position.set(0, 13.2, 9.2); cam.lookAt(0, 0, -0.2);
    } else {
      cam.position.x = Math.max(-7.5, Math.min(7.5, cam.position.x));
      cam.position.z = Math.max(-5.5, Math.min(5.5, cam.position.z));
      cam.position.y = Math.max(2.2, Math.min(9.2, cam.position.y));
      cam.lookAt(tgt);
    }
    updateNavArrows(time);
    updateHud(time);
    // 문 앞 도착 판정
    const d = currentDoor();
    if (d && !state.finished) {
      const dd = Math.hypot(p0.x - d.approach.x, p0.z - d.approach.z);
      if (!state.atDoor && dd <= APPROACH_RADIUS) enterDoor(d);
    }
    // 경로·거리 갱신 (0.18초마다 또는 칸 변경 시)
    if (time - navTick > 0.18) { navTick = time; recomputeNav(); }
    // 실시간 스냅샷 (0.1초)
    publishNow(false);
  });

  // 타이머 tick
  timerId = setInterval(() => {
    if (cancelled || state.finished) return;
    const now = Date.now();
    if (isBattle) {
      if (state.atDoor && quiz && !quiz.passed && !quiz.revealed) {
        state.doorTimeLeftMs = Math.max(0, BATTLE_SECONDS * 1000 - (now - state.doorStartedAt));
        if (state.doorTimeLeftMs <= 0) onDoorTimeout();
      }
    } else if (state.atDoor && quiz && !quiz.passed && !quiz.revealed && !quiz.hintShown) {
      if (now - state.doorStartedAt >= SOFT_HINT_MS) softHintTimeout();
    }
  }, 200);

  // ---------- 시작 ----------
  renderDots();
  recomputeNav();
  renderPanel();
  syncAutoBtn();
  setBubble(st('air.solo') + ' · ' + st('guide.sub'));
  logEvent('log.start');
  renderDots();
  publishNow();
  if (window.innerWidth >= 981) panel.classList.add('desktop');

  const onClickHome = () => { cleanup(); location.hash = '#/'; };
  el('sal-home').addEventListener('click', onClickHome);
  el('sal-sound').addEventListener('click', (e) => {
    sfx.setMuted(!sfx.isMuted());
    e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊';
  });
  // 🌐 언어 토글 (7개국어 · 기본 ko) — 바꾸면 화면을 새 언어로 다시 그립니다
  el('sal-lang')?.addEventListener('change', (e) => {
    const code = e.currentTarget.value;
    try { setLang(code); } catch (_) {}
    if (typeof rerender === 'function') rerender(); else location.reload();
  });

  function cleanup() {
    if (cancelled) return;
    cancelled = true;
    clearInterval(timerId);
    stopWalker();
    move.keys.clear();
    stopSpeak();
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('blur', onBlur);
    try { orbit.dispose(); } catch (_) {}
    try { engine.dispose(); } catch (_) {}
    try { tex.disposeAll(); } catch (_) {}
  }

  // 느린 기기 품질 자동 조정
  setTimeout(() => { if (!cancelled && engine.fps && engine.fps < 24) engine.setLowQuality(true); }, 3000);

  const inst = {
    cleanup, state, world, avatar, engine, orbit,
    debug: {
      get state() {
        return {
          doorIdx: state.doorIdx, currentDoor: currentDoor() ? currentDoor().n : null,
          qIdx: state.qIdx, qNo: state.qNo, doneQ: state.doneQ, totalQ: TOTAL_QUESTIONS, maxScore: MAX_SCORE,
          doorsOpen: [...state.doorsOpen], score: state.score, atDoor: state.atDoor,
          wrongCount: state.wrongCount, hintsUsed: state.hintsUsed, reviewLater: [...state.reviewLater],
          autoOn: state.autoOn, autoUsed: state.autoUsed, finished: state.finished, phase: state.phase,
          answers: state.answers.slice(), log: state.log.slice(0, 12), elapsedMs: state.finished ? state.elapsedMs : Date.now() - state.startedAt,
        };
      },
      get avatar() { const p = avatar.root.position; return { x: p.x, z: p.z, yaw: avatar.root.rotation.y, mood: avatar.mood }; },
      get doors() { return DOORS.map((d) => ({ n: d.n, open: state.doorsOpen.has(d.n), x: d.doorX, z: d.doorZ, approach: d.approach, zone: d.zone, game: (quizForDoor(d.n, 0) || {}).game, cellA: d.cellA, cellB: d.cellB })); },
      get quiz() { return quiz ? { door: quiz.door, k: quiz.k, qNo: quiz.q.no, qIdx: state.qIdx, game: quiz.game, answer: quiz.q.answer, wrongCount: quiz.wrongCount, revealed: quiz.revealed, passed: quiz.passed, hintShown: quiz.hintShown, timedOut: quiz.timedOut, fb: quiz.fb } : null; },
      get autoAvailable() { return !isBattle && !!autoBtn && !autoBtn.hidden; },
      get walker() { return { type: walker.type, queue: walker.queue.length }; },
      get nav() { return { dist: navInfo.dist, text: progTxt ? progTxt.textContent : '', arrows: navGuide.visibleCount, arrived: state.atDoor }; },
      get battle() { return isBattle; },
      setAuto(on) { return setAuto(!!on); },
      setSpeed(mult) { autoSpeedMult = Math.max(0.5, Math.min(2.2, Number(mult) || 1)); return autoSpeedMult; },
      setLowQuality(on) { try { engine.setLowQuality(!!on); return true; } catch (_) { return false; } },
      teleport(x, z) { avatar.root.position.set(x, 0, z); recomputeNav(); },
      setOverhead(on) { overhead = !!on; },
      // QA: 미로 벽 관통 모니터 (자동 이동 중 아바타 원이 벽 상자에 얼마나 파고들었는지 최대값 기록)
      startClipMonitor() {
        if (window.__airportClip) clearInterval(window.__airportClip.timer);
        const mon = { samples: 0, maxOverlap: 0, timer: 0 };
        const probe = () => {
          const p = avatar.root.position;
          const boxes = activeBoxes();
          for (let i = 0; i < boxes.length; i++) {
            const b = boxes[i];
            const cx = Math.max(b.x1, Math.min(p.x, b.x2));
            const cz = Math.max(b.z1, Math.min(p.z, b.z2));
            const d = Math.hypot(p.x - cx, p.z - cz);
            const pen = AV_R - d;
            if (pen > mon.maxOverlap) mon.maxOverlap = pen;
          }
          for (let i = 0; i < OBST.length; i++) {
            const o = OBST[i];
            const pen = o.r + AV_R - Math.hypot(p.x - o.x, p.z - o.z);
            if (pen > mon.maxOverlap) mon.maxOverlap = pen;
          }
          mon.samples++;
        };
        mon.timer = setInterval(probe, 40);
        window.__airportClip = mon;
        return true;
      },
      clipReport() { const m = window.__airportClip; return m ? { samples: m.samples, maxOverlap: +m.maxOverlap.toFixed(4) } : null; },
      stopClipMonitor() { if (window.__airportClip) { clearInterval(window.__airportClip.timer); return { samples: window.__airportClip.samples, maxOverlap: +window.__airportClip.maxOverlap.toFixed(4) }; } return null; },
      skipDoorTime() { onDoorTimeout(); },
      softHintNow() { softHintTimeout(); },
      navTarget() { const d = currentDoor(); return d ? { n: d.n, approach: d.approach, x: d.doorX, z: d.doorZ } : null; },
      get geometry() {
        return { AV_R, staticBoxes, obstacles: OBST, doorBoxes: DOORS.map(doorCollisionBox), doorOpening: DOOR_OPENING, approachRadius: APPROACH_RADIUS };
      },
      get snapshot() { const raw = buildSnapshot(); return raw; },
      routeNow() { const d = currentDoor(); if (!d) return null; const p = avatar.root.position; return routeToDoor(d, state.doorsOpen, p.x, p.z); },
      rerenderPanel() { renderPanel(); },
      get arriveCta() { return arriveCta ? { hidden: arriveCta.hidden, text: arriveCta.textContent.trim(), label: arriveCta.getAttribute('aria-label') || '', door: arriveCta.dataset.door || null } : null; },
      tapArriveCta() { onArriveCta(); return arriveCta; },
    },
  };
  window.__airport = inst;
  return inst;
}
