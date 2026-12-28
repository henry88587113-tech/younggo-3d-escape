// 영고학원 3D — 🎙️ 한영 입트임(말하기 훈련) 핵심 모듈 (성장 이력 · 설정 · 프롬프트 · 응답 파서 · /api/tutor 호출)
// · 성장 이력은 브라우저 localStorage(yg3d_speak_history_v1)에 기기 저장 — 로그인 X · 개인정보 0 · ₩0
// · 초보자 기본 속도 0.8x (yg3d_speak_rate_v1) · 연습 언어 기본 English (yg3d_speak_lang_v1)
// · 말문 월드 말문클릭 3D 의 speak-core.js 와 쌍둥이 구조 (저장 키 yg3d_ 접두사 · 영고 브랜드)
// · DOM 의존 0 → Node 감사 스크립트에서 그대로 import 해 검증합니다.
// · 무료 /api/tutor(canonical) + younggo-voice-api /api/tts(실패 시 speechSynthesis 폴백)는 화면(speak.js)에서 연결.

export const SPEAK_HISTORY_KEY = 'yg3d_speak_history_v1';
export const SPEAK_RATE_KEY = 'yg3d_speak_rate_v1';
export const SPEAK_LANG_KEY = 'yg3d_speak_lang_v1';
export const SPEAK_RATES = [0.75, 0.8, 1];
export const SPEAK_DEFAULT_RATE = 0.8;
export const SPEAK_MAX_NOTES = 20;
export const SPEAK_TUTOR_URL = 'https://younggo-voice-api.vercel.app/api/tutor';
export const SPEAK_TUTOR_TIMEOUT_MS = 12000;

const pad2 = (n) => String(n).padStart(2, '0');

