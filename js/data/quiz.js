// 영고학원 3D 영어 방탈출 — 스마트 출제 엔진 + 영어 문제은행
// 규칙(성헌님 필수):
//  1) 모든 퀴즈·미션은 한 판에 중복 출제 0건 (완전 랜덤 셔플, 보기 순서도 매번 랜덤)
//  2) Beginner 모드에서는 숫자(Numbers) · 요일(Days) · 색상(Colors) · 핵심 단어(Core Words)가 '고정 필수 세트'로 무조건 포함!
//  3) 정답은 항상 한 개 — 보기 중복 없음.

// ---------- Beginner 고정 필수 세트 ----------
export const NUMBER_ITEMS = [
  { id: 'n1', show: '1', en: 'one' }, { id: 'n2', show: '2', en: 'two' }, { id: 'n3', show: '3', en: 'three' },
  { id: 'n4', show: '4', en: 'four' }, { id: 'n5', show: '5', en: 'five' }, { id: 'n6', show: '6', en: 'six' },
  { id: 'n7', show: '7', en: 'seven' }, { id: 'n8', show: '8', en: 'eight' }, { id: 'n9', show: '9', en: 'nine' },
  { id: 'n10', show: '10', en: 'ten' },
];

// names: [ko, ja, zh, vi, id, es] / hintEn: 영어 UI일 때 보여 주는 영어 설명
export const DAY_ITEMS = [
  { id: 'd-mon', en: 'Monday', names: { ko: '월요일', ja: '月曜日', zh: '星期一', vi: 'Thứ Hai', id: 'Senin', es: 'Lunes' }, hintEn: 'The day after Sunday' },
  { id: 'd-tue', en: 'Tuesday', names: { ko: '화요일', ja: '火曜日', zh: '星期二', vi: 'Thứ Ba', id: 'Selasa', es: 'Martes' }, hintEn: 'The day after Monday' },
  { id: 'd-wed', en: 'Wednesday', names: { ko: '수요일', ja: '水曜日', zh: '星期三', vi: 'Thứ Tư', id: 'Rabu', es: 'Miércoles' }, hintEn: 'The day after Tuesday' },
  { id: 'd-thu', en: 'Thursday', names: { ko: '목요일', ja: '木曜日', zh: '星期四', vi: 'Thứ Năm', id: 'Kamis', es: 'Jueves' }, hintEn: 'The day after Wednesday' },
  { id: 'd-fri', en: 'Friday', names: { ko: '금요일', ja: '金曜日', zh: '星期五', vi: 'Thứ Sáu', id: 'Jumat', es: 'Viernes' }, hintEn: 'The day after Thursday' },
  { id: 'd-sat', en: 'Saturday', names: { ko: '토요일', ja: '土曜日', zh: '星期六', vi: 'Thứ Bảy', id: 'Sabtu', es: 'Sábado' }, hintEn: 'The day after Friday' },
  { id: 'd-sun', en: 'Sunday', names: { ko: '일요일', ja: '日曜日', zh: '星期日', vi: 'Chủ Nhật', id: 'Minggu', es: 'Domingo' }, hintEn: 'The day before Monday' },
];

