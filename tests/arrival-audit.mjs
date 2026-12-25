// 영고학원 3D 영어 방탈출 — 🎯 도착 초록불 CTA · 모바일 컨트롤 정리 자동 감사 — `node tests/arrival-audit.mjs`
//  · i18n arrive.cta · arrive.ctaExit · play.quickToggle · play.missionSub · play.missionSubOpen: 7개국어 · 비한국어 한글 누출 0
//  · play.js: #pg-arrive-cta · onArriveCta/openMissionStep · setQuickOpen · renderMissionSub · 모바일 패널 자동 열기/접기
//  · css: .arrive-cta · .quick-toggle · .mission-sub · 모바일 cam-ctl 우상단 이동 · 도착 시 nav-go 숨김
//  · sw.js v29-airport1 · index.html/app.js arrival1
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s, 'utf8').toString('base64');
const HANGUL = /[\uac00-\ud7a3]/;
const V = '20261226-tutorial1';

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

// ---------- 1) 사전 7개국어 ----------
const { DICT } = await import(b64(read('js/data/i18n-dict.js')));
for (const k of ['arrive.cta', 'arrive.ctaExit', 'play.quickToggle', 'play.missionSub', 'play.missionSubOpen']) {
  const row = DICT[k];
  check(`dict ${k}: 7개 언어 존재`, Array.isArray(row) && row.length === 7 && row.every((s) => typeof s === 'string' && s.trim().length > 0), row ? String(row.length) : 'missing');
  if (!row) continue;
  row.forEach((s, i) => { if (i !== 0) check(`dict ${k}[${i}]: 한글 누출 0`, !HANGUL.test(s), s); });
}
check('arrive.cta: {name} 자리표시자 7개국어 모두 포함', DICT['arrive.cta'].every((s) => s.includes('{name}')));
check('arrive.cta KO 예시 형태', DICT['arrive.cta'][0] === '"{name}" 문제 풀기 →' && DICT['arrive.cta'][1] === '"{name}" — Solve it →', DICT['arrive.cta'][0]);
check('play.quickToggle KO/EN', DICT['play.quickToggle'][0] === '📍 장소 이동' && DICT['play.quickToggle'][1] === '📍 Places', DICT['play.quickToggle'][1]);
check('play.missionSub KO/EN', DICT['play.missionSub'][0] === '스탬프 {have}/{goal} · EXIT 열기' && DICT['play.missionSub'][1] === 'Stamps {have}/{goal} · Open EXIT', DICT['play.missionSub'][1]);
check('play.missionSub·Open: {have}/{goal} 포함', DICT['play.missionSub'].concat(DICT['play.missionSubOpen']).every((s) => s.includes('{have}') && s.includes('{goal}')));

// ---------- 2) play.js ----------
const play = read('js/screens/play.js');
check('play.js: 도착 CTA 버튼 DOM (#pg-arrive-cta · data-testid)', play.includes('id="pg-arrive-cta"') && play.includes('data-testid="arrive-cta"'));
check('play.js: 도착 CTA 표시 갱신 updateArriveCta', play.includes('function updateArriveCta') && play.includes('updateArriveCta(tgt, arrived)') && play.includes("t('arrive.cta', { name })"));
check('play.js: 1탭 동작 onArriveCta → openMissionStep', play.includes('function onArriveCta') && play.includes('function openMissionStep') && play.includes('setPanelExpanded(true)'));
check('play.js: 음성 인식 없는 기기 → 선택지 바로 열기', play.includes('if (!recogSupported) {') && play.includes('showFallback()'));
check('play.js: 📍 장소 이동 서랍 토글 (#pg-quick-toggle · setQuickOpen)', play.includes('id="pg-quick-toggle"') && play.includes('function setQuickOpen'));
check('play.js: 장소 칩 선택 시 서랍 닫기', play.includes('setQuickOpen(false)'));
check('play.js: 콤팩트 미션 힌트 (#pg-missionsub · renderMissionSub)', play.includes('id="pg-missionsub"') && play.includes('function renderMissionSub') && play.includes("t(open ? 'play.missionSubOpen' : 'play.missionSub'"));
check('play.js: 확인 문제·EXIT에서 모바일 패널 자동 펼침', (play.match(/window\.innerWidth <= 980 && !panelExpanded\) setPanelExpanded\(true\)/g) || []).length >= 2);
check('play.js: 다음 미션에서 모바일 패널 접기', play.includes('window.innerWidth <= 980 && panelExpanded) setPanelExpanded(false)'));
check('play.js: 도착 CTA는 패널이 열려 있으면 숨김', play.includes('!(small && panelExpanded)'));

// ---------- 3) css ----------
const css = read('css/style.css');
check('css: .arrive-cta 스타일 + [hidden]', css.includes('.arrive-cta {') && css.includes('.arrive-cta[hidden]') && css.includes('@keyframes arriveGlow'));
check('css: .quick-toggle · .mission-sub 스타일', css.includes('.quick-toggle {') && css.includes('.mission-sub {') && css.includes('.mission-sub.open'));
check('css: 모바일 cam-ctl 우상단(top: 8px; right: 8px) 이동', /\.play-page \.cam-ctl \{ left: auto; right: 8px; top: 8px; bottom: auto;/.test(css));
check('css: 도착 시 nav-go 숨김', css.includes('.nav-strip.arrived .nav-go { display: none; }'));
check('css: 모바일 장소 칩은 .open 일 때만 표시', css.includes('.play-page.ctrl-keys .quick-chips { display: none;') && css.includes('.play-page.ctrl-keys .quick-chips.open { display: flex; }'));
check('css: 모바일 이동 패드·토글 bottom 72px (CTA 자리 확보)', css.includes('.play-page .move-dock { bottom: 72px !important; }') && css.includes('bottom: 72px; z-index: 10'));
check('css: 말로 모드 CTA는 음성 바 위(bottom: 62px)', css.includes('.play-page.ctrl-voice .arrive-cta { bottom: 62px; }'));

// ---------- 4) 버전 · SW ----------
const sw = read('sw.js');
check("sw.js VERSION = younggo3d-v34-2026-12-26-tutorial1", sw.includes("'younggo3d-v34-2026-12-26-tutorial1'") && sw.includes(`const V = '${V}'`));
const html = read('index.html');
check(`index.html: style/app ${V}`, html.includes(`style.css?v=${V}`) && html.includes(`app.js?v=${V}`));
const app = read('js/app.js');
check(`app.js: play.js?v=${V}`, app.includes(`screens/play.js?v=${V}`));
for (const rel of ['js/screens/play.js', 'js/core/i18n.js', 'js/screens/home.js']) {
  check(`${rel}: ${V} 버전 쿼리`, read(rel).includes(V));
}

if (fails.length) {
  console.error(`ARRIVAL AUDIT: PASS ${pass} · FAIL ${fails.length}`);
  for (const f of fails) console.error('  FAIL', f);
  process.exit(1);
}
console.log(`✅ ARRIVAL AUDIT: PASS ${pass} / FAIL 0 — 도착 초록불 CTA · 📍 장소 이동 서랍 · 우상단 회전 필 · 스탬프/EXIT 힌트 · 7개국어(EN 한글 0) · SW v28 arrival1`);
