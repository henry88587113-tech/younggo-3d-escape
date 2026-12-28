// 말문클릭·영고학원 3D 월드 — 🧩🌧️ 링고 매치 · 워드 레인 완료 기록 → 📊 통합 학생 이력(student_history) 합산 (₩0)
//
// · 4개 사이트(말문클릭 · 영고 · 읽기클릭 · PLAY ON 3D)가 **같은 문서** student_history/{studentKey} (playon-academy Firestore)를 함께 쓴다.
//   → 3D 월드(#/arcade · 허브)에서 링고 매치/워드 레인을 해도 학생 통합 이력(총 게임 횟수 · 점수 · 정확도 · 완료 기록)에 그대로 합산된다.
// · 공용 키: 로그인 이메일 소문자 SHA-256 해시(e_…) 또는 학습 코드(c_…) — localStorage uh_key_v1 (말문클릭·영고와 같은 규칙)
// · 로그인하지 않았거나 키가 없으면 → uh_pending_v1 대기열에 저장했다가 키 연결(통합 이력 화면) 때 flushPending 으로 합산.
// · 이 모듈은 절대 throw 하지 않는다 (게임 흐름 보호). Firebase SDK 없이 REST 만 사용.
import { getAuthUser } from './auth.js';

const FB = {
  projectId: 'playon-academy',
  apiKey: 'AIzaSyC9HzfiqS21HlJfK31lkr7YpIV4HLUTMqQ',
};
const COLLECTION = 'student_history';
const RANK_PATH = 'unified_rank_board/board';
const K = {
  key: 'uh_key_v1',
  pending: 'uh_pending_v1',
  token: 'uh_anon_token_v1',
};
const MAX_SESSIONS = 150;
const MAX_WRONG = 120;
const MAX_PENDING = 40;

// ───────────────────────── SHA-256 (동기 · 순수 JS) ─────────────────────────
const SHA_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
function sha256Hex(str) {
  const bytes = [];
  for (let i = 0; i < str.length; i += 1) {
    let c = str.charCodeAt(i);
    if (c < 0x80) bytes.push(c);
    else if (c < 0x800) { bytes.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
    else if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const c2 = str.charCodeAt(++i);
      const cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
      bytes.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
    } else { bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
  }
  const bitLen = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  bytes.push((hi >>> 24) & 255, (hi >>> 16) & 255, (hi >>> 8) & 255, hi & 255);
  bytes.push((lo >>> 24) & 255, (lo >>> 16) & 255, (lo >>> 8) & 255, lo & 255);

  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const W = new Array(64);
  const rotr = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < bytes.length; off += 64) {
    for (let i = 0; i < 16; i += 1) {
      W[i] = ((bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3]) | 0;
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(W[i - 15], 7) ^ rotr(W[i - 15], 18) ^ (W[i - 15] >>> 3);
      const s1 = rotr(W[i - 2], 17) ^ rotr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
      W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const t1 = (h + S1 + ch + SHA_K[i] + W[i]) | 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) | 0;
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
    H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
  }
  return H.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : 0; }
function safeGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function safeSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 무시 */ } }
function safeRemove(k) { try { localStorage.removeItem(k); } catch (e) { /* 무시 */ } }
function safeJson(raw, fallback) { try { const v = JSON.parse(raw || 'null'); return v == null ? fallback : v; } catch (e) { return fallback; } }
function djb2(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i += 1) h = ((h * 33) + str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function kstDay(ms = Date.now()) {
  const d = new Date(ms + 9 * 60 * 60 * 1000);
  const p = (n) => (n < 10 ? '0' : '') + n;
  return d.getUTCFullYear() + '-' + p(d.getUTCMonth() + 1) + '-' + p(d.getUTCDate());
}
function isoWeekKey(input = Date.now()) {
  const ms = typeof input === 'number' ? input : Date.parse(input);
  const d = new Date((Number.isFinite(ms) ? ms : Date.now()) + 9 * 60 * 60 * 1000);
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day); // 목요일 기준 ISO 주
  const year = d.getUTCFullYear();
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const week = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${year}-W${String(week).padStart(2, '0')}`;
}
function maskEmail(e) {
  const [id, dom] = e.split('@');
  const idMask = id.length <= 2 ? id[0] + '*' : id.slice(0, 2) + '***';
  const domMask = dom.length <= 4 ? dom[0] + '***' : dom.slice(0, 2) + '***' + dom.slice(dom.lastIndexOf('.'));
  return `${idMask}@${domMask}`;
}
function emailToKey(email) {
  const e = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) return '';
  return 'e_' + sha256Hex('unified-history-v1:' + e).slice(0, 32);
}
function getKeyInfo() {
  const raw = safeJson(safeGet(K.key), null);
  if (!raw || typeof raw.key !== 'string' || !raw.key) return null;
  return raw;
}
function getStudentKey() {
  const info = getKeyInfo();
  return info ? info.key : '';
}
function setKeyFromEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  const key = emailToKey(e);
  if (!key) return { ok: false, error: 'invalid-email' };
  const info = { key, mode: 'email', hint: maskEmail(e), at: new Date().toISOString() };
  safeSet(K.key, JSON.stringify(info));
  return { ok: true, ...info };
}
function autoConnectEmail(email) {
  if (getKeyInfo()) return getKeyInfo();
  const r = setKeyFromEmail(email);
  return r.ok ? getKeyInfo() : null;
}
// ───────────────────────── Firestore REST ─────────────────────────
let tokenCache = '';
let tokenExpiry = 0;
async function getIdToken(force = false) {
  if (!force && tokenCache && Date.now() < tokenExpiry) return tokenCache;
  try {
    const saved = safeJson(sessionStorage.getItem(K.token), null);
    if (!force && saved && saved.token && Date.now() < saved.exp) {
      tokenCache = saved.token; tokenExpiry = saved.exp; return tokenCache;
    }
  } catch (e) { /* 무시 */ }
  try {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FB.apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }),
    });
    if (!res.ok) return '';
    const json = await res.json().catch(() => ({}));
    const token = json.idToken || '';
    if (token) {
      tokenCache = token; tokenExpiry = Date.now() + 50 * 60 * 1000;
      try { sessionStorage.setItem(K.token, JSON.stringify({ token, exp: tokenExpiry })); } catch (e) { /* 무시 */ }
    }
    return token;
  } catch (e) { return ''; }
}
function toFsValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFsValue) } };
  if (typeof v === 'object') {
    const fields = {};
    for (const [k, val] of Object.entries(v)) { if (k.startsWith('__') || val === undefined) continue; fields[k] = toFsValue(val); }
    return { mapValue: { fields } };
  }
  return { nullValue: null };
}
function fromFsValue(v) {
  if (!v || typeof v !== 'object') return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return Number(v.doubleValue);
  if ('booleanValue' in v) return !!v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return v.timestampValue;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFsValue);
  if ('mapValue' in v) {
    const out = {};
    const f = v.mapValue.fields || {};
    for (const k of Object.keys(f)) out[k] = fromFsValue(f[k]);
    return out;
  }
  return null;
}
function docToObject(doc) {
  const out = {};
  const f = (doc && doc.fields) || {};
  for (const k of Object.keys(f)) out[k] = fromFsValue(f[k]);
  out.__updateTime = doc.updateTime || '';
  out.__name = doc.name || '';
  return out;
}
async function fsFetchOne(docPath) {
  const full = `projects/${FB.projectId}/databases/(default)/documents/${docPath}`;
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents:batchGet?key=${FB.apiKey}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ documents: [full] }),
    });
    if (!res.ok) return undefined;
    const arr = await res.json().catch(() => null);
    const row = Array.isArray(arr) ? arr[0] : null;
    if (!row) return undefined;
    return row.found || null;
  } catch (e) { return undefined; }
}
async function fsGetDoc(docPath) {
  const r = await fsFetchOne(docPath);
  return r || null;
}
async function fsCommit(writes) {
  const token = await getIdToken();
  if (!token) return { ok: false, status: 0 };
  try {
    const res = await fetch(`https://firestore.googleapis.com/v1/projects/${FB.projectId}/databases/(default)/documents:commit?key=${FB.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ writes }),
      keepalive: true,
    });
    if (res.ok) return { ok: true, status: 200 };
    if (res.status === 401 || res.status === 403) { tokenCache = ''; tokenExpiry = 0; try { sessionStorage.removeItem(K.token); } catch (e) { /* 무시 */ } }
    return { ok: false, status: res.status };
  } catch (e) { return { ok: false, status: 0 }; }
}
async function fsUpdateDoc(docPath, mutate, fieldPaths, retries = 3) {
  const docName = `projects/${FB.projectId}/databases/(default)/documents/${docPath}`;
  for (let attempt = 0; attempt < retries; attempt += 1) {
    const cur = await fsFetchOne(docPath);
    if (cur === undefined) { if (attempt + 1 < retries) continue; return { ok: false, status: 0 }; }

    const data = cur ? docToObject(cur) : null;
    let out = null;
    try { out = mutate(data); } catch (e) { return { ok: false, error: String((e && e.message) || e) }; }
    if (out === null || out === undefined) return { ok: true, skipped: true };

    const fields = {};
    for (const [k, v] of Object.entries(out)) { if (k.startsWith('__') || v === undefined) continue; fields[k] = toFsValue(v); }
    const write = {
      update: { name: docName, fields },
      updateMask: { fieldPaths: fieldPaths.filter((p) => Object.prototype.hasOwnProperty.call(fields, p)) },
      currentDocument: cur && cur.updateTime ? { updateTime: cur.updateTime } : { exists: false },
    };
    const res = await fsCommit([write]);
    if (res.ok) return { ok: true, data: out };
    if (res.status === 409 || res.status === 400) continue; // 먼저 쓴 사람이 있으면 다시 읽고 재시도
    if (res.status === 401 || res.status === 403) continue; // 토큰 새로 받아 재시도
    return { ok: false, status: res.status };
  }
  return { ok: false, status: 409 };
}
// ───────────────────────── 세션 정규화 · 기록 쓰기 ─────────────────────────
function normalizeWrongItem(raw, sess) {
  if (!raw) return null;
  let item; let answer = ''; let given = '';
  if (typeof raw === 'string') { item = raw; }
  else {
    item = raw.item || raw.prompt || raw.question || raw.word || raw.q || raw.text || raw.correct || raw.correctAnswer || '';
    answer = raw.answer || raw.correct || raw.correctAnswer || raw.expected || '';
    given = raw.given || raw.userAnswer || raw.myAnswer || raw.user_answer || '';
  }
  item = String(item || '').replace(/\s+/g, ' ').trim().slice(0, 120);
  answer = String(answer || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  given = String(given || '').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!item && !answer) return null;
  if (!item) item = answer;
  const id = `${sess.site}:${sess.game}:${djb2((item + '|' + answer).toLowerCase())}`;
  return { id, site: sess.site, game: sess.game, item, answer, given, at: sess.at, d: sess.d, done: !!raw.done };
}
function normalizeSession(p) {
  const atDate = p.at ? new Date(p.at) : new Date();
  const ms = Number.isFinite(atDate.getTime()) ? atDate.getTime() : Date.now();
  const iso = new Date(ms).toISOString();
  const site = String(p.site || 'unknown');
  const game = String(p.game || 'game');
  const total = Math.max(0, Math.round(num(p.total)));
  const score = Math.max(0, Math.round(num(p.score)));
  let acc = p.accuracy != null && p.accuracy !== '' ? num(p.accuracy) : 0;
  if ((p.accuracy == null || p.accuracy === '') && total > 0 && p.correct != null) acc = Math.round((num(p.correct) / total) * 100);
  const id = String(p.id || `${site}:${ms}:${Math.random().toString(36).slice(2, 7)}`);
  const sess = {
    id, site, game, at: iso, d: kstDay(ms),
    // 한 판 시간은 최대 4시간으로 제한 (옛 기록의 이상값으로 그래프가 망가지지 않게)
    min: Math.min(240, Math.max(0, Math.round(num(p.minutes)))),
    score, total, acc: Math.max(0, Math.min(100, Math.round(acc))),
  };
  const wrong = [];
  const rawWrong = Array.isArray(p.wrongItems) ? p.wrongItems : [];
  for (const w of rawWrong) { const n = normalizeWrongItem(w, sess); if (n) wrong.push(n); }
  return { sess, wrong };
}
function minsOf(sess) {
  const m = num(sess && sess.min);
  return m > 720 ? 0 : Math.max(0, m);
}
function pointsOf(sess) {
  return Math.max(1, Math.round(minsOf(sess) + num(sess && sess.acc) / 10));
}
function queuePending(payload) {
  try {
    const list = safeJson(safeGet(K.pending), []);
    const arr = Array.isArray(list) ? list : [];
    arr.push({ ...payload, at: payload.at || new Date().toISOString() });
    safeSet(K.pending, JSON.stringify(arr.slice(-MAX_PENDING)));
  } catch (e) { /* 무시 */ }
}
function getPendingCount() {
  const arr = safeJson(safeGet(K.pending), []);
  return Array.isArray(arr) ? arr.length : 0;
}
async function addToStudent(key, sess, wrong) {
  let added = false;
  const res = await fsUpdateDoc(`${COLLECTION}/${key}`, (cur) => {
    const sessions = Array.isArray(cur && cur.sessions) ? cur.sessions.slice() : [];
    const wrongList = Array.isArray(cur && cur.wrong) ? cur.wrong.slice() : [];
    const has = sessions.some((s) => s && s.id === sess.id);
    added = !has;
    if (!has) sessions.unshift(sess);
    for (const w of wrong) { if (w && !wrongList.some((x) => x && x.id === w.id)) wrongList.unshift(w); }
    sessions.sort((a, b) => String(b.at).localeCompare(String(a.at)));
    return {
      key, v: 1,
      sessions: sessions.slice(0, MAX_SESSIONS),
      wrong: wrongList.slice(0, MAX_WRONG),
      updated_at: new Date().toISOString(),
    };
  }, ['key', 'v', 'sessions', 'wrong', 'updated_at'], 3);
  return { ...res, added };
}
async function updateRankBoard(key, points, atInput) {
  if (!key || !points) return false;
  const atMs = atInput ? Date.parse(atInput) : Date.now();
  const baseMs = Number.isFinite(atMs) ? atMs : Date.now();
  const wk = isoWeekKey(baseMs);
  const prevWk = isoWeekKey(baseMs - 7 * 86400000);
  const res = await fsUpdateDoc(RANK_PATH, (cur) => {
    const entries = (cur && cur.entries && typeof cur.entries === 'object') ? { ...cur.entries } : {};
    const prev = entries[key] || { p: 0, w: 0, lw: 0, wk };
    let p = num(prev.p); let w = num(prev.w); let lw = num(prev.lw);
    if (prev.wk !== wk) { lw = prev.wk === prevWk ? num(prev.w) : 0; w = 0; }
    entries[key] = { p: p + points, w: w + points, lw, wk, u: new Date().toISOString() };
    const keys = Object.keys(entries);
    if (keys.length > 4000) {
      keys.sort((a, b) => String(entries[a].u || '').localeCompare(String(entries[b].u || '')));
      for (const k of keys.slice(0, keys.length - 4000)) delete entries[k];
    }
    return { entries, updated_at: new Date().toISOString() };
  }, ['entries', 'updated_at'], 3).catch(() => ({ ok: false }));
  return !!res.ok;
}
async function readStudent(key) {
  if (!key) return null;
  const doc = await fsGetDoc(`${COLLECTION}/${key}`);
  if (!doc) return null;
  const obj = docToObject(doc);
  return {
    key: obj.key || key,
    sessions: Array.isArray(obj.sessions) ? obj.sessions : [],
    wrong: Array.isArray(obj.wrong) ? obj.wrong : [],
    updated_at: obj.updated_at || '',
  };
}
async function recordUnifiedSession(payload, opts = {}) {
  try {
    if (!payload || typeof payload !== 'object') return { ok: false };
    const { sess, wrong } = normalizeSession(payload);
    let key = opts.key || (payload && payload.__key) || getStudentKey();
    if (!key && (payload.email || opts.email)) {
      key = emailToKey(payload.email || opts.email);
      if (key) { setKeyFromEmail(payload.email || opts.email); }
    }
    if (!key) { if (!opts.noQueue) queuePending(payload); return { ok: false, queued: false }; }
    const res = await addToStudent(key, sess, wrong);
    if (res.ok && res.added) updateRankBoard(key, pointsOf(sess), sess.at).catch(() => false);
    return { ok: !!res.ok, key, sessionId: sess.id, added: !!res.added };
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e) };
  }
}
async function flushPending() {
  try {
    const key = getStudentKey();
    const arr = safeJson(safeGet(K.pending), []);
    if (!key || !Array.isArray(arr) || !arr.length) return { ok: true, flushed: 0 };
    let flushed = 0;
    const remain = [];
    for (const p of arr) {
      const { sess, wrong } = normalizeSession(p);
      const res = await addToStudent(key, sess, wrong);
      if (res.ok) { flushed += 1; if (res.added) updateRankBoard(key, pointsOf(sess), sess.at).catch(() => false); }
      else remain.push(p);
    }
    safeSet(K.pending, JSON.stringify(remain.slice(-MAX_PENDING)));
    return { ok: true, flushed };
  } catch (e) { return { ok: false, flushed: 0 }; }
}
export { recordUnifiedSession, flushPending, readStudent, emailToKey, getStudentKey, getKeyInfo, setKeyFromEmail };


