// 영고학원 3D 영어 방탈출 — 🎯 미션 ↔ 확인 문제 1:1 맥락 일치 은행 (2026-12-22 quizctx)
// · 미션(행동)을 마친 직후 나오는 '확인 문제'는 반드시 방금 수행한 미션과 같은 동작·상황 주제로만 출제한다.
//   (기존에는 확인 문제가 미션과 무관한 독립 랜덤 출제라 '1/5 일어서기' 뒤에 '요일: 토요일' 같은 딴 주제 문제가 나왔다.)
// · 문제 모양은 quiz.js 의 generateRound() 결과와 동일:
//   { id, missionId, cat:'action', level, kind:'choice', show, promptKey, options, answer, answerText, tts }
// · 정답은 항상 1개(그 미션의 영어 문장) · 보기 3개 모두 서로 다름 · 보기 순서는 매번 랜덤 셔플.
// · UI 언어가 English 면 정답을 바로 노출하지 않도록 영어 상황 힌트(hintEn)를 보여 준다. (기존 Days 의 hintEn 방식과 동일)
import { getActions } from './actions.js';

const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };

// 미션 id → 확인 문제 내용. distractors 는 정답(미션 영어 문장)과 같은 동작·상황 주제의 다른 영어 표현 2개.
export const MISSION_QUIZ = {
  // ── Beginner (초등/기초) 10개 동작 미션 ──
  sitDown: {
    hintEn: 'You stop standing and rest on a chair.',
    distractors: ['Stand up', 'Jump up'],
  },
  standUp: {
    hintEn: 'You are sitting. Now get on your feet.',
    distractors: ['Sit down', 'Run'],
  },
  waveHello: {
    hintEn: 'Move your hand from side to side to say hi.',
    distractors: ['Clap hands', 'Raise your hand'],
  },
  openBook: {
    hintEn: 'Turn the cover and look at the pages.',
    distractors: ['Drink water', 'Say thank you'],
  },
  drinkWater: {
    hintEn: 'You are thirsty. Have a glass of water.',
    distractors: ['Open your book', 'Eat an apple'],
  },
  clapHands: {
    hintEn: 'Hit your hands together to make a happy sound.',
    distractors: ['Wave hello', 'Raise your hand'],
  },
  raiseHand: {
    hintEn: 'Put your hand up high to answer a question.',
    distractors: ['Clap hands', 'Sit down'],
  },
  turnAround: {
    hintEn: 'Look behind you and face the other way.',
    distractors: ['Stand up', 'Walk forward'],
  },
  jumpUp: {
    hintEn: 'Push off the floor and go high in the air.',
    distractors: ['Sit down', 'Walk slowly'],
  },
  sayThankYou: {
    hintEn: 'Your friend helps you. You want to show you are grateful.',
    distractors: ['Wave hello', 'See you next class'],
  },

  // ── Intermediate (중등/실전) 10개 상황 미션 ──
  orderIcedLatte: {
    hintEn: 'You are at the café. Ask for a cold coffee drink.',
    distractors: ['Ask for the receipt', 'Take a seat by the window'],
  },
  showPassport: {
    hintEn: 'You are at the airport. Give your travel document to the staff.',
    distractors: ['Check in your bag', 'Ask for the Wi-Fi password'],
  },
  askReceipt: {
    hintEn: 'You paid for your coffee. Ask for the paper proof of payment.',
    distractors: ['Order an iced latte', 'Borrow a pen'],
  },
  checkinBag: {
    hintEn: 'You are at the airport. Hand your luggage to the staff.',
    distractors: ['Show your passport', 'Find the restroom'],
  },
  findRestroom: {
    hintEn: 'You need to wash your hands. Look for the toilet.',
    distractors: ['Ask for the Wi-Fi password', 'Borrow a pen'],
  },
  takeSeatWindow: {
    hintEn: 'Choose the chair next to the glass and sit down.',
    distractors: ['Order an iced latte', 'Give a presentation'],
  },
  askWifi: {
    hintEn: 'You want internet on your phone. Ask the staff for the secret code.',
    distractors: ['Borrow a pen', 'Ask for the receipt'],
  },
  borrowPen: {
    hintEn: 'You forgot your pen. Ask a friend to lend you one.',
    distractors: ['Give a presentation', 'Check in your bag'],
  },
  givePresentation: {
    hintEn: 'Stand in front of the class and talk about your topic.',
    distractors: ['Say thank you', 'Take a seat by the window'],
  },
  seeYouNextClass: {
    hintEn: 'The class is over. Say goodbye to your teacher and meet again next time.',
    distractors: ['Say thank you', 'Open your book'],
  },
};

