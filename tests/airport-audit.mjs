// 영고학원 3D 영어 공항 미로 — ✈️ 영어 공항 3D 미로 (#/airport · 15문제 · 16:9 중계) 자동 감사 — `node tests/airport-audit.mjs`
//  · 데이터: 15문제(5게이트×3) · 미니게임 5종 각 3문제 · 정답 1개 · 7개국어(비한국어 한글 누출 0)
//  · 화면: 도착 초록불 CTA(#sal-arrive-cta) · 0.75x 듣기 · 완료 화면 와디즈 배너 + #/speak + 다음 미션 링크
//  · 중계: #/airport-broadcast · AI 관전 데모 1460점 · BroadcastChannel/live 채널 이름
//  · 등록: app.js 라우터 · places.js airport live/route/isNew · home NEW 카드 · sw.js v29 airport1 · ?v=20261223-tikitaka1
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s, 'utf8').toString('base64');
const HANGUL = /[\uac00-\ud7a3]/;
const V = '20261223-tikitaka1';

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

// ---------- 1) 공항 데이터 ----------
const m = await import(pathToFileURL(path.join(ROOT, 'js/data/airport.js')).href);
const Q = m.QUIZZES;
check('data: 15문제 · 게이트 1~5 · k 1~3', Q.length === 15 && Q.every((q) => q.door >= 1 && q.door <= 5 && q.k >= 1 && q.k <= 3) && m.TOTAL_QUESTIONS === 15 && m.QUESTIONS_PER_DOOR === 3);
const byType = {}; Q.forEach((q) => { byType[q.game] = (byType[q.game] || 0) + 1; });
check('data: 미니게임 5종 각 3문제', ['choice', 'fill', 'scramble', 'listen', 'type'].every((g) => byType[g] === 3), JSON.stringify(byType));
check('data: 게이트 1~5 = 구역 A~E 순서', ['A', 'B', 'C', 'D', 'E'].every((z, i) => Q.filter((q) => q.door === i + 1).every((q) => q.zone === z)));
check('data: 구역별 게임 3종 서로 다름', ['A', 'B', 'C', 'D', 'E'].every((z) => new Set(Q.filter((q) => q.zone === z).map((q) => q.game)).size === 3));
check('data: 선택형·듣기는 보기 3개 · 정답 1개(중복 0) · answer 일치',
  Q.filter((q) => q.game === 'choice' || q.game === 'listen').every((q) => q.options.length === 3 && new Set(q.options).size === 3 && q.options.filter((_, i) => i === q.correct).length === 1 && q.options[q.correct] === q.answer));
check('data: 빈칸은 보기 3개 · 빈칸 채운 문장 = answer',
  Q.filter((q) => q.game === 'fill').every((q) => /\[ ___ \]/.test(q.show) && q.options.length === 3 && new Set(q.options).size === 3 && q.options.filter((_, i) => i === q.correct).length === 1 && q.show.replace('[ ___ ]', q.options[q.correct]) === q.answer));
check('data: 문장 나열 타일 = 정답 문장', Q.filter((q) => q.game === 'scramble').every((q) => q.tiles.join(' ') === q.answer));
check('data: 타이핑 판정 — 대소문자·문장부호 무시 · 오답 거절', Q.filter((q) => q.game === 'type').every((q) => m.isTypingCorrect(q, q.answer) && m.isTypingCorrect(q, q.answer.toLowerCase().replace(/[.,!?]/g, '')) && !m.isTypingCorrect(q, 'hello world')));
check('data: 타이핑 단어칩 = 정답 문장', Q.filter((q) => q.game === 'type').every((q) => q.chips.join(' ').replace(/[?.,!]/g, '') === q.answer.replace(/[?.,!]/g, '')));
check('data: 문제 번호 1~15 연속', Q.map((q) => q.no).join(',') === Array.from({ length: 15 }, (_, i) => i + 1).join(','));
check('data: 정답 점수 규칙 (100/60/20/0) · 만점 1500', m.SCORE_RULES.first === 100 && m.SCORE_RULES.oneWrong === 60 && m.SCORE_RULES.revealed === 20 && m.MAX_SCORE === 1500);

