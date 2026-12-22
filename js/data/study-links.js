// 영고학원 3D 영어 방탈출 — 📖 speak-young-go(영고) 교재 1:1 매칭 & 오답 직행 링크 (20261221-nav2)
//  · 오답·미션 실패 시 영고(speak-young-go)의 실제 듣고 따라 말하기 교재 학습 화면으로 바로 보내
//    "틀린 표현 → 그 자리에서 다시 듣고 따라 말하기" 공부 루프를 닫아 줍니다. (말문 3D ↔ 말문클릭 웹진 링크와 쌍둥이)
//  · 2026-12-21 라이브 확인(Playwright · HTTP 200): 두 교재 모두 로그인 없이 실제 학습 화면이 열립니다.
//      https://henry88587113-tech.github.io/speak-young-go/#/listening-textbook/ltb_001  (A1 · 기본 패턴 24문장)
//      https://henry88587113-tech.github.io/speak-young-go/#/listening-textbook/ltb_002  (A2 · 회화 패턴 16문장)
//  · 링크는 항상 새 창(target="_blank" rel="noopener")으로 열어 풀이·미션 진행이 끊기지 않게 합니다.
import { t, esc } from '../core/i18n.js';

export const SYG_ORIGIN = 'https://henry88587113-tech.github.io/speak-young-go/';

// 📚 영고(English Go) 사이트의 '내 공부 이력' 대시보드 · 🧱 영어 문장 만들기 웹진 (2026-12-22 쌍둥이 풀 패키지)
//  · younggo-3d-escape 와 같은 도메인(henry88587113-tech.github.io)의 localStorage(yg3d_verbs_progress_v1 · yg3d_plays_v1)를
//    speak-young-go 가 그대로 읽어 자동 연동됩니다. 항상 새 창(target="_blank")으로 열어 플레이·풀이가 끊기지 않게 합니다.
export const STUDY_DASHBOARD_URL = `${SYG_ORIGIN}#/dashboard`;
export const SENTENCE_GUIDE_URL = `${SYG_ORIGIN}#/sentence-guide`;

export const LESSONS = {
  a1: { id: 'ltb_001', route: '#/listening-textbook/ltb_001', emoji: '🎧', titleKey: 'study.book.a1.title', sumKey: 'study.book.a1.sum' },
  a2: { id: 'ltb_002', route: '#/listening-textbook/ltb_002', emoji: '🎧', titleKey: 'study.book.a2.title', sumKey: 'study.book.a2.sum' },
};

export function lessonUrl(key) {
  const l = LESSONS[key] || LESSONS.a1;
  return `${SYG_ORIGIN}${l.route}`;
}

export function lessonTitle(key) {
  const l = LESSONS[key] || LESSONS.a1;
  return t(l.titleKey);
}

// 문제 카테고리 → 영고 듣기 교재 (Beginner 기초 4영역 + school → A1 / Intermediate 실전 4영역 → A2)
const CATEGORY_LESSON = {
  number: 'a1', day: 'a1', color: 'a1', core: 'a1', school: 'a1', basic: 'a1', cafe: 'a1',
  order: 'a2', request: 'a2', place: 'a2', sentence: 'a2',
};

function shortCat(cat) {
  const k = String(cat || '');
  if (CATEGORY_LESSON[k]) return k;
  if (k.startsWith('play.cat.')) {
    const s = k.slice('play.cat.'.length);
    return CATEGORY_LESSON[s] ? s : '';
  }
  return '';
}

/**
 * 문제 1개(또는 미션) → 가장 잘 맞는 영고 교재 key (a1 | a2)
 * @param {object|null} question generateRound 가 만든 문제 (없으면 level 기준)
 * @param {string} [level] beginner | inter
 */
export function resolveLessonKey(question, level = 'beginner') {
  const sc = shortCat(question && question.cat);
  if (sc) return CATEGORY_LESSON[sc];
  return level === 'inter' ? 'a2' : 'a1';
}

/** 미션 실패(못 알아듣는 말·다른 행동) 시 연결할 교재 — 레벨 기준 */
export function missionLessonKey(level = 'beginner') {
  return level === 'inter' ? 'a2' : 'a1';
}

// ─────────────────────────────────────────────────────────────
// 화면용 HTML 조각 (7개국어 · i18n keys: study.*)
// ─────────────────────────────────────────────────────────────

