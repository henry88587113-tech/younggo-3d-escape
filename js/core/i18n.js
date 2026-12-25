// 영고학원 3D 영어 방탈출 — 7개국어(i18n) 엔진 (KO · EN · JA · ZH · VI · ID · ES)
import { DICT, LANGS } from '../data/i18n-dict.js?v=20261226-gostop1';

const IDX = { en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const LS_KEY = 'yg3d_lang_v1';
const listeners = new Set();

export { LANGS };

// 🌐 2026-12-26 gostop1: 주소의 ?lang=ko (또는 #/salon?lang=ko)를 맨 먼저 존중한다.
//   PLAY ON 3D 허브·통합 방에서 넘어올 때 "허브에서 고른 언어"가 그대로 이어지게.
//   (예전에는 URL lang 을 무시하고 저장값→브라우저 언어로 떨어져, 한국어 홈에서 들어가도
//    일본어 브라우저면 미용실·TOPIK 이 일본어로 바뀌었다 — 뮤즈 P0)
//   · 적용한 뒤 주소에서 lang 만 지워 두어, 화면에서 언어를 바꾸면 그 선택이 남는다.
function readUrlLangParam() {
  try {
    const ok = (v) => {
      const s = String(v || '').trim().toLowerCase();
      return LANGS.some((l) => l.code === s) ? s : null;
    };
    const q = new URLSearchParams(location.search || '');
    const a = ok(q.get('lang'));
    if (a) return a;
    const raw = String(location.hash || '').replace(/^#/, '');
    const qi = raw.indexOf('?');
    if (qi >= 0) {
      const hq = new URLSearchParams(raw.slice(qi + 1));
      const b = ok(hq.get('lang'));
      if (b) return b;
    }
  } catch (_) {}
  return null;
}
function stripUrlLangParam() {
  try {
    const q = new URLSearchParams(location.search || '');
    const hadSearch = q.has('lang');
    if (hadSearch) q.delete('lang');
    let hash = location.hash || '';
    let newHash = hash;
    const raw = hash.replace(/^#/, '');
    const qi = raw.indexOf('?');
    if (qi >= 0) {
      const hp = new URLSearchParams(raw.slice(qi + 1));
      if (hp.has('lang')) {
        hp.delete('lang');
        const qs = hp.toString();
        newHash = `#${raw.slice(0, qi)}${qs ? `?${qs}` : ''}`;
      }
    }
    if (!hadSearch && newHash === hash) return;
    const search = hadSearch ? (q.toString() ? `?${q.toString()}` : '') : (location.search || '');
    history.replaceState(null, '', `${location.pathname}${search}${newHash}`);
  } catch (_) {}
}
function adoptUrlLang() {
  const fromUrl = readUrlLangParam();
  if (!fromUrl) return null;
  try { localStorage.setItem(LS_KEY, fromUrl); } catch (_) {}
  stripUrlLangParam();
  return fromUrl;
}

function detectLang() {
  const fromUrl = adoptUrlLang();
  if (fromUrl) return fromUrl;
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved && LANGS.some((l) => l.code === saved)) return saved;
  } catch (_) {}
  const nav = (navigator.language || 'ko').slice(0, 2).toLowerCase();
  return LANGS.some((l) => l.code === nav) ? nav : 'ko';
}
let lang = detectLang();

export function getLang() { return lang; }
export function langInfo(code = lang) { return LANGS.find((l) => l.code === code) || LANGS[0]; }
export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return;
  lang = code;
  try { localStorage.setItem(LS_KEY, code); } catch (_) {}
  document.documentElement.lang = langInfo().htmlLang;
  applyDocTitle();
  listeners.forEach((fn) => { try { fn(code); } catch (e) { console.error(e); } });
}
// 문서 제목(브라우저 탭)도 현재 언어로 — EN 등에서 한국어 제목 누출 방지 (20261221-nav2)
export function applyDocTitle() {
  try { document.title = t('doc.title'); } catch (_) {}
}
// 숫자 + 단위 표기: 한국어·일본어·중국어는 붙여 쓰고, 그 밖의 언어는 띄어 쓴다 ("10stamps" → "10 stamps")
export function numUnit(n, key) {
  const sep = (lang === 'ko' || lang === 'ja' || lang === 'zh') ? '' : ' ';
  return `${n}${sep}${t(key)}`;
}
export function onLangChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// 한 줄 번역. vars 로 {name} 치환.
export function t(key, vars) {
  const row = DICT[key];
  let s = row ? (lang === 'ko' ? row[0] : (row[IDX[lang]] ?? row[0])) : key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}
// 배열로 주어진 [ko,en,...] 값에서 현재 언어 고르기 (액션 번역 등 데이터용)
export function pick(arr) {
  if (!arr) return '';
  if (typeof arr === 'string') return arr;
  if (lang === 'ko') return arr[0];
  return arr[IDX[lang]] ?? arr[0] ?? '';
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

try { applyDocTitle(); } catch (_) {}
