// 영고학원 3D 영어 방탈출 — 자유 문장 AI 명령 해석기 (0원 · younggo-voice-api /api/tutor)
// · 규칙 파서(commands.js parseChain)가 0ms 로 먼저 처리하고, "못 알아들은 자유 문장"만 여기로 온다.
// · 이 로비에서 실제로 실행 가능한 명령(장소·동사 id)만 systemPrompt 에 적어 주고,
//   돌아온 JSON 은 반드시 허용 목록(allowlist)으로 검증·정제한 뒤에만 토큰으로 바꾼다. (eval·임의 실행 없음)
// · 4초 AbortController 타임아웃 · 실패/한도초과/파싱실패 → 호출한 쪽에서 기존 안내 문구로 폴백.
// · 같은 문장(방+레벨+언어+문장)은 메모리 + sessionStorage 캐시 → 반복 발화 0회 호출.
// · reply 는 원어민이 실제로 하는 짧고 자연스러운 생활 영어 한 줄 (로봇·교과서체 금지).

export const AI_TUTOR_URL = 'https://younggo-voice-api.vercel.app/api/tutor';
export const AI_TIMEOUT_MS = 4000;
const SS_PREFIX = 'yg3d_ai_cmd_v1:';
const MAX_CACHE = 40;
const MAX_ACTIONS = 4;
const MAX_TEXT = 120;

const memCache = new Map(); // key → { actions, reply }
let activeCtrl = null;

const DIR_TOKENS = {
  forward: { vec: [0, 1], emoji: '⬆️', label: 'Go forward' },
  back: { vec: [0, -1], emoji: '⬇️', label: 'Go back' },
  left: { vec: [-1, 0], emoji: '⬅️', label: 'Go left' },
  right: { vec: [1, 0], emoji: '➡️', label: 'Go right' },
};

// 몸동작(VERB) 토큰 — play.js tokenSteps 의 t 이름과 1:1
const VERB_TOKENS = {
  wave: { emoji: '👋', label: 'Wave hello', hint: 'wave hello' },
  jump: { emoji: '🦘', label: 'Jump up', hint: 'jump' },
  clap: { emoji: '👏', label: 'Clap hands', hint: 'clap hands' },
  raiseHand: { emoji: '🙋', label: 'Raise your hand', hint: 'raise your hand' },
  turnAround: { emoji: '🔄', label: 'Turn around', hint: 'turn around' },
  thank: { emoji: '🙏', label: 'Say thank you', hint: 'say thank you' },
  bow: { emoji: '🙇', label: 'Take a bow', hint: 'take a bow' },
  openBook: { emoji: '📖', label: 'Open your book', hint: 'open your book' },
  read: { emoji: '📖', label: 'Read', hint: 'read aloud' },
  drink: { emoji: '🥤', label: 'Drink water', hint: 'drink water' },
  order: { emoji: '🧋', label: 'Order', hint: 'order a drink (may add "item")' },
  passport: { emoji: '🛂', label: 'Show your passport', hint: 'show your passport' },
  checkinBag: { emoji: '🧳', label: 'Check in your bag', hint: 'check in a bag' },
  askReceipt: { emoji: '🧾', label: 'Ask for the receipt', hint: 'ask for the receipt' },
  askWifi: { emoji: '📶', label: 'Ask for the Wi-Fi password', hint: 'ask for the Wi-Fi password' },
  findRestroom: { emoji: '🚻', label: 'Find the restroom', hint: 'ask where the restroom is' },
  borrowPen: { emoji: '🖊️', label: 'Borrow a pen', hint: 'borrow a pen' },
  present: { emoji: '🎤', label: 'Give a presentation', hint: 'give a presentation' },
  bye: { emoji: '👋', label: 'See you next class', hint: 'say goodbye' },
  startQuiz: { emoji: '📝', label: 'Start quiz', hint: 'start a quick quiz' },
};

const ORDER_ITEMS = {
  'iced latte': 'One iced latte, please!',
  'iced americano': 'One iced americano, please!',
  'vanilla latte': 'One vanilla latte, please!',
  'cheese cake': 'One cheese cake, please!',
  'croissant': 'One croissant, please!',
  'hot chocolate': 'One hot chocolate, please!',
  'water': 'One bottle of water, please!',
};

