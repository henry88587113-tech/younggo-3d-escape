// 말문 월드 · 영고학원 3D 공용 — 💬 '이렇게 말해 봐요' 보기 3개를 AI 질문·주제에 맞춰 매 턴 새로 고르는 모듈 (₩0 · 외부 호출 0)
//
// · 1순위: /api/tutor 응답의 extra.chips (AI가 방금 한 질문에 대한 짧은 1인칭 대답 3개)
// · 2순위(폴백 · 네트워크 실패 · chips 없음): AI 직전 문장의 주제 키워드(학교·음식·기분/하루·주말/취미·날씨·친구/가족·
//   카페/음료·회사/일·여행/장소·동물·운동·쇼핑·계획·생일/나이 + 일반 15개 주제)로 맞춤 보기 세트 선택
// · 규칙: 방금 내가 말한 문장(said)은 절대 다시 넣지 않는다 · 직전 3개(prev)와 똑같은 세트는 건너뛴다 · 중복 제거 · 항상 3개
// · DOM 의존 0 → Node 자동 감사(tests/speak-audit.mjs)에서 그대로 import 해 검증합니다.

export const INITIAL_SUGGESTIONS = {
  en: ['I went to school today.', 'I went to a café with my friend.', 'I stayed home and watched a movie.'],
  ko: ['오늘 학교에 갔어요.', '친구랑 카페에 갔어요.', '집에서 영화를 봤어요.'],
};