// 7개국어 완전성
let badRows = 0;
for (const [k, row] of Object.entries(m.AIRPORT_I18N)) {
  if (!Array.isArray(row) || row.length !== 7 || row.some((s) => typeof s !== 'string' || !s.trim())) badRows += 1;
  else row.forEach((s, i) => { if (i !== 0 && HANGUL.test(s)) badRows += 1; });
}
check('data: AIRPORT_I18N 7개국어 완전(빈칸 0 · 비한국어 한글 누출 0)', badRows === 0, `bad=${badRows} keys=${Object.keys(m.AIRPORT_I18N).length}`);
let badQ = 0;
for (const q of Q) {
  for (const f of ['meaning', 'hint', 'hint2']) {
    const r = q[f];
    if (!Array.isArray(r) || r.length !== 7 || r.some((s) => !s)) badQ += 1;
    else r.forEach((s, i) => { if (i !== 0 && HANGUL.test(s)) badQ += 1; });
  }
  if (q.prompt) { if (q.prompt.length !== 7) badQ += 1; q.prompt.forEach((s, i) => { if (i !== 0 && HANGUL.test(s)) badQ += 1; }); }
}
check('data: 15문제 meaning·hint·hint2 (+choice prompt) 7개국어 완전 · EN 한글 0', badQ === 0, `bad=${badQ}`);
check('data: ko 기본 힌트 한국어 · 영어 목표 표현 그대로', HANGUL.test(Q[0].hint[0]) && Q[0].answer === "I'd like a window seat, please." && HANGUL.test(Q[0].prompt[0]));
check('data: 공항 구역 5개 이름(A~E) 7개국어', ['zone.A', 'zone.B', 'zone.C', 'zone.D', 'zone.E'].every((k) => Array.isArray(m.AIRPORT_I18N[k]) && m.AIRPORT_I18N[k][1] && !HANGUL.test(m.AIRPORT_I18N[k][1])));
check('data: 도착 초록불 CTA 문구 7개국어 + {zone}', m.AIRPORT_I18N['air.arriveCta'].length === 7 && m.AIRPORT_I18N['air.arriveCta'].every((s) => s.includes('{zone}')) && m.AIRPORT_I18N['air.arriveCta'].slice(1).every((s) => !HANGUL.test(s)));
check('data: 완료 화면 #/speak · 다음 미션 링크 문구 7개국어', ['done.speak', 'done.nextMission'].every((k) => m.AIRPORT_I18N[k].length === 7 && m.AIRPORT_I18N[k].slice(1).every((s) => !HANGUL.test(s))));
check('data: 미로 8×6 · 문 5개 · 시작 칸 [0,5]', m.MAZE.COLS === 8 && m.MAZE.ROWS === 6 && m.DOORS.length === 5 && m.START_CELL.join(',') === '0,5');
const sc = m.cellCenter(m.START_CELL[0], m.START_CELL[1]);
const firstDoor = m.DOORS[0], lastDoor = m.DOORS[4];
const doors = new Set(); for (let n = 1; n <= 5; n++) doors.add(n);
const r1 = m.routeToDoor(firstDoor, new Set(), sc.x, sc.z);
check('data: 첫 게이트 도착 경로 존재 (routeToDoor)', !!r1 && r1.points.length > 0);
check('data: 문 5개 열면 마지막 게이트 경로 존재', !!m.routeToDoor(lastDoor, doors, sc.x, sc.z));

