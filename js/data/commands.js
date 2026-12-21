// 영고학원 3D 영어 방탈출 — 영어 복합 명령 파서 (0원 규칙 기반) + 빠른 명령 칩
// 예: "Stand up and go to the board" → [standUp → walkTo(board) → face(board) → point]
//     "Sit on the chair" → [walkTo(nearest chair) → face(desk) → sitAt(seat height)]
//     "Walk to the door and wave" → [walkTo(door) → face(door) → wave]

// 기존 공간 이동·상호작용 명령 (원클릭 칩 — 기존 순서·이름 유지)
export const COMMANDS = [
  { id: 'gotoCafe', emoji: '☕', label: 'Go to Café Zone', match: ['café zone', 'cafe zone', 'go to cafe', 'go to café', 'cafe', 'café', 'coffee shop'] },
  { id: 'gotoAirport', emoji: '✈️', label: 'Go to Airport Zone', match: ['airport zone', 'go to airport', 'airport'] },
  { id: 'gotoBooth', emoji: '🎤', label: 'Go to Speaking Booth', match: ['speaking booth', 'go to booth', 'booth'] },
  { id: 'gotoReception', emoji: '🏫', label: 'Go to Reception', match: ['go to reception', 'reception', 'front desk'] },
  { id: 'openDoor', emoji: '🚪', label: 'Open the door', match: ['open the door', 'open door', 'door'] },
  { id: 'checkExit', emoji: '🔎', label: 'Check the exit', match: ['check the exit', 'check exit', 'exit'] },
  { id: 'startQuiz', emoji: '📝', label: 'Start quiz', match: ['start quiz', 'quiz'] },
  { id: 'sitDown', emoji: '🪑', label: 'Sit down', match: ['sit down', 'sit'] },
  { id: 'standUp', emoji: '🧍', label: 'Stand up', match: ['stand up', 'stand'] },
];

// 자주 쓰는 연속 명령 (말로 움직이기 모드의 강조 칩 — 누르면 그대로 실행)
export const CHAIN_CHIPS = [
  { id: 'chain-board', text: 'Stand up and go to the board', chip: '🧍📋 Stand up and go to the board' },
  { id: 'chain-sit', text: 'Sit on the chair', chip: '🪑 Sit on the chair' },
  { id: 'chain-door-wave', text: 'Walk to the door and wave', chip: '🚪👋 Walk to the door and wave' },
  { id: 'chain-teacher', text: 'Go to the teacher\'s desk and wave', chip: '🧑‍🏫👋 Go to the teacher\'s desk and wave' },
  { id: 'chain-shelf', text: 'Go to the bookshelf and point', chip: '📚👉 Go to the bookshelf and point' },
  { id: 'chain-cafe', text: 'Go to the café and order an iced latte', chip: '☕ Order an iced latte' },
  { id: 'chain-window', text: 'Sit by the window', chip: '🪟 Sit by the window' },
  { id: 'chain-jump', text: 'Jump up', chip: '🦘 Jump up' },
  { id: 'chain-clap', text: 'Clap hands', chip: '👏 Clap hands' },
];

export const DEST_LABELS = {
  board: { emoji: '📋', label: 'Whiteboard', labelKey: 'nav.place.board' },
  teacher_desk: { emoji: '🧑‍🏫', label: "Teacher's desk", labelKey: 'nav.place.teacher_desk' },
  bookshelf: { emoji: '📚', label: 'Bookshelf', labelKey: 'nav.place.bookshelf' },
  door: { emoji: '🚪', label: 'Exit door', labelKey: 'nav.place.door' },
  reception: { emoji: '🏫', label: 'Reception', labelKey: 'nav.place.reception' },
  cafe: { emoji: '☕', label: 'Café counter', labelKey: 'nav.place.cafe' },
  airport: { emoji: '✈️', label: 'Check-in', labelKey: 'nav.place.airport' },
  booth: { emoji: '🎤', label: 'Speaking Booth', labelKey: 'nav.place.booth' },
  window: { emoji: '🪟', label: 'Window', labelKey: 'nav.place.window' },
  chair: { emoji: '🪑', label: 'Chair', labelKey: 'nav.place.chair' },
};