// 주제 사전 (15개) — keywords 는 영·한 키워드를 함께 담아 어느 언어 응답에도 잡힌다.
export const SUGGEST_TOPICS = [
  {
    id: 'school',
    keywords: 'school|class|classmate|teacher|homework|exam|test|study|academy|university|college|lesson|subject|math|science|학교|수업|숙제|시험|학원|공부|선생님|교실|과목|수학',
    en: [
      ['It was fun!', 'A bit tiring, honestly.', 'I learned something new.'],
      ['I had a math test.', 'I studied with my friends.', 'My teacher was kind today.'],
      ['We played a game in class.', 'I finished my homework early.', 'I want to study harder.'],
    ],
    ko: [
      ['정말 재미있었어요!', '조금 피곤했어요.', '새로운 걸 배웠어요.'],
      ['수학 시험이 있었어요.', '친구랑 같이 공부했어요.', '선생님이 친절하셨어요.'],
      ['수업에서 게임을 했어요.', '숙제를 일찍 끝냈어요.', '더 열심히 공부하고 싶어요.'],
    ],
  },
  {
    id: 'food',
    keywords: 'eat|ate|eating|lunch|dinner|breakfast|food|meal|pizza|chicken|noodle|rice|hungry|cook|restaurant|snack|dessert|cake|먹|점심|저녁|아침|음식|식사|피자|치킨|국수|밥|배고|요리|식당|간식|디저트|케이크|드셨|드세요|드신|드실|뭐 드',
    en: [
      ['I had noodles.', 'I ate with my family.', 'It was really delicious!'],
      ['I tried a new dish.', 'I cooked it myself.', 'I want some more, please.'],
      ['I had a sandwich.', 'I ordered pizza with my friend.', 'I was so hungry after that.'],
    ],
    ko: [
      ['국수를 먹었어요.', '가족이랑 같이 먹었어요.', '정말 맛있었어요!'],
      ['새로운 음식을 먹어 봤어요.', '제가 직접 요리했어요.', '조금 더 먹고 싶어요.'],
      ['샌드위치를 먹었어요.', '친구랑 피자를 시켜 먹었어요.', '그 뒤에 너무 배고팠어요.'],
    ],
  },
  {
    id: 'mood_day',
    keywords: 'how was your day|your day|today|happy|tired|feel|feeling|busy|bored|sad|fine|기분|오늘|하루|행복|피곤|어땠|좋았|기뻤|바빴|심심|슬펐|괜찮',
    en: [
      ['It was a great day!', 'I feel a little tired.', 'Nothing special happened.'],
      ['I was happy all day.', 'It was busy but okay.', 'I relaxed at home.'],
      ['I had a good time.', 'I felt a bit sleepy.', 'It was better than yesterday.'],
    ],
    ko: [
      ['정말 좋은 하루였어요!', '조금 피곤해요.', '별일 없었어요.'],
      ['하루 종일 기뻤어요.', '바빴지만 괜찮았어요.', '집에서 푹 쉬었어요.'],
      ['좋은 시간을 보냈어요.', '조금 졸렸어요.', '어제보다 더 좋았어요.'],
    ],
  },
  {
    id: 'hobby',
    keywords: 'weekend|holiday|free time|hobby|movie|game|music|book|read|draw|dance|sing|drama|주말|휴일|취미|영화|게임|음악|책|그리|춤|노래|드라마',
    en: [
      ['I watched a movie.', 'I played games with my brother.', 'I listened to music.'],
      ['I went hiking with my family.', 'I read a good book.', 'I just rested at home.'],
      ['I went to the cinema.', 'I drew some pictures.', 'I sang my favorite song.'],
    ],
    ko: [
      ['영화를 봤어요.', '동생이랑 게임을 했어요.', '음악을 들었어요.'],
      ['가족이랑 등산을 갔어요.', '재미있는 책을 읽었어요.', '집에서 푹 쉬었어요.'],
      ['극장에 영화를 보러 갔어요.', '그림을 몇 장 그렸어요.', '좋아하는 노래를 불렀어요.'],
    ],
  },
  {
    id: 'weather',
    keywords: 'weather|rain|rainy|snow|snowy|sunny|cold|hot|warm|cool|wind|cloud|날씨|비|눈|추워|더워|따뜻|시원|바람|구름|맑',
    en: [
      ['It was sunny and warm.', 'It rained a lot.', 'It was really cold today.'],
      ['I like this weather.', 'I stayed inside because of the rain.', 'I want to go outside.'],
      ['The sky was so clear.', 'It was a little windy.', 'I needed an umbrella today.'],
    ],
    ko: [
      ['맑고 따뜻했어요.', '비가 많이 왔어요.', '오늘 정말 추웠어요.'],
      ['저는 이 날씨가 좋아요.', '비가 와서 집에 있었어요.', '밖에 나가고 싶어요.'],
      ['하늘이 정말 맑았어요.', '바람이 조금 불었어요.', '오늘 우산이 필요했어요.'],
    ],
  },
  {
    id: 'family',
    keywords: 'friend|brother|sister|mom|mother|dad|father|family|parents|grandma|grandpa|together|친구|가족|엄마|아빠|형|언니|오빠|누나|동생|할머니|할아버지|같이|함께',
    en: [
      ['I met my best friend.', 'I spent time with my family.', 'We talked for a long time.'],
      ['We went out together.', 'My mom cooked for us.', 'I called my friend yesterday.'],
      ['I played with my sister.', 'We had dinner as a family.', 'My dad told me a funny story.'],
    ],
    ko: [
      ['제일 친한 친구를 만났어요.', '가족과 함께 시간을 보냈어요.', '오래 이야기했어요.'],
      ['같이 밖에 나갔어요.', '엄마가 요리를 해 주셨어요.', '어제 친구에게 전화했어요.'],
      ['누나랑 같이 놀았어요.', '가족끼리 저녁을 먹었어요.', '아빠가 재미있는 이야기를 해 주셨어요.'],
    ],
  },
  {
    id: 'cafe',
    keywords: 'cafe|café|coffee|tea|latte|americano|drink|juice|milk|카페|커피|차|음료|라테|아메리카노|주스|우유',
    en: [
      ['I had an iced americano.', 'I drank a warm latte.', 'I went to a quiet café.'],
      ['I ordered a cup of tea.', 'I had a strawberry smoothie.', 'The coffee was really good.'],
    ],
    ko: [
      ['아이스 아메리카노를 마셨어요.', '따뜻한 라테를 마셨어요.', '조용한 카페에 갔어요.'],
      ['차 한 잔을 주문했어요.', '딸기 스무디를 마셨어요.', '커피가 정말 맛있었어요.'],
    ],
  },
  {
    id: 'work',
    keywords: 'work|office|job|meeting|boss|회사|일이|일했|업무|미팅|회의|상사|알바|아르바이트',
    en: [
      ['Work was busy today.', 'I had an important meeting.', 'I finished early today.'],
      ['I worked from home.', 'My boss gave me new work.', 'I was tired after work.'],
    ],
    ko: [
      ['오늘 일이 많았어요.', '중요한 회의가 있었어요.', '오늘 일찍 끝냈어요.'],
      ['집에서 일했어요.', '상사가 새 일을 맡겼어요.', '일 끝나고 피곤했어요.'],
    ],
  },
  {
    id: 'travel',
    keywords: 'travel|trip|bus|subway|train|airport|station|city|beach|park|여행|버스|지하철|기차|공항|역|도시|바다|공원|나들이',
    en: [
      ['I traveled by train.', 'I went to Busan last week.', 'The trip was so exciting.'],
      ['I took the subway.', 'I walked in the park.', 'I want to go there again.'],
    ],
    ko: [
      ['기차를 타고 여행했어요.', '지난주에 부산에 갔어요.', '여행이 정말 신났어요.'],
      ['지하철을 탔어요.', '공원을 산책했어요.', '거기에 또 가고 싶어요.'],
    ],
  },
  {
    id: 'animal',
    keywords: 'pet|dog|cat|puppy|kitten|animal|bird|fish|강아지|고양이|반려|동물|물고기',
    en: [
      ['I played with my dog.', 'I saw a cute cat.', 'I walked my puppy.'],
      ['My cat was sleeping all day.', 'I fed the fish.', 'I really love animals.'],
    ],
    ko: [
      ['강아지랑 놀았어요.', '귀여운 고양이를 봤어요.', '강아지를 산책시켰어요.'],
      ['고양이가 하루 종일 잤어요.', '물고기에게 밥을 줬어요.', '저는 동물을 정말 좋아해요.'],
    ],
  },
  {
    id: 'sport',
    keywords: 'sport|soccer|basketball|baseball|running|gym|walk|exercise|swim|yoga|운동|축구|농구|야구|달리기|산책|헬스|수영|요가',
    en: [
      ['I played soccer.', 'I went for a walk.', 'I exercised at the gym.'],
      ['I ran in the park.', 'I played basketball with my friends.', 'I went swimming.'],
    ],
    ko: [
      ['축구를 했어요.', '산책을 갔어요.', '헬스장에서 운동했어요.'],
      ['공원에서 달리기를 했어요.', '친구랑 농구를 했어요.', '수영을 하러 갔어요.'],
    ],
  },
  {
    id: 'shopping',
    keywords: 'shopping|buy|bought|clothes|shoes|store|market|mall|쇼핑|사다|샀|옷|신발|가게|마트|백화점',
    en: [
      ['I bought new shoes.', 'I went shopping with my mom.', 'I got a nice jacket.'],
      ['I bought some snacks.', 'I looked at new books.', 'Everything was on sale.'],
    ],
    ko: [
      ['새 신발을 샀어요.', '엄마랑 쇼핑을 갔어요.', '예쁜 재킷을 샀어요.'],
      ['간식을 좀 샀어요.', '새 책을 구경했어요.', '전부 세일 중이었어요.'],
    ],
  },
  {
    id: 'plan',
    keywords: 'tomorrow|next |plan|going to|will |tonight|future|want to|내일|다음|계획|할 거|오늘 밤|앞으로|하고 싶',
    en: [
      ['I will study tomorrow.', 'I am going to meet my friend.', 'I will rest at home.'],
      ['I want to watch a movie tonight.', 'I will clean my room.', 'I am going to visit my grandma.'],
    ],
    ko: [
      ['내일은 공부할 거예요.', '친구를 만날 거예요.', '집에서 쉴 거예요.'],
      ['오늘 밤에 영화를 보고 싶어요.', '방을 청소할 거예요.', '할머니 댁에 갈 거예요.'],
    ],
  },
  {
    id: 'birthday',
    keywords: 'birthday|party|gift|present|how old|생일|파티|선물|나이|몇 살',
    en: [
      ['My birthday is in May.', 'I had a small party.', 'I got a nice gift.'],
      ['I am a student.', 'We ate cake together.', 'It was a happy day.'],
    ],
    ko: [
      ['제 생일은 5월이에요.', '작은 파티를 했어요.', '좋은 선물을 받았어요.'],
      ['저는 학생이에요.', '같이 케이크를 먹었어요.', '행복한 날이었어요.'],
    ],
  },
];

