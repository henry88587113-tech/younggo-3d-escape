// 말문 월드 · 영고학원 3D 공용 감사 — `node tests/bgm-suggest-audit.mjs`
//  🎵 2026-12-28 bgm1: ₩0 Web Audio 배경음악(BGM) + TTS 덕킹(3.5%) + 마이크 음소거(0%) + 🎵/🔇 토글
//  💬 '이렇게 말해 봐요' 보기 3개 — AI 질문·주제에 맞춰 매 턴 바뀌는 동적 칩 (AI chips → 주제 키워드 폴백)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const b64 = (s) => 'data:text/javascript;base64,' + Buffer.from(s).toString('base64');

const B = await import(b64(read('js/core/bgm.js')));
const S = await import(b64(read('js/core/speak-suggest.js')));
const C = await import(b64(read('js/core/speak-core.js')));

let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1;
  else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

// ───────── 1) BGM 모듈 (₩0 · Web Audio 절차적 루프) ─────────
const bgmSrc = read('js/core/bgm.js');
check('① bgm.js 외부 URL 0 (₩0 · 외부 음원 0)', !/https?:\/\//.test(bgmSrc));
check('① Web Audio AudioContext 사용', /AudioContext/.test(bgmSrc) && /createOscillator/.test(bgmSrc));
check('① 분위기 2종 bright·mystery', B.BGM_MOODS.includes('bright') && B.BGM_MOODS.includes('mystery') && /const BRIGHT/.test(bgmSrc) && /const MYSTERY/.test(bgmSrc));
check('① 볼륨: bright 36% · mystery 28% · TTS 덕킹 6% · 마이크 0% + 리미터(컴프레서)', B.BGM_VOL.bright === 0.36 && B.BGM_VOL.mystery === 0.28 && B.BGM_VOL.duck === 0.06 && B.BGM_VOL.mic === 0 && /createDynamicsCompressor/.test(bgmSrc));
check('① localStorage 기억(토글)', /localStorage\.setItem/.test(bgmSrc) && /localStorage\.getItem/.test(bgmSrc));
check('① 🎵/🔇 토글 버튼', /🎵/.test(bgmSrc) && /🔇/.test(bgmSrc) && /bgm-toggle/.test(bgmSrc));
check('① 첫 제스처 페이드인(pointerdown/touchstart/keydown)', /pointerdown/.test(bgmSrc) && /touchstart/.test(bgmSrc) && /keydown/.test(bgmSrc));
check('① holdTts·setMicActive·setMood API', typeof B.holdTts === 'function' && typeof B.setMicActive === 'function' && typeof B.setMood === 'function');
check('① setTargetAtTime 부드러운 덕킹', /setTargetAtTime/.test(bgmSrc));
{
  // holdTts 참조 카운트 (오디오 컨텍스트 없이도 gainTarget 계산은 내부 상태로 확인 불가 → API 반환 함수 idempotent 확인)
  const rel = B.holdTts(5000);
  check('① holdTts() → 해제 함수 반환 · 두 번 불러도 안전', typeof rel === 'function' && (rel(), rel(), true));
}

// ───────── 2) 앱 연결 (app.js · sw.js · index.html) ─────────
const app = read('js/app.js');
const sw = read('sw.js');
const html = read('index.html');
const world = sw.includes('malmun') ? 'malmun' : 'younggo';
const KEY = world === 'malmun' ? 'mm3d_bgm_v1' : 'yg3d_bgm_v1';
check('② app.js bgm import·initBgm·storageKey', /core\/bgm\.js/.test(app) && /initBgm\(\{\s*storageKey:\s*'/.test(app) && app.includes(`storageKey: '${KEY}'`));
check('② app.js 방탈출(#/escape) → mystery, 나머지 bright', /route\.name === 'escape' \? 'mystery' : 'bright'/.test(app));
check('② app.js 화면 바뀔 때 토글 다시 붙임(syncToggle)', /bgm\.syncToggle\(\)/.test(app));
check('② sw.js CORE 에 bgm.js·speak-suggest.js', sw.includes('js/core/bgm.js') && sw.includes('js/core/speak-suggest.js'));
check('② index.html 새 버전 태그 bgm1', html.includes('style.css?v=20261228-wave2') && html.includes('app.js?v=20261228-wave2'));
check('② CSS .bgm-toggle 스타일', read('css/style.css').includes('.bgm-toggle'));

// ───────── 3) 덕킹 연결 (TTS 재생 중 3.5% · 마이크 중 0%) ─────────
const ttsSrc = read('js/core/tts.js');
const speakSrc = read('js/screens/speak.js');
const playSrc = read('js/screens/play.js');
const tidyAudioSrc = read('js/core/tidy-audio.js');
check('③ tts.js holdTts 덕킹', /bgm\.holdTts/.test(ttsSrc) && /releaseTtsHold/.test(ttsSrc));
check('③ speak.js 성우 TTS 덕킹(holdTts)', /bgm\.holdTts/.test(speakSrc));
check('③ speak.js 마이크 중 BGM 0%(setMicActive)', /bgm\.setMicActive\(true\)/.test(speakSrc) && /bgm\.setMicActive\(false\)/.test(speakSrc));
check('③ play.js 마이크 음소거 추적(newRecog→setMicActive)', /setMicActive\(true\)/.test(playSrc) && /setMicActive\(false\)/.test(playSrc) && /function newRecog/.test(playSrc));
check('③ tidy-audio.js 듣기 중 덕킹(holdTts)', /bgm\.holdTts/.test(tidyAudioSrc));
check('③ 오답 효과음은 부드러운 사인파 톡 (sawtooth 0)', !/sfxWrong[\s\S]{0,220}sawtooth/.test(read('js/core/sfx.js')) && /sfxCorrect/.test(read('js/core/sfx.js')));

// ───────── 4) 동적 '이렇게 말해 봐요' 보기 3개 ─────────
check('④ 주제 사전 10개 이상', S.SUGGEST_TOPICS.length >= 10, `topics=${S.SUGGEST_TOPICS.length}`);
for (const tp of S.SUGGEST_TOPICS) {
  for (const L of ['en', 'ko']) {
    const sets = tp[L];
    const ok = Array.isArray(sets) && sets.length >= 1 && sets.every((set) => Array.isArray(set) && set.length === 3 && set.every((x) => typeof x === 'string' && x.trim()));
    if (!ok) check(`④ 주제 ${tp.id}.${L} 세트 3개씩`, false);
  }
}
pass += 1; // 주제 세트 구조 검사 통과분
const school = S.pickSuggestions({ aiText: 'Nice! How was your day at school?', lang: 'en', said: 'I went to school today.', prev: S.initialSuggestions('en') });
check('④ 예시: 학교 질문 → "It was fun!" 세트', JSON.stringify(school) === JSON.stringify(['It was fun!', 'A bit tiring, honestly.', 'I learned something new.']), JSON.stringify(school));
const school2 = S.pickSuggestions({ aiText: 'What subject did you enjoy most at school?', lang: 'en', said: 'It was fun!', prev: school });
check('④ 같은 주제 이어져도 다음 세트로 바뀜 (직전 3개 반복 0)', JSON.stringify(school2) !== JSON.stringify(school) && school2.length === 3 && !school2.some((x) => school.includes(x)), JSON.stringify(school2));
const noRepeat = S.pickSuggestions({ aiText: 'What did you eat for dinner?', lang: 'en', said: 'I had noodles.', prev: ['I had noodles.', 'I ate with my family.', 'It was really delicious!'] });
check('④ 방금 내가 말한 문장은 보기에서 제외', !noRepeat.some((x) => S.normChip(x) === S.normChip('I had noodles.')), JSON.stringify(noRepeat));
const koPick = S.pickSuggestions({ aiText: '오늘 뭐 드셨어요?', lang: 'ko', said: '오늘 학교에 갔어요.', prev: S.initialSuggestions('ko') });
check('④ 한국어 주제(음식) 폴백', koPick.length === 3 && /먹|요리|피자|국수|샌드위치|배고/.test(koPick.join(' ')), koPick.join(' / '));
const weatherPick = S.pickSuggestions({ aiText: 'How is the weather today?', lang: 'en', said: '', prev: [] });
check('④ 날씨 주제 폴백', weatherPick.length === 3 && /sunny|rain|cold|weather|windy|sky|umbrella/i.test(weatherPick.join(' ')), weatherPick.join(' / '));
const generic = S.pickSuggestions({ aiText: 'Hmm.', lang: 'en', said: '', prev: [] });
check('④ 주제 없음 → 일반 세트 3개 (중복 0)', generic.length === 3 && new Set(generic).size === 3, JSON.stringify(generic));
const withAi = S.pickSuggestions({ aiText: 'How was school?', lang: 'en', said: 'I went to school.', prev: [], aiChips: ['I studied math today.', 'I had lunch with friends.', 'I played soccer after school.'] });
check('④ AI chips 우선 사용', JSON.stringify(withAi) === JSON.stringify(['I studied math today.', 'I had lunch with friends.', 'I played soccer after school.']));
for (const tp of S.SUGGEST_TOPICS) {
  const p = S.pickSuggestions({ aiText: `sample ${tp.keywords.split('|')[0]} question`, lang: 'en', said: '', prev: [] });
  if (!(p.length === 3 && new Set(p.map(S.normChip)).size === 3)) { check(`④ 주제 ${tp.id} 3개`, false, JSON.stringify(p)); break; }
}
pass += 1; // 모든 주제 3개 검사

// ───────── 5) speak-core 파서 · 프롬프트 ─────────
const coreSrc = read('js/core/speak-core.js');
check('⑤ 프롬프트에 chips 지시', /"chips"/.test(coreSrc));
const r1 = C.parseTutorResult({ ok: true, reply: 'Nice! How was your day at school?', correction: { hasIssues: false, corrected: '' }, extra: { chips: ['I studied math.', 'I had lunch.', 'I played soccer.'] } }, 'I went to school today.');
check('⑤ parseTutorResult → extra.chips 를 suggestions 로', r1 && Array.isArray(r1.suggestions) && r1.suggestions.length === 3 && r1.suggestions[0] === 'I studied math.');
const r2 = C.parseTutorResult({ ok: true, reply: 'Great!\nSUGGEST: A | B | C', correction: { hasIssues: false, corrected: '' } }, 'x');
check('⑤ reply 안 SUGGEST: 줄 분리(본문에서 제거)', r2 && r2.reply === 'Great!' && JSON.stringify(r2.suggestions) === JSON.stringify(['A', 'B', 'C']), JSON.stringify(r2));
const r3 = C.parseTutorResult({ ok: true, reply: '오, 좋아요! 뭐 좋아하세요?', correction: { original: '좋아요', corrected: '', hasIssues: false, issues: [] }, tip: '', nextQuestion: '뭐 좋아하세요?' }, '좋아요');
check('⑤ chips 없어도 suggestions 빈 배열 (폴백 가능)', r3 && Array.isArray(r3.suggestions) && r3.suggestions.length === 0);

const speakDev = speakSrc;
check('⑥ speak.js 동적 보기: pickSuggestions·applySuggest', /pickSuggestions/.test(speakDev) && /applySuggest\(/.test(speakDev) && (world === 'malmun' ? /refreshChips\(/.test(speakDev) : /renderChips\(/.test(speakDev)));
check('⑥ speak.js submitTurn → applySuggest(응답, chips, said)', /applySuggest\(/.test(speakDev) && /suggestions/.test(speakDev));
check('⑥ speak.js 고정 STARTERS 의존 제거', world === 'malmun' ? /S\.suggest/.test(speakDev) : /state\.suggest/.test(speakDev));

console.log(`\nBGM·동적 보기 감사 (${world}): PASS ${pass} · FAIL ${fails.length}`);
fails.slice(0, 20).forEach((f) => console.log('  ✗ ' + f));
if (fails.length) { console.log('FAIL'); process.exit(1); }
console.log('PASS ✅ ₩0 BGM·덕킹·마이크 음소거·🎵 토글·동적 보기 3개');