export const COLOR_ITEMS = [
  { id: 'c-red', en: 'red', hex: '#e23b3b', names: { ko: '빨간색', ja: '赤', zh: '红色', vi: 'đỏ', id: 'merah', es: 'rojo' } },
  { id: 'c-blue', en: 'blue', hex: '#2f6fe0', names: { ko: '파란색', ja: '青', zh: '蓝色', vi: 'xanh dương', id: 'biru', es: 'azul' } },
  { id: 'c-yellow', en: 'yellow', hex: '#f5c518', names: { ko: '노란색', ja: '黄色', zh: '黄色', vi: 'vàng', id: 'kuning', es: 'amarillo' } },
  { id: 'c-green', en: 'green', hex: '#2eaa5b', names: { ko: '초록색', ja: '緑', zh: '绿色', vi: 'xanh lá', id: 'hijau', es: 'verde' } },
  { id: 'c-black', en: 'black', hex: '#222222', names: { ko: '검은색', ja: '黒', zh: '黑色', vi: 'đen', id: 'hitam', es: 'negro' } },
  { id: 'c-white', en: 'white', hex: '#ffffff', names: { ko: '흰색', ja: '白', zh: '白色', vi: 'trắng', id: 'putih', es: 'blanco' } },
  { id: 'c-pink', en: 'pink', hex: '#ff7fae', names: { ko: '분홍색', ja: 'ピンク', zh: '粉色', vi: 'hồng', id: 'merah muda', es: 'rosa' } },
  { id: 'c-orange', en: 'orange', hex: '#ff8c1a', names: { ko: '주황색', ja: 'オレンジ', zh: '橙色', vi: 'cam', id: 'oranye', es: 'naranja' } },
  { id: 'c-purple', en: 'purple', hex: '#8b5cf6', names: { ko: '보라색', ja: '紫', zh: '紫色', vi: 'tím', id: 'ungu', es: 'morado' } },
  { id: 'c-brown', en: 'brown', hex: '#8b5a2b', names: { ko: '갈색', ja: '茶色', zh: '棕色', vi: 'nâu', id: 'cokelat', es: 'marrón' } },
];

export const CORE_ITEMS = [
  { id: 'w-water', en: 'water', emoji: '💧', names: { ko: '물', ja: '水', zh: '水', vi: 'nước', id: 'air', es: 'agua' }, hintEn: 'You drink this every day' },
  { id: 'w-book', en: 'book', emoji: '📖', names: { ko: '책', ja: '本', zh: '书', vi: 'sách', id: 'buku', es: 'libro' }, hintEn: 'You read this' },
  { id: 'w-pencil', en: 'pencil', emoji: '✏️', names: { ko: '연필', ja: '鉛筆', zh: '铅笔', vi: 'bút chì', id: 'pensil', es: 'lápiz' }, hintEn: 'You write with it' },
  { id: 'w-chair', en: 'chair', emoji: '🪑', names: { ko: '의자', ja: '椅子', zh: '椅子', vi: 'ghế', id: 'kursi', es: 'silla' }, hintEn: 'You sit on it' },
  { id: 'w-window', en: 'window', emoji: '🪟', names: { ko: '창문', ja: '窓', zh: '窗户', vi: 'cửa sổ', id: 'jendela', es: 'ventana' }, hintEn: 'You look outside through it' },
  { id: 'w-door', en: 'door', emoji: '🚪', names: { ko: '문', ja: 'ドア', zh: '门', vi: 'cửa', id: 'pintu', es: 'puerta' }, hintEn: 'You open it to enter a room' },
  { id: 'w-teacher', en: 'teacher', emoji: '👩‍🏫', names: { ko: '선생님', ja: '先生', zh: '老师', vi: 'giáo viên', id: 'guru', es: 'profesor' }, hintEn: 'This person teaches a class' },
  { id: 'w-student', en: 'student', emoji: '🧑‍🎓', names: { ko: '학생', ja: '生徒', zh: '学生', vi: 'học sinh', id: 'siswa', es: 'estudiante' }, hintEn: 'This person studies at school' },
  { id: 'w-school', en: 'school', emoji: '🏫', names: { ko: '학교', ja: '学校', zh: '学校', vi: 'trường học', id: 'sekolah', es: 'escuela' }, hintEn: 'You go there to learn' },
  { id: 'w-bag', en: 'bag', emoji: '🎒', names: { ko: '가방', ja: 'かばん', zh: '书包', vi: 'cặp sách', id: 'tas', es: 'mochila' }, hintEn: 'You carry your books in it' },
  { id: 'w-clock', en: 'clock', emoji: '🕐', names: { ko: '시계', ja: '時計', zh: '钟表', vi: 'đồng hồ', id: 'jam', es: 'reloj' }, hintEn: 'It tells you the time' },
  { id: 'w-phone', en: 'phone', emoji: '📱', names: { ko: '휴대폰', ja: '携帯電話', zh: '手机', vi: 'điện thoại', id: 'telepon', es: 'teléfono' }, hintEn: 'You call or text with it' },
  { id: 'w-cup', en: 'cup', emoji: '🥤', names: { ko: '컵', ja: 'コップ', zh: '杯子', vi: 'cốc', id: 'cangkir', es: 'vaso' }, hintEn: 'You drink from it' },
  { id: 'w-apple', en: 'apple', emoji: '🍎', names: { ko: '사과', ja: 'りんご', zh: '苹果', vi: 'quả táo', id: 'apel', es: 'manzana' }, hintEn: 'A red or green fruit' },
  { id: 'w-computer', en: 'computer', emoji: '🖥️', names: { ko: '컴퓨터', ja: 'コンピューター', zh: '电脑', vi: 'máy tính', id: 'komputer', es: 'ordenador' }, hintEn: 'You type and search on it' },
  { id: 'w-restroom', en: 'restroom', emoji: '🚻', names: { ko: '화장실', ja: 'トイレ', zh: '洗手间', vi: 'nhà vệ sinh', id: 'toilet', es: 'baño' }, hintEn: 'You wash your hands there' },
];

