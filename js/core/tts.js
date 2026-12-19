// 영고학원 3D 영어 방탈출 — 영어 발음 듣기 (브라우저 내장 음성 · 0원 · en-US)
let voices = [];
let enVoice = null;

function load() {
  if (!('speechSynthesis' in window)) return;
  voices = window.speechSynthesis.getVoices() || [];
  const en = voices.filter((v) => /^en([-_]|$)/i.test(v.lang));
  const us = en.filter((v) => /^en[-_]US/i.test(v.lang));
  enVoice = us.find((v) => /Samantha|Google US English|Aria|Jenny|Zira|natural|female/i.test(v.name)) || us[0] || en[0] || null;
}
if ('speechSynthesis' in window) {
  load();
  window.speechSynthesis.onvoiceschanged = load;
  try { window.speechSynthesis.getVoices(); } catch (_) {}
}

export function speak(text, { rate = 0.9 } = {}) {
  if (!('speechSynthesis' in window) || !text) return false;
  try {
    window.speechSynthesis.cancel();
    if (!enVoice) load();
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'en-US';
    if (enVoice) u.voice = enVoice;
    u.rate = rate; u.pitch = 1.02;
    window.speechSynthesis.speak(u);
    return true;
  } catch (_) { return false; }
}
export function stopSpeak() {
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
}
export function ttsAvailable() { return 'speechSynthesis' in window; }
