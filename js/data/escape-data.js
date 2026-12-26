// 영고학원 3D — 🔐 영어 방탈출 3D 공간 설정 + 문 좌표 + 코스
//  · 문제은행: js/data/escape-bank.json (speak-young-go 영어 방탈출 340문항 + 타이핑 40 + 문장 배열 40 전량 · ₩0)
export const ESCAPE_ROOM = { W: 16, D: 12, H: 4.1, walk: { minX: -7.25, maxX: 7.25, minZ: -5.15, maxZ: 5.15 } };

export const ESCAPE_SPACE = {
  id: 'escape', emoji: '🔐', titleKey: 'sp.escape', route: '#/escape',
  bg: '#1c1410', fog: ['#20160f', 20, 46], shirt: '#e2624a', start: { x: 0, z: 3.4, rot: Math.PI },
};

// 문 5개: 뒤벽 3 · 왼쪽 벽 1 · 오른쪽 벽 1 · 출구 문은 정면(앞벽) 가운데
export const ESCAPE_DOORS = [
  { n: 1, x: -5.2, z: -6.0, rotY: 0, ax: -5.2, az: -4.5 },
  { n: 2, x: 0.0, z: -6.0, rotY: 0, ax: 0.0, az: -4.5 },
  { n: 3, x: 5.2, z: -6.0, rotY: 0, ax: 5.2, az: -4.5 },
  { n: 4, x: -8.0, z: -0.6, rotY: Math.PI / 2, ax: -6.5, az: -0.6 },
  { n: 5, x: 8.0, z: -0.6, rotY: -Math.PI / 2, ax: 6.5, az: -0.6 },
];
export const ESCAPE_EXIT = { x: 0, z: 6.0, rotY: Math.PI, ax: 0, az: 4.55 };

// 코스 4개: 입문(초등) · 초급(중등) · 중급(고등) · 고급(수능) — doors 개수 · 제한 시간(초)
export const ESCAPE_COURSES = [
  { id: 'intro', nameKey: 'e.course.intro', descKey: 'e.course.introD', doors: 3, levels: ['초등'], seconds: 600 },
  { id: 'basic', nameKey: 'e.course.basic', descKey: 'e.course.basicD', doors: 4, levels: ['중등'], seconds: 540 },
  { id: 'mid', nameKey: 'e.course.mid', descKey: 'e.course.midD', doors: 4, levels: ['고등'], seconds: 480 },
  { id: 'advanced', nameKey: 'e.course.advanced', descKey: 'e.course.advancedD', doors: 5, levels: ['수능'], seconds: 420 },
];

export const BOSS_SIZE = 3; // 마지막 보스 문: 3문제 연속

let bankPromise = null;
export function loadEscapeBank() {
  if (!bankPromise) {
    bankPromise = fetch(new URL('../data/escape-bank.json?v=20261226-zones1', import.meta.url).href)
      .then((r) => { if (!r.ok) throw new Error('escape-bank ' + r.status); return r.json(); })
      .then((b) => {
        const bad = [];
        for (const q of b.questions) { if (!Array.isArray(q.o) || q.o.length < 2 || new Set(q.o).size !== q.o.length || q.o.filter((o) => o === q.a).length !== 1) bad.push(q.id); }
        if (bad.length) console.warn('[escape-bank] 단일 정답 아님', bad.length, bad.slice(0, 6));
        b.questions = b.questions.filter((q) => !bad.includes(q.id));
        return b;
      });
  }
  return bankPromise;
}

export function shuffle(arr) { const a = [...(arr || [])]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function pickChoice(bank, levels, used) {
  const pool = bank.questions.filter((q) => levels.includes(q.level));
  for (let tries = 0; tries < 60; tries++) {
    const q = pool[Math.floor(Math.random() * pool.length)];
    if (!q || used.has(q.id)) continue;
    used.add(q.id);
    const ans = q.a;
    const isBlank = typeof ans === 'string' && ans.length >= 1 && q.q.includes(ans) && q.q.split(ans).length === 2;
    const prompt = isBlank ? q.q.replace(ans, '______') : q.q;
    return { type: isBlank ? 'blank' : 'choice', id: q.id, level: q.level, cat: q.cat, prompt, full: q.q, options: shuffle(q.o.map((t) => ({ t, correct: t === ans }))), answer: ans, why: q.why || '' };
  }
  return null;
}
function pickTyping(bank, levels, used) {
  const pool = bank.typing.filter((q) => levels.includes(q.level) && !used.has(q.id));
  const q = pool[Math.floor(Math.random() * pool.length)];
  if (!q) return null; used.add(q.id);
  return { type: 'typing', id: q.id, level: q.level, prompt: q.prompt, answer: q.a, accept: q.acc || [], why: q.why || '', hint: q.hint || '' };
}
function pickOrder(bank, levels, used) {
  const pool = bank.order.filter((q) => levels.includes(q.level) && !used.has(q.id));
  const q = pool[Math.floor(Math.random() * pool.length)];
  if (!q) return null; used.add(q.id);
  return { type: 'order', id: q.id, level: q.level, prompt: q.prompt, tokens: shuffle(q.tokens), answer: q.a, why: q.why || '' };
}

/** 코스의 문별 문제 계획 — 일반 문은 유형을 섞고, 마지막 문은 보스(3연속) */
export function buildCoursePlan(bank, course) {
  const n = course.doors;
  const used = new Set();
  const plan = [];
  const regular = { 3: ['choice', 'typing'], 4: ['choice', 'order', 'typing'], 5: ['choice', 'typing', 'order', 'choice'] }[n] || ['choice', 'typing', 'order'];
  for (let i = 0; i < n - 1; i++) {
    const want = regular[i % regular.length];
    let item = null;
    if (want === 'typing') item = pickTyping(bank, course.levels, used) || pickChoice(bank, course.levels, used);
    else if (want === 'order') item = pickOrder(bank, course.levels, used) || pickChoice(bank, course.levels, used);
    else item = pickChoice(bank, course.levels, used) || pickTyping(bank, course.levels, used);
    plan.push({ n: i + 1, boss: false, items: item ? [item] : [] });
  }
  const bossTypes = ['choice', 'typing', 'order'];
  const bossItems = [];
  for (const w of bossTypes.slice(0, BOSS_SIZE)) {
    let item = null;
    if (w === 'typing') item = pickTyping(bank, course.levels, used) || pickChoice(bank, course.levels, used);
    else if (w === 'order') item = pickOrder(bank, course.levels, used) || pickTyping(bank, course.levels, used) || pickChoice(bank, course.levels, used);
    else item = pickChoice(bank, course.levels, used) || pickTyping(bank, course.levels, used);
    if (item) bossItems.push(item);
  }
  plan.push({ n, boss: true, items: bossItems });
  return plan;
}

export const TYPE_LABEL = { choice: 'e.choice', blank: 'e.blank', typing: 'e.typing', order: 'e.order' };