export const SCHOOL_ITEMS = [
  { id: 's-homework', en: 'homework', emoji: '📝', names: { ko: '숙제', ja: '宿題', zh: '作业', vi: 'bài tập về nhà', id: 'PR', es: 'tarea' }, hintEn: 'You do this after class' },
  { id: 's-english', en: 'English', emoji: '🔤', names: { ko: '영어', ja: '英語', zh: '英语', vi: 'tiếng Anh', id: 'bahasa Inggris', es: 'inglés' }, hintEn: 'The language you are learning' },
  { id: 's-question', en: 'question', emoji: '❓', names: { ko: '질문', ja: '質問', zh: '问题', vi: 'câu hỏi', id: 'pertanyaan', es: 'pregunta' }, hintEn: 'You ask this when you want to know' },
  { id: 's-answer', en: 'answer', emoji: '✅', names: { ko: '대답', ja: '答え', zh: '答案', vi: 'câu trả lời', id: 'jawaban', es: 'respuesta' }, hintEn: 'You give this to a question' },
  { id: 's-notebook', en: 'notebook', emoji: '📓', names: { ko: '공책', ja: 'ノート', zh: '笔记本', vi: 'vở', id: 'buku catatan', es: 'cuaderno' }, hintEn: 'You write notes in it' },
  { id: 's-eraser', en: 'eraser', emoji: '🧽', names: { ko: '지우개', ja: '消しゴム', zh: '橡皮', vi: 'cục tẩy', id: 'penghapus', es: 'goma de borrar' }, hintEn: 'You clean pencil marks with it' },
  { id: 's-library', en: 'library', emoji: '📚', names: { ko: '도서관', ja: '図書館', zh: '图书馆', vi: 'thư viện', id: 'perpustakaan', es: 'biblioteca' }, hintEn: 'You borrow books there' },
  { id: 's-marker', en: 'marker', emoji: '🖍️', names: { ko: '마커펜', ja: 'マーカー', zh: '马克笔', vi: 'bút dạ', id: 'spidol', es: 'rotulador' }, hintEn: 'You write on the whiteboard with it' },
];

