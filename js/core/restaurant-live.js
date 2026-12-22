// 영고학원 3D 영어 방탈출 — 💇 영어 레스토랑 미로 실시간 중계 동기화 (같은 브라우저 탭끼리 0.1초 연동 · 서버 0원)
// · BroadcastChannel(즉시) + localStorage(다른 탭 storage 이벤트 백업) 2중 채널
const CH = 'younggo_restaurant_live_v1';
const KEY = 'yg3d_restaurant_live_v1';
let bc = null;

function channel() {
  try {
    if (!bc && typeof BroadcastChannel !== 'undefined') bc = new BroadcastChannel(CH);
  } catch (_) { bc = null; }
  return bc;
}

export function publishLive(snapshot) {
  const msg = { ...snapshot, v: 1, ts: Date.now() };
  try { const c = channel(); if (c) c.postMessage(msg); } catch (_) {}
  try { localStorage.setItem(KEY, JSON.stringify(msg)); } catch (_) {}
  return msg;
}

export function readLive() {
  try { const raw = localStorage.getItem(KEY); if (!raw) return null; const d = JSON.parse(raw); return d && d.v === 1 ? d : null; } catch (_) { return null; }
}

export function subscribeLive(fn) {
  const c = channel();
  const onMsg = (e) => { if (e && e.data && e.data.v === 1) { try { fn(e.data); } catch (err) { console.warn('[restaurant-live]', err); } } };
  if (c) c.addEventListener('message', onMsg);
  const onStorage = (e) => {
    if (e.key !== KEY || !e.newValue) return;
    try { const d = JSON.parse(e.newValue); if (d && d.v === 1) fn(d); } catch (_) {}
  };
  window.addEventListener('storage', onStorage);
  return () => {
    if (c) c.removeEventListener('message', onMsg);
    window.removeEventListener('storage', onStorage);
  };
}
