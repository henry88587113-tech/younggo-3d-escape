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
// 정답 — 산뜻한 딩동 차임 (C6 → E6)
export function sfxCorrect() {
  tone(1046, 0, 0.14, { type: 'sine', gain: 0.12 });
  tone(1318, 0.09, 0.22, { type: 'sine', gain: 0.11 });
  tone(1318, 0.09, 0.18, { type: 'triangle', gain: 0.035 });
}
// 오답 — 귀에 부드러운 낮은 '톡' 소리 (시끄러운 삐- 소리 X)
export function sfxWrong() {
  tone(196, 0, 0.12, { type: 'sine', gain: 0.085 });
  tone(147, 0.06, 0.16, { type: 'sine', gain: 0.07 });
}
// 문 열림 — 반짝이는 4음 차임 (C5 → E5 → G5 → C6)
export function sfxDoor() {
  [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.09, 0.24, { type: 'triangle', gain: 0.11 }));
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