// ---------- Intermediate: 실전 영어 문장 (order · request · place · sentence) ----------
// kind:'choice' — show + promptKey + options[3] + answer(정답 인덱스, 보기 순서는 출제 시 랜덤 셔플됨)
export const INTER_QUESTIONS = [
  // 주문 표현 (order)
  { id: 'io1', cat: 'order', show: "I'd like an iced latte, ___.", promptKey: 'play.quizBlankPrompt', options: ['please', 'yesterday', 'never'], answer: 0, tts: 'I would like an iced latte, please.' },
  { id: 'io2', cat: 'order', show: 'Can I ___ an iced latte?', promptKey: 'play.quizBlankPrompt', options: ['get', 'gets', 'getting'], answer: 0, tts: 'Can I get an iced latte?' },
  { id: 'io3', cat: 'order', show: 'For here or to ___?', promptKey: 'play.quizBlankPrompt', options: ['go', 'going', 'went'], answer: 0, tts: 'For here or to go?' },
  { id: 'io4', cat: 'order', show: "I'll ___ a hot chocolate, please.", promptKey: 'play.quizBlankPrompt', options: ['have', 'has', 'having'], answer: 0, tts: "I'll have a hot chocolate, please." },
  { id: 'io5', cat: 'order', show: 'Can I pay ___ card?', promptKey: 'play.quizBlankPrompt', options: ['by', 'on', 'to'], answer: 0, tts: 'Can I pay by card?' },
  { id: 'io6', cat: 'order', show: 'A large iced americano, ___.', promptKey: 'play.quizBlankPrompt', options: ['please', 'sorry', 'excuse'], answer: 0, tts: 'A large iced americano, please.' },

  // 요청 표현 (request)
  { id: 'ir1', cat: 'request', show: 'Could I ___ the receipt, please?', promptKey: 'play.quizBlankPrompt', options: ['have', 'having', 'has'], answer: 0, tts: 'Could I have the receipt, please?' },
  { id: 'ir2', cat: 'request', show: 'Would you ___ me a pen?', promptKey: 'play.quizBlankPrompt', options: ['lend', 'borrow', 'lent'], answer: 0, tts: 'Would you lend me a pen?' },
  { id: 'ir3', cat: 'request', show: 'Can you show me ___ the restroom is?', promptKey: 'play.quizBlankPrompt', options: ['where', 'what', 'who'], answer: 0, tts: 'Can you show me where the restroom is?' },
  { id: 'ir4', cat: 'request', show: "What's the Wi-Fi ___?", promptKey: 'play.quizBlankPrompt', options: ['password', 'passing', 'passenger'], answer: 0, tts: "What's the Wi-Fi password?" },
  { id: 'ir5', cat: 'request', show: 'Could I sit ___ the window?', promptKey: 'play.quizBlankPrompt', options: ['by', 'on', 'to'], answer: 0, tts: 'Could I sit by the window?' },
  { id: 'ir6', cat: 'request', show: "I'd like to ___ a pen.", promptKey: 'play.quizBlankPrompt', options: ['borrow', 'lend', 'lending'], answer: 0, tts: 'I would like to borrow a pen.' },
  { id: 'ir7', cat: 'request', show: '___ I have a receipt, please?', promptKey: 'play.quizBlankPrompt', options: ['Could', 'Do', 'Am'], answer: 0, tts: 'Could I have a receipt, please?' },

  // 장소·시설 (place)
  { id: 'ip1', cat: 'place', show: 'You show this when you travel abroad: ___', promptKey: 'play.quizChoosePrompt', options: ['passport', 'receipt', 'notebook'], answer: 0, tts: 'passport' },
  { id: 'ip2', cat: 'place', show: 'You wash your hands in the ___.', promptKey: 'play.quizChoosePrompt', options: ['restroom', 'classroom', 'café'], answer: 0, tts: 'restroom' },
  { id: 'ip3', cat: 'place', show: 'You get your boarding pass at the check-in ___.', promptKey: 'play.quizChoosePrompt', options: ['counter', 'window', 'book'], answer: 0, tts: 'counter' },
  { id: 'ip4', cat: 'place', show: 'You drink coffee and relax in the ___.', promptKey: 'play.quizChoosePrompt', options: ['Café Zone', 'Speaking Booth', 'restroom'], answer: 0, tts: 'Café Zone' },
  { id: 'ip5', cat: 'place', show: 'You practice speaking with a microphone in the ___.', promptKey: 'play.quizChoosePrompt', options: ['Speaking Booth', 'restroom', 'library'], answer: 0, tts: 'Speaking Booth' },
  { id: 'ip6', cat: 'place', show: "The teacher writes today's lesson on the ___.", promptKey: 'play.quizChoosePrompt', options: ['whiteboard', 'sandwich', 'clock'], answer: 0, tts: 'whiteboard' },
  { id: 'ip7', cat: 'place', show: 'You leave the building through the ___.', promptKey: 'play.quizChoosePrompt', options: ['EXIT', 'menu', 'desk'], answer: 0, tts: 'EXIT' },

  // 실전 문장 (sentence)
  { id: 'is1', cat: 'sentence', show: 'Which sentence asks for the receipt?', promptKey: 'play.quizChoosePrompt', options: ['Could I have the receipt, please?', 'I would like an iced latte.', 'Where is the restroom?'], answer: 0, tts: 'Could I have the receipt, please?' },
  { id: 'is2', cat: 'sentence', show: 'Which sentence is the most polite?', promptKey: 'play.quizChoosePrompt', options: ['Could you help me, please?', 'Give me a pen.', 'Hey, you!'], answer: 0, tts: 'Could you help me, please?' },
  { id: 'is3', cat: 'sentence', show: 'You want a seat near the window. What do you say?', promptKey: 'play.quizChoosePrompt', options: ['Could I sit by the window?', 'Could I open the window?', 'Could I close the door?'], answer: 0, tts: 'Could I sit by the window?' },
  { id: 'is4', cat: 'sentence', show: 'Which sentence asks to see a passport?', promptKey: 'play.quizChoosePrompt', options: ['Please show me your passport.', 'Please show me your receipt.', 'Please show me your book.'], answer: 0, tts: 'Please show me your passport.' },
  { id: 'is5', cat: 'sentence', show: 'You order a cold coffee. What do you say?', promptKey: 'play.quizChoosePrompt', options: ['I would like an iced latte, please.', 'I would like a hot tea, please.', 'I would like a cake, please.'], answer: 0, tts: 'I would like an iced latte, please.' },
  { id: 'is6', cat: 'sentence', show: "You need to use someone's pen. What do you say?", promptKey: 'play.quizChoosePrompt', options: ['Could I borrow a pen?', 'Could I lend a pen?', 'Could I buy a pen?'], answer: 0, tts: 'Could I borrow a pen?' },
  { id: 'is7', cat: 'sentence', show: 'You say goodbye to your teacher. What do you say?', promptKey: 'play.quizChoosePrompt', options: ['See you next class!', 'Check, please!', 'Sit down!'], answer: 0, tts: 'See you next class!' },
  { id: 'is8', cat: 'sentence', show: 'You start a class presentation. What do you say?', promptKey: 'play.quizChoosePrompt', options: ['Today, I would like to talk about...', 'Can I have a receipt?', 'Where is the restroom?'], answer: 0, tts: 'Today, I would like to talk about...' },
];

