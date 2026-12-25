// 2026-12-26 🎮 영고학원 3D — 인터랙티브 튜토리얼 감사 (바닐라 엔진 tutorial-overlay.js)
//   node tests/tutorial-audit.mjs
//  ① 게임 종류마다 2~3단계 튜토리얼 · ② 7개 언어(KO/EN/JA/ZH/VI/ID/ES) 누락 0 · ③ 선택자가 실제 화면에 존재
//  ④ 처음 1번만 자동(localStorage yg3d.tutorial.v1.{game}) · ⑤ 실시간 대결(live) 자동 OFF · ⑥ [?] 다시보기·스포트라이트·화살표·병아리
//  ⑦ 자리 계산이 화면 밖으로 안 나감 · ⑧ SW 버전(younggo3d-v34-2026-12-26-tutorial1) · ⑨ app.js 라우트 연결(배틀 자동 OFF)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  TUTORIAL_LANGS, TUTORIAL_STORAGE_PREFIX, TUTORIAL_UI, GAME_TUTORIALS,
  tutorialStorageKey, hasSeenTutorial, markTutorialSeen, resetTutorialSeen,
  shouldAutoShowTutorial, advanceTutorialStep, resolveTutorialPlacement,
  tutorialStepCount, tutorialStepText, tutorialUi, tutorialLang,
} from '../js/core/tutorial-overlay.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let pass = 0; let fail = 0;
const check = (name, ok, detail = '') => { if (ok) { pass += 1; console.log('PASS ' + name); } else { fail += 1; console.log('FAIL ' + name + (detail ? ' — ' + detail : '')); } };

const EXPECTED = {
  "play": 3,
  "quiz": 2,
  "verbs": 3,
  "scramble": 3,
  "speak": 3,
  "airport": 3,
  "restaurant": 3,
  "salon": 3
};
const screenSrc = fs.readdirSync(path.join(ROOT, 'js/screens')).filter((n) => n.endsWith('.js')).map((n) => read('js/screens/' + n)).join('\n');
const engine = read('js/core/tutorial-overlay.js');
const app = read('js/app.js');
const sw = read('sw.js');

check('① 게임 종류 키 = ' + Object.keys(EXPECTED).join(','), JSON.stringify(Object.keys(GAME_TUTORIALS)) === JSON.stringify(Object.keys(EXPECTED)));
for (const [key, n] of Object.entries(EXPECTED)) {
  check('① ' + key + ': ' + n + '단계', tutorialStepCount(key) === n && GAME_TUTORIALS[key].steps.length >= 2 && GAME_TUTORIALS[key].steps.length <= 3);
}

