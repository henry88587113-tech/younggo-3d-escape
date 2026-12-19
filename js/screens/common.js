// 영고학원 3D 영어 방탈출 — 공통 헤더 · 출처 버튼 · 사용법 모달
import { t, getLang, setLang, LANGS, esc } from '../core/i18n.js';
import { openModal, closeModal } from '../core/ui.js';
import { PHOTO_SOURCES, CODE_SOURCES, RESEARCH_SOURCES } from '../data/sources.js';
import { installButtonHtml, mountInstallButtons } from '../core/pwa.js';

export function header(active = 'home') {
  const nav = [
    ['home', '#/', `🏫 ${t('nav.lobby')}`],
    ['create', '#/create', t('nav.create')],
    ['admin', '#/admin', t('nav.admin')],
  ];
  const playOnUrl = 'https://henry88587113-tech.github.io/playon-3d/#/rentals';
  const playOnHub = 'https://henry88587113-tech.github.io/playon-3d/#/';
  return `
  <header class="topbar notranslate" translate="no">
    <a class="brand" href="#/">
      <span class="cup">🏫</span>
      <span>영고학원 3D<small>YOUNGGO ACADEMY · 3D ENGLISH ESCAPE</small></span>
    </a>
    <nav class="topnav">
      <a class="home-hub" href="${playOnHub}" title="PLAY ON 3D 통합 메인 허브로 이동">🏠 ${esc(t('nav.home'))}</a>
      <a class="playon-back" href="${playOnUrl}" title="PLAY ON 3D 대여 공간으로 돌아가기">← PLAY ON 3D</a>
      ${nav.map(([id, href, label]) => `<a href="${href}" class="${active === id ? 'on' : ''}">${esc(label)}</a>`).join('')}
      <a href="javascript:void(0)" id="nav-how">${esc(t('nav.guide'))}</a>
    </nav>
    <span class="spacer"></span>
    <div class="langbar" id="langbar">
      ${LANGS.map((l) => `<button data-lang="${l.code}" class="${getLang() === l.code ? 'on' : ''}" title="${esc(l.name)}">${l.label}</button>`).join('')}
    </div>
    <span data-install-slot></span>
  </header>`;
}

export function bindHeader(root, { rerender }) {
  root.querySelectorAll('#langbar button').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.lang === getLang()) return;
    setLang(b.dataset.lang);
    if (rerender) rerender();
  }));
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
      <td><a href="${esc(s.page)}" target="_blank" rel="noopener">Wikimedia</a></td>
    </tr>`).join('');
  openModal(`
    <button class="x" data-close>✕</button>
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
    <button class="x" data-close>✕</button>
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
    <span>© 2026 YOUNGGO ACADEMY · 3D ENGLISH ESCAPE</span>
  </footer>`;
}