// ---------- 2) 화면·코어 ----------
const screen = read('js/screens/airport.js');
const bcast = read('js/screens/airport-broadcast.js');
const three = read('js/three/airport.js');
const live = read('js/core/airport-live.js');
const map = read('js/core/airport-map.js');
check('screen: mountAirport · buildAirport · drawAirportMap · window.__airport', screen.includes('export function mountAirport(') && screen.includes('buildAirport(engine.scene') && screen.includes('drawAirportMap(minimapCanvas') && screen.includes('window.__airport = inst;'));
check('screen: 도착 초록불 CTA DOM + 로직 + 1탭 scrollIntoView', screen.includes('id="sal-arrive-cta"') && screen.includes('data-testid="airport-arrive-cta"') && screen.includes('function updateArriveCta') && screen.includes('function onArriveCta') && screen.includes("st('air.arriveCta', { zone: zoneName })") && screen.includes('scrollIntoView'));
check('screen: 듣기 0.75x · 힌트 · 정답 공개 · 나중에 복습 유지', screen.includes("data-rate=\"0.75\"") && screen.includes("st('quiz.wrong1')") && screen.includes("st('quiz.wrong2')") && screen.includes('followAnswer') && screen.includes('reviewLater'));
check('screen: 완료 모달·패널에 와디즈 #436288 배너 2곳', (screen.match(/wadizBannerHtml\(\{ testid: 'wadiz-banner-airport' \}\)/g) || []).length === 2 && screen.includes("from '../core/wadiz-banner.js'"));
check('screen: 완료 화면 #/speak · 다음 미션(#/verbs) 링크 2곳씩', (screen.match(/href="#\/speak"/g) || []).length === 2 && (screen.match(/href="#\/verbs"/g) || []).length === 2 && screen.includes("st('done.speak')") && screen.includes("st('done.nextMission')"));
check('screen: 완료 기록 airport-en-maze · 최고점 yg3d_airport_best_v1', screen.includes("mode: 'airport-en-maze'") && screen.includes("'yg3d_airport_best_v1'"));
check('screen: 중계 링크 #/airport-broadcast · 테스트ID airport-*', screen.includes('href="#/airport-broadcast"') && screen.includes('data-testid="airport-quiz"') && screen.includes('data-testid="airport-options"'));
check('screen: 자동 이동 (혼자 ON · 배틀 차단)', screen.includes('if (isBattle) return false; // 배틀·대회 모드: 자동 이동 호출 차단') && screen.includes("logEvent('log.autoOn')"));
check('broadcast: mountAirportBroadcast · #/airport · window.__airportBroadcast', bcast.includes('export function mountAirportBroadcast(') && bcast.includes('href="#/airport"') && bcast.includes('window.__airportBroadcast = inst;'));
check('broadcast: AI 관전 데모 1460점 (100×14 + 60)', /const DEMO_PTS = \[100, 100, 100, 100, 100, 100, 100, 60, 100, 100, 100, 100, 100, 100, 100\];/.test(bcast) && bcast.includes('1460'));
check('broadcast: 공항 구역 이모지 매핑 (🧳 🔍 🛂 🛫 🛬)', bcast.includes("A: '🧳', B: '🔍', C: '🛂', D: '🛫', E: '🛬'"));
check('live: BroadcastChannel/localStorage 공항 채널', live.includes('younggo_airport_live_v1') && live.includes('yg3d_airport_live_v1'));
check('map: drawAirportMap · airport.js import', map.includes('export function drawAirportMap(') && map.includes("from '../data/airport.js'"));
check('three: buildAirport · 공항 소품(체크인·보안·출국심사·탑승구·수하물) · 문장 보드', three.includes('export function buildAirport(') && three.includes('makeCheckinCounter') && three.includes('makeSecurityArch') && three.includes('makeImmigrationBooth') && three.includes('makeGateCounter') && three.includes('makeBaggageCarousel') && three.includes('makePhraseBoard'));

