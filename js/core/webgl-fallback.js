// 영고학원 3D 영어 방탈출 — WebGL을 열 수 없을 때 안전 화면
// · 딱딱한 영문 오류 대신 7개국어 친절 안내 + [다시 시도] + [📝 2D 문제 풀이만 바로 열기]
// · 3D 없이도 문제 풀이(📝 문제 풀이만 모드)는 그대로 할 수 있어요.
// · 오류는 error-reporter.js 로 runtime_errors 에 자동 보고합니다.
import { t, esc } from './i18n.js';

export function isWebGLError(err) {
  if (!err) return false;
  if (err.isWebGLError) return true;
  const msg = String(err.message || err || '');
  return /error creating webgl|webgl|webglrenderer|context[_ ]lost|contextlost|3d context|offscreen|gpu/i.test(msg);
}

export function reportWebGLError(err) {
  const msg = String((err && err.message) || err || 'Error creating WebGL context.').slice(0, 300);
  const stack = (err && err.stack) || '';
  try {
    if (window.BMNErrorReporter && typeof window.BMNErrorReporter.report === 'function') {
      window.BMNErrorReporter.report(msg, stack, 'webgl');
    } else if (typeof window.bmnReportError === 'function') {
      window.bmnReportError(msg);
    }
  } catch (_) { /* 보고 실패가 화면을 막지 않음 */ }
}

/**
 * 3D 없이 바로 문제만 풀 수 있는 안전 화면을 그립니다.
 * @param {HTMLElement} root  #app
 * @param {{ error?: any, roomLabel?: string, onRetry?: Function, onQuiz?: Function }} opts
 */
export function showWebGLFallback(root, opts = {}) {
  if (!root) return;
  const roomLabel = opts.roomLabel ? String(opts.roomLabel) : '';
  const quizBtn = typeof opts.onQuiz === 'function'
    ? `<button type="button" class="btn btn-blue" id="webgl-quiz-btn">${esc(t('webgl.quiz'))}</button>`
    : `<a class="btn btn-blue" id="webgl-quiz-btn" href="#/create">${esc(t('webgl.quiz'))}</a>`;
  root.innerHTML = `
  <div class="webgl-fallback notranslate" translate="no" data-webgl-fallback="1">
    <div class="webgl-fallback-card" role="alert">
      <div class="webgl-fallback-emoji" aria-hidden="true">🛟</div>
      ${roomLabel ? `<span class="webgl-fallback-room">${esc(roomLabel)}</span>` : ''}
      <h2>${esc(t('webgl.title'))}</h2>
      <p>${esc(t('webgl.body'))}</p>
      <div class="webgl-fallback-btns">
        <button type="button" class="btn btn-gold" id="webgl-retry-btn">${esc(t('webgl.retry'))}</button>
        ${quizBtn}
      </div>
      <p class="webgl-fallback-note">${esc(t('webgl.note'))}</p>
      <p class="webgl-fallback-note"><a href="#/">${esc(t('webgl.home'))}</a></p>
    </div>
  </div>`;
  const retry = root.querySelector('#webgl-retry-btn');
  if (retry) {
    retry.addEventListener('click', () => {
      try {
        if (typeof opts.onRetry === 'function') opts.onRetry();
        else location.reload();
      } catch (_) { try { location.reload(); } catch (__) {} }
    });
  }
  if (typeof opts.onQuiz === 'function') {
    const q = root.querySelector('#webgl-quiz-btn');
    if (q) q.addEventListener('click', () => { try { opts.onQuiz(); } catch (e) { console.warn('[webgl-fallback] quiz', e && e.message); } });
  }
}
