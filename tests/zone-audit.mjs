// 2026-12-26 🎮 영고학원 3D — 새 게임 공간 5곳(방송국·도서관·PC방·갤러리·토크 테이블) + 영어 방탈출 3D · 게임 13종 감사
//   node tests/zone-audit.mjs
//  · 문제은행 단일 정답 · 빈 보기/중복 0 · 문장 변환 5형태 모두 다름 · 방탈출 340+80 정답 1개
//  · 7개국어 문구(ZI·HOWTO) 누락 0 · 새 공간/게임 안내 카드(어떻게 하는지) 모두 존재
//  · 라우트(#/studio…#/talk·#/escape)·SW 버전·CORE·vendor(three.module.min.js) 무수정
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let pass = 0; let fail = 0;
const check = (name, ok, detail = '') => { if (ok) { pass += 1; } else { fail += 1; console.log('FAIL ' + name + (detail ? ' — ' + String(detail).slice(0, 300) : '')); } };

const bank = JSON.parse(read('js/data/zone-bank.json'));
const esc = JSON.parse(read('js/data/escape-bank.json'));
const lower = (s) => String(s || '').toLowerCase();

// ---------- ① 문제은행 정제·단일 정답 ----------
const uniq4 = (arr) => Array.isArray(arr) && arr.length === 4 && new Set(arr).size === 4 && arr.every((x) => String(x || '').trim());
const uniq4ci = (arr) => Array.isArray(arr) && arr.length === 4 && new Set(arr.map(lower)).size === 4 && arr.every((x) => String(x || '').trim());
check('① zone-bank meta counts', bank.meta && bank.meta.counts && bank.listening.beginner.length > 0, bank.meta);
for (const lv of ['beginner', 'intermediate', 'advanced']) {
  for (const q of bank.listening[lv]) check('listening ' + q.id, uniq4ci(q.o) && q.o.map(lower).includes(lower(q.s)), q.id);
  for (const q of bank.dictation[lv]) check('dictation ' + q.id, !!q.s && !!q.m, q.id);
  for (const q of bank.fillblank[lv]) { const o = [q.key, ...q.wr]; check('fillblank ' + q.id, uniq4ci(o) && q.st.includes('___') && lower(q.full).includes(lower(q.key)), q.id); }
  // 틀린 문장 찾기: 대소문자(첫 글자)까지 정답 구분 — 정확히 같은 문자열 1개
  for (const q of bank.wrong[lv]) check('wrong ' + q.id, Array.isArray(q.o) && q.o.length === 4 && new Set(q.o).size === 4 && q.o.includes(q.a) && !!q.ex && !!q.exEn, q.id);
  for (const q of bank.tikitaka[lv]) check('tikitaka ' + q.id, uniq4(q.o) && q.o.includes(q.a), q.id);
  for (const q of bank.typing[lv]) check('typing ' + q.id, !!q.w && !!q.m && !!q.e, q.id);
  for (const q of bank.verbtyping[lv]) check('verbtyping ' + q.id, !!q.a && !!q.p && !(q.acc || []).map(lower).includes(lower(q.a)), q.id);
}
for (const q of [...bank.wordmatch.beginner, ...bank.wordmatch.intermediate_advanced]) check('wordmatch ' + q.id, q.pairs.length === 5 && new Set(q.pairs.map((p) => lower(p.en))).size === 5 && new Set(q.pairs.map((p) => lower(p.ko))).size === 5 && q.pairs.every((p) => !!p.em), q.id);
for (const q of bank.transform) {
  const forms = [q.cur, q.past, q.fut, q.neg, q.pastneg];
  check('transform ' + q.id, forms.every(Boolean) && new Set(forms.map(lower)).size === 5 && ['past', 'future', 'negative', 'pastneg', 'current'].includes(q.rt), q.id);
}
for (const q of bank.puzzle) check('puzzle ' + q.id, !!q.w && !!q.pat && q.pat.includes('_') && !!q.em, q.id);
for (const q of bank.imageword) check('imageword ' + q.id, /^assets\/zone-iw-\d+\.svg/.test(q.img) && q.w.length >= 4 && q.tc >= 1 && fs.existsSync(path.join(ROOT, q.img.split('?')[0])), q.id);
check('wordrush 120개 (영·한 중복 0)', bank.wordrush.length === 120 && new Set(bank.wordrush.map((x) => x.en)).size === 120 && new Set(bank.wordrush.map((x) => lower(x.ko))).size === 120, bank.wordrush.length);
check('chainStarter 14개', bank.chainStarter.length === 14 && bank.chainStarter.every((x) => x.en && x.ko));

