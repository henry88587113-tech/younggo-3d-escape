// 2026-12-27 🧹 싹 정리 단어 퍼즐 (Tidy-Up Word Puzzle) — 정식 탑재 감사
//   node tests/tidy-audit.mjs
//  ① 데이터: 11방 · 30세트 · 360장 · 카드 id 고유 · 세트마다 12장 · 상자마다 4장 ·
//     보너스 문장 정답 1개(opts[0]===ans·중복 0·q+ans===full·full===wordId.ex) · 단어 중복 0
//  ② 동사 시제: 세트마다 4동사 × 3시제(과거·현재·미래) · 같은 동사 아이콘 · 동형(예: read) 금지(영고) · 복습 빈칸 성립
//  ③ 성우 음성: audio/tidy/*.mp3 가 카드 360장과 1:1 (누락 0·빈 파일 0·용량 한도) · edge-tts 재사용 ₩0
//  ④ 7개국어 문구(TI · HOWTO['game.tidy']): 7개 모두 비어있지 않음 · 외국어에 한글 누출 0 · 코드가 쓰는 tt() 키 모두 존재
//  ⑤ 그림(TIDY_ICON · TIDY_BG): 카드 아이콘 360 + 상자 33 + 동사 43 + spark · 방 배경 11장 · `<svg` … `</svg>` 정상
//  ⑥ 연결: #/tidy 라우트(app.js) · 홈 입구 카드(home.js · i18n-dict) · SW 버전·CORE · index.html tidy.css · three.module.min.js 무수정
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
let pass = 0; let fail = 0;
const check = (name, ok, detail = '') => { if (ok) { pass += 1; } else { fail += 1; console.log('FAIL ' + name + (detail ? ' — ' + String(detail).slice(0, 300) : '')); } };
const HANGUL = /[\uAC00-\uD7A3]/;

// ---------- 데이터 ----------
const dataSrc = read('js/data/tidy-data.js');
const D = new Function(dataSrc.replace(/export /g, '') + '; return { TIDY_CONF, TIDY_CATS, TIDY_CAT_ORDER, TIDY_ROOMS, TIDY_FLAT, TIDY_TOTAL_SETS, TIDY_TOTAL_CARDS, tidyRoom, tidySet, tidyNextSet };')();
const { TIDY_CONF, TIDY_CATS, TIDY_CAT_ORDER, TIDY_ROOMS, TIDY_FLAT, TIDY_TOTAL_SETS, TIDY_TOTAL_CARDS } = D;
const isKo = TIDY_CONF.targetLang === 'ko';

check('① 세계 설정', ['malmun', 'younggo'].includes(TIDY_CONF.world) && TIDY_CONF.audioBase === './audio/tidy/' && TIDY_CONF.howtoKey === 'game.tidy', JSON.stringify(TIDY_CONF));
check('① 방 11개 (kitchen·store·travel·school·market·hospital·home·cafe·transit·feel·verbs)', TIDY_ROOMS.length === 11 && TIDY_ROOMS.map((r) => r.id).join(',') === 'kitchen,store,travel,school,market,hospital,home,cafe,transit,feel,verbs', TIDY_ROOMS.map((r) => r.id).join(','));
check('① 세트 30개 (2·2·2·2·2·2·2·2·2·2·10)', TIDY_TOTAL_SETS === 30 && TIDY_ROOMS.map((r) => r.sets.length).join(',') === '2,2,2,2,2,2,2,2,2,2,10' && TIDY_FLAT.length === 30, TIDY_TOTAL_SETS);
check('① 카드 360장', TIDY_TOTAL_CARDS === 360, TIDY_TOTAL_CARDS);

