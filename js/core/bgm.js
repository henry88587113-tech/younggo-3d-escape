// 말문클릭 3D · 영고학원 3D 공용 — 🎵 배경음악(BGM) + 자동 오디오 덕킹 (₩0)
//
// · 외부 음원 파일·다운로드·유료 API 0건. 브라우저 Web Audio API 로 그 자리에서 따뜻한 마림바/칼림바 + 패드 루프를 합성한다.
// · 분위기 2종: 'bright' (카페·마을·싹 정리 등 밝고 경쾌한 캐주얼 루프) / 'mystery' (방탈출 3D 라이트 미스터리 루프)
// · 볼륨(마스터 · 2026-12-28 Wave 2 3배 증폭): bright 36% · mystery 28% · 성우 TTS/듣기 재생 중 6% (자동 덕킹) · 마이크 음성 인식 중 0% (에코·오인식 방지)
//   → master 앞에 DynamicsCompressorNode(리미터) — 폰 스피커에서 확실히 들리도록 3배 올려도 클리핑 없이 평균 음량(RMS)을 올린다
//   → 상황이 끝나면 setTargetAtTime 으로 부드럽게 원래 볼륨으로 복귀
// · 상단 바 🎵 / 🔇 원클릭 토글 버튼 (localStorage 기억) · 모바일 자동재생 제한 → 첫 터치/클릭/키 입력 때 자연스럽게 페이드인
// · QA 훅: window.__bgm.state() / isOn() / setOn() / toggle() / beginTts() / endTts() / setMicActive() / setMood()
//
// 이 파일은 말문 월드(malmun-3d-town)와 영고학원 3D(younggo-3d-escape)에 같은 내용으로 들어갑니다.

export const BGM_VOL = { bright: 0.36, mystery: 0.28, duck: 0.06, mic: 0 }; // 2026-12-28 Wave 2: 3배 증폭(배틀링고·플레이온·읽기클릭·말문클릭·영고 공용 기준)
export const BGM_FADE = 0.12; // setTargetAtTime 시상수(초) — 0.3초 남짓 부드럽게
export const BGM_MOODS = ['bright', 'mystery'];
export const BGM_STORAGE_KEY = 'mm3d_bgm_v1';

let cfg = { storageKey: BGM_STORAGE_KEY };
let prefLoaded = false;
let enabled = true;
let mood = 'bright';
let ctx = null;
let master = null;
let bus = null;
let comp = null;
let started = false;
let schedTimer = 0;
let uiTimer = 0;
let nextBarTime = 0;
let barIdx = 0;
let barsScheduled = 0;
let ttsCount = 0;
let micOn = false;
let gainTarget = 0;
let hidden = false;
let gestureBound = false;
let visBound = false;
const ttsTimers = new Set();

/* ───────────────────────────── 음악 패턴 (순수 데이터 · 외부 파일 0) ───────────────────────────── */

// MIDI 번호 → 주파수 (A4 = 69 = 440Hz)
function midiToFreq(m) { return 440 * Math.pow(2, (Number(m) - 69) / 12); }

// bright — C 장조 펜타토닉(C D E G A) 칼림바/마림바 루프 · 8마디 · 96 BPM
const BRIGHT = {
  bpm: 96,
  chords: [
    [60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62],
    [60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62],
  ],
  bass: [48, 45, 41, 43, 48, 45, 41, 43],
  lead: [
    [[0, 76, 1], [1, 79, .85], [1.5, 81, .8], [2.5, 79, .8]],
    [[0, 76, .95], [1, 74, .8], [2, 72, .85]],
    [[0.5, 69, .8], [1, 72, .85], [2, 74, .85], [2.5, 76, .85]],
    [[0, 74, .9], [1.5, 67, .75], [2.5, 71, .75]],
    [[0, 79, .95], [1, 76, .85], [2, 74, .8], [3, 72, .8]],
    [[0.5, 69, .8], [1, 72, .85], [2, 76, .85]],
    [[0, 72, .85], [1, 69, .8], [2, 67, .75], [3, 69, .8]],
    [[0, 67, .8], [1.5, 71, .8], [2, 74, .85], [3, 79, .8]],
  ],
  padVol: 0.22, leadVol: 0.48, leadDur: 0.9, bassVol: 0.38, bassBeat2: true, padEvery2: false, pulse: false, // 2026-12-28 Wave 2 실측 RMS 맞춤 상향
};

