// 영고학원 3D — 🎙️ 한영 입트임 (한국어·영어 말하기 훈련 · #/speak)
//   (말문클릭 3D '한영 입트임'의 영어 쌍둥이 화면 — 같은 구조 · 7개국어 · ₩0)
//
// · 무료 AI 대화: 기존 무료 younggo-voice-api /api/tutor (canonical) — 비난 없이 한 번만 바른 표현으로 교정 + 짧은 1문장 질문 (1~2문장 이내)
// · 음성: younggo-voice-api /api/tts 성우 음성 → 실패 시 브라우저 speechSynthesis 자동 폴백 (js/core/tts.js · neural-tts.js)
// · 연습 언어: 기본 English (영고학원 특성상 영어 우선) · 원탭 🇺🇸 English / 🇰🇷 한국어 (yg3d_speak_lang_v1 기억)
// · 초보자 기본 속도: 0.8x · 원탭 순환 0.8x → 1.0x → 0.75x → 0.8x (yg3d_speak_rate_v1 기억)
// · 말하기 성장 이력 카드 (핵심): localStorage yg3d_speak_history_v1 — 누적 대화 횟수 · 내가 말한 문장 수 · 오늘 말한 수 · 연속 말하기 일수(스트릭)
//     + AI가 고쳐 준 표현 복습 노트 (최근 20건: 내가 한 말 → 자연스러운 표현 + 🔊 0.75x 다시 듣기)
//     + 📚 내 공부 이력 (영고) · 📤 친구에게 공유하기 (?from=share#/speak) · 🚗 운전·산책할 땐 단독 앱 (drive-tikitaka)
// · 3D 무대: 제자리 Chibi 아바타 (WebGL 실패 시 2D 폴백) · 🎤 말하기(SpeechRecognition) + 키보드 입력 둘 다 지원
// · 기존 화면·게임(#/verbs · #/scramble · 방탈출)은 건드리지 않습니다.
import { t, esc } from '../core/i18n.js';
import { header, bindHeader, footer, bindSource } from './common.js';
import { createEngine, THREE } from '../three/engine.js';
import { createAvatar, AVATAR_LOOKS } from '../three/avatar.js?v=20261228-lingo1';
import { speak, stopSpeak } from '../core/tts.js?v=20261228-lingo1';
import * as sfx from '../core/sfx.js';
import * as bgm from '../core/bgm.js?v=20261228-lingo1';
import { initialSuggestions, pickSuggestions } from '../core/speak-suggest.js?v=20261228-lingo1';
import { readLookPref } from '../core/verbs-habit.js?v=20261228-lingo1';
import {
  focusIdsFromQuery, loadFocusVerbs, buildFocusStarter, buildFocusSeed, focusWordList,
} from '../core/loop-focus.js?v=20261228-lingo1';
import { STUDY_DASHBOARD_URL } from '../data/study-links.js?v=20261228-lingo1';
import { toast, copyText, siteBase } from '../core/ui.js';
import {
  SPEAK_HISTORY_KEY, SPEAK_DEFAULT_RATE,
  loadSpeakHistory, saveSpeakHistory, clearSpeakHistory, currentStreak, recordSpeakTurn,
  loadSpeakRate, saveSpeakRate, rateLabel, nextRate,
  loadSpeakLang, saveSpeakLang,
  callSpeakTutor,
} from '../core/speak-core.js?v=20261228-lingo1';

// 운전·산책할 땐 단독 앱 (쌍둥이) — 유입 추적 ?from=younggo3d
export const DRIVE_TIKITAKA_URL = 'https://henry88587113-tech.github.io/drive-tikitaka/?from=younggo3d';

// 말하기 콘텐츠(연습 언어의 실제 대화 문장 — UI 언어와 무관)
const GREET = {
  en: "Hi! I'm Ava, your English speaking buddy. What did you do today?",
  ko: '안녕하세요! 저는 하늘 쌤이에요. 오늘 뭐 했어요? 편하게 이야기해 봐요.',
};
const STARTERS = {
  en: ['I went to school today.', 'I like pizza.', 'I am happy today.'],
  ko: ['오늘 학교에 갔어요.', '저는 피자를 좋아해요.', '오늘 기분이 좋아요.'],
};

