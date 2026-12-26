// 영고학원 3D 영어 방탈출 — 🎮 다른 영어 3D 게임 모음 (#/more)
// · 새 게임이 생기면 아래 MORE_GAMES 배열에 1줄만 추가하면 카드가 자동으로 늘어납니다.
// · 카드 문구는 7개국어 사전(js/data/i18n-dict.js)의 more.* 키를 씁니다.
import { t, esc } from '../core/i18n.js';
import { header, bindHeader, footer, bindSource } from './common.js';
import { PLACES } from '../data/places.js?v=20261226-zones1';
import { zt } from '../data/zone-i18n.js?v=20261226-zones1';

// 🎮 2026-12-26 — 영고학원 3D 안 새 게임 공간 5곳 + 🔐 방탈출 (1탭 직행)
function zoneCard(p) {
  return `
    <a class="more-card" href="${esc(p.route)}" data-game="${esc(p.id)}" data-testid="more-zone-${esc(p.id)}">
      <div class="more-thumb" style="background-image:url('./${esc(p.img)}')">
        <span class="chip live">${esc(t('home.live'))}</span>
        <span class="more-emoji" aria-hidden="true">${p.emoji}</span>
      </div>
      <div class="more-body">
        <span class="more-tag">🎮 ${esc(t('home.newZonesTitle'))}</span>
        <h3>${esc(t(p.nameKey))}</h3>
        <p>${esc(t(p.descKey))}</p>
        <div class="more-foot"><span>${esc(p.id === 'talk' ? zt('talk.modeChain') + ' · ' + zt('talk.modeTiki') : zt(SPACE_META[p.id] || 'sp.escape'))}</span><b>${esc(t('home.enter'))}</b></div>
      </div>
    </a>`;
}
const SPACE_META = { studio: 'sp.studio', classroom: 'sp.classroom', arcade: 'sp.arcade', gallery: 'sp.gallery', escape: 'sp.escape' };

export const MORE_GAMES = [
  {
    id: 'real-life-town', emoji: '🏙️',
    img: './assets/hub/real-life-town.jpg',
    href: 'https://henry88587113-tech.github.io/real-life-3d-town/',
    nameKey: 'more.realLifeName', tagKey: 'more.realLifeTag', descKey: 'more.realLifeDesc', footKey: 'more.realLifeFoot',
  },
  {
    id: 'animal-hunter', emoji: '🐾',
    img: './assets/hub/animal-hunter.jpg',
    href: 'https://henry88587113-tech.github.io/animal-hunter-3d/',
    nameKey: 'more.animalName', tagKey: 'more.animalTag', descKey: 'more.animalDesc', footKey: 'more.animalFoot',
  },
  {
    id: 'my-home', emoji: '🏠',
    img: './assets/hub/my-home.jpg',
    href: 'https://henry88587113-tech.github.io/my-home-3d/',
    nameKey: 'more.myHomeName', tagKey: 'more.myHomeTag', descKey: 'more.myHomeDesc', footKey: 'more.myHomeFoot',
  },
  {
    id: 'ai-drive', emoji: '🚗',
    img: './assets/hub/ai-drive.jpg',
    href: 'https://henry88587113-tech.github.io/ai-drive-3d/',
    nameKey: 'more.driveName', tagKey: 'more.driveTag', descKey: 'more.driveDesc', footKey: 'more.driveFoot',
  },
];

function gameCard(g) {
  return `
    <a class="more-card" href="${esc(g.href)}" target="_blank" rel="noopener noreferrer" data-game="${esc(g.id)}">
      <div class="more-thumb" style="background-image:url('${esc(g.img)}')">
        <span class="chip live">${esc(t('home.live'))}</span>
        <span class="more-emoji" aria-hidden="true">${g.emoji}</span>
      </div>
      <div class="more-body">
        <span class="more-tag">${esc(t(g.tagKey))}</span>
        <h3>${esc(t(g.nameKey))}</h3>
        <p>${esc(t(g.descKey))}</p>
        <div class="more-foot"><span>${esc(t(g.footKey))}</span><b>${esc(t('home.enter'))}</b></div>
      </div>
    </a>`;
}

export function mountMore(root, { rerender } = {}) {
  root.innerHTML = `
  ${header('more')}
  <div class="wrap">
    <section class="more-hero">
      <a class="more-back" href="#/" id="more-back">${esc(t('more.back'))}</a>
      <span class="more-badge">${esc(t('more.badge'))}</span>
      <h1>🎮 ${esc(t('more.title'))}</h1>
      <p class="lead">${esc(t('more.sub'))}</p>
    </section>
    <section class="section" data-testid="more-new-zones">
      <div class="sec-head"><div><h2>${esc(t('more.newTitle'))}</h2></div></div>
      <div class="more-grid">
        ${PLACES.filter((p) => p.newZone || p.id === 'escape').map(zoneCard).join('')}
      </div>
    </section>
    <section class="section">
      <div class="more-grid">
        ${MORE_GAMES.map(gameCard).join('')}
      </div>
    </section>
  </div>
  ${footer()}`;

  bindHeader(root, { rerender });
  bindSource(root);
}