export const MANDATORY_BEGINNER_CATS = ['number', 'day', 'color', 'core'];
export const CATEGORY_KEYS = {
  number: 'play.cat.number', day: 'play.cat.day', color: 'play.cat.color', core: 'play.cat.core', school: 'play.cat.school',
  order: 'play.cat.order', request: 'play.cat.request', place: 'play.cat.place', sentence: 'play.cat.sentence',
  custom: 'play.cat.custom', action: 'play.cat.action',
};

// ---------- 유틸 ----------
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

// UI 언어에 맞춘 표시용 이름 (영어 UI에서는 영어 설명 hintEn, 그 외에는 해당 언어 뜻)
function shownMeaning(item, lang) {
  if (lang === 'en') return item.hintEn || item.en;
  return (item.names && item.names[lang]) || item.hintEn || item.en;
}

// ---------- 문제 생성 ----------
function buildPickQuestion(item, cat, lang, rng, poolItems) {
  const others = poolItems.filter((x) => x.id !== item.id);
  const distractors = shuffle(others, rng).slice(0, 2).map((x) => x.en);
  const opts = shuffle([item.en, ...distractors], rng); // 정답 위치 매번 랜덤, 세 보기 모두 다름
  let show;
  let promptKey = 'play.quizPickPrompt';
  if (cat === 'number') {
    show = { type: 'text', value: item.show };
  } else if (cat === 'day') {
    show = { type: 'text', value: shownMeaning(item, lang) };
  } else if (cat === 'color') {
    if (lang === 'en') promptKey = 'play.quizColorPrompt';
    show = { type: 'swatch', hex: item.hex, value: lang === 'en' ? '' : shownMeaning(item, lang) };
  } else {
    show = { type: 'emoji', emoji: item.emoji, value: shownMeaning(item, lang) };
  }
  return {
    id: item.id, cat, level: 'beginner', kind: 'pick', show, promptKey,
    options: opts, answer: opts.indexOf(item.en), answerText: item.en, tts: item.en,
    essential: MANDATORY_BEGINNER_CATS.includes(cat),
  };
}