export function shareSpeakUrl(base) {
  const b = String(base || '').replace(/[?#].*$/, '');
  return `${b}?from=share#/speak`;
}

function cleanForDisplay(s) {
  return String(s || '').replace(/\s+/g, ' ').trim().slice(0, 240);
}

// =====================================================================
// 화면
// =====================================================================
export function mountSpeak(root, { rerender, query = {} } = {}) {
  let cancelled = false;
  let engine = null, avatar = null;
  let recog = null;
  let timers = [];
  let confettiTimer = 0;
  let turnSeq = 0;     // 늦게 도착한 옛 응답 무시
  let speakSeq = 0;

  const state = {
    lang: loadSpeakLang(),          // 'en' 기본 (영고학원 3D)
    rate: loadSpeakRate(),          // 0.8 기본
    history: loadSpeakHistory(),
    messages: [],
    busy: false,
    listening: false,
    look: readLookPref() || 'sky',
    // 🎯 20261222-loop1: 오늘의 3분 완료 → '오늘 N동사로 AI랑 1분 대화' (?focus=put_on,...)
    focusOn: false,
    focusIds: [],
    focusVerbs: [],
    focusWords: [],
    focusOpening: false,
    // 💬 '이렇게 말해 봐요' 보기 3개 — 매 턴 AI 질문·주제에 맞춰 새로 바뀜
    suggest: initialSuggestions(loadSpeakLang()),
    suggestTurn: 0,
  };
  let ttsHold = null; // 🎵 BGM 덕킹(3.5%) 해제 함수 — 성우 TTS/듣기 재생 중에만 유지
  function releaseBgmTts() { if (ttsHold) { const r = ttsHold; ttsHold = null; try { r(); } catch (_) {} } }
  function stopAllTts() { try { stopSpeak(); } catch (_) {} releaseBgmTts(); }
  const initFocusIds = focusIdsFromQuery(query);
  state.messages = initFocusIds.length
    ? [{ role: 'sys', text: t('sp.focusOpening'), opening: true }]
    : [{ role: 'ai', text: GREET[state.lang], lang: state.lang, greet: true }];
  function greetingFor(lang) {
    if (state.focusOn && state.focusVerbs.length) {
      const line = buildFocusStarter(state.focusVerbs, lang);
      if (line) return line;
    }
    return GREET[lang];
  }

  function later(fn, ms) {
    const id = setTimeout(() => { if (!cancelled) fn(); }, ms);
    timers.push(id);
    return id;
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; if (confettiTimer) { clearTimeout(confettiTimer); confettiTimer = 0; } }

  function fromShare() {
    try {
      return new URLSearchParams(location.search).get('from') === 'share' || String(query.from || '') === 'share';
    } catch (_) { return false; }
  }

  // ---------- 첫 골격 ----------
  root.innerHTML = `
  ${header('speak')}
  <div class="wrap sp-wrap">
    <div class="sp-top" data-testid="sp-top">
      <a class="vb-exit sp-back" href="#/" data-testid="sp-back">${esc(t('vb.backHome'))}</a>
      <div class="sp-titlebox">
        <span class="sp-badge">${esc(t('sp.badge'))}</span>
        <h1>${esc(t('sp.title'))}</h1>
      </div>
    </div>
    ${fromShare() ? `<p class="sp-from-share" data-testid="sp-from-share">${esc(t('sp.fromShare'))}</p>` : ''}
    <div class="sp-controls" data-testid="sp-controls">
      <div class="sp-seg" role="group" aria-label="${esc(t('sp.langAria'))}">
        <button type="button" class="sp-seg-btn ${state.lang === 'en' ? 'on' : ''}" data-lang="en" id="sp-lang-en" data-testid="sp-lang-en" aria-pressed="${state.lang === 'en'}">${esc(t('sp.lang.en'))}</button>
        <button type="button" class="sp-seg-btn ${state.lang === 'ko' ? 'on' : ''}" data-lang="ko" id="sp-lang-ko" data-testid="sp-lang-ko" aria-pressed="${state.lang === 'ko'}">${esc(t('sp.lang.ko'))}</button>
      </div>
      <button type="button" class="sp-rate-btn" id="sp-rate" data-testid="sp-rate" data-rate="${state.rate}" aria-label="${esc(t('sp.rateAria'))}" title="${esc(t('sp.rateAria'))}">${esc(t('sp.rateBtn', { r: rateLabel(state.rate) }))}</button>
      <button type="button" class="sp-new-btn" id="sp-new" data-testid="sp-new">${esc(t('sp.newChat'))}</button>
    </div>
    <div class="sp-focus" id="sp-focus" data-testid="sp-focus" hidden></div>
    <div class="vb-grid sp-grid">
      <div class="vb-stage-col">
        <div class="vb-stage sp-stage" id="sp-stage" data-testid="sp-stage">
          <div class="vb-fallback" id="sp-fallback" hidden><span class="vb-fallback-emoji" id="sp-fallback-emoji" aria-hidden="true">🎙️</span></div>
          <div class="vb-confetti" id="sp-confetti" aria-hidden="true"></div>
          <div class="sp-stage-status" id="sp-stage-status" data-testid="sp-stage-status" aria-live="polite"></div>
        </div>
        <div class="sp-growth" id="sp-growth" data-testid="sp-growth">
          <div class="sp-card-head">
            <h2>${esc(t('sp.growthTitle'))}</h2>
          </div>
          <div class="sp-stats" data-testid="sp-stats">
            <div class="sp-stat"><span>${esc(t('sp.statTurns'))}</span><b id="sp-stat-turns" data-testid="sp-stat-turns">0</b></div>
            <div class="sp-stat"><span>${esc(t('sp.statSentences'))}</span><b id="sp-stat-sentences" data-testid="sp-stat-sentences">0</b></div>
            <div class="sp-stat"><span>${esc(t('sp.statToday'))}</span><b id="sp-stat-today" data-testid="sp-stat-today">0</b></div>
            <div class="sp-stat"><span>${esc(t('sp.statStreak'))}</span><b><span id="sp-stat-streak" data-testid="sp-stat-streak">0</span><small class="sp-stat-unit">${esc(t('sp.unitDays'))}</small></b></div>
          </div>
          <p class="sp-save-note" data-testid="sp-save-note">${esc(t('sp.saveNote'))}</p>
        </div>
      </div>
      <div class="vb-side-col">
        <div class="vb-panel sp-panel" id="sp-panel" data-testid="sp-panel">
          <div class="sp-chat" id="sp-chat" data-testid="sp-chat" aria-live="polite"></div>
          <div class="sp-chips-wrap" data-testid="sp-chips-wrap">
            <span class="sp-chips-title">${esc(t('sp.chipsTitle'))}</span>
            <div class="sp-chips" id="sp-chips" data-testid="sp-chips"></div>
          </div>
          <div class="sp-mic-row">
            <button type="button" class="vb-big-btn sp-mic-btn" id="sp-mic" data-testid="sp-mic" aria-pressed="false">${esc(t('sp.mic'))}</button>
          </div>
          <form class="sp-input-row" id="sp-form" data-testid="sp-form" autocomplete="off">
            <input class="sp-input" id="sp-input" data-testid="sp-input" type="text" inputmode="text" maxlength="240" placeholder="${esc(t('sp.inputPh'))}" aria-label="${esc(t('sp.inputPh'))}">
            <button type="submit" class="sp-send-btn" id="sp-send" data-testid="sp-send">${esc(t('sp.send'))}</button>
          </form>
          <div class="vb-status sp-status" id="sp-status" data-testid="sp-status" aria-live="polite"></div>
        </div>
        <div class="study-links-row sp-links" data-testid="sp-links">
          <a class="btn btn-white btn-big" id="sp-history" data-testid="sp-history" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener">${esc(t('study.historyBtn'))}</a>
          <button type="button" class="btn btn-gold btn-big" id="sp-share" data-testid="sp-share">${esc(t('vb.share'))}</button>
        </div>
        <a class="sp-drive-link" id="sp-drive" data-testid="sp-drive" href="${esc(DRIVE_TIKITAKA_URL)}" target="_blank" rel="noopener">${esc(t('sp.driveLink'))}</a>
        <div class="sp-review" id="sp-review" data-testid="sp-review">
          <div class="sp-card-head">
            <h2>${esc(t('sp.reviewTitle'))}</h2>
            <span class="sp-review-sub">${esc(t('sp.reviewSub'))}</span>
          </div>
          <div class="sp-notes" id="sp-notes" data-testid="sp-notes"></div>
        </div>
      </div>
    </div>
  </div>
  ${footer()}`;

  bindHeader(root, { rerender });
  bindSource(root);

  // ---------- 도우미 ----------
  function setStatus(text, cls) {
    const el = root.querySelector('#sp-status');
    if (!el) return;
    el.textContent = text || '';
    el.className = 'vb-status sp-status' + (cls ? ' ' + cls : '');
  }
  function setStageStatus(text) {
    const el = root.querySelector('#sp-stage-status');
    if (!el) return;
    el.textContent = text || '';
    el.hidden = !text;
  }
  function setAvatarMood(m) {
    if (avatar) { try { avatar.setMood(m); } catch (_) {} return; }
    const em = root.querySelector('#sp-fallback-emoji');
    if (em) em.textContent = m === 'happy' ? '😊' : m === 'oops' ? '🤔' : '🎙️';
  }
  function burstConfetti() {
    const el = root.querySelector('#sp-confetti');
    if (!el) return;
    const colors = ['#a78bfa', '#7c3aed', '#f472b6', '#ffcf5a', '#38bdf8', '#34d399'];
    el.innerHTML = '';
    for (let i = 0; i < 24; i++) {
      const s = document.createElement('i');
      s.style.left = `${Math.random() * 100}%`;
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = `${Math.random() * 0.35}s`;
      s.style.setProperty('--vb-x', `${(Math.random() * 2 - 1) * 90}px`);
      el.appendChild(s);
    }
    if (confettiTimer) clearTimeout(confettiTimer);
    confettiTimer = setTimeout(() => { confettiTimer = 0; if (!cancelled) el.innerHTML = ''; }, 2300);
  }

  // =========================================================
  // 3D 무대 (제자리 Chibi 아바타 · WebGL 실패 시 2D 폴백)
  // =========================================================
  function disposeStage() {
    try { if (avatar) avatar.stop(); } catch (_) {}
    avatar = null;
    try { if (engine) engine.dispose(); } catch (_) {}
    engine = null;
    root.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
  }
  function buildStage() {
    const stage = root.querySelector('#sp-stage');
    if (!stage) return;
    stage.querySelectorAll('.vb-canvas-host').forEach((n) => n.remove());
    stage.classList.remove('vb-2d');
    const host = document.createElement('div');
    host.className = 'vb-canvas-host';
    stage.prepend(host);
    try {
      engine = createEngine(host);
      engine.scene.background = new THREE.Color('#f5f0ff');
      if (engine.scene.fog) engine.scene.fog.color.set('#ede4ff');
      engine.camera.fov = 38;
      engine.camera.updateProjectionMatrix();
      engine.camera.position.set(0, 1.0, 3.15);
      engine.camera.lookAt(0, 0.8, 0);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(1.42, 48), new THREE.MeshStandardMaterial({ color: '#d6c8ff', roughness: 0.85 }));
      floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.position.y = 0.002;
      engine.scene.add(floor);
      const ring = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.56, 48), new THREE.MeshBasicMaterial({ color: '#7c3aed', side: THREE.DoubleSide }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005;
      engine.scene.add(ring);
      const spark = new THREE.PointLight('#ffffff', 10, 9, 2);
      spark.position.set(0, 2.3, 2.3);
      engine.scene.add(spark);
      const lk = (state.look && AVATAR_LOOKS.some((l) => l.id === state.look)) ? state.look : 'sky';
      avatar = createAvatar({ look: lk });
      avatar.root.position.set(0, 0, 0);
      avatar.root.rotation.y = 0;
      engine.scene.add(avatar.root);
      engine.onUpdate((dt, tm) => { if (avatar) avatar.update(dt, tm); });
      root.querySelector('#sp-fallback')?.setAttribute('hidden', '');
      stage.classList.add('has-3d');
    } catch (e) {
      console.warn('[speak] WebGL unavailable — 2D fallback', e && e.message);
      engine = null; avatar = null;
      host.remove();
      stage.classList.add('vb-2d');
      const fb = root.querySelector('#sp-fallback');
      if (fb) fb.hidden = false;
    }
  }

  // =========================================================
  // 말하기 성장 이력 카드 + 복습 노트
  // =========================================================
  function renderStats() {
    const h = state.history;
    const set = (id, v) => { const el = root.querySelector('#' + id); if (el) el.textContent = String(v); };
    set('sp-stat-turns', h.conversations || 0);
    set('sp-stat-sentences', h.sentences || 0);
    set('sp-stat-today', h.todayCount || 0);
    set('sp-stat-streak', currentStreak(h));
  }

  function renderReview() {
    const box = root.querySelector('#sp-notes');
    if (!box) return;
    const notes = state.history.notes || [];
    box.dataset.count = String(notes.length);
    if (!notes.length) {
      box.innerHTML = `<p class="sp-review-empty" data-testid="sp-review-empty">${esc(t('sp.reviewEmpty'))}</p>`;
      return;
    }
    box.innerHTML = notes.map((n, i) => `
      <div class="sp-note" data-testid="sp-note">
        <div class="sp-note-lines">
          <span class="sp-note-said"><b class="sp-note-tag">${esc(t('sp.said'))}</b> ${esc(n.said)}</span>
          <span class="sp-note-arrow" aria-hidden="true">→</span>
          <span class="sp-note-fixed"><b class="sp-note-tag fix">${esc(t('sp.fixed'))}</b> ${esc(n.natural)}</span>
        </div>
        <button type="button" class="sp-note-btn" data-testid="sp-note-play" data-note-idx="${i}">${esc(t('sp.listenAgain'))}</button>
      </div>`).join('');
  }

  // =========================================================
  // 말풍선 · 추천 문장
  // =========================================================
  function renderChips() {
    const box = root.querySelector('#sp-chips');
    if (!box) return;
    const list = (Array.isArray(state.suggest) && state.suggest.length) ? state.suggest : initialSuggestions(state.lang);
    box.dataset.turn = String(state.suggestTurn || 0);
    box.innerHTML = list.map((s, i) => `<button type="button" class="sp-chip" data-testid="sp-chip" data-chip="${i}">${esc(s)}</button>`).join('');
  }
  // 💬 이번 턴 AI 질문·주제에 맞춰 보기 3개를 새로 고른다 (AI chips 1순위 → 주제 키워드 폴백 → said/직전 3개 제외)
  function applySuggest(aiText, aiChips, said) {
    const prev = Array.isArray(state.suggest) ? state.suggest : [];
    state.suggestTurn = (state.suggestTurn || 0) + 1;
    state.suggest = pickSuggestions({ aiText, aiChips, lang: state.lang, said: said || '', prev, turn: state.suggestTurn });
    renderChips();
  }

  function renderMessages() {
    const chat = root.querySelector('#sp-chat');
    if (!chat) return;
    chat.innerHTML = state.messages.map((m, i) => {
      if (m.role === 'me') {
        return `<div class="sp-bubble me" data-testid="sp-bubble-me"><span class="sp-who">${esc(t('sp.you'))}</span><p class="sp-text">${esc(m.text)}</p></div>`;
      }
      if (m.role === 'corr') {
        return `<div class="sp-bubble corr" data-testid="sp-bubble-corr">
          <div class="sp-corr-head">${esc(t('sp.correctionTitle'))}</div>
          <div class="sp-corr-row"><span class="sp-corr-tag">${esc(t('sp.said'))}</span><span class="sp-corr-said">${esc(m.said)}</span></div>
          <div class="sp-corr-row"><span class="sp-corr-tag fix">${esc(t('sp.fixed'))}</span><span class="sp-corr-natural">${esc(m.natural)}</span></div>
          <button type="button" class="sp-replay sp-corr-play" data-play-idx="${i}" data-testid="sp-corr-play">${esc(t('sp.listenAgain'))}</button>
        </div>`;
      }
      if (m.role === 'sys') {
        return `<div class="sp-bubble sys" data-testid="sp-bubble-sys">${esc(m.text)}</div>`;
      }
      return `<div class="sp-bubble ai" data-testid="sp-bubble-ai">
        <span class="sp-who">🗣️ AI</span>
        <p class="sp-text">${esc(m.text)}</p>
        <button type="button" class="sp-replay" data-play-idx="${i}" data-testid="sp-replay">${esc(t('sp.replay'))}</button>
      </div>`;
    }).join('');
    try { chat.scrollTop = chat.scrollHeight; } catch (_) {}
  }

  function updateMicUi() {
    const btn = root.querySelector('#sp-mic');
    if (btn) {
      btn.textContent = state.listening ? t('sp.listening') : t('sp.mic');
      btn.classList.toggle('is-listening', state.listening);
      btn.setAttribute('aria-pressed', String(state.listening));
      btn.disabled = state.busy;
    }
    const send = root.querySelector('#sp-send');
    if (send) send.disabled = state.busy;
  }

  // =========================================================
  // 소리 (성우 TTS → 실패 시 speechSynthesis 폴백은 neural-tts 내부 처리)
  // =========================================================
  function speakLine(text, lang, rate) {
    const clean = cleanForDisplay(text);
    if (!clean) return;
    const my = ++speakSeq;
    setStageStatus(t('sp.speaking'));
    setStatus(t('sp.speaking'));
    // 🎵 성우 TTS/듣기 재생 중에는 BGM 을 3.5% 로 부드럽게 낮춘다 (끝나면 복귀)
    releaseBgmTts();
    let rel = null;
    try { rel = bgm.holdTts(Math.min(30000, 1500 + clean.length * 400)); ttsHold = rel; } catch (_) { rel = null; }
    const doneHold = () => { if (rel && ttsHold === rel) ttsHold = null; if (rel) { try { rel(); } catch (_) {} } };
    try {
      const started = speak(clean, {
        lang: lang === 'ko' ? 'ko' : 'en',
        rate: Number(rate) || state.rate,
        onEnd: () => {
          doneHold();
          if (cancelled || my !== speakSeq) return;
          setStageStatus(t('sp.focusHint'));
          if (!state.busy && !state.listening) setStatus('');
        },
        onError: () => {
          doneHold();
          if (cancelled || my !== speakSeq) return;
          setStageStatus(t('sp.focusHint'));
          if (!state.busy && !state.listening) setStatus('');
        },
      });
      if (started === false) doneHold();
    } catch (_) {
      doneHold();
      setStageStatus(t('sp.focusHint'));
    }
  }

  // =========================================================
  // 🎤 마이크 (SpeechRecognition)
  // =========================================================
  function getSR() {
    return (typeof window !== 'undefined') && (window.SpeechRecognition || window.webkitSpeechRecognition || null);
  }
  function stopRecog() {
    const r = recog; recog = null;
    state.listening = false;
    if (r) {
      try { r.onstart = null; r.onresult = null; r.onerror = null; r.onend = null; if (r.abort) r.abort(); else if (r.stop) r.stop(); } catch (_) {}
    }
    try { bgm.setMicActive(false); } catch (_) {} // 🎵 마이크 끝 → BGM 복귀
    updateMicUi();
  }
  function startListening() {
    if (state.busy) return;
    const SR = getSR();
    if (!SR) {
      setStatus(t('sp.noMic'), 'no');
      toast(t('sp.noMic'), 2600);
      return;
    }
    try { stopAllTts(); } catch (_) {}
    stopRecog();
    let rec;
    try { rec = new SR(); } catch (_) { setStatus(t('sp.micErr'), 'no'); return; }
    recog = rec;
    rec.lang = state.lang === 'ko' ? 'ko-KR' : 'en-US';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    let finalText = '';
    let interim = '';
    rec.onstart = () => {
      if (recog !== rec) return;
      state.listening = true;
      try { bgm.setMicActive(true); } catch (_) {} // 🎵 마이크 음성 인식 중 → BGM 0%
      updateMicUi();
      setStatus(t('sp.listening'));
      setStageStatus(t('sp.listening'));
      setAvatarMood('happy');
      try { sfx.sfxTap(); } catch (_) {}
    };
    rec.onresult = (e) => {
      if (recog !== rec) return;
      interim = '';
      try {
        for (let i = e.resultIndex; i < e.results.length; i += 1) {
          const r = e.results[i];
          const txt = (r[0] && r[0].transcript) || '';
          if (r.isFinal) finalText = (finalText ? finalText + ' ' : '') + txt.trim();
          else interim += txt;
        }
      } catch (_) {}
      const shown = (finalText || interim).trim();
      if (shown) {
        setStatus(t('sp.heard', { s: shown }));
        const inp = root.querySelector('#sp-input');
        if (inp && !finalText) inp.value = shown;
      }
    };
    rec.onerror = (ev) => {
      if (recog !== rec) return;
      try { bgm.setMicActive(false); } catch (_) {}
      const code = ev && ev.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') setStatus(t('sp.micDenied'), 'no');
      else if (code === 'no-speech') setStatus(t('sp.micNoSpeech'), 'no');
      else if (code !== 'aborted') setStatus(t('sp.micErr'), 'no');
      setAvatarMood('oops');
      if (code !== 'aborted') toast(code === 'no-speech' ? t('sp.micNoSpeech') : t('sp.micErr'), 2400);
    };
    rec.onend = () => {
      if (recog !== rec) return;
      recog = null;
      const said = (finalText || interim || '').trim();
      state.listening = false;
      try { bgm.setMicActive(false); } catch (_) {} // 🎵 마이크 끝 → BGM 복귀
      updateMicUi();
      if (said) {
        const inp = root.querySelector('#sp-input');
        if (inp) inp.value = '';
        submitTurn(said);
      } else {
        setStageStatus(t('sp.focusHint'));
        setAvatarMood('idle');
      }
    };
    try { rec.start(); } catch (_) {
      recog = null; state.listening = false; updateMicUi();
      setStatus(t('sp.micErr'), 'no');
    }
  }
  function toggleMic() {
    if (state.busy) return;
    if (state.listening) {
      stopRecog();
      setStatus(t('sp.focusHint'));
      setStageStatus(t('sp.focusHint'));
      setAvatarMood('idle');
    } else {
      startListening();
    }
  }

  // =========================================================
  // 한 턴: 내 말 → 무료 AI(/api/tutor) → 교정 · 복습 노트 · 성장 이력 적립
  // =========================================================
  async function submitTurn(raw) {
    const said = cleanForDisplay(raw);
    if (!said || state.busy) return;
    const seq = ++turnSeq;
    const lang = state.lang;
    state.busy = true;
    state.messages.push({ role: 'me', text: said });
    state.messages.push({ role: 'sys', text: t('sp.thinking'), thinking: true });
    renderMessages();
    updateMicUi();
    setStatus(t('sp.thinking'));
    setStageStatus(t('sp.thinking'));
    setAvatarMood('idle');

    const convo = state.messages
      .filter((m) => (m.role === 'ai' || m.role === 'me'))
      .slice(-12)
      .map((m) => ({ role: m.role === 'ai' ? 'assistant' : 'user', content: m.text }));

    const result = await callSpeakTutor({ lang, messages: convo });
    if (cancelled || seq !== turnSeq) return;   // 언어 변경 · 새 대화 · 화면 이탈로 무효화된 응답

    state.messages = state.messages.filter((m) => !m.thinking);
    state.busy = false;

    if (result && result.ok) {
      const line = result.line || result.reply || result.natural || '';
      state.messages.push({ role: 'ai', text: line, lang });
      if (result.natural) {
        state.messages.push({ role: 'corr', said, natural: result.natural, tip: result.tip || '', lang });
      }
      // 💬 방금 AI 질문·주제에 맞춰 보기 3개를 새로 고른다
      applySuggest(line, result.suggestions, said);
      const rec = recordSpeakTurn(state.history, { said, natural: result.natural || '', tip: result.tip || '', lang });
      state.history = rec.history;
      saveSpeakHistory(state.history);
      renderStats();
      renderReview();
      renderMessages();
      updateMicUi();
      if (result.natural) {
        setAvatarMood('happy');
        burstConfetti();
        try { sfx.sfxCorrect(); } catch (_) {}
      }
      speakLine(line, lang, state.rate);
    } else {
      const failLine = t('sp.tutorFail');
      state.messages.push({ role: 'ai', text: failLine, lang });
      applySuggest(failLine, null, said);
      const rec = recordSpeakTurn(state.history, { said, natural: '', lang });
      state.history = rec.history;
      saveSpeakHistory(state.history);
      renderStats();
      renderReview();
      renderMessages();
      updateMicUi();
      setAvatarMood('oops');
      setStatus(failLine, 'no');
      speakLine(failLine, lang, state.rate);
    }
  }

  // =========================================================
  // 설정: 언어 · 속도 · 새 대화
  // =========================================================
  function setLang(lang) {
    const v = saveSpeakLang(lang);
    if (v === state.lang) return;
    turnSeq += 1;
    stopRecog();
    try { stopAllTts(); } catch (_) {}
    state.lang = v;
    state.busy = false;
    state.focusOpening = false;
    root.querySelectorAll('.sp-seg-btn').forEach((b) => {
      const on = b.dataset.lang === v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
    state.messages = [{ role: 'ai', text: greetingFor(v), lang: v, greet: true }];
    state.suggest = initialSuggestions(v);
    state.suggestTurn = 0;
    renderChips();
    renderMessages();
    updateMicUi();
    setStageStatus(t('sp.focusHint'));
    setAvatarMood('idle');
    setStatus(t('sp.langSet', { l: t(v === 'ko' ? 'sp.lang.ko' : 'sp.lang.en') }), 'ok');
    later(() => { if (!state.busy && !state.listening) setStatus(''); }, 1500);
    try { sfx.sfxTap(); } catch (_) {}
  }

  function setRate(rate) {
    const v = saveSpeakRate(rate);
    state.rate = v;
    const btn = root.querySelector('#sp-rate');
    if (btn) {
      btn.dataset.rate = String(v);
      btn.textContent = t('sp.rateBtn', { r: rateLabel(v) });
    }
    setStatus(t('sp.rateSet', { r: rateLabel(v) }), 'ok');
    later(() => { if (!state.busy && !state.listening) setStatus(''); }, 1500);
    try { sfx.sfxTap(); } catch (_) {}
  }

  function newChat(announce = true) {
    turnSeq += 1;
    stopRecog();
    try { stopAllTts(); } catch (_) {}
    state.busy = false;
    state.focusOpening = false;
    state.messages = [{ role: 'ai', text: greetingFor(state.lang), lang: state.lang, greet: true }];
    state.suggest = initialSuggestions(state.lang);
    state.suggestTurn = 0;
    renderChips();
    renderMessages();
    updateMicUi();
    setStageStatus(t('sp.focusHint'));
    setAvatarMood('idle');
    if (announce) setStatus('');
    try { sfx.sfxTap(); } catch (_) {}
  }

  // =========================================================
  // 📤 친구에게 공유하기 (?from=share#/speak 유입 추적)
  // =========================================================
  async function shareSpeak() {
    const base = siteBase();
    const url = shareSpeakUrl(base);
    const title = t('sp.shareTitle');
    const text = t('sp.shareText', { turns: state.history.conversations || 0, url });
    try { sfx.sfxTap(); } catch (_) {}
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const copied = await copyText(text);
    toast(copied ? t('vb.shareCopied') : url, copied ? 2600 : 4000);
  }

  // ---------- 이벤트 연결 ----------
  root.querySelectorAll('.sp-seg-btn').forEach((b) => b.addEventListener('click', () => setLang(b.dataset.lang)));
  root.querySelector('#sp-rate')?.addEventListener('click', () => setRate(nextRate(state.rate)));
  root.querySelector('#sp-new')?.addEventListener('click', () => newChat());
  root.querySelector('#sp-mic')?.addEventListener('click', toggleMic);
  root.querySelector('#sp-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const inp = root.querySelector('#sp-input');
    const v = (inp?.value || '').trim();
    if (inp) inp.value = '';
    if (v) submitTurn(v);
  });
  root.querySelector('#sp-chips')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-chip]');
    if (!b) return;
    const list = (Array.isArray(state.suggest) && state.suggest.length) ? state.suggest : initialSuggestions(state.lang);
    const text = list[Number(b.dataset.chip)];
    if (text) { try { sfx.sfxTap(); } catch (_) {} submitTurn(text); }
  });
  root.querySelector('#sp-chat')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-play-idx]');
    if (!b) return;
    const m = state.messages[Number(b.dataset.playIdx)];
    if (!m) return;
    try { sfx.sfxTap(); } catch (_) {}
    if (m.role === 'corr') speakLine(m.natural, m.lang || state.lang, 0.75);
    else if (m.role === 'ai') speakLine(m.text, m.lang || state.lang, state.rate);
  });
  root.querySelector('#sp-notes')?.addEventListener('click', (e) => {
    const b = e.target.closest('.sp-note-btn');
    if (!b) return;
    const n = (state.history.notes || [])[Number(b.dataset.noteIdx)];
    if (!n) return;
    try { sfx.sfxTap(); } catch (_) {}
    speakLine(n.natural, n.lang || state.lang, 0.75);
  });
  root.querySelector('#sp-share')?.addEventListener('click', () => shareSpeak());

  // ---------- 🎯 오늘 배운 동사 포커스 바 · 첫 질문 (무료 /api/tutor + 로컬 폴백) ----------
  function renderFocusBar() {
    const box = root.querySelector('#sp-focus');
    if (!box) return;
    if (!state.focusOn || !state.focusVerbs.length) { box.hidden = true; box.innerHTML = ''; return; }
    box.hidden = false;
    box.innerHTML = `
      <div class="sp-focus-head"><b>${esc(t('sp.focusBanner'))}</b><span>${esc(t('vb.chipsHint'))}</span></div>
      <div class="sp-focus-chips">
        ${state.focusVerbs.map((v) => {
          const w = (v.tenses && v.tenses.present && v.tenses.present.en) || v.en || String(v.id).replace(/_/g, ' ');
          return `<button type="button" class="sp-focus-chip" data-focus-vid="${esc(v.id)}" data-testid="sp-focus-chip-${esc(v.id)}" aria-label="${esc(t('sp.focusChipAria', { w }))}">${esc(v.emoji || '🎯')} ${esc(w)}</button>`;
        }).join('')}
      </div>`;
    box.querySelectorAll('.sp-focus-chip').forEach((b) => b.addEventListener('click', () => {
      const v = state.focusVerbs.find((x) => x.id === b.dataset.focusVid);
      if (!v) return;
      try { sfx.sfxTap(); } catch (_) {}
      speakLine((v.tenses && v.tenses.present && v.tenses.present.en) || v.en || '', 'en', state.rate);
    }));
  }

  async function startFocusOpening() {
    if (!initFocusIds.length) return;
    let verbs = [];
    try { verbs = await loadFocusVerbs(initFocusIds); } catch (_) { verbs = []; }
    if (cancelled) return;
    if (!verbs.length) {
      // 알 수 없는 focus — 평소 첫 인사로 조용히 폴백
      if (state.focusOpening) return;
      state.messages = [{ role: 'ai', text: GREET[state.lang], lang: state.lang, greet: true }];
      renderMessages(); renderFocusBar();
      setStageStatus(t('sp.focusHint'));
      return;
    }
    state.focusOn = true;
    state.focusIds = verbs.map((v) => v.id);
    state.focusVerbs = verbs;
    state.focusWords = focusWordList(verbs);
    const seq = ++turnSeq;
    const lang = state.lang;
    state.focusOpening = true;
    state.busy = true;
    renderFocusBar(); updateMicUi();
    state.messages = [{ role: 'sys', text: t('sp.focusOpening'), opening: true }];
    renderMessages(); setStageStatus(t('sp.focusOpening')); setAvatarMood('idle');
    const localLine = buildFocusStarter(verbs, lang);
    const seed = buildFocusSeed(verbs, lang);
    let result = null;
    try {
      result = await callSpeakTutor({ lang, messages: [{ role: 'user', content: seed }], focusWords: state.focusWords, timeoutMs: 5000 });
    } catch (_) { result = null; }
    if (cancelled || seq !== turnSeq) return;
    state.focusOpening = false;
    state.busy = false;
    const aiLine = (result && result.ok && (result.line || result.reply)) ? String(result.line || result.reply).trim() : '';
    const line = aiLine || localLine;
    state.messages = [{ role: 'ai', text: line, lang, focus: true, localFallback: !aiLine }];
    applySuggest(line, result && result.suggestions, '');
    renderMessages(); updateMicUi();
    setStageStatus(t('sp.focusHint'));
    setAvatarMood('happy');
    speakLine(line, lang, state.rate);
  }

  // ---------- 첫 렌더 ----------
  buildStage();
  renderChips();
  renderMessages();
  renderStats();
  renderReview();
  updateMicUi();
  setStageStatus(initFocusIds.length ? t('sp.focusOpening') : t('sp.focusHint'));
  if (initFocusIds.length) startFocusOpening();
  try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) {}

  // ---------- QA·개발용 훅 ----------
  window.__ygSpeak = {
    get state() { return state; },
    get history() { return state.history; },
    get avatar() { return avatar; },
    get engine() { return engine; },
    get listening() { return state.listening; },
    get focus() { return { on: state.focusOn, ids: state.focusIds, words: state.focusWords, opening: state.focusOpening }; },
    chips() { return (state.suggest || []).slice(); },
    send(text) { return submitTurn(text); },
    setLang, setRate, newChat, share: shareSpeak,
    resetHistory() {
      clearSpeakHistory();
      state.history = loadSpeakHistory();
      renderStats(); renderReview();
    },
  };

  // ---------- 정리 ----------
  return () => {
    cancelled = true;
    clearTimers();
    stopRecog();
    try { stopAllTts(); } catch (_) {}
    releaseBgmTts();
    disposeStage();
    try { delete window.__ygSpeak; } catch (_) { window.__ygSpeak = null; }
  };
}
