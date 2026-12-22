// 영고학원 3D 영어 방탈출 — 🎬 영어 동사 챌린지 "오늘 3분" 습관 엔진 + 🎤 말하기 교정 diff (순수 로직 · DOM 없음 · 단위 테스트용)
//
// · 듀오링고급 습관 엔진 (2026-12-22): 🔥 N일 연속 스트릭 · 🔁 틀린 동사 자동 재출제(SRS 최소형) ·
//   오늘 동사 N개 완료 성장 카드 · 영고학원 3D 동네 지도 4곳(로비·카페 존·스피킹 부스·공항 존) 색칠
// · 따라 말하기 색깔 교정: 학생 발화 vs 정답을 글자 단위로 정렬(레벤슈타인)해
//   초록=맞힘 / 주황(밑줄)=빠짐 / 빨강(밑줄)=달라짐 으로 표시하고 1줄 쉬운 코칭 문구를 만듭니다.
// · 저장은 모두 localStorage (로그인 없이도 동작 · 기존 yg3d_verbs_progress_v1 / speak-young-go '내 공부 이력' 과 호환)
// · 말문 월드 verbs-habit.js 의 영어 쌍둥이 (저장 키 yg3d_ 접두사 · 장소 4곳 = 영고학원 3D 구역)

export const LEVEL_KEY = 'yg3d_verbs_level_v1';
export const HABIT_KEY = 'yg3d_verbs_habit_v1';
export const LOOK_KEY = 'yg3d_avatar_look_v1';
export const MISSION_SIZE = 5;

// 3단계 온보딩: 🌱 처음이에요(동사 10개) / 🌿 조금 해요(30개) / 🌳 혼자 다녀요(60개)
export const LEVELS = [
  { id: 1, pool: 10, places: ['lobby'] },
  { id: 2, pool: 30, places: ['lobby', 'cafe'] },
  { id: 3, pool: 60, places: ['lobby', 'cafe', 'booth', 'airport'] },
];
export const PLACE_KEYS = ['lobby', 'cafe', 'booth', 'airport'];
// 영고학원 3D 지도 4곳 = 60동사 순서 구간 (앞에서부터 채워짐): 로비 0–9 · 카페 존 10–29 · 스피킹 부스 30–44 · 공항 존 45–59
export const PLACE_RANGES = { lobby: [0, 10], cafe: [10, 30], booth: [30, 45], airport: [45, 60] };

// ---------- 날짜 도우미 (로컬 날짜 기준 YYYY-MM-DD) ----------
export function dayStr(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
export function addDays(day, n) {
  const [y, m, dd] = String(day).split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, dd || 1);
  dt.setDate(dt.getDate() + Number(n || 0));
  return dayStr(dt);
}
export function dayNumber(day) {
  const [y, m, dd] = String(day).split('-').map(Number);
  return Math.floor(Date.UTC(y, (m || 1) - 1, dd || 1) / 86400000);
}