// 키워드 정규식 사전 — 영어 키워드는 단어 경계(\b…)로 묶어 'weather' 안의 'eat', 'great' 안의 'eat' 같은 오탐을 막는다
function buildTopicRe(keywords) {
  const parts = String(keywords || '').split('|').map((k) => k.trim()).filter(Boolean).map((k) => {
    if (/^[a-z ]+$/i.test(k)) return `\\b${k.replace(/\s+/g, '\\s+')}[a-z]*\\b`;
    return k;
  });
  return new RegExp(parts.join('|'), 'gi');
}
const TOPIC_RES = SUGGEST_TOPICS.map((tp) => ({ tp, re: buildTopicRe(tp.keywords) }));

// 주제를 못 잡았을 때의 일반 보기 (질문에 맞게 무난하게 답할 수 있는 3개)
export const GENERIC_SUGGESTIONS = {
  en: [
    ['I think so too.', 'It was really nice.', 'I want to try it.'],
    ['Yes, I did.', 'No, not really.', 'Maybe next time.'],
    ['I usually do it at home.', 'I do it with my friends.', 'I like it very much.'],
  ],
  ko: [
    ['저도 그렇게 생각해요.', '정말 좋았어요.', '한번 해 보고 싶어요.'],
    ['네, 그랬어요.', '아니요, 별로요.', '다음에 해 볼게요.'],
    ['보통 집에서 해요.', '친구랑 같이 해요.', '정말 좋아해요.'],
  ],
};