// ---------- ② 방탈출 문제은행 (영어 340 + 타이핑 40 + 문장 배열 40 = 전량) ----------
check('② escape-bank 총 340문항 (초등80·중등88·고등88·수능84)', esc.questions.length === 340 && esc.meta.levels['초등'] === 80 && esc.meta.levels['중등'] === 88 && esc.meta.levels['고등'] === 88 && esc.meta.levels['수능'] === 84, esc.meta);
for (const q of esc.questions) check('escape q ' + q.id, q.o.length === 4 && new Set(q.o.map(lower)).size === 4 && q.o.filter((o) => lower(o) === lower(q.a)).length === 1 && !!q.q && !!q.why, q.id);
check('escape typing 40 · order 40', esc.typing.length === 40 && esc.order.length === 40);
const sq = (s) => lower(String(s || '').normalize('NFC').replace(/[.,!?;:。、]/g, '').replace(/\s+/g, ' ').trim());
for (const q of esc.order) check('escape order ' + q.id, q.tokens.length >= 2 && sq(q.tokens.join(' ')) === sq(q.a), q.id);
for (const q of esc.typing) check('escape typing ' + q.id, !!q.a && !!q.prompt && !(q.acc || []).some((a) => sq(a) === sq(q.a)), q.id);
for (const lv of ['초등', '중등', '고등', '수능']) {
  check('escape ' + lv + ' 문제·타이핑·배열 모두 존재', esc.questions.some((q) => q.level === lv) && esc.typing.some((q) => q.level === lv) && esc.order.some((q) => q.level === lv));
}

// ---------- ③ 7개국어 문구 ----------
const ziSrc = read('js/data/zone-i18n.js');
const ziBody = ziSrc.replace(/import[^;]+;/g, '').replace(/export const ZI =/, 'const ZI =').replace(/export function zt[\s\S]*$/, '');
const ZI = new Function(ziBody + '; return ZI;')();
const SAME_OK = new Set(['e.timeLeft', 'm.toVerb']);
let ziBad = [];
for (const [k, row] of Object.entries(ZI)) {
  if (!Array.isArray(row) || row.length !== 7 || row.some((s) => !String(s || '').trim())) ziBad.push(k);
  if (!SAME_OK.has(k) && row.slice(1).some((s) => s === row[0])) ziBad.push(k + ':same');
}
check('③ ZI 7개국어 누락 0', ziBad.length === 0, ziBad.slice(0, 10));
const HANGUL = /[\uAC00-\uD7A3]/;
for (const k of Object.keys(ZI)) {
  if (k === 'c.ph' || k === 'c.hintNext' || k.startsWith('tf.')) continue;
  const row = ZI[k];
  check('③ ZI EN 한글 누락 ' + k, !HANGUL.test(row[1]), row[1]);
}
const codeSrc = ['js/screens/zone.js', 'js/core/zone-games.js', 'js/screens/escape.js', 'js/three/zone-rooms.js', 'js/screens/more.js'].map(read).join('\n');
const usedKeys = new Set();
for (const m of codeSrc.matchAll(/zt\('([a-zA-Z0-9_.]+)'(\s*\+)?/g)) { if (!m[2] && !m[1].endsWith('.')) usedKeys.add(m[1]); }
const lvKeys = new Set();
for (const m of codeSrc.matchAll(/'(z\.level\.[bia])'/g)) lvKeys.add(m[1]);
for (const m of codeSrc.matchAll(/TYPE_LABEL\s*=\s*\{([^}]+)\}/g)) for (const mm of m[1].matchAll(/'(e\.[a-z]+)'/g)) lvKeys.add(mm[1]);
const missingKeys = [...usedKeys, ...lvKeys].filter((k) => !(k in ZI));
check('③ 코드가 쓰는 zt() 키가 ZI 에 모두 존재 (' + (usedKeys.size + lvKeys.size) + '개)', missingKeys.length === 0, missingKeys.join(','));

const zdSrc = read('js/data/zone-data.js');
const ZD = new Function(zdSrc.replace(/export const /g, 'const ').replace(/export function howtoKeys[^}]+}/, '') + '; return { SPACES, GAMES, HOWTO, HOWTO_STORAGE_PREFIX };')();
const { SPACES, GAMES, HOWTO, HOWTO_STORAGE_PREFIX } = ZD;
check('③ HOWTO_STORAGE_PREFIX', HOWTO_STORAGE_PREFIX === 'yg3d.howto.v1.');
check('③ 게임 13종', Object.keys(GAMES).length === 13, Object.keys(GAMES).length);
const stationGames = Object.values(SPACES).flatMap((s) => s.stations.map((x) => x.game));
check('③ 자리 13곳 = 게임 13종 (중복 0)', stationGames.length === 13 && new Set(stationGames).size === 13 && Object.keys(GAMES).every((g) => stationGames.includes(g)), stationGames);
for (const g of Object.keys(GAMES)) check('③ 게임 첫 안내 game.' + g, !!HOWTO['game.' + g] && HOWTO['game.' + g].steps.length === 3, g);
for (const sp of Object.keys(SPACES)) check('③ 공간 첫 안내 space.' + sp, !!HOWTO['space.' + sp] && HOWTO['space.' + sp].steps.length === 3, sp);
check('③ 방탈출 공간 첫 안내 space.escape', !!HOWTO['space.escape'] && HOWTO['space.escape'].steps.length === 3);
const howtoKeys = Object.keys(HOWTO);
check('③ HOWTO 20개 (공간 6 + 게임 13 + 싹 정리 1)', howtoKeys.length === 20, howtoKeys.length);
let hBad = [];
for (const [k, h] of Object.entries(HOWTO)) {
  if (!Array.isArray(h.title) || h.title.length !== 7 || h.title.some((s) => !String(s || '').trim())) hBad.push(k + ':title');
  if (h.title.slice(1).some((s) => HANGUL.test(s))) hBad.push(k + ':titleHangul');
  if (!Array.isArray(h.steps) || h.steps.length !== 3) hBad.push(k + ':steps');
  for (const [i, st] of (h.steps || []).entries()) {
    if (!Array.isArray(st.text) || st.text.length !== 7 || st.text.some((s) => !String(s || '').trim())) hBad.push(k + ':step' + i);
    if (st.text.slice(1).some((s) => HANGUL.test(s))) hBad.push(k + ':step' + i + 'Hangul');
    if (!st.icon) hBad.push(k + ':icon' + i);
  }
}
check('③ HOWTO 7개국어·제목 1줄·3단계 카드·외국어 한글 누출 0', hBad.length === 0, hBad.slice(0, 10));
for (const sp of Object.values(SPACES)) {
  check('③ 공간 문구 ' + sp.id, !!ZI[sp.titleKey] && sp.stations.every((x) => !!ZI[x.labelKey] && GAMES[x.game] && !!ZI[GAMES[x.game].nameKey]));
}

