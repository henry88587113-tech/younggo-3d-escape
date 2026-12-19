// 영고학원 3D 영어 방탈출 — 원장님 전용 학습 분석 관리자 (학습 분석 · 브랜딩 데모 · 연구 근거 · 문제은행 · 방 관리 · 엑셀)
import { t, esc, getLang } from '../core/i18n.js';
import { header, bindHeader, sourceButton, bindSource, footer } from './common.js';
import * as store from '../core/store.js';
import { openModal, toast, fmtDate, fmtDur, fmtTime } from '../core/ui.js';
import { exportExcel } from '../core/excel.js';
import { bankSummary, randomCheck, allQuestions, generateRound, CATEGORY_KEYS } from '../data/quiz.js';

function catName(cat) { return CATEGORY_KEYS[cat] ? t(CATEGORY_KEYS[cat]) : cat; }

export function mountAdmin(root, { rerender }) {
  let tab = localStorage.getItem('yg3d_admin_tab') || 'dash';
  const checkState = { result: null };

  root.innerHTML = `
  ${header('admin')}
  <div class="wrap admin-wrap">
    <div class="pagehead admin-hero">
      <span class="ah-badge">🏫 YOUNGGO ACADEMY · DIRECTOR ANALYTICS</span>
      <h1>${esc(t('admin.title'))}</h1>
      <p>${esc(t('admin.sub'))}</p>
      <div id="admin-demo-strip"></div>
    </div>
    <div class="guide-bar" id="admin-guide">
      <span class="gb-title">💡 ${esc(t('admin.guide'))}</span>
      <span class="gstep on" data-t="dash"><span class="dot">1</span>${esc(t('admin.tabDash'))}</span>
      <span class="gstep" data-t="students"><span class="dot">2</span>${esc(t('admin.tabStudents'))}</span>
      <span class="gstep" data-t="log"><span class="dot">3</span>${esc(t('admin.tabLog'))}</span>
      <span class="gstep" data-t="bank"><span class="dot">4</span>${esc(t('admin.tabBank'))}</span>
      <span class="gstep" data-t="rooms"><span class="dot">5</span>${esc(t('admin.tabRooms'))}</span>
    </div>
    <div class="admin-tabs">
      <button data-tab="dash" class="on">${esc(t('admin.tabDash'))}</button>
      <button data-tab="students">${esc(t('admin.tabStudents'))}</button>
      <button data-tab="log">${esc(t('admin.tabLog'))}</button>
      <button data-tab="bank">${esc(t('admin.tabBank'))}</button>
      <button data-tab="rooms">${esc(t('admin.tabRooms'))}</button>
    </div>
    <div id="admin-body"></div>
  </div>
  ${sourceButton()}
  ${footer()}`;

  bindHeader(root, { rerender });
  bindSource(root);

  root.querySelectorAll('.admin-tabs button').forEach((b) => b.addEventListener('click', () => {
    tab = b.dataset.tab;
    localStorage.setItem('yg3d_admin_tab', tab);
    paint();
  }));
  // 불빛 순서 가이드 칩을 눌러도 해당 탭으로 바로 이동
  root.querySelectorAll('#admin-guide .gstep').forEach((el) => el.addEventListener('click', () => {
    tab = el.dataset.t;
    localStorage.setItem('yg3d_admin_tab', tab);
    paint();
  }));

  function paint() {
    paintDemoStrip();
    root.querySelectorAll('.admin-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    root.querySelectorAll('#admin-guide .gstep').forEach((el) => {
      const order = ['dash', 'students', 'log', 'bank', 'rooms'];
      const a = order.indexOf(tab), b2 = order.indexOf(el.dataset.t);
      el.classList.toggle('on', el.dataset.t === tab);
      el.classList.toggle('done', b2 < a);
    });
    const body = root.querySelector('#admin-body');
    if (tab === 'dash') body.innerHTML = dashHtml();
    else if (tab === 'students') body.innerHTML = studentsHtml();
    else if (tab === 'log') body.innerHTML = logHtml();
    else if (tab === 'bank') body.innerHTML = bankHtml();
    else body.innerHTML = roomsHtml();
    bindBody(body);
  }

  const stats = () => store.computeStats();

  function paintDemoStrip() {
    const el = root.querySelector('#admin-demo-strip');
    if (!el) return;
    const on = store.isDemoOn();
    el.className = 'demo-strip ' + (on ? 'on' : 'off');
    el.innerHTML = `<span class="demo-badge">🧪 ${esc(t('admin.demoBadge'))}</span>
      <span class="demo-note">${esc(on ? t('admin.demoNote') : t('admin.demoOffNote'))}</span>
      <button class="btn btn-sm ${on ? 'btn-white' : 'btn-gold'}" id="demo-toggle">${esc(on ? t('admin.demoReset') : t('admin.demoReload'))}</button>`;
    el.querySelector('#demo-toggle').addEventListener('click', () => {
      const next = !store.isDemoOn();
      store.setDemoOn(next);
      toast(next ? t('admin.demoReloadDone') : t('admin.demoResetDone'));
      paint();
    });
  }

  function weekChartHtml(plays) {
    const days = [];
    const now = new Date();
    for (let d = 6; d >= 0; d--) {
      const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - d);
      days.push({ key: dt.toDateString(), label: `${dt.getMonth() + 1}/${dt.getDate()}`, count: 0, ms: 0 });
    }
    const map = new Map(days.map((x) => [x.key, x]));
    plays.forEach((p) => {
      const t0 = new Date(p.endedAt || p.startedAt || 0);
      const x = map.get(t0.toDateString());
      if (x) { x.count++; x.ms += p.durationMs || 0; }
    });
    const max = Math.max(1, ...days.map((x) => x.count));
    const totalN = days.reduce((s, x) => s + x.count, 0);
    const totalM = Math.round(days.reduce((s, x) => s + x.ms, 0) / 60000);
    return `<div class="week-chart">${days.map((x) => `<div class="wc-col"><span class="wc-val">${x.count || ''}</span><span class="wc-bar"><i style="height:${x.count ? Math.max(8, Math.round((x.count / max) * 100)) : 2}%"></i></span><span class="wc-day">${x.label}</span></div>`).join('')}</div>
      <div class="wc-total">${esc(t('admin.weekTotal', { n: totalN, m: totalM }))}</div>`;
  }

  function kpis(s) {
    return `<div class="kpis">
      <div class="kpi"><div class="kl">👩‍🎓 ${esc(t('admin.kpiStudents'))}</div><div class="kv">${s.learners}</div><div class="ks">${esc(t('common.people'))}</div></div>
      <div class="kpi"><div class="kl">🎮 ${esc(t('admin.kpiPlays'))}</div><div class="kv">${s.playsCount}</div><div class="ks">${esc(t('admin.colPlays'))}</div></div>
      <div class="kpi"><div class="kl">⏱ ${esc(t('admin.kpiTime'))}</div><div class="kv">${Math.round(s.ms / 60000)}<span style="font-size:13px">${esc(t('common.min'))}</span></div><div class="ks">${esc(fmtTime(s.ms))}</div></div>
      <div class="kpi"><div class="kl">🎯 ${esc(t('admin.kpiAcc'))}</div><div class="kv">${s.acc}%</div><div class="ks">${s.totalCorrect}/${s.totalQuestions}</div></div>
      <div class="kpi"><div class="kl">🚪 ${esc(t('admin.kpiRate'))}</div><div class="kv">${s.completionRate}%</div><div class="ks">${s.completed}/${s.playsCount}</div></div>
      <div class="kpi"><div class="kl">🎟️ ${esc(t('admin.kpiStamp'))}</div><div class="kv">${s.stampRate}%</div><div class="ks">${esc(t('admin.colStamps'))}</div></div>
    </div>`;
  }

  function brandHtml() {
    return `<div class="card brand-card">
      <h3>${esc(t('admin.brandTitle'))}<span style="margin-left:auto"><button class="btn btn-sm btn-gold" id="brand-preview">${esc(t('admin.brandDemoBtn'))}</button></span></h3>
      <p>${esc(t('admin.brandSub'))}</p>
      <div class="brand-swap">
        <span class="bchip before">${esc(t('admin.brandBefore'))}</span>
        <span class="barrow">→</span>
        <span class="bchip after">${esc(t('admin.brandAfter'))}</span>
      </div>
    </div>`;
  }

  function researchHtml() {
    const rows = [
      { label: t('admin.researchStudies'), pct: 100, val: '93' },
      { label: t('admin.researchGrade'), pct: 70, val: '70%' },
      { label: t('admin.researchDynamics'), pct: Math.round((33 / 93) * 100), val: '33' },
      { label: t('admin.researchAnxiety'), pct: Math.round((10 / 14) * 100), val: '10 / 14' },
    ];
    return `<div class="card research-card">
      <h3>${esc(t('admin.researchTitle'))}</h3>
      <p class="rsub">${esc(t('admin.researchSub'))}</p>
      <div class="rbar-list">
        ${rows.map((r) => `<div class="rbar-row">
          <span class="rl">${esc(r.label)}</span>
          <span class="rbar"><i style="width:${r.pct}%"></i></span>
          <span class="rv">${esc(r.val)}</span>
        </div>`).join('')}
      </div>
      <div class="research-disc">${esc(t('admin.researchDisc'))}</div>
      <div class="research-foot">
        <a class="btn btn-sm btn-white" href="https://doi.org/10.1016/j.compedu.2020.103818" target="_blank" rel="noopener">${esc(t('admin.researchDoi'))}</a>
        <span class="research-cite">Wang, A. I., &amp; Tahir, R. (2020). The effect of using Kahoot! for learning – A literature review. Computers &amp; Education, 149, 103818.</span>
      </div>
    </div>`;
  }

  function dashHtml() {
    const s = stats();
    if (!s.playsCount) return `${kpis(s)}${brandHtml()}${researchHtml()}<div class="card" style="margin-top:14px;text-align:center;padding:34px 16px">
      <div style="font-size:44px">🏫</div>
      <h3 style="justify-content:center;margin-top:8px">${esc(t('admin.noData'))}</h3>
      <div class="row" style="justify-content:center"><a class="btn btn-gold" href="#/">${esc(t('home.ctaStart'))}</a></div></div>`;
    const weak = s.cats.filter((c) => c.pct < 70);
    const strong = s.cats.filter((c) => c.pct >= 85);
    return `
      ${kpis(s)}
      ${brandHtml()}
      <div class="dash-2col">
        <div class="card">
          <h3>${esc(t('admin.catTitle'))} <span class="sub">${esc(t('admin.correct'))} / ${esc(t('admin.wrong'))}</span>
            <span style="margin-left:auto"><button class="btn btn-sm btn-green" id="dl-excel">${esc(t('admin.excel'))}</button></span>
          </h3>
          <div class="cat-bars">
            ${s.cats.map((c) => `
              <div class="cat-row">
                <span class="nm">${esc(catName(c.cat))}</span>
                <span class="bar"><i style="width:${c.pct}%;background:${c.pct >= 85 ? 'linear-gradient(90deg,#52dfa1,#16a566)' : c.pct >= 70 ? 'linear-gradient(90deg,#ffd76a,#f5a524)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span>
                <span class="pc">${c.pct}%</span>
              </div>`).join('')}
          </div>
          <div class="legend"><span><i style="background:#16a566"></i>85%+</span><span><i style="background:#f5a524"></i>70~84%</span><span><i style="background:#e8453c"></i>&lt;70% ${esc(t('admin.weakOfStudent'))}</span></div>
          <div style="font-size:11.5px;color:var(--ink2);margin-top:8px">${esc(t('admin.excelHint'))}</div>
        </div>
        <div class="card week-card">
          <h3>${esc(t('admin.weekTitle'))}</h3>
          ${weekChartHtml(store.listPlays())}
        </div>
      </div>
      ${researchHtml()}
      <div class="card">
        <h3>${esc(t('admin.weakTitle'))}</h3>
        <div>${weak.length ? weak.map((c) => `<span class="weak-chip">${esc(catName(c.cat))} ${c.pct}% (${c.correct}/${c.total})</span>`).join('') : `<span style="color:#0c8a55;font-weight:800">${esc(t('play.completeNone'))}</span>`}</div>
        <h3 style="margin-top:14px">${esc(t('admin.strongTitle'))}</h3>
        <div>${strong.length ? strong.map((c) => `<span class="strong-chip">${esc(catName(c.cat))} ${c.pct}%</span>`).join('') : '—'}</div>
      </div>
      <div class="card">
        <h3>👩‍🎓 ${esc(t('admin.studentsTitle'))} <span class="sub">${s.learners}${esc(t('common.people'))}</span></h3>
        <div class="tbl-scroll"><table class="data">
          <thead><tr>
            <th>${esc(t('admin.colName'))}</th><th>${esc(t('admin.colPlays'))}</th><th>${esc(t('admin.colTime'))}</th>
            <th>${esc(t('admin.colScore'))}</th><th>${esc(t('admin.colStamp'))}</th><th>${esc(t('admin.colAcc'))}</th>
            <th>${esc(t('admin.weakOfStudent'))}</th><th>${esc(t('admin.colLast'))}</th>
          </tr></thead>
          <tbody>
            ${s.students.map((st) => `<tr>
              <td><b>${esc(st.name)}</b></td>
              <td>${st.plays}</td>
              <td>${esc(fmtDur(st.ms))}</td>
              <td>${st.avgScore}</td>
              <td><span class="bar-mini green" style="display:inline-block;vertical-align:middle;width:54px"><i style="width:${Math.min(100, st.stampRate)}%"></i></span> ${st.stampRate}%</td>
              <td><span class="bar-mini ${st.acc >= 70 ? 'green' : 'red'}" style="display:inline-block;vertical-align:middle;width:54px"><i style="width:${st.acc}%"></i></span> ${st.acc}%</td>
              <td>${st.weak.length ? st.weak.map((c) => `<span class="weak-chip">${esc(catName(c.cat))} ${c.pct}%</span>`).join('') : '<span style="color:#0c8a55;font-weight:800">—</span>'}</td>
              <td>${esc(fmtDate(st.last))}</td>
            </tr>`).join('')}
          </tbody>
        </table></div>
      </div>`;
  }

  function studentsHtml() {
    const s = stats();
    if (!s.students.length) return `${brandHtml()}<div class="card" style="text-align:center;padding:30px 16px">${esc(t('admin.noData'))}</div>`;
    return `<div class="card">
      <h3>${esc(t('admin.studentsTitle'))} <span class="sub">${s.learners}${esc(t('common.people'))}</span></h3>
      <div class="stu-cards">
        ${s.students.map((st) => `
          <div class="stu-card">
            <div class="sh">
              <div>
                <div class="nm">${esc(st.name)}</div>
                <div class="meta">${esc(t('admin.colLast'))}: ${esc(fmtDate(st.last))} · ${esc(t('admin.colPlays'))} ${st.plays}</div>
              </div>
              <span class="chip">${st.acc}%</span>
            </div>
            <div class="stu-mini">
              <div><b>${esc(fmtDur(st.ms))}</b><span>${esc(t('admin.colTime'))}</span></div>
              <div><b>${st.avgScore}</b><span>${esc(t('admin.colScore'))}</span></div>
              <div><b>${st.stampRate}%</b><span>${esc(t('admin.colStamp'))}</span></div>
            </div>
            <div style="margin-top:8px;font-size:12px;font-weight:900;color:var(--ink2)">${esc(t('admin.weakOfStudent'))}</div>
            <div>${st.weak.length ? st.weak.map((c) => `<span class="weak-chip">${esc(catName(c.cat))} ${c.pct}%</span>`).join('') : `<span style="font-size:12px;color:#0c8a55;font-weight:800">${esc(t('play.completeNone'))}</span>`}</div>
            ${st.cats.length ? `<div style="margin-top:8px">${st.cats.slice(0, 6).map((c) => `<div class="cat-row" style="margin-top:3px"><span class="nm" style="width:110px;font-size:11.5px">${esc(catName(c.cat))}</span><span class="bar" style="height:10px"><i style="width:${c.pct}%;background:${c.pct >= 70 ? 'linear-gradient(90deg,#52dfa1,#16a566)' : 'linear-gradient(90deg,#ffb07a,#e8453c)'}"></i></span><span class="pc" style="width:40px;font-size:11.5px">${c.pct}%</span></div>`).join('')}</div>` : ''}
          </div>`).join('')}
      </div>
    </div>`;
  }

  function logHtml() {
    const plays = store.listPlays();
    if (!plays.length) return `<div class="card" style="text-align:center;padding:30px 16px">${esc(t('admin.noData'))}</div>`;
    return `<div class="card">
      <h3>${esc(t('admin.logTitle'))} <span class="sub">${plays.length}</span>
        <span style="margin-left:auto"><button class="btn btn-sm btn-green" id="dl-excel-log">${esc(t('admin.excel'))}</button></span>
      </h3>
      <div class="tbl-scroll"><table class="data">
        <thead><tr>
          <th>${esc(t('admin.colWhen'))}</th><th>${esc(t('admin.colWho'))}</th><th>${esc(t('admin.colLevel'))}</th>
          <th>${esc(t('admin.colStamps'))}</th><th>${esc(t('admin.colScore'))}</th><th>${esc(t('admin.colAcc'))}</th>
          <th>${esc(t('admin.colDur'))}</th><th>${esc(t('admin.colResult'))}</th><th>${esc(t('admin.colDetail'))}</th>
        </tr></thead>
        <tbody>
          ${plays.map((p) => `<tr>
            <td>${esc(fmtDate(p.endedAt || p.startedAt))}</td>
            <td><b>${esc(p.learner || '—')}</b>${p.roomCode && p.roomCode === 'DEMO' ? ' <span class="badge-demo">DEMO</span>' : ''}${p.demo ? ' <span class="badge-sample">SAMPLE</span>' : ''}${p.mode === 'quiz' ? ' <span class="badge-quiz">📝 QUIZ</span>' : ''}</td>
            <td>${esc(p.level === 'inter' ? t('level.inter') : t('level.beginner'))}</td>
            <td>🎟️ ${p.stamps || 0}/${p.goal || 0}</td>
            <td>⭐ ${p.score || 0}</td>
            <td>${p.total ? Math.round((p.correct / p.total) * 100) : 0}%</td>
            <td>${esc(fmtTime(p.durationMs))}</td>
            <td>${p.completed ? '✅' : '—'}</td>
            <td><button class="btn btn-sm btn-white" data-detail="${esc(p.id)}">${esc(t('admin.colDetail'))}</button></td>
          </tr>`).join('')}
        </tbody>
      </table></div>
    </div>`;
  }

  function bankHtml() {
    const custom = store.listCustom();
    const sum = bankSummary(custom);
    const checks = checkState.result;
    return `
      ${brandHtml()}
      <div class="card">
        <h3>${esc(t('admin.bankTitle'))} <span class="sub">${sum.total} ${esc(t('admin.bankCount'))}</span></h3>
        <div class="bank-cats">
          ${sum.cats.map(([cat, n]) => `<div class="bank-cat"><span>${esc(catName(cat))}</span><b>${n}</b></div>`).join('')}
          <div class="bank-cat"><span>${esc(catName('custom'))}</span><b>${sum.customCount}</b></div>
        </div>
        <div class="row">
          <button class="btn btn-primary" id="bank-check">${esc(t('admin.bankCheck'))}</button>
          <button class="btn btn-white" id="bank-view">${esc(t('admin.bankView'))}</button>
        </div>
        <div id="bank-check-box">${checks ? renderCheck(checks) : ''}</div>
      </div>
      <div class="card">
        <h3>${esc(t('admin.addQ'))}</h3>
        <div class="addq-form">
          <div class="field"><label>${esc(t('admin.qLevel'))}</label>
            <select id="q-level"><option value="beginner">${esc(t('level.beginner'))}</option><option value="inter">${esc(t('level.inter'))}</option></select>
          </div>
          <div class="field"><label>${esc(t('admin.qShow'))}</label><input id="q-show" maxlength="60" placeholder="🥛 milk"></div>
          <div class="field full"><label>${esc(t('admin.qPrompt'))}</label><input id="q-prompt" maxlength="60" placeholder="${esc(t('play.quizPickPrompt'))}"></div>
          <div class="field full"><label>${esc(t('admin.qOptions'))}</label><input id="q-options" maxlength="90" placeholder="milk, water, juice"></div>
          <div class="field"><label>${esc(t('admin.qAnswer'))}</label><input id="q-answer" type="number" min="1" max="3" value="1"></div>
          <div class="field"><label>&nbsp;</label><button class="btn btn-gold" id="q-add">${esc(t('admin.qAddBtn'))}</button></div>
        </div>
        <div id="custom-list" style="margin-top:10px">
          ${custom.length ? custom.map((q) => `<div class="q-item"><span>${esc(q.show)} <small>→ ${esc(q.options[q.answer])}</small></span><button class="btn btn-sm btn-ghost" data-delq="${esc(q.id)}">✕</button></div>`).join('') : ''}
        </div>
      </div>`;
  }

  function renderCheck(c) {
    return `<div class="check-result ${c.ok ? 'ok' : 'bad'}">
      ${c.ok ? `✅ ${esc(t('admin.bankCheckOk'))}` : `⚠️ ${esc(t('admin.bankCheckFail'))} ${esc(JSON.stringify(c.problems.slice(0, 3)))}`}
      <div style="font-weight:700;font-size:12.5px;margin-top:4px">${c.pass} / ${c.rounds}</div>
    </div>`;
  }

  function roomsHtml() {
    const rooms = store.listRooms();
    return `<div class="card">
      <h3>${esc(t('admin.roomsTitle'))} <span class="sub">${rooms.length}</span></h3>
      ${rooms.length ? rooms.map((r) => `<div class="room-card">
        <span class="code">${esc(r.code)}</span>
        <span class="rmeta">${esc(t('place.lobby'))} · ${esc(r.peopleLabel || r.people || '')} · ${esc(r.level === 'inter' ? t('level.inter') : t('level.beginner'))} · ${r.goal}${esc(t('create.stampsUnit'))} · ${esc(fmtDate(r.createdAt))}</span>
        <a class="btn btn-sm btn-gold" href="#/play/${esc(r.code)}">${esc(t('home.enter'))}</a>
        <button class="btn btn-sm btn-ghost" data-del-room="${esc(r.code)}">${esc(t('admin.deleteRoom'))}</button>
      </div>`).join('') : `<p>${esc(t('admin.noRooms'))}</p>`}
      <div class="row" style="margin-top:14px">
        <button class="btn btn-green" id="dl-excel2">${esc(t('admin.excel'))}</button>
        <button class="btn btn-ghost" id="reset-all">${esc(t('admin.reset'))}</button>
      </div>
    </div>`;
  }

  function bindBody(body) {
    body.querySelector('#dl-excel')?.addEventListener('click', doExcel);
    body.querySelector('#dl-excel2')?.addEventListener('click', doExcel);
    body.querySelector('#dl-excel-log')?.addEventListener('click', doExcel);
    body.querySelector('#brand-preview')?.addEventListener('click', openBrandModal);
    body.querySelectorAll('[data-detail]').forEach((b) => b.addEventListener('click', () => showDetail(b.dataset.detail)));
    body.querySelector('#bank-check')?.addEventListener('click', () => {
      const res = randomCheck(20, 10);
      checkState.result = res;
      const box = body.querySelector('#bank-check-box');
      box.innerHTML = renderCheck(res) + sampleHtml();
    });
    body.querySelector('#bank-view')?.addEventListener('click', () => showAllQuestions());
    body.querySelector('#q-add')?.addEventListener('click', () => {
      const lvl = body.querySelector('#q-level').value;
      const show = body.querySelector('#q-show').value.trim();
      const options = body.querySelector('#q-options').value.split(',').map((s) => s.trim()).filter(Boolean);
      const answer = Number(body.querySelector('#q-answer').value) - 1;
      if (!show || options.length !== 3 || new Set(options).size !== 3 || answer < 0 || answer > 2) { toast(t('admin.qMissing'), 2800); return; }
      store.addCustom({ level: lvl, show, options, answer, promptText: body.querySelector('#q-prompt').value.trim() || null });
      toast(t('admin.qAdded'));
      paint();
    });
    body.querySelectorAll('[data-delq]').forEach((b) => b.addEventListener('click', () => { store.deleteCustom(b.dataset.delq); paint(); }));
    body.querySelectorAll('[data-del-room]').forEach((b) => b.addEventListener('click', () => { store.deleteRoom(b.dataset.delRoom); toast(t('toast.roomDeleted')); paint(); }));
    body.querySelector('#reset-all')?.addEventListener('click', () => {
      if (confirm(t('admin.resetConfirm'))) { store.clearAll(); toast(t('toast.resetDone')); paint(); }
    });
    if (checkState.result) {
      const box = body.querySelector('#bank-check-box');
      if (box && !box.innerHTML.trim()) box.innerHTML = renderCheck(checkState.result);
    }
  }

  function openBrandModal() {
    openModal(`
      <button class="x" data-close>✕</button>
      <h3>${esc(t('admin.brandModalTitle'))}</h3>
      <p style="white-space:pre-line;line-height:1.7;margin-top:8px">${esc(t('admin.brandModalBody'))}</p>
      <div class="brand-swap" style="margin-top:12px">
        <span class="bchip before">${esc(t('admin.brandBefore'))}</span>
        <span class="barrow">→</span>
        <span class="bchip after">${esc(t('admin.brandAfter'))}</span>
      </div>
      <button class="btn btn-primary" style="width:100%;margin-top:14px" data-close>${esc(t('common.ok'))}</button>`, { wide: true });
  }

  function sampleHtml() {
    const qs = generateRound({ level: 'beginner', count: 10, lang: getLang(), custom: store.listCustom() });
    return `<div style="margin-top:12px">
      <div style="font-size:12.5px;font-weight:900;color:var(--navy)">${esc(t('admin.bankSample'))}</div>
      ${qs.map((q, i) => `<div class="q-item"><span>${i + 1}. ${esc(typeof q.show === 'string' ? q.show : q.show.value)} <small>[${esc(catName(q.cat))}]</small></span><small>→ ${esc(q.answerText)}</small></div>`).join('')}
    </div>`;
  }

  function showAllQuestions() {
    const list = allQuestions(getLang()).concat(store.listCustom().map((q) => ({ id: q.id, level: q.level, cat: 'custom', show: q.show, answer: q.options[q.answer] })));
    openModal(`
      <button class="x" data-close>✕</button>
      <h3>${esc(t('admin.bankAll'))} <span class="sub" style="font-size:13px;color:var(--ink2)">${list.length}</span></h3>
      <div style="max-height:60vh;overflow:auto;margin-top:10px">
        ${list.map((q) => `<div class="q-item"><span>${esc(q.show)} <small>[${esc(catName(q.cat))}]</small></span><small>→ ${esc(q.answer)}</small></div>`).join('')}
      </div>`, { wide: true });
  }

  function showDetail(playId) {
    const p = store.listPlays().find((x) => x.id === playId);
    if (!p) return;
    const rows = (p.answers || []).map((a, i) => `<div class="q-item"><span>${i + 1}. ${esc(a.qid)} <small>[${esc(catName(a.cat))}]</small></span><small style="color:${a.correct ? '#0c8a55' : '#c0211a'};font-weight:900">${a.correct ? t('admin.correct') : t('admin.wrong')}</small></div>`).join('');
    const missions = (p.missions || []).map((m, i) => `<div class="q-item"><span>${i + 1}. ${esc(m.en)}</span><small>${esc(m.ko || '')}</small></div>`).join('');
    openModal(`
      <button class="x" data-close>✕</button>
      <h3>${esc(t('admin.detailTitle'))}</h3>
      <p>${esc(p.learner || '—')} · ${esc(p.level === 'inter' ? t('level.inter') : t('level.beginner'))} · 🎟️ ${p.stamps}/${p.goal} · ⭐ ${p.score} · ${esc(fmtTime(p.durationMs))}</p>
      ${missions ? `<div style="font-weight:900;color:var(--navy);margin-top:10px">🎭 ${esc(t('play.actionMission'))}</div><div style="max-height:24vh;overflow:auto">${missions}</div>` : ''}
      <div style="font-weight:900;color:var(--navy);margin-top:10px">🧩 ${esc(t('play.quizMission'))}</div>
      <div style="max-height:36vh;overflow:auto">${rows || '—'}</div>`, { wide: true });
  }

  function doExcel() {
    const res = exportExcel('영고학원');
    if (!res.ok) { toast('XLSX 라이브러리를 불러오지 못했어요. 새로 고침 후 다시 시도해 주세요.', 3000); return; }
    toast(t('admin.excelDone'));
  }

  paint();
}