// ---------- 저장 구조 ----------
export function emptyHabit() {
  return { v: 1, streak: 0, best: 0, lastDay: '', days: {}, srs: {}, missions: {}, totalDone: 0 };
}
export function normalizeHabit(o) {
  const base = emptyHabit();
  if (!o || typeof o !== 'object') return base;
  base.streak = Math.max(0, Number(o.streak) || 0);
  base.best = Math.max(0, Number(o.best) || 0);
  base.lastDay = typeof o.lastDay === 'string' ? o.lastDay : '';
  base.totalDone = Math.max(0, Number(o.totalDone) || 0);
  if (o.days && typeof o.days === 'object') {
    const days = {};
    const keys = Object.keys(o.days).sort().slice(-60);
    keys.forEach((k) => {
      const d = o.days[k] || {};
      const ids = Array.isArray(d.verbIds) ? [...new Set(d.verbIds.filter((x) => typeof x === 'string'))] : [];
      days[k] = { count: Math.max(ids.length, Number(d.count) || 0), verbIds: ids };
    });
    base.days = days;
  }
  if (o.srs && typeof o.srs === 'object') {
    Object.keys(o.srs).forEach((id) => {
      const s = o.srs[id] || {};
      if (typeof s.day !== 'string' || !s.day) return;
      base.srs[id] = { day: s.day, count: Math.max(1, Number(s.count) || 1), at: s.at || null };
    });
  }
  if (o.missions && typeof o.missions === 'object') {
    base.missions = {};
    Object.keys(o.missions).sort().slice(-30).forEach((k) => { base.missions[k] = { count: Math.max(0, Number((o.missions[k] || {}).count) || 0), at: (o.missions[k] || {}).at || null }; });
  }
  return base;
}
function ls() { try { return (typeof localStorage !== 'undefined') ? localStorage : null; } catch (_) { return null; } }
export function readHabit() {
  const s = ls(); if (!s) return emptyHabit();
  try { return normalizeHabit(JSON.parse(s.getItem(HABIT_KEY) || '{}')); } catch (_) { return emptyHabit(); }
}
export function writeHabit(h) {
  const s = ls(); if (!s) return h;
  try { s.setItem(HABIT_KEY, JSON.stringify(normalizeHabit(h))); } catch (_) {}
  return h;
}
export function readLevel() {
  const s = ls(); if (!s) return 0;
  try { const n = Number(s.getItem(LEVEL_KEY)); return (n === 1 || n === 2 || n === 3) ? n : 0; } catch (_) { return 0; }
}
export function writeLevel(n) {
  const s = ls(); const v = (n === 1 || n === 2 || n === 3) ? n : 0;
  if (s) { try { if (v) s.setItem(LEVEL_KEY, String(v)); else s.removeItem(LEVEL_KEY); } catch (_) {} }
  return v;
}
export function levelInfo(n) { return LEVELS.find((l) => l.id === Number(n)) || null; }
export function readLookPref() {
  const s = ls(); if (!s) return '';
  try { return s.getItem(LOOK_KEY) || ''; } catch (_) { return ''; }
}
export function writeLookPref(id) {
  const s = ls(); if (!s) return;
  try { s.setItem(LOOK_KEY, String(id || '')); } catch (_) {}
}

// ---------- 🔥 스트릭 ----------
// hint: 'today'(오늘 완료) | 'pending'(어제 완료 — 오늘 하면 이어짐) | 'start'(새로 시작)
export function streakInfo(h, today) {
  const hh = normalizeHabit(h);
  const y = addDays(today, -1);
  if (hh.lastDay === today) return { streak: hh.streak, active: true, alive: true, hint: 'today' };
  if (hh.lastDay === y) return { streak: hh.streak, active: false, alive: true, hint: 'pending' };
  return { streak: 0, active: false, alive: false, hint: 'start' };
}
export function countOn(h, day) { const hh = normalizeHabit(h); return (hh.days[day] && hh.days[day].count) || 0; }

// 동사 1개 완료 → 오늘 기록 + 스트릭 갱신(그날 처음 완료할 때 딱 1번)
export function addVerbToday(h, today, verbId) {
  const hh = normalizeHabit(h);
  const day = hh.days[today] || (hh.days[today] = { count: 0, verbIds: [] });
  if (day.verbIds.includes(verbId)) {
    if (!hh.lastDay) hh.lastDay = today;
    return hh;
  }
  day.verbIds.push(verbId);
  day.count = day.verbIds.length;
  if (hh.lastDay !== today) {
    if (hh.lastDay === addDays(today, -1)) hh.streak = Math.max(1, hh.streak) + 1;
    else hh.streak = 1;
    hh.lastDay = today;
    hh.best = Math.max(hh.best || 0, hh.streak);
  }
  hh.totalDone += 1;
  return hh;
}