// mystery — A 단조 라이트 미스터리 루프 · 8마디 · 80 BPM · 낮은 펄스 + 성긴 멜로디
const MYSTERY = {
  bpm: 80,
  chords: [
    [57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59],
    [57, 60, 64], [53, 57, 60], [50, 53, 57], [52, 56, 59],
  ],
  bass: [45, 41, 50, 40, 45, 41, 50, 40],
  lead: [
    [[0, 69, .9], [1.5, 76, .65], [2.5, 74, .6], [3.25, 72, .55]],
    [[0, 72, .7], [1, 69, .65], [2.5, 65, .6]],
    [[0, 74, .75], [1.5, 72, .6], [2.5, 69, .6]],
    [[0.5, 71, .65], [1.5, 68, .55], [2.75, 64, .55]],
    [[0, 69, .85], [1, 72, .6], [2, 76, .7], [3, 79, .65]],
    [[0.5, 77, .65], [1.5, 76, .6], [2.5, 72, .55]],
    [[0, 74, .7], [1.5, 77, .6], [2.5, 81, .65]],
    [[0, 80, .65], [1.5, 76, .6], [2.5, 71, .55]],
  ],
  padVol: 0.32, leadVol: 0.48, leadDur: 1.3, bassVol: 0.38, bassBeat2: false, padEvery2: true, pulse: true, pulseFreq: 62, pulseVol: 0.16, // 2026-12-28 Wave 2 실측 RMS 맞춤 상향
};

const MOOD_DEFS = { bright: BRIGHT, mystery: MYSTERY };

/* ───────────────────────────── Web Audio 합성 보이스 (따뜻한 저볼륨) ───────────────────────────── */

function playMallet(t, freq, vol, dur) {
  if (!ctx || !bus) return;
  const a = ctx;
  const v = Math.max(0.0008, vol);
  // 마림바/칼림바 기본음
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, t);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus);
  o.start(t); o.stop(t + dur + 0.06);
  // 아주 옅은 4배음 — 칼림바의 반짝임
  const o2 = a.createOscillator();
  o2.type = 'sine';
  o2.frequency.setValueAtTime(freq * 4, t);
  const g2 = a.createGain();
  g2.gain.setValueAtTime(0.0001, t);
  g2.gain.exponentialRampToValueAtTime(v * 0.22, t + 0.006);
  g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
  o2.connect(g2); g2.connect(bus);
  o2.start(t); o2.stop(t + 0.2);
}

function playBass(t, freq, vol, dur) {
  if (!ctx || !bus) return;
  const a = ctx;
  const o = a.createOscillator();
  o.type = 'triangle';
  o.frequency.setValueAtTime(freq, t);
  const lp = a.createBiquadFilter();
  lp.type = 'lowpass'; lp.frequency.setValueAtTime(380, t);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(0.001, vol), t + 0.03);
  g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(0.12, dur));
  o.connect(lp); lp.connect(g); g.connect(bus);
  o.start(t); o.stop(t + dur + 0.08);
}

