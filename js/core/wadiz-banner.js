// 🏆 와디즈 #436288 오픈예정 0원 배너 — 홈 히어로 아래 · 완료 화면 맨 아래 공용
// · 문구는 i18n-dict.js 의 wadiz.banner · wadiz.aria (7개국어 · EN 한글 누출 0)
// · 새 창(target=_blank rel=noopener)으로 열어 앱 흐름을 끊지 않는다
import { t, esc } from './i18n.js';

export const WADIZ_URL = 'https://www.wadiz.io/web/wcomingsoon/rwd/436288';

export function wadizBannerHtml({ testid = 'wadiz-banner', cls = '' } = {}) {
  return `<a class="wadiz-banner${cls ? ' ' + cls : ''}" data-testid="${esc(testid)}" href="${WADIZ_URL}" target="_blank" rel="noopener" aria-label="${esc(t('wadiz.aria'))}">${esc(t('wadiz.banner'))}</a>`;
}
