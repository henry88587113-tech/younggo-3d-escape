// 영고학원 3D 영어 방탈출 — 영어 발음 듣기 (성우 음성 neural TTS · 0원 · 실패 시 브라우저 음성 자동 폴백)
// · 1순위: 무료 성우 서버(en-US-JennyNeural) → 실패/오프라인 시 window.speechSynthesis 자동 폴백
// · 실제 구현은 3D 월드 공용 ../core/neural-tts.js 한 곳에 모아 둔다.
// · 2026-12-28: 성우/브라우저 음성 재생 중에는 BGM 을 3.5% 로 부드럽게 낮추고(덕킹) 끝나면 복귀한다.
import { speak as neuralSpeak, stopSpeak as neuralStop, ttsAvailable as neuralAvailable } from './neural-tts.js?v=20261228-lingo1';
import * as bgm from './bgm.js?v=20261228-lingo1';

let ttsHold = null;
function releaseTtsHold() { if (ttsHold) { const r = ttsHold; ttsHold = null; try { r(); } catch (_) {} } }

export function speak(text, { rate = 0.92, lang = 'en', voice, onEnd, onError } = {}) {
  if (!text) return false;
  releaseTtsHold(); // 이전 재생 덕킹 정리
  let hold = null;
  try { hold = bgm.holdTts(Math.min(30000, 1500 + String(text).length * 400)); ttsHold = hold; } catch (_) { hold = null; }
  const doneHold = () => { if (hold && ttsHold === hold) ttsHold = null; if (hold) { try { hold(); } catch (_) {} } };
  const started = neuralSpeak(text, {
    lang, voice, rate,
    onEnd: () => { doneHold(); try { onEnd && onEnd(); } catch (_) {} },
    onError: (e) => { doneHold(); try { onError && onError(e); } catch (_) {} },
  });
  if (started === false) doneHold();
  return started;
}
export function stopSpeak() { neuralStop(); releaseTtsHold(); }
export function ttsAvailable() { return neuralAvailable(); }
