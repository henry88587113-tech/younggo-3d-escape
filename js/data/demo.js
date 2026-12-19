// 영고학원 3D 영어 방탈출 — 원장님 시연용 샘플 데모 학습 데이터 (학생 20명 · 결정적 생성)
// 실제 학습 기록(yg3d_plays_v1)과 섞이지 않고 따로 생성되며, 관리자 화면에서 샘플 배지와 함께 표시됩니다.
import { BEGINNER_ACTIONS, INTER_ACTIONS } from './actions.js';

const STUDENTS = [
  { name: '김민준', level: 'beginner', weak: ['number'], strong: ['color'], n: 5 },
  { name: '이서연', level: 'beginner', weak: ['day'], strong: ['core'], n: 6 },
  { name: '박지호', level: 'beginner', weak: ['color'], strong: ['number'], n: 4 },
  { name: '최수아', level: 'beginner', weak: ['core'], strong: ['school'], n: 5 },
  { name: '정하윤', level: 'beginner', weak: ['school'], strong: ['day'], n: 4 },
  { name: '강도윤', level: 'inter', weak: ['sentence'], strong: ['order'], n: 5 },
  { name: '조시우', level: 'inter', weak: ['request'], strong: ['place'], n: 4 },
  { name: '윤지아', level: 'inter', weak: ['place'], strong: ['sentence'], n: 6 },
  { name: '임하은', level: 'inter', weak: ['order'], strong: ['request'], n: 4 },
  { name: '한유준', level: 'inter', weak: ['sentence', 'request'], strong: ['order'], n: 5 },
  { name: '오채원', level: 'beginner', weak: ['day', 'number'], strong: ['color'], n: 4 },
  { name: '서준호', level: 'inter', weak: ['place'], strong: ['sentence'], n: 3 },
  { name: '신아린', level: 'beginner', weak: ['color'], strong: ['core'], n: 5 },
  { name: '권예성', level: 'beginner', weak: ['school'], strong: ['number'], n: 4 },
  { name: '황지민', level: 'inter', weak: ['request'], strong: ['order'], n: 4 },
  { name: '안소율', level: 'beginner', weak: ['core'], strong: ['day'], n: 4 },
  { name: '송현우', level: 'beginner', weak: ['number'], strong: ['school'], n: 3 },
  { name: '배수빈', level: 'inter', weak: ['order'], strong: ['place'], n: 4 },
  { name: '문지후', level: 'beginner', weak: ['day'], strong: ['color'], n: 4 },
  { name: '노가은', level: 'inter', weak: ['sentence'], strong: ['request'], n: 5 },
];

const B_CATS = ['number', 'day', 'color', 'core', 'school'];
const I_CATS = ['order', 'request', 'place', 'sentence'];

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build(nowMs) {
  const rng = mulberry32(20261220);
  const plays = [];
  STUDENTS.forEach((st, si) => {
    const acts = st.level === 'inter' ? INTER_ACTIONS : BEGINNER_ACTIONS;
    const cats = st.level === 'inter' ? I_CATS : B_CATS;
    for (let j = 0; j < st.n; j++) {
      const mode = (j % 4 === 3) ? 'quiz' : 'escape';
      const goal = (j % 5 === 4) ? 8 : 10;
      const completed = mode === 'quiz' ? true : rng() < 0.86;
      const stampsRaw = Math.min(goal - 1, 5 + Math.floor(rng() * 4));
      const nAns = mode === 'quiz' || completed ? goal : Math.max(4, stampsRaw);
      const answers = [];
      for (let k = 0; k < nAns; k++) {
        const cat = cats[(k + j + si) % cats.length];
        const pc = st.weak.includes(cat) ? 0.48 : st.strong.includes(cat) ? 0.94 : 0.76;
        answers.push({ qid: `demo-${si + 1}-${j + 1}-${k + 1}`, cat, correct: rng() < pc });
      }
      const correct = answers.filter((a) => a.correct).length;
      const total = nAns;
      const score = correct * 10;
      const isEscape = mode === 'escape';
      const stamps = isEscape ? (completed ? goal : stampsRaw) : correct;
      const durationMs = isEscape ? Math.round(120000 + rng() * 300000) : Math.round(80000 + rng() * 180000);
      const daysAgo = (si * 3 + j * 2 + (si % 3)) % 14;
      const d = new Date(nowMs - daysAgo * 86400000);
      d.setHours(15 + ((si + j * 3) % 7), (si * 7 + j * 13) % 60, (si * 11) % 60, 0);
      const endedAt = Math.min(d.getTime(), nowMs - 1000 * 60 * 20);
      const startedAt = endedAt - durationMs;
      plays.push({
        id: `demo-${si + 1}-${j + 1}`, demo: true, roomCode: isEscape ? `YG${si % 4 + 1}` : `YN${si % 4 + 1}`,
        learner: st.name, level: st.level, place: isEscape ? 'lobby' : 'quiz', mode, goal,
        stamps, score, correct, total, durationMs,
        completed, startedAt: new Date(startedAt).toISOString(), endedAt: new Date(endedAt).toISOString(),
        answers, attempts: Math.floor(rng() * 3),
        missions: isEscape ? acts.slice(0, Math.min(stamps, acts.length)).map((a) => ({ id: a.id, en: a.en, ko: a.ko })) : [],
      });
    }
  });
  plays.sort((a, b) => new Date(b.endedAt) - new Date(a.endedAt));
  return plays;
}

let cache = null;
export function getDemoPlays() {
  if (!cache) cache = build(Date.now());
  return cache;
}