const allIds = new Set();
const allCards = [];
const audioIds = [];
for (const r of TIDY_ROOMS) {
  const cats = TIDY_CAT_ORDER[r.id];
  check('① ' + r.id + ' 상자 3개', Array.isArray(cats) && cats.length === 3 && cats.every((c) => TIDY_CATS[c] && TIDY_CATS[c].name.length === 7 && TIDY_CATS[c].icon));
  for (const s of r.sets) {
    const tag = `${r.id}:${s.id}`;
    check('① ' + tag + ' 카드 12장', s.cards.length === 12, s.cards.length);
    check('① ' + tag + ' 카드 id 고유(방 안)', new Set(s.cards.map((c) => c.id)).size === s.cards.length);
    const per = Object.fromEntries(cats.map((c) => [c, []]));
    for (const c of s.cards) {
      check('① 카드 id 세계 전체 고유 ' + c.id, !allIds.has(c.id)); allIds.add(c.id);
      if (!per[c.cat]) { check('① 카드 분류 ' + c.id, false, c.cat); continue; }
      per[c.cat].push(c);
      check('① 카드 필드 ' + c.id, !!(c.word && c.gloss && c.ex && TIDY_CATS[c.cat]));
      check('① 예문에 배우는 말 포함 ' + c.id, String(c.ex).toLowerCase().includes(String(c.word).toLowerCase()), `${c.word} / ${c.ex}`);
      check('① 배우는 말 언어 ' + c.id, isKo ? HANGUL.test(c.word) : !HANGUL.test(c.word), c.word);
      audioIds.push(c.id);
    }
    allCards.push(...s.cards.map((c) => ({ ...c, roomId: r.id, setId: s.id })));
    const words = s.cards.map((c) => String(c.word).toLowerCase());
    check('① ' + tag + ' 단어 중복 0', new Set(words).size === words.length);
    for (const cat of cats) {
      const tag2 = `${tag}:${cat}`;
      check('① ' + tag2 + ' 카드 4장', per[cat].length === 4, per[cat].length);
      const b = s.bonus && s.bonus[cat];
      if (!b) { check('① ' + tag2 + ' 보너스 있음', false); continue; }
      const wi = s.cards.find((c) => c.id === b.wordId);
      check('① ' + tag2 + ' 보너스 wordId 가 그 상자 단어', !!wi && wi.cat === cat, b.wordId);
      check('① ' + tag2 + ' 보너스 full === 그 단어 예문', !!wi && wi.ex === b.full, `${b.full} / ${wi && wi.ex}`);
      check('① ' + tag2 + ' 보너스 보기 3개 고유', Array.isArray(b.opts) && b.opts.length === 3 && new Set(b.opts).size === 3, b.opts);
      check('① ' + tag2 + ' 보너스 정답 1개(opts[0])', b.opts[0] === b.ans && b.opts.filter((x) => x === b.ans).length === 1, b.ans);
      check('① ' + tag2 + ' 빈칸 1개', String(b.q).split('___').length === 2, b.q);
      check('① ' + tag2 + ' q+ans === full', String(b.q).replace('___', b.ans) === b.full, `${String(b.q).replace('___', b.ans)} / ${b.full}`);
      check('① ' + tag2 + ' 보너스 문장 언어', isKo ? HANGUL.test(b.full) : !HANGUL.test(b.full), b.full);
    }
    if (r.id === 'verbs') {
      const groups = {};
      for (const c of s.cards) (groups[c.verb] = groups[c.verb] || []).push(c);
      const gk = Object.keys(groups);
      check('② ' + tag + ' 동사 4개', gk.length === 4 && gk.every(Boolean), gk);
      for (const g of gk) {
        const gs = groups[g];
        check('② ' + tag + ' ' + g + ' 3시제', gs.length === 3 && gs.map((c) => c.cat).sort().join(',') === 'future,past,present', gs.map((c) => c.cat));
        check('② ' + tag + ' ' + g + ' 같은 동사 아이콘', new Set(gs.map((c) => c.icon)).size === 1 && !!gs[0].icon);
        check('② ' + tag + ' ' + g + ' 시제별 형태 모두 다름', new Set(gs.map((c) => c.word)).size === 3, gs.map((c) => c.word));
      }
      for (const c of s.cards) {
        const clue = c.ex.replace(new RegExp(c.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), '___');
        const siblings = s.cards.filter((x) => x.verb === c.verb && x.id !== c.id);
        check('② 복습 빈칸 ' + c.id, clue.includes('___') && !siblings.some((x) => clue.replace('___', x.word) === c.ex), clue);
      }
    } else {
      check('② ' + tag + ' 일반 카드에는 verb 없음', s.cards.every((c) => !c.verb));
    }
  }
}
check('① 카드 id 360개 고유', allIds.size === 360 && allCards.length === 360, allIds.size);
check('② 시제 방 카드 120장', allCards.filter((c) => c.roomId === 'verbs').length === 120);
check('② 방마다 다른 상자 이름 33개', new Set(TIDY_ROOMS.flatMap((r) => TIDY_CAT_ORDER[r.id])).size === 33 && TIDY_ROOMS.length === 11);
if (!isKo) check('② 영고: read 처럼 과거·현재 동형 동사 없음', !allCards.some((c) => c.roomId === 'verbs' && c.word.toLowerCase() === 'read'));
check('② 새 동사 12개(걷다·뛰다·웃다·울다·배우다·가르치다·열다·닫다·찾다·씻다·요리하다·청소하다) × 3시제', new Set(allCards.filter((c) => c.roomId === 'verbs' && ['4', '5', '6'].includes(c.setId)).map((c) => c.verb)).size === 12 && allCards.filter((c) => c.roomId === 'verbs' && ['4', '5', '6'].includes(c.setId)).length === 36);
check('② 일상 동사 16개(7~10세트: 기상·양치·옷 입고 벗기·집안일·요리·설거지·연락·스마트폰·약속·이동· 건강) × 3시제', new Set(allCards.filter((c) => c.roomId === 'verbs' && ['7', '8', '9', '10'].includes(c.setId)).map((c) => c.verb)).size === 16 && allCards.filter((c) => c.roomId === 'verbs' && ['7', '8', '9', '10'].includes(c.setId)).length === 48);
check('② 새 단어 방 4곳(집·생활·카페·식당·교통·길찾기·감정·날씨) 96장', ['home', 'cafe', 'transit', 'feel'].every((rid) => allCards.filter((c) => c.roomId === rid).length === 24));