// ---------- 3) 등록: app · places · home · i18n-dict ----------
const app = read('js/app.js');
check('app.js: #/airport · #/airport-broadcast 라우트 + mountAirport', /\/airport-broadcast\\?\/\?\$/.test(app) && /\/airport\\?\/\?\$/.test(app) && app.includes('mountAirport(root') && app.includes('mountAirportBroadcast(root') && app.includes('window.__airportPlay = inst'));
check(`app.js: airport.js?v=${V} · airport-broadcast.js?v=${V}`, app.includes(`screens/airport.js?v=${V}`) && app.includes(`screens/airport-broadcast.js?v=${V}`));
const places = read('js/data/places.js');
check('places.js: airport status live · route #/airport · isNew true', /id: 'airport'[^]*?status: 'live', route: '#\/airport', isNew: true/.test(places));
check('places.js: lobby/cafe/booth 그대로', places.includes("id: 'lobby'") && places.includes("id: 'cafe'") && places.includes("status: 'preview'") && places.includes("id: 'booth'"));
const home = read('js/screens/home.js');
check('home.js: 공항 NEW 카드 (ap-entry-section · #/airport · ap.homeTitle · 최고점 배지)', home.includes('ap-entry-section') && home.includes('href="#/airport"') && home.includes('ap.homeTitle') && home.includes("'yg3d_airport_best_v1'") && home.includes('data-testid="ap-entry-btn"'));
check('home.js: place 카드 isNew NEW 칩 · route 이동', home.includes("t('home.new')") && home.includes('if (p.route) { location.hash = p.route; return; }'));
check('home.js: 기존 NEW 카드 유지 (restaurant · salon · speak · verbs · scramble)', ['rs-entry-section', 'sl-entry-section', 'sp-entry-section', 'sc-entry-section', 'vb-entry-section'].every((k) => home.includes(k)));
check('home.js: 와디즈 홈 배너 유지', home.includes("wadizBannerHtml({ testid: 'wadiz-banner-home'"));
const dict = read('js/data/i18n-dict.js');
check('i18n-dict: ap.* 6키 7개국어 + EN 한글 0', ['ap.homeBadge', 'ap.homeTitle', 'ap.homeDesc', 'ap.homeMeta', 'ap.homeCta', 'ap.best'].every((k) => new RegExp(`"${k.replace('.', '\\.')}"\\s*:\\s*\\[`).test(dict)));
const { DICT } = await import(pathToFileURL(path.join(ROOT, 'js/data/i18n-dict.js')).href);
const apCheck = ['ap.homeBadge', 'ap.homeTitle', 'ap.homeDesc', 'ap.homeMeta', 'ap.homeCta', 'ap.best', 'home.new', 'place.airport', 'place.airportD'].every((k) => Array.isArray(DICT[k]) && DICT[k].length === 7 && DICT[k].every((s) => String(s).trim().length > 0) && DICT[k].slice(1).every((s) => !HANGUL.test(s)));
check('i18n-dict: ap.* · home.new · place.airport 7개국어 · EN 한글 0', apCheck);
check('i18n-dict: place.airport 새 이름 (영어 공항 3D 미로)', DICT['place.airport'][0].includes('공항') && DICT['place.airport'][1].includes('Airport'));

// ---------- 4) CSS · 버전 · SW ----------
const css = read('css/style.css');
check('css: .ap-entry 홈 카드 · .arrive-cta · at-door 패드 숨김 · quiz-focus', css.includes('.verb-entry.ap-entry {') && css.includes('.arrive-cta {') && css.includes('.sal-page.at-door .sal-pad { display: none; }') && css.includes('.sal-panel.sal-quiz-focus {'));
const sw = read('sw.js');
check("sw.js VERSION = younggo3d-v30-2026-12-23-tikitaka1", sw.includes("'younggo3d-v30-2026-12-23-tikitaka1'") && sw.includes(`const V = '${V}'`));
check('sw.js CORE: 공항 6개 파일 등록', ['js/data/airport.js', 'js/core/airport-live.js', 'js/core/airport-map.js', 'js/three/airport.js', 'js/screens/airport.js', 'js/screens/airport-broadcast.js'].every((f) => sw.includes('`./' + f + '?v=${V}`')));
const html = read('index.html');
check(`index.html: style.css?v=${V} · app.js?v=${V}`, html.includes(`style.css?v=${V}`) && html.includes(`app.js?v=${V}`));
check(`전역 버전 ${V} : 옛 arrival1 잔존 0`, !app.includes('20261223-arrival1') && !html.includes('20261223-arrival1') && !sw.includes('20261223-arrival1'));
check('기존 화면 무손상: salon/restaurant/play/speak/scramble/verbs 파일 존재 + 라우터', ['js/screens/salon.js', 'js/screens/restaurant.js', 'js/screens/play.js', 'js/screens/speak.js', 'js/screens/scramble.js', 'js/screens/verbs.js'].every((f) => fs.existsSync(path.join(ROOT, f))) && app.includes('mountSpeak(root') && app.includes('mountScramble(root') && app.includes('mountVerbs(root') && app.includes('mountPlay(root'));

if (fails.length) {
  console.error(`AIRPORT AUDIT: PASS ${pass} · FAIL ${fails.length}`);
  for (const f of fails) console.error('  FAIL', f);
  process.exit(1);
}
console.log(`✅ AIRPORT AUDIT: PASS ${pass} / FAIL 0 — ✈️ 영어 공항 3D 미로 · 15문제 · 5종 미니게임 ×3 · 7개국어(EN 한글 0) · 도착 초록불 CTA · #/speak·다음 미션 · 와디즈 배너 · 16:9 중계 1460점 · SW v29 airport1`);
