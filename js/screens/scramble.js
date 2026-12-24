// 영고학원 3D 영어 방탈출 — 🧩 영어 문장 나열 (Sentence Scramble · Lv 1 기초 → 무한 확장형 JSON)
//
// · 초1도 드래그·타이핑 0! 큰 단어 블록을 순서대로 "톡톡" 누르면 위 빈칸에 차고, 채워진 칸을 다시 누르면 돌아옵니다.
// · 레벨 카드: js/data/sentence-scramble.json 의 sentences[].level 을 읽어 자동 생성 (Lv 6~10·무한 확장 — JSON 한 줄 추가)
// · 2회 틀림 막힘 방지 규칙:
//     1회 틀림 → 힌트 1줄 자동 공개(첫 단어 반짝 + He/She -s/-es 규칙 색깔 표시) + 아바타 oops 표정
//     2회 틀림 → 정답 공개 + 0.75x 듣기 + [👉 따라 누르고 다음으로] (오답 복습 자동 저장)
// · 🎤 2회 반복 따라 읽기 (20261222-speak1): 조립 성공(또는 정답 따라 누르기 통과) 직후 → 큰 문장 + 🔊 듣기 / 🐢 0.75x + [🎤 따라 읽기] 2회
//     · 진행 점 ○ ○ → ● ○ → ● ● (0/2 → 1/2 → 2/2) · 1회차 성공 아바타 happy ^ ^ + "한 번 더 읽어 보세요! (1 / 2)"
//     · 2회차 성공 happy 폴짝 + 폭죽 + "🎉 2번 완주! 정말 잘했어요!" → 0.8초 뒤(또는 [다음 문장 →]) 다음 문장
//     · 틀리면 speechDiff 색깔 교정 카드 + "조금만 더! 다시 읽어 보세요!" · 2회 실패/마이크 미지원 → [🐢 0.75x 듣고 넘어가기] 폴백 · 하단 [이번엔 건너뛰기 →]
// · 듣기: 영고 성우 TTS(en-US-JennyNeural, 0원) → 실패 시 Web Speech 폴백. 🔊 듣기 / 🐢 0.75x 천천히 듣기
// · 완료 화면: 점수 · 정확도 · [📤 친구에게 공유하기](?from=share#/scramble) · 📚 내 공부 이력 · 🧱 영어 문장 만들기 웹진
// · 진행도: localStorage yg3d_scramble_progress_v1 (레벨 완료 · 문장별 첫 시도/힌트/정답 확인 · 다시 볼 문장)
// · 7개국어(EN 화면 UI 한글 누출 0 — 한국어 뜻은 한국어 화면의 학습 보조 설명으로만 표시)
import { t, pick, getLang, esc } from '../core/i18n.js';
import { header, bindHeader, footer, bindSource } from './common.js';
import { createEngine, THREE } from '../three/engine.js';
import { createAvatar, AVATAR_LOOKS } from '../three/avatar.js?v=20261224-userblock1';
import { speak, stopSpeak } from '../core/tts.js?v=20261224-userblock1';
import * as sfx from '../core/sfx.js';
import { readLookPref, speechDiff } from '../core/verbs-habit.js?v=20261224-userblock1';
import { focusIdsFromQuery, loadFocusVerbs, rankFocusSentences } from '../core/loop-focus.js?v=20261224-userblock1';
import { STUDY_DASHBOARD_URL, SENTENCE_GUIDE_URL } from '../data/study-links.js?v=20261224-userblock1';
import { toast, copyText, siteBase } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';

const V = '20261222-loop1';
const DATA_URL = new URL('../data/sentence-scramble.json', import.meta.url).href;
const K_PROGRESS = 'yg3d_scramble_progress_v1';

// mean 배열 순서: [ko, ja, zh, vi, id, es] — EN 화면에는 뜻을 표시하지 않고 영어 안내 문구를 보여 줍니다 (한글 누출 0)
const MEAN_IDX = { ko: 0, ja: 1, zh: 2, vi: 3, id: 4, es: 5 };
const TENSE_KEY = {
  present: 'sc.tense.present', past: 'sc.tense.past', future: 'sc.tense.future',
  question: 'sc.tense.question', request: 'sc.tense.request',
};
const TENSES = Object.keys(TENSE_KEY);
export function normalizeTense(tn) { return TENSES.includes(tn) ? tn : 'present'; }

// ---------- 🎤 따라 읽기 발화 매칭 (동사 챌린지와 같은 관대한 규칙 — 초1도 격려 통과) ----------
function normEn(s) { return String(s || '').toLowerCase().replace(/[^a-z]/g, ''); }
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
export function matchSentenceSay(heard, target) {
  const h = normEn(heard), g = normEn(target);
  if (!h) return false;
  if (h.includes(g)) return true;
  if (g.includes(h) && h.length >= Math.max(2, g.length - 1)) return true;
  const d = levDist(h, g);
  if (1 - d / Math.max(h.length, g.length, 1) >= 0.6) return true;
  if (g.length >= 3 && h.startsWith(g.slice(0, Math.max(2, g.length - 1)))) return true;
  return false;
}

