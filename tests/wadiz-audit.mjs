// 영고학원 3D 영어 방탈출 — 🏆 와디즈 #436288 오픈예정 0원 배너 자동 감사 — `node tests/wadiz-audit.mjs`
//  · i18n wadiz.banner · wadiz.aria: 7개국어 · 비한국어 한글 누출 0 · 결제 문구 0 · KO/EN 문구 정확
//  · wadiz-banner.js: WADIZ_URL 정확 · target="_blank" · rel="noopener"
//  · 홈 히어로 바로 아래 + 완료 화면(헤어샵·레스토랑·문장 나열·동사) 맨 아래 배너
//  · sw.js v29-airport1 CORE 에 wadiz-banner.js · index.html style/app arrival1 · CSS .wadiz-banner
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s, 'utf8').toString('base64');
const HANGUL = /[\uac00-\ud7a3]/;
const BAD_WORDS = /결제|유료|payment|paid|price|구독|subscription/i;
const WADIZ_URL = 'https://www.wadiz.io/web/wcomingsoon/rwd/436288';

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

// ---------- 1) 사전 7개국어 ----------
const { DICT } = await import(b64(read('js/data/i18n-dict.js')));
for (const k of ['wadiz.banner', 'wadiz.aria']) {
  const row = DICT[k];
  check(`dict ${k}: 7개 언어 존재`, Array.isArray(row) && row.length === 7 && row.every((s) => typeof s === 'string' && s.trim().length > 0), row ? String(row.length) : 'missing');
  if (!row) continue;
  row.forEach((s, i) => {
    if (i !== 0) check(`dict ${k}[${i}]: 한글 누출 0`, !HANGUL.test(s), s);
    check(`dict ${k}[${i}]: 결제/유료 문구 0`, !BAD_WORDS.test(s), s);
  });
}
check('wadiz.banner KO 정확', DICT['wadiz.banner'] && DICT['wadiz.banner'][0] === '🏆 배틀링고 3:3 와디즈 오픈예정 · 무료 알림신청 →', DICT['wadiz.banner'] && DICT['wadiz.banner'][0]);
check('wadiz.banner EN 정확', DICT['wadiz.banner'] && DICT['wadiz.banner'][1] === '🏆 BattleLingo 3:3 on Wadiz · Notify me free →', DICT['wadiz.banner'] && DICT['wadiz.banner'][1]);
check('wadiz.banner EN 에 한글 0', DICT['wadiz.banner'] && !HANGUL.test(DICT['wadiz.banner'][1]));

// ---------- 2) 공용 배너 모듈 ----------
const banner = read('js/core/wadiz-banner.js');
check('wadiz-banner.js: WADIZ_URL 정확', banner.includes(`'${WADIZ_URL}'`));
check('wadiz-banner.js: target="_blank" · rel="noopener"', banner.includes('target="_blank"') && banner.includes('rel="noopener"'));
check('wadiz-banner.js: wadiz.banner · wadiz.aria 사용', banner.includes("t('wadiz.banner')") && banner.includes("t('wadiz.aria')"));
check('wadiz-banner.js: esc 처리', banner.includes('esc('));

// ---------- 3) 홈 · 완료 화면 배치 ----------
const home = read('js/screens/home.js');
check('home.js: wadiz-banner.js import', home.includes("from '../core/wadiz-banner.js'"));
check('home.js: 히어로 </section> 바로 뒤 홈 배너', /<\/section>\s*\n\s*\$\{wadizBannerHtml\(\{ testid: 'wadiz-banner-home', cls: 'wadiz-home' \}\)\}/.test(home));
{
  const salon = read('js/screens/salon.js');
  check('salon.js: 완료 모달 + 완료 패널 배너 2곳', (salon.match(/wadizBannerHtml\(\{ testid: 'wadiz-banner-salon' \}\)/g) || []).length === 2 && salon.includes("from '../core/wadiz-banner.js'"));
  const rest = read('js/screens/restaurant.js');
  check('restaurant.js: 완료 모달 + 완료 패널 배너 2곳', (rest.match(/wadizBannerHtml\(\{ testid: 'wadiz-banner-restaurant' \}\)/g) || []).length === 2 && rest.includes("from '../core/wadiz-banner.js'"));
  const sc = read('js/screens/scramble.js');
  check('scramble.js: 완료 화면 배너', sc.includes("wadizBannerHtml({ testid: 'wadiz-banner-scramble' })") && sc.includes("from '../core/wadiz-banner.js'"));
  const vb = read('js/screens/verbs.js');
  check('verbs.js: 팩 완료 + 오늘의 3분 완료 배너 2곳', (vb.match(/wadizBannerHtml\(\{ testid: 'wadiz-banner-verbs' \}\)/g) || []).length === 2 && vb.includes("from '../core/wadiz-banner.js'"));
}

// ---------- 4) 버전 · SW · CSS ----------
const sw = read('sw.js');
check("sw.js VERSION = younggo3d-v30-2026-12-23-tikitaka1", sw.includes("'younggo3d-v30-2026-12-23-tikitaka1'") && sw.includes("const V = '20261223-tikitaka1'"));
check('sw.js CORE: wadiz-banner.js?v=${V}', sw.includes('`./js/core/wadiz-banner.js?v=${V}`'));
const html = read('index.html');
check('index.html: style/app arrival1', html.includes('style.css?v=20261223-tikitaka1') && html.includes('app.js?v=20261223-tikitaka1'));
const css = read('css/style.css');
check('css: .wadiz-banner 스타일', css.includes('.wadiz-banner {') && css.includes('.wadiz-banner.wadiz-home') && css.includes('linear-gradient(135deg, #ff5b3d'));
const app = read('js/app.js');
check('app.js: 바뀐 화면 5개 arrival1 버전', ['home', 'verbs', 'salon', 'restaurant', 'scramble'].every((x) => app.includes(`screens/${x}.js?v=20261223-tikitaka1`)));

if (fails.length) {
  console.error(`WADIZ AUDIT: PASS ${pass} · FAIL ${fails.length}`);
  for (const f of fails) console.error('  FAIL', f);
  process.exit(1);
}
console.log(`✅ WADIZ AUDIT: PASS ${pass} / FAIL 0 — 와디즈 #436288 배너 · 7개국어(EN 한글 0) · 홈+완료 4종 · 새 창(noopener) · SW v28 arrival1`);