const DEST_KEYS = [
  ['teacher_desk', ['teacher\'s desk', 'teachers desk', 'teacher desk', 'teacher\'s table', 'teacher table']],
  ['board', ['whiteboard', 'white board', 'blackboard', 'chalkboard', 'board']],
  ['bookshelf', ['bookshelf', 'book shelf', 'bookshelves', 'shelf', 'books']],
  ['door', ['exit door', 'door', 'exit', 'doorway']],
  ['reception', ['reception desk', 'reception', 'front desk']],
  ['cafe', ['café zone', 'cafe zone', 'café counter', 'cafe counter', 'coffee counter', 'café', 'cafe', 'coffee shop', 'counter']],
  ['airport', ['airport zone', 'airport', 'check-in', 'checkin', 'check in counter']],
  ['booth', ['speaking booth', 'booth', 'mic booth']],
  ['window', ['window seat', 'window bar', 'window', 'by the window']],
  ['chair', ['chair', 'seat', 'desk']],
];

const VERB_KEYS = [
  ['stop', ['stop', 'freeze', 'halt']],
  ['dirLeft', ['turn left', 'go left', 'walk left', 'step left', 'move left', 'left']],
  ['dirRight', ['turn right', 'go right', 'walk right', 'step right', 'move right', 'right']],
  ['dirForward', ['go forward', 'walk forward', 'move forward', 'go straight', 'forward', 'straight', 'ahead']],
  ['dirBack', ['go back', 'walk back', 'go backward', 'move back', 'backward', 'back']],
  ['stand', ['stand up', 'get up', 'standup', 'stand']],
  ['sit', ['sit down', 'sit on the chair', 'take a seat', 'sit']],
  ['wave', ['wave hello', 'wave', 'say hello', 'greet']],
  ['point', ['point at', 'point to', 'point']],
  ['jump', ['jump up', 'jump', 'hop']],
  ['clap', ['clap hands', 'clap', 'applause']],
  ['raiseHand', ['raise your hand', 'raise hand', 'hand up', 'raise']],
  ['turnAround', ['turn around', 'turn']],
  ['thank', ['say thank you', 'thank you', 'thanks', 'thank']],
  ['bow', ['take a bow', 'bow']],
  ['look', ['look at', 'look', 'watch', 'see']],
  ['openBook', ['open your book', 'open book', 'open the book']],
  ['read', ['read']],
  ['drink', ['drink water', 'drink']],
  ['order', ['order', 'iced latte', 'iced americano', 'latte']],
  ['passport', ['show your passport', 'show passport', 'passport']],
  ['checkinBag', ['check in your bag', 'check in', 'checkin', 'luggage', 'bag']],
  ['askReceipt', ['ask for the receipt', 'receipt', 'ask for receipt']],
  ['askWifi', ['wi-fi', 'wifi', 'wi fi', 'password']],
  ['findRestroom', ['find the restroom', 'restroom', 'bathroom', 'toilet']],
  ['borrowPen', ['borrow a pen', 'borrow', 'pen']],
  ['present', ['give a presentation', 'presentation', 'present']],
  ['bye', ['see you next class', 'see you', 'goodbye', 'bye']],
  ['startQuiz', ['start quiz', 'quiz']],
];

const ITEM_DEFS = [
  ['iced americano', 'One iced americano, please!'],
  ['iced latte', 'One iced latte, please!'],
  ['vanilla latte', 'One vanilla latte, please!'],
  ['latte', 'One iced latte, please!'],
  ['cheese cake', 'One cheese cake, please!'],
  ['croissant', 'One croissant, please!'],
  ['hot chocolate', 'One hot chocolate, please!'],
  ['water', 'One bottle of water, please!'],
];

function detectOrderItem(padded) {
  for (const [k, text] of ITEM_DEFS) if (padded.includes(' ' + k + ' ')) return text;
  return 'One iced latte, please!';
}

