// 영고학원 3D 영어 방탈출 — 3D 영어학원 탈출 플레이 화면
import { createEngine, makeTextureLoader, attachOrbit, THREE, labelSprite } from '../three/engine.js';
import { buildAcademy } from '../three/academy.js';
import { createAvatar } from '../three/avatar.js';
import { t, pick, getLang, esc } from '../core/i18n.js';
import { openModal, closeModal, toast, fmtTime } from '../core/ui.js';
import { generateRound, CATEGORY_KEYS } from '../data/quiz.js';
import { getActions, matchSpoken, buildActionChoices } from '../data/actions.js';
import { COMMANDS, matchCommand } from '../data/commands.js';
import * as sfx from '../core/sfx.js';
import { speak, stopSpeak } from '../core/tts.js';
import * as store from '../core/store.js';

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
  const level = params.level === 'inter' ? 'inter' : 'beginner';
  const goal = Math.max(3, Math.min(12, Number(params.goal) || 10));
  const place = params.place || 'lobby';
  const learner = params.learner || store.getSavedName() || '—';
  const roomCode = params.code || 'DEMO';

  // ---------- 상태 ----------
  let actions = shuffle(getActions(level).slice(0, goal));
  let round = generateRound({ level, count: goal, lang: getLang(), custom: store.listCustom(), seed: params.seed ?? null });
  const startedAt = Date.now();
  const state = {
    idx: 0, stamps: 0, score: 0, correct: 0, total: 0, answers: [], missions: [],
    phase: 'mission', // mission | acting | quiz | answered | exit | done
    running: true, listening: false, attempts: 0, finished: false,
  };
  let timerId = 0;
  let cancelled = false;
  let currentQ = null;
  let bubbleTimer = 0;
  let bonusPool = null;

  // ---------- HTML ----------
  root.innerHTML = `
  <div class="play-page">
    <div class="play-top">
      <button class="pt-btn" id="pg-back">${esc(t('play.leave'))}</button>
      <span class="pt-title">🏫 ${esc(t('place.lobby').replace('🏫 ', ''))}</span>
      <span class="pt-pill hide-sm">${esc(t('play.room'))} <b>${esc(roomCode)}</b></span>
      <span class="pt-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="pt-pill">⭐ <b id="pg-score">0</b></span>
      <span class="pt-pill">⏱ <b id="pg-time">00:00</b></span>
      <span class="spacer"></span>
      <button class="pt-btn" id="pg-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
      <button class="pt-btn" id="pg-install">📲</button>
    </div>
    <div class="cmd-bar" id="pg-cmd" title="${esc(t('play.cmdHint'))}">
      <button class="cmd-mic" id="pg-cmd-mic">${esc(t('play.cmdMic'))}</button>
      <div class="cmd-chips" id="pg-cmd-chips">
        ${COMMANDS.map((c) => `<button class="cmd-chip" data-cmd="${c.id}">${c.emoji} ${esc(c.label)}</button>`).join('')}
      </div>
    </div>
    <div class="play-stage" id="pg-stage">
      <div class="play-canvas-wrap" id="pg-canvas"></div>
      <div class="level-badge ${level}" id="pg-level">${esc(level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${goal}${esc(t('create.stampsUnit'))}</div>
      <div class="exit-hint" id="pg-exit">${esc(t('play.exitLocked'))}</div>
      <div class="stamp-bar" id="pg-stamps"></div>
      <div class="assistant-bubble" id="pg-bubble">${esc(t('play.sayThis'))}</div>
    </div>
    <div class="play-panel" id="pg-panel"></div>
  </div>`;

  const stage = root.querySelector('#pg-stage');
  const canvasWrap = root.querySelector('#pg-canvas');
  const panel = root.querySelector('#pg-panel');
  const bubble = root.querySelector('#pg-bubble');
  const stampBar = root.querySelector('#pg-stamps');
  const exitHint = root.querySelector('#pg-exit');

  // ---------- 3D ----------
  const engine = createEngine(canvasWrap);
  const tex = makeTextureLoader();
  const academy = buildAcademy(engine.scene, { tex, labels: { lock: t('play.exit3dLock') } });
  const avatar = createAvatar({ shirt: '#2b6be6' });
  engine.scene.add(avatar.root);
  avatar.root.position.set(0.2, 0, 1.6);
  const isSmall = window.innerWidth <= 720;
  engine.camera.fov = isSmall ? 68 : 58;
  engine.camera.updateProjectionMatrix();
  const orbit = attachOrbit(engine.camera, engine.renderer.domElement, {
    target: new THREE.Vector3(0.4, isSmall ? 1.35 : 1.15, -0.6),
    startTheta: 0.22, startPolar: isSmall ? 1.32 : 1.34,
    startDist: isSmall ? 8.4 : 7.0, minDist: 3.6, maxDist: isSmall ? 10.5 : 8.8, maxPolar: 1.5, minPolar: 0.6,
  });
  engine.onUpdate((dt, time) => {
    avatar.update(dt, time);
    academy.update(dt, time);
    // 카메라 목표를 아바타 쪽으로 부드럽게
    const tgt = orbit.state.target;
    const ax = Math.max(-1.5, Math.min(2.8, avatar.root.position.x * 0.55 + 0.6));
    const az = Math.max(-2.2, Math.min(1.6, avatar.root.position.z * 0.3 - 0.2));
    tgt.lerp(new THREE.Vector3(ax, isSmall ? 1.35 : 1.15, az), Math.min(1, dt * 1.1));
    orbit.apply();
    // 카메라가 벽 밖으로 나가지 않게 실내로 제한
    const cam = engine.camera;
    cam.position.x = Math.max(-7.2, Math.min(7.2, cam.position.x));
    cam.position.z = Math.max(-5.6, Math.min(5.95, cam.position.z));
    cam.position.y = Math.max(0.9, Math.min(3.8, cam.position.y));
    cam.lookAt(tgt);
  });

  // ---------- 스탬프바 ----------
  function renderStamps() {
    stampBar.innerHTML = Array.from({ length: goal }, (_, i) =>
      `<div class="stamp ${i < state.stamps ? 'got' : ''}">${i < state.stamps ? '✓' : i + 1}</div>`).join('');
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

  // ---------- 음성 인식 (en-US) ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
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
      recog = new SR();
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
          toast(t('play.noSpeech'));
          showFallback();
        } else if (e.error === 'no-speech') {
          setBubble(t('play.tryAgain'));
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
    const cmd = alts.map(matchCommand).find(Boolean) || matchCommand(text);
    // 이동·상호작용 명령(예: Go to Café Zone / Open the door / Start quiz)은 미션보다 먼저 처리
    if (cmd && cmd.id !== 'sitDown' && cmd.id !== 'standUp') { runCommand(cmd.id); return; }
    const matched = alts.length ? alts.some((a) => matchSpoken(a, action)) : matchSpoken(text, action);
    if (matched) { successAction(text); return; }
    if (cmd) { runCommand(cmd.id); return; }
    state.attempts++;
    setBubble(`${t('play.tryAgain')} (${text || '—'})`);
    sfx.sfxWrong();
    avatar.stop();
  }

  // ---------- 음성 명령 바 (공간 이동·상호작용 · 원클릭 칩 폴백) ----------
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
      cmdRecog = new SR();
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
        const cmd = alts.map(matchCommand).find(Boolean) || matchCommand(joined);
        const action = actions[state.idx];
        const hitsMission = alts.some((a) => action && matchSpoken(a, action));
        if (cmd && cmd.id !== 'sitDown' && cmd.id !== 'standUp') { runCommand(cmd.id); return; }
        if (hitsMission && state.phase === 'mission') { successAction(joined); return; }
        if (cmd) { runCommand(cmd.id); return; }
        sfx.sfxWrong();
        setBubble(`${t('play.tryAgain')} (${alts[0] || joined})`);
      };
      cmdRecog.onerror = (e) => {
        resetCmdMic();
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { toast(t('play.noSpeech')); flashCommandChips(); }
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

  function runCommand(id) {
    if (cancelled || state.finished) return;
    clearTimeout(bubbleTimer);
    const zone = ZONE_SPOTS[id];
    if (zone) {
      setBubble(t(zone.bubbleKey));
      speak(zone.say);
      avatar.walkTo(zone.x, zone.z, { onArrive: () => { if (!cancelled) avatar.faceTo(zone.look[0], zone.look[1], true); } });
      restoreBubbleLater(3200);
      return;
    }
    if (id === 'openDoor') {
      const ex = academy.exitPosition;
      avatar.walkTo(ex.x - 0.6, ex.z + 0.4, { onArrive: () => { if (!cancelled) avatar.faceTo(ex.x + 1.5, ex.z, true); } });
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
      return;
    }
    if (id === 'checkExit') {
      const ex = academy.exitPosition;
      avatar.faceTo(ex.x, ex.z, true);
      const open = academy.isExitOpen();
      setBubble(open ? t('play.exitStatusOpen') : t('play.exitStatusLocked', { have: state.stamps, goal }));
      speak(open ? 'The exit is open.' : 'The exit is locked.');
      restoreBubbleLater(3000);
      return;
    }
    if (id === 'startQuiz') { openQuickQuiz(); return; }
    if (id === 'sitDown') {
      if (state.phase === 'mission' && actions[state.idx] && actions[state.idx].id === 'sitDown') { successAction('Sit down'); return; }
      avatar.play('sit'); setBubble('🪑 Sit down!'); speak('Sit down.'); restoreBubbleLater(2200); return;
    }
    if (id === 'standUp') {
      if (state.phase === 'mission' && actions[state.idx] && actions[state.idx].id === 'standUp') { successAction('Stand up'); return; }
      avatar.play('stand'); setBubble('🧍 Stand up!'); speak('Stand up.'); restoreBubbleLater(2200); return;
    }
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
        state.answers.push({ qid: q.id, cat: q.cat, correct: ok, bonus: true });
        const sc = root.querySelector('#pg-score');
        if (sc) sc.textContent = String(state.score);
        opts.forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('correct'); else if (i === choice) b.classList.add('wrong'); });
        const fb = el.querySelector('#qq-fb');
        if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
        else { fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')}`; fb.className = 'quiz-feedback no'; sfx.sfxWrong(); }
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

  function renderMission() {
    const a = actions[state.idx];
    state.phase = 'mission';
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
      <div class="mic-row">
        <button class="fallback-btn" id="pg-fallback">${esc(t('play.fallback'))}</button>
      </div>
      <div class="mission-hint" id="pg-heard" style="background:transparent;padding:2px 0;min-height:16px"></div>
      <div class="pp-progress"><i style="width:${(state.stamps / goal) * 100}%"></i></div>`;
    panel.querySelector('#pg-mic').addEventListener('click', startListen);
    root.querySelector('#pg-listen').addEventListener('click', () => speak(a.en));
    panel.querySelector('#pg-fallback').addEventListener('click', showFallback);
    if (state.idx === 0) setBubble(t('play.sayThis'));
    highlightMarker(state.idx);
    // 아바타는 스테이션 근처로 이동해 대기
    const spot = SPOTS[state.idx % SPOTS.length];
    avatar.walkTo(spot.x, spot.z + 0.55, {});
    // 카메라 쪽(+z)을 바라보게 해서 아바타의 행동이 정면으로 보이게
    avatar.faceTo(spot.x * 0.35, spot.z + 0.55 + 6, true);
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
      else { b.style.borderColor = '#e8453c'; b.style.background = '#ffe3e0'; sfx.sfxWrong(); setBubble(t('play.tryAgain')); }
    }));
  }

  // ---------- 행동 성공 ----------
  function successAction(spokenText) {
    if (state.phase !== 'mission') return;
    stopListen();
    stopCmdListen();
    clearTimeout(bubbleTimer);
    stopSpeak();
    const a = actions[state.idx];
    state.phase = 'acting';
    panel.querySelectorAll('button').forEach((b) => { b.disabled = true; });
    setBubble(`${a.emoji} ${t('play.avatarDoing')}`);
    avatar.faceTo(avatar.root.position.x * 0.35, avatar.root.position.z + 6, true);
    speak(a.en);
    avatar.play(a.anim, {
      onEnd: () => {
        if (cancelled) return;
        state.stamps++;
        state.missions.push({ id: a.id, en: a.en, ko: a.ko });
        renderStamps();
        sfx.sfxStamp();
        burstEmoji(a.emoji);
        setBubble(`${t('play.stampPlus')} 🎉`);
        const prog = panel.querySelector('.pp-progress i');
        if (prog) prog.style.width = `${Math.min(100, (state.stamps / goal) * 100)}%`;
        setTimeout(() => { if (!cancelled) renderQuiz(); }, 480);
      },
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
    const q = round[state.idx % round.length];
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
      <div class="quiz-box" style="margin-top:8px">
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
  }

  function answerQuiz(q, choice, opts) {
    if (state.phase !== 'quiz') return;
    state.phase = 'answered';
    const ok = choice === q.answer;
    state.total++;
    if (ok) state.correct++;
    state.score += ok ? 10 : 0;
    state.answers.push({ qid: q.id, cat: q.cat, correct: ok });
    const sc = root.querySelector('#pg-score');
    if (sc) sc.textContent = String(state.score);
    const fb = panel.querySelector('#pg-fb');
    opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === choice) b.classList.add('wrong');
    });
    if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
    else { fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')}`; fb.className = 'quiz-feedback no'; sfx.sfxWrong(); }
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
      actions = actions.concat(shuffle(getActions(level).filter((a) => !actions.some((b) => b.id === a.id))));
      if (actions.length <= state.idx) { openExit(); return; }
    }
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
    avatar.walkTo(academy.exitPosition.x - 0.4, academy.exitPosition.z + 0.3, {});
    avatar.faceTo(academy.exitPosition.x + 2, academy.exitPosition.z, true);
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
    openModal(`
      <div class="complete-modal">
        <button class="x" data-close>✕</button>
        <div class="big">🎉</div>
        <h2>${esc(t('play.completeTitle'))}</h2>
        <p>${esc(t('play.completeSub'))}</p>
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
        <div class="row" style="justify-content:center">
          <button class="btn btn-gold" id="pg-again">${esc(t('play.again'))}</button>
          <a class="btn btn-white" href="#/admin">${esc(t('play.goAdmin'))}</a>
          <button class="btn btn-ghost" id="pg-home">${esc(t('play.goHome'))}</button>
        </div>
      </div>`, {
      onMount: () => {
        document.querySelector('#pg-again')?.addEventListener('click', () => { closeModal(); restart(); });
        document.querySelector('#pg-home')?.addEventListener('click', () => { closeModal(); leave(); });
      },
    });
  }
  function barRow(r, good) {
    const nm = CATEGORY_KEYS[r.cat] ? t(CATEGORY_KEYS[r.cat]) : r.cat;
    return `<div class="cbar-row"><span class="lb">${esc(nm)}</span><span class="bar"><i style="width:${r.pct}%;background:${good ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span>${r.pct}%</span></div>`;
  }

  function restart() {
    state.idx = 0; state.stamps = 0; state.score = 0; state.correct = 0; state.total = 0;
    state.answers = []; state.missions = []; state.phase = 'mission'; state.finished = false; state.attempts = 0;
    actions = shuffle(getActions(level).slice(0, goal));
    round = generateRound({ level, count: goal, lang: getLang(), custom: store.listCustom() });
    academy.setExitOpen(false);
    exitHint.textContent = t('play.exitLocked');
    exitHint.classList.remove('open');
    root.querySelector('#pg-score').textContent = '0';
    buildMarkers(); renderStamps(); renderMission();
    avatar.root.position.set(0.2, 0, 1.6);
    avatar.play('idle');
  }

  function leave() {
    cleanup();
    if (onExit) onExit(); else location.hash = '#/';
  }

  root.querySelector('#pg-back').addEventListener('click', leave);
  root.querySelector('#pg-sound').addEventListener('click', (e) => {
    sfx.setMuted(!sfx.isMuted());
    e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊';
  });
  root.querySelector('#pg-install').addEventListener('click', async () => {
    const { triggerInstall } = await import('../core/pwa.js');
    triggerInstall();
  });
  // 말로 이동·행동 명령 바 (원클릭 칩 폴백 + 말로 명령 마이크)
  root.querySelectorAll('.cmd-chip').forEach((b) => b.addEventListener('click', () => runCommand(b.dataset.cmd)));
  root.querySelector('#pg-cmd-mic').addEventListener('click', startCmdListen);

  // 타이머
  timerId = setInterval(() => {
    const el = root.querySelector('#pg-time');
    if (el) el.textContent = fmtTime(Date.now() - startedAt);
    if (Date.now() - startedAt > 1000 * 60 * 60) clearInterval(timerId);
  }, 500);

  function cleanup() {
    cancelled = true;
    state.running = false;
    clearInterval(timerId);
    clearTimeout(bubbleTimer);
    stopListen();
    stopCmdListen();
    stopSpeak();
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
  renderMission();
  setTimeout(() => { if (!cancelled) { bubble.classList.remove('hide'); } }, 100);
  if (window.innerWidth >= 981) panel.classList.add('desktop');

  // QA · 개발용 퀵 점프 (스탬프 10개 채운 출구 오픈 상태로)
  function skipToExit() {
    if (cancelled || state.finished) return;
    state.stamps = goal; state.idx = actions.length;
    renderStamps(); openExit();
  }

  return { cleanup, debug: { state, engine, runCommand, matchCommand, skipToExit, get question() { return currentQ; }, get round() { return round; }, get actions() { return actions; }, get academy() { return academy; }, get avatar() { return avatar; } } };
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