/** 비교용 정규화 (대소문자·공백·문장부호 무시) */
export function normChip(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~'’"“”·…。！？、:;]/g, '');
}

/** 보기 한 개 정리 — 앞 번호/불릿/따옴표 제거 · 공백 정리 · 글자 없으면 버림 */
export function cleanChip(raw, max = 70) {
  let s = String(raw == null ? '' : raw).replace(/\s+/g, ' ').trim();
  s = s.replace(/^[\-•*\d.)\s]+/, '').replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  if (!/[\p{L}]/u.test(s)) return '';
  if (s.length > max) s = s.slice(0, max).trim();
  return s;
}

/** AI 직전 문장에서 주제를 고른다 (많이 걸린 주제 우선 · 동점이면 문장 뒤쪽 = 질문의 초점 · '오늘/하루' 같은 막연한 주제는 다른 주제가 있을 때 양보) */
export function detectTopic(aiText) {
  const s = String(aiText || '').toLowerCase();
  if (!s) return null;
  const hits = [];
  for (const { tp, re: baseRe } of TOPIC_RES) {
    const re = new RegExp(baseRe.source, 'gi');
    let m, count = 0, last = -1;
    while ((m = re.exec(s))) {
      count += 1;
      last = m.index;
      if (m.index === re.lastIndex) re.lastIndex += 1;
    }
    if (count) hits.push({ tp, count, last });
  }
  if (!hits.length) return null;
  // 특정 주제(학교·음식·날씨 등)가 하나라도 걸렸으면 막연한 '하루/기분' 주제는 양보한다
  const specific = hits.filter((h) => h.tp.id !== 'mood_day');
  const pool = specific.length ? specific : hits;
  pool.sort((a, b) => (b.count - a.count) || (b.last - a.last));
  return pool[0].tp;
}

/** 처음 보여 줄 보기 3개 (인사말에 맞는 시작 세트) */
export function initialSuggestions(lang) {
  const L = lang === 'ko' ? 'ko' : 'en';
  return INITIAL_SUGGESTIONS[L].slice();
}