function padText(text) {
  return ' ' + String(text || '').toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
}

/**
 * 영어 문장을 순서대로 토큰으로 분해한다.
 * @returns {Array<object>} 예: "Stand up and go to the board" → [{t:'stand'},{t:'goto',dest:'board'},{t:'point'}]
 */
export function parseChain(text) {
  // 한국어 방향 명령도 지원("왼쪽으로가", "앞으로가", "멈춰") — 영어 사이트에서도 한국어 입력 OK
  const koRaw = String(text || '').toLowerCase();
  if (/[가-힣]/.test(koRaw) && !/[a-z]/.test(koRaw)) {
    if (/멈춰|멈춰줘|멈춰요|정지|스톱|그만/.test(koRaw)) return [{ t: 'stop', emoji: '⏹️', label: 'Stop' }];
    if (/왼쪽|왼편|좌회전|좌측/.test(koRaw)) return [{ t: 'walkDir', vec: [-1, 0], emoji: '⬅️', label: 'Go left' }];
    if (/오른쪽|오른편|우회전|우측/.test(koRaw)) return [{ t: 'walkDir', vec: [1, 0], emoji: '➡️', label: 'Go right' }];
    if (/앞으로|앞쪽|직진|전진/.test(koRaw)) return [{ t: 'walkDir', vec: [0, 1], emoji: '⬆️', label: 'Go forward' }];
    if (/뒤로|뒷쪽|뒤쪽|후진|돌아가/.test(koRaw)) return [{ t: 'walkDir', vec: [0, -1], emoji: '⬇️', label: 'Go back' }];
  }
  const padded = padText(text);
  if (padded.trim().length < 2) return [];
  const cands = [];
  const scan = (keys, make) => {
    keys.forEach((k) => {
      const pat = ' ' + k + ' ';
      let from = 0;
      while (true) {
        const i = padded.indexOf(pat, from);
        if (i < 0) break;
        // 패딩 포함 위치 → 토큰 시작 위치(공백 다음) 기준으로 통일
        cands.push({ idx: i + 1, len: k.length, end: i + 1 + k.length, make: () => make(k) });
        from = i + 1;
      }
    });
  };
  DEST_KEYS.forEach(([dest, keys]) => scan(keys, () => ({ t: 'dest', dest, ...(DEST_LABELS[dest] || {}) })));
  VERB_KEYS.forEach(([t, keys]) => scan(keys, () => ({ t, emoji: '', label: '' })));

  cands.sort((a, b) => a.idx - b.idx || b.len - a.len);
  const picked = [];
  let lastEnd = -1;
  for (const c of cands) {
    if (c.idx < lastEnd) continue;
    picked.push(c);
    lastEnd = c.end;
  }
  if (!picked.length) return [];
  let out = picked.map((c) => ({ ...c.make(), idx: c.idx }));

  const merged = [];
  for (let i = 0; i < out.length; i++) {
    const cur = out[i];
    const next = out[i + 1];
    if (cur.t === 'dest') {
      const sitTok = out.find((o) => o.t === 'sit');
      const lookTok = next && next.t === 'look' ? next : null;
      const pointTok = next && next.t === 'point' ? next : null;
      const orderTok = out.find((o) => o.t === 'order');
      // 목적지 + sit → 의자 근처(창가 등)로 가서 앉기
      if (sitTok && (cur.dest === 'chair' || cur.dest === 'window' || cur.dest === 'desk')) {
        if (cur.dest === 'window') sitTok.near = 'window';
        continue;
      }
      // 목적지 + look / point → 그 목적지를 보고/가리키며 이동
      if (lookTok) { lookTok.dest = cur.dest; lookTok.emoji = cur.emoji; lookTok.label = cur.label; continue; }
      if (pointTok) { pointTok.dest = cur.dest; pointTok.emoji = cur.emoji; pointTok.label = cur.label; continue; }
      // 목적지 + order → 카페 주문으로 흡수
      if (orderTok && (cur.dest === 'cafe' || cur.dest === 'counter')) continue;
      const prev = merged[merged.length - 1];
      if (prev && prev.t === 'goto' && prev.dest === cur.dest) continue;
      merged.push({ t: 'goto', dest: cur.dest, emoji: cur.emoji || '📍', label: cur.label || cur.dest });
      continue;
    }
    if (cur.t === 'sit') {
      cur.label = 'Sit on the chair'; cur.emoji = '🪑'; cur.near = cur.near || null;
      merged.push(cur);
      continue;
    }
    if (cur.t === 'order') {
      const prev = merged[merged.length - 1];
      if (prev && prev.t === 'order') continue;
      merged.push({ t: 'order', item: detectOrderItem(padded), emoji: '🧋', label: 'Order' });
      continue;
    }
    if (cur.t === 'look' && cur.dest) {
      merged.push({ t: 'look', dest: cur.dest, emoji: '👀', label: 'Look at ' + (cur.label || cur.dest) });
      continue;
    }
    if (cur.t === 'point' && cur.dest) {
      merged.push({ t: 'point', dest: cur.dest, emoji: '👉', label: 'Point at ' + (cur.label || cur.dest) });
      continue;
    }
    if (cur.t === 'wave') { merged.push({ t: 'wave', emoji: '👋', label: 'Wave hello' }); continue; }
    if (cur.t === 'jump') { merged.push({ t: 'jump', emoji: '🦘', label: 'Jump up' }); continue; }
    if (cur.t === 'clap') { merged.push({ t: 'clap', emoji: '👏', label: 'Clap hands' }); continue; }
    if (cur.t === 'thank') { merged.push({ t: 'thank', emoji: '🙏', label: 'Say thank you' }); continue; }
    if (cur.t === 'bow') { merged.push({ t: 'bow', emoji: '🙇', label: 'Take a bow' }); continue; }
    if (cur.t === 'stand') { merged.push({ t: 'stand', emoji: '🧍', label: 'Stand up' }); continue; }
    if (cur.t === 'dirLeft') { merged.push({ t: 'walkDir', vec: [-1, 0], emoji: '⬅️', label: 'Go left' }); continue; }
    if (cur.t === 'dirRight') { merged.push({ t: 'walkDir', vec: [1, 0], emoji: '➡️', label: 'Go right' }); continue; }
    if (cur.t === 'dirForward') { merged.push({ t: 'walkDir', vec: [0, 1], emoji: '⬆️', label: 'Go forward' }); continue; }
    if (cur.t === 'dirBack') { merged.push({ t: 'walkDir', vec: [0, -1], emoji: '⬇️', label: 'Go back' }); continue; }
    if (cur.t === 'stop') { merged.push({ t: 'stop', emoji: '⏹️', label: 'Stop' }); continue; }
    if (cur.t === 'startQuiz') { merged.push({ t: 'startQuiz', emoji: '📝', label: 'Start quiz' }); continue; }
    const prev = merged[merged.length - 1];
    if (prev && prev.t === cur.t) continue;
    merged.push(cur);
  }

  // 게시판으로 가면 가리키기(point)까지 — "Stand up and go to the board"
  const hasPoint = merged.some((m) => m.t === 'point');
  const boardIdx = merged.findIndex((m) => m.t === 'goto' && m.dest === 'board');
  if (boardIdx >= 0 && !hasPoint) merged.splice(boardIdx + 1, 0, { t: 'point', dest: 'board', emoji: '👉', label: 'Point at the board' });
  return merged;
}

// 기존 호환: 영어 문장 → 첫 번째 명령 매칭 (기존 COMMANDS 기준)
export function matchCommand(text) {
  const padded = padText(text);
  if (padded.trim().length < 2) return null;
  let best = null;
  for (const c of COMMANDS) {
    for (const k of c.match) {
      const i = padded.indexOf(' ' + k.toLowerCase() + ' ');
      if (i >= 0 && (!best || i < best.i)) best = { i, c };
    }
  }
  return best ? best.c : null;
}

export function findChainChip(id) { return CHAIN_CHIPS.find((c) => c.id === id) || null; }
