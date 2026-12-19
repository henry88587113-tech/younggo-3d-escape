// 영고학원 3D 영어 방탈출 — 공간 이동·상호작용 영어 음성 명령 (en-US · 원클릭 칩 폴백 포함)
// 말하거나 칩을 누르면 3D 아바타가 실제로 그 공간으로 걸어가고, 문을 열고, 퀴즈를 시작합니다.
export const COMMANDS = [
  { id: 'gotoCafe', emoji: '☕', label: 'Go to Café Zone', match: ['café zone', 'cafe zone', 'go to cafe', 'go to café', 'cafe', 'café', 'coffee shop'] },
  { id: 'gotoAirport', emoji: '✈️', label: 'Go to Airport Zone', match: ['airport zone', 'go to airport', 'airport'] },
  { id: 'gotoBooth', emoji: '🎤', label: 'Go to Speaking Booth', match: ['speaking booth', 'go to booth', 'booth'] },
  { id: 'gotoReception', emoji: '🏫', label: 'Go to Reception', match: ['go to reception', 'reception', 'front desk'] },
  { id: 'openDoor', emoji: '🚪', label: 'Open the door', match: ['open the door', 'open door', 'door'] },
  { id: 'checkExit', emoji: '🔎', label: 'Check the exit', match: ['check the exit', 'check exit', 'exit'] },
  { id: 'startQuiz', emoji: '📝', label: 'Start quiz', match: ['start quiz', 'quiz'] },
  { id: 'sitDown', emoji: '🪑', label: 'Sit down', match: ['sit down', 'sit'] },
  { id: 'standUp', emoji: '🧍', label: 'Stand up', match: ['stand up', 'stand'] },
];

// 음성 인식(또는 타이핑) 영어 문장 → 명령 매칭
export function matchCommand(text) {
  const norm = String(text || '').replace(/[\s.,!?~·'"-]/g, '').toLowerCase();
  if (!norm) return null;
  for (const c of COMMANDS) {
    if (c.match.some((k) => norm.includes(String(k).replace(/[\s-]/g, '').toLowerCase()))) return c;
  }
  return null;
}