/**
 * 이번 턴에 보여 줄 보기 3개를 고른다.
 * @param {{ aiText?: string, aiChips?: string[]|string|null, lang?: string, said?: string, prev?: string[], turn?: number }} o
 * @returns {string[]} 길이 3 (중복 0 · said 0 · prev 세트와 동일 세트 0)
 */
export function pickSuggestions({ aiText = '', aiChips = null, lang = 'en', said = '', prev = [], turn = 0 } = {}) {
  const L = lang === 'ko' ? 'ko' : 'en';
  const saidN = normChip(said);
  const prevN = (Array.isArray(prev) ? prev : []).map(normChip).filter(Boolean);
  const prevKey = prevN.join('|');
  const used = new Set(saidN ? [saidN] : []);
  const out = [];
  const push = (raw) => {
    if (out.length >= 3) return;
    const s = cleanChip(raw);
    if (!s) return;
    const n = normChip(s);
    if (!n || used.has(n)) return;
    used.add(n);
    out.push(s);
  };
  // 1) AI 가 함께 보낸 chips — 방금 질문에 딱 맞는 답 3개 (단, 직전과 똑같은 3개면 버림)
  const aiArr = (Array.isArray(aiChips) ? aiChips : (typeof aiChips === 'string' ? aiChips.split(/[|｜\n]/) : []))
    .map((x) => cleanChip(x)).filter(Boolean);
  const aiKey = aiArr.map(normChip).join('|');
  const aiUsable = aiArr.length && !(aiArr.length <= 3 && aiKey === prevKey && prevKey);
  if (aiUsable) aiArr.forEach(push);
  // 2) 부족하면 AI 직전 문장 주제 키워드 → 스마트 폴백 세트
  //    · 직전 3개(prev)와 같은 세트면 그 다음 세트로 넘긴다 → 같은 주제가 이어져도 매 턴 보기가 바뀐다
  const topic = detectTopic(aiText);
  const sets = (topic ? topic[L] : null) || GENERIC_SUGGESTIONS[L];
  const prevIdx = sets.findIndex((set) => set.map(normChip).join('|') === prevKey);
  const start = prevIdx >= 0 ? (prevIdx + 1) % sets.length : 0;
  for (let k = 0; k < sets.length && out.length < 3; k += 1) {
    const set = sets[(start + k) % sets.length];
    if (sets.length > 1 && set.map(normChip).join('|') === prevKey) continue; // 같은 3개 반복 금지
    set.forEach(push);
  }
  // 3) 그래도 3개가 안 되면 일반 세트로 채움 (중복·said·prev 세트 제외)
  if (out.length < 3) {
    for (let k = 0; k < GENERIC_SUGGESTIONS[L].length && out.length < 3; k += 1) {
      const set = GENERIC_SUGGESTIONS[L][(start + k) % GENERIC_SUGGESTIONS[L].length];
      if (GENERIC_SUGGESTIONS[L].length > 1 && set.map(normChip).join('|') === prevKey) continue;
      set.forEach(push);
    }
  }
  return out.slice(0, 3);
}

/** /api/tutor 응답 본문에서 AI 보기(chips) 배열을 꺼낸다 (여러 모양 안전 지원) */
export function extractAiChips(body) {
  if (!body || typeof body !== 'object') return [];
  const data = body.data && typeof body.data === 'object' ? body.data : {};
  const raw = body.chips || body.suggestions
    || (body.extra && (body.extra.chips || body.extra.suggestions))
    || data.chips || data.suggestions || null;
  const arr = Array.isArray(raw) ? raw : (typeof raw === 'string' ? raw.split(/[|｜\n]/) : []);
  const out = [];
  for (const x of arr) {
    const s = cleanChip(typeof x === 'string' ? x : (x && (x.text || x.label || x.value)) || '', 70);
    if (s && !out.some((y) => normChip(y) === normChip(s))) out.push(s);
    if (out.length >= 4) break;
  }
  return out.slice(0, 3);
}