function playPad(t, midis, vol, dur) {
  if (!ctx || !bus) return;
  const a = ctx;
  const per = (vol / Math.max(1, midis.length)) * 0.9;
  midis.forEach((m, i) => {
    const f = midiToFreq(m);
    [-5, 5].forEach((det) => {
      const o = a.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t);
      o.detune.setValueAtTime(det, t);
      const lp = a.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(860 + i * 150, t);
      const g = a.createGain();
      const att = Math.min(1.1, dur * 0.3);
      const rel = Math.min(1.3, dur * 0.4);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(per, t + att);
      g.gain.setValueAtTime(per, t + Math.max(att + 0.05, dur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur + rel * 0.7);
      o.connect(lp); lp.connect(g); g.connect(bus);
      o.start(t); o.stop(t + dur + rel + 0.1);
    });
  });
}

function playPulse(t, freq, vol) {
  if (!ctx || !bus) return;
  const a = ctx;
  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, t);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(0.001, vol), t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22);
  o.connect(g); g.connect(bus);
  o.start(t); o.stop(t + 0.26);
}

/* ───────────────────────────── 오디오 그래프 · 스케줄러 ───────────────────────────── */

function ensureCtx() {
  if (ctx) return ctx;
  const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
  if (!AC) return null;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    // 가벼운 리미터(컴프레서) — master 바로 앞에서 피크를 누르고 평균 음량(RMS)을 올린다
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.005;
    comp.release.value = 0.15;
    comp.connect(master);
    bus = ctx.createGain();
    bus.gain.value = 1;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 5600; lp.Q.value = 0.4;
    bus.connect(lp); lp.connect(comp);
    // 은은한 공간감 (짧은 피드백 딜레이)
    const d = ctx.createDelay(0.8); d.delayTime.value = 0.31;
    const fb = ctx.createGain(); fb.gain.value = 0.2;
    const wet = ctx.createGain(); wet.gain.value = 0.16;
    bus.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(comp);
  } catch (_) {
    ctx = null; master = null; bus = null; comp = null;
    return null;
  }
  return ctx;
}

function scheduleBar(def, idx, t0, bar) {
  const n = def.chords.length;
  const i = idx % n;
  const chord = def.chords[i];
  const beat = bar / 4;
  if (!def.padEvery2 || idx % 2 === 0) {
    playPad(t0, chord, def.padVol, def.padEvery2 ? bar * 2 : bar);
  }
  const bassM = def.bass[i];
  if (bassM != null) {
    playBass(t0, midiToFreq(bassM), def.bassVol, bar * 0.9);
    if (def.bassBeat2) playBass(t0 + bar * 0.5, midiToFreq(bassM), def.bassVol * 0.6, bar * 0.4);
  }
  const notes = def.lead[i] || [];
  notes.forEach(([b, m, v]) => {
    playMallet(t0 + b * beat, midiToFreq(m), def.leadVol * (v || 1), def.leadDur);
  });
  if (def.pulse) {
    for (let k = 0; k < 4; k += 1) playPulse(t0 + k * beat, def.pulseFreq || 62, (def.pulseVol || 0.1) * 0.55);
  }
  barsScheduled += 1;
}

function schedule() {
  if (!ctx || !started || !enabled) return;
  try {
    if (ctx.state === 'suspended') { ctx.resume().catch(() => {}); return; }
    const def = MOOD_DEFS[mood] || BRIGHT;
    const bar = (4 * 60) / def.bpm;
    if (!Number.isFinite(nextBarTime) || nextBarTime < ctx.currentTime) nextBarTime = ctx.currentTime + 0.05;
    let guard = 0;
    while (nextBarTime < ctx.currentTime + 0.55 && guard < 8) {
      scheduleBar(def, barIdx, nextBarTime, bar);
      nextBarTime += bar;
      barIdx += 1;
      guard += 1;
    }
  } catch (e) { try { console.warn('[bgm]', e && e.message); } catch (_) {} }
}

function startNow() {
  if (started) return true;
  const a = ensureCtx();
  if (!a) return false;
  try { if (a.state === 'suspended') a.resume().catch(() => {}); } catch (_) {}
  started = true;
  barIdx = 0;
  nextBarTime = a.currentTime + 0.12;
  if (!schedTimer) schedTimer = setInterval(schedule, 180);
  schedule();
  applyGain();
  return true;
}

