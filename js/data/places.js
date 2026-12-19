// 영고학원 3D 영어 방탈출 — 체험 공간(구역) 목록
export const PLACES = [
  {
    id: 'lobby', emoji: '🏫', nameKey: 'place.lobby', descKey: 'place.lobbyD',
    img: 'assets/academy-hero.jpg', status: 'live', color: '#1e3a5f',
    scenes: ['프리미엄 리셉션 로비', '우드·유리 파티션 교실', '☕ Café Zone · ✈️ Airport Zone', '🎤 Speaking Booth · 출구 EXIT'],
  },
  {
    id: 'cafe', emoji: '☕', nameKey: 'place.cafe', descKey: 'place.cafeD',
    img: 'assets/cafe-hero.jpg', status: 'preview', color: '#8a5428',
  },
  {
    id: 'airport', emoji: '✈️', nameKey: 'place.airport', descKey: 'place.airportD',
    img: 'assets/airport-hero.jpg', status: 'preview', color: '#2563eb',
  },
  {
    id: 'booth', emoji: '🎤', nameKey: 'place.booth', descKey: 'place.boothD',
    img: 'assets/speaking-booth.jpg', status: 'preview', color: '#6d28d9',
  },
];

export function getPlace(id) {
  return PLACES.find((p) => p.id === id) || PLACES[0];
}
