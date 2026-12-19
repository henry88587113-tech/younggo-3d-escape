// 영고학원 3D 영어 방탈출 — 영어 10개 음성 행동 미션 (TPR · Beginner / Intermediate)
// tr 배열 순서: [한국어, English, 日本語, 中文, Tiếng Việt, Bahasa Indonesia, Español]
// match: 브라우저 음성인식(en-US) 결과에서 이 행동으로 인정할 영어 키워드
export const BEGINNER_ACTIONS = [
  { id: 'sitDown', emoji: '🪑', en: 'Sit down', ko: '앉으세요', anim: 'sit', match: ['sit'],
    tr: ['앉으세요', 'Sit down', '座ってください', '请坐下', 'Ngồi xuống', 'Duduk', 'Siéntate'] },
  { id: 'standUp', emoji: '🧍', en: 'Stand up', ko: '일어서세요', anim: 'stand', match: ['stand'],
    tr: ['일어서세요', 'Stand up', '立ってください', '请站起来', 'Đứng lên', 'Berdiri', 'Levántate'] },
  { id: 'waveHello', emoji: '👋', en: 'Wave hello', ko: '손 흔들어 인사하세요', anim: 'greet', match: ['wave', 'hello'],
    tr: ['손 흔들어 인사하세요', 'Wave hello', '手を振ってあいさつ', '挥手打招呼', 'Vẫy tay chào', 'Melambai sapa', 'Saluda con la mano'] },
  { id: 'openBook', emoji: '📖', en: 'Open your book', ko: '책을 여세요', anim: 'openBook', match: ['open', 'book'],
    tr: ['책을 여세요', 'Open your book', '本を開いてください', '请打开书', 'Mở sách ra', 'Buka bukumu', 'Abre tu libro'] },
  { id: 'drinkWater', emoji: '🥤', en: 'Drink water', ko: '물을 마시세요', anim: 'drinkWater', match: ['drink', 'water'],
    tr: ['물을 마시세요', 'Drink water', '水を飲んでください', '请喝水', 'Uống nước', 'Minum air', 'Bebe agua'] },
  { id: 'clapHands', emoji: '👏', en: 'Clap hands', ko: '박수 치세요', anim: 'clap', match: ['clap'],
    tr: ['박수 치세요', 'Clap hands', '手を叩いてください', '请拍手', 'Vỗ tay', 'Tepuk tangan', 'Aplaude'] },
  { id: 'raiseHand', emoji: '🙋', en: 'Raise your hand', ko: '손을 드세요', anim: 'raiseHand', match: ['raise', 'hand up', 'handup', 'put your hand up'],
    tr: ['손을 드세요', 'Raise your hand', '手を挙げてください', '请举手', 'Giơ tay lên', 'Angkat tangan', 'Levanta la mano'] },
  { id: 'turnAround', emoji: '🔄', en: 'Turn around', ko: '뒤로 돌아보세요', anim: 'turnAround', match: ['turn'],
    tr: ['뒤로 돌아보세요', 'Turn around', '振り返ってください', '请转过身', 'Quay người lại', 'Berputar', 'Date la vuelta'] },
  { id: 'jumpUp', emoji: '🦘', en: 'Jump up', ko: '점프하세요', anim: 'jump', match: ['jump'],
    tr: ['점프하세요', 'Jump up', 'ジャンプしてください', '请跳起来', 'Nhảy lên', 'Lompat', 'Salta'] },
  { id: 'sayThankYou', emoji: '🙏', en: 'Say thank you', ko: '고맙다고 말하세요', anim: 'thank', match: ['thank'],
    tr: ['고맙다고 말하세요', 'Say thank you', 'ありがとうと言ってください', '请说谢谢', 'Nói cảm ơn', 'Ucapkan terima kasih', 'Di gracias'] },
];

