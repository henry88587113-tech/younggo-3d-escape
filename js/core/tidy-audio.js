// 🧹 싹 정리 단어 퍼즐 — 소리 담당 (성우 음성 MP3 + 무료 Web Audio 효과음 · ₩0)
// · audio/tidy/{id}.mp3  : edge-tts 로 미리 만든 성우 음성(단어+예문) 216개 — 폰에서도 100% 실제 소리
// · 첫 탭에서 잠금 해제(unlock): AudioContext resume + 공용 Audio 요소를 아주 짧은 무음으로 한 번 재생
//   (iOS Safari·Android Chrome 자동재생 정책을 첫 사용자 탭 안에서 통과시키기 위함)
// · MP3 가 없거나 망가졌을 때만 speechSynthesis 로 조용히 대체
// · 효과음(탭 팝 · 상자 스냅 · 오답 부프 · 상자 완성 차임 · 청소 스파클)은 Web Audio 합성
import * as bgm from './bgm.js?v=20261228-lingo1';
const SILENT_WAV = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

export function createTidyAudio({ base = './audio/tidy/', speechLang = 'ko-KR', muted = false } = {}) {
  const audioLog = [];
  let player = null;
  let unlocked = false;
  let AC = null;
  let isMuted = !!muted;
  let seqToken = 0;
  let ttsHold = null; // 🎵 성우 MP3/낭독 재생 중 BGM 덕킹(3.5%)
  function releaseHold() { if (ttsHold) { const r = ttsHold; ttsHold = null; try { r(); } catch (_) {} } }
  function holdForVoice(maxMs = 20000) { releaseHold(); try { ttsHold = bgm.holdTts(maxMs); } catch (_) { ttsHold = null; } }

  function getPlayer() {
    if (!player) {
      try {
        player = new Audio();
        player.preload = 'auto';
        player.setAttribute('playsinline', '');
        player.setAttribute('webkit-playsinline', '');
      } catch (_) { player = null; }
    }
    return player;
  }
  function getAC() {
    try {
      if (!AC) { const Ctx = window.AudioContext || window.webkitAudioContext; if (Ctx) AC = new Ctx(); }
      if (AC && AC.state === 'suspended') { try { AC.resume(); } catch (_) {} }
    } catch (_) {}
    return AC;
  }

  /* ---------- 첫 사용자 탭에서 소리 잠금 해제 ---------- */
  function unlock() {
    if (unlocked) return;
    unlocked = true;
    try { getAC(); } catch (_) {}
    try {
      const a = getPlayer();
      if (!a) return;
      a.src = SILENT_WAV;
      const p = a.play();
      if (p && p.then) p.catch(() => {});
      setTimeout(() => {
        try { if (a.src.startsWith('data:')) a.pause(); } catch (_) {}
      }, 80);
    } catch (_) {}
  }
  function isUnlocked() { return unlocked; }

  /* ---------- speechSynthesis 대체 (MP3 실패 때만) ---------- */
  function speakFallback(text) {
    try {
      if (isMuted || !text || typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
      const synth = window.speechSynthesis;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(String(text));
      u.lang = speechLang;
      u.rate = speechLang.startsWith('ko') ? 0.94 : 0.86;
      u.pitch = 1.04;
      const vs = synth.getVoices() || [];
      const v = vs.find((x) => x.lang === speechLang) || vs.find((x) => String(x.lang || '').toLowerCase().startsWith(speechLang.slice(0, 2)));
      if (v) u.voice = v;
      synth.speak(u);
      return true;
    } catch (_) { return false; }
  }

  function stop() {
    seqToken += 1;
    try { if (player) { player.onended = null; player.onerror = null; player.pause(); } } catch (_) {}
    try { if (typeof window !== 'undefined' && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (_) {}
    releaseHold();
  }

  /* ---------- 카드 하나 재생: 성우 MP3 즉시 재생 ---------- */
  function play(id, text = '') {
    stop();
    if (isMuted) return Promise.resolve({ id, mode: 'muted', ok: false });
    holdForVoice(); // 🎵 단어/예문 듣는 동안 BGM 낮춤
    const src = base + id + '.mp3';
    const entry = { id, src, mode: 'pending', ok: false, at: Date.now() };
    audioLog.push(entry);
    if (audioLog.length > 300) audioLog.shift();
    return new Promise((resolve) => {
      let settled = false;
      const finish = (mode, ok) => {
        if (settled) return; settled = true;
        entry.mode = mode; entry.ok = !!ok;
        if (!ok && text && speakFallback(text)) { entry.mode = 'tts'; setTimeout(releaseHold, Math.min(12000, 1200 + String(text).length * 80)); }
        else if (ok) { /* MP3 는 onended 에서 덕킹 해제 */ }
        else releaseHold();
        resolve(entry);
      };
      try {
        const a = getPlayer();
        if (!a) { finish('error', false); return; }
        a.onended = () => releaseHold();
        a.onerror = () => releaseHold();
        a.src = src;
        const p = a.play();
        if (p && p.then) p.then(() => finish('mp3', true)).catch(() => finish('error', false));
        else finish('mp3', true);
      } catch (_) { finish('error', false); }
    });
  }

  /* ---------- 여러 카드 차례로 듣기 (결과 화면 ‘전체 듣기’) ---------- */
  function playSeq(ids, textOf) {
    stop();
    const token = seqToken;
    return new Promise((resolve) => {
      let i = 0;
      const next = () => {
        if (token !== seqToken || isMuted || i >= ids.length) { releaseHold(); resolve(); return; }
        holdForVoice(15000); // 🎵 카드 하나 읽는 동안 BGM 낮춤
        const id = ids[i++];
        const src = base + id + '.mp3';
        const entry = { id, src, mode: 'pending', ok: false, at: Date.now() };
        audioLog.push(entry);
        if (audioLog.length > 300) audioLog.shift();
        const a = getPlayer();
        if (!a) { resolve(); return; }
        let moved = false;
        const after = (mode, ok, waitMs) => {
          if (moved) return; moved = true;
          entry.mode = mode; entry.ok = !!ok;
          try { a.onended = null; a.onerror = null; } catch (_) {}
          releaseHold();
          if (token !== seqToken) { resolve(); return; }
          setTimeout(next, waitMs);
        };
        try {
          a.onended = () => after('mp3', true, 240);
          a.onerror = () => {
            const ok = !!(textOf && speakFallback(textOf(id)));
            after(ok ? 'tts' : 'error', false, ok ? 1700 : 80);
          };
          a.src = src;
          const p = a.play();
          if (p && p.then) p.catch(() => after('error', false, 60));
        } catch (_) { after('error', false, 60); }
      };
      next();
    });
  }

  /* ---------- 무료 효과음 (Web Audio 합성) ---------- */
  function tone(freq, dur, type = 'sine', gain = 0.1, delay = 0, slideTo = null) {
    if (isMuted) return;
    const ac = getAC(); if (!ac) return;
    try {
      const t0 = ac.currentTime + delay;
      const o = ac.createOscillator(); const g = ac.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(ac.destination);
      o.start(t0); o.stop(t0 + dur + 0.03);
    } catch (_) {}
  }
  function burst(dur = 0.06, gain = 0.05, delay = 0, freq = 1200, q = 1.2) {
    if (isMuted) return;
    const ac = getAC(); if (!ac) return;
    try {
      const t0 = ac.currentTime + delay;
      const len = Math.max(1, Math.floor(ac.sampleRate * dur));
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource(); src.buffer = buf;
      const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
      const g = ac.createGain(); g.gain.value = gain;
      src.connect(f); f.connect(g); g.connect(ac.destination);
      src.start(t0);
    } catch (_) {}
  }
  const sfx = {
    click() { tone(520, 0.05, 'sine', 0.05); },
    pop() { tone(620, 0.07, 'sine', 0.11); tone(930, 0.07, 'sine', 0.08, 0.035); },
    snap() { tone(300, 0.09, 'triangle', 0.17, 0, 170); burst(0.045, 0.05, 0, 900, 1.4); },
    boop() { tone(220, 0.19, 'sine', 0.13, 0, 120); tone(210, 0.16, 'triangle', 0.05, 0, 130); },
    wrong() { tone(330, 0.22, 'triangle', 0.10, 0, 196); },
    correct() { tone(659.25, 0.12, 'sine', 0.11); tone(880, 0.16, 'sine', 0.11, 0.09); },
    chime() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, 0.22, 'sine', 0.12, i * 0.075)); },
    sparkle() { [1568, 1976, 2637, 2093, 3136, 1760, 2349].forEach((f, i) => tone(f, 0.09, 'sine', 0.055, i * 0.055)); },
  };

  function setMuted(v) { isMuted = !!v; if (isMuted) stop(); }
  function toggleMuted() { setMuted(!isMuted); return isMuted; }

  return { audioLog, unlock, isUnlocked, stop, play, playSeq, sfx, setMuted, toggleMuted, isMuted: () => isMuted };
}