// ---------- 🔁 SRS 최소형 (틀린 동사 자동 재출제) ----------
export function recordWrong(h, verbId, today) {
  const hh = normalizeHabit(h);
  if (!verbId) return hh;
  const prev = hh.srs[verbId];
  hh.srs[verbId] = { day: today, count: (prev && prev.count ? prev.count : 0) + 1, at: new Date().toISOString() };
  return hh;
}
/** 어제(또는 그 이전)에 틀린 동사 ID — 오래된 순으로 먼저 */
export function dueSrsIds(h, today) {
  const hh = normalizeHabit(h);
  return Object.entries(hh.srs)
    .filter(([, s]) => s.day && s.day < today)
    .sort((a, b) => (a[1].day < b[1].day ? -1 : (a[1].day > b[1].day ? 1 : 0)))
    .map(([id]) => id);
}
/** 오늘 다시 맞혔을 때 호출: 이전 날의 SRS 항목이면 지우고 그 날짜를 돌려줌 (없으면 null) */
export function tryFixSrs(h, verbId, today) {
  const hh = h;
  const s = hh && hh.srs && hh.srs[verbId];
  if (!s) return null;
  if (s.day && s.day < today) { delete hh.srs[verbId]; return s.day; }
  return null;
}

// ---------- 🎯 3단계 풀 · 오늘의 3분 미션 ----------
/** 레벨 풀 = 60동사 순서 앞에서 10 / 30 / 60개 */
export function levelPoolIds(allIds, level) {
  const lv = LEVELS.find((l) => l.id === Number(level)) || LEVELS[0];
  return (allIds || []).slice(0, Math.min(allIds.length, lv.pool));
}
/**
 * 오늘의 3분 미션 동사 ID 목록 (최대 size개)
 * 1) 어제/직전에 틀린 동사(SRS) → 첫 문항부터 자동 재출제 (최대 3개)
 * 2) 레벨 풀에서 "오늘 아직 안 한 · 평생 아직 안 한" 동사 → 날짜 기반 순환으로 채움
 * accessibleIds: 지금 바로 열 수 있는 동사 ID(비로그인 = 1팩 6개) — 무료 로그인 게이트를 넘지 않습니다.
 */
export function buildDailyMission({ allIds, progress, level, habit, accessibleIds, today, size = MISSION_SIZE }) {
  const ids = (allIds || []).slice();
  const hh = normalizeHabit(habit);
  const acc = Array.isArray(accessibleIds) ? new Set(accessibleIds) : null;
  const picked = [];
  const add = (id) => {
    if (!id || picked.includes(id) || !ids.includes(id)) return false;
    if (acc && !acc.has(id)) return false;
    picked.push(id);
    return true;
  };
  dueSrsIds(hh, today).forEach((id) => { if (picked.length < Math.min(3, size)) add(id); });
  const pool = levelPoolIds(ids, level).filter((id) => !acc || acc.has(id));
  const doneToday = new Set((hh.days[today] && hh.days[today].verbIds) || []);
  const doneEver = new Set();
  const tv = (progress && progress.tenseVerbs) || {};
  ['present', 'past', 'future'].forEach((tn) => {
    Object.values(tv[tn] || {}).forEach((arr) => (arr || []).forEach((id) => doneEver.add(id)));
  });
  // 예전(yg3d_verbs_progress_v1 · 3팩 시절) verbs 기록도 완료로 인정
  Object.values((progress && progress.verbs) || {}).forEach((arr) => (arr || []).forEach((id) => doneEver.add(id)));
  const start = pool.length ? ((dayNumber(today) * size) % pool.length + pool.length) % pool.length : 0;
  const rotated = pool.slice(start).concat(pool.slice(0, start));
  const order = [
    ...rotated.filter((id) => !doneToday.has(id) && !doneEver.has(id)),
    ...rotated.filter((id) => !doneToday.has(id) && doneEver.has(id)),
    ...rotated.filter((id) => doneToday.has(id)),
  ];
  order.forEach((id) => { if (picked.length < size) add(id); });
  return picked.slice(0, size);
}
/** 미션 완료 표시 (오늘의 3분을 끝냈어요) */
export function markMissionDone(h, today, verbIds) {
  const hh = normalizeHabit(h);
  hh.missions[today] = { count: (verbIds || []).length, at: new Date().toISOString() };
  return hh;
}
export function missionDoneToday(h, today) {
  const hh = normalizeHabit(h);
  return !!(hh.missions && hh.missions[today]);
}