function targetGain() {
  if (!enabled || !started || hidden) return 0;
  if (micOn) return BGM_VOL.mic;
  if (ttsCount > 0) return BGM_VOL.duck;
  return BGM_VOL[mood] != null ? BGM_VOL[mood] : BGM_VOL.bright;
}

function applyGain() {
  gainTarget = targetGain();
  if (master && ctx) {
    const now = ctx.currentTime;
    try {
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(gainTarget, now, BGM_FADE);
    } catch (_) {
      try { master.gain.value = gainTarget; } catch (__) {}
    }
  }
  updateToggleUi();
}

/* ───────────────────────────── 상황 연동 (TTS 덕킹 · 마이크 음소거) ───────────────────────────── */

/** 성우 TTS / 듣기 재생 시작 → 볼륨을 3.5% 로 부드럽게 낮춘다. 돌려받은 release() 를 재생 종료 때 꼭 호출 */
export function holdTts(maxMs = 30000) {
  ttsCount += 1;
  applyGain();
  let released = false;
  const release = () => {
    if (released) return;
    released = true;
    if (timer) clearTimeout(timer);
    ttsTimers.delete(timer);
    ttsCount = Math.max(0, ttsCount - 1);
    applyGain();
  };
  const timer = setTimeout(release, Math.max(1000, Number(maxMs) || 30000));
  ttsTimers.add(timer);
  return release;
}

export function beginTts() { return holdTts(); }
export function endTts() { if (ttsCount > 0) { ttsCount -= 1; applyGain(); } }

/** 마이크 음성 인식 중 → BGM 0% (에코·오인식 방지). 끝나면 false → 부드럽게 복귀 */
export function setMicActive(on) {
  const next = !!on;
  if (micOn === next) return;
  micOn = next;
  applyGain();
}

/* ───────────────────────────── 설정 · 토글 버튼 ───────────────────────────── */

function loadPref() {
  try {
    const v = localStorage.getItem(cfg.storageKey);
    enabled = v !== '0';
  } catch (_) { enabled = true; }
}

function savePref() {
  try { localStorage.setItem(cfg.storageKey, enabled ? '1' : '0'); } catch (_) {}
}

export function isOn() { return enabled; }
export function getMood() { return mood; }

export function setOn(on) {
  enabled = !!on;
  savePref();
  if (enabled) {
    if (!started) startNow();
    else { try { if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {}); } catch (_) {} }
    if (started) { barIdx = 0; nextBarTime = ctx ? ctx.currentTime + 0.08 : 0; }
  }
  applyGain();
  return enabled;
}

export function toggle() { return setOn(!enabled); }

export function setMood(next) {
  const m = BGM_MOODS.includes(next) ? next : 'bright';
  if (m === mood) return mood;
  mood = m;
  if (started && ctx) {
    barIdx = 0;
    nextBarTime = ctx.currentTime + 0.08;
  }
  return mood;
}

function btnIcon() { return enabled ? '🎵' : '🔇'; }

function updateToggleUi() {
  try {
    document.querySelectorAll('.bgm-toggle').forEach((b) => {
      const ic = btnIcon();
      if (b.textContent !== ic) b.textContent = ic;
      b.classList.toggle('off', !enabled);
      b.setAttribute('aria-pressed', String(enabled));
      b.setAttribute('aria-label', enabled ? '배경음악 끄기' : '배경음악 켜기');
      b.title = enabled ? '배경음악 끄기' : '배경음악 켜기';
      b.dataset.bgmOn = enabled ? '1' : '0';
      b.dataset.bgmMood = mood;
    });
  } catch (_) {}
}

function makeButton() {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'bgm-toggle';
  b.id = 'bgm-toggle';
  b.setAttribute('data-testid', 'bgm-toggle');
  b.textContent = btnIcon();
  b.addEventListener('click', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    try { b.blur(); } catch (_) {}
    toggle();
  });
  return b;
}

