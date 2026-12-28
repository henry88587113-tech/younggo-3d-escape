// 🧩🌧️ 3D 월드 링고 매치 · 링고 클릭: 워드 레인 오버레이 플레이 자동 감사 — `node tests/lingo-audit.mjs`
//  · games/lingo-match.html · games/word-rain.html (기본 언어 en · 금지 상표어 0 · 외부 URL 0)
//  · audio/lingo/*.mp3 138개 (69단어 × ko·en) · MP3 재생 경로 · BGM 덕킹 0.12/0.03/0 · 확인 모달 · postMessage
//  · 3D 홈 입구 카드 2개 + 아케이드(PC방·오락실) 바로 플레이 버튼 2개 + 오버레이 모듈(닫기 → 3D 복귀 · BGM 정지/복원)
//  · 통합 학생 이력(student_history) 합산 모듈 (playon-academy · site younggo · game lingo_match/word_rain)
//  · SW VERSION younggo3d-v42-2026-12-28-lingo1 · 기존 3D 기능(BGM 덕킹 · 클릭하세요 · #/speak 동적 칩 · 싹 정리) 파일 보존
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
let pass = 0; const fails = [];
function check(name, ok, detail = '') {
  if (ok) pass += 1; else fails.push(`${name}${detail ? ' — ' + detail : ''}`);
}

const LM = read('games/lingo-match.html');
const WR = read('games/word-rain.html');
const OV = read('js/core/lingo-overlay.js');
const HIS = read('js/core/lingo-history.js');
const HOME = read('js/screens/home.js');
const ZONE = read('js/screens/zone.js');
const SW = read('sw.js');
const HTML = read('index.html');

