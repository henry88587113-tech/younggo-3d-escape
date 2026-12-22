// 영고학원 3D 영어 방탈출 — 🎬 제자리 영어 동사 액션 챌린지 (Pack 1~3 · 18동사 · verbs.json 확장형)
//   (말문클릭 3D '제자리 동사 액션 챌린지'의 영어 쌍둥이 — 같은 초간단 UX · 7개국어)
//
// · 걷기 0 — 3D 아바타가 제자리에서 "재사용 모션 템플릿 + 소품 교체"로 영어 동사를 보여 줍니다.
// · 4단계 초간단 루프 (7살·처음 배우는 학생도 한 화면에 큰 버튼 하나):
//     ① 👀 보고 👂 들어요 (0.75x 성우 + 동작)  →  ② 👀 보고 👆 골라요 (3개 보기)
//   → ③ 🧩 눌러서 순서대로 만들어요 (글자 블록 조립) → ④ 🎤 듣고 따라 말해요 (0.75x 쉐도우 · 2번 시도 후 듣고 넘어가기)
// · 팩 순차 해제: 1팩 완료 → 2팩 → 3팩 → (JSON에 4팩을 추가하면 자동으로 4팩 열림)
// · 동사·팩 추가는 js/data/verbs.json 에 한 줄만 추가 (3D 코드 수정 0).
import { t, pick, getLang, esc } from '../core/i18n.js';
import { header, bindHeader, footer, bindSource } from './common.js';
import { createEngine, THREE } from '../three/engine.js';
import { createAvatar } from '../three/avatar.js?v=20261222-quizctx';
import { speak, stopSpeak } from '../core/tts.js?v=20261222-quizctx';
import * as sfx from '../core/sfx.js';
import { lessonUrl } from '../data/study-links.js';
import { toast, copyText, siteBase } from '../core/ui.js';

const V = '20261222-quizctx';
const K_PROGRESS = 'yg3d_verbs_progress_v1';
const VERBS_JSON = new URL('../data/verbs.json', import.meta.url).href;
const SR = (typeof window !== 'undefined') && (window.SpeechRecognition || window.webkitSpeechRecognition);
let _dataCache = null;