export const INTER_ACTIONS = [
  { id: 'orderIcedLatte', emoji: '🧊', en: 'Order an iced latte', ko: '아이스 라떼를 주문하세요', anim: 'orderIced', small: true, match: ['iced latte', 'latte', 'order'],
    tr: ['아이스 라떼를 주문하세요', 'Order an iced latte', 'アイスラテを注文してください', '请点一杯冰拿铁', 'Gọi một ly latte đá', 'Pesan iced latte', 'Pide un latte helado'] },
  { id: 'showPassport', emoji: '🛂', en: 'Show your passport', ko: '여권을 보여주세요', anim: 'showPassport', match: ['passport'],
    tr: ['여권을 보여주세요', 'Show your passport', 'パスポートを見せてください', '请出示护照', 'Xuất trình hộ chiếu', 'Tunjukkan paspor', 'Muestra tu pasaporte'] },
  { id: 'askReceipt', emoji: '🧾', en: 'Ask for the receipt', ko: '영수증을 요청하세요', anim: 'askReceipt', match: ['receipt'],
    tr: ['영수증을 요청하세요', 'Ask for the receipt', 'レシートをもらってください', '请要收据', 'Xin hóa đơn', 'Minta struk', 'Pide el recibo'] },
  { id: 'checkinBag', emoji: '🧳', en: 'Check in your bag', ko: '가방을 맡기세요 (체크인)', anim: 'checkinBag', match: ['check in', 'checkin', 'bag', 'luggage'],
    tr: ['가방을 맡기세요 (체크인)', 'Check in your bag', '荷物を預けてください', '请托运行李', 'Ký gửi hành lý', 'Check-in tas', 'Factura tu maleta'] },
  { id: 'findRestroom', emoji: '🚻', en: 'Find the restroom', ko: '화장실을 찾으세요', anim: 'findRestroom', match: ['restroom', 'bathroom', 'toilet'],
    tr: ['화장실을 찾으세요', 'Find the restroom', 'トイレを探してください', '请找洗手间', 'Tìm nhà vệ sinh', 'Cari toilet', 'Encuentra el baño'] },
  { id: 'takeSeatWindow', emoji: '🪟', en: 'Take a seat by the window', ko: '창가 자리에 앉으세요', anim: 'takeSeat', small: true, match: ['window', 'seat'],
    tr: ['창가 자리에 앉으세요', 'Take a seat by the window', '窓際の席に座ってください', '请坐在窗边', 'Ngồi cạnh cửa sổ', 'Duduk dekat jendela', 'Siéntate junto a la ventana'] },
  { id: 'askWifi', emoji: '📶', en: 'Ask for the Wi-Fi password', ko: '와이파이 비밀번호를 물어보세요', anim: 'askWifi', small: true, match: ['wifi', 'wi-fi', 'password'],
    tr: ['와이파이 비밀번호를 물어보세요', 'Ask for the Wi-Fi password', 'Wi-Fiのパスワードを聞いてください', '请询问Wi-Fi密码', 'Hỏi mật khẩu Wi-Fi', 'Tanya kata sandi Wi-Fi', 'Pregunta la clave del wifi'] },
  { id: 'borrowPen', emoji: '🖊️', en: 'Borrow a pen', ko: '펜을 빌리세요', anim: 'borrowPen', match: ['pen', 'borrow'],
    tr: ['펜을 빌리세요', 'Borrow a pen', 'ペンを借りてください', '请借一支笔', 'Mượn một cây bút', 'Pinjam pulpen', 'Pide prestado un bolígrafo'] },
  { id: 'givePresentation', emoji: '🎤', en: 'Give a presentation', ko: '발표하세요', anim: 'present', match: ['presentation', 'present'],
    tr: ['발표하세요', 'Give a presentation', 'プレゼンしてください', '请做发表', 'Thuyết trình', 'Berikan presentasi', 'Haz una presentación'] },
  { id: 'seeYouNextClass', emoji: '👋', en: 'See you next class', ko: '다음 수업에 만나요', anim: 'bye', small: true, match: ['next class', 'see you', 'goodbye', 'bye'],
    tr: ['다음 수업에 만나요', 'See you next class', '次の授業で会いましょう', '下节课见', 'Hẹn gặp ở buổi học sau', 'Sampai jumpa di kelas berikutnya', 'Nos vemos en la próxima clase'] },
];

export function getActions(level) {
  return level === 'inter' ? INTER_ACTIONS : BEGINNER_ACTIONS;
}

// 음성 인식 결과 텍스트 → 행동 매칭 (영어 en-US)
export function matchSpoken(text, action) {
  const norm = String(text || '').replace(/[\s.,!?~·'"-]/g, '').toLowerCase();
  if (!norm) return false;
  return (action.match || []).some((k) => norm.includes(String(k).replace(/[\s-]/g, '').toLowerCase()));
}

// 폴백(클릭 선택)용 보기 3개: 정답 + 같은 레벨 다른 행동 2개 (셔플)
export function buildActionChoices(action, level, rng = Math.random) {
  const pool = getActions(level).filter((a) => a.id !== action.id);
  const sh = [...pool];
  for (let i = sh.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [sh[i], sh[j]] = [sh[j], sh[i]]; }
  const opts = [action, sh[0], sh[1]].filter(Boolean);
  for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
  return opts.map((a) => ({ id: a.id, en: a.en, ko: a.ko, tr: a.tr, correct: a.id === action.id }));
}