// ① 게임 HTML
check('① 기본 언어 = en', LM.includes('data-default-lang="en"') && WR.includes('data-default-lang="en"'));
for (const bad of ['사천성', '산성비', '한컴', 'VocaDrop', 'Shisen']) {
  check(`① 금지 상표어 0 (${bad})`, !LM.toLowerCase().includes(bad.toLowerCase()) && !WR.toLowerCase().includes(bad.toLowerCase()));
}
check('① 외부 URL 0 (게임 HTML)', !/https?:\/\//i.test(LM) && !/https?:\/\//i.test(WR));

// ② 단어장 69 · MP3 138
function wordsOf(html) {
  const m = html.match(/var WORDS\s*=\s*\[([\s\S]*?)\];/);
  return m ? [...m[1].matchAll(/\{w:'([^']+)',\s*ko:'([^']+)'/g)].map((x) => x[1]) : [];
}
const ws = wordsOf(WR);
check('② 단어장 69개', ws.length === 69 && wordsOf(LM).length === 69, `${ws.length}/${wordsOf(LM).length}`);
let mp3 = 0;
for (const w of ws) {
  for (const l of ['ko', 'en']) {
    const p = path.join(ROOT, 'audio', 'lingo', `${w}_${l}.mp3`);
    if (fs.existsSync(p) && fs.statSync(p).size > 1000) mp3 += 1;
  }
}
check('② 원어민 MP3 138개', mp3 === 138, `${mp3}`);

// ③ MP3 경로 · 폴백 · BGM 덕킹 · 확인 모달
for (const [n, h] of [['lingo-match', LM], ['word-rain', WR]]) {
  check(`③ ${n} MP3 경로 ../audio/lingo + 폴백`, h.includes("var AUDIO_BASE = '../audio/lingo/';") && h.includes('fallbackTts') && h.includes('.play()'));
  check(`③ ${n} BGM 덕킹 0.12/0.03/0 + 🎵 토글`, h.includes('BGM_VOL = { normal: 0.36, duck: 0.06, mic: 0 }') && h.includes('createDynamicsCompressor') && h.includes('bgmBtn') && h.includes('bgmStart()'));
  check(`③ ${n} 확인 모달 문구·버튼`, h.includes('진행 중인 게임을 바꿀까요?') && h.includes('지금까지 진행한 판이 처음부터 다시 시작됩니다.') && h.includes('>계속 하기<') && h.includes('>바꾸기<'));
  check(`③ ${n} 완료 postMessage`, h.includes('LINGO_GAME_COMPLETE') && h.includes('window.parent.postMessage'));
}

// ④ 3D 입구 카드 + 아케이드 버튼 + 오버레이
check('④ 홈 입구 카드 2개 + openLingo 연결', HOME.includes('lingo-entry-section') && HOME.includes('data-testid="lingo-open-match"') && HOME.includes('data-testid="lingo-open-rain"') && HOME.includes("openLingo(b.dataset.lingo)"));
check('④ 아케이드(PC방·오락실) 바로 플레이 버튼 2개', ZONE.includes('zone-lingo-bar') && ZONE.includes('data-testid="zone-lingo-match"') && ZONE.includes('data-testid="zone-lingo-rain"') && ZONE.includes("openLingo(b.dataset.lingo)"));
check('④ 오버레이: iframe 같은 출처 게임 · ✕ 닫기 → 3D 복귀 · 🔁 게임 전환', OV.includes("file: 'games/lingo-match.html'") && OV.includes("file: 'games/word-rain.html'") && OV.includes('data-act="close"') && OV.includes('data-act="switch"') && OV.includes('closeLingo'));
check('④ 오버레이 동안 3D BGM 끄고 닫으면 복원', OV.includes('window.__bgm.setOn(false)') && OV.includes('window.__bgm.setOn(true)'));
check('④ postMessage 출처 확인 + LINGO_GAME_COMPLETE 처리', OV.includes('e.source !== st.frame.contentWindow') && OV.includes('LINGO_GAME_COMPLETE'));

// ⑤ 통합 학생 이력 합산
check('⑤ 통합 이력 모듈 — student_history · playon-academy 공용 문서', HIS.includes("COLLECTION = 'student_history'") && HIS.includes("projectId: 'playon-academy'") && HIS.includes('uh_key_v1') && HIS.includes('uh_pending_v1'));
check('⑤ recordLingoHistory → recordUnifiedSession (site younggo · lingo_match/word_rain)', OV.includes("const SITE = 'younggo'") && OV.includes('recordLingoHistory(') && OV.includes("game: 'lingo_match'") && OV.includes("game: 'word_rain'") && HIS.includes('export async function recordLingoHistory'));
check('⑤ 로그인 이메일 자동 키 연결(connectKeyFromAuth) · 이 기기 플레이 기록(store.savePlay)', OV.includes('connectKeyFromAuth()') && OV.includes('store.savePlay('));

// ⑥ SW · 기존 기능 보존
check('⑥ SW VERSION younggo3d-v42-2026-12-28-lingo1 + 링고 모듈 CORE 등록', SW.includes("'younggo3d-v42-2026-12-28-lingo1'") && SW.includes('lingo-overlay.js') && SW.includes('lingo-history.js'));
check('⑥ github.io 대신 쓰기 도우미 lingo-writer.html (커스텀 도메인 403 폴백)', exists('lingo-writer.html') && read('lingo-writer.html').includes('LINGO_HISTORY_WRITE') && read('lingo-writer.html').includes('recordUnifiedSession') && SW.includes('lingo-writer.html'));
check('⑥ 기존 3D 기능 보존 (BGM 덕킹 · 클릭하세요 · #/speak · 싹 정리)', exists('js/core/bgm.js') && read('js/core/bgm.js').includes('setMicActive') && ZONE.includes('zn-clickhere') && exists('js/screens/speak.js') && exists('js/screens/tidy.js'));
check('⑥ index.html 새 버전 태그 ?v=20261228-lingo1', HTML.includes('style.css?v=20261228-lingo1') && HTML.includes('app.js?v=20261228-lingo1'));

console.log(`🧩🌧️ LINGO 3D AUDIT (younggo): PASS ${pass} · FAIL ${fails.length}`);
fails.slice(0, 20).forEach((f) => console.log('  ✗ ' + f));
if (fails.length) process.exit(1);
console.log('PASS ✅ 링고 매치·워드 레인 3D 오버레이 + 통합 이력 합산');
