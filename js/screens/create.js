// 영고학원 3D 영어 방탈출 — 방 만들기 (구역 · 인원수 · 레벨 · 스탬프 목표 · 불빛 순서 가이드)
import { t, esc, numUnit } from '../core/i18n.js';
import { header, bindHeader, sourceButton, bindSource, footer } from './common.js';
import { PLACES } from '../data/places.js';
import * as store from '../core/store.js';
import { copyText, toast, siteBase } from '../core/ui.js';

export function mountCreate(root, { rerender }) {
  const base = siteBase();
  let step = 1;
  const cfg = {
    mode: 'escape',
    place: 'lobby',
    people: 'solo',
    teamCount: 4,
    level: localStorage.getItem('yg3d_level') === 'inter' ? 'inter' : 'beginner',
    goal: 10,
    name: store.getSavedName(),
  };

  root.innerHTML = `
  ${header('create')}
  <div class="wrap">
    <div class="pagehead">
      <h1>${esc(t('create.title'))}</h1>
      <p>${esc(t('create.sub'))}</p>
    </div>
    <div class="guide-bar" id="guide-bar">
      <span class="gb-title">💡 ${esc(t('create.guide'))}</span>
      <span class="gstep" data-s="1"><span class="dot">1</span>${esc(t('create.stepPlace'))}</span>
      <span class="gstep" data-s="2"><span class="dot">2</span>${esc(t('create.stepPeople'))}</span>
      <span class="gstep" data-s="3"><span class="dot">3</span>${esc(t('create.stepLevel'))}</span>
      <span class="gstep" data-s="4"><span class="dot">4</span>${esc(t('create.stepGoal'))}</span>
      <span class="gstep" data-s="5"><span class="dot">✓</span>${esc(t('create.stepMake'))}</span>
    </div>
    <div class="create-grid">
      <div id="create-steps">
        <section class="cstep on" data-cs="1">
          <h3><span class="n">1</span>${esc(t('create.s1'))}</h3>
          <div class="mode-label">${esc(t('create.modeLabel'))}</div>
          <div class="opt-grid two" id="opt-mode">
            <button class="opt on" data-mode="escape">${esc(t('create.modeEscape'))}<small>${esc(t('create.modeEscapeD'))}</small></button>
            <button class="opt" data-mode="quiz">${esc(t('create.modeQuiz'))}<small>${esc(t('create.modeQuizD'))}</small></button>
          </div>
          <div class="mode-label" style="margin-top:12px">${esc(t('create.modePlace'))}</div>
          <div class="opt-grid four" id="opt-place">
            ${PLACES.map((p) => `
              <button class="opt ${p.status !== 'live' ? 'preview-opt' : ''} ${p.id === cfg.place ? 'on' : ''}" data-place="${p.id}">
                <div class="opt-img" style="background-image:url('./${esc(p.img)}')"></div>
                ${p.emoji} ${esc(t(p.nameKey).replace(p.emoji + ' ', ''))}
                <small>${esc(p.status === 'live' ? t('home.live') : t('home.preview'))}</small>
              </button>`).join('')}
          </div>
        </section>

        <section class="cstep" data-cs="2">
          <h3><span class="n">2</span>${esc(t('create.s2'))}</h3>
          <div class="opt-grid two" id="opt-people">
            <button class="opt on" data-people="solo">${esc(t('create.peopleSolo'))}<small>${esc(t('create.peopleSoloD'))}</small></button>
            <button class="opt" data-people="duo">${esc(t('create.peopleDuo'))}<small>${esc(t('create.peopleDuoD'))}</small></button>
            <button class="opt" data-people="team">${esc(t('create.peopleTeam'))}<small>${esc(t('create.peopleTeamD'))}</small></button>
            <button class="opt" data-people="n">${esc(t('create.peopleN'))}<small>${esc(t('create.peopleND'))}</small></button>
          </div>
          <div class="field hidden" id="team-count-field">
            <label>${esc(t('create.teamCount'))}</label>
            <input type="number" id="team-count" min="2" max="40" value="4">
          </div>
        </section>

        <section class="cstep" data-cs="3">
          <h3><span class="n">3</span>${esc(t('create.s3'))}</h3>
          <div class="opt-grid two" id="opt-level">
            <button class="opt ${cfg.level === 'beginner' ? 'on' : ''}" data-level="beginner">${esc(t('level.beginner'))}<small>${esc(t('level.beginnerD'))}</small></button>
            <button class="opt ${cfg.level === 'inter' ? 'on' : ''}" data-level="inter">${esc(t('level.inter'))}<small>${esc(t('level.interD'))}</small></button>
          </div>
        </section>

        <section class="cstep" data-cs="4">
          <h3><span class="n">4</span>${esc(t('create.s4'))}</h3>
          <div class="opt-grid four" id="opt-goal">
            ${[5, 8, 10, 12].map((g) => `<button class="opt ${g === cfg.goal ? 'on' : ''}" data-goal="${g}">${esc(numUnit(g, 'create.stampsUnit'))}</button>`).join('')}
          </div>
          <div class="mission-hint" style="margin-top:10px">${esc(t('create.goalHint'))}</div>
          <div class="field">
            <label>${esc(t('create.nameLabel'))}</label>
            <input type="text" id="learner-name" maxlength="20" placeholder="${esc(t('create.namePh'))}" value="${esc(cfg.name)}">
          </div>
        </section>

        <div class="row" style="margin-top:6px">
          <button class="btn btn-gold btn-big" id="btn-make" style="flex:1">${esc(t('create.make'))}</button>
        </div>
        <div id="room-result"></div>
      </div>

      <aside class="summary-card">
        <h3>🧾 ${esc(t('create.summary'))}</h3>
        <div class="sum-row"><span>${esc(t('create.sumMode'))}</span><b id="sum-mode">${esc(t('create.modeEscape').split(' (')[0])}</b></div>
        <div class="sum-row"><span>${esc(t('create.sumPlace'))}</span><b id="sum-place">${esc(t('create.placeLive'))}</b></div>
        <div class="sum-row"><span>${esc(t('create.sumPeople'))}</span><b id="sum-people">${esc(t('create.peopleSolo'))}</b></div>
        <div class="sum-row"><span>${esc(t('create.sumLevel'))}</span><b id="sum-level">${esc(t('level.beginner'))}</b></div>
        <div class="sum-row"><span>${esc(t('create.sumGoal'))}</span><b id="sum-goal">${esc(numUnit(10, 'create.stampsUnit'))}</b></div>
        <div class="mission-hint" style="margin-top:12px">${esc(t('create.shareHint'))}</div>
      </aside>
    </div>
  </div>
  ${footer()}`;

  bindHeader(root, { rerender });
  bindSource(root);

  function paintGuide() {
    root.querySelectorAll('#guide-bar .gstep').forEach((el) => {
      const s = Number(el.dataset.s);
      el.classList.toggle('on', s === step);
      el.classList.toggle('done', s < step);
    });
    root.querySelectorAll('.cstep').forEach((el) => {
      const s = Number(el.dataset.cs);
      el.classList.toggle('on', s === step);
      el.classList.toggle('done', s < step);
      const h = el.querySelector('h3');
      if (h && s <= step) el.classList.add('cstep-open');
    });
  }
  function advanceTo(s) { step = Math.max(step, s); paintGuide(); }
  paintGuide();

  function paintSummary() {
    root.querySelector('#sum-mode').textContent = cfg.mode === 'quiz' ? t('create.modeQuiz').split(' (')[0] : t('create.modeEscape').split(' (')[0];
    root.querySelector('#sum-place').textContent = cfg.mode === 'quiz' ? t('quiz.titleShort') : t('create.placeLive');
    const peopleMap = { solo: 'create.peopleSolo', duo: 'create.peopleDuo', team: 'create.peopleTeam', n: 'create.peopleN' };
    root.querySelector('#sum-people').textContent = cfg.people === 'n' ? `${t('create.peopleN')} · ${cfg.teamCount}${t('common.people')}` : t(peopleMap[cfg.people]);
    root.querySelector('#sum-level').textContent = cfg.level === 'inter' ? t('level.inter') : t('level.beginner');
    root.querySelector('#sum-goal').textContent = numUnit(cfg.goal, 'create.stampsUnit');
  }
  paintSummary();

  root.querySelectorAll('#opt-mode .opt').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('#opt-mode .opt').forEach((x) => x.classList.toggle('on', x === b));
    cfg.mode = b.dataset.mode;
    root.querySelector('#opt-place').classList.toggle('hidden', cfg.mode === 'quiz');
    paintSummary();
  }));

  root.querySelectorAll('#opt-place .opt').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.place !== 'lobby') {
      toast(t('place.previewMsg'), 2600);
      return;
    }
    root.querySelectorAll('#opt-place .opt').forEach((x) => x.classList.toggle('on', x === b));
    cfg.place = b.dataset.place;
    advanceTo(2);
    paintSummary();
  }));

  root.querySelectorAll('#opt-people .opt').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('#opt-people .opt').forEach((x) => x.classList.toggle('on', x === b));
    cfg.people = b.dataset.people;
    root.querySelector('#team-count-field').classList.toggle('hidden', cfg.people !== 'n');
    advanceTo(3);
    paintSummary();
  }));
  root.querySelector('#team-count')?.addEventListener('input', (e) => {
    cfg.teamCount = Math.max(2, Math.min(40, Number(e.target.value) || 4));
    paintSummary();
  });

  root.querySelectorAll('#opt-level .opt').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('#opt-level .opt').forEach((x) => x.classList.toggle('on', x === b));
    cfg.level = b.dataset.level;
    localStorage.setItem('yg3d_level', cfg.level);
    advanceTo(4);
    paintSummary();
  }));

  root.querySelectorAll('#opt-goal .opt').forEach((b) => b.addEventListener('click', () => {
    root.querySelectorAll('#opt-goal .opt').forEach((x) => x.classList.toggle('on', x === b));
    cfg.goal = Number(b.dataset.goal);
    advanceTo(5);
    paintSummary();
  }));

  root.querySelector('#learner-name')?.addEventListener('input', (e) => { cfg.name = e.target.value; });

  root.querySelector('#btn-make').addEventListener('click', () => {
    const code = store.makeCode();
    const peopleLabel = cfg.people === 'n' ? `${cfg.teamCount}${t('common.people')}` : t({ solo: 'create.peopleSolo', duo: 'create.peopleDuo', team: 'create.peopleTeam' }[cfg.people]);
    const room = {
      code, mode: cfg.mode, place: cfg.mode === 'quiz' ? 'quiz' : cfg.place, people: cfg.people, teamCount: cfg.people === 'n' ? cfg.teamCount : null,
      peopleLabel, level: cfg.level, goal: cfg.goal, name: cfg.name || '', createdAt: new Date().toISOString(),
    };
    store.saveRoom(room);
    if (cfg.name) store.saveName(cfg.name);
    const link = `${base}#/play/${code}`;
    const box = root.querySelector('#room-result');
    box.innerHTML = `
      <div class="room-result">
        <div style="font-weight:900;color:var(--green);font-size:16px">${esc(t('create.made'))}</div>
        <div style="margin-top:6px;font-size:12.5px;color:var(--ink2);font-weight:800">${esc(t('create.roomCode'))}</div>
        <div class="room-code">${esc(code)}</div>
        <div style="font-size:12.5px;color:var(--ink2);font-weight:800;margin-top:4px">${esc(t('create.invite'))}</div>
        <div class="linkbox">
          <input id="room-link" readonly value="${esc(link)}">
          <button class="btn btn-sm btn-white" id="copy-link">${esc(t('create.copy'))}</button>
        </div>
        <div class="row">
          <a class="btn btn-green btn-big" href="#/play/${esc(code)}">${esc(t('create.goRoom'))}</a>
          <button class="btn btn-white" id="remake">${esc(t('create.remake'))}</button>
        </div>
        <div class="row" style="margin-top:6px">
          <button type="button" class="btn btn-sm btn-ghost" id="room-delete-now" data-testid="create-room-delete">${esc(t('create.deleteRoom'))}</button>
        </div>
        <div class="mission-hint" style="margin-top:10px">${esc(t('create.shareHint'))}</div>
      </div>`;
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
    root.querySelector('#copy-link').addEventListener('click', async () => {
      const ok = await copyText(link);
      toast(ok ? t('toast.copied') : link, 2200);
    });
    root.querySelector('#remake').addEventListener('click', () => { box.innerHTML = ''; step = 1; paintGuide(); });
    root.querySelector('#room-delete-now')?.addEventListener('click', () => {
      store.deleteRoom(code);
      box.innerHTML = '';
      step = 1;
      paintGuide();
      toast(t('toast.roomDeleted'));
    });
  });
}