// ---------- 🗺️ 영고학원 3D 지도 4곳 색칠 ----------
export function completedVerbSet(progress, packs) {
  const set = new Set();
  (packs || []).forEach((p) => ['present', 'past', 'future'].forEach((tn) => {
    const arr = (progress && progress.tenseVerbs && progress.tenseVerbs[tn] && progress.tenseVerbs[tn][p.id]) || [];
    arr.forEach((id) => set.add(id));
  }));
  Object.values((progress && progress.verbs) || {}).forEach((arr) => (arr || []).forEach((id) => set.add(id)));
  return set;
}
export function placeStats(allIds, completedSet) {
  const out = {};
  PLACE_KEYS.forEach((k) => {
    const [a, b] = PLACE_RANGES[k];
    const seg = (allIds || []).slice(a, b);
    const done = seg.filter((id) => completedSet && completedSet.has(id)).length;
    const total = seg.length;
    out[k] = { done, total, pct: total ? Math.round((done / total) * 100) : 0, doneAll: total > 0 && done >= total };
  });
  return out;
}
// ---------- 🎯 오늘의 3분 완료 → 이어하기 3버튼 루프 (현재 구역 X개 더 채우기) ----------
/**
 * 다음에 채울 구역(또는 팩)과 이어서 할 동사 미션을 고릅니다 (2026-12-22-loop1).
 *  · 로비 → 카페 존 → 스피킹 부스 → 공항 존 순서로 첫 번째 미완성 구역 = '현재 구역'
 *  · 현재 구역이 10/10 처럼 다 찼으면 다음 미완성 구역으로, 4개 구역이 모두 찼으면 다음 미완성 팩으로
 *  · missionIds: 그 구역/팩 안의 '아직 안 한' 동사 중 지금 열 수 있는 동사 최대 size개
 *    (오늘 이미 한 동사는 뒤로 — 새 동사부터 채워 지도가 빨리 색칠됩니다)
 *  · locked: 남은 동사가 있지만 전부 무료 로그인 잠금(2~10팩)이라 지금 열 수 없음 → 로그인 안내
 *  · kind: 'zone' | 'pack' | 'review' (60동사 지도까지 모두 완성 → 오늘의 3분 복습 순환)
 */
export function nextLoopPlan({ allIds, progress, packs, level, accessibleIds, habit, today, size = MISSION_SIZE }) {
  const ids = (allIds || []).slice();
  const completed = completedVerbSet(progress, packs);
  const st = placeStats(ids, completed);
  const acc = Array.isArray(accessibleIds) ? new Set(accessibleIds) : null;
  const hh = normalizeHabit(habit);
  const doneToday = new Set(((hh.days || {})[today] || {}).verbIds || []);
  const freshFirst = (arr) => [
    ...arr.filter((id) => !doneToday.has(id)),
    ...arr.filter((id) => doneToday.has(id)),
  ];
  const lim = Math.max(1, Number(size) || MISSION_SIZE);
  const key = PLACE_KEYS.find((k) => st[k].total > 0 && !st[k].doneAll);
  if (key) {
    const [a, b] = PLACE_RANGES[key];
    const zoneIds = ids.slice(a, b);
    const unfinished = zoneIds.filter((id) => !completed.has(id));
    const openUnfinished = acc ? unfinished.filter((id) => acc.has(id)) : unfinished;
    const missionIds = freshFirst(openUnfinished).slice(0, lim);
    return {
      kind: 'zone', place: key, packId: null,
      done: st[key].done, total: st[key].total, remaining: Math.max(0, st[key].total - st[key].done),
      missionIds, locked: unfinished.length > 0 && openUnfinished.length === 0,
    };
  }
  for (const p of (packs || [])) {
    const pv = (p.verbs || []).map((v) => (v && v.id) || '').filter(Boolean);
    const unfinished = pv.filter((id) => !completed.has(id));
    if (!unfinished.length) continue;
    const openUnfinished = acc ? unfinished.filter((id) => acc.has(id)) : unfinished;
    const missionIds = freshFirst(openUnfinished).slice(0, lim);
    return {
      kind: 'pack', place: null, packId: p.id,
      done: pv.length - unfinished.length, total: pv.length, remaining: unfinished.length,
      missionIds, locked: unfinished.length > 0 && openUnfinished.length === 0,
    };
  }
  const reviewIds = buildDailyMission({ allIds: ids, progress, level: level || 1, habit: hh, accessibleIds, today, size: lim });
  return { kind: 'review', place: null, packId: null, done: 0, total: 0, remaining: 0, missionIds: reviewIds, locked: false };
}