/** 현재 화면의 상단 바(.topbar / .sal-top / .play-top) 오른쪽 그룹 맨 앞에 🎵/🔇 토글을 붙인다 */
export function syncToggle() {
  if (typeof document === 'undefined') return;
  try {
    if (document.querySelector('.bgm-toggle')) { updateToggleUi(); return; }
    const bar = document.querySelector('.topbar') || document.querySelector('.sal-top') || document.querySelector('.play-top');
    if (!bar) return;
    const sp = bar.querySelector('.spacer, .sal-spacer');
    const b = makeButton();
    if (sp && sp.parentNode === bar) sp.insertAdjacentElement('afterend', b);
    else bar.appendChild(b);
    updateToggleUi();
  } catch (_) {}
}

/* ───────────────────────────── 자동재생 잠금 해제 · 초기화 ───────────────────────────── */

function bindGestures() {
  if (gestureBound || typeof window === 'undefined' || !window.addEventListener) return;
  gestureBound = true;
  const onGesture = () => {
    if (enabled && !started) startNow();
    else if (enabled && started && ctx && ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch (_) {} }
  };
  try {
    ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => {
      window.addEventListener(ev, onGesture, { capture: true, passive: true });
    });
  } catch (_) {
    ['pointerdown', 'touchstart', 'keydown'].forEach((ev) => {
      try { window.addEventListener(ev, onGesture, true); } catch (__) {}
    });
  }
}

function bindVisibility() {
  if (visBound || typeof document === 'undefined' || !document.addEventListener) return;
  visBound = true;
  try {
    document.addEventListener('visibilitychange', () => {
      hidden = !!document.hidden;
      applyGain();
      if (!hidden && enabled && started && ctx && ctx.state === 'suspended') { try { ctx.resume().catch(() => {}); } catch (_) {} }
    });
  } catch (_) {}
}

function expose() {
  if (typeof window === 'undefined') return;
  try {
    window.__bgm = {
      isOn, setOn, toggle, setMood, getMood, holdTts, beginTts, endTts, setMicActive, syncToggle,
      state: () => ({
        enabled, started, mood,
        ctxState: ctx ? ctx.state : 'none',
        gainTarget,
        gain: master && ctx ? Number(master.gain.value.toFixed(4)) : 0,
        compressor: !!comp,
        ttsCount, micOn, barsScheduled,
        volume: { ...BGM_VOL },
        storageKey: cfg.storageKey,
      }),
      _forceStart: () => startNow(),
    };
  } catch (_) {}
}

/** app.js 시작 때 1번 호출: 저장된 설정 불러오기 · 첫 제스처 잠금 해제 · 토글 버튼 감시 · QA 훅 노출 */
export function initBgm(opts = {}) {
  if (opts && opts.storageKey) cfg.storageKey = String(opts.storageKey);
  if (!prefLoaded) { loadPref(); prefLoaded = true; }
  bindGestures();
  bindVisibility();
  expose();
  syncToggle();
  if (!uiTimer && typeof setInterval === 'function') uiTimer = setInterval(syncToggle, 400);
  return api;
}

/** 테스트·정리용 (앱에서는 사용 안 함) */
export function _shutdownBgm() {
  if (schedTimer) { clearInterval(schedTimer); schedTimer = 0; }
  if (uiTimer) { clearInterval(uiTimer); uiTimer = 0; }
  ttsTimers.forEach((tm) => clearTimeout(tm));
  ttsTimers.clear();
  try { if (ctx && ctx.close) ctx.close(); } catch (_) {}
  ctx = null; master = null; bus = null; comp = null; started = false; ttsCount = 0; micOn = false;
}

const api = { initBgm, isOn, setOn, toggle, setMood, getMood, holdTts, beginTts, endTts, setMicActive, syncToggle, state: () => (typeof window !== 'undefined' && window.__bgm ? window.__bgm.state() : null) };
export default api;
