// 영고학원 3D 영어 방탈출 — localStorage 저장소 (방 · 학습 기록 · 직접 추가 문제 + 원장님 시연용 샘플 데모 데이터)
import { getDemoPlays } from '../data/demo.js';

const K_ROOMS = 'yg3d_rooms_v1';
const K_PLAYS = 'yg3d_plays_v1';
const K_CUSTOM = 'yg3d_custom_q_v1';
const K_NAME = 'yg3d_name_v1';
const K_DEMO = 'yg3d_demo_mode_v1';

function read(key, fallback) {
  try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; } catch (_) { return fallback; }
}
function reportBlock(action, code, message) {
  try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: action, code: code, message: message }); } catch (_) {}
}
function write(key, val, action) {
  try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch (e) {
    console.warn('[store]', e);
    // 🚨 조용한 저장 실패(localStorage 용량 초과·차단) 신고 — 관제탑 「사용자 실시간 막힘」(개인정보 0)
    reportBlock(action || 'score_save', (e && e.name === 'QuotaExceededError') ? 'storage-full' : 'storage-write-failed', '학습 기록·방 저장 실패 (' + key + ')');
    return false;
  }
}

// ---------- 이름 ----------
export function getSavedName() { try { return localStorage.getItem(K_NAME) || ''; } catch (_) { return ''; } }
export function saveName(name) { try { localStorage.setItem(K_NAME, String(name || '').slice(0, 20)); } catch (_) {} }

// ---------- 방 ----------
export function listRooms() { return read(K_ROOMS, []); }
export function getRoom(code) { return listRooms().find((r) => r.code === code) || null; }
export function makeCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const rooms = listRooms();
  for (let t = 0; t < 50; t++) {
    let c = '';
    for (let i = 0; i < 5; i++) c += abc[Math.floor(Math.random() * abc.length)];
    if (!rooms.some((r) => r.code === c)) return c;
  }
  return 'R' + Date.now().toString(36).toUpperCase().slice(-4);
}
export function saveRoom(room) {
  const rooms = listRooms().filter((r) => r.code !== room.code);
  rooms.unshift(room);
  write(K_ROOMS, rooms.slice(0, 60), 'room_create');
  return room;
}
export function deleteRoom(code) {
  write(K_ROOMS, listRooms().filter((r) => r.code !== code));
  write(K_PLAYS, realPlays().filter((p) => p.roomCode !== code));
}

// ---------- 학습 기록 ----------
function realPlays() { return read(K_PLAYS, []); }
// 샘플 데모 데이터 표시 여부 (기본 켜짐 · 원장님 시연용 학생 20명)
export function isDemoOn() { try { return localStorage.getItem(K_DEMO) !== '0'; } catch (_) { return true; } }
export function setDemoOn(on) { try { localStorage.setItem(K_DEMO, on ? '1' : '0'); } catch (_) {} }
export function listPlays() {
  const real = realPlays();
  if (!isDemoOn()) return real;
  const demo = getDemoPlays();
  return [...real, ...demo].sort((a, b) => new Date(b.endedAt || b.startedAt || 0) - new Date(a.endedAt || a.startedAt || 0));
}
export function savePlay(play) {
  const all = realPlays();
  all.unshift(play);
  write(K_PLAYS, all.slice(0, 1500), 'score_save');
  return play;
}
export function clearAll() { write(K_PLAYS, []); write(K_ROOMS, []); write(K_CUSTOM, []); setDemoOn(false); }

// ---------- 직접 추가 문제 ----------
export function listCustom() { return read(K_CUSTOM, []); }
export function addCustom(q) {
  const all = listCustom();
  const id = 'q' + Date.now().toString(36) + Math.floor(Math.random() * 99);
  const item = { id, level: q.level || 'beginner', cat: 'custom', show: q.show, options: q.options, answer: q.answer, promptKey: q.promptKey || 'play.quizOptions', promptText: q.promptText || null, tts: q.show, createdAt: new Date().toISOString() };
  all.unshift(item);
  write(K_CUSTOM, all.slice(0, 400));
  return item;
}
export function deleteCustom(id) { write(K_CUSTOM, listCustom().filter((q) => q.id !== id)); }

// ---------- 집계 ----------
export function computeStats(plays = listPlays()) {
  const learners = new Map();
  let correct = 0, total = 0, ms = 0, completed = 0, stampSum = 0, stampGoalSum = 0;
  const catMap = new Map();
  plays.forEach((p) => {
    correct += p.correct || 0; total += p.total || 0; ms += p.durationMs || 0;
    if (p.completed) completed++;
    stampSum += p.stamps || 0; stampGoalSum += p.goal || 0;
    (p.answers || []).forEach((a) => {
      if (!catMap.has(a.cat)) catMap.set(a.cat, { cat: a.cat, correct: 0, total: 0 });
      const c = catMap.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
    const name = p.learner || '—';
    if (!learners.has(name)) learners.set(name, { name, plays: 0, ms: 0, scoreSum: 0, correct: 0, total: 0, stamps: 0, goal: 0, last: null, completed: 0, cats: new Map() });
    const L = learners.get(name);
    L.plays++; L.ms += p.durationMs || 0; L.scoreSum += p.score || 0; L.stamps += p.stamps || 0; L.goal += p.goal || 0;
    L.correct += p.correct || 0; L.total += p.total || 0;
    if (p.completed) L.completed++;
    if (!L.last || new Date(p.endedAt) > new Date(L.last)) L.last = p.endedAt;
    (p.answers || []).forEach((a) => {
      if (!L.cats.has(a.cat)) L.cats.set(a.cat, { cat: a.cat, correct: 0, total: 0 });
      const c = L.cats.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
  });
  const cats = [...catMap.values()].map((c) => ({ ...c, pct: c.total ? Math.round((c.correct / c.total) * 100) : 0 })).sort((a, b) => a.pct - b.pct);
  const students = [...learners.values()].map((L) => {
    const sc = [...L.cats.values()].map((c) => ({ ...c, pct: c.total ? Math.round((c.correct / c.total) * 100) : 0 })).sort((a, b) => a.pct - b.pct);
    return {
      name: L.name, plays: L.plays, ms: L.ms, avgScore: L.plays ? Math.round(L.scoreSum / L.plays) : 0,
      acc: L.total ? Math.round((L.correct / L.total) * 100) : 0, stampRate: L.goal ? Math.round((L.stamps / L.goal) * 100) : 0,
      stamps: L.stamps, goal: L.goal, last: L.last, completed: L.completed, cats: sc,
      weak: sc.filter((c) => c.total >= 2 && c.pct < 70).slice(0, 3),
      strong: [...sc].reverse().filter((c) => c.total >= 2 && c.pct >= 85).slice(0, 3),
    };
  }).sort((a, b) => (new Date(b.last) - new Date(a.last)));
  return {
    students, cats,
    plays: plays.length, playsCount: plays.length, learners: students.length, ms, completed,
    acc: total ? Math.round((correct / total) * 100) : 0,
    completionRate: plays.length ? Math.round((completed / plays.length) * 100) : 0,
    stampRate: stampGoalSum ? Math.round((stampSum / stampGoalSum) * 100) : 0,
    totalCorrect: correct, totalQuestions: total,
  };
}