/** 실력 게이지(%) = 지금 레벨 풀에서 완료한 동사(어느 시제든) 비율 */
export function skillPct({ allIds, progress, level, accessibleIds, packs }) {
  const completed = completedVerbSet(progress, packs);
  let pool = levelPoolIds(allIds, level);
  if (Array.isArray(accessibleIds)) { const acc = new Set(accessibleIds); pool = pool.filter((id) => acc.has(id)); }
  if (!pool.length) return 0;
  const done = pool.filter((id) => completed.has(id)).length;
  return Math.round((done / pool.length) * 100);
}

// ---------- 🎤 따라 말하기 색깔 교정 diff (영어 — 글자 단위) ----------
function speechNorm(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }
function speechClean(s) { return String(s || '').toLowerCase().replace(/[.,!?~"'…·:;()\-]/g, ' ').replace(/\s+/g, ' ').trim(); }

/** 레벤슈타인 정렬 — target(정답) 각 글자 상태(hit/sub/miss) + heard 각 글자 상태(hit/sub/extra) */
export function alignSpeech(heard, target) {
  const H = [...speechNorm(heard)];
  const T = [...speechNorm(target)];
  const n = H.length, m = T.length;
  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = H[i - 1] === T[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j - 1] + cost, dp[i - 1][j] + 1, dp[i][j - 1] + 1);
    }
  }
  const tState = new Array(m).fill(null);
  const hState = new Array(n).fill(null);
  let i = n, j = m;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + (H[i - 1] === T[j - 1] ? 0 : 1)) {
      const same = H[i - 1] === T[j - 1];
      tState[j - 1] = { state: same ? 'hit' : 'sub', heardCh: H[i - 1] };
      hState[i - 1] = { state: same ? 'hit' : 'sub', tIndex: j - 1 };
      i--; j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      hState[i - 1] = { state: 'extra', tIndex: -1 };
      i--;
    } else {
      tState[j - 1] = { state: 'miss', heardCh: '' };
      j--;
    }
  }
  return { H, T, tState, hState, distance: dp[n][m] };
}

/**
 * 학생 발화 vs 정답 → 색깔 비교용 단어/글자 상태 + 1줄 쉬운 코칭 문구 (영어)
 * 반환: { targetWords, heardWords, missingChars, subs, coach:{key,vars}, ratio, empty, distance }
 *   targetWords: [{ word, chars:[{ch, state:'hit'|'miss'|'sub', heardCh}] }]
 *   heardWords : [{ word, chars:[{ch, state:'hit'|'sub'|'extra', targetCh}] }]
 */