/** 로컬 날짜 YYYY-MM-DD (스트릭·오늘 말한 수 기준) */
export function dayKey(d = new Date()) {
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return '';
  return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`;
}

export function prevDayKey(d = new Date()) {
  const x = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(x.getTime())) return '';
  return dayKey(new Date(x.getFullYear(), x.getMonth(), x.getDate() - 1));
}

/** 비교용 정규화 (대소문자·공백·문장부호 무시) */
export function normText(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~'’"“”·…。！？、]/g, '');
}

/** 한 번에 말한 문장 수 — 문장 끝 부호(. ! ? 。 ！ ？ · 줄바꿈)로 나눠 세고, 없으면 1 */
export function sentenceCount(text) {
  const s = String(text || '').trim();
  if (!s) return 0;
  const parts = s.split(/[.!?。！？\n]+/).map((x) => x.trim()).filter(Boolean);
  return Math.max(1, parts.length);
}

export function emptyHistory() {
  return {
    version: 1,
    conversations: 0,   // 누적 대화 횟수 (말하기 1턴 = +1)
    sentences: 0,       // 내가 말한 문장 수 (한 번에 여러 문장이면 문장 수만큼)
    todayDate: '',      // 오늘 말한 수 기준 날짜
    todayCount: 0,      // 오늘 말한 수
    streak: 0,          // 연속 말하기 일수
    lastDay: '',        // 마지막으로 말한 날
    notes: [],          // AI가 고쳐 준 표현 복습 노트 (최신 20건)
    updatedAt: null,
  };
}

const num = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; };

export function normalizeHistory(raw) {
  const base = emptyHistory();
  if (!raw || typeof raw !== 'object') return base;
  base.conversations = num(raw.conversations);
  base.sentences = num(raw.sentences);
  base.todayDate = typeof raw.todayDate === 'string' ? raw.todayDate : '';
  base.todayCount = num(raw.todayCount);
  base.streak = num(raw.streak);
  base.lastDay = typeof raw.lastDay === 'string' ? raw.lastDay : '';
  base.updatedAt = raw.updatedAt ? String(raw.updatedAt) : null;
  base.notes = (Array.isArray(raw.notes) ? raw.notes : [])
    .filter((n) => n && typeof n === 'object' && typeof n.said === 'string' && typeof n.natural === 'string' && n.said.trim() && n.natural.trim())
    .slice(0, SPEAK_MAX_NOTES)
    .map((n, i) => ({
      id: String(n.id || `sk_${i}`),
      at: n.at ? String(n.at) : null,
      lang: n.lang === 'ko' ? 'ko' : 'en',
      said: String(n.said).trim().slice(0, 200),
      natural: String(n.natural).trim().slice(0, 200),
      tip: n.tip ? String(n.tip).trim().slice(0, 160) : '',
    }));
  return base;
}

function getStore(storage) {
  try {
    if (storage) return storage;
    return typeof localStorage !== 'undefined' ? localStorage : null;
  } catch (_) { return null; }
}

export function loadSpeakHistory(storage, now = new Date()) {
  const st = getStore(storage);
  let raw = null;
  try { raw = st ? JSON.parse(st.getItem(SPEAK_HISTORY_KEY) || 'null') : null; } catch (_) { raw = null; }
  const h = normalizeHistory(raw);
  const today = dayKey(now);
  if (h.todayDate !== today) { h.todayDate = today; h.todayCount = 0; } // 날이 바뀌면 오늘 말한 수 0부터
  return h;
}

export function saveSpeakHistory(history, storage) {
  const st = getStore(storage);
  const h = normalizeHistory(history);
  try { if (st) st.setItem(SPEAK_HISTORY_KEY, JSON.stringify(h)); } catch (_) {}
  return h;
}

export function clearSpeakHistory(storage) {
  const st = getStore(storage);
  try { if (st) st.removeItem(SPEAK_HISTORY_KEY); } catch (_) {}
  return emptyHistory();
}

/** 지금 보여 줄 연속 말하기 일수 — 마지막으로 말한 날이 오늘/어제면 streak 유지, 아니면 0 */
export function currentStreak(history, now = new Date()) {
  const h = normalizeHistory(history);
  const today = dayKey(now);
  if (h.lastDay === today || h.lastDay === prevDayKey(now)) return h.streak;
  return 0;
}

/**
 * 말하기 1턴을 이력에 적립한다 (순수 함수 — 저장은 saveSpeakHistory 로).
 * · conversations +1 · sentences += 문장 수 · todayCount += 문장 수 · streak 갱신
 * · natural 이 said 와 다르면 복습 노트 추가(최신 20건, 같은 교정은 맨 위로)
 */
export function recordSpeakTurn(history, entry = {}) {
  const h = normalizeHistory(history);
  const at = entry.at instanceof Date ? entry.at : new Date(entry.at || Date.now());
  const today = dayKey(at);
  const said = String(entry.said || '').trim().slice(0, 200);
  const natural = String(entry.natural || '').trim().slice(0, 200);
  const tip = String(entry.tip || '').trim().slice(0, 160);
  const lang = entry.lang === 'ko' ? 'ko' : 'en';
  const n = sentenceCount(said);

  if (h.todayDate !== today) { h.todayDate = today; h.todayCount = 0; }
  h.conversations += 1;
  h.sentences += n;
  h.todayCount += n;
  if (h.lastDay === today) h.streak = Math.max(1, h.streak);
  else if (h.lastDay === prevDayKey(at)) h.streak = Math.max(1, h.streak) + 1;
  else h.streak = 1;
  h.lastDay = today;
  h.updatedAt = at.toISOString();

  let addedNote = null;
  if (natural && normText(natural) !== normText(said)) {
    addedNote = {
      id: `sk_${at.getTime().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
      at: h.updatedAt,
      lang,
      said,
      natural,
      tip,
    };
    const key = `${normText(said)}|${normText(natural)}`;
    h.notes = [addedNote, ...h.notes.filter((x) => `${normText(x.said)}|${normText(x.natural)}` !== key)].slice(0, SPEAK_MAX_NOTES);
  }
  return { history: h, addedNote, sentencesAdded: n };
}

/* ───────────────────────── 설정 (속도 · 연습 언어) ───────────────────────── */