/** 로그인(Firebase Auth · Google/이메일) 이메일이 있으면 아직 키가 없을 때만 자동 연결 */
export function connectKeyFromAuth() {
  try {
    const info = getKeyInfo();
    if (info && info.key) return info.key;
    const u = getAuthUser();
    if (u && u.email) {
      const r = setKeyFromEmail(u.email);
      if (r && r.ok) return r.key;
    }
  } catch (e) { /* 무시 */ }
  return '';
}

/**
 * 🧩🌧️ 링고 매치 · 워드 레인 한 판 완료 기록 (3D 월드 → 통합 학생 이력)
 * @param {object} payload { site:'malmun'|'younggo', game:'lingo_match'|'word_rain', score, total, accuracy, minutes, wrongItems, at }
 * @returns {Promise<{ok:boolean, key?:string, added?:boolean, queued?:boolean}>} — 절대 throw 하지 않는다
 */
export async function recordLingoHistory(payload) {
  try {
    if (!payload || typeof payload !== 'object') return { ok: false };
    const p = { ...payload };
    if (!p.at) p.at = new Date().toISOString();
    const email = (getAuthUser() && getAuthUser().email) || '';
    if (email && !getStudentKey()) setKeyFromEmail(email);
    const res = await recordUnifiedSession({ ...p, email });
    return res;
  } catch (e) {
    return { ok: false, error: String((e && e.message) || e) };
  }
}

/** QA·확인용 — 내 통합 이력 키로 저장된 최근 세션 읽기 */
export async function readMyLingoHistory(key) {
  try {
    const k = key || getStudentKey();
    if (!k) return null;
    return await readStudent(k);
  } catch (e) { return null; }
}

export function getLingoHistoryKey() { return getStudentKey(); }
export function getPendingLingoCount() { return getPendingCount(); }
