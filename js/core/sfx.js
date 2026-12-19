// 영고학원 3D 영어 방탈출 — Web Audio 효과음 (팡파레 · 스탬프 · 오답 · 문 열림)
let ctx = null;
let muted = false;
try { muted = localStorage.getItem('yg3d_muted') === '1'; } catch (_) {}

function ac() {
  if (!ctx) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx = new C();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
export function isMuted() { return muted; }
export function setMuted(v) { muted = !!v; try { localStorage.setItem('yg3d_muted', muted ? '1' : '0'); } catch (_) {} }

function tone(freq, start, dur, { type = 'sine', gain = 0.16 } = {}) {
  const a = ac(); if (!a || muted) return;
  const o = a.createOscillator(); const g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const t0 = a.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(a.destination);
  o.start(t0); o.stop(t0 + dur + 0.05);
}

// 스탬프 적립: 밝은 2음
export function sfxStamp() {
  tone(880, 0, 0.12, { type: 'triangle', gain: 0.14 });
  tone(1320, 0.09, 0.16, { type: 'triangle', gain: 0.13 });
}
// 정답
export function sfxCorrect() {
  tone(660, 0, 0.1, { type: 'sine', gain: 0.12 });
  tone(880, 0.08, 0.14, { type: 'sine', gain: 0.12 });
}
// 오답
export function sfxWrong() {
  tone(300, 0, 0.14, { type: 'sawtooth', gain: 0.07 });
  tone(220, 0.12, 0.18, { type: 'sawtooth', gain: 0.06 });
}
// 문 열림
export function sfxDoor() {
  [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.1, 0.22, { type: 'triangle', gain: 0.12 }));
}
// 완주 팡파레
export function sfxFanfare() {
  const notes = [523, 523, 523, 659, 784, 1046, 1318];
  const times = [0, 0.12, 0.24, 0.36, 0.5, 0.66, 0.86];
  notes.forEach((f, i) => tone(f, times[i], i === notes.length - 1 ? 0.7 : 0.18, { type: 'triangle', gain: 0.15 }));
  [523, 659, 784, 1046].forEach((f) => tone(f, 1.0, 0.85, { type: 'sine', gain: 0.12 }));
}
// 버튼 틱
export function sfxTap() { tone(720, 0, 0.05, { type: 'square', gain: 0.05 }); }