export function loadSpeakRate(storage) {
  const st = getStore(storage);
  try {
    const v = st ? parseFloat(st.getItem(SPEAK_RATE_KEY) || '') : NaN;
    if (SPEAK_RATES.includes(v)) return v;
  } catch (_) {}
  return SPEAK_DEFAULT_RATE;
}

export function saveSpeakRate(rate, storage) {
  const st = getStore(storage);
  const v = SPEAK_RATES.includes(Number(rate)) ? Number(rate) : SPEAK_DEFAULT_RATE;
  try { if (st) st.setItem(SPEAK_RATE_KEY, String(v)); } catch (_) {}
  return v;
}

export function rateLabel(v) {
  return (Number(v) === 1 ? '1.0' : String(Number(v))) + 'x';
}

/** 원탭 순환: 0.8x(기본) → 1.0x → 0.75x → 0.8x … */
export function nextRate(current) {
  const i = SPEAK_RATES.indexOf(Number(current));
  const n = SPEAK_RATES[(i < 0 ? 1 : i + 1) % SPEAK_RATES.length];
  return n === undefined ? SPEAK_DEFAULT_RATE : n;
}

/** 연습 언어 — 저장값이 있으면 그것, 없으면 English (영고학원 3D 는 영어 우선) */
export function loadSpeakLang(storage, fallback = 'en') {
  const st = getStore(storage);
  try {
    const v = st ? st.getItem(SPEAK_LANG_KEY) : null;
    if (v === 'ko' || v === 'en') return v;
  } catch (_) {}
  return fallback === 'ko' ? 'ko' : 'en';
}

export function saveSpeakLang(lang, storage) {
  const v = lang === 'ko' ? 'ko' : 'en';
  const st = getStore(storage);
  try { if (st) st.setItem(SPEAK_LANG_KEY, v); } catch (_) {}
  return v;
}

export function otherLang(lang) {
  return lang === 'en' ? 'ko' : 'en';
}

/* ───────────────────────── AI 지시문 (/api/tutor systemPrompt) ───────────────────────── */

/**
 * 무료 /api/tutor(canonical) 에 보내는 지시문.
 *  · 비난 없이 한 번만 바른 표현으로 교정 + 짧은 1문장 질문 (1~2문장 이내)
 *  · canonical JSON 계약(correction{original,corrected,issues,hasIssues}, reply, tip, nextQuestion)은 서버가 덧붙인다.
 */
/** 2026-12-25 자연스러운 한국인 대화법 — 지시문에 붙이는 구어체 규칙 (번역투 금지 · 추임새 · 메아리 교정) */
export function naturalSpeakStyle(lang) {
  if (lang === 'en') {
    return [
      '8) NATURAL SPOKEN STYLE: sound like a real native speaker on a voice call — short, warm, contractions (it\'s, that\'s, you\'re), and small varied reactions ("Oh, nice!", "Aw, really?", "Haha, that\'s fun!"). Never repeat the same reaction opener.',
      '9) Never say textbook/chatbot lines: "How can I help you?", "That is a good question!", "What would you like to do?". If the learner says something awkward, lightly recast it the natural way and keep chatting.',
    ].join('\n');
  }
  return [
    '8) 진짜 한국 사람이 전화로 수다 떨듯 말하라. "당신은", "무엇이 필요하십니까", "어떻게 도와드릴까요", "좋은 질문입니다", "그렇군요" 같은 번역투·교과서체는 쓰지 마라.',
    '9) "아, 진짜요?", "오~ 좋네요", "와, 그거 좋죠", "에이, 아쉽네요", "맞아요 맞아요", "그쵸" 같은 짧은 추임새를 첫마디에 하나만, 매번 다른 것으로 넣어라. 학습자가 이미 쓴 낱말(메뉴·장소·이유·기분)을 다음 말에 그대로 다시 써서 이어 가라.',
    '10) 어색하게 말해도 혼내지 말고, 한국인이 실제로 쓰는 말로 살짝 되받아 줘라(메아리 교정). 예: "아~ 아이스 아메리카노 한 잔 주세요 하시는 거죠? 네, 시럽은 넣어 드릴까요?"',
  ].join('\n');
}