// ---------- 유틸 (quiz.js 와 같은 방식의 시드 RNG · 셔플) ----------
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < String(str).length; i++) { h ^= String(str).charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** UI 언어에 맞춘 미션 뜻 (예: ko '일어서세요' · ja '立ってください') */
export function missionMeaning(action, lang = 'ko') {
  if (!action) return '';
  const idx = LANG_IDX[lang] ?? 0;
  if (Array.isArray(action.tr) && action.tr[idx]) return action.tr[idx];
  return action.ko || action.en || '';
}

/**
 * 미션 1개 → 확인 문제 1개 (같은 동작·상황 주제).
 * @param {object} action actions.js 의 미션 객체
 * @param {'beginner'|'inter'} level
 * @param {string} lang UI 언어 코드
 * @param {() => number} rng
 */
export function buildMissionQuestion(action, level = 'beginner', lang = 'ko', rng = Math.random) {
  const meta = MISSION_QUIZ[action.id] || {};
  const correct = String(action.en);
  let distractors = Array.isArray(meta.distractors) ? meta.distractors.filter((d) => d && d !== correct) : [];
  if (distractors.length < 2) {
    // 새 미션 id 가 추가되어 매핑이 없을 때: 같은 레벨의 다른 미션 문장으로 보기 채움
    const others = getActions(level).filter((a) => a.en && a.en !== correct).map((a) => a.en);
    distractors = [...new Set([...distractors, ...shuffle(others, rng)])].slice(0, 2);
  }
  distractors = [...new Set(distractors)].slice(0, 2);
  const options = shuffle([correct, ...distractors], rng);
  const show = lang === 'en'
    ? { type: 'text', value: `${action.emoji ? action.emoji + ' ' : ''}${meta.hintEn || action.en}` }
    : { type: 'emoji', emoji: action.emoji || '', value: missionMeaning(action, lang) };
  return {
    id: `mq-${action.id}`,
    missionId: action.id,
    cat: 'action',
    level,
    kind: 'choice',
    show,
    promptKey: 'play.quizMissionPrompt',
    promptText: null,
    options,
    answer: options.indexOf(correct),
    answerText: correct,
    tts: correct,
    essential: false,
  };
}

/**
 * 미션 목록(actions)과 순서가 정확히 1:1 로 맞는 확인 문제 라운드 생성.
 * @param {Array} actions 이번 판 미션 배열 (순서 그대로)
 * @param {'beginner'|'inter'} level
 * @param {string} lang
 * @param {string|number|null} seed
 */
export function buildMissionRound(actions = [], level = 'beginner', lang = 'ko', seed = null) {
  const rng = seed != null ? mulberry32(hashSeed(seed)) : Math.random;
  return (Array.isArray(actions) ? actions : []).map((a) => buildMissionQuestion(a, level, lang, rng));
}

/** 검증용: 미션 ↔ 확인 문제 맥락 일치 여부 (정답이 그 미션 문장인지 · 보기 3개 중복 없음 · 정답 1개) */
export function checkMissionContext(action, q) {
  const opts = (q && q.options) || [];
  const unique = new Set(opts).size === opts.length;
  const hasCorrect = opts.includes(action.en);
  const answerOk = q && opts[q.answer] === action.en && action.en === q.answerText;
  return {
    ok: Boolean(q) && q.missionId === action.id && q.cat === 'action' && opts.length === 3 && unique && hasCorrect && answerOk,
    missionId: q && q.missionId, answerText: q && q.answerText, options: opts,
  };
}