export function normalizeCmdText(text) {
  return String(text || '').toLowerCase().replace(/[\s.,!?~·'"’“”()[\]\-]/g, '');
}

/** 이 로비에서 AI 가 고를 수 있는 명령 설명 + 허용 목록으로 systemPrompt 를 만든다 */
export function buildSystemPrompt(spec) {
  const dests = spec.dests || [];
  const L = [];
  L.push("You are the 3D avatar command interpreter for the English-learning game 'Younggo Academy 3D Escape'. The room is the academy lobby.");
  L.push("Read the learner's free-form English sentence (it may be casual, rushed, or slightly misheard by speech recognition) and turn it into ONLY actions the avatar can really do in this lobby. Return ONE JSON object only — no explanation, no markdown, no code fence.");
  L.push('');
  L.push('Allowed actions (use ONLY these types and ids):');
  L.push('- {"type":"walk","dir":"forward|back|left|right"} : walk a few steps');
  L.push(`- {"type":"goto","dest":"<id>"} : walk to a place. ids: ${dests.map((d) => `${d.id} (${d.label})`).join(', ')}`);
  L.push('- {"type":"sit","near":"window"|null} : sit on a chair (near "window" only for a window seat)');
  L.push('- {"type":"stand"} : stand up / {"type":"stop"} : stop');
  L.push('- {"type":"look","dest":"<id>"} : look at a place (dest optional)');
  L.push('- {"type":"point","dest":"<id>"} : point at a place (dest optional)');
  L.push(`- {"type":"verb","id":"${Object.keys(VERB_TOKENS).join('|')}"} : action (${Object.entries(VERB_TOKENS).map(([k, v]) => `${k}=${v.hint}`).join(', ')})`);
  L.push('- For "order" you may add "item": one of "iced latte", "iced americano", "vanilla latte", "cheese cake", "croissant", "hot chocolate", "water".');
  L.push('');
  L.push('Rules:');
  L.push('- actions: 1 to 4 items, minimal and natural. Examples: "my feet hurt, I need to rest" → sit; "I am thirsty" → order; "where can I wash my hands?" → findRestroom; "I want to go home" → goto door; "what drinks do you have?" → goto cafe; "can you say that again?" → [].');
  L.push('- If the sentence has no doable intent, return "actions": [].');
  L.push('- Never invent an id, dest, dir or type outside the lists.');
  L.push('- reply: ONE short, warm, natural everyday English line a friendly native speaker would actually say in real life (4–12 words). Examples: "Sure, let me grab a seat!", "Got it, heading to the board!", "Could I get a quick hint?", "On it — one iced latte coming up!", "Hang on, let me check that for you."');
  L.push('- NEVER use robotic or textbook phrases like "I will now execute the movement", "Command confirmed", "Proceeding to move", "Acknowledged. Executing action."');
  L.push('');
  L.push('Output (ONE JSON object only): {"actions":[...],"reply":"..."}');
  return L.join('\n');
}

function parseLoose(s) {
  if (!s || typeof s !== 'string') return null;
  const t = s.trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/i, '').trim();
  try { const v = JSON.parse(t); if (v && typeof v === 'object') return Array.isArray(v) ? { actions: v, reply: '' } : v; } catch (_) {}
  const i = t.indexOf('{'); const j = t.lastIndexOf('}');
  if (i >= 0 && j > i) { try { const v = JSON.parse(t.slice(i, j + 1)); if (v && typeof v === 'object') return v; } catch (_) {} }
  const ai = t.indexOf('['); const aj = t.lastIndexOf(']');
  if (ai >= 0 && aj > ai) { try { const v = JSON.parse(t.slice(ai, aj + 1)); if (Array.isArray(v)) return { actions: v, reply: '' }; } catch (_) {} }
  return null;
}

function extractJson(body) {
  if (!body || typeof body !== 'object') return null;
  const d = body.data;
  if (Array.isArray(d)) return { actions: d, reply: typeof body.reply === 'string' ? body.reply : '' };
  if (d && typeof d === 'object' && (Array.isArray(d.actions) || typeof d.reply === 'string')) return d;
  if (typeof d === 'string') { const p = parseLoose(d); if (p) return p; }
  if (typeof body.reply === 'string' && body.reply.trim()) { const p = parseLoose(body.reply); if (p) return p; }
  return null;
}

export function sanitizeReply(raw) {
  let s = typeof raw === 'string' ? raw : '';
  if (!s) return '';
  s = s.replace(/<[^>]*>/g, ' ').replace(/[`*_#]/g, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^["'“”‘’]+|["'“”‘’]+$/g, '').trim();
  if (s.length > 90) s = s.slice(0, 88).trim() + '…';
  return s;
}

/** AI 가 돌려준 actions 배열 → 허용 목록으로 검증·정제한 토큰 배열 (play.js runTokens 가 그대로 실행) */
export function sanitizeActions(rawActions, spec) {
  const list = Array.isArray(rawActions) ? rawActions : [];
  const destMap = new Map((spec.dests || []).map((d) => [d.id, d]));
  const out = [];
  for (const raw of list) {
    if (out.length >= MAX_ACTIONS) break;
    let a = raw;
    if (typeof a === 'string') a = { type: a };
    if (!a || typeof a !== 'object') continue;
    const type = String(a.type || '').toLowerCase();
    if (type === 'walk') {
      const d = DIR_TOKENS[String(a.dir || '').toLowerCase()];
      if (d) out.push({ t: 'walkDir', vec: d.vec, emoji: d.emoji, label: d.label });
    } else if (type === 'goto') {
      const d = destMap.get(String(a.dest || ''));
      if (d) out.push({ t: 'goto', dest: d.id, emoji: d.emoji || '📍', label: d.label || d.id });
    } else if (type === 'sit' && spec.sitAllowed) {
      const near = a.near === 'window' && spec.sitNear && spec.sitNear.includes('window') ? 'window' : null;
      out.push({ t: 'sit', near, emoji: '🪑', label: 'Sit on the chair' });
    } else if (type === 'stand') {
      out.push({ t: 'stand', emoji: '🧍', label: 'Stand up' });
    } else if (type === 'stop') {
      out.push({ t: 'stop', emoji: '⏹️', label: 'Stop' });
    } else if (type === 'look' || type === 'point') {
      const d = a.dest ? destMap.get(String(a.dest)) : null;
      out.push({ t: type, dest: d ? d.id : null, emoji: type === 'look' ? '👀' : '👉', label: d ? (type === 'look' ? `Look at ${d.label}` : `Point at ${d.label}`) : (type === 'look' ? 'Look' : 'Point') });
    } else if (type === 'verb') {
      const id = String(a.id || '');
      const v = VERB_TOKENS[id];
      if (!v) continue;
      const tk = { t: id, emoji: v.emoji, label: v.label };
      if (id === 'order') {
        const key = String(a.item || '').toLowerCase().trim();
        tk.item = ORDER_ITEMS[key] || 'One iced latte, please!';
      }
      out.push(tk);
    }
  }
  return out;
}

export function clearAICache() { memCache.clear(); }

export function readCache(key) {
  if (memCache.has(key)) return memCache.get(key);
  try {
    const raw = sessionStorage.getItem(SS_PREFIX + key);
    if (raw) {
      const v = JSON.parse(raw);
      if (v && Array.isArray(v.actions)) { memCache.set(key, v); return v; }
    }
  } catch (_) {}
  return null;
}

export function writeCache(key, value) {
  try {
    if (memCache.size >= MAX_CACHE && !memCache.has(key)) memCache.delete(memCache.keys().next().value);
    memCache.set(key, value);
    try { sessionStorage.setItem(SS_PREFIX + key, JSON.stringify(value)); } catch (_) {}
  } catch (_) {}
}

export function cancelAI() {
  if (activeCtrl) { try { activeCtrl.abort(); } catch (_) {} activeCtrl = null; }
}

/**
 * 실제로 /api/tutor 를 호출해 자유 문장을 명령으로 바꾼다.
 * @returns {Promise<{ok:boolean, actions?:object[], reply?:string, latencyMs:number, reason?:string, provider?:string, model?:string}>}
 */
function reportAiBlock(code, message) {
  try { if (typeof window !== 'undefined' && typeof window.bmnReportUserBlock === 'function') window.bmnReportUserBlock({ action: 'tikitaka', code: code || '', message: message || '' }); } catch (_) {}
}
export async function requestAI(text, spec, opts = {}) {
  const clean = String(text || '').trim().slice(0, MAX_TEXT);
  const started = (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const timeoutMs = Math.max(500, Number(opts.timeoutMs) || AI_TIMEOUT_MS);
  cancelAI();
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  activeCtrl = ctrl;
  const timer = ctrl ? setTimeout(() => { try { ctrl.abort(); } catch (_) {} }, timeoutMs) : 0;
  const elapsed = () => Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - started);
  try {
    const res = await fetch(AI_TUTOR_URL, {
      method: 'POST', mode: 'cors', signal: ctrl ? ctrl.signal : undefined,
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        site: 'younggo', tier: 'free', lang: opts.lang || 'en', outputMode: 'raw', maxTokens: 260, temperature: 0.25,
        systemPrompt: buildSystemPrompt(spec),
        messages: [{ role: 'user', content: clean }],
      }),
    });
    const latencyMs = elapsed();
    if (!res.ok) { reportAiBlock(`http_${res.status}`, 'AI 명령 도우미 응답 실패'); return { ok: false, reason: `http_${res.status}`, latencyMs }; }
    const body = await res.json().catch(() => null);
    if (!body || body.ok === false) { const rs = (body && body.error && body.error.code) || 'degraded'; reportAiBlock(rs, 'AI 명령 도우미 응답 오류'); return { ok: false, reason: rs, latencyMs }; }
    const parsed = extractJson(body);
    if (!parsed) { reportAiBlock('parse', 'AI 명령 도우미 응답 해석 실패'); return { ok: false, reason: 'parse', latencyMs }; }
    const actions = sanitizeActions(parsed.actions, spec);
    const reply = sanitizeReply(parsed.reply || body.reply || '');
    return { ok: true, actions, reply, latencyMs, provider: body.provider || '', model: body.model || '' };
  } catch (e) {
    const rs = e && e.name === 'AbortError' ? 'timeout' : 'network';
    reportAiBlock(rs, 'AI 명령 도우미 연결 실패');
    return { ok: false, reason: rs, latencyMs: elapsed() };
  } finally {
    if (timer) clearTimeout(timer);
    if (activeCtrl === ctrl) activeCtrl = null;
  }
}
