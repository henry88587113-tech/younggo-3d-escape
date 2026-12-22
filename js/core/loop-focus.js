// 영고학원 3D — 🔁 오늘의 3분 완료 → 이어하기 루프 공용 도우미 (2026-12-22-loop1)
//  · #/verbs 완료 화면의 [🧩 방금 배운 동사로 문장 만들기] · [🗣️ 오늘 N동사로 AI랑 1분 대화] 가
//    ?focus=put_on,wash_up,... 로 오늘 배운 동사를 넘기면
//    · 문장 나열(#/scramble): 오늘 배운 동사가 들어간 문장을 찾아 먼저/강조해서 출제
//    · AI 대화(#/speak): 오늘 배운 동사 1~2개로 자연스러운 첫 질문을 열어 줌 (무료 /api/tutor + 로컬 폴백)
//  · DOM 의존 0 · 실패해도 조용히 [] 를 돌려줘 화면은 평소 그대로(graceful fallback) 동작합니다.

export const LOOP_V = '20261222-loop1';
const VERBS_URL = new URL('../data/verbs.json', import.meta.url).href;

/** ?focus=put_on,wash_up → ['put_on','wash_up'] (안전한 id만 · 중복 제거 · 최대 12개) */
export function parseFocusParam(raw) {
  const out = [];
  String(raw || '').split(',').forEach((part) => {
    const id = part.trim().toLowerCase();
    if (!/^[a-z][a-z0-9_]{0,31}$/.test(id)) return;
    if (out.includes(id)) return;
    out.push(id);
  });
  return out.slice(0, 12);
}

export function focusIdsFromQuery(query) {
  return parseFocusParam(query && query.focus);
}

let _verbsById = null;
async function fetchVerbIndex() {
  if (_verbsById) return _verbsById;
  const res = await fetch(`${VERBS_URL}?v=${LOOP_V}`, { cache: 'no-cache' });
  if (!res || !res.ok) throw new Error('verbs_json_' + (res ? res.status : 0));
  const data = await res.json();
  const byId = {};
  ((data && data.packs) || []).forEach((p) => (p.verbs || []).forEach((v) => { if (v && v.id) byId[v.id] = v; }));
  _verbsById = byId;
  return _verbsById;
}

/** focus 동사 id 목록 → verbs.json 의 동사 객체 목록 (모르는 id·실패는 조용히 제외) */
export async function loadFocusVerbs(ids) {
  const list = (ids || []).filter(Boolean);
  if (!list.length) return [];
  try {
    const byId = await fetchVerbIndex();
    return list.map((id) => byId[id]).filter(Boolean);
  } catch (_) {
    return [];
  }
}

// 동사 id → 영어 표현(문장 매칭용) — 기본 활용형 외에 문장에 자주 나오는 자연스러운 동의 표현 보강
const FOCUS_SYNONYMS = {
  wake_up: ['get up'],
  wash_up: ['wash'],
  brush_teeth: ['brush'],
  put_on: ['wear'],
  stir_fry: ['fry'],
  pay_bill: ['pay'],
  try_clothes: ['try on'],
  try_shoes: ['try on'],
  exchange: ['swap'],
  throw_away: ['throw', 'throw away'],
  take_medicine: ['take medicine'],
  take_photo: ['take a photo', 'snap', 'photo'],
  dishes: ['wash dishes', 'wash'],
  laundry: ['hang'],
  angry: ['angry'],
  sick: ['sick', 'hurt', 'feel sick'],
  late: ['hurry', 'late'],
  depart: ['leave'],
};

/** 동사 1개가 문장에서 쓰일 수 있는 영어 구(phrase) 목록 (소문자) */
export function verbFocusPhrases(verb) {
  const out = [];
  const add = (s) => {
    const t = String(s || '').toLowerCase().replace(/\bwill\s+/g, '').replace(/\s+/g, ' ').trim();
    if (t && !out.includes(t)) out.push(t);
  };
  if (!verb) return out;
  add(verb.en);
  ['present', 'past', 'future'].forEach((tn) => {
    const tt = verb.tenses && verb.tenses[tn];
    if (tt && tt.en) add(tt.en);
  });
  if (verb.id) add(String(verb.id).replace(/_/g, ' '));
  (FOCUS_SYNONYMS[verb.id] || []).forEach(add);
  return out;
}

