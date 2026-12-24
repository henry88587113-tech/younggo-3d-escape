// 영고학원 3D 영어 방탈출 — 📝 문제 풀이만 (음성·미니게임 없이 영어 문제 집중 풀이)
import { t, esc, getLang, numUnit } from '../core/i18n.js';
import { openModal, closeModal, fmtTime } from '../core/ui.js';
import { generateRound, CATEGORY_KEYS } from '../data/quiz.js';
import { studyBackBoxHtml, missedLessonsHtml, resolveLessonKey } from '../data/study-links.js?v=20261224-userblock1';
import * as sfx from '../core/sfx.js';
import * as store from '../core/store.js';

export function mountQuizOnly(root, { room, onExit }) {
  const params = room || {};
  const level = params.level === 'inter' ? 'inter' : 'beginner';
  const count = Math.max(3, Math.min(12, Number(params.goal) || 10));
  const learner = params.learner || store.getSavedName() || '—';
  const roomCode = params.code || 'DEMO';

  let round = generateRound({ level, count, lang: getLang(), custom: store.listCustom(), seed: params.seed ?? null });
  const startedAt = Date.now();
  const state = { idx: 0, score: 0, correct: 0, total: 0, answers: [], phase: 'quiz', finished: false };
  let timerId = 0;
  let cancelled = false;
  let currentQ = round[0] || null;

  root.innerHTML = `
  <div class="quiz-only-page">
    <div class="play-top quiz-top">
      <button class="pt-btn" id="qz-back">${esc(t('play.leave'))}</button>
      <span class="pt-title">${esc(t('quiz.title'))}</span>
      <span class="pt-pill hide-sm">${esc(t('play.room'))} <b>${esc(roomCode)}</b></span>
      <span class="pt-pill hide-sm">👤 <b>${esc(learner)}</b></span>
      <span class="pt-pill">⭐ <b id="qz-score">0</b></span>
      <span class="pt-pill">⏱ <b id="qz-time">00:00</b></span>
      <span class="spacer"></span>
      <button class="pt-btn" id="qz-sound">${sfx.isMuted() ? '🔇' : '🔊'}</button>
    </div>
    <div class="qz-wrap">
      <div class="qz-head">
        <div>
          <h1>${esc(t('quiz.title'))}</h1>
          <p>${esc(t('quiz.sub'))}</p>
        </div>
        <span class="qz-chip ${level}">${esc(level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${esc(numUnit(count, 'create.stampsUnit'))}</span>
      </div>
      <div class="qz-progress-bar"><i id="qz-progress" style="width:0%"></i></div>
      <div id="qz-card"></div>
    </div>
  </div>`;

  const card = root.querySelector('#qz-card');

  function renderQuestion() {
    state.phase = 'quiz';
    const q = round[state.idx];
    currentQ = q || null;
    if (!q) { finish(); return; }
    const catName = CATEGORY_KEYS[q.cat] ? t(CATEGORY_KEYS[q.cat]) : q.cat;
    const showVal = String(q.show.value ?? '');
    const showHtml = q.show.type === 'swatch'
      ? `<div class="quiz-show"><span class="swatch" style="background:${esc(q.show.hex)}"></span>${esc(showVal)}</div>`
      : q.show.type === 'emoji'
        ? `<div class="quiz-show"><span style="font-size:46px">${esc(q.show.emoji || '')}</span><span class="quiz-show-val ${showVal.length > 18 ? 'sm' : ''}">${esc(showVal)}</span></div>`
        : `<div class="quiz-show" style="font-size:${showVal.length > 22 ? 22 : showVal.length > 12 ? 28 : 40}px">${esc(showVal)}</div>`;
    card.innerHTML = `
      <div class="qz-card">
        <div class="qz-card-head">
          <span class="pp-step">${esc(t('quiz.progress', { i: state.idx + 1, n: round.length }))}</span>
          <span class="quiz-cat">${esc(catName)}</span>
        </div>
        <div class="quiz-prompt" style="font-size:15px;margin-top:8px">${esc(q.promptText || t(q.promptKey))}</div>
        ${showHtml}
        <div class="quiz-opts qz-opts ${q.options.some((o) => String(o).length > 14) ? 'long' : ''}" id="qz-opts">
          ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}">${esc(o)}</button>`).join('')}
        </div>
        <div class="quiz-feedback" id="qz-fb"></div>
        <button class="btn btn-gold btn-big qz-next hidden" id="qz-next" style="width:100%;margin-top:10px"></button>
      </div>`;
    root.querySelector('#qz-progress').style.width = `${(state.idx / round.length) * 100}%`;
    const opts = card.querySelectorAll('.quiz-opt');
    opts.forEach((btn) => btn.addEventListener('click', () => answer(q, Number(btn.dataset.i), opts)));
    card.querySelector('#qz-next').addEventListener('click', next);
  }

  function answer(q, choice, opts) {
    if (state.phase !== 'quiz') return;
    state.phase = 'answered';
    const ok = choice === q.answer;
    state.total++;
    if (ok) { state.correct++; state.score += 10; }
    state.answers.push({ qid: q.id, cat: q.cat, correct: ok, lesson: resolveLessonKey(q, level) });
    const sc = root.querySelector('#qz-score');
    if (sc) sc.textContent = String(state.score);
    opts.forEach((b, i) => {
      b.disabled = true;
      if (i === q.answer) b.classList.add('correct');
      else if (i === choice) b.classList.add('wrong');
    });
    const fb = card.querySelector('#qz-fb');
    const nextBtn = card.querySelector('#qz-next');
    if (ok) { fb.textContent = t('play.quizCorrect'); fb.className = 'quiz-feedback ok'; sfx.sfxCorrect(); }
    else {
      fb.textContent = `${t('play.quizWrong')} ${t('play.quizWrong2')} → ${q.answerText || q.options[q.answer]}`;
      fb.className = 'quiz-feedback no'; sfx.sfxWrong();
      // 📖 오답 직행: 틀린 문제 바로 아래에 '다시 영고에서 공부하세요!' + 해당 영고 교재 링크 박스 (20261221-nav2)
      fb.insertAdjacentHTML('afterend', studyBackBoxHtml(q, level));
    }
    const last = state.idx >= round.length - 1;
    nextBtn.textContent = last ? t('quiz.finish') : t('play.quizNext');
    nextBtn.classList.remove('hidden');
  }

  function next() {
    if (state.phase !== 'answered') return;
    state.idx++;
    if (state.idx >= round.length) { finish(); return; }
    renderQuestion();
  }

  function finish() {
    if (state.finished) return;
    state.finished = true;
    state.phase = 'done';
    root.querySelector('#qz-progress').style.width = '100%';
    sfx.sfxFanfare();
    const endAt = Date.now();
    const durationMs = endAt - startedAt;
    const play = {
      id: 'p' + endAt.toString(36), roomCode, learner, level, place: 'quiz', mode: 'quiz', goal: round.length,
      stamps: state.correct, score: state.score, correct: state.correct, total: state.total,
      durationMs, completed: true, startedAt: new Date(startedAt).toISOString(), endedAt: new Date(endAt).toISOString(),
      answers: state.answers, missions: [], attempts: 0,
    };
    store.savePlay(play);
    showComplete(play);
  }

  function showComplete(play) {
    const cats = new Map();
    state.answers.forEach((a) => {
      if (!cats.has(a.cat)) cats.set(a.cat, { correct: 0, total: 0 });
      const c = cats.get(a.cat); c.total++; if (a.correct) c.correct++;
    });
    const rows = [...cats.entries()].map(([cat, c]) => ({ cat, pct: Math.round((c.correct / c.total) * 100), ...c }));
    const weak = rows.filter((r) => r.pct < 70).sort((a, b) => a.pct - b.pct);
    const strong = rows.filter((r) => r.pct >= 70).sort((a, b) => b.pct - a.pct);
    const acc = state.total ? Math.round((state.correct / state.total) * 100) : 0;
    openModal(`
      <div class="complete-modal">
        <button class="x" data-close>✕</button>
        <div class="big">🎉</div>
        <h2>${esc(t('quiz.completeTitle'))}</h2>
        <p>${esc(t('quiz.completeSub'))}</p>
        <div class="complete-stats">
          <div class="cstat"><b>${fmtTime(play.durationMs)}</b><span>${esc(t('play.completeTime'))}</span></div>
          <div class="cstat"><b>${play.score}</b><span>${esc(t('play.completeScore'))}</span></div>
          <div class="cstat"><b>${acc}%</b><span>${esc(t('play.completeAcc'))}</span></div>
        </div>
        <div class="cbars">
          <div style="font-weight:900;color:var(--navy);margin-top:6px">${esc(t('admin.weakTitle'))}</div>
          ${weak.length ? weak.map((r) => barRow(r)).join('') : `<div style="font-size:13px;color:#0c8a55;font-weight:800;margin-top:6px">${esc(t('play.completeNone'))}</div>`}
          ${strong.length ? `<div style="font-weight:900;color:var(--navy);margin-top:10px">${esc(t('admin.strongTitle'))}</div>${strong.slice(0, 3).map((r) => barRow(r, true)).join('')}` : ''}
        </div>
        ${missedLessonsHtml(state.answers, level)}
        <div class="row" style="justify-content:center">
          <button class="btn btn-gold" id="qz-again">${esc(t('play.again'))}</button>
          <a class="btn btn-white" href="#/admin">${esc(t('play.goAdmin'))}</a>
          <button class="btn btn-ghost" id="qz-home">${esc(t('play.goHome'))}</button>
        </div>
      </div>`, {
      onMount: () => {
        document.querySelector('#qz-again')?.addEventListener('click', () => { closeModal(); restart(); });
        document.querySelector('#qz-home')?.addEventListener('click', () => { closeModal(); leave(); });
      },
    });
  }
  function barRow(r, good) {
    const nm = CATEGORY_KEYS[r.cat] ? t(CATEGORY_KEYS[r.cat]) : r.cat;
    return `<div class="cbar-row"><span class="lb">${esc(nm)}</span><span class="bar"><i style="width:${r.pct}%;background:${good ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span>${r.pct}%</span></div>`;
  }

  function restart() {
    state.idx = 0; state.score = 0; state.correct = 0; state.total = 0; state.answers = [];
    state.phase = 'quiz'; state.finished = false;
    round = generateRound({ level, count, lang: getLang(), custom: store.listCustom() });
    root.querySelector('#qz-score').textContent = '0';
    renderQuestion();
  }

  function leave() {
    cancelled = true;
    clearInterval(timerId);
    if (onExit) onExit(); else location.hash = '#/';
  }

  root.querySelector('#qz-back').addEventListener('click', leave);
  root.querySelector('#qz-sound').addEventListener('click', (e) => {
    sfx.setMuted(!sfx.isMuted());
    e.currentTarget.textContent = sfx.isMuted() ? '🔇' : '🔊';
  });

  timerId = setInterval(() => {
    const el = root.querySelector('#qz-time');
    if (el) el.textContent = fmtTime(Date.now() - startedAt);
    if (Date.now() - startedAt > 1000 * 60 * 60) clearInterval(timerId);
  }, 500);

  renderQuestion();

  return {
    cleanup() { cancelled = true; clearInterval(timerId); },
    debug: { state, get question() { return currentQ; }, get round() { return round; } },
  };
}
