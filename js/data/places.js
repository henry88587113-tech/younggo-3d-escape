// 영고학원 3D 영어 방탈출 — 체험 공간(구역) 목록
export const PLACES = [
  // ── 🎮 2026-12-26 새 게임 공간 5곳 (13종) — 홈의 '🎮 새 게임 공간 5곳' 섹션에 큰 카드로 1탭 직행 ──
  {
    id: 'studio', emoji: '🎧', nameKey: 'place.studio', descKey: 'place.studioD',
    img: 'assets/studio-hero.svg?v=20261226-zones1', status: 'live', route: '#/studio', isNew: true, color: '#0e7490', newZone: true,
  },
  {
    id: 'classroom', emoji: '📚', nameKey: 'place.classroom', descKey: 'place.classroomD',
    img: 'assets/classroom-hero.svg?v=20261226-zones1', status: 'live', route: '#/classroom', isNew: true, color: '#2f7f6f', newZone: true,
  },
  {
    id: 'arcade', emoji: '⌨️', nameKey: 'place.arcade', descKey: 'place.arcadeD',
    img: 'assets/arcade-hero.svg?v=20261226-zones1', status: 'live', route: '#/arcade', isNew: true, color: '#6a2ea8', newZone: true,
  },
  {
    id: 'gallery', emoji: '🖼️', nameKey: 'place.gallery', descKey: 'place.galleryD',
    img: 'assets/gallery-hero.svg?v=20261226-zones1', status: 'live', route: '#/gallery', isNew: true, color: '#b0563c', newZone: true,
  },
  {
    id: 'talk', emoji: '☕', nameKey: 'place.talk', descKey: 'place.talkD',
    img: 'assets/cafe-hero.jpg', status: 'live', route: '#/talk', isNew: true, color: '#c86a3a', newZone: true,
  },
  {
    id: 'lobby', emoji: '🏫', nameKey: 'place.lobby', descKey: 'place.lobbyD',
    img: 'assets/academy-hero.jpg', status: 'live', color: '#1e3a5f',
    scenes: ['home.scene1', 'home.scene2', 'home.scene3', 'home.scene4'], // i18n keys (7개국어)
  },
  {
    id: 'cafe', emoji: '☕', nameKey: 'place.cafe', descKey: 'place.cafeD',
    img: 'assets/cafe-hero.jpg', status: 'preview', color: '#8a5428',
  },
  {
    id: 'airport', emoji: '✈️', nameKey: 'place.airport', descKey: 'place.airportD',
    img: 'assets/airport-hero.jpg', status: 'live', route: '#/airport', isNew: true, color: '#2563eb',
  },
  {
    id: 'escape', emoji: '🔐', nameKey: 'place.escape', descKey: 'place.escapeD',
    img: 'assets/escape-hero.svg?v=20261226-zones1', status: 'live', route: '#/escape', isNew: true, color: '#8c1f15',
  },
  {
    id: 'booth', emoji: '🎤', nameKey: 'place.booth', descKey: 'place.boothD',
    img: 'assets/speaking-booth.jpg', status: 'preview', color: '#6d28d9',
  },
];

export function getPlace(id) {
  return PLACES.find((p) => p.id === id) || PLACES[0];
}
