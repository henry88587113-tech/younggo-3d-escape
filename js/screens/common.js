// 영고학원 3D 영어 방탈출 — 공통 헤더 · 출처 버튼 · 사용법 모달
import { t, getLang, setLang, langInfo, LANGS, esc } from '../core/i18n.js';
import { openModal, closeModal } from '../core/ui.js';
import { PHOTO_SOURCES, CODE_SOURCES, RESEARCH_SOURCES } from '../data/sources.js';
import { installButtonHtml, mountInstallButtons } from '../core/pwa.js';

// PLAY ON 3D 통합 메인 허브 — 상단 "← PLAY ON 3D" 버튼이 연결되는 곳 ("🏠 홈"은 내부 첫 화면 #/)
export const HUB_URL = 'https://henry88587113-tech.github.io/playon-3d/#/';

export function header(active = 'home') {
  const nav = [
    ['create', '#/create', t('nav.create')],
  ];
  const cur = langInfo();
  return `
  <header class="topbar notranslate" translate="no">
    <a class="brand" href="#/">
      <span class="cup">🏫</span>
      <span>${esc(t('brand.name'))}<small>YOUNGGO ACADEMY · 3D ENGLISH ESCAPE</small></span>
    </a>
    <nav class="topnav">
      <a class="home-hub${active === 'home' ? ' on' : ''}" href="#/" title="${esc(t('nav.home'))}">🏠 ${esc(t('nav.home'))}</a>
      <a class="playon-back" href="${HUB_URL}" title="PLAY ON 3D">← PLAY ON 3D</a>
      ${nav.map(([id, href, label]) => `<a href="${href}" class="${active === id ? 'on' : ''}">${esc(label)}</a>`).join('')}
      <a href="javascript:void(0)" id="nav-how">${esc(t('nav.guide'))}</a>
    </nav>
    <span class="spacer"></span>
    <div class="lang-dd" id="lang-dd">
      <button type="button" class="lang-dd-btn" id="lang-dd-btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(t('lang.select'))}">
        <span class="lang-dd-globe" aria-hidden="true">🌐</span><span class="lang-dd-cur">${esc(cur.name)}</span><span class="lang-dd-caret" aria-hidden="true">▾</span>
      </button>
      <div class="lang-dd-menu" id="lang-dd-menu" role="listbox" aria-label="${esc(t('lang.select'))}" hidden>
        ${LANGS.map((l) => `<button type="button" role="option" aria-selected="${getLang() === l.code ? 'true' : 'false'}" data-lang="${l.code}" class="lang-dd-item ${getLang() === l.code ? 'on' : ''}"><span class="lang-dd-name">${esc(l.name)}</span><span class="lang-dd-code">${esc(l.label)}</span>${getLang() === l.code ? '<span class="lang-dd-check" aria-hidden="true">✓</span>' : ''}</button>`).join('')}
      </div>
    </div>
    <span data-install-slot></span>
  </header>`;
}

let langOutside = null;
function clearLangOutside() {
  if (langOutside) { document.removeEventListener('pointerdown', langOutside, true); langOutside = null; }
}

export function bindHeader(root, { rerender }) {
  clearLangOutside();
  const dd = root.querySelector('#lang-dd');
  const btn = root.querySelector('#lang-dd-btn');
  const menu = root.querySelector('#lang-dd-menu');
  const closeLang = () => {
    if (menu) menu.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (dd) dd.classList.remove('open');
    clearLangOutside();
  };
  if (dd && btn && menu) {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = menu.hidden;
      menu.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      dd.classList.toggle('open', open);
      if (open) {
        langOutside = (ev) => { if (!dd.contains(ev.target)) closeLang(); };
        document.addEventListener('pointerdown', langOutside, true);
      } else {
        closeLang();
      }
    });
    menu.querySelectorAll('.lang-dd-item').forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation();
      const code = b.dataset.lang;
      closeLang();
      if (code === getLang()) return;
      setLang(code);
      if (rerender) rerender();
    }));
    dd.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') { closeLang(); btn.focus(); return; }
      if (menu.hidden) {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); btn.click(); const on = menu.querySelector('.lang-dd-item.on') || menu.querySelector('.lang-dd-item'); on?.focus(); }
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const items = [...menu.querySelectorAll('.lang-dd-item')];
        const i = items.indexOf(document.activeElement);
        const n = e.key === 'ArrowDown' ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[n]?.focus();
      }
    });
  }
  root.querySelector('#nav-how')?.addEventListener('click', openHowTo);
  mountInstallButtons(root);
}