function tokens(s) {
  return String(s || '').toLowerCase().replace(/[^a-z\s]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
}
function stemOf(w) {
  return String(w || '').replace(/ies$/, 'y').replace(/(es|s|ed|ing|d)$/, '');
}
function wordMatch(tok, form) {
  if (!tok || !form) return false;
  if (tok === form) return true;
  if (form.length >= 3 && tok.startsWith(form)) return true; // eats · washes · brushes · drinking
  if (form.length >= 3 && stemOf(tok) === stemOf(form)) return true;
  return false;
}
function phraseIn(sentenceToks, phraseToks) {
  if (!phraseToks.length || phraseToks.length > sentenceToks.length) return false;
  for (let i = 0; i + phraseToks.length <= sentenceToks.length; i += 1) {
    let ok = true;
    for (let j = 0; j < phraseToks.length; j += 1) {
      if (!wordMatch(sentenceToks[i + j], phraseToks[j])) { ok = false; break; }
    }
    if (ok) return true;
  }
  return false;
}

/** 문장 1개(sentence-scramble.json)에 들어 있는 focus 동사 id 목록 */
export function matchFocusVerbs(sentence, verbs) {
  const src = sentence && sentence.en ? sentence.en : ((sentence && sentence.words) || []).join(' ');
  const st = tokens(src);
  const hits = [];
  (verbs || []).forEach((v) => {
    if (!v || !v.id || hits.includes(v.id)) return;
    const phrases = verbFocusPhrases(v).map(tokens).filter((p) => p.length);
    if (phrases.some((p) => phraseIn(st, p))) hits.push(v.id);
  });
  return hits;
}

/** focus 동사가 들어간 문장만 — 동사가 2개 이상 들어간 문장을 먼저, 그다음 원래 순서 */
export function rankFocusSentences(sentences, verbs) {
  return (sentences || [])
    .map((s, i) => ({ s, i, hits: matchFocusVerbs(s, verbs) }))
    .filter((x) => x.hits.length > 0)
    .sort((a, b) => (b.hits.length - a.hits.length) || (a.i - b.i))
    .map((x) => ({ sentence: x.s, hits: x.hits }));
}

// ---------- 🗣️ AI 대화 첫 질문 (오늘 배운 동사 1~2개로 자연스럽게) ----------
// 연습 언어(en/ko)별 자연스러운 첫 질문 — /api/tutor 가 실패해도 이 문장으로 바로 시작합니다.
const FOCUS_PROMPTS = {
  wake_up: { en: 'Nice job! What time did you wake up today?', ko: '잘했어요! 오늘 몇 시에 일어났어요?' },
  wash_up: { en: 'Nice job! Did you wash up this morning?', ko: '잘했어요! 오늘 아침에 씻었어요?' },
  brush_teeth: { en: 'Nice job! Did you brush your teeth this morning?', ko: '잘했어요! 오늘 아침에 이를 닦았어요?' },
  eat: { en: 'Nice job! What did you eat today?', ko: '잘했어요! 오늘 뭐 먹었어요?' },
  drink: { en: 'Nice job! What did you drink today?', ko: '잘했어요! 오늘 뭐 마셨어요?' },
  put_on: { en: 'Nice job! What did you put on today?', ko: '잘했어요! 오늘 뭐 입었어요?' },
  run: { en: 'Nice job! Did you run today?', ko: '잘했어요! 오늘 뛰어봤어요?' },
  walk: { en: 'Nice job! Where did you walk today?', ko: '잘했어요! 오늘 어디를 걸었어요?' },
  sit: { en: 'Nice job! Where did you sit today?', ko: '잘했어요! 오늘 어디에 앉았어요?' },
  sleep: { en: 'Nice job! How many hours did you sleep last night?', ko: '잘했어요! 어젯밤 몇 시간 잤어요?' },
  buy: { en: 'Nice job! What did you buy today?', ko: '잘했어요! 오늘 뭐 샀어요?' },
  meet: { en: 'Nice job! Who did you meet today?', ko: '잘했어요! 오늘 누구를 만났어요?' },
  call: { en: 'Nice job! Who did you call today?', ko: '잘했어요! 오늘 누구에게 전화했어요?' },
  answer: { en: 'Nice job! Did you answer the phone today?', ko: '잘했어요! 오늘 전화를 받았어요?' },
  speak: { en: 'Nice job! Did you speak English today?', ko: '잘했어요! 오늘 영어로 말했어요?' },
  ask: { en: 'Nice job! What did you ask today?', ko: '잘했어요! 오늘 뭐 물어봤어요?' },
  read: { en: 'Nice job! What did you read today?', ko: '잘했어요! 오늘 뭐 읽었어요?' },
  laugh: { en: 'Nice job! What made you laugh today?', ko: '잘했어요! 오늘 뭐가 웃겼어요?' },
  cook: { en: 'Nice job! What did you cook today?', ko: '잘했어요! 오늘 뭐 요리했어요?' },
  cut: { en: 'Nice job! What did you cut today?', ko: '잘했어요! 오늘 뭐를 잘랐어요?' },
  stir_fry: { en: 'Nice job! Did you fry anything today?', ko: '잘했어요! 오늘 뭐 볶았어요?' },
  boil: { en: 'Nice job! Did you boil water today?', ko: '잘했어요! 오늘 물을 끓였어요?' },
  order: { en: 'Nice job! What did you order today?', ko: '잘했어요! 오늘 뭐 주문했어요?' },
  pay_bill: { en: 'Nice job! Did you pay the bill today?', ko: '잘했어요! 오늘 계산했어요?' },
  choose: { en: 'Nice job! What did you choose today?', ko: '잘했어요! 오늘 뭘 골랐어요?' },
  try_clothes: { en: 'Nice job! Did you try on clothes today?', ko: '잘했어요! 오늘 옷을 입어봤어요?' },
  try_shoes: { en: 'Nice job! Did you try on shoes today?', ko: '잘했어요! 오늘 신발을 신어봤어요?' },
  sell: { en: 'Nice job! Did you sell anything today?', ko: '잘했어요! 오늘 뭐 팔았어요?' },
  exchange: { en: 'Nice job! Did you exchange anything today?', ko: '잘했어요! 오늘 뭐 교환했어요?' },
  wrap: { en: 'Nice job! Did you wrap a gift today?', ko: '잘했어요! 오늘 선물을 포장했어요?' },
  study: { en: 'Nice job! What did you study today?', ko: '잘했어요! 오늘 뭐 공부했어요?' },
  write: { en: 'Nice job! What did you write today?', ko: '잘했어요! 오늘 뭐 썼어요?' },
  reply: { en: 'Nice job! Did you reply to a message today?', ko: '잘했어요! 오늘 메시지에 답했어요?' },
  memorize: { en: 'Nice job! What did you memorize today?', ko: '잘했어요! 오늘 뭐 외웠어요?' },
  present: { en: 'Nice job! Did you give a presentation today?', ko: '잘했어요! 오늘 발표했어요?' },
  learn: { en: 'Nice job! What did you learn today?', ko: '잘했어요! 오늘 뭐 배웠어요?' },
  clean: { en: 'Nice job! Did you clean your room today?', ko: '잘했어요! 오늘 방 청소했어요?' },
  wipe: { en: 'Nice job! Did you wipe the desk today?', ko: '잘했어요! 오늘 책상을 닦았어요?' },
  dishes: { en: 'Nice job! Did you wash the dishes today?', ko: '잘했어요! 오늘 설거지했어요?' },
  laundry: { en: 'Nice job! Did you hang the laundry today?', ko: '잘했어요! 오늘 빨래를 널었어요?' },
  throw_away: { en: 'Nice job! What did you throw away today?', ko: '잘했어요! 오늘 뭐를 버렸어요?' },
  tidy: { en: 'Nice job! Did you tidy up today?', ko: '잘했어요! 오늘 정리했어요?' },
  cry: { en: 'Nice job! Did you cry at a movie lately?', ko: '잘했어요! 요즘 영화 보고 울었어요?' },
  angry: { en: 'Nice job! What made you get angry lately?', ko: '잘했어요! 요즘 언제 화가 났어요?' },
  sick: { en: 'Nice job! Do you feel sick today?', ko: '잘했어요! 오늘 몸이 아파요?' },
  rest: { en: 'Nice job! When did you take a rest today?', ko: '잘했어요! 오늘 언제 쉬었어요?' },
  take_medicine: { en: 'Nice job! Did you take medicine today?', ko: '잘했어요! 오늘 약을 먹었어요?' },
  cough: { en: 'Nice job! Did you cough a lot today?', ko: '잘했어요! 오늘 많이 기침했어요?' },
  sing: { en: 'Nice job! What did you sing today?', ko: '잘했어요! 오늘 무슨 노래 불렀어요?' },
  dance: { en: 'Nice job! Did you dance today?', ko: '잘했어요! 오늘 춤을 췄어요?' },
  take_photo: { en: 'Nice job! What did you take a photo of today?', ko: '잘했어요! 오늘 뭐 사진 찍었어요?' },
  draw: { en: 'Nice job! What did you draw today?', ko: '잘했어요! 오늘 뭐 그렸어요?' },
  swim: { en: 'Nice job! Did you swim today?', ko: '잘했어요! 오늘 수영했어요?' },
  play: { en: 'Nice job! Who did you play with today?', ko: '잘했어요! 오늘 누구랑 놀았어요?' },
  ride: { en: 'Nice job! Did you ride the bus today?', ko: '잘했어요! 오늘 버스 탔어요?' },
  get_off: { en: 'Nice job! Where did you get off the bus today?', ko: '잘했어요! 오늘 어디서 버스에서 내렸어요?' },
  wait: { en: 'Nice job! What did you wait for today?', ko: '잘했어요! 오늘 뭘 기다렸어요?' },
  late: { en: 'Nice job! Were you late for anything today?', ko: '잘했어요! 오늘 늦은 적 있어요?' },
  arrive: { en: 'Nice job! What time did you arrive today?', ko: '잘했어요! 오늘 몇 시에 도착했어요?' },
  depart: { en: 'Nice job! What time did you leave today?', ko: '잘했어요! 오늘 몇 시에 출발했어요?' },
};

/** 동사 1개 → 그 동사를 쓰는 짧고 자연스러운 첫 질문 (연습 언어 lang) */
export function focusPromptForVerb(verb, lang = 'en') {
  const id = typeof verb === 'string' ? verb : (verb && verb.id) || '';
  const row = FOCUS_PROMPTS[id];
  if (row) return row[lang === 'ko' ? 'ko' : 'en'];
  const w = typeof verb === 'object' && verb ? (verb.en || '') : '';
  if (lang === 'ko') return '잘했어요! 오늘 배운 동사로 이야기해 볼까요?';
  return w ? `Nice job! Can you make a sentence with "${w}"?` : 'Nice job! Tell me about your day with the words you just learned.';
}

/** 오늘 배운 동사들 → 첫 질문 1~2개(문장) — 첫 동사 질문 + (2번째 동사가 다르면) 한 문장 더, 2문장 이내 */
export function buildFocusStarter(verbs, lang = 'en') {
  const list = (verbs || []).map((v) => (typeof v === 'string' ? v : v && v.id)).filter(Boolean);
  if (!list.length) return '';
  const first = list[0];
  const q1 = focusPromptForVerb(first, lang);
  const second = list.slice(1).find((id) => id !== first && FOCUS_PROMPTS[id]);
  if (!second) return q1;
  // 두 번째 동사는 짧은 꼬리 질문으로 1개 더 (전체 2문장 이내)
  const q2 = focusPromptForVerb(second, lang).replace(/^(Nice job!\s*|잘했어요!\s*)/, '');
  return `${q1} ${q2}`;
}

/** /api/tutor 첫 호출에 보내는 학습자 씨앗 문장 (화면에는 표시하지 않음) */
export function buildFocusSeed(verbs, lang = 'en') {
  const words = (verbs || []).map((v) => (typeof v === 'string' ? v : (v && (v.en || v.id)) || '')).filter(Boolean).slice(0, 6);
  if (!words.length) return '';
  if (lang === 'ko') return `방금 3분 동사 미션을 끝났어요! 오늘 연습한 표현: ${words.join(', ')}.`;
  return `I just finished my 3-minute verb mission! Today's words: ${words.join(', ')}.`;
}

/** focus 동사들의 대표 영어 단어(현재형) — AI 지시문·화면 칩에 사용 */
export function focusWordList(verbs) {
  return (verbs || []).map((v) => {
    if (typeof v === 'string') return v.replace(/_/g, ' ');
    const tt = v && v.tenses && v.tenses.present;
    return (tt && tt.en) || (v && v.en) || '';
  }).filter(Boolean).slice(0, 6);
}
