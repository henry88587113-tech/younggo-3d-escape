// 영고학원 3D 영어 방탈출 — 모달 · 토스트 · 공통 유틸
import { t, getLang } from './i18n.js';
export function openModal(html, { cls = '', wide = false, onMount = null } = {}) {
  const root = document.getElementById('modal-root');
  root.style.display = 'flex';
  root.innerHTML = `<div class="modal ${wide ? 'wide' : ''} ${cls}" role="dialog" aria-modal="true">${html}</div>`;
  root.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  root.onclick = (e) => { if (e.target === root) closeModal(); };
  const x = root.querySelector('.x');
  if (x) x.addEventListener('click', closeModal);
  if (onMount) onMount(root.querySelector('.modal'));
  return root.querySelector('.modal');
}
export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.style.display = 'none';
  root.innerHTML = '';
  root.onclick = null;
}
export function isModalOpen() {
  const root = document.getElementById('modal-root');
  return !!root && root.style.display !== 'none' && root.innerHTML.trim() !== '';
}
export function toast(msg, ms = 2000) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  root.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .3s'; setTimeout(() => el.remove(), 320); }, ms);
}
export async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch (_) {}
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); return true;
  } catch (_) { return false; }
}
export function fmtTime(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
export function fmtDur(ms) {
  const m = Math.floor((ms || 0) / 60000);
  const sp = (getLang() === 'ko' || getLang() === 'ja' || getLang() === 'zh') ? '' : ' ';
  if (m < 1) return `${Math.round((ms || 0) / 1000)}${sp}${t('common.sec')}`;
  return `${m}${sp}${t('common.min')}`;
}
export function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
export function siteBase() {
  // 예: https://henry88587113-tech.github.io/younggo-3d-escape/
  return location.origin + location.pathname.replace(/index\.html$/, '');
}