/** 오답 직행 박스: 틀린 문제 바로 아래에 표시 — 해당 영고 교재 새 창 링크 */
export function studyBackBoxHtml(question, level = 'beginner') {
  const key = resolveLessonKey(question, level);
  const l = LESSONS[key];
  const title = t(l.titleKey);
  return `<div class="wz-study-back" data-testid="study-back" data-lesson="${esc(key)}">
    <div class="wz-sb-head"><span class="wz-sb-emoji" aria-hidden="true">📖</span><b>${esc(t('study.studyTitle'))}</b></div>
    <div class="wz-sb-book"><span class="wz-sb-book-emoji" aria-hidden="true">${l.emoji}</span><span class="wz-sb-book-name">${esc(title)}</span></div>
    <p class="wz-sb-sum">${esc(t(l.sumKey))}</p>
    <a class="wz-go-btn" data-testid="study-go-link" data-lesson="${esc(key)}" href="${esc(lessonUrl(key))}" target="_blank" rel="noopener">${esc(t('study.goBtn', { title }))}</a>
    <span class="wz-sb-note">↗ ${esc(t('study.newTab'))}</span>
  </div>`;
}

/** 미션 실패(발음·말하기 막힘) 시 미션 패널 안에 보여 주는 작은 복습 링크 박스 */
export function missionStudyBoxHtml(level = 'beginner') {
  const key = missionLessonKey(level);
  const title = t(LESSONS[key].titleKey);
  return `<div class="mission-study" id="pg-mission-study" data-testid="mission-study" data-lesson="${esc(key)}" hidden>
    <div class="ms-title">📖 ${esc(t('study.missionTitle'))}</div>
    <div class="ms-book">${esc(title)}</div>
    <a class="ms-go" id="pg-mission-study-link" data-testid="mission-study-link" data-lesson="${esc(key)}" href="${esc(lessonUrl(key))}" target="_blank" rel="noopener">${esc(t('study.missionGo'))}</a>
    <span class="ms-note">↗ ${esc(t('study.newTab'))}</span>
  </div>`;
}

/**
 * 결과 화면용: 이번 판에서 틀린 문제들의 '고유 교재'만 모아 [📖 다시 공부하기 →] 링크 목록
 * @param {Array<{correct:boolean, lesson?:string, cat?:string}>} answers
 * @param {string} [level]
 */
export function missedLessonsHtml(answers = [], level = 'beginner') {
  const wrong = (Array.isArray(answers) ? answers : []).filter((a) => a && !a.correct);
  if (!wrong.length) return '';
  const map = new Map();
  wrong.forEach((a) => {
    const key = a.lesson && LESSONS[a.lesson] ? a.lesson : resolveLessonKey({ cat: a.cat }, level);
    if (!map.has(key)) map.set(key, { key, n: 0 });
    map.get(key).n += 1;
  });
  const rows = [...map.values()].map(({ key, n }) => {
    const l = LESSONS[key];
    const title = t(l.titleKey);
    return `<div class="wz-missed-row" data-testid="study-missed-row" data-lesson="${esc(key)}">
      <div class="wz-mr-info">
        <b class="wz-mr-title"><span aria-hidden="true">${l.emoji}</span> ${esc(title)}</b>
        <span class="wz-mr-sum">${esc(t(l.sumKey))}</span>
        <span class="wz-mr-count">${esc(t('study.wrongN', { n }))}</span>
      </div>
      <a class="wz-missed-link" data-testid="study-missed-link" data-lesson="${esc(key)}" href="${esc(lessonUrl(key))}" target="_blank" rel="noopener">${esc(t('study.goShort'))}</a>
    </div>`;
  }).join('');
  return `<div class="wz-missed-card" data-testid="study-missed-list" data-count="${wrong.length}">
    <div class="wz-missed-head"><span aria-hidden="true">📖</span><b>${esc(t('study.resultTitle'))}</b></div>
    <p class="wz-missed-sub">${esc(t('study.resultSub', { n: wrong.length }))}</p>
    <div class="wz-missed-rows">${rows}</div>
    <span class="wz-sb-note">↗ ${esc(t('study.newTab'))}</span>
  </div>`;
}

/** 빠른 복습 링크 1줄 (빠른 퀴즈 모달 오답용) */
export function studyQuickLinkHtml(question, level = 'beginner') {
  const key = resolveLessonKey(question, level);
  const l = LESSONS[key];
  return `<a class="wz-quick-link" data-testid="study-quick-link" data-lesson="${esc(key)}" href="${esc(lessonUrl(key))}" target="_blank" rel="noopener">${esc(t('study.pv.go'))} <small>(${esc(t(l.titleKey))})</small></a>`;
}