// ---------- 데이터 로드 (sentence-scramble.json · 무한 확장형) ----------
let _dataCache = null;
export async function loadScrambleData() {
  if (_dataCache) return _dataCache;
  const res = await fetch(`${DATA_URL}?v=${V}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error('scramble_json_' + res.status);
  const data = await res.json();
  if (!data || !Array.isArray(data.sentences)) throw new Error('scramble_json_invalid');
  data.sentences = data.sentences.filter((s) => s && s.id && Array.isArray(s.words) && s.words.length > 0);
  _dataCache = data;
  return data;
}

// 레벨 목록은 sentences[].level 에서 자동 생성 — JSON 에 새 level 번호를 넣으면 카드가 저절로 생깁니다.
export function buildScrambleLevels(data) {
  const metaBy = {};
  ((data && data.levels) || []).forEach((l) => { metaBy[Number(l.level)] = l; });
  const sentences = (data && data.sentences) || [];
  const nums = [...new Set(sentences.map((s) => Number(s.level)).filter((n) => n > 0))].sort((a, b) => a - b);
  return nums.map((n) => {
    const meta = metaBy[n] || {};
    return {
      level: n,
      emoji: meta.emoji || '🧩',
      color: meta.color || '#38bdf8',
      title: Array.isArray(meta.title) ? meta.title : null,
      subtitle: Array.isArray(meta.subtitle) ? meta.subtitle : null,
      sentences: sentences.filter((s) => Number(s.level) === n),
    };
  });
}
export function scrambleLevelTitle(lv) {
  if (lv && typeof lv.title === 'string' && lv.title) return lv.title;
  return lv && Array.isArray(lv.title) ? pick(lv.title) : (lv ? t('sc.levelDefaultTitle') : '');
}
export function scrambleLevelSub(lv) {
  if (lv && typeof lv.subtitle === 'string' && lv.subtitle) return lv.subtitle;
  return lv && Array.isArray(lv.subtitle) ? pick(lv.subtitle) : t('sc.levelDefaultSub');
}
// 현재 언어의 뜻 설명 (EN 화면은 '' — 한국어 뜻 누출 금지)
export function scrambleMeaning(sentence) {
  if (!sentence) return '';
  const lg = getLang();
  if (lg === 'en') return '';
  const idx = MEAN_IDX[lg];
  if (Array.isArray(sentence.mean) && sentence.mean[idx] != null && sentence.mean[idx] !== '') return sentence.mean[idx];
  return lg === 'ko' ? (sentence.ko || '') : '';
}

// ---------- 진행도 저장 (익명 · localStorage) ----------
export function emptyScrambleProgress() {
  return { v: 1, levelDone: {}, sentences: {}, review: [], stats: { plays: 0 }, lastLevel: 0 };
}
function ls() { try { return (typeof localStorage !== 'undefined') ? localStorage : null; } catch (_) { return null; } }
export function readScrambleProgress() {
  const s = ls(); const base = emptyScrambleProgress();
  if (!s) return base;
  try {
    const o = JSON.parse(s.getItem(K_PROGRESS) || '{}') || {};
    if (o.levelDone && typeof o.levelDone === 'object') base.levelDone = o.levelDone;
    if (o.sentences && typeof o.sentences === 'object') base.sentences = o.sentences;
    if (Array.isArray(o.review)) base.review = o.review.filter((r) => r && r.id).slice(0, 60);
    if (o.stats && typeof o.stats === 'object') base.stats = { plays: Math.max(0, Number(o.stats.plays) || 0) };
    base.lastLevel = Math.max(0, Number(o.lastLevel) || 0);
    return base;
  } catch (_) { return base; }
}
export function resetScrambleProgress() {
  const s = ls(); if (!s) return;
  try { s.removeItem(K_PROGRESS); } catch (_) {}
}
function saveScrambleProgress(p) {
  const s = ls(); if (!s) return false;
  try { s.setItem(K_PROGRESS, JSON.stringify(p)); return true; } catch (_) { return false; }
}

// ---------- 도우미 ----------
function hashStr(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function seededShuffle(arr, seed) {
  const a = arr.slice();
  let x = (seed >>> 0) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x = (Math.imul(x, 1664525) + 1013904223) >>> 0;
    const j = x % (i + 1);
    const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}
export function shareScrambleUrl(base) {
  const b = String(base || '').replace(/[?#].*$/, '');
  return `${b}?from=share#/scramble`;
}

// =====================================================================
// 화면
// =====================================================================
export function mountScramble(root, { rerender, query = {} } = {}) {
  let cancelled = false;
  let data = null;
  let levels = [];
  let engine = null, avatar = null, stageFloor = null, stageRing = null, stageSpark = null;
  let timers = [];
  let recog = null, listening = false, readTimer = 0, confettiTimer = 0;

  const state = {
    view: 'select',       // select | play | done
    level: null,
    queue: [],
    qi: 0,
    tiles: [],            // [{ tid:'w0', word, isAnswer:true }, ...distractors]
    slots: [],            // tid | null 길이 = words.length
    wrong: 0,
    hintOn: false,
    revealed: false,
    followed: 0,
    checked: false,
    busy: false,
    answered: 0,
    firstTry: 0,
    hintPass: 0,
    revealPass: 0,
    score: 0,
    sessionDone: [],
    missed: [],           // { id, en, mean, hintNeeded, revealed }
    look: readLookPref() || 'sky',
    // 🎤 2회 반복 따라 읽기 (20261222-speak1)
    readOn: false,
    readCount: 0,         // 성공 횟수 0..2
    readTries: 0,         // 실패 횟수 (2회 실패 → 0.75x 듣고 넘어가기 폴백)
    readCorr: null,       // { heard, target } 색깔 교정 카드
    readDone: false,      // 2회 완주
    readHeard: '',
    readNoMic: false,     // 마이크 미지원/거부
    readLeaving: false,
    // 🎯 20261222-loop1: 오늘의 3분 완료 → '방금 배운 동사로 문장 만들기' (?focus=put_on,...)
    focusOn: false,
    focusIds: [],
    focusVerbs: [],
    focusHits: {},        // { sentenceId: [verbId,...] }
  };

  function later(fn, ms) {
    const id = setTimeout(() => { if (!cancelled) fn(); }, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; if (confettiTimer) { clearTimeout(confettiTimer); confettiTimer = 0; } }

  // ---------- 첫 골격 ----------
  root.innerHTML = `
  ${header('scramble')}
  <div class="wrap sc-wrap">
    <section id="sc-select" class="sc-select">
      <div class="vb-loading"><span class="vb-loading-emoji" aria-hidden="true">🧩</span><p>${esc(t('sc.loading'))}</p></div>
    </section>
    <section id="sc-play" class="vb-play sc-play" hidden></section>
  </div>
  ${footer()}`;
  bindHeader(root, { rerender });
  bindSource(root);

  // ---------- 로딩 ----------
  (async () => {
    try {
      data = await loadScrambleData();
      if (cancelled) return;
      levels = buildScrambleLevels(data);
      // 🎯 오늘의 3분 완료 → 이어하기: ?focus=put_on,wash_up → 오늘 배운 동사가 들어간 문장을 먼저/강조해서 출제
      const focusIds = focusIdsFromQuery(query);
      let focusStarted = false;
      if (focusIds.length) {
        try {
          const fverbs = await loadFocusVerbs(focusIds);
          if (cancelled) return;
          const ranked = rankFocusSentences(levels.flatMap((lv) => lv.sentences), fverbs);
          if (ranked.length) { startFocusSession(fverbs, ranked); focusStarted = true; }
        } catch (_) { /* 조용한 폴백 — 평소 문장 나열 화면 그대로 */ }
        if (cancelled) return;
      }
      if (!focusStarted) {
        renderSelect();
        if (focusIds.length) toast(t('sc.focusNone'), 3200);
        const want = Number(query.level);
        if (want) {
          const lv = levels.find((l) => l.level === want);
          if (lv) beginLevel(lv);
        }
      }
    } catch (e) {
      if (cancelled) return;
      console.warn('[scramble] load failed', e);
      const sel = root.querySelector('#sc-select');
      if (sel) {
        sel.innerHTML = `<div class="vb-error"><span aria-hidden="true">😢</span><p>${esc(t('sc.loadError'))}</p><button type="button" class="btn btn-amber" id="sc-retry">${esc(t('vb.retry'))}</button></div>`;
        sel.querySelector('#sc-retry')?.addEventListener('click', () => { location.reload(); });
      }
    }
  })();

  function fromShare() {
    try {
      return new URLSearchParams(location.search).get('from') === 'share' || String(query.from || '') === 'share';
    } catch (_) { return false; }
  }

  // 🎯 오늘 배운 동사로 문장 만들기 — focus 가상 레벨(level 0)로 매칭 문장만 먼저 출제
  function startFocusSession(fverbs, ranked) {
    const hits = {};
    ranked.forEach((r) => { hits[r.sentence.id] = r.hits; });
    state.focusOn = true;
    state.focusIds = fverbs.map((v) => v.id);
    state.focusVerbs = fverbs;
    state.focusHits = hits;
    const lv = {
      level: 0, focus: true, emoji: '🎯', color: '#ff9a3c',
      title: t('sc.focusTitle'), subtitle: t('sc.focusSub', { n: ranked.length }),
      sentences: ranked.map((r) => r.sentence),
    };
    beginLevel(lv);
  }

  // =========================================================
  // 레벨 선택 화면
  // =========================================================
  function progressOfLevel(lv, pr) {
    const rec = (pr.sentences && pr.sentences[lv.level]) || {};
    const ids = new Set(lv.sentences.map((s) => s.id));
    let done = 0, first = 0, reveal = 0;
    ids.forEach((id) => {
      const r = rec[id];
      if (!r) return;
      done += 1;
      if (r.first) first += 1;
      if (r.revealed) reveal += 1;
    });
    return { done, total: lv.sentences.length, first, reveal, complete: !!(pr.levelDone && pr.levelDone[lv.level]) };
  }

  function renderSelect() {
    state.view = 'select';
    leavePlay();
    const sel = root.querySelector('#sc-select');
    const play = root.querySelector('#sc-play');
    if (play) { play.hidden = true; play.innerHTML = ''; }
    if (sel) sel.hidden = false;
    if (!sel) return;
    const pr = readScrambleProgress();
    const totalSentences = levels.reduce((n, l) => n + l.sentences.length, 0);
    const clearedLevels = levels.filter((l) => pr.levelDone && pr.levelDone[l.level]).length;

    const cards = levels.map((lv) => {
      const st = progressOfLevel(lv, pr);
      const title = scrambleLevelTitle(lv);
      const sub = scrambleLevelSub(lv);
      const wcMin = Math.min(...lv.sentences.map((s) => s.words.length));
      const wcMax = Math.max(...lv.sentences.map((s) => s.words.length));
      const wcLabel = wcMin === wcMax ? t('sc.wordsN', { n: wcMin }) : t('sc.wordsRange', { a: wcMin, b: wcMax });
      return `
      <button type="button" class="sc-level-card${st.complete ? ' done' : ''}" data-level="${lv.level}" data-testid="sc-level-${lv.level}" aria-label="Lv ${lv.level} ${esc(title)}" style="--sc-accent:${esc(lv.color || '#38bdf8')}">
        <span class="sc-level-top">
          <span class="sc-level-emoji" aria-hidden="true">${esc(lv.emoji || '🧩')}</span>
          <span class="sc-level-no">Lv ${lv.level}</span>
          <span class="sc-level-flag" aria-hidden="true">${st.complete ? '🏆' : ''}</span>
        </span>
        <b class="sc-level-title">${esc(title)}</b>
        <span class="sc-level-sub">${esc(sub)}</span>
        <span class="sc-level-meta">${esc(t('sc.sentencesN', { n: st.total }))} · ${esc(wcLabel)}</span>
        <span class="sc-level-foot">
          <span class="sc-level-done">${esc(st.complete ? t('sc.allClear') : t('sc.doneN', { done: st.done, total: st.total }))}</span>
          <span class="sc-level-go">${esc(st.complete ? t('sc.replay') : t('sc.start'))}</span>
        </span>
      </button>`;
    }).join('');

    sel.innerHTML = `
      <div class="sc-select-head">
        <a class="vb-back-home" href="#/">${esc(t('vb.backHome'))}</a>
        <span class="sc-badge">${esc(t('sc.badge'))}</span>
        <h1>${esc(t('sc.title'))}</h1>
        <p class="sc-lead">${esc(t('sc.lead'))}</p>
        ${fromShare() ? `<p class="sc-from-share" data-testid="sc-from-share">${esc(t('sc.fromShare'))}</p>` : ''}
        <div class="vb-flow" aria-hidden="true"><span>👆</span><i>→</i><span>🧩</span><i>→</i><span>🔊</span></div>
        <div class="sc-select-meta">
          <span class="sc-meta-chip">${esc(t('sc.metaLevels', { n: levels.length, s: totalSentences }))}</span>
          <span class="sc-meta-chip">🏆 ${esc(t('sc.clearedLevels', { n: clearedLevels, total: levels.length }))}</span>
        </div>
        <p class="sc-free-note" data-testid="sc-free-note">${esc(t('sc.freeNote'))}</p>
      </div>
      <div class="sc-level-grid" data-testid="sc-level-grid">${cards}</div>
      <div class="vb-select-foot sc-select-foot">
        <a class="vb-study-link vb-history-link" data-testid="sc-history" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener">${esc(t('study.historyBtn'))}</a>
        <a class="vb-study-link vb-guide-link" data-testid="sc-guide" href="${esc(SENTENCE_GUIDE_URL)}" target="_blank" rel="noopener">${esc(t('study.sentenceGuideBtn'))}</a>
      </div>`;
    sel.querySelectorAll('.sc-level-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        try { sfx.sfxTap(); } catch (_) {}
        const lv = levels.find((l) => l.level === Number(btn.dataset.level));
        if (lv) beginLevel(lv);
      });
    });
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  // =========================================================
  // 3D 무대 (제자리 Chibi 아바타 · 표정 idle / happy / oops · WebGL 실패 시 2D 폴백)
  // =========================================================
  function disposeStage() {
    try { if (avatar) avatar.stop(); } catch (_) {}
    avatar = null;
    try { if (engine) engine.dispose(); } catch (_) {}
    engine = null; stageFloor = null; stageRing = null; stageSpark = null;
    root.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
  }

  function buildStage() {
    const stage = root.querySelector('#sc-stage');
    if (!stage) return;
    stage.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
    stage.classList.remove('vb-2d');
    const host = document.createElement('div');
    host.className = 'vb-canvas-host';
    stage.prepend(host);
    try {
      engine = createEngine(host);
      engine.scene.background = new THREE.Color('#eaf4ff');
      if (engine.scene.fog) { engine.scene.fog.color.set('#dbeafe'); }
      engine.camera.fov = 38;
      engine.camera.updateProjectionMatrix();
      engine.camera.position.set(0, 1.0, 3.15);
      engine.camera.lookAt(0, 0.8, 0);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), new THREE.MeshStandardMaterial({ color: '#c7dcff', roughness: 0.85 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = 0.002;
      engine.scene.add(floor); stageFloor = floor;
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.56, 48), new THREE.MeshBasicMaterial({ color: '#3b82f6', side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005;
      engine.scene.add(ring); stageRing = ring;
      const spark = new THREE.PointLight('#ffffff', 10, 9, 2);
      spark.position.set(0, 2.3, 2.3);
      engine.scene.add(spark); stageSpark = spark;
      const lk = (state.look && AVATAR_LOOKS.some((l) => l.id === state.look)) ? state.look : 'sky';
      avatar = createAvatar({ look: lk });
      avatar.root.position.set(0, 0, 0);
      avatar.root.rotation.y = 0;
      engine.scene.add(avatar.root);
      engine.onUpdate((dt, tm) => { if (avatar) avatar.update(dt, tm); });
      root.querySelector('#sc-fallback')?.setAttribute('hidden', '');
      stage.classList.add('has-3d');
    } catch (e) {
      console.warn('[scramble] WebGL unavailable — 2D fallback', e && e.message);
      engine = null; avatar = null; stageFloor = null; stageRing = null; stageSpark = null;
      host.remove();
      stage.classList.add('vb-2d');
      const fb = root.querySelector('#sc-fallback');
      if (fb) fb.hidden = false;
    }
  }

  function setAvatarMood(m) {
    if (!avatar) return;
    try { avatar.setMood(m); } catch (_) {}
  }
  function celebrateAvatar() {
    if (avatar) {
      try { avatar.setMood('happy'); } catch (_) {}
      try { avatar.playTemplate('HAPPY_LAUGH', 'none', { speed: 1.3 }); } catch (_) {}
      later(() => { if (avatar && avatar.animName === 'tpl_HAPPY_LAUGH') { try { avatar.stop(); } catch (_) {} } }, 1300);
    } else {
      const em = root.querySelector('#sc-fallback-emoji');
      if (em) { em.textContent = '🎉'; }
    }
    burstConfetti();
  }
  function oopsAvatar() {
    setAvatarMood('oops');
    if (!avatar) {
      const em = root.querySelector('#sc-fallback-emoji');
      if (em) em.textContent = '🤔';
    }
  }

  function burstConfetti() {
    const el = root.querySelector('#sc-confetti');
    if (!el) return;
    const colors = ['#60a5fa', '#38bdf8', '#34d399', '#ffcf5a', '#f472b6', '#a78bfa'];
    el.innerHTML = '';
    for (let i = 0; i < 28; i++) {
      const s = document.createElement('i');
      s.style.left = `${Math.random() * 100}%`;
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = `${Math.random() * 0.35}s`;
      s.style.setProperty('--vb-x', `${(Math.random() * 2 - 1) * 90}px`);
      el.appendChild(s);
    }
    // 폭죽 정리 타이머는 하나만 유지 — 연속 축하(조립 성공 → 2회 완주) 때 옛 타이머가 새 폭죽을 지우지 않게
    if (confettiTimer) clearTimeout(confettiTimer);
    confettiTimer = setTimeout(() => {
      confettiTimer = 0;
      if (cancelled) return;
      root.querySelectorAll('.vb-confetti').forEach((e2) => { e2.innerHTML = ''; });
    }, 2300);
  }

  // =========================================================
  // 진행도 — 문장별 기록 · 오답 복습 자동 저장
  // =========================================================
  function markReview(s) {
    const p = readScrambleProgress();
    const lg = getLang();
    const meanTxt = lg === 'en' ? '' : (scrambleMeaning(s) || s.ko || '');
    const entry = { id: s.id, level: Number(s.level), en: s.en, mean: meanTxt, at: new Date().toISOString() };
    p.review = [entry, ...(p.review || []).filter((r) => r && r.id !== s.id)].slice(0, 60);
    saveScrambleProgress(p);
  }
  function removeReview(id) {
    const p = readScrambleProgress();
    if (!Array.isArray(p.review) || !p.review.length) return;
    p.review = p.review.filter((r) => r && r.id !== id);
    saveScrambleProgress(p);
  }
  function markSentence(s, { first, wrong, revealed }) {
    const p = readScrambleProgress();
    const lvKey = (state.level && state.level.focus) ? 'focus' : String(state.level.level);
    if (!p.sentences[lvKey] || typeof p.sentences[lvKey] !== 'object') p.sentences[lvKey] = {};
    const prev = p.sentences[lvKey][s.id] || {};
    p.sentences[lvKey][s.id] = {
      ok: !revealed,
      first: revealed ? false : (first != null ? !!first : !!prev.first),
      wrong: Math.max(Number(prev.wrong) || 0, Number(wrong) || 0),
      revealed: !!(revealed || prev.revealed),
      at: new Date().toISOString(),
    };
    saveScrambleProgress(p);
  }
  function markLevelDone(lv, summary) {
    const p = readScrambleProgress();
    p.stats = p.stats || { plays: 0 };
    p.stats.plays = (Number(p.stats.plays) || 0) + 1;
    if (lv && lv.focus) { saveScrambleProgress(p); return; }   // focus 세션은 레벨 완료(0/…) 로 세지 않음
    p.levelDone[String(lv.level)] = { ...summary, at: new Date().toISOString() };
    p.lastLevel = lv.level;
    saveScrambleProgress(p);
  }

  // =========================================================
  // 플레이 시작
  // =========================================================
  function setPlayClass(on) {
    try { document.body.classList.toggle('sc-in-play', !!on); } catch (_) {}
  }

  function leavePlay() {
    clearTimers();
    stopRecog();
    try { stopSpeak(); } catch (_) {}
    disposeStage();
    setPlayClass(false);
  }

  function beginLevel(lv) {
    leavePlay();
    if (!lv.focus) { state.focusOn = false; state.focusHits = {}; state.focusVerbs = []; state.focusIds = []; }
    setPlayClass(true);
    state.view = 'play';
    state.level = lv;
    state.queue = lv.sentences.slice();
    state.qi = 0;
    state.answered = 0;
    state.firstTry = 0;
    state.hintPass = 0;
    state.revealPass = 0;
    state.score = 0;
    state.sessionDone = [];
    state.missed = [];
    const sel = root.querySelector('#sc-select');
    const play = root.querySelector('#sc-play');
    if (sel) sel.hidden = true;
    if (play) play.hidden = false;
    if (!play) return;
    play.innerHTML = `
      <div class="vb-top sc-top">
        <button type="button" class="vb-exit" id="sc-exit" data-testid="sc-exit">${esc(t('sc.exit'))}</button>
        <div class="vb-top-mid">
          <span class="vb-pack-chip" id="sc-level-chip" data-testid="sc-level-chip" style="--vb-accent:${esc(lv.color || '#38bdf8')}">${esc(lv.focus ? scrambleLevelTitle(lv) : `${lv.emoji || '🧩'} Lv ${lv.level} ${scrambleLevelTitle(lv)}`)}</span>
          <span class="vb-count" id="sc-count" data-testid="sc-count"></span>
        </div>
        <div class="vb-step-dots sc-dots" id="sc-dots" aria-hidden="true"></div>
      </div>
      <div class="vb-grid">
        <div class="vb-stage-col">
          <div class="vb-word sc-banner" id="sc-banner" data-testid="sc-banner">
            <span class="vb-word-emoji" aria-hidden="true">🧩</span>
            <b class="vb-word-ko" id="sc-meaning" data-testid="sc-meaning"></b>
            <div class="vb-word-flags"><span class="sc-tense-chip" id="sc-tense" data-testid="sc-tense"></span><span class="sc-focus-chip" id="sc-focus" data-testid="sc-focus-chip" hidden></span></div>
          </div>
          <div class="vb-stage sc-stage" id="sc-stage" data-testid="sc-stage">
            <div class="vb-fallback" id="sc-fallback" hidden><span class="vb-fallback-emoji" id="sc-fallback-emoji" aria-hidden="true">🧩</span></div>
            <div class="vb-confetti" id="sc-confetti" aria-hidden="true"></div>
          </div>
        </div>
        <div class="vb-side-col">
          <div class="vb-hint sc-hint" id="sc-hint" data-testid="sc-hint" hidden></div>
          <div class="vb-panel sc-panel" id="sc-panel" data-testid="sc-panel">
            <div class="sc-slots" id="sc-slots" data-testid="sc-slots"></div>
            <div class="sc-bank" id="sc-bank" data-testid="sc-bank"></div>
            <div class="sc-listen-row">
              <button type="button" class="sc-listen-btn" id="sc-listen" data-testid="sc-listen">${esc(t('sc.listen'))}</button>
              <button type="button" class="sc-listen-btn sc-slow" id="sc-slow" data-testid="sc-slow">${esc(t('sc.slow'))}</button>
            </div>
            <div class="vb-status" id="sc-status" data-testid="sc-status" aria-live="polite"></div>
            <div class="vb-next-row" id="sc-next-row"></div>
            <div class="sc-read" id="sc-read" data-testid="sc-read" hidden></div>
          </div>
        </div>
      </div>`;

    play.querySelector('#sc-exit').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} renderSelect(); });
    play.querySelector('#sc-panel').addEventListener('click', onPanelClick);
    play.querySelector('#sc-listen').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playSentence(false); });
    play.querySelector('#sc-slow').addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} playSentence(true); });
    play.querySelector('#sc-next-row').addEventListener('click', (e) => {
      const b = e.target.closest('#sc-next, #sc-follow');
      if (!b) return;
      if (b.disabled) return;
      try { sfx.sfxTap(); } catch (_) {}
      if (b.id === 'sc-follow') {
        // 2회 틀림 후 정답 따라 누르기 통과 → 바로 넘어가지 않고 2회 반복 따라 읽기 단계로
        setAvatarMood('idle');
        enterRead(currentSentence());
        return;
      }
      nextQuestion();
    });
    buildStage();
    startQuestion(0);
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  function currentSentence() { return state.queue[state.qi] || null; }

  function playSentence(slow) {
    const s = currentSentence();
    if (!s) return;
    try { speak(s.en, { rate: slow ? 0.75 : 0.92 }); } catch (_) {}
  }

  // =========================================================
  // 문제 1개 시작
  // =========================================================
  function startQuestion(i) {
    clearTimers();
    stopRecog();
    const s = state.queue[i];
    if (!s) return;
    state.qi = i;
    state.wrong = 0;
    state.hintOn = false;
    state.revealed = false;
    state.followed = 0;
    state.checked = false;
    state.busy = false;
    state.readOn = false;
    state.readCount = 0;
    state.readTries = 0;
    state.readCorr = null;
    state.readDone = false;
    state.readHeard = '';
    state.readNoMic = false;
    state.readLeaving = false;
    state.slots = new Array(s.words.length).fill(null);
    const answerTiles = s.words.map((w, idx) => ({ tid: 'w' + idx, word: w, answer: true }));
    const distractorTiles = (s.distractors || []).map((w, idx) => ({ tid: 'd' + idx, word: w, answer: false }));
    state.tiles = seededShuffle([...answerTiles, ...distractorTiles], hashStr(s.id + '|' + i));
    setAvatarMood('idle');
    const em = root.querySelector('#sc-fallback-emoji');
    if (em) em.textContent = '🧩';
    setStatus(t('sc.tapWords'), '');
    renderQuestion();
    // 새 문장은 맨 위부터 — 상단 바(Lv · 문제 번호)가 잘리지 않게
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  function setStatus(text, cls) {
    const el = root.querySelector('#sc-status');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'vb-status' + (cls ? ' ' + cls : '');
  }

  function tileById(tid) { return state.tiles.find((x) => x.tid === tid) || null; }

  function renderQuestion() {
    const s = currentSentence();
    if (!s) return;
    const play = root.querySelector('#sc-play');
    if (!play) return;

    // 상단 카운트 · 진행 점
    const count = root.querySelector('#sc-count');
    if (count) count.textContent = t('sc.count', { i: state.qi + 1, n: state.queue.length });
    const dots = root.querySelector('#sc-dots');
    if (dots) dots.innerHTML = state.queue.map((_, i) => `<i class="${i < state.qi ? 'done' : ''}${i === state.qi ? ' cur' : ''}"></i>`).join('');

    // 배너: 뜻 설명(한국어 등) 또는 EN 안내 문구 + 시제 칩
    const meaningEl = root.querySelector('#sc-meaning');
    if (meaningEl) {
      const m = scrambleMeaning(s);
      if (m) {
        meaningEl.textContent = m;
        meaningEl.classList.remove('is-en');
      } else {
        meaningEl.textContent = t('sc.enPrompt');
        meaningEl.classList.add('is-en');
      }
    }
    const tenseEl = root.querySelector('#sc-tense');
    if (tenseEl) {
      const tn = normalizeTense(s.tense);
      tenseEl.textContent = t(TENSE_KEY[tn]);
      tenseEl.className = 'sc-tense-chip t-' + tn;
    }
    // 🎯 focus 문장이면 배너 강조 + [🎯 오늘 배운 동사: eat] 칩
    const hits = (state.focusOn && state.focusHits && state.focusHits[s.id]) || null;
    const bannerEl = root.querySelector('#sc-banner');
    if (bannerEl) bannerEl.classList.toggle('is-focus', !!hits);
    const focusEl = root.querySelector('#sc-focus');
    if (focusEl) {
      if (hits && hits.length) {
        const byId = {};
        (state.focusVerbs || []).forEach((v) => { byId[v.id] = v; });
        const words = hits.map((id) => {
          const v = byId[id];
          const tt = v && v.tenses && v.tenses.present;
          return (tt && tt.en) || (v && v.en) || String(id).replace(/_/g, ' ');
        }).join(' · ');
        focusEl.textContent = t('sc.focusChip', { w: words });
        focusEl.hidden = false;
      } else {
        focusEl.hidden = true;
        focusEl.textContent = '';
      }
    }

    // 힌트 1줄 (1회 틀림부터 표시) + -s 규칙 색깔 표시 안내
    const hintEl = root.querySelector('#sc-hint');
    if (hintEl) {
      if (state.hintOn) {
        hintEl.hidden = false;
        hintEl.innerHTML = `<b class="sc-hint-title">${esc(t('sc.hintLabel'))}</b><span class="sc-hint-text" data-testid="sc-hint-text">${esc(pick(s.hint))}</span>`
          + (s.sWord ? `<span class="sc-hint-rule" data-testid="sc-rule-note">✨ ${esc(t('sc.sRuleHint', { w: s.sWord }))}</span>` : '');
      } else {
        hintEl.hidden = true;
        hintEl.innerHTML = '';
      }
    }

    // 빈칸(슬롯) · 단어 블록 은행
    const slotsEl = root.querySelector('#sc-slots');
    if (slotsEl) slotsEl.innerHTML = slotsHtml(s);
    const bankEl = root.querySelector('#sc-bank');
    if (bankEl) bankEl.innerHTML = bankHtml(s);

    // 다음 버튼 / 따라 누르기 버튼
    const nextRow = root.querySelector('#sc-next-row');
    if (nextRow) nextRow.innerHTML = nextRowHtml(s);

    // 패널 상태 클래스
    const panel = root.querySelector('#sc-panel');
    if (panel) {
      panel.classList.toggle('is-checked', state.checked);
      panel.classList.toggle('is-revealed', state.revealed);
      panel.classList.toggle('is-read', !!state.readOn);
    }
    const readBox = root.querySelector('#sc-read');
    if (readBox && !state.readOn) { readBox.hidden = true; readBox.innerHTML = ''; }
  }

  function slotsHtml(s) {
    const out = [];
    for (let i = 0; i < s.words.length; i++) {
      const tid = state.slots[i];
      const tile = tid ? tileById(tid) : null;
      let cls = 'sc-slot';
      if (tile) cls += state.revealed ? ' revealed' : (state.checked ? ' checked' : ' filled');
      if (state.revealed && i < state.followed) cls += ' followed';
      const inner = tile ? esc(tile.word) : `<span class="sc-slot-num">${i + 1}</span>`;
      out.push(`<button type="button" id="sc-slot-${i}" class="${cls}" data-idx="${i}" data-word="${esc(tile ? tile.word : '')}" data-testid="sc-slot-${i}" aria-label="${esc(t('sc.slotAria', { i: i + 1 }))}">${inner}</button>`);
    }
    return out.join('');
  }

  function bankHtml(s) {
    return state.tiles.map((t) => {
      const used = state.slots.includes(t.tid) || state.revealed;
      let cls = 'sc-tile';
      if (used) cls += ' used';
      if (state.hintOn && !used && !state.revealed && t.word === s.words[0]) cls += ' hint-glow';
      if (state.hintOn && !used && !state.revealed && s.sWord && t.word === s.sWord) cls += ' sc-s-rule';
      return `<button type="button" class="${cls}" data-tid="${esc(t.tid)}" data-word="${esc(t.word)}" data-testid="sc-tile-${esc(t.tid)}"${used ? ' disabled' : ''}>${esc(t.word)}</button>`;
    }).join('');
  }

  function nextRowHtml(s) {
    if (state.readOn) return '';
    if (state.checked) {
      const isLast = state.qi >= state.queue.length - 1;
      return `<button type="button" class="vb-big-btn vb-skip-btn" id="sc-next" data-testid="sc-next">${esc(isLast ? t('sc.lastNext') : t('sc.next'))}</button>`;
    }
    if (state.revealed) {
      const allFollowed = state.followed >= s.words.length;
      return `<button type="button" class="vb-big-btn ${allFollowed ? 'vb-glow' : ''}" id="sc-follow" data-testid="sc-follow">${esc(t('sc.followBtn'))}</button>`;
    }
    return '';
  }

  // =========================================================
  // 입력: 단어 블록 톡톡 → 빈칸 채우기 / 빈칸 다시 누르면 반환
  // =========================================================
  function onPanelClick(e) {
    const tile = e.target.closest('.sc-tile');
    if (tile) { clickTile(tile.dataset.tid); return; }
    const slot = e.target.closest('.sc-slot');
    if (slot) { clickSlot(Number(slot.dataset.idx)); return; }
  }

  function clickTile(tid) {
    if (cancelled || state.view !== 'play' || state.busy || state.checked || state.revealed) return;
    if (!tid || state.slots.includes(tid)) return;
    const s = currentSentence();
    if (!s) return;
    const empty = state.slots.findIndex((x) => x == null);
    if (empty < 0) return;
    state.slots[empty] = tid;
    try { sfx.sfxTap(); } catch (_) {}
    renderQuestion();
    // 모든 칸이 채워지면 잠깐(0.38초) 보여 주고 자동 확인
    if (state.slots.every((x) => x != null)) {
      state.busy = true;
      later(() => {
        state.busy = false;
        checkAnswer();
      }, 380);
    }
  }

  function clickSlot(idx) {
    if (cancelled || state.view !== 'play') return;
    const s = currentSentence();
    if (!s || idx < 0 || idx >= state.slots.length) return;
    if (state.revealed) {
      // 정답 따라 누르기: 정답 순서대로 누르면 ✓ + 그 단어 듣기
      if (idx === state.followed) {
        state.followed += 1;
        try { sfx.sfxTap(); } catch (_) {}
        try { speak(s.words[idx], { rate: 0.92 }); } catch (_) {}
        renderQuestion();
        if (state.followed >= s.words.length) setStatus(t('sc.followDone'), 'ok');
        else setStatus(t('sc.tapFollow', { i: state.followed, n: s.words.length }), '');
      }
      return;
    }
    if (state.busy || state.checked) return;
    const tid = state.slots[idx];
    if (!tid) return;
    state.slots[idx] = null;
    try { sfx.sfxTap(); } catch (_) {}
    renderQuestion();
  }

  // =========================================================
  // 채점 · 2회 틀림 막힘 방지
  // =========================================================
  function checkAnswer() {
    const s = currentSentence();
    if (!s || state.checked || state.revealed) return;
    const words = state.slots.map((tid) => (tid ? (tileById(tid) || {}).word || '' : ''));
    const ok = words.length === s.words.length && words.every((w, i) => w === s.words[i]);
    if (ok) onCorrect(s);
    else onWrong(s);
  }

  function onCorrect(s) {
    state.checked = true;
    state.busy = false;
    const first = state.wrong === 0;
    state.answered += 1;
    if (first) { state.firstTry += 1; state.score += 10; }
    else { state.hintPass += 1; state.score += 6; }
    if (!state.sessionDone.includes(s.id)) state.sessionDone.push(s.id);
    if (!first) state.missed.push({ id: s.id, en: s.en, mean: scrambleMeaning(s), hintNeeded: true, revealed: false });
    markSentence(s, { first, wrong: state.wrong, revealed: false });
    if (first) removeReview(s.id);
    setStatus(t('sc.correctStatus'), 'ok');
    try { sfx.sfxCorrect(); } catch (_) {}
    celebrateAvatar();
    try { speak(s.en, { rate: 0.92 }); } catch (_) {}
    // 🎤 조립 성공 직후 → 2회 반복 따라 읽기 단계 (바로 다음 문장으로 넘어가지 않음)
    enterRead(s);
  }

  function onWrong(s) {
    state.busy = false;
    state.wrong += 1;
    try { sfx.sfxWrong(); } catch (_) {}
    oopsAvatar();
    markReview(s);
    if (state.wrong === 1) {
      // 1회 틀림 → 힌트 1줄 자동 공개(첫 단어 반짝 + -s 규칙 색깔) + 아바타 oops
      state.hintOn = true;
      setStatus(t('sc.tryAgainHint'), 'no');
      renderQuestion();
      const slotsEl = root.querySelector('#sc-slots');
      if (slotsEl) { slotsEl.classList.remove('shake'); void slotsEl.offsetWidth; slotsEl.classList.add('shake'); }
      // 잠깐 보여 준 뒤 블록을 모두 돌려놓아 다시 조립하게 합니다
      later(() => {
        if (cancelled || state.view !== 'play' || state.wrong !== 1 || state.checked || state.revealed) return;
        state.slots = state.slots.map(() => null);
        renderQuestion();
      }, 780);
      return;
    }
    // 2회 틀림 → 정답 공개 + 0.75x 듣기 + [👉 따라 누르고 다음으로] + 복습 자동 저장
    state.revealed = true;
    state.revealPass += 1;
    state.answered += 1;
    state.slots = s.words.map((_, i) => 'w' + i);
    state.followed = 0;
    if (!state.sessionDone.includes(s.id)) state.sessionDone.push(s.id);
    state.missed.push({ id: s.id, en: s.en, mean: scrambleMeaning(s), hintNeeded: false, revealed: true });
    markSentence(s, { first: false, wrong: state.wrong, revealed: true });
    setStatus(t('sc.revealedMsg'), 'no');
    renderQuestion();
    try { speak(s.en, { rate: 0.75 }); } catch (_) {}
  }

  // =========================================================
  // 🎤 2회 반복 따라 읽기 (조립 성공 · 정답 따라 누르기 통과 직후)
  // =========================================================
  function getSR() {
    try { return (typeof window !== 'undefined') && (window.SpeechRecognition || window.webkitSpeechRecognition); } catch (_) { return null; }
  }

  function enterRead(s) {
    if (!s) return;
    stopRecog();
    state.readOn = true;
    state.readCount = 0;
    state.readTries = 0;
    state.readCorr = null;
    state.readDone = false;
    state.readHeard = '';
    state.readNoMic = !getSR();
    state.readLeaving = false;
    renderQuestion();
    renderRead();
  }

  // 색깔 교정 카드 (동사 챌린지 speechDiff 재사용 — 초록=맞힘 / 주황 밑줄=빠짐 / 빨강 밑줄=달라짐)
  function corrCardHtml(corr) {
    const diff = speechDiff(corr.heard, corr.target);
    const tChars = (w) => w.chars.map((c) => {
      const cls = c.state === 'hit' ? 'vb-ch-ok' : (c.state === 'miss' ? 'vb-ch-miss' : 'vb-ch-sub');
      return `<span class="vb-ch ${cls}">${esc(c.ch)}</span>`;
    }).join('');
    const hChars = (w) => w.chars.map((c) => {
      const cls = c.state === 'hit' ? 'vb-ch-ok' : (c.state === 'sub' ? 'vb-ch-sub' : 'vb-ch-extra');
      return `<span class="vb-ch ${cls}">${esc(c.ch)}</span>`;
    }).join('');
    const heardRow = diff.heardWords.length
      ? diff.heardWords.map((w) => `<span class="vb-corr-word">${hChars(w)}</span>`).join(' ')
      : '<span class="vb-corr-none">…</span>';
    const targetRow = diff.targetWords.map((w) => `<span class="vb-corr-word">${tChars(w)}</span>`).join(' ');
    const coachTxt = t(diff.coach.key, diff.coach.vars);
    return `<div class="vb-corr" data-testid="sc-corr" data-coach-key="${esc(diff.coach.key)}" data-ratio="${Math.round((diff.ratio || 0) * 100)}">
      <div class="vb-corr-row">
        <span class="vb-corr-label">${esc(t('vb.corrHeard'))}</span>
        <div class="vb-corr-heard" data-testid="sc-corr-heard">${heardRow}</div>
      </div>
      <div class="vb-corr-row">
        <span class="vb-corr-label">${esc(t('vb.corrTarget'))}</span>
        <div class="vb-corr-target" data-testid="sc-corr-target">${targetRow}</div>
      </div>
      <p class="vb-corr-coach" data-testid="sc-corr-coach">💡 ${esc(coachTxt)}</p>
    </div>`;
  }

  function renderRead() {
    const s = currentSentence();
    const box = root.querySelector('#sc-read');
    if (!s || !box) return;
    const panel = root.querySelector('#sc-panel');
    if (panel) panel.classList.add('is-read');
    box.hidden = false;

    const n = Math.max(0, Math.min(2, state.readCount));
    const dots = [0, 1].map((i) => (i < n ? '●' : '○')).join(' ');
    const isLast = state.qi >= state.queue.length - 1;
    const showFallback = state.readTries >= 2 || state.readNoMic;

    let msg = t('sc.readStart');
    let msgCls = '';
    if (state.readDone) { msg = t('sc.readFinished'); msgCls = 'ok'; }
    else if (state.readCorr) { msg = t('sc.readTryAgain'); msgCls = 'no'; }
    else if (state.readCount >= 1) { msg = t('sc.readOneMore'); msgCls = 'ok'; }
    else if (state.readNoMic) { msg = t('sc.readNoSpeech'); msgCls = 'no'; }

    let micLabel = micLabelText();

    box.innerHTML = `
      <div class="sc-read-head">
        <span class="sc-read-badge">${esc(t('sc.readBadge'))}</span>
        <span class="sc-read-progress">
          <span class="sc-read-dots" id="sc-read-dots" data-testid="sc-read-dots" data-count="${n}" aria-label="${esc(t('sc.readCountAria', { i: n, n: 2 }))}">${dots}</span>
          <span class="sc-read-count" id="sc-read-count" data-testid="sc-read-count">${n} / 2</span>
        </span>
      </div>
      <p class="sc-read-sentence" id="sc-read-sentence" data-testid="sc-read-sentence" lang="en">${esc(s.en)}</p>
      <div class="sc-listen-row">
        <button type="button" class="sc-listen-btn" id="sc-read-listen" data-testid="sc-read-listen">${esc(t('sc.listen'))}</button>
        <button type="button" class="sc-listen-btn sc-slow" id="sc-read-slow" data-testid="sc-read-slow">${esc(t('sc.slow'))}</button>
      </div>
      ${state.readCorr ? corrCardHtml(state.readCorr) : ''}
      <p class="sc-read-msg${msgCls ? ' ' + msgCls : ''}" id="sc-read-msg" data-testid="sc-read-msg" aria-live="polite">${esc(msg)}</p>
      <div class="vb-next-row" id="sc-read-actions">
        ${state.readDone
          ? `<button type="button" class="vb-big-btn vb-glow" id="sc-next" data-testid="sc-next">${esc(isLast ? t('sc.lastNext') : t('sc.next'))}</button>`
          : `<button type="button" class="vb-big-btn vb-glow vb-mic-btn${listening ? ' listening' : ''}" id="sc-mic" data-testid="sc-mic">${esc(micLabel)}</button>`}
      </div>
      <button type="button" class="vb-big-btn vb-skip-btn" id="sc-read-fallback" data-testid="sc-read-fallback"${showFallback && !state.readDone ? '' : ' hidden'}>${esc(t('sc.readFallback'))}</button>
      ${state.readDone ? '' : `<button type="button" class="sc-read-skip-link" id="sc-read-skip" data-testid="sc-read-skip">${esc(t('sc.readSkip'))}</button>`}
    `;

    box.querySelector('#sc-read-listen')?.addEventListener('click', () => {
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(s.en, { rate: 0.92 }); } catch (_) {}
    });
    box.querySelector('#sc-read-slow')?.addEventListener('click', () => {
      try { sfx.sfxTap(); } catch (_) {}
      try { stopSpeak(); speak(s.en, { rate: 0.75 }); } catch (_) {}
    });
    box.querySelector('#sc-mic')?.addEventListener('click', startRead);
    box.querySelector('#sc-next')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} nextQuestion(); });
    box.querySelector('#sc-read-fallback')?.addEventListener('click', fallbackRead);
    box.querySelector('#sc-read-skip')?.addEventListener('click', skipRead);
  }

  function micLabelText() {
    if (listening) return t('sc.readListening');
    if (state.readCorr) return t('sc.readMicRetry');
    if (state.readCount >= 1) return t('sc.readMicAgain');
    return t('sc.readMic');
  }

  function setMicListening(on) {
    const mb = root.querySelector('#sc-mic');
    if (!mb) return;
    mb.classList.toggle('listening', !!on);
    mb.textContent = micLabelText();
  }

  function stopRecog() {
    if (readTimer) { clearTimeout(readTimer); readTimer = 0; }
    if (recog) {
      try { recog._settled = true; } catch (_) {}
      try { recog.abort ? recog.abort() : recog.stop(); } catch (_) {}
    }
    recog = null;
    listening = false;
    const mb = root.querySelector('#sc-mic');
    if (mb) {
      mb.classList.remove('listening');
      if (!state.readDone) mb.textContent = micLabelText();
    }
  }

  function startRead() {
    if (cancelled || state.view !== 'play' || !state.readOn || state.readDone || state.readLeaving) return;
    const s = currentSentence();
    if (!s) return;
    const SRC = getSR();
    if (!SRC) { micUnavailable(); return; }
    if (listening) { stopRecog(); return; }
    stopSpeak();
    let r;
    try { r = new SRC(); } catch (_) { micUnavailable(); return; }
    r.lang = 'en-US';
    r.interimResults = true;
    r.maxAlternatives = 3;
    r.continuous = false;
    r._settled = false;
    recog = r;
    r.onstart = () => { if (recog === r) { listening = true; setMicListening(true); } };
    r.onresult = (ev) => {
      let finalText = '', interim = '';
      const alts = [];
      try {
        for (let i = 0; i < ev.results.length; i++) {
          const res = ev.results[i];
          for (let j = 0; j < res.length; j++) alts.push(res[j].transcript);
          if (res.isFinal) finalText += (res[0] && res[0].transcript) || '';
          else if (res[0] && res[0].transcript) interim += res[0].transcript;
        }
      } catch (_) {}
      const msgEl = root.querySelector('#sc-read-msg');
      if (interim && msgEl && !finalText) msgEl.textContent = `🎤 ${interim}`;
      if (finalText) {
        r._settled = true;
        if (readTimer) { clearTimeout(readTimer); readTimer = 0; }
        finishRead(finalText.trim(), alts);
      }
    };
    r.onerror = (e) => {
      r._settled = true;
      const code = e && e.error;
      stopRecog();
      if (cancelled || state.view !== 'play' || !state.readOn || state.readDone || state.readLeaving) return;
      if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture' || code === 'language-not-supported' || code === 'network') {
        micUnavailable();
        return;
      }
      if (code === 'no-speech' || code === 'aborted') readAttemptFail('');
    };
    r.onend = () => {
      if (recog === r) { listening = false; recog = null; setMicListening(false); }
      if (!r._settled && !cancelled && state.view === 'play' && state.readOn && !state.readDone && !state.readLeaving) {
        r._settled = true;
        if (readTimer) { clearTimeout(readTimer); readTimer = 0; }
        readAttemptFail('');
      }
    };
    listening = true;
    setMicListening(true);
    try { r.start(); } catch (_) { stopRecog(); micUnavailable(); return; }
    if (readTimer) clearTimeout(readTimer);
    readTimer = setTimeout(() => {
      if (listening && recog === r) {
        r._settled = true;
        stopRecog();
        if (!cancelled && state.view === 'play' && state.readOn && !state.readDone && !state.readLeaving) readAttemptFail('');
      }
    }, 8000);
  }

  function finishRead(said, alts = []) {
    if (cancelled || state.view !== 'play' || !state.readOn || state.readDone || state.readLeaving) return;
    const s = currentSentence();
    if (!s) return;
    const list = [said, ...(Array.isArray(alts) ? alts : [])].filter(Boolean);
    const ok = list.some((x) => matchSentenceSay(x, s.en));
    if (readTimer) { clearTimeout(readTimer); readTimer = 0; }
    if (recog) {
      try { recog._settled = true; } catch (_) {}
      try { recog.abort ? recog.abort() : recog.stop(); } catch (_) {}
    }
    recog = null;
    listening = false;
    if (!ok) { readAttemptFail(said); return; }

    // 통과!
    state.readCorr = null;
    state.readHeard = said;
    state.readCount += 1;
    try { sfx.sfxCorrect(); } catch (_) {}
    if (state.readCount >= 2) {
      // 🎉 2회 완주 — 아바타 happy 폴짝 + 폭죽 + 0.8초 뒤(또는 [다음 문장 →]) 다음 문장
      state.readDone = true;
      celebrateAvatar();
      try { sfx.sfxFanfare(); } catch (_) {}
      renderRead();
      const target = s;
      later(() => {
        if (cancelled || state.view !== 'play' || !state.readOn || !state.readDone) return;
        if (currentSentence() !== target) return;
        nextQuestion();
      }, 800);
    } else {
      // 1회차 성공 — 아바타 happy ^ ^ + [🎤 한 번 더 읽기] 강조
      setAvatarMood('happy');
      renderRead();
    }
  }

  function readAttemptFail(heard) {
    if (cancelled || state.view !== 'play' || !state.readOn || state.readDone || state.readLeaving) return;
    const s = currentSentence();
    if (!s) return;
    state.readTries += 1;
    state.readHeard = heard || '';
    state.readCorr = { heard: state.readHeard, target: s.en };
    try { sfx.sfxWrong(); } catch (_) {}
    oopsAvatar();
    renderRead();
    // 2회 실패 → [🐢 0.75x 듣고 넘어가기] 폴백이 화면 밖이어도 보이도록 살짝 끌어올림
    if (state.readTries >= 2) {
      later(() => { try { root.querySelector('#sc-read-fallback')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {} }, 80);
    }
  }

  function micUnavailable() {
    stopRecog();
    if (cancelled || state.view !== 'play' || !state.readOn || state.readDone || state.readLeaving) return;
    state.readNoMic = true;
    renderRead();
    later(() => { try { root.querySelector('#sc-read-fallback')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {} }, 80);
  }

  function skipRead() {
    if (cancelled || state.view !== 'play' || !state.readOn || state.readLeaving) return;
    try { sfx.sfxTap(); } catch (_) {}
    stopRecog();
    try { stopSpeak(); } catch (_) {}
    nextQuestion();
  }

  function fallbackRead() {
    if (cancelled || state.view !== 'play' || !state.readOn || state.readLeaving || state.readDone) return;
    const s = currentSentence();
    try { sfx.sfxTap(); } catch (_) {}
    stopRecog();
    state.readLeaving = true;
    try { stopSpeak(); } catch (_) {}
    try { speak(s ? s.en : '', { rate: 0.75 }); } catch (_) {}
    later(() => { if (!cancelled && state.view === 'play' && state.readOn) nextQuestion(); }, 1100);
  }

  function nextQuestion() {
    if (cancelled || state.view !== 'play') return;
    if (state.qi + 1 >= state.queue.length) { finishLevel(); return; }
    startQuestion(state.qi + 1);
  }

  // =========================================================
  // 레벨 완료 화면
  // =========================================================
  function finishLevel() {
    clearTimers();
    stopRecog();
    try { stopSpeak(); } catch (_) {}
    const lv = state.level;
    const total = state.queue.length;
    const max = total * 10;
    const accuracy = total ? Math.round((state.firstTry / total) * 100) : 0;
    const summary = {
      total, score: state.score, max, accuracy,
      firstTry: state.firstTry, hintPass: state.hintPass, revealPass: state.revealPass,
    };
    markLevelDone(lv, summary);
    state.view = 'done';
    disposeStage();
    renderDone(lv, summary);
  }

  function renderDone(lv, summary) {
    const play = root.querySelector('#sc-play');
    if (!play) return;
    const nextLv = lv.focus ? null : levels.find((l) => l.level > lv.level);
    const missed = state.missed || [];
    const missedHtml = missed.length ? `
      <div class="sc-review" data-testid="sc-review">
        <b>${esc(t('sc.reviewTitle'))}</b>
        ${missed.map((m) => `<div class="sc-review-row" data-testid="sc-review-row"><span>${esc(m.en)}</span>${m.mean ? `<small>${esc(m.mean)}</small>` : ''}</div>`).join('')}
      </div>` : '';
    play.innerHTML = `
      <div class="vb-done sc-done" data-testid="sc-done">
        <div class="vb-confetti vb-confetti-done" id="sc-confetti" aria-hidden="true"></div>
        <span class="vb-done-big" aria-hidden="true">🎉</span>
        <h2 data-testid="sc-done-title">${esc(lv.focus ? t('sc.focusDoneTitle') : t('sc.levelDone', { n: lv.level }))}</h2>
        <p class="vb-done-sub" data-testid="sc-done-sub">${esc(t('sc.levelDoneSub', { n: summary.total }))}</p>
        <div class="sc-stats" data-testid="sc-stats">
          <div class="cstat" data-testid="sc-stat-score"><b id="sc-score" data-score="${summary.score}">${summary.score}</b><span>${esc(t('sc.score'))} / ${summary.max}</span></div>
          <div class="cstat" data-testid="sc-stat-acc"><b id="sc-accuracy" data-acc="${summary.accuracy}">${summary.accuracy}%</b><span>${esc(t('sc.accuracy'))}</span></div>
          <div class="cstat" data-testid="sc-stat-first"><b>${summary.firstTry}/${summary.total}</b><span>${esc(t('sc.firstTry'))}</span></div>
        </div>
        <div class="sc-chips" data-testid="sc-chips">
          <span class="sc-chip ok">🎯 ${esc(t('sc.firstTry'))} ${summary.firstTry}</span>
          <span class="sc-chip hint">💡 ${esc(t('sc.hintPass'))} ${summary.hintPass}</span>
          <span class="sc-chip eye">👀 ${esc(t('sc.revealPass'))} ${summary.revealPass}</span>
        </div>
        ${missedHtml}
        <div class="vb-done-actions">
          ${nextLv ? `<button type="button" class="vb-big-btn vb-glow" id="sc-next-level" data-testid="sc-next-level">${esc(t('sc.nextLevel', { n: nextLv.level }))}</button>` : ''}
          <button type="button" class="vb-big-btn vb-share-btn" id="sc-share" data-testid="sc-share">${esc(t('sc.share'))}</button>
          <button type="button" class="vb-big-btn vb-white" id="sc-retry-level" data-testid="sc-retry-level">${esc(t('sc.retryLevel'))}</button>
          <button type="button" class="vb-big-btn vb-white" id="sc-to-levels" data-testid="sc-to-levels">${esc(t('sc.toLevels'))}</button>
          <a class="vb-study-link vb-history-link" id="sc-history" data-testid="sc-history" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener">${esc(t('study.historyBtn'))}</a>
          <a class="vb-study-link vb-guide-link" id="sc-guide" data-testid="sc-guide" href="${esc(SENTENCE_GUIDE_URL)}" target="_blank" rel="noopener">${esc(t('study.sentenceGuideBtn'))}</a>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-scramble' })}
      </div>`;
    play.querySelector('#sc-next-level')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} if (nextLv) beginLevel(nextLv); });
    play.querySelector('#sc-retry-level')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} beginLevel(lv); });
    play.querySelector('#sc-to-levels')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} renderSelect(); });
    play.querySelector('#sc-share')?.addEventListener('click', () => shareDone());
    try { sfx.sfxFanfare(); } catch (_) {}
    burstConfetti();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  // ---------- 📤 완료 → 친구에게 1탭 공유 (?from=share#/scramble 유입 추적) ----------
  async function shareDone() {
    const base = siteBase();
    const url = shareScrambleUrl(base);
    const n = state.sessionDone.length || state.queue.length;
    const title = t('sc.shareTitle');
    const text = t('sc.shareText', { n, url });
    try { sfx.sfxTap(); } catch (_) {}
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const copied = await copyText(text);
    toast(copied ? t('vb.shareCopied') : url, copied ? 2600 : 4000);
  }

  // ---------- QA·개발용 훅 ----------
  window.__ygScramble = {
    get state() { return state; },
    get data() { return data; },
    get levels() { return levels; },
    get avatar() { return avatar; },
    get engine() { return engine; },
    get listening() { return listening; },
    get focus() { return { on: state.focusOn, ids: state.focusIds, hits: state.focusHits, count: state.queue.length }; },
    current() { return currentSentence(); },
    progress() { return readScrambleProgress(); },
    startLevel(n) { const lv = levels.find((l) => l.level === Number(n)); if (!lv) return null; beginLevel(lv); return lv.level; },
    tapTile(tid) { clickTile(tid); },
    tapSlot(idx) { clickSlot(Number(idx)); },
    next() { nextQuestion(); },
    shareDone() { return shareDone(); },
    renderSelect,
    resetProgress() { resetScrambleProgress(); if (state.view === 'select') renderSelect(); },
  };

  // ---------- 정리 ----------
  return () => {
    cancelled = true;
    clearTimers();
    stopRecog();
    setPlayClass(false);
    try { stopSpeak(); } catch (_) {}
    disposeStage();
    try { delete window.__ygScramble; } catch (_) { window.__ygScramble = null; }
  };
}