check('② 언어 7개 = KO/EN/JA/ZH/VI/ID/ES', JSON.stringify(TUTORIAL_LANGS) === JSON.stringify(['ko', 'en', 'ja', 'zh', 'vi', 'id', 'es']));
let langOk = true; let selOk = true; const badSel = [];
for (const [key, t] of Object.entries(GAME_TUTORIALS)) {
  for (const [i, step] of t.steps.entries()) {
    if (step.text.length !== 7) langOk = false;
    step.text.forEach((line, li) => { if (!line || !line.trim() || (li > 0 && line === step.text[0])) langOk = false; });
    if (!['click', 'type', 'check'].includes(step.arrow)) langOk = false;
    for (const sel of String(step.selector).split(',').map((s) => s.trim())) {
      const mId = sel.match(/^#([A-Za-z0-9_-]+)$/);
      const mTest = sel.match(/^\[data-testid=["']([^"']+)["']\]$/);
      const mClass = sel.match(/^\.([A-Za-z0-9_-]+)$/);
      let found = false;
      if (mId) found = screenSrc.includes('id="' + mId[1] + '"');
      else if (mTest) found = screenSrc.includes('data-testid="' + mTest[1] + '"');
      else if (mClass) found = new RegExp('class="[^"]*' + mClass[1] + '[\s"]').test(screenSrc);
      if (!found) { selOk = false; badSel.push(key + ' ' + sel); }
    }
  }
}
check('② 7개 언어 키 누락 0 · 비한국어 번역', langOk);
for (const k of Object.keys(TUTORIAL_UI)) if (TUTORIAL_UI[k].length !== 7) langOk = false;
check('② UI 라벨(건너뛰기·다음·시작·게임 방법·클릭·입력·확인) 7개 언어', Object.keys(TUTORIAL_UI).every((k) => TUTORIAL_UI[k].length === 7 && TUTORIAL_UI[k].every((s) => s && s.trim())));
check('③ 단계 선택자가 실제 화면 코드에 있다', selOk, badSel.join(' / '));
check('② tutorialLang 정규화', tutorialLang('en-US') === 'en' && tutorialLang('xx') === 'ko' && tutorialUi('skip', 'en') === 'Skip' && tutorialStepText(GAME_TUTORIALS[Object.keys(GAME_TUTORIALS)[0]].steps[0].text, 'vi').length > 0);

const mem = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const store = mem();
check('④ 저장 키 접두사 = yg3d.tutorial.v1.', TUTORIAL_STORAGE_PREFIX === 'yg3d.tutorial.v1.' && tutorialStorageKey('quiz') === 'yg3d.tutorial.v1.quiz');
check('④ 처음엔 자동 표시', shouldAutoShowTutorial({ gameKey: 'quiz', storage: store }) === true);
markTutorialSeen('quiz', store);
check('④ 본 뒤엔 자동 미표시', hasSeenTutorial('quiz', store) === true && shouldAutoShowTutorial({ gameKey: 'quiz', storage: store }) === false);
resetTutorialSeen('quiz', store);
check('④ 되돌리면 다시 자동', shouldAutoShowTutorial({ gameKey: 'quiz', storage: store }) === true);
check('⑤ 실시간 대결(live)·auto=false 는 자동 미표시', shouldAutoShowTutorial({ gameKey: 'quiz', liveMatch: true, storage: store }) === false && shouldAutoShowTutorial({ gameKey: 'quiz', auto: false, storage: store }) === false);
check('⑨ 다음 › 단계 진행·마지막 종료', advanceTutorialStep(0, 2).index === 1 && advanceTutorialStep(0, 2).finished === false && advanceTutorialStep(1, 2).finished === true);

for (const needle of ['tutorial-backdrop', 'tutorial-spotlight', 'tutorial-arrow', 'tutorial-arrow-label', 'tutorial-bubble', 'tutorial-text', 'tutorial-next', 'tutorial-skip', 'tutorial-help-btn', 'TUTORIAL_MASCOT_SVG', '#FFFBE6', 'tutPulse', 'tutPop', "'tut-help-btn'"]) {
  check('⑥ 엔진에 ' + needle, engine.includes(needle));
}
check('⑥ 병아리 학사모 SVG', engine.includes('M14 40 L60 24 L106 40 L60 56 Z') && engine.includes('FFD84D'));
check('⑨ app.js: 라우트마다 armTutorial · 화면 이동 시 closeTutorial', app.includes('function armTutorial') && app.includes('tutorial.closeTutorial()') && app.includes('tutorial.mountHelpButton()') && app.includes('tutorial.maybeAutoShowTutorial('));
check('⑨ app.js: 실시간 대결은 live 로 자동 OFF', app.includes('isBattleQuery(route.query)') && app.includes("live: isBattleQuery(route.query)"));

const vp = { width: 390, height: 844 };
let placeOk = true;
for (const rect of [{ left: 8, top: 700, width: 350, height: 56 }, { left: 8, top: 60, width: 350, height: 56 }, { left: 150, top: 400, width: 100, height: 100 }]) {
  const p = resolveTutorialPlacement({ rect, viewport: vp, bubble: { width: 340, height: 120 } });
  if (!p) { placeOk = false; continue; }
  if (p.spot.left < 4 || p.spot.top < 4 || p.spot.left + p.spot.width > vp.width - 4 + 0.01 || p.spot.top + p.spot.height > vp.height - 4 + 0.01) placeOk = false;
  if (p.bubble.left < 12 || p.bubble.top < 12 || p.bubble.left + p.bubble.width > vp.width - 12 + 0.01 || p.bubble.top + p.bubble.height > vp.height - 12 + 0.01) placeOk = false;
  if (p.arrow.left < 4 || p.arrow.top < 4 || p.arrow.left + p.arrow.size > vp.width - 4 + 0.01 || p.arrow.top + p.arrow.size > vp.height - 4 + 0.01) placeOk = false;
}
check('⑦ 스포트라이트·말풍선·화살표가 화면 밖으로 안 나감', placeOk);
check('⑧ sw.js VERSION = younggo3d-v34-2026-12-26-tutorial1', sw.includes("'younggo3d-v34-2026-12-26-tutorial1'") && sw.includes("const V = '20261226-tutorial1'"));
check('⑧ sw.js CORE 에 tutorial-overlay.js', sw.includes('tutorial-overlay.js'));
console.log(`\nTUTORIAL AUDIT 영고학원 3D: PASS ${pass} · FAIL ${fail}`);
if (fail) process.exit(1);