export function speechDiff(heard, target) {
  const targetStr = String(target || '').trim();
  const heardStr = speechClean(heard);
  const al = alignSpeech(heardStr, targetStr);
  const { T, tState, hState } = al;
  // target 단어별 글자 (공백으로 단어 구분)
  const targetWords = [];
  let cur = null, ti = 0;
  for (const raw of [...targetStr]) {
    if (/\s/.test(raw)) { cur = null; continue; }
    const clean = speechNorm(raw);
    if (!clean) continue;
    for (const c of [...clean]) {
      if (!cur) { cur = { word: '', chars: [] }; targetWords.push(cur); }
      const st = tState[ti] || { state: 'miss', heardCh: '' };
      cur.word += c;
      cur.chars.push({ ch: c, state: st.state, heardCh: st.heardCh || '' });
      ti++;
    }
  }
  // heard 단어별 글자
  const heardWords = [];
  let curh = null, hi = 0;
  for (const raw of [...heardStr]) {
    if (/\s/.test(raw)) { curh = null; continue; }
    const clean = speechNorm(raw);
    if (!clean) continue;
    for (const c of [...clean]) {
      if (!curh) { curh = { word: '', chars: [] }; heardWords.push(curh); }
      const st = hState[hi] || { state: 'extra', tIndex: -1 };
      curh.word += c;
      curh.chars.push({ ch: c, state: st.state, targetCh: st.tIndex >= 0 ? (T[st.tIndex] || '') : '' });
      hi++;
    }
  }
  // 빠진 글자 (정답에서 아예 안 들린 소리)
  const missingChars = [];
  T.forEach((ch, idx) => {
    const st = tState[idx];
    if (st && st.state === 'miss' && !missingChars.includes(ch)) missingChars.push(ch);
  });
  // 달라진 글자 (heard → target)
  const subs = [];
  T.forEach((ch, idx) => {
    const st = tState[idx];
    if (st && st.state === 'sub' && !subs.some((s) => s.heard === st.heardCh && s.target === ch)) subs.push({ heard: st.heardCh, target: ch, idx });
  });
  // 통째로 빠진 단어 (그 단어의 모든 글자가 miss)
  let missingWord = '';
  for (const w of targetWords) {
    if (w.chars.length && w.chars.every((c) => c.state === 'miss')) { missingWord = w.word; break; }
  }
  // 정답에 없는 군더더기 단어
  let extraWord = '';
  for (const w of heardWords) {
    if (w.chars.length && w.chars.every((c) => c.state === 'extra')) { extraWord = w.word; break; }
  }
  const hits = T.reduce((n, _, idx) => n + (((tState[idx] || {}).state === 'hit') ? 1 : 0), 0);
  const ratio = T.length ? hits / T.length : 0;
  let coach;
  if (!al.H.length) coach = { key: 'vb.coachListen', vars: {} };
  else if (missingWord) coach = { key: 'vb.corrMissing', vars: { w: missingWord } };
  else if (missingChars.length === 1) coach = { key: 'vb.corrParticle', vars: { p: missingChars[0] } };
  else if (missingChars.length > 1) coach = { key: 'vb.corrParticles', vars: { p: missingChars.map((p) => `'${p}'`).join(', ') } };
  else if (subs.length) coach = { key: 'vb.corrWord', vars: { a: subs[0].heard, b: subs[0].target } };
  else if (extraWord) coach = { key: 'vb.corrExtra', vars: { w: extraWord } };
  else coach = { key: 'vb.coachAgain', vars: {} };
  return { targetWords, heardWords, missingChars, subs, coach, ratio, empty: !al.H.length, distance: al.distance };
}

// ---------- 📤 공유 URL (?from=share 유입 추적) ----------
export function shareUrl(base) {
  const b = String(base || '').replace(/[?#].*$/, '');
  return `${b}?from=share#/verbs`;
}
export function sharePayload(base, verbIds) {
  const ids = (verbIds || []).filter(Boolean);
  const list = ids.slice(0, 3).join(' · ') + (ids.length > 3 ? '…' : '');
  return { n: ids.length, list, url: shareUrl(base) };
}
