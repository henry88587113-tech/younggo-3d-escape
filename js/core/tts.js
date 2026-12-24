// 영고학원 3D 영어 방탈출 — 영어 발음 듣기 (성우 음성 neural TTS · 0원 · 실패 시 브라우저 음성 자동 폴백)
// · 1순위: 무료 성우 서버(en-US-JennyNeural) → 실패/오프라인 시 window.speechSynthesis 자동 폴백
// · 실제 구현은 3D 월드 공용 ../core/neural-tts.js 한 곳에 모아 둔다.
import { speak as neuralSpeak, stopSpeak as neuralStop, ttsAvailable as neuralAvailable } from './neural-tts.js?v=20261224-userblock1';

export function speak(text, { rate = 0.92, lang = 'en', voice, onEnd, onError } = {}) {
  if (!text) return false;
  return neuralSpeak(text, { lang, voice, rate, onEnd, onError });
}
export function stopSpeak() { neuralStop(); }
export function ttsAvailable() { return neuralAvailable(); }