function buildChoiceQuestion(q, level, rng = Math.random) {
  const original = [...q.options];
  const opts = shuffle(original, rng);
  const ansIdx = q.answer ?? 0;
  return {
    id: q.id, cat: q.cat || 'custom', level: q.level || level, kind: 'choice',
    show: { type: 'text', value: q.show }, promptKey: q.promptKey || 'play.quizBlankPrompt',
    promptText: q.promptText || null,
    options: opts, answer: opts.indexOf(original[ansIdx]), answerText: original[ansIdx],
    tts: q.tts || original[ansIdx], essential: false,
  };
}

/**
 * 스마트 출제: 한 판(기본 10문항) 생성 — 한 판에 같은 문제 0건.
 * @param {{level?:'beginner'|'inter', count?:number, seed?:string|number|null, lang?:string, custom?:Array}} opts
 */
export function generateRound(opts = {}) {
  const { level = 'beginner', count = 10, seed = null, lang = 'ko', custom = [] } = opts;
  const rng = seed != null ? mulberry32(hashSeed(seed)) : Math.random;

  if (level === 'inter') {
    const pool = [...INTER_QUESTIONS, ...custom.filter((q) => q.level !== 'beginner')];
    const picked = shuffle(pool, rng).slice(0, Math.min(count, pool.length));
    return picked.map((q) => (q.cat === 'custom' ? buildChoiceQuestion({ ...q, level: 'inter' }, 'inter', rng) : buildChoiceQuestion(q, 'inter', rng)));
  }

  // ----- Beginner: 고정 필수 세트(숫자·요일·색상·핵심 단어) 무조건 포함 + 학원 단어 + 직접 추가 문제 -----
  const pools = {
    number: shuffle(NUMBER_ITEMS, rng),
    day: shuffle(DAY_ITEMS, rng),
    color: shuffle(COLOR_ITEMS, rng),
    core: shuffle(CORE_ITEMS, rng),
    school: shuffle(SCHOOL_ITEMS, rng),
  };
  const customBeginner = custom.filter((q) => q.level === 'beginner');
  const customBag = shuffle(customBeginner, rng);

  const chosen = [];
  const usedIds = new Set();
  const take = (cat) => {
    const it = pools[cat].shift();
    if (!it || usedIds.has(it.id)) return false;
    usedIds.add(it.id); chosen.push({ cat, item: it }); return true;
  };

  // 1) 필수 4영역에서 하나씩 먼저 확보
  MANDATORY_BEGINNER_CATS.forEach((c) => take(c));

  // 2) 남는 자리는 (학원 단어 + 숫자/요일/색상/핵심 단어)에서 무작위로 채움
  const bag = shuffle(['school', 'school', 'number', 'day', 'color', 'core', 'number', 'color', 'core', 'day'], rng);
  let bi = 0;
  while (chosen.length < count && bi < bag.length) { take(bag[bi++]); }
  // 3) 직접 추가한 초보 문제로 빈자리 채움
  while (chosen.length < count && customBag.length) {
    const q = customBag.shift();
    if (usedIds.has(q.id)) continue; usedIds.add(q.id); chosen.push({ custom: q });
  }
  // 4) 그래도 부족하면 전체 풀에서 남은 것 채움
  const leftovers = shuffle([...pools.number, ...pools.day, ...pools.color, ...pools.core, ...pools.school], rng);
  for (const it of leftovers) {
    if (chosen.length >= count) break;
    if (usedIds.has(it.id)) continue;
    const cat = NUMBER_ITEMS.includes(it) ? 'number' : DAY_ITEMS.includes(it) ? 'day' : COLOR_ITEMS.includes(it) ? 'color' : CORE_ITEMS.includes(it) ? 'core' : 'school';
    usedIds.add(it.id); chosen.push({ cat, item: it });
  }

  // 표시 순서도 완전 랜덤 셔플
  const ordered = shuffle(chosen, rng);
  return ordered.map((c) => {
    if (c.custom) return buildChoiceQuestion(c.custom, 'beginner', rng);
    const pool = { number: NUMBER_ITEMS, day: DAY_ITEMS, color: COLOR_ITEMS, core: CORE_ITEMS, school: SCHOOL_ITEMS }[c.cat];
    return buildPickQuestion(c.item, c.cat, lang, rng, pool);
  });
}