/** 모델이 그래도 뱉는 번역투 상투어를 사람 말로 (화면·TTS 직전 안전장치) */
const STIFF_KO = [
  ['어떻게 도와드릴까요', '뭐 도와드릴까요'],
  ['무엇이 필요하십니까', '뭐 필요하세요'],
  ['무엇을 도와드릴까요', '뭐 도와드릴까요'],
  ['좋은 질문입니다', '오, 좋은 질문이에요'],
  ['좋은 생각이에요', '오, 좋은 생각이에요'],
  ['그렇군요', '아, 그렇네요'],
  ['당신은 ', ''],
  ['당신의 ', ''],
];
export function softenStiffKo(text) {
  let out = String(text || '');
  for (const [stiff, natural] of STIFF_KO) out = out.split(stiff).join(natural);
  return out;
}

export function buildSpeakPrompt(lang, focusWords) {
  const base = lang === 'ko'
    ? [
      "너는 영어학원 플랫폼 '영고학원 3D'의 한영 입트임(말하기 훈련)에서 한국어 말하기를 연습하는 학습자와 음성으로 대화하는 다정한 한국어 선생님이다.",
      '규칙:',
      '1) 학습자가 말한 내용에 진심으로 반응하고 대화를 이어 가라. 답은 1~2문장 이내로 아주 짧고 자연스러운 구어체 존댓말로만 말하라.',
      "2) 틀린 부분이 있으면 비난 없이 한 번만 바른 표현으로 교정하라. reply 안에 \"자연스럽게는 '바른 표현'이라고 해요!\" 형식으로 한 번만 말하고, 바로 이어서 짧은 1문장 질문을 하라. (전체 1~2문장 이내 · 예: \"자연스럽게는 '어제 카페에 갔어요'라고 해요! 거기서 뭘 마셨어요?\")",
      '3) 틀린 부분이 없으면 억지로 고치지 말고, 바로 공감하며 짧은 1문장 질문을 하라.',
      '4) 목록·이모지·마크다운·괄호 지문은 쓰지 마라. TTS로 읽히니 읽기 쉬운 구어체로만 말하라.',
      '5) correction 에는 original, 바른 표현(corrected 전체 문장), issues [{from,to,why}](why는 쉬운 한국어 한 문장)를 채워라. 틀린 게 없으면 has_issues=false, corrected="" 로 둬라.',
      '6) 절대로 길게 설명하거나 훈계하지 마라. 항상 1~2문장 이내: 교정(필요할 때만 한 번) + 짧은 질문 1문장.',
      '8) 직전에 학습자가 한 말의 구체적인 낱말(장소·음식·사람·기분·계획)을 그대로 짚어 먼저 반응하고, 그 주제를 그대로 이어가라. 대화 주제를 갑자기 바꾸지 말고, 이미 물어본 질문은 다시 하지 마라. 질문은 대화를 이어 갈 때만 하나만 하라.',
      '10) JSON에는 꼭 "chips" 키를 하나 더 넣어라: 방금 네가 reply에서 한 질문에 학습자가 바로 대답할 수 있는 짧은 1인칭 한국어 대답 3개(배열 · 각 14자 안팎 · 서로 다른 내용 · 질문이 아니라 대답). 학습자가 방금 한 말은 다시 넣지 마라.',
    ].join('\n')
    : [
      "You are the KO·EN Speak teacher in 'Younggo Academy 3D' talking with a Korean learner who is practicing English speaking by voice.",
      'Rules:',
      '1) Reply in 1-2 short, natural spoken English sentences (under 25 words). React warmly to what the learner actually said and keep the talk going.',
      "2) If the learner makes a mistake, never blame them: correct it ONCE with the natural expression, like \"Better way: 'corrected sentence'\", then add ONE short follow-up question in one sentence (keep the whole reply within 1-2 sentences).",
      '3) If there is no mistake, do not force a correction — just react warmly and ask one easy question.',
      '4) No lists, emojis, markdown or stage directions — your reply is read aloud by TTS.',
      '5) In "correction", fill original, corrected (the full natural sentence) and issues [{from,to,why}] with a short easy-English reason. If no mistake: has_issues=false, corrected="".',
      '6) Never lecture. Always stay within 1-2 sentences: one gentle correction (only if needed) + one short question.',
      '8) Pick up the exact word or detail the learner just said and react to it FIRST. Stay on the same topic and continue the same thread — never jump to an unrelated question, never repeat a question you already asked, and add a follow-up question only when it naturally keeps the talk going (not every turn).',
      '10) JSON OUTPUT — in addition to the required keys, ALWAYS include "chips": an array of 3 short first-person English answers (each under 8 words, varied, not questions) that directly answer the question you asked in reply. Never reuse what the learner just said.',
    ].join('\n');
  const baseWithStyle = `${base}\n${naturalSpeakStyle(lang)}`;
  const words = (Array.isArray(focusWords) ? focusWords : []).map((w) => String(w || '').trim()).filter(Boolean).slice(0, 6);
  if (!words.length) return baseWithStyle;
  const extra = lang === 'ko'
    ? `7) 학습자는 방금 '오늘의 3분' 동사 미션에서 ${words.join(', ')} 표현을 연습했습니다. 아주 첫 응답에서는 칭찬과 함께 그중 1~2개 표현을 자연스럽게 넣은 쉬운 질문 1개만 하세요. (예: "잘했어요! 오늘 뭐 먹었어요?") 아직 교정은 하지 말고 reply만 1~2문장으로 답하세요.`
    : `7) The learner just finished a 3-minute verb mission with these words: ${words.join(', ')}. In your FIRST reply, warmly congratulate them and ask ONE easy natural question that uses 1-2 of those words in the past tense (for example: "Nice job! What did you eat today?"). Do not correct anything yet; reply in 1-2 short sentences only.`;
  return `${baseWithStyle}\n${extra}`;
}