// ---------- ③ 성우 음성 MP3 ----------
const audioDir = path.join(ROOT, 'audio/tidy');
const files = fs.existsSync(audioDir) ? fs.readdirSync(audioDir).filter((f) => f.endsWith('.mp3')) : [];
check('③ audio/tidy mp3 360개', files.length === 360, files.length);
check('③ 카드 360장 ↔ mp3 1:1', files.length === audioIds.length && audioIds.every((id) => files.includes(id + '.mp3')));
let totalBytes = 0; let empty = 0; let badHead = 0;
for (const id of audioIds) {
  const p = path.join(audioDir, id + '.mp3');
  if (!fs.existsSync(p)) { check('③ mp3 ' + id, false, 'missing'); continue; }
  const buf = fs.readFileSync(p);
  totalBytes += buf.length;
  if (buf.length < 1500) { empty += 1; check('③ mp3 크기 ' + id, false, buf.length); }
  // MPEG 오디오 프레임 동기(0xFF Ex/Fx) 확인 — 앞에 ID3 태그가 있을 수 있음
  let sync = false;
  for (let i = 0; i < Math.min(buf.length - 1, 2048); i++) { if (buf[i] === 0xFF && (buf[i + 1] & 0xE0) === 0xE0) { sync = true; break; } }
  if (!sync) badHead += 1;
}
check('③ mp3 빈 파일 0 (모두 1.5KB 이상)', empty === 0, empty);
check('③ mp3 헤더 정상(MPEG 프레임)', badHead === 0, badHead);
check('③ mp3 총 용량 가벼움 (≤ 6.5MB)', totalBytes > 0 && totalBytes <= 6.5 * 1024 * 1024, `${(totalBytes / 1024).toFixed(0)}KB`);
check('③ add 전용 코드 ₩0(유료 API 0)', !/openai|anthropic|elevenlabs|googleapis\.com\/v1|api\.elevenlabs/i.test(read('js/core/tidy-audio.js')) && !/https?:\/\//.test(read('js/core/tidy-audio.js')));

// ---------- ④ 7개국어 문구 ----------
const tiSrc = read('js/data/tidy-i18n.js');
const tiBody = tiSrc.replace(/import[^;]+;/g, '').replace(/export const TI =/, 'const TI =').replace(/export function[\s\S]*$/, '');
const TI = new Function(tiBody + '; return TI;')();
const SAME_OK = new Set(['td.nextSetName']);
const tiBad = [];
for (const [k, row] of Object.entries(TI)) {
  if (!Array.isArray(row) || row.length !== 7 || row.some((s) => !String(s || '').trim())) tiBad.push(k);
  if (row.slice(1).some((s) => HANGUL.test(s))) tiBad.push(k + ':hangul');
  if (!SAME_OK.has(k) && row.slice(1).some((s) => s === row[0])) tiBad.push(k + ':same');
}
check('④ TI 7개국어 누락 0 · 외국어 한글 0', tiBad.length === 0, tiBad.slice(0, 12));
const tidySrc = read('js/screens/tidy.js');
const used = new Set();
for (const m of tidySrc.matchAll(/tt\('([a-zA-Z0-9_.]+)'/g)) { if (!m[1].endsWith('.')) used.add(m[1]); }
for (const m of tidySrc.matchAll(/tt\('td\.(?:room|roomShort)\.' \+ (?:room|r)\.id/g)) { used.add('td.room.kitchen'); used.add('td.room.store'); used.add('td.room.travel'); used.add('td.room.verbs'); used.add('td.roomShort.kitchen'); used.add('td.roomShort.store'); used.add('td.roomShort.travel'); used.add('td.roomShort.verbs'); for (const rid of ['school','market','hospital','home','cafe','transit','feel']) { used.add('td.room.' + rid); used.add('td.roomShort.' + rid); } }
const missingKeys = [...used].filter((k) => !(k in TI));
check('④ 코드가 쓰는 tt() 키 ' + used.size + '개 모두 TI 에 있음', missingKeys.length === 0, missingKeys.join(','));

const zdSrc = read('js/data/zone-data.js');
const ZD = new Function(zdSrc.replace(/export const /g, 'const ').replace(/export function howtoKeys[^}]+}/, '') + '; return { HOWTO };')();
const h = ZD.HOWTO['game.tidy'];
check('④ HOWTO game.tidy 3단계', !!h && h.steps.length === 3);
check('④ HOWTO 제목 7개국어 · 외국어 한글 0', !!h && h.title.length === 7 && h.title.every((s) => s && s.trim()) && h.title.slice(1).every((s) => !HANGUL.test(s)), h && h.title);
for (const [i, st] of ((h && h.steps) || []).entries()) {
  check('④ HOWTO step' + (i + 1) + ' 아이콘·7개국어·외국어 한글 0', !!st.icon && st.text.length === 7 && st.text.every((s) => s && s.trim()) && st.text.slice(1).every((s) => !HANGUL.test(s)), st.text);
}

// ---------- ⑤ 그림 ----------
const artSrc = read('js/data/tidy-art.js');
const ART = new Function(artSrc.replace(/export const TIDY_BG =/, 'const TIDY_BG =').replace(/export const TIDY_ICON =/, 'const TIDY_ICON =') + '; return { TIDY_BG, TIDY_ICON };')();
const ICO = ART.TIDY_ICON; const BG = ART.TIDY_BG;
for (const r of TIDY_ROOMS) check('⑤ 배경 ' + r.id, typeof BG[r.id] === 'string' && BG[r.id].startsWith('<svg') && BG[r.id].trim().endsWith('</svg>'));
for (const cat of Object.values(TIDY_CATS)) check('⑤ 상자 아이콘 ' + cat.icon, typeof ICO[cat.icon] === 'string' && ICO[cat.icon].includes('<svg'));
const missIco = allCards.filter((c) => !ICO[c.icon || c.id]).map((c) => c.id);
check('⑤ 카드 아이콘 360장 모두 있음', missIco.length === 0, missIco.slice(0, 10).join(','));
check('⑤ 반짝이 🌟 아이콘', typeof ICO.spark === 'string');
const svgBad = Object.entries(ICO).filter(([, v]) => !(String(v).trim().startsWith('<svg') && String(v).trim().endsWith('</svg>'))).map(([k]) => k);
check('⑤ 아이콘 svg 태그 정상 (' + Object.keys(ICO).length + '개)', svgBad.length === 0, svgBad.slice(0, 8).join(','));
check('⑤ 아이콘 키 고유 · 최소 200개', Object.keys(ICO).length >= 200 && new Set(Object.keys(ICO)).size === Object.keys(ICO).length, Object.keys(ICO).length);
check('⑤ 배경 11장 모두 있음', Object.keys(TIDY_ROOMS).length === 11 && ['home','cafe','transit','feel'].every((k) => typeof BG[k] === 'string'));

// ---------- ⑥ 연결(라우트 · 홈 · SW · index · 감사) ----------
const app = read('js/app.js');
check('⑥ app.js 라우트 #/tidy', /\\\/tidy\\\/\?\$/.test(app) && app.includes("route.name === 'tidy'") && app.includes('mountTidy'));
const home = read('js/screens/home.js');
check('⑥ 홈 입구 카드', home.includes('tidy-entry-section') && home.includes('tidy-entry-btn') && home.includes("href=\"#/tidy\"") && home.includes('home.tidyTitle'));
check('⑥ 홈 진행 배지', home.includes('home-tidy-progress') && home.includes('TIDY_CONF.progressKey'));
const dict = read('js/data/i18n-dict.js');
for (const k of ['home.tidyBadge', 'home.tidyTitle', 'home.tidyDesc', 'home.tidyMeta', 'home.tidyCta', 'home.tidyDone']) check('⑥ i18n-dict ' + k, dict.includes('"' + k + '"') || dict.includes("'" + k + "'"));
const DICT = new Function(dict.replace(/export const /g, 'const ') + '; return DICT;')();
for (const k of ['home.tidyBadge', 'home.tidyTitle', 'home.tidyDesc', 'home.tidyMeta', 'home.tidyCta', 'home.tidyDone']) {
  const row = DICT[k];
  check('⑥ i18n-dict ' + k + ' 7개국어 · 외국어 한글 0', Array.isArray(row) && row.length === 7 && row.every((s) => s && String(s).trim()) && row.slice(1).every((s) => !HANGUL.test(s)), row);
}
const badgeKo = DICT['home.tidyBadge'] ? DICT['home.tidyBadge'][0] : '';
check('⑥ 홈 카드 배지 = 11방 30세트 · 360카드 · 성우 음성', badgeKo.includes('11방 30세트') && badgeKo.includes('360카드') && badgeKo.includes('성우 음성'), badgeKo);
const sw = read('sw.js');
const VERSION = TIDY_CONF.world === 'malmun' ? 'malmun3d-v47-2026-12-28-tidy3' : 'younggo3d-v42-2026-12-28-lingo1';
check('⑥ sw.js VERSION ' + VERSION, sw.includes("'" + VERSION + "'") && sw.includes("const V = '20261228-lingo1'"));
for (const f of ['css/tidy.css', 'js/screens/tidy.js', 'js/core/tidy-audio.js', 'js/data/tidy-data.js', 'js/data/tidy-i18n.js', 'js/data/tidy-art.js']) {
  check('⑥ sw.js CORE ' + f, sw.includes('`./' + f + '?v=${V}`'));
}
const html = read('index.html');
check('⑥ index.html tidy.css·style·app tidybig', html.includes('tidy.css?v=20261228-lingo1') && html.includes('style.css?v=20261228-lingo1') && html.includes('app.js?v=20261228-lingo1'));
const css = read('css/tidy.css');
check('⑥ css/tidy.css: td- 접두사 · 안내/보너스/복습/요약 스타일', css.includes('.td-page') && css.includes('.td-cabinet') && css.includes('.td-entry') && css.includes('.td-next-btn'));
const howto = read('js/core/howto-card.js');
check('⑥ 안내 카드 tutorial-skip · tutorial-start', howto.includes('data-testid="tutorial-skip"') && howto.includes('data-testid="tutorial-start"'));
for (const tid of ['tutorial-skip', 'help-btn', 'room-tabs', 'set-tabs', 'boxes', 'tray', 'flashcard', 'bonus-quiz', 'review-quiz', 'summary', 'next-set', 'mode-easy', 'mode-hard', 'sound-btn', 'room-tab-', 'set-tab-', 'item-', 'box-', 'tray-slot', 'bonus-option', 'bonus-continue', 'review-option', 'review-next', 'restart', 'listen-all', 'word-chip', 'flash-speak', 'peek-btn', 'stat-progress', 'tray-count', 'hint', 'top-timer', 'timer-bar', 'timer-progress', 'timeup-card', 'timeup-retry', 'timeup-easy', 'sum-timebonus']) {
  const needle = tid === 'tutorial-skip' ? 'data-testid="tutorial-skip"' : `data-testid="${tid}`;
  check('⑥ tidy.js testid ' + tid, tidySrc.includes(needle) || howto.includes(needle));
}
const three = read('js/vendor/three.module.min.js');
check('⑥ three.module.min.js 무수정 (tidy 태그 0)', !three.includes('tidy1') && !three.includes('tidy2') && !three.includes('tidybig') && !three.includes('tidy3') && three.includes('?v=.5/e'));
check('⑥ 쉬움 카운트업 · 도전 60초 카운트다운 · 진행 바 초록→주황→빨강 · 시간 종료 카드', tidySrc.includes('const CHALLENGE_MS = 60000') && tidySrc.includes("elPowerbar.dataset.level = ratio > 0.5 ? 'green' : ratio > 0.25 ? 'orange' : 'red'") && tidySrc.includes('function timeUpHTML') && tidySrc.includes('function onTimeUp') && tidySrc.includes('state.timeBonusXp = Math.ceil(state.timeLeft / 1000)') && tidySrc.includes("restart('challenge')") && tidySrc.includes("restart('easy')"));
check('⑥ 상단 큰 타이머(top-timer) · 하단 stat-time 제거 · 상단 진행 바', tidySrc.includes('data-testid="top-timer"') && tidySrc.includes('data-testid="timer-progress"') && !tidySrc.includes('stat-time'));
check('⑥ 11방·10세트 가로 스크롤 탭 CSS (scroll-snap · 좌우 페이드 힌트 · 자동 중앙)', css.includes('scroll-snap-type: x proximity') && css.includes('.td-scroll.more-right::after') && css.includes('.td-scroll.more-left::before') && tidySrc.includes('function centerTabs'));
check('⑥ 잘림 방지 좌우 패딩(10px) · text-size-adjust', /\.td-cabinet \{[^}]*padding: 6px 10px/.test(css.replace(/\n/g, ' ')) && css.includes('text-size-adjust: 100%'));
check('⑥ 유료 API 없음 (₩0)', !/openai\.com|anthropic\.com|generativelanguage|elevenlabs/i.test(tidySrc + read('js/core/tidy-audio.js')));

console.log(`TIDY AUDIT (${TIDY_CONF.world}): PASS ${pass} · FAIL ${fail} — 11방 30세트 360카드 · mp3 ${files.length}개 ${(totalBytes / 1024).toFixed(0)}KB · 7개국어 · 안내 카드 · 홈 입구 · SW v tidy3`);
if (fail) { console.log(`FAIL ${fail}`); process.exit(1); }
console.log('PASS ✅');
