// 영고학원 3D — 🎮 '어떻게 하는지' 첫 안내 카드 (초1·70대 기준 · 7개국어 · 0원)
// · 공간/게임을 처음 열 때 1번 자동 표시(localStorage yg3d.howto.v1.{key}) → 그 뒤엔 [?] 버튼으로 언제든 다시 보기
// · 큰 제목 1줄 + ① ② ③ 번호 카드 3장(아이콘 + 1줄) + 큰 [시작하기] + [건너뛰기 ›](data-testid="tutorial-skip")
import { HOWTO, HOWTO_STORAGE_PREFIX } from '../data/zone-data.js';
import { getLang, esc } from './i18n.js';

const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const UI = {
  badge: ['처음 안내', 'First-time guide', 'はじめての案内', '首次说明', 'Hướng dẫn lần đầu', 'Panduan pertama', 'Guía inicial'],
  start: ['시작하기', 'Start', 'はじめる', '开始', 'Bắt đầu', 'Mulai', 'Empezar'],
  skip: ['건너뛰기 ›', 'Skip ›', 'スキップ ›', '跳过 ›', 'Bỏ qua ›', 'Lewati ›', 'Saltar ›'],
  nope: ['다시 보지 않기', "Don't show again", '次回から表示しない', '不再显示', 'Không hiện lại', 'Jangan tampilkan lagi', 'No mostrar de nuevo'],
  aria: ['어떻게 하는지', 'How to play', 'あそびかた', '怎么玩', 'Cách chơi', 'Cara bermain', 'Cómo jugar'],
  again: ['다시 보기', 'Show again', 'もう一度見る', '再看一次', 'Xem lại', 'Lihat lagi', 'Ver otra vez'],
};
function u(key) { const row = UI[key]; const i = LANG_IDX[getLang()] ?? 0; return row[i] ?? row[0]; }

export function howtoStorageKey(key) { return HOWTO_STORAGE_PREFIX + key; }
export function hasSeenHowTo(key) {
  try { return localStorage.getItem(howtoStorageKey(key)) === '1'; } catch (_) { return false; }
}
export function markHowToSeen(key) {
  try { localStorage.setItem(howtoStorageKey(key), '1'); } catch (_) {}
}
export function resetHowTo(key) {
  try { localStorage.removeItem(howtoStorageKey(key)); } catch (_) {}
}

let cur = null; // { key, node, onDone }

export function closeHowToCard() {
  if (!cur) return;
  try { cur.node.remove(); } catch (_) {}
  const cb = cur.onDone; cur = null;
  try { window.removeEventListener('keydown', onKey, true); } catch (_) {}
  if (cb) { try { cb(); } catch (e) { console.warn('[howto]', e); } }
}
function onKey(e) {
  if (!cur) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); tapSkip(); }
  if (e.key === 'Enter' && !(e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName || ''))) { e.preventDefault(); e.stopPropagation(); tapStart(); }
}
function tapStart() {
  if (!cur) return;
  const chk = cur.node.querySelector('.howto-check input');
  if (chk && chk.checked) markHowToSeen(cur.key);
  closeHowToCard();
}
function tapSkip() {
  if (!cur) return;
  // 건너뛰어도 '처음 1번 자동'은 끝난 것으로 본다(다음부터 부담 없게) — [?] 버튼으로는 언제든 다시 보기
  markHowToSeen(cur.key);
  closeHowToCard();
}

/** 언제든 다시 보기 / 처음 자동 표시 — 같은 카드가 이미 떠 있으면 그대로 둔다 */
export function showHowTo(key, { onDone = null } = {}) {
  const data = HOWTO[key];
  if (!data) { if (onDone) onDone(); return false; }
  if (cur) { try { cur.node.remove(); } catch (_) {} cur = null; try { window.removeEventListener('keydown', onKey, true); } catch (_) {} }
  const L = (arr) => (Array.isArray(arr) ? (arr[LANG_IDX[getLang()] ?? 1] ?? arr[0]) : String(arr || ''));
  const node = document.createElement('div');
  node.className = 'howto-backdrop';
  node.setAttribute('data-testid', 'howto-card');
  node.setAttribute('data-howto-key', key);
  node.innerHTML = `
    <div class="howto-card" role="dialog" aria-modal="true" aria-label="${esc(u('aria'))}">
      <div class="howto-top">
        <span class="howto-badge">🎓 ${esc(u('badge'))}</span>
        <button type="button" class="howto-skip" data-testid="tutorial-skip">${esc(u('skip'))}</button>
      </div>
      <div class="howto-icon" aria-hidden="true">${esc(data.icon || '🎮')}</div>
      <h2 class="howto-title" data-testid="howto-title">${esc(L(data.title))}</h2>
      <div class="howto-steps">
        ${data.steps.map((st, i) => `
          <div class="howto-step" data-testid="howto-step-${i + 1}">
            <span class="howto-num" aria-hidden="true">${['①', '②', '③'][i] || (i + 1)}</span>
            <span class="howto-s-ico" aria-hidden="true">${esc(st.icon || '')}</span>
            <span class="howto-s-txt">${esc(L(st.text))}</span>
          </div>`).join('')}
      </div>
      <div class="howto-actions">
        <button type="button" class="howto-start" data-testid="tutorial-start">${esc(u('start'))}</button>
      </div>
      <label class="howto-check"><input type="checkbox" checked> <span>${esc(u('nope'))}</span></label>
    </div>`;
  document.body.appendChild(node);
  cur = { key, node, onDone };
  node.querySelector('.howto-start').addEventListener('click', tapStart);
  node.querySelector('.howto-skip').addEventListener('click', tapSkip);
  node.addEventListener('click', (e) => { if (e.target === node) tapSkip(); });
  window.addEventListener('keydown', onKey, true);
  try { node.querySelector('.howto-start').focus({ preventScroll: true }); } catch (_) {}
  return true;
}

/** 처음 열 때만 자동 표시 — 이미 본 것이면 바로 onDone */
export function maybeShowHowTo(key, { onDone = null } = {}) {
  if (!HOWTO[key]) { if (onDone) onDone(); return false; }
  if (hasSeenHowTo(key)) { if (onDone) onDone(); return false; }
  return showHowTo(key, { onDone });
}

export function isHowToOpen() { return !!cur; }
export function currentHowToKey() { return cur ? cur.key : ''; }
