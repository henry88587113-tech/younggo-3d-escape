// 영고학원 3D 영어 방탈출 — 체험 공간(구역) 목록
export const PLACES = [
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
    id: 'booth', emoji: '🎤', nameKey: 'place.booth', descKey: 'place.boothD',
    img: 'assets/speaking-booth.jpg', status: 'preview', color: '#6d28d9',
  },
];

export function getPlace(id) {
  return PLACES.find((p) => p.id === id) || PLACES[0];
}
