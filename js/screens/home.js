// 영고학원 3D 영어 방탈출 — 홈 (프리미엄 영어학원 3D 방탈출 로비)
import { t, esc, pick, numUnit } from '../core/i18n.js';
import { header, bindHeader, sourceButton, bindSource, footer, openHowTo } from './common.js';
import { PLACES } from '../data/places.js';
import { BEGINNER_ACTIONS, INTER_ACTIONS } from '../data/actions.js';
import { openModal, closeModal, toast } from '../core/ui.js';
import { wadizBannerHtml } from '../core/wadiz-banner.js';
import * as store from '../core/store.js';
import { readHabit, readLevel, streakInfo, dayStr } from '../core/verbs-habit.js?v=20261228-wave2';
import { STUDY_DASHBOARD_URL, SENTENCE_GUIDE_URL } from '../data/study-links.js?v=20261228-wave2';
import { loadSpeakHistory, currentStreak } from '../core/speak-core.js?v=20261228-wave2';
import { TIDY_CONF, TIDY_TOTAL_SETS } from '../data/tidy-data.js?v=20261228-wave2';
import { openLingo } from '../core/lingo-overlay.js?v=20261228-wave2';

export function mountHome(root, { rerender }) {
  const saved = localStorage.getItem('yg3d_level') === 'inter' ? 'inter' : 'beginner';
  // 🎬 동사 챌린지 홈 연동: 난이도를 골랐으면 [▶ 오늘 3분 시작]으로 바로 오늘의 미션으로, 🔥 스트릭도 보여 줍니다
  const vLv = readLevel();
  const vStreak = streakInfo(readHabit(), dayStr());
  const HOME_LEVEL_KEY = { 1: 'vb.level1Title', 2: 'vb.level2Title', 3: 'vb.level3Title' };

  root.innerHTML = `
  ${header('home')}
  <div class="wrap">
    <section class="hero">
      <div class="hero-bg" style="background-image:url('./assets/academy-hero.jpg')"></div>
      <div class="hero-shade"></div>
      <div class="hero-inner">
        <span class="hero-badge">${esc(t('home.badge'))}</span>
        <h1>${esc(t('home.t1'))}<br><span class="hl">${esc(t('home.t2'))}</span></h1>
        <p class="lead">${esc(t('home.lead'))}</p>
        <div class="hero-cta">
          <button class="btn btn-gold btn-big" id="home-start">${esc(t('home.ctaStart'))}</button>
          <button class="btn btn-white btn-big" id="home-quiz">${esc(t('home.ctaQuiz'))}</button>
          <a class="btn btn-white btn-big" href="#/create">${esc(t('home.ctaCreate'))}</a>
        </div>
        <div class="hero-more">
          <a class="btn btn-more btn-big" id="home-more" href="#/more">${esc(t('home.moreCta'))}</a>
        </div>
        <div class="hero-stats">
          <span>${esc(t('home.stat1'))}</span>
          <span>${esc(t('home.stat2'))}</span>
          <span>${esc(t('home.stat3'))}</span>
          <span>${esc(t('home.freeNote'))}</span>
        </div>
      </div>
      <div class="hero-scene-tags">
        <span>🏫 Reception Lobby</span><span>☕ Café Zone</span><span>✈️ Airport Zone</span><span>🎤 Speaking Booth</span>
      </div>
    </section>

    ${wadizBannerHtml({ testid: 'wadiz-banner-home', cls: 'wadiz-home' })}

    <section class="verb-entry td-entry" data-testid="tidy-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji td-entry-emoji" aria-hidden="true">🧹</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge" data-testid="tidy-new-badge">${esc(t('home.tidyBadge'))}</span>
        <h2>${esc(t('home.tidyTitle'))}</h2>
        <p>${esc(t('home.tidyDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">🍳 → 🏪 → 🧳 → 🏫 → 🛒 → 🏥 → ⏰</span>
          <span>${esc(t('home.tidyMeta'))}</span>
          <span id="home-tidy-progress" data-testid="tidy-home-progress"></span>
        </div>
      </div>
      <a class="btn btn-gold btn-big verb-entry-cta td-entry-cta" id="home-tidy" href="#/tidy" data-testid="tidy-entry-btn">${esc(t('home.tidyCta'))}</a>
    </section>
    <section class="section lingo-entry" data-testid="lingo-entry-section">
      <div class="sec-head">
        <div>
          <h2>🧩🌧️ 링고 매치 · 워드 레인 <span style="font-size:12px;color:#b45309;font-weight:900">NEW</span></h2>
          <p>바로 플레이 · 원어민 MP3 발음 · 🎵 BGM · 학습 이력 자동 합산 · Play now — Lingo Match &amp; Word Rain</p>
        </div>
      </div>
      <div class="lingo-grid">
        <button type="button" class="lingo-card" data-lingo="lingo-match" data-testid="lingo-open-match">
          <span class="lc-em" aria-hidden="true">🧩</span>
          <span class="lc-tx"><span class="lc-badge">NEW</span><b>🧩 링고 매치 · Lingo Match</b><small>타일 연결 단어 퍼즐 · 한국어/영어/한·영 · 4×4·6×4·6×6 · L1·L2·L3</small></span>
          <span class="lc-go">▶ 바로 플레이</span>
        </button>
        <button type="button" class="lingo-card rain" data-lingo="word-rain" data-testid="lingo-open-rain">
          <span class="lc-em" aria-hidden="true">🌧️</span>
          <span class="lc-tx"><span class="lc-badge">NEW</span><b>🌧️ 링고 클릭: 워드 레인 · Word Rain</b><small>낙하 단어 타이핑 &amp; 🎤 말하기 · 20단어면 스테이지 클리어</small></span>
          <span class="lc-go">▶ 바로 플레이</span>
        </button>
      </div>
    </section>



    <section class="section new-zones" data-testid="new-zones-section">
      <div class="sec-head">
        <div>
          <h2>${esc(t('home.newZonesTitle'))}</h2>
          <p>${esc(t('home.newZonesSub'))}</p>
        </div>
      </div>
      <div class="places-grid new-zones-grid">
        ${PLACES.filter((p) => p.newZone).map((p) => placeCard(p)).join('')}
      </div>
    </section>

    <section class="verb-entry ap-entry" data-testid="ap-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji ap-entry-emoji" aria-hidden="true">✈️</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge" data-testid="ap-new-badge">${esc(t('ap.homeBadge'))}</span>
        <h2>${esc(t('ap.homeTitle'))}</h2>
        <p>${esc(t('ap.homeDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">🧳 → 🔍 → 🛂 → 🛫 → 🛬</span>
          <span>${esc(t('ap.homeMeta'))}</span>
          <span id="home-airport-progress" data-testid="ap-home-progress"></span>
        </div>
      </div>
      <a class="btn btn-gold btn-big verb-entry-cta" id="home-airport" href="#/airport" data-testid="ap-entry-btn">${esc(t('ap.homeCta'))}</a>
    </section>

    <section class="verb-entry rs-entry" data-testid="rs-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji rs-entry-emoji" aria-hidden="true">🍽️</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge" data-testid="rs-new-badge">${esc(t('rs.homeBadge'))}</span>
        <h2>${esc(t('rs.homeTitle'))}</h2>
        <p>${esc(t('rs.homeDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">🛎️ → 📋 → 🥗 → 🍽️ → 🧾</span>
          <span>${esc(t('rs.homeMeta'))}</span>
          <span id="home-restaurant-progress" data-testid="rs-home-progress"></span>
        </div>
      </div>
      <a class="btn btn-gold btn-big verb-entry-cta" id="home-restaurant" href="#/restaurant" data-testid="rs-entry-btn">${esc(t('rs.homeCta'))}</a>
    </section>

    <section class="verb-entry sl-entry" data-testid="sl-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji sl-entry-emoji" aria-hidden="true">💇</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge" data-testid="sl-new-badge">${esc(t('sl.homeBadge'))}</span>
        <h2>${esc(t('sl.homeTitle'))}</h2>
        <p>${esc(t('sl.homeDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">🛎️ → ✂️ → 🫧 → 🎨 → 💳</span>
          <span>${esc(t('sl.homeMeta'))}</span>
          <span id="home-salon-progress" data-testid="sl-home-progress"></span>
        </div>
      </div>
      <a class="btn btn-gold btn-big verb-entry-cta" id="home-salon" href="#/salon" data-testid="sl-entry-btn">${esc(t('sl.homeCta'))}</a>
    </section>

    <section class="verb-entry sp-entry" data-testid="sp-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji sp-entry-emoji" aria-hidden="true">🎙️</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge">${esc(t('sp.homeBadge'))}</span>
        <h2>${esc(t('sp.homeTitle'))}</h2>
        <p>${esc(t('sp.homeDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">🎤 → 🗣️ → ✏️ → 📈</span>
          <span>${esc(t('sp.homeMeta'))}</span>
          <span id="home-speak-progress" data-testid="sp-home-progress"></span>
        </div>
      </div>
      <a class="btn btn-gold btn-big verb-entry-cta" id="home-speak" href="#/speak" data-testid="sp-entry-btn">${esc(t('sp.homeCta'))}</a>
    </section>

    <section class="verb-entry" data-testid="vb-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji" aria-hidden="true">🎬</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge">${esc(t('vb.homeBadge'))}</span>
        <h2>${esc(t('vb.homeTitle'))}</h2>
        <p>${esc(t('vb.homeDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">👀👂 → 👆 → 🧩 → 🎤</span>
          <span>${esc(t('vb.homeMeta'))}</span>
          <span id="home-verbs-progress"></span>
          <span id="home-verbs-streak" data-testid="vb-home-streak">${vStreak.streak > 0 ? esc(t('vb.streakN', { n: vStreak.streak })) : ''}</span>
          <span id="home-verbs-level" data-testid="vb-home-level">${vLv ? esc(t(HOME_LEVEL_KEY[vLv])) : ''}</span>
        </div>
      </div>
      <a class="btn btn-gold btn-big verb-entry-cta" id="home-verbs" href="${vLv ? '#/verbs?start=1' : '#/verbs'}" data-testid="vb-entry-btn">${esc(vLv ? t('vb.ctaToday') : t('vb.homeCta'))}</a>
    </section>

    <section class="verb-entry sc-entry" data-testid="sc-entry-section">
      <div class="verb-entry-glow" aria-hidden="true"></div>
      <span class="verb-entry-emoji sc-entry-emoji" aria-hidden="true">🧩</span>
      <div class="verb-entry-text">
        <span class="verb-entry-badge">${esc(t('sc.homeBadge'))}</span>
        <h2>${esc(t('sc.homeTitle'))}</h2>
        <p>${esc(t('sc.homeDesc'))}</p>
        <div class="verb-entry-meta">
          <span class="verb-entry-flow" aria-hidden="true">👆 → 🧱 → 🔊</span>
          <span>${esc(t('sc.homeMeta'))}</span>
          <span id="home-scramble-progress" data-testid="sc-home-progress"></span>
        </div>
      </div>
      <a class="btn btn-gold btn-big verb-entry-cta" id="home-scramble" href="#/scramble" data-testid="sc-entry-btn">${esc(t('sc.homeCta'))}</a>
    </section>

    <section class="study-links-row" data-testid="home-study-links">
      <a class="btn btn-white btn-big" id="home-study-history" data-testid="home-study-history" href="${esc(STUDY_DASHBOARD_URL)}" target="_blank" rel="noopener">${esc(t('study.historyBtn'))}</a>
      <a class="btn btn-white btn-big" id="home-sentence-guide" data-testid="home-sentence-guide" href="${esc(SENTENCE_GUIDE_URL)}" target="_blank" rel="noopener">${esc(t('study.sentenceGuideBtn'))}</a>
    </section>

    <section class="section">
      <div class="sec-head">
        <div>
          <h2>${esc(t('home.placesTitle'))}</h2>
          <p>${esc(t('home.placesSub'))}</p>
        </div>
        <div class="level-pills" id="home-level">
          <button data-lv="beginner" class="${saved === 'beginner' ? 'on' : ''}">${esc(t('level.beginner'))}</button>
          <button data-lv="inter" class="${saved === 'inter' ? 'on' : ''}">${esc(t('level.inter'))}</button>
        </div>
      </div>
      <div class="places-grid">
        ${PLACES.filter((p) => !p.newZone).map((p) => placeCard(p)).join('')}
      </div>
      <p class="places-note">${esc(t('home.placesNote'))}</p>
    </section>

    <section class="section">
      <div class="sec-head">
        <div>
          <h2>${esc(t('home.actionsTitle'))}</h2>
          <p>${esc(t('home.actionsSub'))}</p>
        </div>
      </div>
      <div class="actions-strip" id="home-actions"></div>
    </section>

    <section class="section">
      <div class="feat-grid">
        <div class="feat">
          <div class="fi">🧠</div>
          <h3>${esc(t('home.smartTitle'))}</h3>
          <ul>
            <li><b>${esc(t('home.smart1t'))}</b> ${esc(t('home.smart1d'))}</li>
            <li><b>${esc(t('home.smart2t'))}</b> ${esc(t('home.smart2d'))}</li>
            <li><b>${esc(t('home.smart3t'))}</b> ${esc(t('home.smart3d'))}</li>
          </ul>
        </div>
        <div class="feat">
          <div class="fi">🎤</div>
          <h3>${esc(t('play.avatarDoing'))}</h3>
          <p>${esc(t('how.s2d'))}</p>
          <div style="margin-top:12px"><button class="btn btn-white" id="home-how">${esc(t('home.ctaHow'))}</button></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="sec-head"><div><h2>${esc(t('home.howTitle'))}</h2></div></div>
      <div class="steps4">
        ${[1, 2, 3, 4].map((i) => `
          <div class="stepcard">
            <div class="num">${i}</div>
            <b>${esc(t(`home.how${i}t`))}</b>
            <span>${esc(t(`home.how${i}d`))}</span>
          </div>`).join('')}
      </div>
    </section>
  </div>
  ${footer()}
  <div id="home-rooms"></div>`;

  bindHeader(root, { rerender });
  bindSource(root);

  let level = saved;
  root.querySelectorAll('#home-level button').forEach((b) => b.addEventListener('click', () => {
    level = b.dataset.lv;
    localStorage.setItem('yg3d_level', level);
    root.querySelectorAll('#home-level button').forEach((x) => x.classList.toggle('on', x.dataset.lv === level));
    renderActions();
  }));

  function renderActions() {
    const list = level === 'inter' ? INTER_ACTIONS : BEGINNER_ACTIONS;
    const el = root.querySelector('#home-actions');
    el.innerHTML = list.map((a) => `
      <div class="act-tile">
        <div class="em">${a.emoji}</div>
        <b>${esc(a.en)}</b>
        <span>${esc(pick(a.tr))}</span>
      </div>`).join('');
  }
  renderActions();

  // ✈️ 영어 공항 3D 미로 — 최고 점수가 있으면 홈 카드에 🏆 배지
  try {
    const ab = JSON.parse(localStorage.getItem('yg3d_airport_best_v1') || 'null');
    const asel = root.querySelector('#home-airport-progress');
    if (asel && ab && Number(ab.score) > 0) asel.textContent = t('ap.best', { score: ab.score });
  } catch (_) {}

  // 🍽️ 영어 레스토랑 3D 미로 — 최고 점수가 있으면 홈 카드에 🏆 배지
  try {
    const rb = JSON.parse(localStorage.getItem('yg3d_restaurant_best_v1') || 'null');
    const rsel = root.querySelector('#home-restaurant-progress');
    if (rsel && rb && Number(rb.score) > 0) rsel.textContent = t('rs.best', { score: rb.score });
  } catch (_) {}

  // 💇 영어 헤어샵 3D 미로 — 최고 점수가 있으면 홈 카드에 🏆 배지
  try {
    const sb = JSON.parse(localStorage.getItem('yg3d_salon_best_v1') || 'null');
    const sel = root.querySelector('#home-salon-progress');
    if (sel && sb && Number(sb.score) > 0) sel.textContent = t('sl.best', { score: sb.score });
  } catch (_) {}

  // 🎙️ 한영 입트임 — 말하기 이력이 있으면 홈 카드에 🔥 스트릭 또는 💬 대화 수 배지
  try {
    const sh = loadSpeakHistory();
    const st = currentStreak(sh);
    const sel = root.querySelector('#home-speak-progress');
    if (sel) {
      if (st > 0) sel.textContent = t('vb.streakN', { n: st });
      else if (sh.conversations > 0) sel.textContent = `💬 ${sh.conversations}`;
    }
  } catch (_) {}

  // 🧹 싹 정리 단어 퍼즐 — 완료한 세트가 있으면 홈 입구 카드에 🏆 배지
  try {
    const tdDone = JSON.parse(localStorage.getItem(TIDY_CONF.progressKey) || '{}') || {};
    const n = Object.keys(tdDone).filter((k) => tdDone[k]).length;
    const tdp = root.querySelector('#home-tidy-progress');
    if (tdp && n > 0) tdp.textContent = t('home.tidyDone', { n: Math.min(n, TIDY_TOTAL_SETS) });
  } catch (_) {}

  root.querySelector('#home-start').addEventListener('click', () => startDemo(level));
  root.querySelectorAll('[data-lingo]').forEach((b) => b.addEventListener('click', () => { try { openLingo(b.dataset.lingo); } catch (_) {} }));
  root.querySelector('#home-quiz').addEventListener('click', () => startQuizOnly(level));
  root.querySelector('#home-how').addEventListener('click', openHowTo);

  // 🧩 영어 문장 나열 — 완료한 레벨이 있으면 홈 카드에 🏆 배지
  try {
    const sp = JSON.parse(localStorage.getItem('yg3d_scramble_progress_v1') || '{}') || {};
    const clearedLv = Object.keys(sp.levelDone || {}).length;
    const spel = root.querySelector('#home-scramble-progress');
    if (spel && clearedLv > 0) spel.textContent = `🏆 ${clearedLv}`;
  } catch (_) {}

  // 🎬 영어 동사 액션 챌린지 — 이미 깬 팩이 있으면 홈 카드에 🏆 배지
  try {
    const vp = JSON.parse(localStorage.getItem('yg3d_verbs_progress_v1') || '{}') || {};
    const cleared = Math.max(Object.keys(vp.completed || {}).length, Math.max(0, (Number(vp.unlocked) || 1) - 1));
    const pel = root.querySelector('#home-verbs-progress');
    if (pel && cleared > 0) pel.textContent = `🏆 ${cleared}`;
  } catch (_) {}

  // 장소(구역) 카드
  root.querySelectorAll('[data-place]').forEach((btn) => btn.addEventListener('click', () => {
    const id = btn.dataset.place;
    const p = PLACES.find((x) => x.id === id);
    if (p.status === 'live') {
      if (p.route) { location.hash = p.route; return; }
      startDemo(level); return;
    }
    openModal(`
      <button class="x" data-close>✕</button>
      <h3>${esc(t(p.nameKey))}</h3>
      <p style="margin-top:6px;font-weight:800;color:var(--gold-d)">${esc(t('place.previewTitle'))}</p>
      <p style="margin-top:4px">${esc(t(p.descKey))}</p>
      <div style="border-radius:18px;overflow:hidden;margin-top:12px;box-shadow:var(--shadow2)">
        <img src="./${esc(p.img)}" alt="" style="width:100%;display:block">
      </div>
      <p style="margin-top:10px;font-size:13px">${esc(t('place.previewMsg'))}</p>
      <div class="row">
        <button class="btn btn-gold" id="pv-go">${esc(t('place.previewGo'))}</button>
        <button class="btn btn-white" data-close>${esc(t('common.close'))}</button>
      </div>`, {
      wide: true,
      onMount: () => document.querySelector('#pv-go')?.addEventListener('click', () => { closeModal(); startDemo(level, p.id); }),
    });
  }));

  function startDemo(lv, place = 'lobby') {
    const code = store.makeCode();
    const room = { code, place, mode: 'escape', people: 'solo', peopleLabel: t('create.peopleSolo'), level: lv, goal: 10, name: '', createdAt: new Date().toISOString() };
    store.saveRoom(room);
    location.hash = `#/play/${code}`;
  }

  // 📝 문제 풀이만 — 음성·미니게임 없이 영어 문제만 집중 풀이
  function startQuizOnly(lv) {
    const code = store.makeCode();
    const room = { code, place: 'quiz', mode: 'quiz', people: 'solo', peopleLabel: t('create.peopleSolo'), level: lv, goal: 10, name: '', createdAt: new Date().toISOString() };
    store.saveRoom(room);
    location.hash = `#/play/${code}`;
  }

  // 내가 만든 방 (있으면) — 자동 생성된 임시 방까지 여기서 🗑 삭제 · 🧹 방 정리(전체 삭제) 가능
  //  (2026-12-28 Wave 2: 외부 감사 제보 "자동 생성된 임시 방 삭제 버튼 부재" 수리)
  function renderRooms() {
    const box = root.querySelector('#home-rooms');
    if (!box) return;
    const rooms = store.listRooms();
    if (!rooms.length) { box.innerHTML = ''; return; }
    box.innerHTML = `<div class="wrap"><section class="section" data-testid="home-rooms-section"><div class="sec-head"><div><h2>${esc(t('create.myRooms'))}</h2></div><button type="button" class="btn btn-sm btn-white" id="rooms-clear" data-testid="rooms-clear">${esc(t('create.clearRooms'))}</button></div>
      <div class="card">${rooms.slice(0, 6).map((r) => `
        <div class="room-card" data-testid="home-room-${esc(r.code)}">
          <span class="code">${esc(r.code)}</span>
          <span class="rmeta">${esc(r.mode === 'quiz' ? t('quiz.titleShort') : t('place.lobby'))} · ${esc(r.level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${esc(numUnit(r.goal, 'create.stampsUnit'))}</span>
          <a class="btn btn-sm btn-gold" href="#/play/${esc(r.code)}">${esc(t('home.enter'))}</a>
          <button type="button" class="btn btn-sm btn-ghost" data-del-room="${esc(r.code)}" data-testid="room-delete-${esc(r.code)}" aria-label="${esc(t('create.deleteRoom'))}">${esc(t('create.deleteRoom'))}</button>
        </div>`).join('')}</div></section></div>`;
    const confirmDelete = (code) => {
      openModal(
        `<button class="x" data-close>✕</button>
         <h3>${esc(t('create.deleteRoom'))}</h3>
         <p style="margin-top:6px">${esc(code ? t('create.deleteConfirm') : t('create.deleteAllConfirm'))}</p>
         ${code ? `<div class="room-code" style="margin-top:8px">${esc(code)}</div>` : ''}
         <div class="row" style="margin-top:12px">
           <button type="button" class="btn btn-gold" id="room-del-yes" data-testid="room-delete-confirm">${esc(t('create.deleteYes'))}</button>
           <button type="button" class="btn btn-white" data-close>${esc(t('create.deleteNo'))}</button>
         </div>`,
        {
          onMount: (m) => m.querySelector('#room-del-yes')?.addEventListener('click', () => {
            if (code) store.deleteRoom(code);
            else store.listRooms().forEach((r) => store.deleteRoom(r.code));
            closeModal();
            toast(t('toast.roomDeleted'));
            renderRooms();
          }),
        }
      );
    };
    box.querySelectorAll('[data-del-room]').forEach((b) => b.addEventListener('click', () => confirmDelete(b.dataset.delRoom)));
    box.querySelector('#rooms-clear')?.addEventListener('click', () => confirmDelete(''));
  }
  renderRooms();
}

function placeCard(p) {
  const isLive = p.status === 'live';
  const statusChip = isLive
    ? `<span class="chip live">${esc(t('home.live'))}</span>`
    : `<span class="chip preview">${esc(t('home.preview'))}</span>`;
  const newChip = p.isNew ? `<span class="chip new">${esc(t('home.new'))}</span>` : '';
  const go = isLive ? t('home.enter') : t('home.previewBtn');
  const scenes = isLive && (p.scenes || []).length
    ? `<div class="pc-scenes">${p.scenes.map((s) => `<span>${esc(t(s))}</span>`).join('')}</div>`
    : '';
  return `
    <button class="place-card ${p.status}" data-place="${p.id}" data-testid="place-${p.id}">
      <div class="ph" style="background-image:url('./${esc(p.img)}')"></div>
      <div class="shade"></div>
      <div class="pc-top">${newChip}${statusChip}</div>
      <div class="pc-body">
        <h3>${esc(t(p.nameKey))}</h3>
        <p>${esc(t(p.descKey))}</p>
        ${scenes}
        <span class="pc-go">${esc(go)}</span>
      </div>
    </button>`;
}
