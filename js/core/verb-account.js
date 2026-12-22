// 영고학원 3D 영어 방탈출 — 🎬 영어 동사 액션 챌린지 계정 기록 저장 (Firestore REST · 0원)
//
// · 로그인한 분(playon-academy Firebase Auth · Google 1초 로그인)의 진행도를
//   `younggo3d_verbs_progress/{uid}` 문서 1개에 저장·복원합니다.
// · 익명(비로그인) 체험은 전혀 이 모듈을 타지 않습니다 → 1팩 내부는 100% 무료·오프라인.
// · 저장 내용: 진행도(완료 동사·시제·잠금 해제), shadowAttempts/shadowPassed, verbStats, completedVerbs.
// · 실패해도 앱이 죽지 않습니다(모든 함수가 안전하게 null/false 반환).
import { FB_CONFIG, ensureFreshToken, getAuthUser } from './auth.js';

const DOCS = 'https://firestore.googleapis.com/v1/projects/' + FB_CONFIG.projectId + '/databases/(default)/documents';
export const VERB_CLOUD_COLLECTION = 'younggo3d_verbs_progress';

function toFsValue(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'string') return { stringValue: v };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') {
    if (!Number.isFinite(v)) return { nullValue: null };
    return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  }
  if (Array.isArray(v)) return { arrayValue: { values: v.filter((x) => x !== undefined).map(toFsValue) } };
  if (typeof v === 'object') {
    const fields = {};
    for (const [k, val] of Object.entries(v)) {
      if (val === undefined) continue;
      fields[k] = toFsValue(val);
    }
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
  out.__updateTime = (doc && doc.updateTime) || '';
  return out;
}

function validUid(uid) {
  return String(uid || '').replace(/[^A-Za-z0-9_-]/g, '');
}

/** 내 기록 문서 1개 읽기 — 없는 문서도 :batchGet 은 200(missing)이라 콘솔 404 가 없습니다. */
async function fetchDoc(uid) {
  const id = validUid(uid);
  if (!id) return { found: null, error: false };
  const full = `projects/${FB_CONFIG.projectId}/databases/(default)/documents/${VERB_CLOUD_COLLECTION}/${id}`;
  try {
    const res = await fetch(`${DOCS}:batchGet?key=${FB_CONFIG.apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ documents: [full] }),
    });
    if (!res.ok) return { found: null, error: true };
    const arr = await res.json().catch(() => null);
    const row = Array.isArray(arr) ? arr[0] : null;
    return { found: (row && row.found) || null, error: false };
  } catch (_) {
    return { found: null, error: true };
  }
}

/** 내 기록 읽기 (로그인 사용자) → { progress, shadowAttempts, shadowPassed, lastShadowAt, verbStats, completedVerbs } | null */
export async function fetchVerbCloudDoc(uid = null) {
  const u = uid || (getAuthUser() && getAuthUser().uid) || '';
  if (!u) return null;
  const { found } = await fetchDoc(u);
  return found ? docToObject(found) : null;
}

/** 내 기록 저장 (로그인 사용자 · 토큰 필요) → { ok, status } */
export async function saveVerbCloudDoc(uid, data) {
  const id = validUid(uid);
  if (!id) return { ok: false, status: 0 };
  const token = await ensureFreshToken();
  if (!token) return { ok: false, status: 401 };
  const docPath = `${VERB_CLOUD_COLLECTION}/${id}`;
  const docName = `projects/${FB_CONFIG.projectId}/databases/(default)/documents/${docPath}`;
  const fields = {};
  for (const [k, v] of Object.entries(data || {})) {
    if (k.startsWith('__') || v === undefined) continue;
    fields[k] = toFsValue(v);
  }
  const fieldPaths = Object.keys(fields);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const cur = await fetchDoc(id);
    if (cur.error && attempt < 2) continue;
    const write = {
      update: { name: docName, fields },
      updateMask: { fieldPaths },
      currentDocument: cur.found && cur.found.updateTime ? { updateTime: cur.found.updateTime } : { exists: false },
    };
    try {
      const res = await fetch(`${DOCS}:commit?key=${FB_CONFIG.apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ writes: [write] }),
        keepalive: true,
      });
      if (res.ok) return { ok: true, status: 200 };
      if (res.status === 409 || res.status === 400) continue; // 먼저 쓴 쪽이 있으면 다시 읽고 재시도
      if (res.status === 401 || res.status === 403) return { ok: false, status: res.status };
      return { ok: false, status: res.status };
    } catch (_) {
      return { ok: false, status: 0 };
    }
  }
  return { ok: false, status: 409 };
}

export function isVerbAccountLoggedIn() {
  return !!getAuthUser();
}