/** 한 판 검증: 중복 0건 + 초보 필수 세트 100% 포함 + 모든 보기 유효(정답 1개) */
export function validateRound(questions, level = 'beginner') {
  const ids = questions.map((q) => q.id);
  const duplicates = [...new Set(ids.filter((v, i) => ids.indexOf(v) !== i))];
  const cats = new Set(questions.map((q) => q.cat));
  const missing = level === 'beginner' ? MANDATORY_BEGINNER_CATS.filter((c) => !cats.has(c)) : [];
  const badOptions = questions.filter((q) => !Array.isArray(q.options) || q.options.length < 2 || new Set(q.options).size !== q.options.length || q.answer < 0 || q.answer >= q.options.length).map((q) => q.id);
  return { ok: duplicates.length === 0 && missing.length === 0 && badOptions.length === 0, count: questions.length, duplicates, missing, badOptions };
}

/** 랜덤 점검: 초보 n판을 돌려 전부 통과하는지 */
export function randomCheck(rounds = 20, count = 10) {
  let pass = 0; const problems = [];
  for (let i = 0; i < rounds; i++) {
    const qs = generateRound({ level: 'beginner', count });
    const v = validateRound(qs, 'beginner');
    if (v.ok && qs.length === count) pass++; else problems.push({ round: i + 1, ...v });
  }
  return { rounds, pass, ok: pass === rounds, problems };
}

/** 문제은행 집계 (관리자 화면용) */
export function bankSummary(custom = []) {
  const cats = [
    ['number', NUMBER_ITEMS.length], ['day', DAY_ITEMS.length], ['color', COLOR_ITEMS.length], ['core', CORE_ITEMS.length], ['school', SCHOOL_ITEMS.length],
    ...['order', 'request', 'place', 'sentence'].map((c) => [c, INTER_QUESTIONS.filter((q) => q.cat === c).length]),
  ];
  const customCount = custom.length;
  return { cats, total: cats.reduce((s, c) => s + c[1], 0) + customCount, customCount };
}

/** 전체 문항 목록 (관리자 화면 표시용) */
export function allQuestions(lang = 'ko') {
  const out = [];
  const pushPick = (items, cat) => items.forEach((it) => {
    let show = '';
    if (cat === 'number') show = it.show;
    else if (cat === 'color') show = `■ ${shownMeaning(it, lang)}`;
    else if (it.emoji) show = `${it.emoji} ${shownMeaning(it, lang)}`;
    else show = shownMeaning(it, lang);
    out.push({ id: it.id, level: 'beginner', cat, show, answer: it.en });
  });
  pushPick(NUMBER_ITEMS, 'number'); pushPick(DAY_ITEMS, 'day'); pushPick(COLOR_ITEMS, 'color'); pushPick(CORE_ITEMS, 'core'); pushPick(SCHOOL_ITEMS, 'school');
  INTER_QUESTIONS.forEach((q) => out.push({ id: q.id, level: 'inter', cat: q.cat, show: q.show, answer: q.options[q.answer] }));
  return out;
}
