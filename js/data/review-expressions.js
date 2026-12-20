// 영고학원 3D 영어 방탈출 — 🎯 30초 오늘의 표현 3개 복습 (원어민이 실제로 쓰는 생활 영어)
// · 배열 순서는 i18n pick() 과 동일: [한국어, English, 日本語, 中文, Tiếng Việt, Bahasa Indonesia, Español]
// · text  = 소리 내어 말할 영어 표현 (원어민이 실제 대화에서 쓰는 자연스러운 문장)
// · meaning = 짧은 뜻 · tip = 한국어로 적은 원어민 말하기 팁 (다른 언어 UI 에서는 해당 언어로 번역)
// · match = 한 판에서 만난 퀴즈·미션 문장과 이 표현을 연결하는 키워드 (오답 우선 선택용)

const L7 = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const REVIEW_BANKS = {
  // 🏫 영고학원 로비 (모든 라운드 공통)
  lobby: [
    { id: 'seat', level: 'beginner', text: 'Have a seat.', match: ['sit down', 'take a seat', 'seat'],
      meaning: L7('앉으세요 (부드러운 표현)', 'Please sit down (soft and friendly)', 'お座りください（やわらかい言い方）', '请坐（更柔和的说法）', 'Mời ngồi (cách nói nhẹ nhàng)', 'Silakan duduk (lebih lembut)', 'Siéntate, por favor (más amable)'),
      tip: L7("선생님이 앉으라고 할 때는 'Sit down'보다 'Have a seat'이 훨씬 부드러워요", 'Teachers say “Have a seat” instead of “Sit down” — it sounds much friendlier.', '先生が座るよう促すときは「Sit down」より「Have a seat」のほうがずっと柔らかいです。', '老师让学生坐下时说“Have a seat”比“Sit down”柔和得多。', 'Giáo viên nói “Have a seat” thay vì “Sit down” — nghe dịu hơn nhiều.', 'Guru memakai “Have a seat” alih-alih “Sit down” — jauh lebih ramah.', 'Los profesores dicen “Have a seat” en lugar de “Sit down”: suena mucho más amable.') },
    { id: 'iced-latte', level: 'both', text: 'Could I get an iced latte?', match: ['iced latte', 'latte', 'order'],
      meaning: L7('아이스 라떼 한 잔 주세요', 'An iced latte, please (casual request)', 'アイスラテを1杯ください', '请给我一杯冰拿铁', 'Cho tôi một ly latte đá', 'Satu iced latte, ya', 'Un latte helado, por favor'),
      tip: L7("원어민은 'I'd like...'보다 'Can I get...?'를 카페에서 훨씬 많이 써요", 'In cafés, native speakers say “Can I get…?” far more often than “I’d like…”.', 'カフェでは「I’d like…」より「Can I get…?」のほうがずっとよく使われます。', '在咖啡店，母语者用“Can I get…?”比“I’d like…”多得多。', 'Ở quán cà phê, người bản xứ dùng “Can I get…?” nhiều hơn hẳn “I’d like…”.', 'Di kafe, penutur asli jauh lebih sering bilang “Can I get…?” daripada “I’d like…”.', 'En las cafeterías, los nativos dicen “Can I get…?” mucho más que “I’d like…”.') },
    { id: 'receipt', level: 'inter', text: 'Could I have the receipt, please?', match: ['receipt'],
      meaning: L7('영수증 좀 주실 수 있나요?', 'Could I have the receipt, please? (polite)', 'レシートをいただけますか？', '能给我一张收据吗？（礼貌）', 'Cho tôi xin hóa đơn được không?', 'Boleh minta struknya?', '¿Me da el recibo, por favor?'),
      tip: L7("계산 뒤에는 'Receipt, please' 한마디면 충분해요. 'Could I have...'는 더 공손한 버전이에요", "After paying, a quick “Receipt, please” is enough; “Could I have…” is the extra-polite version.", '会計後は「Receipt, please」で十分。より丁寧に言うなら「Could I have…」です。', '结账后说一句“Receipt, please”就够；更客气就用“Could I have…”。', 'Sau khi trả tiền, “Receipt, please” là đủ; “Could I have…” lịch sự hơn.', 'Setelah membayar, “Receipt, please” sudah cukup; “Could I have…” lebih sopan.', 'Tras pagar basta “Receipt, please”; “Could I have…” es la versión más cortés.') },
    { id: 'restroom', level: 'both', text: "Where's the restroom?", match: ['restroom', 'bathroom'],
      meaning: L7('화장실이 어디예요?', 'Where is the restroom?', 'お手洗いはどこですか？', '洗手间在哪里？', 'Nhà vệ sinh ở đâu?', 'Di mana toiletnya?', '¿Dónde está el baño?'),
      tip: L7("'Where is...'를 줄여 \"Where's...\"로 붙여 말해요", 'Native speakers squeeze “Where is” into “Where’s” — say it as one smooth sound.', '“Where is”を縮めて“Where’s”と一息で言います。', '母语者把“Where is”缩成“Where’s”一口气说出来。', 'Người bản xứ nói gộp “Where is” thành “Where’s”.', 'Penutur asli menggabungkan “Where is” menjadi “Where’s”.', 'Los nativos contraen “Where is” en “Where’s”.') },
    { id: 'window-seat', level: 'inter', text: 'Could I sit by the window?', match: ['sit by', 'window'],
      meaning: L7('창가에 앉아도 될까요?', 'Could I sit by the window?', '窓際に座ってもいいですか？', '我可以靠窗坐吗？', 'Tôi ngồi cạnh cửa sổ được không?', 'Bolehkah saya duduk dekat jendela?', '¿Puedo sentarme junto a la ventana?'),
      tip: L7("'by the window'는 통째로 외워 두면 창가 자리 부탁할 때 바로 써요", 'Learn “by the window” as one chunk — it comes in handy when asking for a window seat.', '「by the window」はひとまとまりで覚えると窓際の席を頼むときにすぐ使えます。', '把“by the window”整个记住，要窗边座位时马上能用。', 'Học nguyên cụm “by the window” để xin chỗ cạnh cửa sổ.', 'Hafalkan “by the window” sebagai satu frasa untuk minta kursi dekat jendela.', 'Aprende “by the window” como un bloque para pedir sitio junto a la ventana.') },
    { id: 'wifi', level: 'both', text: "What's the Wi-Fi password?", match: ['wifi', 'wi-fi', 'password'],
      meaning: L7('와이파이 비밀번호가 뭐예요?', 'What is the Wi-Fi password?', 'Wi-Fiのパスワードは何ですか？', 'Wi-Fi密码是什么？', 'Mật khẩu Wi-Fi là gì?', 'Apa kata sandi Wi-Fi-nya?', '¿Cuál es la contraseña del wifi?'),
      tip: L7("'What is'는 \"What's\"로 줄여서 말해요", 'Natives say “What’s” for “What is”.', '“What is”は“What’s”と縮めます。', '把“What is”缩成“What’s”。', 'Người bản xứ nói “What’s” thay cho “What is”.', 'Penutur asli mengucapkan “What’s” untuk “What is”.', 'Los nativos dicen “What’s” por “What is”.') },
    { id: 'borrow-pen', level: 'both', text: 'Can I borrow a pen?', match: ['pen', 'borrow'],
      meaning: L7('펜 좀 빌릴 수 있어요?', 'Can I borrow a pen?', 'ペンを借りてもいいですか？', '可以借我一支笔吗？', 'Cho tôi mượn một cây bút được không?', 'Boleh saya pinjam pulpen?', '¿Me prestas un bolígrafo?'),
      tip: L7("'borrow'는 내가 빌릴 때, 'lend'는 남이 빌려줄 때 써요", 'You “borrow” something from someone; they “lend” it to you.', '自分が借りるのが「borrow」、相手が貸すのが「lend」です。', '自己借入用“borrow”，别人借出用“lend”。', 'Mình mượn thì dùng “borrow”, người kia cho mượn thì dùng “lend”.', 'Kita meminjam = “borrow”; orang lain meminjamkan = “lend”.', 'Tú “borrow” (pides prestado); la otra persona te lo “lends”.') },
    { id: 'see-you', level: 'beginner', text: 'See you next class!', match: ['next class', 'goodbye', 'bye', 'see you'],
      meaning: L7('다음 수업에 만나요!', 'See you next class!', '次の授業で会いましょう！', '下节课见！', 'Hẹn gặp ở buổi học sau nhé!', 'Sampai jumpa di kelas berikutnya!', '¡Nos vemos en la próxima clase!'),
      tip: L7("수업 끝 인사는 'Goodbye'보다 'See you next class!'가 훨씬 다정해요", 'At the end of class, “See you next class!” sounds much warmer than “Goodbye”.', '授業の終わりのあいさつは「Goodbye」より「See you next class!」のほうがずっと温かいです。', '下课时说“See you next class!”比“Goodbye”亲切得多。', 'Cuối giờ học, “See you next class!” ấm áp hơn hẳn “Goodbye”.', 'Di akhir kelas, “See you next class!” jauh lebih hangat daripada “Goodbye”.', 'Al final de clase, “See you next class!” suena mucho más cálido que “Goodbye”.') },
    { id: 'thanks', level: 'beginner', text: 'Thanks a lot!', match: ['thank'],
      meaning: L7('정말 고마워요!', 'Thanks a lot!', '本当にありがとう！', '非常感谢！', 'Cảm ơn nhiều nhé!', 'Terima kasih banyak!', '¡Muchas gracias!'),
      tip: L7("'Thank you'보다 'Thanks a lot!'이 가볍고 친근해요", '“Thanks a lot!” feels lighter and friendlier than a formal “Thank you”.', '「Thank you」より「Thanks a lot!」のほうが軽くて親しみやすいです。', '“Thanks a lot!”比正式的“Thank you”更轻松亲切。', '“Thanks a lot!” nhẹ nhàng, thân thiện hơn “Thank you” trang trọng.', '“Thanks a lot!” terasa lebih ringan dan akrab daripada “Thank you” yang formal.', '“Thanks a lot!” suena más ligero y cercano que un formal “Thank you”.') },
    { id: 'passport', level: 'inter', text: "Here's my passport.", match: ['passport'],
      meaning: L7('여권 여기 있습니다', 'Here is my passport', 'パスポートはこちらです', '这是我的护照', 'Hộ chiếu của tôi đây', 'Ini paspor saya', 'Aquí está mi pasaporte'),
      tip: L7("\"Here is\"는 \"Here's\"로 줄여요", 'Natives contract “Here is” to “Here’s”.', '“Here is”は“Here’s”と縮めます。', '把“Here is”缩成“Here’s”。', 'Người bản xứ nói gộp “Here is” thành “Here’s”.', 'Penutur asli menyingkat “Here is” menjadi “Here’s”.', 'Los nativos contraen “Here is” en “Here’s”.') },
    { id: 'help', level: 'both', text: 'Could you help me, please?', match: ['help'],
      meaning: L7('도와주실 수 있나요?', 'Could you help me, please?', '手伝っていただけますか？', '能帮我一下吗？', 'Bạn giúp tôi được không?', 'Bisakah Anda membantu saya?', '¿Podría ayudarme, por favor?'),
      tip: L7("도와 달라고 할 땐 'Could you ~, please?'가 가장 공손해요", '“Could you …, please?” is the most polite way to ask for help.', 'お願いするときは「Could you …, please?」が一番丁寧です。', '请人帮忙时“Could you …, please?”最礼貌。', 'Khi nhờ giúp đỡ, “Could you …, please?” là lịch sự nhất.', 'Saat minta bantuan, “Could you …, please?” paling sopan.', 'Para pedir ayuda, “Could you …, please?” es lo más cortés.') },
    { id: 'checkin-bag', level: 'inter', text: "I'd like to check in my bag.", match: ['check in', 'checkin', 'bag', 'luggage'],
      meaning: L7('가방을 맡기고 싶어요 (체크인)', 'I’d like to check in my bag', '荷物を預けたいです', '我想托运行李', 'Tôi muốn ký gửi hành lý', 'Saya mau check-in tas', 'Quiero facturar mi maleta'),
      tip: L7("'I'd like to'는 'I would like to'를 줄여 일상에서 자주 쓰는 말이에요", '“I’d like to” is simply “I would like to” squeezed into everyday speech.', '「I’d like to」は「I would like to」を縮めた日常表現です。', '“I’d like to”就是“I would like to”的日常缩写。', '“I’d like to” chính là cách nói gọn của “I would like to” hằng ngày.', '“I’d like to” adalah singkatan “I would like to” yang sering dipakai.', '“I’d like to” es simplemente “I would like to” en el habla diaria.') },
    { id: 'presentation', level: 'inter', text: "Today, I'd like to talk about...", match: ['presentation', 'present', 'talk about'],
      meaning: L7('발표를 시작할 때 하는 첫 문장이에요', 'The opening line of a class presentation', '発表の最初の一文です', '发表时的开场白', 'Câu mở đầu khi thuyết trình', 'Kalimat pembuka presentasi', 'La frase para abrir una presentación'),
      tip: L7("발표 첫 문장은 \"Today, I'd like to talk about...\"로 시작해 보세요", 'Start with “Today, I’d like to talk about…” — a natural, confident opener.', '発表は「Today, I’d like to talk about…」で始めると自然で落ち着きます。', '发表时用“Today, I’d like to talk about…”开头自然又自信。', 'Mở đầu bằng “Today, I’d like to talk about…” nghe tự nhiên và tự tin.', 'Mulailah dengan “Today, I’d like to talk about…” agar terdengar alami dan percaya diri.', 'Empieza con “Today, I’d like to talk about…”: suena natural y seguro.') },
    { id: 'question', level: 'both', text: 'Could I ask a quick question?', match: ['question', 'ask'],
      meaning: L7('잠깐 질문해도 돼요?', 'Could I ask a quick question?', 'ちょっと質問してもいいですか？', '我可以快速问个问题吗？', 'Tôi hỏi nhanh một câu được không?', 'Boleh saya tanya sebentar?', '¿Puedo hacer una pregunta rápida?'),
      tip: L7("수업 중 질문할 땐 'Could I ask a quick question?' 한 문장이면 돼요", 'One line is enough to jump in during class: “Could I ask a quick question?”', '授業中に質問するときは「Could I ask a quick question?」の一文で十分です。', '上课提问时一句“Could I ask a quick question?”就够了。', 'Giữa giờ học chỉ cần một câu: “Could I ask a quick question?”', 'Saat ingin bertanya di kelas, satu kalimat cukup: “Could I ask a quick question?”', 'En clase basta una frase: “Could I ask a quick question?”') },
  ],
};

