// 영고학원 3D 영어 방탈출 — 🎬 제자리 영어 동사 액션 챌린지 (10팩 · 60동사 × 3시제 = 180표현 · verbs.json 확장형)
//   (말문클릭 3D '제자리 동사 액션 챌린지'의 영어 쌍둥이 — 같은 초간단 UX · 7개국어)
//
// · 걷기 0 — 3D 아바타가 제자리에서 "재사용 모션 템플릿 + 소품 교체"로 영어 동사를 보여 줍니다.
// · 4단계 초간단 루프 (7살·처음 배우는 학생도 한 화면에 큰 버튼 하나):
//     ① 👀 보고 👂 들어요 (0.75x 성우 + 동작)  →  ② 👀 보고 👆 골라요 (3개 보기)
//   → ③ 🧩 눌러서 순서대로 만들어요 (영어 글자 블록 조립) → ④ 🎤 듣고 따라 말해요 (0.75x 쉐도우 · 2번 시도 후 듣고 넘어가기)
// · 시제 스위치: 상단 큰 3버튼 [Now | Yesterday ⏪ | Tomorrow ⏩] — 단어·IPA·보기·글자 블록·따라 말하기가 전부 선택 시제로 자동 전환
// · 무료 오픈: 1팩(6동사)은 로그인 없이 100% 무료! 1팩 완료 후 [구글 1초 로그인으로 내 도장·기록 저장하기] 또는 잠긴 2~10팩을 누르면
//   "무료 구글 로그인 1번으로 2~10팩 전체 열려요!" 안내 → 무료 가입(Google)하면 2~10팩 60동사·180표현 전부 열림 + 진행도가 계정에 저장.
//   · 결제/유료 문구 없음. 100% 무료 가입.
// · 진행도: localStorage yg3d_verbs_progress_v1 (시제별 완료 동사 · say) — speak-young-go '내 공부 이력' 카드와 자동 연동
// · 동사·팩 추가는 js/data/verbs.json 에 한 줄만 추가 (코드 수정 0).
import { t, pick, getLang, esc } from '../core/i18n.js';
import { header, bindHeader, footer, bindSource } from './common.js';
import { createEngine, THREE } from '../three/engine.js';
import { createAvatar, AVATAR_LOOKS } from '../three/avatar.js?v=20261224-userblock1';
import { speak, stopSpeak } from '../core/tts.js?v=20261224-userblock1';
import * as sfx from '../core/sfx.js';
import { getAuthUser, subscribeAuth, initAuth, signInGoogle, authErrorMessage, preloadGoogleSdk } from '../core/auth.js?v=20261224-userblock1';
import { fetchVerbCloudDoc, saveVerbCloudDoc } from '../core/verb-account.js?v=20261224-userblock1';
import { lessonUrl, STUDY_DASHBOARD_URL, SENTENCE_GUIDE_URL } from '../data/study-links.js?v=20261224-userblock1';
import { toast, openModal, closeModal, copyText, siteBase } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';
import {
  LEVELS, PLACE_KEYS, MISSION_SIZE, dayStr, addDays, readLevel, writeLevel, levelInfo,
  readHabit, writeHabit, readLookPref, writeLookPref,
  streakInfo, countOn, addVerbToday, recordWrong, dueSrsIds, tryFixSrs,
  buildDailyMission, markMissionDone, missionDoneToday,
  completedVerbSet, placeStats, skillPct, speechDiff,
  nextLoopPlan,
  sharePayload,
} from '../core/verbs-habit.js?v=20261224-userblock1';

const V = '20261222-loop1';
// 3단계 온보딩 문구 키 (동적 키 대신 표로 — i18n 감사가 모든 키 존재를 확인합니다)
const LEVEL_TITLE_KEY = { 1: 'vb.level1Title', 2: 'vb.level2Title', 3: 'vb.level3Title' };
const LEVEL_DESC_KEY = { 1: 'vb.level1Desc', 2: 'vb.level2Desc', 3: 'vb.level3Desc' };
const MAP_KEY = { lobby: 'vb.map.lobby', cafe: 'vb.map.cafe', booth: 'vb.map.booth', airport: 'vb.map.airport' };
const PLACE_EMOJI = { lobby: '🏫', cafe: '☕', booth: '🎤', airport: '✈️' };
const K_PROGRESS = 'yg3d_verbs_progress_v1';
const K_TENSE = 'yg3d_verbs_tense_v1';
const VERBS_JSON = new URL('../data/verbs.json', import.meta.url).href;
const SR = (typeof window !== 'undefined') && (window.SpeechRecognition || window.webkitSpeechRecognition);
const TENSES = ['present', 'past', 'future'];
const TENSE_PALETTE = {
  present: { bg: '#ffe9c6', fog: '#f7d9ae', floor: '#ffd08a', ring: '#ff9a3c', spark: '#fff3d0' },
  past: { bg: '#ecd9b8', fog: '#e2c7a0', floor: '#d9bd8e', ring: '#a9703a', spark: '#fff0d6' },
  future: { bg: '#d7f5ef', fog: '#c4eee6', floor: '#aee7db', ring: '#20a99a', spark: '#eafffb' },
};
let _dataCache = null;

// ---------- 도우미 ----------
export function normalizeTense(tn) { return TENSES.includes(tn) ? tn : 'present'; }
export function readVerbsTense() {
  try { return normalizeTense(localStorage.getItem(K_TENSE)); } catch (_) { return 'present'; }
}
function saveVerbsTense(tn) { try { localStorage.setItem(K_TENSE, normalizeTense(tn)); } catch (_) {} }
export function tenseOf(verb, tn) {
  if (!verb) return null;
  if (verb.tenses && verb.tenses[tn]) return verb.tenses[tn];
  return { en: verb.en || '', ipa: verb.ipa || '', letters: verb.letters || [], breaks: verb.breakAfter != null ? [verb.breakAfter] : [], blockDistractors: verb.blockDistractors || [] };
}
export function verbForm(verb, tn) { const tt = tenseOf(verb, tn); return tt ? (tt.en || '') : ''; }
function verbSyllables(verb, tn) { const tt = tenseOf(verb, tn); return (tt && tt.letters) || []; }
function verbBreaks(verb, tn) {
  const tt = tenseOf(verb, tn);
  if (tt && Array.isArray(tt.breaks)) return tt.breaks;
  if (verb && verb.breakAfter != null) return [verb.breakAfter];
  return [];
}
function verbBlockDistractors(verb, tn) { const tt = tenseOf(verb, tn); return (tt && tt.blockDistractors) || []; }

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