// ---------- 데이터 로드 (verbs.json) ----------
export async function loadVerbsData() {
  if (_dataCache) return _dataCache;
  const res = await fetch(`${VERBS_JSON}?v=${V}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error('verbs_json_' + res.status);
  const data = await res.json();
  if (!data || !Array.isArray(data.packs)) throw new Error('verbs_json_invalid');
  data.packs = data.packs.slice().sort((a, b) => Number(a.id) - Number(b.id));
  _dataCache = data;
  return data;
}

// ---------- 진행률 저장 (익명 · localStorage) ----------
export function readVerbsProgress() {
  try {
    const o = JSON.parse(localStorage.getItem(K_PROGRESS) || '{}') || {};
    return {
      unlocked: Math.max(1, Number(o.unlocked) || 1),
      completed: (o.completed && typeof o.completed === 'object') ? o.completed : {},
      verbs: (o.verbs && typeof o.verbs === 'object') ? o.verbs : {},
      say: Math.max(0, Number(o.say) || 0),
    };
  } catch (_) {
    return { unlocked: 1, completed: {}, verbs: {}, say: 0 };
  }
}
export function resetVerbsProgress() {
  try { localStorage.removeItem(K_PROGRESS); } catch (_) {}
}
function saveProgress(p) {
  try { localStorage.setItem(K_PROGRESS, JSON.stringify(p)); return true; } catch (_) { return false; }
}
function bumpSay() {
  try {
    const pr = readVerbsProgress();
    pr.say = (Number(pr.say) || 0) + 1;
    saveProgress(pr);
  } catch (_) {}
}

// ---------- 도우미 ----------
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function pickMean(verb) {
  const m = (verb && verb.mean) || {};
  const lg = getLang();
  return m[lg] || m.en || m.ko || '';
}
function normEn(s) {
  return String(s || '').toLowerCase().replace(/[^a-z]/g, '');
}
function levDist(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}
function matchSay(heard, target) {
  const h = normEn(heard), g = normEn(target);
  if (!h) return false;
  if (h.includes(g)) return true;
  if (g.includes(h) && h.length >= Math.max(2, g.length - 1)) return true;
  const d = levDist(h, g);
  if (1 - d / Math.max(h.length, g.length, 1) >= 0.6) return true;
  // 앞부분만 맞아도 격려 통과 (wake up → wake, brush → brush my teeth 등)
  if (g.length >= 3 && h.startsWith(g.slice(0, Math.max(2, g.length - 1)))) return true;
  return false;
}

// =====================================================================
export function mountVerbs(root, { rerender, query = {} } = {}) {
  let cancelled = false;
  let data = null;
  let packs = [];
  let engine = null, avatar = null;
  let recog = null, listening = false;
  let idleTimer = 0, sayTimer = 0;
  let stepTimers = [];

  const state = {
    view: 'select',            // select | play | done
    pack: null,
    queue: [],                 // [{ verb, repeat }]
    qi: 0,
    step: 1,
    current: null,
    busy: false,
    stepDone: false,
    slotIdx: 0,
    tiles: [],
    sayTries: 0,
    missedIds: new Set(),
    sessionDone: new Set(),
  };

  function later(fn, ms) {
    const id = setTimeout(() => { if (!cancelled) fn(); }, ms);
    stepTimers.push(id);
    return id;
  }
  function clearStepTimers() { stepTimers.forEach(clearTimeout); stepTimers = []; }
  function clearIdle() { if (idleTimer) { clearTimeout(idleTimer); idleTimer = 0; } }

  // ---------- 첫 골격 ----------
  root.innerHTML = `
  ${header('verbs')}
  <div class="wrap vb-wrap">
    <section id="vb-select" class="vb-select">
      <div class="vb-loading"><span class="vb-loading-emoji" aria-hidden="true">🎬</span><p>${esc(t('vb.loading'))}</p></div>
    </section>
    <section id="vb-play" class="vb-play" hidden></section>
  </div>
  ${footer()}`;
  bindHeader(root, { rerender });
  bindSource(root);
  root.querySelector('#vb-play').addEventListener('pointerdown', () => armIdleHint(), true);

  // ---------- 로딩 ----------
  (async () => {
    try {
      data = await loadVerbsData();
      if (cancelled) return;
      packs = data.packs;
      renderSelect();
      const wantPack = Number(query.pack);
      if (wantPack && packs.some((p) => p.id === wantPack) && wantPack <= readVerbsProgress().unlocked) startPack(wantPack);
    } catch (e) {
      if (cancelled) return;
      console.warn('[verbs] load failed', e);
      const sel = root.querySelector('#vb-select');
      if (sel) {
        sel.innerHTML = `<div class="vb-error"><span aria-hidden="true">😢</span><p>${esc(t('vb.loadError'))}</p><button type="button" class="btn btn-gold" id="vb-retry">${esc(t('vb.retry'))}</button></div>`;
        sel.querySelector('#vb-retry')?.addEventListener('click', () => { location.reload(); });
      }
    }
  })();

  // =========================================================
  // 팩 선택 화면
  // =========================================================
  function renderSelect() {
    state.view = 'select';
    leavePlay();
    const sel = root.querySelector('#vb-select');
    const play = root.querySelector('#vb-play');
    if (play) { play.hidden = true; play.innerHTML = ''; }
    if (sel) sel.hidden = false;
    if (!sel) return;
    const pr = readVerbsProgress();
    const totalVerbs = packs.reduce((n, p) => n + ((p.verbs || []).length), 0);
    const cards = packs.map((p) => {
      const unlocked = Number(p.id) <= pr.unlocked;
      const verbs = p.verbs || [];
      const doneIds = verbs.filter((v) => (pr.verbs[p.id] || []).includes(v.id)).length;
      const completed = pr.completed[p.id] != null;
      const emojis = verbs.map((v) => `<span class="vb-mini-em" aria-hidden="true">${esc(v.emoji || '🎬')}</span>`).join('');
      return `
      <button type="button" class="vb-pack-card ${unlocked ? 'unlocked' : 'locked'}${completed ? ' done' : ''}" data-pack="${p.id}" data-testid="vb-pack-${p.id}" data-unlocked="${unlocked ? '1' : '0'}" ${unlocked ? '' : 'aria-disabled="true"'} style="--vb-accent:${esc(p.color || '#f5a524')}">
        <span class="vb-pack-top">
          <span class="vb-pack-emoji" aria-hidden="true">${esc(p.emoji || '📦')}</span>
          <span class="vb-pack-no">${esc(t('vb.packLabel', { n: p.id }))}</span>
          <span class="vb-pack-flag" aria-hidden="true">${completed ? '🏆' : (unlocked ? '' : '🔒')}</span>
        </span>
        <b class="vb-pack-title">${esc(pick(p.title))}</b>
        <span class="vb-pack-sub">${esc(pick(p.subtitle))}</span>
        <span class="vb-pack-verbs">${unlocked ? emojis : '<span class="vb-pack-q">? ? ? ? ? ?</span>'}</span>
        <span class="vb-pack-foot">
          ${unlocked
            ? `<span class="vb-pack-done">${esc(t('vb.packProgress', { done: doneIds, total: verbs.length }))}</span>
               <span class="vb-pack-go">${esc(completed ? t('vb.replayPack') : t('vb.start'))}</span>`
            : `<span class="vb-pack-lockmsg">${esc(t('vb.locked'))} · ${esc(t('vb.lockedHint'))}</span>`}
        </span>
      </button>`;
    }).join('');
    const nextPack = packs.find((p) => p.id === pr.unlocked);
    const statusTxt = nextPack ? `${t('vb.packLabel', { n: nextPack.id })} · ${pick(nextPack.title)}` : t('vb.allClear');
    sel.innerHTML = `
      <div class="vb-select-head">
        <a class="vb-back-home" href="#/">${esc(t('vb.backHome'))}</a>
        <span class="vb-badge">${esc(t('vb.homeBadge'))}</span>
        <h1>${esc(t('vb.homeTitle'))}</h1>
        <p class="vb-lead">${esc(t('vb.packsSub'))}</p>
        <div class="vb-flow" aria-hidden="true"><span>👀👂</span><i>→</i><span>👆</span><i>→</i><span>🧩</span><i>→</i><span>🎤</span></div>
        <div class="vb-select-meta">
          <span class="vb-meta-chip">🎯 ${esc(t('vb.verbsN', { n: totalVerbs }))}</span>
          <span class="vb-meta-chip">${esc(statusTxt)}</span>
          <span class="vb-meta-chip">${esc(t('vb.practiceCount', { n: pr.say || 0 }))}</span>
        </div>
      </div>
      <div class="vb-pack-grid" data-testid="vb-pack-grid">${cards}</div>
      <div class="vb-select-foot">
        <a class="vb-study-link" href="${esc(lessonUrl('a1'))}" target="_blank" rel="noopener" data-testid="vb-study-link">${esc(t('vb.studyMore'))}</a>
      </div>`;
    sel.querySelectorAll('.vb-pack-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.pack);
        const p = packs.find((x) => x.id === id);
        if (!p) return;
        if (id > readVerbsProgress().unlocked) {
          try { sfx.sfxWrong(); } catch (_) {}
          toast(t('vb.lockedHint'));
          btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
          return;
        }
        try { sfx.sfxTap(); } catch (_) {}
        startPack(id);
      });
    });
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  // =========================================================
  // 3D 무대 (제자리 · 걷기 없음 · WebGL 실패 시 2D 폴백)
  // =========================================================
  function disposeStage() {
    try { if (avatar) avatar.stop(); } catch (_) {}
    avatar = null;
    try { if (engine) engine.dispose(); } catch (_) {}
    engine = null;
    root.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
  }

  function buildStage() {
    const stage = root.querySelector('#vb-stage');
    if (!stage) return;
    stage.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
    stage.classList.remove('vb-2d');
    const host = document.createElement('div');
    host.className = 'vb-canvas-host';
    stage.prepend(host);
    try {
      engine = createEngine(host);
      engine.scene.background = new THREE.Color('#e8f2ff');
      if (engine.scene.fog) engine.scene.fog.color.set('#dfeeff');
      engine.camera.fov = 38;
      engine.camera.updateProjectionMatrix();
      engine.camera.position.set(0, 1.06, 3.75);
      engine.camera.lookAt(0, 0.94, 0);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), new THREE.MeshStandardMaterial({ color: '#ffe2a8', roughness: 0.85 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = 0.002;
      engine.scene.add(floor);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.56, 48), new THREE.MeshBasicMaterial({ color: '#f5a524', side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005;
      engine.scene.add(ring);
      const spark = new THREE.PointLight('#fff3d0', 10, 9, 2);
      spark.position.set(0, 2.3, 2.3);
      engine.scene.add(spark);
      avatar = createAvatar({ shirt: '#2b6be6' });
      avatar.root.position.set(0, 0, 0);
      avatar.root.rotation.y = 0;
      engine.scene.add(avatar.root);
      engine.onUpdate((dt, tm) => { if (avatar) avatar.update(dt, tm); });
      root.querySelector('#vb-fallback')?.setAttribute('hidden', '');
      stage.classList.add('has-3d');
    } catch (e) {
      console.warn('[verbs] WebGL unavailable — 2D fallback', e && e.message);
      engine = null; avatar = null;
      host.remove();
      stage.classList.add('vb-2d');
      const fb = root.querySelector('#vb-fallback');
      if (fb) fb.hidden = false;
    }
  }

  function fallbackMotion(verb) {
    const em = root.querySelector('#vb-fallback-emoji');
    const fb = root.querySelector('#vb-fallback');
    if (!em || !fb) return;
    em.textContent = (verb && verb.emoji) || '🎉';
    fb.classList.remove('vb-fb-anim');
    void fb.offsetWidth;
    fb.classList.add('vb-fb-anim');
  }

  function playVerbMotion(verb, { voice = false } = {}) {
    if (!verb) return;
    if (avatar) avatar.playTemplate(verb.motionTemplate, verb.prop || 'none');
    else fallbackMotion(verb);
    if (voice) { try { speak(verb.en, { rate: 0.75 }); } catch (_) {} }
  }

  function burstConfetti() {
    const el = root.querySelector('#vb-confetti');
    if (!el) return;
    const colors = ['#ffcf5a', '#f5a524', '#2fd28c', '#60a5fa', '#ff6fa5', '#a78bfa'];
    el.innerHTML = '';
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('i');
      s.style.left = `${Math.random() * 100}%`;
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = `${Math.random() * 0.35}s`;
      s.style.setProperty('--vb-x', `${(Math.random() * 2 - 1) * 90}px`);
      el.appendChild(s);
    }
    later(() => {
      root.querySelectorAll('.vb-confetti').forEach((e2) => { e2.innerHTML = ''; });
    }, 2300);
  }

  function celebrateAvatar() {
    if (avatar) {
      avatar.playTemplate('HAPPY_LAUGH', 'none', { speed: 1.3 });
      later(() => { if (avatar) avatar.stop(); }, 1200);
    } else {
      fallbackMotion({ emoji: '🎉' });
    }
    burstConfetti();
  }

  // =========================================================
  // 팩 시작 · 진행
  // =========================================================
  function leavePlay() {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    state.busy = true;
    disposeStage();
  }

  function startPack(packId) {
    const pack = packs.find((p) => p.id === packId);
    if (!pack) return;
    if (packId > readVerbsProgress().unlocked) return;
    leavePlay();
    state.view = 'play';
    state.pack = pack;
    state.queue = (pack.verbs || []).map((v) => ({ verb: v, repeat: false }));
    state.qi = 0;
    state.step = 1;
    state.current = null;
    state.busy = false;
    state.stepDone = false;
    state.sayTries = 0;
    state.missedIds = new Set();
    state.sessionDone = new Set();
    state.completedIds = new Set(readVerbsProgress().verbs[packId] || []);

    const sel = root.querySelector('#vb-select');
    const play = root.querySelector('#vb-play');
    sel.hidden = true;
    play.hidden = false;
    play.innerHTML = `
      <div class="vb-top">
        <button type="button" class="vb-exit" id="vb-exit" data-testid="vb-exit">${esc(t('vb.exit'))}</button>
        <div class="vb-top-mid">
          <span class="vb-pack-chip" style="--vb-accent:${esc(pack.color || '#f5a524')}">${esc(pack.emoji || '📦')} ${esc(t('vb.packLabel', { n: pack.id }))} ${esc(pick(pack.title))}</span>
          <span class="vb-count" id="vb-count" data-testid="vb-count"></span>
        </div>
        <div class="vb-step-dots" id="vb-step-dots" aria-hidden="true"><i data-s="1"></i><i data-s="2"></i><i data-s="3"></i><i data-s="4"></i></div>
      </div>
      <div class="vb-grid">
        <div class="vb-stage-col">
          <div class="vb-stage" id="vb-stage" data-testid="vb-stage">
            <div class="vb-word" id="vb-word" data-testid="vb-word">
              <span class="vb-word-emoji" id="vb-word-emoji" aria-hidden="true">🎬</span>
              <b class="vb-word-en" id="vb-word-en"></b>
              <span class="vb-word-ipa" id="vb-word-ipa"></span>
              <span class="vb-word-mean" id="vb-word-mean"></span>
            </div>
            <div class="vb-repeat-badge" id="vb-repeat-badge" data-testid="vb-repeat-badge" hidden>${esc(t('vb.repeatBadge'))}</div>
            <div class="vb-fallback" id="vb-fallback" hidden><span class="vb-fallback-emoji" id="vb-fallback-emoji">🎬</span></div>
            <div class="vb-confetti" id="vb-confetti" aria-hidden="true"></div>
          </div>
        </div>
        <div class="vb-side-col">
          <div class="vb-hint" id="vb-hint" data-testid="vb-hint"></div>
          <div class="vb-panel" id="vb-panel" data-testid="vb-panel"></div>
          <div class="vb-status" id="vb-status" data-testid="vb-status" aria-live="polite"></div>
        </div>
      </div>`;
    play.querySelector('#vb-exit').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} renderSelect(); });
    buildStage();
    showEntry(0);
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  function showEntry(i) {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    state.qi = i;
    if (i >= state.queue.length) { finishPack(); return; }
    state.current = state.queue[i];
    state.busy = false;
    state.stepDone = false;
    state.sayTries = 0;
    const cur = state.current;
    const verb = cur.verb;
    const qEmoji = root.querySelector('#vb-word-emoji');
    const qIpa = root.querySelector('#vb-word-ipa');
    const qMean = root.querySelector('#vb-word-mean');
    const qEn = root.querySelector('#vb-word-en');
    if (qEmoji) qEmoji.textContent = verb.emoji || '🎬';
    if (qEn) qEn.textContent = verb.en;
    if (qIpa) qIpa.textContent = verb.ipa || '';
    if (qMean) qMean.textContent = pickMean(verb);
    const badge = root.querySelector('#vb-repeat-badge');
    if (badge) badge.hidden = !cur.repeat;
    const count = root.querySelector('#vb-count');
    if (count) {
      const total = (state.pack.verbs || []).length;
      const done = Math.min(total, state.sessionDone.size);
      count.textContent = `${done} / ${total}`;
    }
    setStatus('', '');
    renderStep1();
  }

  function setWord(mode) {
    const w = root.querySelector('#vb-word');
    if (w) w.classList.toggle('quiz', mode !== 'full');
  }

  function setStepChrome(step, hintTxt) {
    state.step = step;
    const hint = root.querySelector('#vb-hint');
    if (hint) hint.textContent = hintTxt;
    root.querySelectorAll('#vb-step-dots i').forEach((el) => {
      const s = Number(el.dataset.s);
      el.classList.toggle('on', s <= step);
      el.classList.toggle('cur', s === step);
    });
    setStatus('', '');
  }

  function setStatus(text, cls) {
    const el = root.querySelector('#vb-status');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'vb-status' + (cls ? ' ' + cls : '');
  }

  function goStep(n) {
    if (cancelled) return;
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    state.busy = false;
    state.stepDone = false;
    if (n === 1) renderStep1();
    else if (n === 2) renderStep2();
    else if (n === 3) renderStep3();
    else if (n === 4) renderStep4();
  }

  // ---------- ① 👀 보고 👂 들어요 ----------
  function renderStep1() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('full');
    setStepChrome(1, t('vb.step1'));
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <button type="button" class="vb-mini-btn" id="vb-replay" data-testid="vb-replay">${esc(t('vb.replayMotion'))}</button>
      <button type="button" class="vb-big-btn vb-glow" id="vb-next" data-testid="vb-next">${esc(t('vb.next'))}</button>`;
    panel.querySelector('#vb-next').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} goStep(2); });
    panel.querySelector('#vb-replay').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playVerbMotion(verb, { voice: true }); });
    playVerbMotion(verb, { voice: true });
    armIdleHint();
  }

  // ---------- ② 👀 보고 👆 골라요 ----------
  function renderStep2() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('quiz');
    setStepChrome(2, t('vb.step2'));
    const wrongs = (verb.distractors || []).filter((d) => d !== verb.en).slice(0, 2);
    const choices = shuffle([verb.en, ...wrongs]);
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <div class="vb-picks" role="group" aria-label="${esc(t('vb.step2'))}">
        ${choices.map((c) => `<button type="button" class="vb-pick" data-en="${esc(c)}" data-testid="vb-chip">${esc(c)}</button>`).join('')}
      </div>
      <button type="button" class="vb-mini-btn" id="vb-replay" data-testid="vb-replay">${esc(t('vb.replayMotion'))}</button>`;
    panel.querySelectorAll('.vb-pick').forEach((chip) => chip.addEventListener('click', () => onPick(chip)));
    panel.querySelector('#vb-replay').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playVerbMotion(verb); });
    playVerbMotion(verb); // 소리 없이 동작만 다시 보여 줌
    armIdleHint();
  }

  function onPick(chip) {
    if (state.step !== 2 || state.busy || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    const chips = [...root.querySelectorAll('#vb-panel .vb-pick')];
    if (chip.dataset.en === verb.en) {
      state.stepDone = true; state.busy = true;
      clearIdle();
      chips.forEach((c) => { c.disabled = true; });
      chip.classList.add('correct');
      try { sfx.sfxCorrect(); } catch (_) {}
      setStatus(t('vb.correct'), 'ok');
      celebrateAvatar();
      try { speak(verb.en, { rate: 0.75 }); } catch (_) {}
      later(() => { if (state.step === 2 && state.stepDone) goStep(3); }, 1250);
      return;
    }
    // 오답 → 정답 칩을 빛나게 (혼내지 않는 힌트) · 틀린 동사는 팩 끝에서 한 번 더
    state.missedIds.add(verb.id);
    chip.classList.remove('wrong'); void chip.offsetWidth; chip.classList.add('wrong');
    try { sfx.sfxWrong(); } catch (_) {}
    setStatus(t('vb.wrongPick'), 'no');
    const right = chips.find((c) => c.dataset.en === verb.en);
    if (right) right.classList.add('hint-glow');
    armIdleHint();
  }

  // ---------- ③ 🧩 눌러서 순서대로 만들어요 (글자 블록 조립) ----------
  function renderStep3() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('quiz');
    setStepChrome(3, t('vb.step3'));
    const letters = verb.letters || [];
    const dist = verb.blockDistractors || [];
    state.slotIdx = 0;
    state.tiles = shuffle([
      ...letters.map((s, i) => ({ id: 's' + i, text: s, ok: true })),
      ...dist.map((s, i) => ({ id: 'd' + i, text: s, ok: false })),
    ]);
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <div class="vb-slots" id="vb-slots" data-testid="vb-slots">
        ${letters.map((s, i) => `<span class="vb-slot${i === 0 ? ' active' : ''}${verb.breakAfter && i === verb.breakAfter ? ' brk' : ''}" data-i="${i}" data-testid="vb-slot"></span>`).join('')}
      </div>
      <div class="vb-tiles" id="vb-tiles">
        ${state.tiles.map((tl, i) => `<button type="button" class="vb-tile" data-ti="${i}" data-testid="vb-tile">${esc(tl.text)}</button>`).join('')}
      </div>
      <div class="vb-next-row" id="vb-next-row"></div>
      <button type="button" class="vb-mini-btn" id="vb-replay" data-testid="vb-replay">${esc(t('vb.replayMotion'))}</button>`;
    panel.querySelectorAll('.vb-tile').forEach((btn) => btn.addEventListener('click', () => onTile(btn)));
    panel.querySelector('#vb-replay').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playVerbMotion(verb); });
    playVerbMotion(verb); // 동작을 보고 블록을 조립
    armIdleHint();
  }

  function onTile(btn) {
    if (state.step !== 3 || state.busy || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    const letters = verb.letters || [];
    const tile = state.tiles[Number(btn.dataset.ti)];
    if (!tile || btn.disabled) return;
    const need = letters[state.slotIdx];
    const slot = root.querySelector(`#vb-slots .vb-slot[data-i="${state.slotIdx}"]`);
    if (tile.text === need) {
      clearIdle();
      btn.disabled = true; btn.classList.add('used');
      if (slot) { slot.textContent = tile.text; slot.classList.add('filled'); slot.classList.remove('active', 'hint-glow'); }
      state.slotIdx += 1;
      try { sfx.sfxTap(); } catch (_) {}
      root.querySelectorAll('#vb-tiles .hint-glow').forEach((b) => b.classList.remove('hint-glow'));
      root.querySelectorAll('#vb-slots .hint-glow').forEach((s) => s.classList.remove('hint-glow'));
      const nextSlot = root.querySelector(`#vb-slots .vb-slot[data-i="${state.slotIdx}"]`);
      if (nextSlot) nextSlot.classList.add('active');
      if (state.slotIdx >= letters.length) {
        state.stepDone = true; state.busy = true;
        try { sfx.sfxCorrect(); } catch (_) {}
        setStatus(t('vb.blockDone'), 'ok');
        celebrateAvatar();
        try { speak(verb.en, { rate: 0.75 }); } catch (_) {}
        const row = root.querySelector('#vb-next-row');
        if (row) row.innerHTML = `<button type="button" class="vb-big-btn vb-glow" id="vb-next" data-testid="vb-next">${esc(t('vb.next'))}</button>`;
        root.querySelector('#vb-next')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} goStep(4); });
        later(() => { if (state.step === 3 && state.stepDone) goStep(4); }, 3200);
        return;
      }
      armIdleHint();
      return;
    }
    // 틀린 블록 → 슬롯 흔들림 + 맞는 블록 자동 발광
    state.missedIds.add(verb.id);
    btn.classList.remove('wrong'); void btn.offsetWidth; btn.classList.add('wrong');
    if (slot) { slot.classList.remove('shake'); void slot.offsetWidth; slot.classList.add('shake'); }
    try { sfx.sfxWrong(); } catch (_) {}
    setStatus(t('vb.blockWrong'), 'no');
    const allTiles = [...root.querySelectorAll('#vb-tiles .vb-tile')];
    const right = allTiles.find((b) => !b.disabled && b.textContent === need);
    allTiles.forEach((b) => b.classList.remove('hint-glow'));
    if (right) right.classList.add('hint-glow');
    armIdleHint();
  }

  // ---------- ④ 🎤 듣고 따라 말해요 (0.75x 쉐도우) ----------
  function renderStep4() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('full');
    setStepChrome(4, t('vb.step4'));
    state.sayTries = 0;
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <button type="button" class="vb-big-btn vb-glow vb-mic-btn" id="vb-mic" data-testid="vb-mic">${esc(t('vb.mic'))}</button>
      <button type="button" class="vb-mini-btn" id="vb-listen" data-testid="vb-listen">${esc(t('vb.listen'))}</button>
      <button type="button" class="vb-big-btn vb-glow vb-skip-btn" id="vb-skip" data-testid="vb-skip" hidden>${esc(t('vb.saySkip'))}</button>`;
    panel.querySelector('#vb-mic').addEventListener('click', startSay);
    panel.querySelector('#vb-listen').addEventListener('click', () => {
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(verb.en, { rate: 0.75 }); } catch (_) {}
    });
    panel.querySelector('#vb-skip').addEventListener('click', skipSay);
    if (!SR) {
      panel.querySelector('#vb-mic').hidden = true;
      panel.querySelector('#vb-skip').hidden = false;
      setStatus(t('vb.sayNoSpeech'), 'no');
    }
    try { speak(verb.en, { rate: 0.75 }); } catch (_) {}
    armIdleHint();
  }

  function stopRecog() {
    if (sayTimer) { clearTimeout(sayTimer); sayTimer = 0; }
    if (recog) { try { recog.abort ? recog.abort() : recog.stop(); } catch (_) {} }
    recog = null; listening = false;
    setMicListening(false);
  }
  function setMicListening(on) {
    const mb = root.querySelector('#vb-mic');
    if (!mb) return;
    mb.classList.toggle('listening', !!on);
    mb.textContent = on ? t('vb.micListening') : t('vb.mic');
  }
  function showSkip() {
    const sk = root.querySelector('#vb-skip');
    if (!sk) return;
    sk.hidden = false;
    try { sk.scrollIntoView({ block: 'nearest' }); } catch (_) {}
  }
  function sayAttemptFail(heard) {
    if (state.step !== 4 || state.stepDone) return;
    try { bumpSay(); } catch (_) {}
    state.sayTries += 1;
    try { sfx.sfxWrong(); } catch (_) {}
    setStatus(heard ? `${t('vb.sayHeard', { s: heard })} · ${t('vb.sayTryAgain')}` : t('vb.sayTryAgain'), 'no');
    if (state.sayTries >= 2) showSkip();
    armIdleHint();
  }
  function startSay() {
    if (state.step !== 4 || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    if (!SR) { showSkip(); return; }
    if (listening) { stopRecog(); return; }
    stopSpeak();
    try {
      const r = new SR();
      r.lang = 'en-US';
      r.interimResults = true;
      r.maxAlternatives = 3;
      r.continuous = false;
      recog = r;
      r.onstart = () => { listening = true; setMicListening(true); };
      r.onresult = (ev) => {
        let finalText = '', interim = '';
        const alts = [];
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
          if (res.isFinal) finalText += (res[0] && res[0].transcript) || '';
          else if (res[0] && res[0].transcript) interim += res[0].transcript;
        }
        const st = root.querySelector('#vb-status');
        if (interim && st && !finalText) st.textContent = `🎤 ${interim}`;
        if (finalText) finishSay(finalText.trim(), alts);
      };
      r.onerror = (e) => {
        const code = e && e.error;
        const wasListening = listening;
        stopRecog();
        if (state.step !== 4 || state.stepDone) return;
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture' || code === 'language-not-supported') {
          setStatus(t('vb.sayNoSpeech'), 'no');
          showSkip();
          return;
        }
        if (code === 'network') {
          // 헤드리스·오프라인 등 음성 인식 서비스 없음 → 막지 않고 듣고 넘어가기 제공
          setStatus(t('vb.sayNoSpeech'), 'no');
          showSkip();
          return;
        }
        if (code === 'no-speech' || wasListening || code === 'aborted') sayAttemptFail('');
      };
      r.onend = () => { if (listening) { listening = false; recog = null; setMicListening(false); } };
      listening = true;
      setMicListening(true);
      r.start();
      if (sayTimer) clearTimeout(sayTimer);
      sayTimer = setTimeout(() => {
        if (listening && recog === r) { stopRecog(); if (state.step === 4 && !state.stepDone) sayAttemptFail(''); }
      }, 8000);
    } catch (e) {
      stopRecog();
      setStatus(t('vb.sayNoSpeech'), 'no');
      showSkip();
    }
  }
  function finishSay(said, alts = []) {
    if (state.step !== 4 || state.stepDone) return;
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    const list = [said, ...(Array.isArray(alts) ? alts : [])].filter(Boolean);
    const ok = list.some((s) => matchSay(s, verb.en));
    if (sayTimer) { clearTimeout(sayTimer); sayTimer = 0; }
    if (recog) { try { recog.abort ? recog.abort() : recog.stop(); } catch (_) {} }
    recog = null; listening = false;
    setMicListening(false);
    if (!ok) { sayAttemptFail(said); return; }
    // 통과!
    state.stepDone = true; state.busy = true;
    clearIdle();
    try { bumpSay(); } catch (_) {}
    try { sfx.sfxCorrect(); } catch (_) {}
    setStatus(`${t('vb.sayHeard', { s: said })} · ${t('vb.sayPass')}`, 'ok');
    celebrateAvatar();
    later(() => { playVerbMotion(verb, { voice: true }); }, 700);
    later(() => { if (state.step === 4 && state.stepDone) completeCurrentVerb(); }, 1700);
  }
  function skipSay() {
    if (state.step !== 4 || state.stepDone) return;
    state.stepDone = true; state.busy = true;
    clearIdle(); clearStepTimers(); stopRecog(); stopSpeak();
    try { sfx.sfxTap(); } catch (_) {}
    try { bumpSay(); } catch (_) {}
    setStatus(t('vb.sayPass'), 'ok');
    celebrateAvatar();
    later(() => completeCurrentVerb(), 950);
  }

  // ---------- 4초 멈춤 도우미 (빛나는 힌트) ----------
  function armIdleHint() {
    clearIdle();
    if (cancelled || state.view !== 'play' || state.stepDone || state.busy) return;
    idleTimer = setTimeout(() => {
      idleTimer = 0;
      if (cancelled || state.view !== 'play' || state.stepDone || state.busy) return;
      const cur = state.current;
      if (!cur) return;
      const verb = cur.verb;
      if (state.step === 1) {
        playVerbMotion(verb, { voice: true });
      } else if (state.step === 2) {
        const chip = [...root.querySelectorAll('#vb-panel .vb-pick')].find((c) => c.dataset.en === verb.en && !c.disabled);
        if (chip) chip.classList.add('hint-glow');
        playVerbMotion(verb);
      } else if (state.step === 3) {
        const need = (verb.letters || [])[state.slotIdx];
        const tiles = [...root.querySelectorAll('#vb-panel .vb-tile')];
        const right = tiles.find((b) => !b.disabled && b.textContent === need);
        tiles.forEach((b) => b.classList.remove('hint-glow'));
        if (right) right.classList.add('hint-glow');
        // 다음에 눌러야 할 빈 칸도 더 밝게 빛나게 (막힌 학생 도우미)
        const slot = root.querySelector(`#vb-slots .vb-slot[data-i="${state.slotIdx}"]`);
        if (slot) slot.classList.add('hint-glow');
        playVerbMotion(verb);
      } else if (state.step === 4) {
        const mic = root.querySelector('#vb-mic');
        const sk = root.querySelector('#vb-skip');
        if (sk && !sk.hidden) sk.classList.add('hint-glow');
        else if (mic && !mic.hidden) mic.classList.add('hint-glow');
      }
    }, 4000);
  }

  // ---------- 동사 1개 완료 → 다음 ----------
  function completeCurrentVerb() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    state.sessionDone.add(verb.id);
    // 진행률 즉시 저장 (익명 · localStorage)
    const pr = readVerbsProgress();
    const arr = new Set(pr.verbs[state.pack.id] || []);
    arr.add(verb.id);
    pr.verbs[state.pack.id] = [...arr];
    saveProgress(pr);
    // 틀린 동사(오답 고르기·블록 오답)는 팩 끝에서 딱 한 번 더
    if (state.missedIds.has(verb.id) && !cur.repeat && !state.queue.some((q) => q.repeat && q.verb.id === verb.id)) {
      state.queue.push({ verb, repeat: true });
    }
    const next = state.qi + 1;
    if (next >= state.queue.length) finishPack();
    else showEntry(next);
  }

  // ---------- 팩 완료 · 다음 팩 열림 ----------
  function finishPack() {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    const pack = state.pack;
    const pr = readVerbsProgress();
    pr.completed[pack.id] = { at: new Date().toISOString(), count: (pack.verbs || []).length };
    pr.verbs[pack.id] = (pack.verbs || []).map((v) => v.id);
    pr.unlocked = Math.max(pr.unlocked, pack.id + 1);
    saveProgress(pr);
    state.view = 'done';
    disposeStage();
    renderDone(pack);
  }

  // ---------- 📤 팩 완료 → 친구에게 1탭 공유 (?from=share 유입 추적) ----------
  async function sharePack(pack) {
    if (!pack) return;
    const verbs = (pack.verbs || []).map((v) => v.en).filter(Boolean);
    const url = `${siteBase()}#/verbs?from=share`;
    const title = t('vb.shareTitle');
    const text = t('vb.shareText', { n: verbs.length, verbs: verbs.join(' · ') });
    try { sfx.sfxTap(); } catch (_) {}
    // ① 모바일: OS 기본 공유 시트(카톡·문자·SNS)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return; // 사용자가 공유 창을 닫음
        // 그 밖의 오류(차단·미지원 등)는 클립보드 복사로 이어서 처리
      }
    }
    // ② 데스크톱 등 미지원: 문구+링크 복사 + 토스트 안내
    const copied = await copyText(`${text} ${url}`);
    toast(copied ? t('vb.shareCopied') : url, copied ? 2600 : 4000);
  }

  function renderDone(pack) {
    const play = root.querySelector('#vb-play');
    if (!play) return;
    const nextPack = packs.find((p) => p.id === pack.id + 1);
    const missed = (pack.verbs || []).filter((v) => state.missedIds.has(v.id));
    const missedHtml = missed.length ? `
      <div class="vb-missed" data-testid="vb-missed">
        <b>${esc(t('vb.missedTitle'))}</b>
        <span class="vb-missed-chips">${missed.map((v) => `<span class="vb-missed-chip">${esc(v.emoji || '')} ${esc(v.en)} <i>${esc(pickMean(v))}</i></span>`).join('')}</span>
      </div>` : '';
    // 🔓 열린 자물쇠를 1.4배로 키워 한눈에 "열림"이 보이게 (삼성 🔓 글리프는 작으면 닫힌 자물쇠처럼 보임)
    const unlockRaw = nextPack ? t('vb.packUnlocked', { n: nextPack.id }) : '';
    const um = unlockRaw.match(/^(\S+)\s+(.+)$/);
    const unlockHtml = um ? `<span class="vb-unlock-ico" aria-hidden="true">${esc(um[1])}</span> ${esc(um[2])}` : esc(unlockRaw);
    play.innerHTML = `
      <div class="vb-done" data-testid="vb-done">
        <div class="vb-confetti vb-confetti-done" id="vb-confetti" aria-hidden="true"></div>
        <span class="vb-done-big" aria-hidden="true">🎉</span>
        <h2 data-testid="vb-done-title">${esc(t('vb.packDone', { n: pack.id }))}</h2>
        ${nextPack
          ? `<p class="vb-done-sub" data-testid="vb-unlock-msg">${unlockHtml} — ${esc(pick(nextPack.title))}</p>`
          : `<p class="vb-done-sub" data-testid="vb-unlock-msg">${esc(t('vb.packDoneAll'))}</p>`}
        <div class="vb-done-verbs">${(pack.verbs || []).map((v) => `<span class="vb-done-verb">${esc(v.emoji || '')} ${esc(v.en)}</span>`).join('')}</div>
        ${missedHtml}
        <div class="vb-done-actions">
          ${nextPack ? `<button type="button" class="vb-big-btn vb-glow" id="vb-start-next" data-testid="vb-start-next">${esc(t('vb.startNext', { n: nextPack.id }))}</button>` : ''}
          <button type="button" class="vb-big-btn vb-share-btn" id="vb-share" data-testid="vb-share">${esc(t('vb.share'))}</button>
          <button type="button" class="vb-big-btn vb-white" id="vb-done-packs" data-testid="vb-done-packs">${esc(t('vb.toPacks'))}</button>
          <a class="vb-study-link" href="${esc(lessonUrl('a1'))}" target="_blank" rel="noopener" data-testid="vb-study-link">${esc(t('vb.studyMore'))}</a>
        </div>
      </div>`;
    play.querySelector('#vb-start-next')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} startPack(nextPack.id); });
    play.querySelector('#vb-share')?.addEventListener('click', () => sharePack(pack));
    play.querySelector('#vb-done-packs')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} renderSelect(); });
    try { sfx.sfxFanfare(); } catch (_) {}
    burstConfetti();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  // ---------- QA·개발용 훅 ----------
  window.__ygVerbs = {
    get state() { return state; },
    get data() { return data; },
    get avatar() { return avatar; },
    get engine() { return engine; },
    get progress() { return readVerbsProgress(); },
    current() { return state.current && state.current.verb; },
    startPack, goStep, skipSay, completeCurrentVerb, renderSelect, sharePack,
    resetProgress() { resetVerbsProgress(); if (state.view === 'select') renderSelect(); },
    matchSay,
  };

  // ---------- 정리 ----------
  return () => {
    cancelled = true;
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    disposeStage();
    try { delete window.__ygVerbs; } catch (_) { window.__ygVerbs = null; }
  };
}