function norm(s) {
  return String(s || '').toLowerCase().replace(/[\s.,!?~·'"’“”()[\]\-]/g, '');
}

/**
 * 한 판에서 만난 오답(최우선) → 만난 표현(퀴즈·미션) → 로비 대표 생활 영어 순으로 3개를 고른다.
 * @param {{place?:string, level?:string, wrongTexts?:string[], seenTexts?:string[], count?:number}} opts
 * @returns {Array<{id:string, text:string, meaning:string[], tip:string[], tag:'wrong'|'seen'|'key'}>}
 */
export function pickReviewExpressions({ place = 'lobby', level = 'beginner', wrongTexts = [], seenTexts = [], count = 3 } = {}) {
  const bank = REVIEW_BANKS[place] || REVIEW_BANKS.lobby;
  const chosen = [];
  const has = (id) => chosen.some((c) => c.id === id);
  const findEntry = (text) => {
    const n = norm(text);
    if (!n) return null;
    return bank.find((e) => (e.match || []).some((k) => n.includes(norm(k))));
  };
  (wrongTexts || []).forEach((t) => { const e = findEntry(t); if (e && !has(e.id) && chosen.length < count) chosen.push({ ...e, tag: 'wrong' }); });
  (seenTexts || []).forEach((t) => { const e = findEntry(t); if (e && !has(e.id) && chosen.length < count) chosen.push({ ...e, tag: 'seen' }); });
  const lvOrder = (e) => (e.level === level ? 0 : e.level === 'both' ? 1 : 2);
  bank.filter((e) => !has(e.id)).sort((a, b) => lvOrder(a) - lvOrder(b)).forEach((e) => { if (chosen.length < count) chosen.push({ ...e, tag: 'key' }); });
  return chosen.slice(0, count);
}