/* ───────────────────────── /api/tutor 응답 파서 ───────────────────────── */

function cleanLine(s, max = 300) {
  let x = String(s || '').replace(/\r/g, ' ').replace(/\n+/g, ' ').trim();
  x = x.replace(/[*_`#]+/g, '').replace(/[{}]/g, ' ').replace(/\\"/g, '"').replace(/\s+/g, ' ').trim();
  if (x.length > max) x = x.slice(0, max).trim();
  return x;
}

/**
 * 응답 문장에서 JSON 껍데기를 벗긴다. (모델이 JSON 을 문자열로 감싸 보낸 경우 · 서버 파서가 깨진 경우)
 *  · 정상 JSON → reply 필드
 *  · 잘린 JSON → "reply":"..." 만 정규식으로 구출
 *  · 껍데기만 남으면 '' → 호출부가 다시 말해 달라고 안내 (JSON 껍데기를 TTS·말풍선에 절대 내보내지 않는다)
 */
export function unwrapSpoken(text) {
  const s = String(text || '').trim();
  if (!s) return '';
  const KEY_RE = /"(?:reply|message|answer|text|response|corrected|correction|nextQuestion|next_question|tip|issues|original|has_issues|hasIssues)"\s*:/;
  const looksJson = s.startsWith('{') || s.startsWith('[') || s.startsWith('```');
  if (!looksJson && !KEY_RE.test(s)) return s;
  let body = s;
  if (body.startsWith('```')) body = body.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  const a = body.indexOf('{');
  const b = body.lastIndexOf('}');
  if (a >= 0 && b > a) {
    try {
      const obj = JSON.parse(body.slice(a, b + 1));
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        const cand = obj.reply || obj.message || obj.answer || obj.text || obj.response || obj.corrected || '';
        if (typeof cand === 'string' && cand.trim() && !KEY_RE.test(cand)) {
          return cand.replace(/\\n/g, ' ').replace(/\\"/g, '"').trim();
        }
      }
    } catch (_) { /* 깨진 JSON — 아래 정규식으로 구출 */ }
  }
  const m = body.match(/"(?:reply|message|answer|text|response|corrected)"\s*:\s*"((?:[^"\\]|\\.)*)/);
  if (m && m[1]) {
    const cand = m[1].replace(/\\n/g, ' ').replace(/\\t/g, ' ').replace(/\\"/g, '"').replace(/\\\\/g, '\\').trim();
    if (cand && !KEY_RE.test(cand)) return cand;
  }
  if (looksJson) return '';
  const stripped = body.replace(/[{}]/g, ' ').replace(KEY_RE, ' ').replace(/\s+/g, ' ').trim();
  if (!stripped || KEY_RE.test(stripped) || /["\\]/.test(stripped)) return '';
  return stripped;
}

/**
 * /api/tutor 응답(canonical · raw 둘 다) → { reply, natural, hasIssues, issues, tip, nextQuestion, suggestions } | null
 * · natural = AI가 고쳐 준 바른 표현 (원래 말과 정규화해서 다를 때만)
 * · suggestions = AI가 함께 보낸 다음 답변 보기 3개 (body.extra.chips · body.chips · data.chips · reply 안의 SUGGEST: 줄)
 */
export function parseTutorResult(body, said = '') {
  if (!body || typeof body !== 'object' || body.ok === false) return null;
  const data = body.data && typeof body.data === 'object' && !Array.isArray(body.data) ? body.data : {};
  // 🎯 SUGGEST:/CHIPS: 줄이 reply 안에 섞여 오면 분리해서 보기 후보로 뽑는다
  let rawReplySrc = typeof body.reply === 'string' && body.reply ? body.reply
    : (typeof data.reply === 'string' ? data.reply : '');
  let inlineChips = [];
  const sm = String(rawReplySrc || '').match(/(?:^|\n)\s*(?:SUGGEST|CHIPS|보기)\s*[:：]\s*([^\n]+)/i);
  if (sm) {
    inlineChips = String(sm[1] || '').split(/[|｜]/).map((x) => cleanLine(x, 80)).filter(Boolean);
    rawReplySrc = String(rawReplySrc || '').replace(sm[0], '').trim();
  }
  const corr = body.correction && typeof body.correction === 'object' ? body.correction
    : (data.correction && typeof data.correction === 'object' ? data.correction : null);
  let reply = softenStiffKo(cleanLine(unwrapSpoken(rawReplySrc)));
  let corrected = '';
  let hasIssues = false;
  let issues = [];
  if (corr) {
    const rawC = corr.corrected ?? corr.correction ?? '';
    corrected = cleanLine(unwrapSpoken(typeof rawC === 'string' ? rawC : ''), 200);
    hasIssues = corr.hasIssues === true || corr.has_issues === true;
    issues = Array.isArray(corr.issues) ? corr.issues.filter((x) => x && typeof x === 'object').slice(0, 4).map((x) => ({
      from: cleanLine(x.from || x.wrong || '', 80),
      to: cleanLine(x.to || x.right || '', 80),
      why: cleanLine(x.why || x.reason || '', 160),
    })) : [];
  }
  const tip = softenStiffKo(cleanLine(unwrapSpoken(body.tip || data.tip || ''), 160));
  const nextQuestion = cleanLine(unwrapSpoken(body.nextQuestion || data.nextQuestion || ''), 160);
  const natural = corrected && normText(corrected) !== normText(said) ? corrected : '';
  // 💬 다음에 말해 볼 보기 3개 — AI 가 함께 보낸 chips 우선, 없으면 reply 안 SUGGEST: 줄
  const chipsSrc = body.chips || body.suggestions || (body.extra && (body.extra.chips || body.extra.suggestions))
    || data.chips || data.suggestions || inlineChips;
  const chipArr = Array.isArray(chipsSrc) ? chipsSrc : (typeof chipsSrc === 'string' ? chipsSrc.split(/[|｜\n]/) : []);
  const suggestions = [];
  for (const x of chipArr) {
    const s = cleanLine(typeof x === 'string' ? x : (x && (x.text || x.label || x.value)) || '', 80).replace(/^[\-•\d.)\s]+/, '').trim();
    if (s && !suggestions.some((y) => normText(y) === normText(s))) suggestions.push(s);
    if (suggestions.length >= 3) break;
  }
  if (!reply && !natural) return null;
  if (!reply) reply = natural;
  return { reply, natural, hasIssues: hasIssues && !!natural, issues, tip, nextQuestion, suggestions };
}

/** 말로 들려줄 교정 문장 (reply 에 이미 들어 있지 않을 때만 덧붙임) */
export function correctionSentence(natural, lang = 'en') {
  const n = String(natural || '').trim();
  if (!n) return '';
  return lang === 'ko' ? `자연스럽게는 '${n}'이라고 해요!` : `Better way: '${n}'`;
}

/** AI가 말할 최종 한 줄 — reply + (reply 에 없는) nextQuestion, 너무 길면 자름
 *  · reply 안에 이미 질문(? )이 있으면 nextQuestion 을 붙이지 않는다 — 같은 질문을 두 번 읽지 않게 */
export function composeAiLine(parsed) {
  if (!parsed) return '';
  const reply = String(parsed.reply || '').trim();
  const nq = String(parsed.nextQuestion || '').trim();
  let line = reply;
  const replyHasQuestion = /[?？]/.test(reply);
  if (nq && !replyHasQuestion && !normText(reply).includes(normText(nq))) line = reply ? `${reply} ${nq}` : nq;
  return cleanLine(line, 300);
}

/* ───────────────────────── 무료 /api/tutor 호출 ───────────────────────── */

/**
 * 무료 /api/tutor 호출 (canonical) → { ok, reply, natural, hasIssues, issues, tip, nextQuestion, reason }
 * · tier:'free' · outputMode:'canonical' (서버가 JSON 계약을 붙이고 파싱해 돌려줌)
 * · 12초 AbortController 타임아웃 · 실패해도 throw 하지 않고 { ok:false, reason } 반환
 */
export async function callSpeakTutor({ lang = 'en', messages = [], focusWords = null, timeoutMs = SPEAK_TUTOR_TIMEOUT_MS, fetchImpl = null } = {}) {
  const list = (Array.isArray(messages) ? messages : [])
    .filter((m) => m && (m.content != null || m.text != null))
    .slice(-12)
    .map((m) => ({
      role: (m.role === 'assistant' || m.role === 'ai') ? 'assistant' : 'user',
      content: String(m.content != null ? m.content : m.text).slice(0, 600),
    }));
  const said = (() => { for (let i = list.length - 1; i >= 0; i -= 1) if (list[i].role === 'user') return list[i].content; return ''; })();
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, Math.max(1000, Number(timeoutMs) || SPEAK_TUTOR_TIMEOUT_MS)) : 0;
  try {
    const doFetch = fetchImpl || (typeof fetch === 'function' ? fetch : null);
    if (!doFetch) return { ok: false, reason: 'no_fetch' };
    const res = await doFetch(SPEAK_TUTOR_URL, {
      method: 'POST',
      mode: 'cors',
      signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        site: lang === 'ko' ? 'malmun' : 'younggo',
        tier: 'free',
        lang: lang === 'ko' ? 'ko' : 'en',
        outputMode: 'canonical',
        maxTokens: 360,
        temperature: 0.7,
        systemPrompt: buildSpeakPrompt(lang, focusWords),
        messages: list,
      }),
    });
    if (!res || !res.ok) return { ok: false, reason: `http_${res ? res.status : 0}` };
    const body = await res.json().catch(() => null);
    const parsed = parseTutorResult(body, said);
    if (!parsed) return { ok: false, reason: 'degraded' };
    return { ok: true, ...parsed, line: composeAiLine(parsed) };
  } catch (e) {
    return { ok: false, reason: e && e.name === 'AbortError' ? 'timeout' : 'network' };
  } finally {
    if (timer) clearTimeout(timer);
  }
}