// ---------- ④ 라우트·SW·화면 연결 ----------
const appSrc = read('js/app.js');
for (const r of ['studio', 'classroom', 'arcade', 'gallery', 'talk']) check('④ app.js 라우트 #/' + r, appSrc.includes('(studio|classroom|arcade|gallery|talk)') && appSrc.includes('mountZone'));
check('④ app.js 라우트 #/escape', /\\\/escape/.test(appSrc) && appSrc.includes("route.name === 'escape'") && appSrc.includes('mountEscape'));
const sw = read('sw.js');
check('④ sw.js VERSION younggo3d-v39-2026-12-27-tidybig', sw.includes("'younggo3d-v39-2026-12-27-tidybig'") && sw.includes("const V = '20261227-tidybig'"));
for (const f of ['screens/zone.js', 'screens/escape.js', 'three/zone-rooms.js', 'three/escape.js', 'core/zone-stage.js', 'core/zone-games.js', 'core/howto-card.js', 'data/zone-data.js', 'data/zone-i18n.js', 'data/escape-data.js', 'data/zone-bank.json', 'data/escape-bank.json', 'assets/studio-hero.svg', 'assets/escape-hero.svg', 'assets/zone-iw-12.svg']) {
  check('④ sw.js CORE 에 ' + f, sw.includes(f));
}
const html = read('index.html');
check('④ index.html style/app zones1', html.includes('style.css?v=20261227-tidybig') && html.includes('app.js?v=20261227-tidybig'));
check('④ 홈: 새 게임 공간 5곳 섹션', read('js/screens/home.js').includes('new-zones-section') && read('js/screens/home.js').includes('p.newZone'));
check('④ #/more: 새 공간 목록', read('js/screens/more.js').includes('more-new-zones'));
const placesSrc = read('js/data/places.js');
for (const id of ['studio', 'classroom', 'arcade', 'gallery', 'talk', 'escape']) check('④ places.js 카드 ' + id, placesSrc.includes("id: '" + id + "'") && placesSrc.includes("route: '#/" + id + "'"));
const dict = read('js/data/i18n-dict.js');
for (const k of ['place.studio', 'place.classroom', 'place.arcade', 'place.gallery', 'place.talk', 'place.escape', 'home.newZonesTitle', 'more.newTitle']) check('④ i18n-dict ' + k, dict.includes('"' + k + '"'));
const howtoSrc = read('js/core/howto-card.js');
check('④ 안내 카드 testid (tutorial-skip · tutorial-start)', howtoSrc.includes('data-testid="tutorial-skip"') && howtoSrc.includes('data-testid="tutorial-start"'));

// ---------- ⑤ vendor(three.module.min.js) 무수정 ----------
const three = read('js/vendor/three.module.min.js');
check('⑤ three.module.min.js 무수정 (zones1·gostop1·새 버전 태그 0)', !three.includes('zones1') && !three.includes('20261226') && !three.includes('userblock1'));
check('⑤ three.module.min.js 원형 코드 ?v=.5/e 보존', three.includes('?v=.5/e'));
check('⑤ tests/cache-buster-audit.mjs 존재', fs.existsSync(path.join(ROOT, 'tests/cache-buster-audit.mjs')));
const css = read('css/style.css');
for (const c of ['.howto-backdrop', '.howto-card', '.howto-start', '.zn-clickhere', '.sal-wm-cols', '.es-course', '.sal-chain', '.sal-initials', '.sal-img-word', '.sal-qnum', '.sal-note', '.sal-btn-glow']) check('⑤ CSS ' + c, css.includes(c));

console.log(`\nZONE AUDIT (영고 새 공간 5곳 · 게임 13종 · 영어 방탈출 340 · 안내 카드): PASS ${pass} · FAIL ${fail}`);
if (fail) process.exit(1);