// ---------- 진행률 저장 (익명 · localStorage · 시제별) ----------
function emptyProgress() {
  return { unlocked: 1, say: 0, completed: {}, verbs: {}, tenseVerbs: { present: {}, past: {}, future: {} } };
}
export function readVerbsProgress() {
  try {
    const o = JSON.parse(localStorage.getItem(K_PROGRESS) || '{}') || {};
    const out = emptyProgress();
    out.unlocked = Math.max(1, Number(o.unlocked) || 1);
    out.say = Math.max(0, Number(o.say) || 0);
    out.completed = (o.completed && typeof o.completed === 'object') ? o.completed : {};
    out.verbs = (o.verbs && typeof o.verbs === 'object') ? o.verbs : {};
    // 예전(1~3팩 시절) 진행도 → present 로 이전
    Object.keys(out.verbs).forEach((pid) => {
      out.tenseVerbs.present[pid] = Array.isArray(out.verbs[pid]) ? [...new Set(out.verbs[pid])] : [];
    });
    const tv = o.tenseVerbs && typeof o.tenseVerbs === 'object' ? o.tenseVerbs : null;
    if (tv) {
      TENSES.forEach((tn) => {
        const src = tv[tn] && typeof tv[tn] === 'object' ? tv[tn] : {};
        Object.keys(src).forEach((pid) => {
          const arr = Array.isArray(src[pid]) ? src[pid].slice() : [];
          if (tn === 'present') out.tenseVerbs.present[pid] = [...new Set([...(out.tenseVerbs.present[pid] || []), ...arr])];
          else out.tenseVerbs[tn][pid] = [...new Set(arr)];
        });
      });
    }
    // 호환용 verbs = present 미러
    out.verbs = {};
    Object.keys(out.tenseVerbs.present).forEach((pid) => { out.verbs[pid] = out.tenseVerbs.present[pid].slice(); });
    return out;
  } catch (_) {
    return emptyProgress();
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

// ---------- verbStats 계산 (브리지 전달용) ----------
// { totalCompleted, totalVerbs: 60, packsCompleted, byTense: { present:{done,total}, past:{...}, future:{...} }, updatedAt }
export function computeVerbStats(prog, packsList) {
  const list = packsList || (Array.isArray(packsList) ? packsList : []);
  const totalVerbs = list.reduce((n, p) => n + ((p.verbs || []).length), 0);
  const byTense = {};
  let sum = 0;
  TENSES.forEach((tn) => {
    let done = 0;
    list.forEach((p) => {
      const ids = new Set((prog.tenseVerbs && prog.tenseVerbs[tn] && prog.tenseVerbs[tn][p.id]) || []);
      done += (p.verbs || []).filter((v) => ids.has(v.id)).length;
    });
    byTense[tn] = { done, total: totalVerbs };
    sum += done;
  });
  const packsCompleted = list.filter((p) => prog.completed && prog.completed[p.id] != null).length;
  return { totalCompleted: sum, totalVerbs, packsCompleted, byTense, updatedAt: new Date().toISOString() };
}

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
  let verbById = {};
  let engine = null, avatar = null;
  let stageFloor = null, stageRing = null, stageSpark = null;
  let recog = null, listening = false;
  let idleTimer = 0, sayTimer = 0;
  let cloudTimer = 0;
  let offAuth = null;
  let loginSyncPromise = null;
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
    sessionDoneByTense: {},
    tense: readVerbsTense(),
    loggedIn: !!getAuthUser(),
    syncedUid: '',
    authBusy: false,
    loginError: '',
    saveCardDismissed: false,
    // 🧸 20261222-duo2: 3단계 온보딩 · 오늘 3분 습관 엔진 · 색깔 교정 카드 · 캐릭터 꾸미기
    level: readLevel(),          // 0 = 아직 안 고름(첫 진입 온보딩), 1|2|3
    onboard: readLevel() === 0,  // 첫 진입에 딱 1번 묻습니다
    daily: false,                // 지금 진행 중인 세션이 "오늘 3분 미션"인지
    srsFirst: new Set(),         // 이번 미션에서 어제 틀린 동사로 다시 나온 ID
    fixedToday: new Set(),       // 오늘 다시 맞힌 어제의 틀린 동사
    corr: null,                  // 따라 말하기 색깔 교정 카드 데이터 { heard, target }
    look: readLookPref() || 'sky',
    chipRate: 1,                 // 🔁 완료 화면 동사 칩 발음 속도 (1.0x / 0.75x)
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
  <div class="wrap vb-wrap tense-${state.tense}">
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
      verbById = {};
      packs.forEach((p) => (p.verbs || []).forEach((v) => { verbById[v.id] = v; }));
      renderSelect();
      // 홈의 [▶ 오늘 3분 시작] 카드로 들어온 경우(#/verbs?start=1) — 난이도를 골랐으면 바로 오늘의 3분 미션 시작!
      if (query.start && readLevel()) startDailyMission();
      // 로그인 상태로 돌아온 경우: 계정 기록 합치기 (비로그인이면 아무 일도 안 함)
      initAuth().then(() => {
        const u = getAuthUser();
        if (u && !cancelled) handleLoggedIn(u).catch(() => {});
      }).catch(() => {});
      const wantPack = Number(query.pack);
      if (wantPack && canOpenPack(packs.find((p) => p.id === wantPack))) startPack(wantPack);
    } catch (e) {
      if (cancelled) return;
      console.warn('[verbs] load failed', e);
      const sel = root.querySelector('#vb-select');
      if (sel) {
        sel.innerHTML = `<div class="vb-error"><span aria-hidden="true">😢</span><p>${esc(t('vb.loadError'))}</p><button type="button" class="btn btn-amber" id="vb-retry">${esc(t('vb.retry'))}</button></div>`;
        sel.querySelector('#vb-retry')?.addEventListener('click', () => { location.reload(); });
      }
    }
  })();

  // ---------- 로그인(무료 가입) · 계정 동기화 ----------
  offAuth = subscribeAuth((u) => {
    const uid = (u && u.uid) || '';
    const prev = state.loggedIn;
    state.loggedIn = !!uid;
    if (uid) {
      if (data && packs.length && uid !== state.syncedUid) handleLoggedIn(u).catch(() => {});
    } else {
      state.syncedUid = '';
      if (prev) refreshAfterAuthChange();
    }
  });

  function canOpenPack(pack) {
    if (!pack) return false;
    if (getAuthUser()) return true; // 무료 구글 로그인 = 2~10팩 전체 오픈
    return Number(pack.id) === 1;    // 비로그인 = 1팩 무료
  }

  function completedVerbIds(pr) {
    const set = new Set();
    packs.forEach((p) => TENSES.forEach((tn) => ((pr.tenseVerbs && pr.tenseVerbs[tn] && pr.tenseVerbs[tn][p.id]) || []).forEach((id) => set.add(id))));
    const out = [];
    packs.forEach((p) => (p.verbs || []).forEach((v) => { if (set.has(v.id) && !out.includes(v.id)) out.push(v.id); }));
    return out;
  }

  function buildCloudPayload(pr, uid) {
    return {
      schema: 1,
      uid: uid || '',
      site: 'younggo-3d-escape',
      updatedAt: new Date().toISOString(),
      progress: { unlocked: pr.unlocked, completed: pr.completed, verbs: pr.verbs, tenseVerbs: pr.tenseVerbs, say: pr.say || 0 },
      say: pr.say || 0,
      verbStats: computeVerbStats(pr, packs),
      completedVerbs: completedVerbIds(pr),
    };
  }

  function mergeProgress(local, remote) {
    const r = remote && typeof remote === 'object' ? remote : {};
    const out = emptyProgress();
    out.unlocked = Math.max(Number(local.unlocked) || 1, Number(r.unlocked) || 1);
    out.say = Math.max(Number(local.say) || 0, Number(r.say) || 0);
    TENSES.forEach((tn) => {
      const l = (local.tenseVerbs && local.tenseVerbs[tn]) || {};
      const rr = (r.tenseVerbs && r.tenseVerbs[tn]) || {};
      const keys = new Set([...Object.keys(l), ...Object.keys(rr)]);
      keys.forEach((k) => {
        out.tenseVerbs[tn][k] = [...new Set([...(Array.isArray(l[k]) ? l[k] : []), ...(Array.isArray(rr[k]) ? rr[k] : [])])];
      });
    });
    Object.keys(out.tenseVerbs.present).forEach((k) => { out.verbs[k] = out.tenseVerbs.present[k].slice(); });
    const ckeys = new Set([...Object.keys(local.completed || {}), ...Object.keys(r.completed || {})]);
    ckeys.forEach((k) => {
      const l = (local.completed || {})[k];
      const rr = (r.completed || {})[k];
      if (l && rr) {
        out.completed[k] = {
          ...rr, ...l,
          at: [l.at, rr.at].filter(Boolean).sort().slice(-1)[0] || l.at || rr.at,
        };
      } else out.completed[k] = l || rr;
    });
    return out;
  }

  function writeStatsFromProgress(pr) {
    // 영고학원 3D는 별도 교실 브리지가 없습니다 — 통계는 진행도에서 그때그때 계산합니다.
    return computeVerbStats(pr, packs);
  }

  async function pushCloud(pr) {
    const u = getAuthUser();
    if (!u || !u.uid) return { ok: false, status: 0 };
    return saveVerbCloudDoc(u.uid, buildCloudPayload(pr, u.uid));
  }
  function scheduleCloudPush() {
    if (!getAuthUser()) return;
    if (cloudTimer) clearTimeout(cloudTimer);
    cloudTimer = setTimeout(() => { cloudTimer = 0; if (cancelled) return; pushCloud(readVerbsProgress()).catch(() => {}); }, 600);
  }

  function handleLoggedIn(u) {
    if (!u || !u.uid) return Promise.resolve();
    if (loginSyncPromise) return loginSyncPromise;
    state.syncedUid = u.uid;
    loginSyncPromise = (async () => {
      state.loggedIn = true; state.authBusy = false; state.loginError = '';
      let pr = readVerbsProgress();
      const remote = await fetchVerbCloudDoc(u.uid).catch(() => null);
      if (remote && remote.progress && typeof remote.progress === 'object') pr = mergeProgress(pr, remote.progress);
      pr.unlocked = Math.max(pr.unlocked, packs.length); // 무료 가입만으로 2~10팩 60동사·180표현 전체 오픈
      pr.say = Math.max(Number(pr.say) || 0, Number(remote && (remote.say || (remote.progress && remote.progress.say))) || 0);
      saveProgress(pr);
      await pushCloud(pr).catch(() => {});
      state.saveCardDismissed = false;
      closeModal();
      try { toast(t('vb.loginSavedToast')); } catch (_) {}
      refreshAfterAuthChange();
    })().finally(() => { loginSyncPromise = null; });
    return loginSyncPromise;
  }

  function refreshAfterAuthChange() {
    if (cancelled) return;
    if (state.view === 'select') renderSelect();
    else if (state.view === 'done' && state.pack) { if (state.pack.virtual) renderDailyDone(state.pack); else renderDone(state.pack); }
    else if (state.view === 'play') updateTenseUi();
  }

  function setLoginButtonsBusy(on) {
    document.querySelectorAll('#vb-save-login, #vb-modal-google').forEach((b) => {
      b.disabled = !!on;
      b.classList.toggle('busy', !!on);
      b.textContent = on ? t('vb.loggingIn') : t('vb.googleLoginBtn');
    });
  }

  async function onGoogleLogin() {
    if (state.authBusy) return;
    state.authBusy = true; state.loginError = '';
    setLoginButtonsBusy(true);
    try {
      preloadGoogleSdk();
      const res = await signInGoogle();
      if (res && res.redirecting) return; // 같은 탭 리다이렉트로 이어서 로그인
      const u = getAuthUser();
      if (!u) throw new Error('auth-failed');
      await handleLoggedIn(u);
      setLoginButtonsBusy(false);
    } catch (e) {
      state.authBusy = false;
      state.loginError = authErrorMessage(e);
      setLoginButtonsBusy(false);
      const errEl = document.querySelector('#modal-root #vb-modal-err') || root.querySelector('#vb-save-err');
      if (errEl) { errEl.textContent = state.loginError; errEl.hidden = false; }
      try { toast(state.loginError); } catch (_) {}
    }
  }

  function guestLoginModalHtml() {
    return `
      <button class="x" data-close aria-label="${esc(t('common.close'))}">✕</button>
      <div class="vb-login-modal" data-testid="vb-login-modal">
        <span class="vb-login-emoji" aria-hidden="true">🎁</span>
        <h3>${esc(t('vb.guestModalTitle'))}</h3>
        <p class="vb-login-lead">${esc(t('vb.guestModalDesc'))}</p>
        <button type="button" class="vb-google-btn" id="vb-modal-google" data-testid="vb-modal-google">${esc(t('vb.googleLoginBtn'))}</button>
        <p class="vb-login-note">${esc(t('vb.loginNote'))}</p>
        <p class="vb-login-err" id="vb-modal-err" data-testid="vb-login-err" hidden></p>
        <button type="button" class="vb-later-btn" data-close data-testid="vb-modal-later">${esc(t('vb.later'))}</button>
      </div>`;
  }
  function openGuestLoginModal() {
    openModal(guestLoginModalHtml(), {
      cls: 'vb-login-dialog',
      onMount: (m) => {
        m.querySelector('#vb-modal-google')?.addEventListener('click', onGoogleLogin);
      },
    });
    preloadGoogleSdk();
  }

  // =========================================================
  // 시제 스위치 (지금 · 어제 · 내일) — 7개국어
  // =========================================================
  function tenseBarHtml(where) {
    const btns = TENSES.map((tn) => `
      <button type="button" class="vb-tense-btn tb-${tn}${state.tense === tn ? ' on' : ''}" data-tense="${tn}" data-testid="vb-tense-${tn}" aria-pressed="${state.tense === tn ? 'true' : 'false'}">
        <span class="vb-tense-main">${esc(t('vb.tense.' + tn))}</span>
        <span class="vb-tense-sub">${esc(t('vb.tense.sub.' + tn))}</span>
      </button>`).join('');
    return `<div class="vb-tense-switch" role="group" aria-label="${esc(t('vb.tenseAria'))}" data-testid="vb-tense-switch-${where}">${btns}</div>`;
  }
  function bindTenseBar(container) {
    container.querySelectorAll('.vb-tense-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        try { sfx.sfxTap(); } catch (_) {}
        setTense(btn.dataset.tense);
      });
    });
  }
  function setTense(tn) {
    tn = normalizeTense(tn);
    if (state.tense === tn) return;
    state.tense = tn;
    saveVerbsTense(tn);
    if (state.view === 'select') { renderSelect(); return; }
    if (state.view === 'play' && state.current) {
      clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
      state.stepDone = false; state.busy = false; state.sayTries = 0;
      syncSessionDone();
      paintWord(state.current.verb);
      updateTenseUi();
      updateCount();
      const curStep = state.step;
      if (curStep === 1) renderStep1();
      else if (curStep === 2) renderStep2();
      else if (curStep === 3) renderStep3();
      else renderStep4();
    }
  }
  function updateTenseUi() {
    const wrap = root.querySelector('.vb-wrap');
    if (wrap) {
      wrap.classList.remove('tense-present', 'tense-past', 'tense-future');
      wrap.classList.add('tense-' + state.tense);
    }
    root.querySelectorAll('.vb-tense-btn').forEach((b) => {
      const on = b.dataset.tense === state.tense;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    const pal = TENSE_PALETTE[state.tense] || TENSE_PALETTE.present;
    if (engine) {
      try {
        if (engine.scene.background && engine.scene.background.set) engine.scene.background.set(pal.bg);
        else engine.scene.background = new THREE.Color(pal.bg);
        if (engine.scene.fog) engine.scene.fog.color.set(pal.fog);
      } catch (_) {}
    }
    if (stageFloor) { try { stageFloor.material.color.set(pal.floor); } catch (_) {} }
    if (stageRing) { try { stageRing.material.color.set(pal.ring); } catch (_) {} }
    if (stageSpark) { try { stageSpark.color.set(pal.spark); } catch (_) {} }
    const badge = root.querySelector('#vb-tense-badge');
    if (badge) {
      if (state.tense === 'present') { badge.hidden = true; badge.textContent = ''; }
      else {
        badge.hidden = false;
        badge.textContent = t('vb.tense.badge.' + state.tense);
        badge.className = 'vb-tense-badge tb-' + state.tense;
      }
    }
  }

  // =========================================================
  // 팩 선택 화면
  // =========================================================
  // ---------- 🎯 공용 도우미: 동사 목록 · 동네 지도 · 온보딩 · 오늘의 3분 카드 ----------
  function flatVerbList() { return packs.flatMap((p) => (p.verbs || [])); }
  function allVerbIds() { return flatVerbList().map((v) => v.id); }
  function accessibleVerbIds() {
    const out = [];
    packs.forEach((p) => { if (canOpenPack(p)) (p.verbs || []).forEach((v) => out.push(v.id)); });
    return out;
  }
  function mapHtml(completedSet, nextKey = '') {
    const st = placeStats(allVerbIds(), completedSet);
    return `<div class="vb-map" data-testid="vb-map">
      <div class="vb-map-head"><b>${esc(t('vb.mapTitle'))}</b><span>${esc(t('vb.mapHint'))}</span></div>
      <div class="vb-map-grid">
        ${PLACE_KEYS.map((k) => {
          const row = st[k];
          return `<div class="vb-map-place${row.pct > 0 ? ' lit' : ''}${row.doneAll ? ' full' : ''}${nextKey === k ? ' next' : ''}" data-testid="vb-map-${k}" data-pct="${row.pct}" style="--vb-pct:${row.pct}%">
            <span class="vb-map-em" aria-hidden="true">${PLACE_EMOJI[k] || '📍'}</span>
            <b class="vb-map-name" title="${esc(t(MAP_KEY[k]))}">${esc(t('vb.mapName.' + k))}</b>
            <span class="vb-map-bar"><i style="width:${row.pct}%"></i></span>
            <small class="vb-map-count">${esc(t('vb.packProgress', { done: row.done, total: row.total }))}</small>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  }
  function lookChipsHtml() {
    const cur = state.look || 'sky';
    return `<div class="vb-looks" data-testid="vb-looks" role="group" aria-label="${esc(t('vb.looksAria'))}">${AVATAR_LOOKS.map((l) => `<button type="button" class="vb-look-chip${cur === l.id ? ' on' : ''}" data-look="${l.id}" data-testid="vb-look-${l.id}" aria-pressed="${cur === l.id ? 'true' : 'false'}" title="${esc(t('vb.lookTitle'))}">${l.emoji}</button>`).join('')}</div>`;
  }
  function onboardHtml() {
    const cur = state.level || 0;
    return `<div class="vb-onboard" data-testid="vb-onboard">
      <h2 class="vb-onboard-title">${esc(t('vb.onboardTitle'))}</h2>
      <p class="vb-onboard-sub">${esc(t('vb.onboardSub'))}</p>
      <div class="vb-level-grid">
        ${LEVELS.map((lv) => `<button type="button" class="vb-level-btn lv-${lv.id}${cur === lv.id ? ' on' : ''}" data-level="${lv.id}" data-testid="vb-level-${lv.id}">
          <b>${esc(t(LEVEL_TITLE_KEY[lv.id]))}</b>
          <span>${esc(t(LEVEL_DESC_KEY[lv.id]))}</span>
        </button>`).join('')}
      </div>
      ${cur ? `<button type="button" class="vb-mini-btn" id="vb-onboard-cancel" data-testid="vb-onboard-cancel">${esc(t('common.cancel'))}</button>` : ''}
    </div>`;
  }
  function todayCardHtml(pr) {
    const today = dayStr();
    const h = readHabit();
    const si = streakInfo(h, today);
    const due = dueSrsIds(h, today).filter((id) => verbById[id]);
    const mission = buildDailyMission({ allIds: allVerbIds(), progress: pr, level: state.level || 1, habit: h, accessibleIds: accessibleVerbIds(), today });
    const doneToday = countOn(h, today);
    const completed = completedVerbSet(pr, packs);
    const plan = nextLoopPlan({ allIds: allVerbIds(), progress: pr, packs, level: state.level || 1, accessibleIds: accessibleVerbIds(), habit: h, today, size: MISSION_SIZE });
    const streakTxt = si.streak > 0 ? t('vb.streakN', { n: si.streak }) : t('vb.streakStart');
    const hintTxt = si.hint === 'today' ? t('vb.streakHit') : (si.hint === 'pending' ? t('vb.streakPending') : t('vb.streakZero'));
    return `
    <div class="vb-today" data-testid="vb-today">
      <div class="vb-streak-row">
        <span class="vb-streak${si.alive ? ' on' : ''}" data-testid="vb-streak" data-streak="${si.streak}" data-hint="${si.hint}">${esc(streakTxt)}</span>
        <span class="vb-streak-hint" data-testid="vb-streak-hint">${esc(hintTxt)}</span>
        ${doneToday ? `<span class="vb-today-chip" data-testid="vb-today-count">${esc(t('vb.todayCount', { n: doneToday }))}</span>` : ''}
      </div>
      <button type="button" class="vb-cta-today" id="vb-today-start" data-testid="vb-today-start">
        <span class="vb-cta-main">${esc(t('vb.ctaToday'))}</span>
        <span class="vb-cta-sub">${esc(t('vb.ctaTodaySub', { n: mission.length }))}</span>
      </button>
      ${due.length ? `<p class="vb-srs-ready" data-testid="vb-srs-ready">${esc(t('vb.srsReady', { n: due.length }))}</p>` : ''}
      <div class="vb-level-line">
        <span class="vb-level-chip" data-testid="vb-level-chip">${esc(t(LEVEL_TITLE_KEY[state.level] || 'vb.level1Title'))} · ${esc(t(LEVEL_DESC_KEY[state.level] || 'vb.level1Desc'))}</span>
        <button type="button" class="vb-link-btn" id="vb-level-change" data-testid="vb-level-change">${esc(t('vb.levelChange'))}</button>
      </div>
      ${mapHtml(completed, plan.kind === 'zone' ? plan.place : '')}
      <div class="vb-looks-row">
        <span class="vb-looks-label">${esc(t('vb.lookLabel'))}</span>
        ${lookChipsHtml()}
      </div>
    </div>`;
  }

  // =========================================================
  // 팩 선택 화면 (첫 진입 = 3단계 온보딩 → 선택 후엔 큰 [▶ 오늘 3분 시작] 하나!)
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
    const sp = { shadowAttempts: pr.say || 0 };
    const loggedIn = !!getAuthUser();
    state.loggedIn = loggedIn;
    const user = getAuthUser();
    const totalVerbs = packs.reduce((n, p) => n + ((p.verbs || []).length), 0);
    const stats = computeVerbStats(pr, packs);
    const cards = packs.map((p) => {
      const unlocked = loggedIn ? true : Number(p.id) === 1;
      const guestLocked = !unlocked && Number(p.id) > 1;
      const guestHead = guestLocked && Number(p.id) === 2 && pr.completed && pr.completed[1] != null;
      const verbs = p.verbs || [];
      const doneIds = verbs.filter((v) => ((pr.tenseVerbs[state.tense] || {})[p.id] || []).includes(v.id)).length;
      const completedThis = verbs.length > 0 && doneIds === verbs.length;
      const completedAny = pr.completed[p.id] != null;
      const emojis = verbs.map((v) => `<span class="vb-mini-em" aria-hidden="true">${esc(v.emoji || '🎬')}</span>`).join('');
      return `
      <button type="button" class="vb-pack-card ${unlocked ? 'unlocked' : 'locked'}${completedThis ? ' done' : ''}${guestHead ? ' login-cta' : ''}" data-pack="${p.id}" data-testid="vb-pack-${p.id}" data-unlocked="${unlocked ? '1' : '0'}" data-guest-locked="${guestLocked ? '1' : '0'}" style="--vb-accent:${esc(p.color || '#ff9a3c')}">
        <span class="vb-pack-top">
          <span class="vb-pack-emoji" aria-hidden="true">${esc(p.emoji || '📦')}</span>
          <span class="vb-pack-no">${esc(t('vb.packLabel', { n: p.id }))}</span>
          <span class="vb-pack-flag" aria-hidden="true">${completedAny ? '🏆' : (unlocked ? '' : (guestHead ? '🎁' : '🔒'))}</span>
        </span>
        <b class="vb-pack-title">${esc(pick(p.title))}</b>
        <span class="vb-pack-sub">${esc(pick(p.subtitle))}</span>
        <span class="vb-pack-verbs">${unlocked ? emojis : '<span class="vb-pack-q">? ? ? ? ? ?</span>'}</span>
        <span class="vb-pack-foot">
          ${unlocked
            ? `<span class="vb-pack-done">${esc(t('vb.packProgress', { done: doneIds, total: verbs.length }))}</span>
               <span class="vb-pack-go">${esc(completedThis ? t('vb.replayPack') : t('vb.start'))}</span>`
            : `<span class="vb-pack-lockmsg">${esc(guestLocked ? t(guestHead ? 'vb.guestPackOpen' : 'vb.guestPackLock') : t('vb.locked'))}${guestLocked ? '' : ' · ' + esc(t('vb.lockedHint'))}</span>`}
        </span>
      </button>`;
    }).join('');
    const nextPack = packs.find((p) => p.id === pr.unlocked);
    const statusTxt = nextPack ? `${t('vb.packLabel', { n: nextPack.id })} · ${pick(nextPack.title)}` : t('vb.allClear');
    const expDone = TENSES.reduce((n, tn) => n + stats.byTense[tn].done, 0);
    const showOnboard = state.onboard || !state.level;
    const fromShare = (() => { try { return new URLSearchParams(location.search).get('from') === 'share' || String(query.from || '') === 'share'; } catch (_) { return false; } })();
    sel.innerHTML = `
      <div class="vb-select-head">
        <a class="vb-back-home" href="#/">${esc(t('vb.backHome'))}</a>
        <span class="vb-badge">${esc(t('vb.homeBadge'))}</span>
        <h1>${esc(t('vb.homeTitle'))}</h1>
        <p class="vb-lead">${esc(t('vb.packsSub'))}</p>
        ${fromShare ? `<p class="vb-from-share" data-testid="vb-from-share">${esc(t('vb.fromShare'))}</p>` : ''}
        ${showOnboard ? onboardHtml() : todayCardHtml(pr)}
        <div class="vb-flow" aria-hidden="true"><span>👀👂</span><i>→</i><span>👆</span><i>→</i><span>🧩</span><i>→</i><span>🎤</span></div>
        <div class="vb-select-tense">
          ${tenseBarHtml('select')}
          <p class="vb-tense-hint" data-testid="vb-tense-hint">${esc(t('vb.tenseHint'))}</p>
        </div>
        <div class="vb-select-meta">
          <span class="vb-meta-chip">🎯 ${esc(t('vb.verbsN', { n: totalVerbs }))}</span>
          <span class="vb-meta-chip">📚 ${esc(t('vb.expressionsDone', { done: expDone, total: totalVerbs * 3 }))}</span>
          <span class="vb-meta-chip">${esc(statusTxt)}</span>
          <span class="vb-meta-chip">${esc(t('vb.practiceCount', { n: sp.shadowAttempts || 0 }))}</span>
          ${loggedIn ? `<span class="vb-meta-chip vb-meta-account" data-testid="vb-account-chip">👤 ${esc(t('vb.accountChip', { name: (user && (user.displayName || user.email || 'Google')) || 'Google' }))}</span>` : ''}
        </div>
        ${!loggedIn ? `<p class="vb-free-note" data-testid="vb-free-note">${esc(t('vb.freeNote'))}</p>` : ''}
      </div>
      <details class="vb-more-packs" data-testid="vb-more-packs">
        <summary data-testid="vb-more-packs-summary">${esc(t('vb.morePacks'))}</summary>
        <div class="vb-pack-grid" data-testid="vb-pack-grid">${cards}</div>
      </details>
      <div class="vb-select-foot">
        <a class="vb-study-link" href="${esc(lessonUrl('a1'))}" target="_blank" rel="noopener" data-testid="vb-study-link">${esc(t('vb.studyMore'))}</a>
          <a class="vb-study-link vb-history-link" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener" data-testid="vb-study-history">${esc(t('study.historyBtn'))}</a>
          <a class="vb-study-link vb-guide-link" href="${esc(SENTENCE_GUIDE_URL)}" target="_blank" rel="noopener" data-testid="vb-sentence-guide">${esc(t('study.sentenceGuideBtn'))}</a>
      </div>`;
    bindTenseBar(sel);
    updateTenseUi();
    sel.querySelectorAll('.vb-pack-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.pack);
        const p = packs.find((x) => x.id === id);
        if (!p) return;
        if (!canOpenPack(p)) {
          try { sfx.sfxTap(); } catch (_) {}
          openGuestLoginModal();
          return;
        }
        try { sfx.sfxTap(); } catch (_) {}
        startPack(id);
      });
    });
    // 첫 진입 3단계 온보딩: 🌱 처음이에요 / 🌿 조금 해요 / 🌳 혼자 다녀요 (딱 1번 질문 · localStorage 기억)
    sel.querySelectorAll('.vb-level-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        try { sfx.sfxTap(); } catch (_) {}
        state.level = writeLevel(Number(btn.dataset.level));
        state.onboard = false;
        renderSelect();
      });
    });
    sel.querySelector('#vb-onboard-cancel')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} state.onboard = false; renderSelect(); });
    sel.querySelector('#vb-level-change')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} state.onboard = true; renderSelect(); });
    // ▶ 오늘 3분 시작 (첫 화면 메인 CTA 딱 1개)
    sel.querySelector('#vb-today-start')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} startDailyMission(); });
    // 🎨 캐릭터 컬러/모자 1탭 변경 (localStorage 기억)
    sel.querySelectorAll('.vb-look-chip').forEach((b) => {
      b.addEventListener('click', () => {
        try { sfx.sfxTap(); } catch (_) {}
        state.look = b.dataset.look;
        writeLookPref(state.look);
        sel.querySelectorAll('.vb-look-chip').forEach((x) => {
          const on = x.dataset.look === state.look;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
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
    engine = null; stageFloor = null; stageRing = null; stageSpark = null;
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
    const pal = TENSE_PALETTE[state.tense] || TENSE_PALETTE.present;
    try {
      engine = createEngine(host);
      engine.scene.background = new THREE.Color(pal.bg);
      if (engine.scene.fog) engine.scene.fog.color.set(pal.fog);
      engine.camera.fov = 38;
      engine.camera.updateProjectionMatrix();
      engine.camera.position.set(0, 1.0, 3.15);
      engine.camera.lookAt(0, 0.8, 0);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), new THREE.MeshStandardMaterial({ color: pal.floor, roughness: 0.85 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = 0.002;
      engine.scene.add(floor); stageFloor = floor;
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.56, 48), new THREE.MeshBasicMaterial({ color: pal.ring, side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005;
      engine.scene.add(ring); stageRing = ring;
      const spark = new THREE.PointLight(pal.spark, 10, 9, 2);
      spark.position.set(0, 2.3, 2.3);
      engine.scene.add(spark); stageSpark = spark;
      const lk = (state.look && AVATAR_LOOKS.some((l) => l.id === state.look)) ? state.look : 'sky';
      avatar = createAvatar({ look: lk });
      avatar.root.position.set(0, 0, 0);
      avatar.root.rotation.y = 0;
      engine.scene.add(avatar.root);
      engine.onUpdate((dt, tm) => { if (avatar) avatar.update(dt, tm); });
      root.querySelector('#vb-fallback')?.setAttribute('hidden', '');
      stage.classList.add('has-3d');
    } catch (e) {
      console.warn('[verbs] WebGL unavailable — 2D fallback', e && e.message);
      engine = null; avatar = null; stageFloor = null; stageRing = null; stageSpark = null;
      host.remove();
      stage.classList.add('vb-2d');
      const fb = root.querySelector('#vb-fallback');
      if (fb) fb.hidden = false;
    }
    updateTenseUi();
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
    if (avatar) { try { avatar.setMood('idle'); } catch (_) {} avatar.playTemplate(verb.motionTemplate, verb.prop || 'none'); }
    else fallbackMotion(verb);
    if (voice) { try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {} }
  }

  function burstConfetti() {
    const el = root.querySelector('#vb-confetti');
    if (!el) return;
    const colors = ['#ffcf5a', '#ff8a2a', '#2fd28c', '#60a5fa', '#ff6fa5', '#a78bfa'];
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
      try { avatar.setMood('happy'); } catch (_) {}       // ^ ^ 눈웃음 + 폴짝 점프
      avatar.playTemplate('HAPPY_LAUGH', 'none', { speed: 1.3 });
      later(() => { if (avatar && avatar.animName === 'tpl_HAPPY_LAUGH') avatar.stop(); }, 1200);
    } else {
      fallbackMotion({ emoji: '🎉' });
    }
    burstConfetti();
  }

  // 오답(2~3단계) → 🎭 • • 어리둥절 + 고개 갸웃 + 🔁 다음에 다시 나오도록 SRS 저장
  function noteWrong(verb) {
    if (avatar) { try { avatar.setMood('oops'); } catch (_) {} }
    if (!verb || !verb.id) return;
    try {
      const h = recordWrong(readHabit(), verb.id, dayStr());
      writeHabit(h);
      state.habit = h;
    } catch (_) {}
  }
  // 🎉 어제/직전에 틀린 동사를 오늘 맞혔을 때 큰 한 줄 축하
  function showReviewWin() {
    const el = root.querySelector('#vb-review-win');
    if (!el) return;
    el.textContent = t('vb.srsWin');
    el.hidden = false;
    el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop');
  }

  // =========================================================
  // 팩 시작 · 진행
  // =========================================================
  function leavePlay() {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    state.busy = true;
    disposeStage();
  }

  function syncSessionDone() {
    if (!state.pack || !state.sessionDoneByTense) return;
    if (state.sessionDoneByTense[state.tense]) state.sessionDone = new Set(state.sessionDoneByTense[state.tense]);
  }

  function beginSession(pack, { daily = false, srsIds = [] } = {}) {
    leavePlay();
    state.view = 'play';
    state.pack = pack;
    state.daily = !!daily;
    state.srsFirst = new Set(srsIds || []);
    state.fixedToday = new Set();
    state.corr = null;
    const srsSet = new Set(srsIds || []);
    state.queue = (pack.verbs || []).map((v) => ({ verb: v, repeat: false, srs: srsSet.has(v.id) }));
    state.qi = 0;
    state.step = 1;
    state.current = null;
    state.busy = false;
    state.stepDone = false;
    state.sayTries = 0;
    state.missedIds = new Set();
    state.sessionDone = new Set();
    state.sessionDoneByTense = {};
    const pr = readVerbsProgress();
    if (!daily) TENSES.forEach((tn) => { state.sessionDoneByTense[tn] = new Set((pr.tenseVerbs[tn][pack.id] || [])); });
    syncSessionDone();

    const sel = root.querySelector('#vb-select');
    const play = root.querySelector('#vb-play');
    sel.hidden = true;
    play.hidden = false;
    const chipLabel = daily
      ? esc(pack.title || '')
      : `${esc(pack.emoji || '📦')} ${esc(t('vb.packLabel', { n: pack.id }))} ${esc(pick(pack.title))}`;
    play.innerHTML = `
      <div class="vb-top">
        <button type="button" class="vb-exit" id="vb-exit" data-testid="vb-exit">${esc(t('vb.exit'))}</button>
        <div class="vb-top-mid">
          <span class="vb-pack-chip" style="--vb-accent:${esc(pack.color || '#ff9a3c')}">${chipLabel}</span>
          <span class="vb-count" id="vb-count" data-testid="vb-count"></span>
        </div>
        <div class="vb-step-dots" id="vb-step-dots" aria-hidden="true"><i data-s="1"></i><i data-s="2"></i><i data-s="3"></i><i data-s="4"></i></div>
      </div>
      <div class="vb-review-win" id="vb-review-win" data-testid="vb-review-win" hidden></div>
      <div class="vb-play-tense">${tenseBarHtml('play')}</div>
      <div class="vb-grid">
        <div class="vb-stage-col">
          <!-- 🧾 단어 카드 = 3D 무대 '밖' 상단 배너 (아바타 얼굴·몸을 1px도 가리지 않음 · 2026-12-22 겹침 수리) -->
          <div class="vb-word" id="vb-word" data-testid="vb-word">
            <span class="vb-word-emoji" id="vb-word-emoji" aria-hidden="true">🎬</span>
            <b class="vb-word-ko" id="vb-word-main" data-testid="vb-word-main"></b>
            <span class="vb-word-roman" id="vb-word-ipa" data-testid="vb-word-ipa"></span>
            <span class="vb-word-mean" id="vb-word-mean" data-testid="vb-word-mean"></span>
            <div class="vb-word-flags">
              <div class="vb-repeat-badge" id="vb-repeat-badge" data-testid="vb-repeat-badge" hidden>${esc(t('vb.repeatBadge'))}</div>
              <div class="vb-repeat-badge vb-srs-badge" id="vb-srs-badge" data-testid="vb-srs-badge" hidden>${esc(t('vb.srsBadge'))}</div>
              <div class="vb-tense-badge" id="vb-tense-badge" data-testid="vb-tense-badge" hidden></div>
            </div>
          </div>
          <div class="vb-stage" id="vb-stage" data-testid="vb-stage">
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
    bindTenseBar(play);
    buildStage();
    showEntry(0);
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  function startPack(packId) {
    const pack = packs.find((p) => p.id === packId);
    if (!pack || !canOpenPack(pack)) return;
    beginSession(pack, { daily: false });
  }

  // ▶ 오늘 3분 시작 — 레벨 풀에서 5개 동사(어제 틀린 동사는 첫 문항부터 자동 재출제)
  function startDailyMission() {
    const today = dayStr();
    const pr = readVerbsProgress();
    const h = readHabit();
    const ids = buildDailyMission({
      allIds: allVerbIds(), progress: pr, level: state.level || 1, habit: h,
      accessibleIds: accessibleVerbIds(), today, size: MISSION_SIZE,
    });
    const verbs = ids.map((id) => verbById[id]).filter(Boolean);
    if (!verbs.length) { startPack(1); return; }
    const dueSet = new Set(dueSrsIds(h, today));
    const dailyPack = {
      id: 'daily', virtual: true, daily: true, emoji: '🔥', color: '#ff9a3c',
      title: t('vb.dailyChip'), subtitle: '', verbs,
    };
    beginSession(dailyPack, { daily: true, srsIds: verbs.map((v) => v.id).filter((id) => dueSet.has(id)) });
  }

  function paintWord(verb) {
    const qEmoji = root.querySelector('#vb-word-emoji');
    const qMain = root.querySelector('#vb-word-main');
    const qIpa = root.querySelector('#vb-word-ipa');
    const qMean = root.querySelector('#vb-word-mean');
    const tf = tenseOf(verb, state.tense) || {};
    if (qEmoji) qEmoji.textContent = verb.emoji || '🎬';
    // 주인공은 선택한 시제의 영어 표현 (Now: eat · Yesterday: ate · Tomorrow: will eat)
    if (qMain) qMain.textContent = tf.en || verb.en || '';
    if (qIpa) qIpa.textContent = tf.ipa || verb.ipa || '';
    // 뜻은 지금 UI 언어로 크게! (한국어 UI면 "먹어요", English UI면 "eat rice")
    if (qMean) qMean.textContent = pickMean(verb);
  }
  function updateCount() {
    const count = root.querySelector('#vb-count');
    if (!count || !state.pack) return;
    const total = (state.pack.verbs || []).length;
    const done = Math.min(total, state.sessionDone.size);
    count.textContent = `${done} / ${total}`;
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
    paintWord(verb);
    const badge = root.querySelector('#vb-repeat-badge');
    if (badge) badge.hidden = !cur.repeat;
    const srsBadge = root.querySelector('#vb-srs-badge');
    if (srsBadge) srsBadge.hidden = !cur.srs;
    const rw = root.querySelector('#vb-review-win');
    if (rw) { rw.hidden = true; rw.textContent = ''; }
    updateCount();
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
    const wrongIds = (verb.distractorIds || []).filter((id) => id !== verb.id && verbById[id]).slice(0, 2);
    const choices = shuffle([verb, ...wrongIds.map((id) => verbById[id])]);
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <div class="vb-picks" role="group" aria-label="${esc(t('vb.step2'))}">
        ${choices.map((v) => `<button type="button" class="vb-pick" data-vid="${esc(v.id)}" data-testid="vb-chip">${esc(verbForm(v, state.tense))}</button>`).join('')}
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
    if (chip.dataset.vid === verb.id) {
      state.stepDone = true; state.busy = true;
      clearIdle();
      chips.forEach((c) => { c.disabled = true; });
      chip.classList.add('correct');
      try { sfx.sfxCorrect(); } catch (_) {}
      setStatus(t('vb.correct'), 'ok');
      celebrateAvatar();
      try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {}
      later(() => { if (state.step === 2 && state.stepDone) goStep(3); }, 1250);
      return;
    }
    // 오답 → 정답 칩을 빛나게 (혼내지 않는 힌트) · 틀린 동사는 팩 끝에서 한 번 더
    state.missedIds.add(verb.id);
    noteWrong(verb);
    chip.classList.remove('wrong'); void chip.offsetWidth; chip.classList.add('wrong');
    try { sfx.sfxWrong(); } catch (_) {}
    setStatus(t('vb.wrongPick'), 'no');
    const right = chips.find((c) => c.dataset.vid === verb.id);
    if (right) right.classList.add('hint-glow');
    armIdleHint();
  }

  // ---------- ③ 🧩 눌러서 순서대로 만들어요 (음절 블록 조립 · 선택 시제 자동 반영) ----------
  function renderStep3() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('quiz');
    setStepChrome(3, t('vb.step3'));
    const syl = verbSyllables(verb, state.tense);
    const breaks = verbBreaks(verb, state.tense);
    const dist = verbBlockDistractors(verb, state.tense);
    state.slotIdx = 0;
    state.tiles = shuffle([
      ...syl.map((s, i) => ({ id: 's' + i, text: s, ok: true })),
      ...dist.map((s, i) => ({ id: 'd' + i, text: s, ok: false })),
    ]);
    const panel = root.querySelector('#vb-panel');
    panel.innerHTML = `
      <div class="vb-slots" id="vb-slots" data-testid="vb-slots" data-tense="${state.tense}" data-form="${esc(verbForm(verb, state.tense))}">
        ${syl.map((s, i) => `<span class="vb-slot${i === 0 ? ' active' : ''}${breaks.includes(i) ? ' brk' : ''}" data-i="${i}" data-testid="vb-slot"></span>`).join('')}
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
    const syl = verbSyllables(verb, state.tense);
    const tile = state.tiles[Number(btn.dataset.ti)];
    if (!tile || btn.disabled) return;
    const need = syl[state.slotIdx];
    const slot = root.querySelector(`#vb-slots .vb-slot[data-i="${state.slotIdx}"]`);
    if (tile.text === need) {
      clearIdle();
      btn.disabled = true; btn.classList.add('used');
      if (slot) { slot.textContent = tile.text; slot.classList.add('filled'); slot.classList.remove('active'); }
      state.slotIdx += 1;
      try { sfx.sfxTap(); } catch (_) {}
      root.querySelectorAll('#vb-tiles .hint-glow').forEach((b) => b.classList.remove('hint-glow'));
      const nextSlot = root.querySelector(`#vb-slots .vb-slot[data-i="${state.slotIdx}"]`);
      if (nextSlot) nextSlot.classList.add('active');
      if (state.slotIdx >= syl.length) {
        state.stepDone = true; state.busy = true;
        try { sfx.sfxCorrect(); } catch (_) {}
        setStatus(t('vb.blockDone'), 'ok');
        celebrateAvatar();
        try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {}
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
    noteWrong(verb);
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

  // ---------- ④ 🎤 듣고 따라 말해요 (0.75x 쉐도우 + 색깔 교정 카드 · 초1 기준) ----------
  function renderStep4() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    setWord('full');
    setStepChrome(4, t('vb.step4'));
    state.sayTries = 0;
    state.corr = null;
    renderStep4Panel();
    try { speak(verbForm(verb, state.tense), { rate: 0.75 }); } catch (_) {}
    armIdleHint();
  }

  // 색깔 교정 카드: 내가 말한 것 vs 정답을 큰 글씨 글자별 색으로 (초록=맞힘 / 주황 밑줄=빠짐 / 빨강 밑줄=달라짐)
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
    return `<div class="vb-corr" data-testid="vb-corr" data-coach-key="${esc(diff.coach.key)}" data-ratio="${Math.round((diff.ratio || 0) * 100)}">
      <div class="vb-corr-row">
        <span class="vb-corr-label">${esc(t('vb.corrHeard'))}</span>
        <div class="vb-corr-heard" data-testid="vb-corr-heard">${heardRow}</div>
      </div>
      <div class="vb-corr-row">
        <span class="vb-corr-label">${esc(t('vb.corrTarget'))}</span>
        <div class="vb-corr-target" data-testid="vb-corr-target">${targetRow}</div>
      </div>
      <p class="vb-corr-coach" data-testid="vb-corr-coach">💡 ${esc(coachTxt)}</p>
    </div>`;
  }

  function renderStep4Panel() {
    const cur = state.current;
    if (!cur) return;
    const verb = cur.verb;
    const target = verbForm(verb, state.tense);
    const panel = root.querySelector('#vb-panel');
    if (!panel) return;
    const corr = state.corr;
    if (corr) {
      panel.innerHTML = `
        ${corrCardHtml(corr)}
        <div class="vb-corr-actions">
          <button type="button" class="vb-big-btn vb-slow-btn" id="vb-corr-listen" data-testid="vb-corr-listen">${esc(t('vb.corrListenSlow'))}</button>
          <button type="button" class="vb-big-btn vb-glow vb-mic-btn" id="vb-mic" data-testid="vb-mic">${esc(t('vb.corrSayAgain'))}</button>
        </div>
        <button type="button" class="vb-big-btn vb-skip-btn" id="vb-skip" data-testid="vb-skip"${state.sayTries >= 2 ? '' : ' hidden'}>${esc(t('vb.saySkip'))}</button>`;
    } else {
      panel.innerHTML = `
        <button type="button" class="vb-big-btn vb-glow vb-mic-btn" id="vb-mic" data-testid="vb-mic">${esc(t('vb.mic'))}</button>
        <button type="button" class="vb-mini-btn" id="vb-listen" data-testid="vb-listen">${esc(t('vb.listen'))}</button>
        <button type="button" class="vb-big-btn vb-glow vb-skip-btn" id="vb-skip" data-testid="vb-skip" hidden>${esc(t('vb.saySkip'))}</button>`;
    }
    panel.querySelector('#vb-mic').addEventListener('click', startSay);
    const speakSlow = () => { try { sfx.sfxTap(); } catch (_) {} try { stopSpeak(); speak(target, { rate: 0.75 }); } catch (_) {} };
    panel.querySelector('#vb-listen')?.addEventListener('click', speakSlow);
    panel.querySelector('#vb-corr-listen')?.addEventListener('click', speakSlow);
    panel.querySelector('#vb-skip').addEventListener('click', skipSay);
    if (!SR) {
      panel.querySelector('#vb-mic').hidden = true;
      panel.querySelector('#vb-skip').hidden = false;
      setStatus(t('vb.sayNoSpeech'), 'no');
    }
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
    mb.textContent = on ? t('vb.micListening') : (state.corr ? t('vb.corrSayAgain') : t('vb.mic'));
  }
  function showSkip() {
    const sk = root.querySelector('#vb-skip');
    if (!sk) return;
    sk.hidden = false;
    try { sk.scrollIntoView({ block: 'nearest' }); } catch (_) {}
  }
  function sayAttemptFail(heard) {
    if (state.view !== 'play' || state.step !== 4 || state.stepDone) return;
    try { bumpSay(); } catch (_) {}
    state.sayTries += 1;
    try { sfx.sfxWrong(); } catch (_) {}
    if (avatar) { try { avatar.setMood('oops'); } catch (_) {} }
    const cur = state.current;
    state.corr = { heard: heard || '', target: cur ? verbForm(cur.verb, state.tense) : '' };
    renderStep4Panel();                       // 🎨 색깔 교정 카드 + [🐢 0.75x 다시 듣기] · [🎤 다시 말하기] 큰 버튼
    setStatus(heard ? `${t('vb.sayHeard', { s: heard })} · ${t('vb.sayTryAgain')}` : t('vb.sayTryAgain'), 'no');
    if (state.sayTries >= 2) showSkip();      // 2번 시도 후 [듣고 넘어가기] 폴백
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
      r._settled = false;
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
        if (finalText) { r._settled = true; finishSay(finalText.trim(), alts); }
      };
      r.onerror = (e) => {
        r._settled = true;
        const code = e && e.error;
        const wasListening = listening;
        stopRecog();
        if (state.view !== 'play' || state.step !== 4 || state.stepDone) return;
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture' || code === 'language-not-supported') {
          setStatus(t('vb.sayNoSpeech'), 'no');
          showSkip();
          return;
        }
        if (code === 'network') {
          setStatus(t('vb.sayNoSpeech'), 'no');
          showSkip();
          return;
        }
        if (code === 'no-speech' || wasListening || code === 'aborted') sayAttemptFail('');
      };
      r.onend = () => {
        if (recog === r || listening) { listening = false; recog = null; setMicListening(false); }
        if (!r._settled && !cancelled && state.view === 'play' && state.step === 4 && !state.stepDone) {
          r._settled = true;
          if (sayTimer) { clearTimeout(sayTimer); sayTimer = 0; }
          sayAttemptFail('');
        }
      };
      listening = true;
      setMicListening(true);
      r.start();
      if (sayTimer) clearTimeout(sayTimer);
      sayTimer = setTimeout(() => {
        if (listening && recog === r) {
          r._settled = true;
          stopRecog();
          if (state.view === 'play' && state.step === 4 && !state.stepDone) sayAttemptFail('');
        }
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
    const target = verbForm(verb, state.tense);
    const list = [said, ...(Array.isArray(alts) ? alts : [])].filter(Boolean);
    const ok = list.some((s) => matchSay(s, target));
    if (sayTimer) { clearTimeout(sayTimer); sayTimer = 0; }
    if (recog) { try { recog.abort ? recog.abort() : recog.stop(); } catch (_) {} }
    recog = null; listening = false;
    setMicListening(false);
    if (!ok) { sayAttemptFail(said); return; }
    // 통과!
    state.corr = null;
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
        const chip = [...root.querySelectorAll('#vb-panel .vb-pick')].find((c) => c.dataset.vid === verb.id && !c.disabled);
        if (chip) chip.classList.add('hint-glow');
        playVerbMotion(verb);
      } else if (state.step === 3) {
        const need = verbSyllables(verb, state.tense)[state.slotIdx];
        const tiles = [...root.querySelectorAll('#vb-panel .vb-tile')];
        const right = tiles.find((b) => !b.disabled && b.textContent === need);
        tiles.forEach((b) => b.classList.remove('hint-glow'));
        if (right) right.classList.add('hint-glow');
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
    // 진행률 즉시 저장 (익명 · localStorage · 시제별) — 오늘의 3분 미션은 각 동사의 원래 팩에 저장
    const pr = readVerbsProgress();
    const tn = state.tense;
    const pid = (verb.pack != null && packs.some((p) => p.id === verb.pack)) ? verb.pack : state.pack.id;
    if (!pr.tenseVerbs[tn]) pr.tenseVerbs[tn] = {};
    const arr = new Set(pr.tenseVerbs[tn][pid] || []);
    arr.add(verb.id);
    pr.tenseVerbs[tn][pid] = [...arr];
    pr.verbs = pr.verbs || {};
    pr.verbs[pid] = (pr.tenseVerbs.present[pid] || []).slice();
    saveProgress(pr);
    writeStatsFromProgress(pr);
    scheduleCloudPush();
    // 🔥 오늘의 습관 엔진: 오늘 완료 동사 기록(+스트릭) · 🎉 어제 틀린 동사를 오늘 맞혔으면 축하!
    let fixedNow = false;
    try {
      const today = dayStr();
      const h = addVerbToday(readHabit(), today, verb.id);
      const fixedDay = tryFixSrs(h, verb.id, today);
      writeHabit(h);
      state.habit = h;
      if (fixedDay) { state.fixedToday.add(verb.id); fixedNow = true; }
    } catch (_) {}
    // 틀린 동사(오답 고르기·블록 오답)는 팩 끝에서 딱 한 번 더
    if (state.missedIds.has(verb.id) && !cur.repeat && !state.queue.some((q) => q.repeat && q.verb.id === verb.id)) {
      state.queue.push({ verb, repeat: true, srs: false });
    }
    const next = state.qi + 1;
    if (next >= state.queue.length) finishPack();
    else {
      showEntry(next);
      // 🎉 어제 틀린 동사를 오늘 맞혔으면 다음 문항 위에 큰 한 줄 축하 (showEntry 뒤에 띄웁니다)
      if (fixedNow) showReviewWin();
    }
  }

  // ---------- 팩 완료 · 다음 팩 열림 / 🔥 오늘의 3분 미션 완료 = 성장 카드 ----------
  function finishPack() {
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    const pack = state.pack;
    if (pack && pack.virtual) {
      // 🔥 오늘의 3분 미션 완료: 오늘 기록·성장 카드·실력 게이지·동네 지도 색칠
      try {
        const h = markMissionDone(readHabit(), dayStr(), [...state.sessionDone]);
        writeHabit(h);
        state.habit = h;
      } catch (_) {}
      state.view = 'done';
      disposeStage();
      renderDailyDone(pack);
      return;
    }
    const pr = readVerbsProgress();
    const prev = pr.completed[pack.id] && typeof pr.completed[pack.id] === 'object' ? pr.completed[pack.id] : {};
    const at = new Date().toISOString();
    pr.completed[pack.id] = { ...prev, at, count: (pack.verbs || []).length, tense: state.tense };
    if ((pack.verbs || []).every((v) => ((pr.tenseVerbs[state.tense][pack.id]) || []).includes(v.id))) {
      pr.completed[pack.id].byTense = { ...(prev.byTense || {}), [state.tense]: at };
    }
    pr.verbs = pr.verbs || {};
    pr.verbs[pack.id] = (pr.tenseVerbs.present[pack.id] || []).slice();
    pr.unlocked = getAuthUser() ? packs.length : Math.max(pr.unlocked, pack.id + 1);
    saveProgress(pr);
    writeStatsFromProgress(pr);
    scheduleCloudPush();
    state.view = 'done';
    disposeStage();
    renderDone(pack);
  }

  function saveCardHtml() {
    if (getAuthUser()) {
      return `<div class="vb-save-card vb-save-done" data-testid="vb-saved-card">
        <span class="vb-save-emoji" aria-hidden="true">✅</span>
        <b class="vb-save-title">${esc(t('vb.savedTitle'))}</b>
        <p class="vb-save-desc">${esc(t('vb.savedDesc'))}</p>
      </div>`;
    }
    if (state.saveCardDismissed) return '';
    return `<div class="vb-save-card" data-testid="vb-save-card">
      <span class="vb-save-emoji" aria-hidden="true">💾</span>
      <b class="vb-save-title">${esc(t('vb.saveTitle'))}</b>
      <p class="vb-save-desc">${esc(t('vb.saveDesc'))}</p>
      <button type="button" class="vb-google-btn" id="vb-save-login" data-testid="vb-save-login">${esc(t('vb.googleLoginBtn'))}</button>
      <p class="vb-save-note"><span data-testid="vb-save-note1">${esc(t('vb.saveNote1'))}</span><br><span class="vb-save-note-strong" data-testid="vb-save-note2">${esc(t('vb.saveNote2'))}</span></p>
      <p class="vb-login-err" id="vb-save-err" data-testid="vb-save-err" hidden>${esc(state.loginError || '')}</p>
      <button type="button" class="vb-later-btn" id="vb-save-later" data-testid="vb-save-later">${esc(t('vb.later'))}</button>
    </div>`;
  }

  // ---------- 📤 팩/오늘의 3분 완료 → 친구에게 1탭 공유 (?from=share 유입 추적) ----------
  async function shareDone(verbs) {
    const listIds = (verbs || []).map((v) => (v && v.en ? v.en : (v && v.id ? v.id : ''))).filter(Boolean);
    const pl = sharePayload(siteBase(), listIds);
    const title = t('vb.shareTitle');
    const text = t('vb.shareText', { n: pl.n, list: pl.list, url: pl.url });
    try { sfx.sfxTap(); } catch (_) {}
    // ① 모바일: OS 기본 공유 시트(카톡·문자·SNS)
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url: pl.url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return; // 사용자가 공유 창을 닫음
        // 그 밖의 오류(차단·미지원 등)는 클립보드 복사로 이어서 처리
      }
    }
    // ② 데스크톱 등 미지원: 문구+링크 복사 + 토스트 안내
    const copied = await copyText(text);
    toast(copied ? t('vb.shareCopied') : pl.url, copied ? 2600 : 4000);
  }

  // 🔓 열린 자물쇠를 1.4배로 키워 한눈에 "열림"이 보이게
  function unlockMsgHtml(raw) {
    const m = String(raw || '').match(/^(\S+)\s+(.+)$/);
    return m ? `<span class="vb-unlock-ico" aria-hidden="true">${esc(m[1])}</span> ${esc(m[2])}` : esc(raw || '');
  }

  function bindDoneCommon(play, pack) {
    play.querySelector('#vb-share')?.addEventListener('click', () => shareDone(pack.verbs || []));
    play.querySelector('#vb-done-packs')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} renderSelect(); });
    play.querySelector('#vb-save-login')?.addEventListener('click', onGoogleLogin);
    play.querySelector('#vb-save-later')?.addEventListener('click', () => {
      try { sfx.sfxTap(); } catch (_) {}
      state.saveCardDismissed = true;
      state.loginError = '';
      if (state.pack) {
        if (state.pack.virtual) renderDailyDone(state.pack); else renderDone(state.pack);
      }
    });
  }

  function renderDone(pack) {
    const play = root.querySelector('#vb-play');
    if (!play) return;
    const loggedIn = !!getAuthUser();
    const nextPack = packs.find((p) => p.id === pack.id + 1);
    const missed = (pack.verbs || []).filter((v) => state.missedIds.has(v.id));
    const missedHtml = missed.length ? `
      <div class="vb-missed" data-testid="vb-missed">
        <b>${esc(t('vb.missedTitle'))}</b>
        <span class="vb-missed-chips">${missed.map((v) => `<span class="vb-missed-chip">${esc(v.emoji || '')} ${esc(verbForm(v, state.tense))} <i>${esc(pickMean(v))}</i></span>`).join('')}</span>
      </div>` : '';
    let subHtml;
    if (!loggedIn && Number(pack.id) === 1) {
      subHtml = `<p class="vb-done-sub" data-testid="vb-unlock-msg">${esc(t('vb.guestUnlockAll'))}</p>`;
    } else if (nextPack) {
      subHtml = `<p class="vb-done-sub" data-testid="vb-unlock-msg">${unlockMsgHtml(t('vb.packUnlocked', { n: nextPack.id }))} — ${esc(pick(nextPack.title))}</p>`;
    } else {
      subHtml = `<p class="vb-done-sub" data-testid="vb-unlock-msg">${esc(t('vb.packDoneAll'))}</p>`;
    }
    const saveCard = Number(pack.id) === 1 ? saveCardHtml() : '';
    const total = (pack.verbs || []).length;
    play.innerHTML = `
      <div class="vb-done" data-testid="vb-done">
        <div class="vb-confetti vb-confetti-done" id="vb-confetti" aria-hidden="true"></div>
        <span class="vb-done-big" aria-hidden="true">🎉</span>
        <h2 data-testid="vb-done-title">${esc(t('vb.packDone', { n: pack.id, done: total, total }))}</h2>
        ${subHtml}
        <div class="vb-done-verbs">${(pack.verbs || []).map((v) => `<span class="vb-done-verb">${esc(v.emoji || '')} ${esc(verbForm(v, state.tense))}</span>`).join('')}</div>
        ${missedHtml}
        ${saveCard}
        <div class="vb-done-actions">
          ${nextPack && (loggedIn || Number(pack.id) !== 1) ? `<button type="button" class="vb-big-btn vb-glow" id="vb-start-next" data-testid="vb-start-next">${esc(t('vb.startNext', { n: nextPack.id }))}</button>` : ''}
          <button type="button" class="vb-big-btn vb-share-btn" id="vb-share" data-testid="vb-share">${esc(t('vb.share'))}</button>
          <button type="button" class="vb-big-btn vb-white" id="vb-done-packs" data-testid="vb-done-packs">${esc(t('vb.toPacks'))}</button>
          <a class="vb-study-link" href="${esc(lessonUrl('a1'))}" target="_blank" rel="noopener" data-testid="vb-study-link">${esc(t('vb.studyMore'))}</a>
          <a class="vb-study-link vb-history-link" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener" data-testid="vb-study-history">${esc(t('study.historyBtn'))}</a>
          <a class="vb-study-link vb-guide-link" href="${esc(SENTENCE_GUIDE_URL)}" target="_blank" rel="noopener" data-testid="vb-sentence-guide">${esc(t('study.sentenceGuideBtn'))}</a>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-verbs' })}
      </div>`;
    play.querySelector('#vb-start-next')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} startPack(nextPack.id); });
    bindDoneCommon(play, pack);
    try { sfx.sfxFanfare(); } catch (_) {}
    burstConfetti();
    try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}
  }

  // ---------- 🔁 오늘의 3분 완료 → 이어하기 3버튼 루프 ----------
  function loopPlanNow() {
    const today = dayStr();
    return nextLoopPlan({
      allIds: allVerbIds(), progress: readVerbsProgress(), packs, level: state.level || 1,
      accessibleIds: accessibleVerbIds(), habit: readHabit(), today, size: MISSION_SIZE,
    });
  }
  function loopMainText(plan) {
    if (plan.kind === 'zone') return t('vb.loopZoneCta', { zone: t('vb.mapName.' + plan.place), n: plan.remaining });
    if (plan.kind === 'pack') return t('vb.loopPackCta', { pack: t('vb.packLabel', { n: plan.packId }), n: plan.remaining });
    return t('vb.ctaTodayAgain');
  }
  function loopSubText(plan) {
    const k = Math.min(MISSION_SIZE, (plan.missionIds || []).length);
    if (plan.kind === 'zone') return t('vb.loopZoneSub', { k });
    if (plan.kind === 'pack') return t('vb.loopPackSub', { k });
    return t('vb.ctaTodaySub', { n: k || MISSION_SIZE });
  }
  function loopHtml(plan, ids) {
    const n = (ids || []).length;
    return `<div class="vb-loop" data-testid="vb-loop" data-kind="${esc(plan.kind)}" data-place="${esc(plan.place || '')}" data-remaining="${Number(plan.remaining) || 0}">
      <button type="button" class="vb-big-btn vb-glow vb-loop-main" id="vb-loop-zone" data-testid="vb-loop-zone" data-kind="${esc(plan.kind)}" data-place="${esc(plan.place || '')}">
        <span class="vb-loop-main-t">${esc(loopMainText(plan))}</span>
        <span class="vb-loop-main-s">${esc(loopSubText(plan))}</span>
      </button>
      <button type="button" class="vb-big-btn vb-loop-sec vb-loop-scramble" id="vb-loop-scramble" data-testid="vb-loop-scramble">${esc(t('vb.loopScramble'))}</button>
      <button type="button" class="vb-big-btn vb-loop-sec vb-loop-speak" id="vb-loop-speak" data-testid="vb-loop-speak">${esc(t('vb.loopSpeak', { n }))}</button>
    </div>`;
  }
  // ▶ [현재 구역] X개 더 채우기 — 현재 구역의 '아직 안 한' 동사로 바로 다음 미션 시작
  function startLoopMission() {
    const today = dayStr();
    const plan = loopPlanNow();
    if (!plan.missionIds || !plan.missionIds.length) {
      if (plan.locked) { openGuestLoginModal(); return; }
      startDailyMission(); return;
    }
    const verbs = plan.missionIds.map((id) => verbById[id]).filter(Boolean);
    if (!verbs.length) { startDailyMission(); return; }
    try { sfx.sfxTap(); } catch (_) {}
    const dueSet = new Set(dueSrsIds(readHabit(), today));
    const zoneTitle = plan.kind === 'zone' ? t('vb.zoneChip', { zone: t('vb.mapName.' + plan.place) }) : t('vb.dailyChip');
    const loopPack = {
      id: plan.kind === 'zone' ? 'zone' : 'daily', virtual: true, daily: true, zone: plan.place || null,
      emoji: plan.kind === 'zone' ? (PLACE_EMOJI[plan.place] || '🔥') : '🔥', color: '#ff9a3c',
      title: zoneTitle, subtitle: '', verbs,
    };
    beginSession(loopPack, { daily: true, srsIds: verbs.map((v) => v.id).filter((id) => dueSet.has(id)) });
  }
  // 🔊 완료 화면 동사 칩 — 1탭으로 발음 듣기(1.0x / 0.75x) + 한국어(UI 언어) 뜻 작은 글씨
  function doneChipsHtml(verbs) {
    const list = verbs || [];
    const rate = state.chipRate === 0.75 ? 0.75 : 1;
    return `<div class="vb-chip-box" data-testid="vb-chip-box">
      <div class="vb-chip-head">
        <span class="vb-chip-hint">${esc(t('vb.chipsHint'))}</span>
        <div class="vb-chip-rate" role="group" aria-label="${esc(t('vb.chipRateAria'))}">
          <button type="button" class="vb-rate-btn${rate === 1 ? ' on' : ''}" id="vb-chip-rate-1" data-chip-rate="1" data-testid="vb-chip-rate-1" aria-pressed="${rate === 1 ? 'true' : 'false'}">${esc(t('vb.chipRate1'))}</button>
          <button type="button" class="vb-rate-btn${rate === 0.75 ? ' on' : ''}" id="vb-chip-rate-075" data-chip-rate="0.75" data-testid="vb-chip-rate-075" aria-pressed="${rate === 0.75 ? 'true' : 'false'}">${esc(t('vb.chipRateSlow'))}</button>
        </div>
      </div>
      <div class="vb-done-verbs vb-done-chips" data-testid="vb-done-verbs" role="group" aria-label="${esc(t('vb.chipsAria'))}">
        ${list.map((v) => {
          const w = verbForm(v, state.tense);
          const mean = pickMean(v);
          return `<button type="button" class="vb-verb-chip" data-vid="${esc(v.id)}" data-testid="vb-done-verb-${esc(v.id)}" aria-label="${esc(t('vb.chipAria', { w }))}">
            <span class="vb-verb-chip-em" aria-hidden="true">${esc(v.emoji || '🎬')}</span>
            <span class="vb-verb-chip-txt"><b>${esc(w)}</b><small>${esc(mean)}</small></span>
            <span class="vb-verb-chip-ico" aria-hidden="true">🔊</span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  }
  function bindDoneChips(play, pack) {
    const byId = {};
    ((pack && pack.verbs) || []).forEach((v) => { byId[v.id] = v; });
    play.querySelectorAll('.vb-rate-btn').forEach((b) => {
      b.addEventListener('click', () => {
        try { sfx.sfxTap(); } catch (_) {}
        state.chipRate = Number(b.dataset.chipRate) === 0.75 ? 0.75 : 1;
        play.querySelectorAll('.vb-rate-btn').forEach((x) => {
          const on = Number(x.dataset.chipRate) === state.chipRate;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        toast(t('vb.chipRateToast', { r: state.chipRate === 0.75 ? '0.75x' : '1.0x' }), 1400);
      });
    });
    play.querySelectorAll('.vb-verb-chip').forEach((b) => {
      b.addEventListener('click', () => {
        const v = byId[b.dataset.vid];
        if (!v) return;
        try { sfx.sfxTap(); } catch (_) {}
        try { stopSpeak(); speak(verbForm(v, state.tense), { rate: state.chipRate === 0.75 ? 0.75 : 1 }); } catch (_) {}
        b.classList.remove('speak-pop'); void b.offsetWidth; b.classList.add('speak-pop');
        later(() => { try { b.classList.remove('speak-pop'); } catch (_) {} }, 700);
      });
    });
  }

  // 🔥 오늘의 3분 완료 → "오늘 동사 N개 완료! 어제보다 +X개 많아요" 성장 카드 + 실력 게이지 + 동네 지도 색칠
  //   → 이어하기 3버튼 루프: ▶ [현재 구역] X개 더 채우기 · 🧩 문장 만들기 · 🗣️ AI와 1분 대화
  function renderDailyDone(pack) {
    const play = root.querySelector('#vb-play');
    if (!play) return;
    const today = dayStr();
    const y = addDays(today, -1);
    const h = readHabit();
    const si = streakInfo(h, today);
    const todayN = countOn(h, today);
    const yN = countOn(h, y);
    const x = todayN - yN;
    let growLine;
    if (!yN) growLine = t('vb.growFirst', { n: todayN });
    else if (x > 0) growLine = t('vb.growMore', { n: todayN, x });
    else if (x === 0) growLine = t('vb.growSame', { n: todayN });
    else growLine = t('vb.growDown', { n: todayN });
    const pr = readVerbsProgress();
    const pct = skillPct({ allIds: allVerbIds(), progress: pr, level: state.level || 1, accessibleIds: accessibleVerbIds(), packs });
    const completed = completedVerbSet(pr, packs);
    const fixedAny = state.fixedToday && state.fixedToday.size > 0;
    const streakTxt = si.streak > 0 ? t('vb.streakN', { n: si.streak }) : t('vb.streakStart');
    const missed = (pack.verbs || []).filter((v) => state.missedIds.has(v.id));
    const missedHtml = missed.length ? `
      <div class="vb-missed" data-testid="vb-missed">
        <b>${esc(t('vb.missedTitle'))}</b>
        <span class="vb-missed-chips">${missed.map((v) => `<span class="vb-missed-chip">${esc(v.emoji || '')} ${esc(verbForm(v, state.tense))} <i>${esc(pickMean(v))}</i></span>`).join('')}</span>
      </div>` : '';
    const saveCard = !getAuthUser() ? saveCardHtml() : '';
    const ids = (pack.verbs || []).map((v) => v.id).filter(Boolean);
    const plan = loopPlanNow();
    play.innerHTML = `
      <div class="vb-done vb-done-daily" data-testid="vb-done">
        <div class="vb-confetti vb-confetti-done" id="vb-confetti" aria-hidden="true"></div>
        <span class="vb-done-big" aria-hidden="true">🎉</span>
        <h2 data-testid="vb-daily-done-title">${esc(t('vb.dailyDoneTitle'))}</h2>
        <p class="vb-done-sub" data-testid="vb-daily-done-sub">${esc(t('vb.dailyDoneSub'))}</p>
        <div class="vb-grow-card" data-testid="vb-grow-card">
          <b class="vb-grow-line" data-testid="vb-grow-line" data-today="${todayN}" data-yesterday="${yN}">${esc(growLine)}</b>
          ${fixedAny ? `<p class="vb-review-win-inline" data-testid="vb-review-win-inline">${esc(t('vb.srsWin'))}</p>` : ''}
          <div class="vb-gauge-wrap" data-testid="vb-gauge" data-pct="${pct}">
            <div class="vb-gauge-head">
              <span class="vb-gauge-label">${esc(t('vb.gaugeLabel', { p: pct }))}</span>
              <span class="vb-gauge-streak" data-testid="vb-streak2" data-streak="${si.streak}">${esc(streakTxt)}</span>
            </div>
            <div class="vb-gauge"><i style="--vb-pct:${pct}%"></i></div>
          </div>
          ${mapHtml(completed, plan.kind === 'zone' ? plan.place : '')}
        </div>
        ${doneChipsHtml(pack.verbs)}
        ${loopHtml(plan, ids)}
        ${missedHtml}
        ${saveCard}
        <div class="vb-done-actions vb-done-more">
          <div class="vb-more-row">
            <button type="button" class="vb-more-btn vb-share-btn" id="vb-share" data-testid="vb-share">${esc(t('vb.share'))}</button>
            <button type="button" class="vb-more-btn" id="vb-done-packs" data-testid="vb-done-packs">${esc(t('vb.toPacks'))}</button>
          </div>
          <a class="vb-study-link" href="${esc(lessonUrl('a1'))}" target="_blank" rel="noopener" data-testid="vb-study-link">${esc(t('vb.studyMore'))}</a>
          <a class="vb-study-link vb-history-link" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener" data-testid="vb-study-history">${esc(t('study.historyBtn'))}</a>
          <a class="vb-study-link vb-guide-link" href="${esc(SENTENCE_GUIDE_URL)}" target="_blank" rel="noopener" data-testid="vb-sentence-guide">${esc(t('study.sentenceGuideBtn'))}</a>
        </div>
        ${wadizBannerHtml({ testid: 'wadiz-banner-verbs' })}
      </div>`;
    play.querySelector('#vb-loop-zone')?.addEventListener('click', () => startLoopMission());
    play.querySelector('#vb-loop-scramble')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} location.hash = '#/scramble?focus=' + ids.join(','); });
    play.querySelector('#vb-loop-speak')?.addEventListener('click', () => { try { sfx.sfxTap(); } catch (_) {} location.hash = '#/speak?focus=' + ids.join(','); });
    bindDoneChips(play, pack);
    bindDoneCommon(play, pack);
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
    get stats() { return computeVerbStats(readVerbsProgress(), packs); },
    getTense() { return state.tense; },
    current() { return state.current && state.current.verb; },
    setTense,
    openGuestLoginModal,
    formOf: (v, tn) => verbForm(v, tn || state.tense),
    cloudPayload: () => buildCloudPayload(readVerbsProgress(), (getAuthUser() || {}).uid || ''),
    startPack, goStep, skipSay, completeCurrentVerb, renderSelect, startDailyMission, shareDone,
    startLoopMission, loopPlan: loopPlanNow,
    speechDiff, noteWrong,
    get habit() { return readHabit(); },
    get level() { return state.level; },
    get corr() { return state.corr; },
    setLevel(n) { state.level = writeLevel(Number(n)); state.onboard = false; if (state.view === 'select') renderSelect(); return state.level; },
    resetHabit() { writeHabit({ v: 1, streak: 0, best: 0, lastDay: '', days: {}, srs: {}, missions: {}, totalDone: 0 }); if (state.view === 'select') renderSelect(); },
    resetProgress() { resetVerbsProgress(); writeStatsFromProgress(readVerbsProgress()); if (state.view === 'select') renderSelect(); },
    matchSay,
  };

  // ---------- 정리 ----------
  return () => {
    cancelled = true;
    clearStepTimers(); clearIdle(); stopRecog(); stopSpeak();
    if (cloudTimer) { clearTimeout(cloudTimer); cloudTimer = 0; }
    if (offAuth) { try { offAuth(); } catch (_) {} offAuth = null; }
    disposeStage();
    try { delete window.__ygVerbs; } catch (_) { window.__ygVerbs = null; }
  };
}