export function pwaButton(cls = '') { return installButtonHtml(cls); }

export function sourceButton() {
  return `<button class="src-btn notranslate" translate="no" id="src-open">ⓘ ${esc(t('src.title').replace('ⓘ ', ''))}</button>`;
}
export function bindSource(root) {
  root.querySelector('#src-open')?.addEventListener('click', openSources);
}

export function openSources() {
  const lang = getLang();
  const rows = PHOTO_SOURCES.map((s) => `
    <tr>
      <td>${esc(s.file)}</td>
      <td>${esc(lang === 'ko' ? s.ko : s.en)}</td>
      <td><span class="lic-chip">${esc(s.lic)}</span></td>
      <td>${esc(s.author)}</td>
      <td>${s.page ? `<a href="${esc(s.page)}" target="_blank" rel="noopener">Wikimedia</a>` : esc(t('src.self'))}</td>
    </tr>`).join('');
  openModal(`
    <button class="x" data-close aria-label="${esc(t('common.close'))}">✕</button>
    <h3>${esc(t('src.title'))}</h3>
    <p>${esc(t('src.sub'))}</p>
    <p style="margin-top:10px;font-weight:900;color:var(--navy)">${esc(t('src.code'))}</p>
    <div style="margin-top:6px">
      ${CODE_SOURCES.map((c) => `<div style="font-size:13px;margin-top:4px"><b>${esc(c.name)}</b> · <span class="lic-chip">${esc(c.lic)}</span> · <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.url)}</a></div>`).join('')}
      ${RESEARCH_SOURCES.map((c) => `<div style="font-size:13px;margin-top:6px"><b>${esc(t('src.research'))}</b> · <span class="lic-chip">${esc(c.lic)}</span> · <a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.url)}</a><div>${esc(c.name)}</div></div>`).join('')}
      <div style="font-size:13px;margin-top:4px">${esc(t('src.koreanfont'))}</div>
      <div style="font-size:13px;margin-top:4px">${esc(t('src.own'))}</div>
    </div>
    <p style="margin-top:12px;font-weight:900;color:var(--navy)">${esc(t('src.photo'))} · ${esc(t('src.use'))}</p>
    <div style="max-height:44vh;overflow:auto;border:1px solid var(--line);border-radius:14px;margin-top:6px">
      <table class="src-table">
        <thead><tr><th>${esc(t('src.photo'))}</th><th>${esc(t('src.use'))}</th><th>${esc(t('src.license'))}</th><th>${esc(t('src.author'))}</th><th>${esc(t('src.source'))}</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`, { wide: true });
}

export function openHowTo() {
  openModal(`
    <button class="x" data-close aria-label="${esc(t('common.close'))}">✕</button>
    <h3>${esc(t('how.title'))}</h3>
    <div class="pwa-steps" style="margin-top:12px">
      ${[1, 2, 3, 4].map((i) => `
        <div class="pwa-step">
          <div class="pwa-step-icon" style="font-size:26px">${['🎚️', '🎤', '🎟️', '🚪'][i - 1]}</div>
          <div><b>${esc(t(`how.s${i}t`))}</b><p>${esc(t(`how.s${i}d`))}</p></div>
        </div>`).join('')}
    </div>
    <button class="btn btn-primary" style="width:100%;margin-top:10px" data-close>${esc(t('common.ok'))}</button>`);
}

export function footer() {
  return `<footer class="site-foot notranslate" translate="no">
    <span>${esc(t('home.foot'))}</span>
    <span class="site-foot-right">
      ${sourceButton()}
      <span>© 2026 YOUNGGO ACADEMY · 3D ENGLISH ESCAPE</span>
      <a class="foot-admin" href="#/admin" title="${esc(t('nav.admin'))}" aria-label="${esc(t('nav.admin'))}">🔒</a>
    </span>
  </footer>`;
}
