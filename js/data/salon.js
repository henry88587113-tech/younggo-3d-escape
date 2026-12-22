// 영고학원 3D 영어 방탈출 — 💇 영어 헤어샵 3D 미로형 방탈출 데이터
//   · 미로: 8 × 6 칸(칸 2m = 16m × 12m) · 구역 5개
//     A 체크인 & 예약 → B 헤어컷 상담 → C 샴푸 & 워시 → D 염색 & 펌 → E 스타일링 & 계산 → EXIT
//   · 문 5개가 구역 경계를 막고 있음: 문 n = 지금 서 있는 구역 n 의 미니게임 3문제를 풀면 열림 · 문 5 = 동쪽 벽 EXIT 문
//   · 문마다 실생활 영어 3문제 × 5구역 = 15문제 · 5종 미니게임(choice · fill · scramble · listen · type) 각 3문제
//   · 한국인 영어 학습자 대상(기준 #9): UI 안내·힌트는 기본 한국어(ko), 목표 표현은 자연스러운 원어민 영어(en) · 7개국어 토글 지원
//   · 정답은 언제나 1개 (옵션은 런타임에 섞고, correct 인덱스로만 판정)
//   · 훈련 모드 ? 없음 / 배틀 모드 ?mode=battle · ?tournament=1 (문제당 20초)
import { getLang } from '../core/i18n.js';

// ---------- 7개국어 (KO · EN · JA · ZH · VI · ID · ES) ----------
export const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const R = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const SALON_I18N = {
  // 상단 · 공통
  'salon.title': R('영어 헤어샵 3D 미로', 'English Hair Salon 3D Maze', '英語ヘアサロン3D迷路', '英语美发沙龙3D迷宫', 'Mê cung 3D tiệm tóc tiếng Anh', 'Labirin 3D Salon Rambut Bahasa Inggris', 'Laberinto 3D de peluquería en inglés'),
  'salon.broadcastOpen': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'salon.battle': R('⚔️ 배틀 모드 · 문제당 20초', '⚔️ Battle mode · 20s per question', '⚔️ バトルモード・問題ごと20秒', '⚔️ 对战模式 · 每题20秒', '⚔️ Chế độ đấu · 20 giây mỗi câu', '⚔️ Mode duel · 20 dtk per soal', '⚔️ Modo batalla · 20 s por pregunta'),
  'salon.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'salon.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'salon.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'salon.distTop': R('🧭 {n}번 문({zone})까지 {dist}m', '🧭 Door {n} ({zone}) · {dist}m', '🧭 {n}番ドア（{zone}）まで {dist}m', '🧭 距{n}号门（{zone}）{dist}m', '🧭 Cửa {n} ({zone}) · {dist}m', '🧭 Pintu {n} ({zone}) · {dist}m', '🧭 Puerta {n} ({zone}) · {dist}m'),
  'salon.arrivedTop': R('🚪 {n}번 문 도착! 문제를 풀어 주세요', '🚪 Door {n} reached! Solve the quiz', '🚪 {n}番ドアに到着！問題を解こう', '🚪 到达{n}号门！请答题', '🚪 Đã đến cửa {n}! Hãy giải câu đố', '🚪 Sampai di pintu {n}! Jawab soalnya', '🚪 ¡Llegaste a la puerta {n}! Resuelve el reto'),
  'salon.qCount': R('문제 {k}/3', 'Question {k}/3', '問題 {k}/3', '第 {k}/3 题', 'Câu {k}/3', 'Soal {k}/3', 'Pregunta {k}/3'),
  'salon.qTotal': R('15문제', '15 questions', '15問', '15题', '15 câu', '15 soal', '15 preguntas'),
  'salon.nextZoneExit': R('EXIT 밖', 'Outside EXIT', 'EXITの外', 'EXIT 外面', 'Ngoài EXIT', 'Luar EXIT', 'Fuera del EXIT'),
  'salon.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'salon.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'salon.timeout': R('⏰ 시간 초과! 0점 · 다음 문제로', '⏰ Time up! 0 pts · next question', '⏰ 時間切れ！0点・次の問題へ', '⏰ 超时！0分 · 下一题', '⏰ Hết giờ! 0 điểm · câu tiếp theo', '⏰ Waktu habis! 0 poin · soal berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente pregunta'),

  // 구역
  'zone.A': R('체크인 & 예약', 'Check-in & Booking', '受付・予約', '前台与预约', 'Check-in & đặt lịch', 'Check-in & Reservasi', 'Recepción y reserva'),
  'zone.B': R('헤어컷 상담', 'Haircut Consultation', 'カット相談', '剪发咨询', 'Tư vấn cắt tóc', 'Konsultasi Potong Rambut', 'Consulta de corte'),
  'zone.C': R('샴푸 & 워시', 'Shampoo & Wash', 'シャンプー・洗髪', '洗发与冲洗', 'Gội đầu', 'Keramas & Cuci', 'Champú y lavado'),
  'zone.D': R('염색 & 펌', 'Coloring & Perm', 'カラー・パーマ', '染发与烫发', 'Nhuộm & uốn', 'Warna & Perm', 'Color y permanente'),
  'zone.E': R('스타일링 & 계산', 'Styling & Checkout', 'スタイリング・会計', '造型与结账', 'Tạo kiểu & thanh toán', 'Styling & Pembayaran', 'Peinado y pago'),

  'door.n': R('{n}번 문', 'Door {n}', '{n}番ドア', '{n}号门', 'Cửa {n}', 'Pintu {n}', 'Puerta {n}'),

  // 미니게임 종류
  'game.choice': R('표현 고르기', 'Multiple choice', '表現を選ぶ', '选择表达', 'Chọn cách nói', 'Pilih ungkapan', 'Elegir expresión'),
  'game.fill': R('빈칸 채우기', 'Fill in the blank', '空欄うめ', '填空', 'Điền vào chỗ trống', 'Isi rumpang', 'Completar el espacio'),
  'game.scramble': R('문장 나열', 'Sentence scramble', '文の並べ替え', '句子排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'game.listen': R('듣기 고르기', 'Listening', '聞いて選ぶ', '听音选择', 'Nghe chọn đáp án', 'Dengar lalu pilih', 'Escuchar y elegir'),
  'game.type': R('타이핑', 'Typing', 'タイピング', '打字', 'Gõ chữ', 'Mengetik', 'Escribir'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {n}번 문 · {zone}', 'Next goal: Door {n} · {zone}', '次の目標：{n}番ドア・{zone}', '下一目标：{n}号门 · {zone}', 'Mục tiêu tiếp theo: Cửa {n} · {zone}', 'Tujuan berikutnya: Pintu {n} · {zone}', 'Siguiente meta: Puerta {n} · {zone}'),
  'guide.sub': R('바닥 화살표를 따라 미로를 지나가요. 문 앞에서 영어 문제 3개를 풀면 문이 열려요!', 'Follow the floor arrows through the maze. Solve 3 English questions at the door to open it!', '床の矢印に沿って迷路を進み、ドアの前で英語問題3問を解くとドアが開きます！', '沿着地面箭头穿过迷宫，在门前答对3道英语题就能开门！', 'Đi theo mũi tên trên sàn qua mê cung. Giải 3 câu tiếng Anh ở cửa để mở cửa!', 'Ikuti panah di lantai melewati labirin. Jawab 3 soal bahasa Inggris di pintu untuk membukanya!', 'Sigue las flechas del suelo por el laberinto. ¡Responde 3 preguntas de inglés en la puerta para abrirla!'),
  'guide.go': R('🧭 바로 안내 (걸어가기)', '🧭 Guide me (walk)', '🧭 案内する（歩く）', '🧭 带我去（走路）', '🧭 Dẫn đường (đi bộ)', '🧭 Antar saya (jalan)', '🧭 Guiarme (caminar)'),
  'guide.auto': R('🚶 자동 이동', '🚶 Auto move', '🚶 自動移動', '🚶 自动移动', '🚶 Tự động đi', '🚶 Jalan otomatis', '🚶 Avance automático'),
  'guide.autoOn': R('🚶 자동 이동 ON', '🚶 Auto move ON', '🚶 自動移動 ON', '🚶 自动移动 ON', '🚶 Tự động đi ON', '🚶 Jalan otomatis ON', '🚶 Avance automático ON'),
  'guide.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動 OFF', '🚶 自动移动 OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'guide.autoTip': R('벽을 피해 다음 문까지 자동으로 걸어가요 · 문제는 내가 직접 풀어요!', 'Walks to the next door without crossing walls · you solve the quiz yourself!', '壁を避けて次のドアまで自動で歩きます・問題は自分で解きます！', '自动绕开墙壁走到下一扇门 · 题目由你自己来答！', 'Tự đi đến cửa tiếp theo mà không xuyên tường · bạn tự giải câu đố nhé!', 'Berjalan ke pintu berikutnya tanpa menembus dinding · kamu sendiri yang menjawab soal!', 'Camina hasta la siguiente puerta sin atravesar paredes · ¡el reto lo resuelves tú!'),
  'guide.arrivedBanner': R('🚪 문 앞 도착! 문제를 풀고 문을 여세요', '🚪 At the door! Solve the quiz to open it', '🚪 ドアの前に到着！問題を解いて開けよう', '🚪 到达门前！答题开门', '🚪 Đã đến cửa! Giải câu đố để mở', '🚪 Di depan pintu! Jawab soal untuk membuka', '🚪 ¡En la puerta! Resuelve para abrir'),
  'guide.hintChip': R('💡 막히면 화면 아래 힌트를 따라 눌러도 돼요', '💡 Stuck? You can always follow the hint and tap to open', '💡 困ったらヒントを押して進めます', '💡 卡住时可按提示继续', '💡 Bí quá? Cứ theo gợi ý mà bấm tiếp nhé', '💡 Bingung? Ikuti petunjuk lalu ketuk untuk lanjut', '💡 ¿Atascado? Sigue la pista y toca para avanzar'),

  // 퀴즈
  'quiz.choicePrompt': R('알맞은 영어 표현을 고르세요', 'Choose the right English expression', '正しい英語表現を選びましょう', '请选择正确的英语表达', 'Chọn cách nói tiếng Anh đúng', 'Pilih ungkapan bahasa Inggris yang tepat', 'Elige la expresión correcta en inglés'),
  'quiz.fillPrompt': R('빈칸에 알맞은 단어를 고르세요', 'Choose the right word for the blank', '空欄に合う言葉を選びましょう', '选择正确的词填入空格', 'Chọn từ đúng điền vào chỗ trống', 'Pilih kata yang tepat untuk rumpang', 'Elige la palabra correcta para el espacio'),
  'quiz.scramblePrompt': R('단어 블록을 순서대로 눌러 영어 문장을 완성하세요', 'Tap the word blocks in order to make the English sentence', 'ブロックを順に押して英語の文を作りましょう', '按顺序点击积木组成英语句子', 'Bấm các khối theo thứ tự để tạo câu tiếng Anh', 'Ketuk balok secara berurutan untuk membuat kalimat bahasa Inggris', 'Toca los bloques en orden para formar la frase en inglés'),
  'quiz.listenPrompt': R('🔊 영어 음성을 듣고 알맞은 문장을 고르세요', '🔊 Listen and choose the right sentence', '🔊 音声を聞いて正しい文を選びましょう', '🔊 听录音选择正确的句子', '🔊 Nghe và chọn câu đúng', '🔊 Dengar dan pilih kalimat yang tepat', '🔊 Escucha y elige la frase correcta'),
  'quiz.typePrompt': R('뜻에 맞는 영어 문장을 써 보세요', 'Type the English sentence that matches the meaning', '意味に合う英語の文を書きましょう', '请写出符合意思的英语句子', 'Viết câu tiếng Anh đúng với nghĩa', 'Tulis kalimat bahasa Inggris sesuai artinya', 'Escribe la frase en inglés que corresponde al significado'),
  'quiz.listen': R('🔊 듣기', '🔊 Listen', '🔊 聞く', '🔊 听', '🔊 Nghe', '🔊 Dengar', '🔊 Escuchar'),
  'quiz.listenSlow': R('🐢 0.75x 천천히', '🐢 0.75x slow', '🐢 0.75倍ゆっくり', '🐢 0.75倍慢速', '🐢 0.75x chậm', '🐢 0.75x pelan', '🐢 0.75x lento'),
  'quiz.listenNormal': R('🔊 1.0x 보통', '🔊 1.0x normal', '🔊 1.0倍ふつう', '🔊 1.0倍正常', '🔊 1.0x bình thường', '🔊 1.0x normal', '🔊 1.0x normal'),
  'quiz.check': R('✅ 확인', '✅ Check', '✅ 確認', '✅ 确认', '✅ Kiểm tra', '✅ Periksa', '✅ Comprobar'),
  'quiz.clear': R('⌫ 지우기', '⌫ Clear', '⌫ 消す', '⌫ 清除', '⌫ Xóa', '⌫ Hapus', '⌫ Borrar'),
  'quiz.inputPh': R('여기에 영어로 써 보세요', 'Type here in English', 'ここに英語で書いてみよう', '在这里用英语写写看', 'Viết tiếng Anh ở đây nhé', 'Tulis bahasa Inggris di sini', 'Escribe aquí en inglés'),
  'quiz.chipsLabel': R('단어 버튼을 눌러도 돼요', 'You can tap the word buttons too', '単語ボタンを押してもOK', '也可以点单词按钮', 'Bạn cũng có thể bấm nút từ', 'Kamu juga bisa mengetuk tombol kata', 'También puedes tocar los botones de palabras'),
  'quiz.meaningLabel': R('뜻', 'Meaning', '意味', '意思', 'Nghĩa', 'Arti', 'Significado'),
  'quiz.correct': R('정답! 🎉', 'Correct! 🎉', '正解！🎉', '答对了！🎉', 'Chính xác! 🎉', 'Benar! 🎉', '¡Correcto! 🎉'),
  'quiz.correctOpen': R('정답! 🎉 문이 열려요!', 'Correct! 🎉 The door opens!', '正解！🎉 ドアが開きます！', '答对了！🎉 门开了！', 'Chính xác! 🎉 Cửa mở rồi!', 'Benar! 🎉 Pintunya terbuka!', '¡Correcto! 🎉 ¡La puerta se abre!'),
  'quiz.wrong1': R('아쉬워요! 힌트를 볼까요?', 'Not quite! Here is a hint', 'おしい！ヒントを見よう', '差一点！看看提示吧', 'Suýt đúng rồi! Xem gợi ý nhé', 'Hampir benar! Lihat petunjuknya', '¡Casi! Mira la pista'),
  'quiz.wrong2': R('괜찮아요! 정답을 알려 줄게요', 'It is okay! Here is the answer', '大丈夫！正解を教えるね', '没关系！告诉你正确答案', 'Không sao! Đây là đáp án', 'Tidak apa-apa! Ini jawabannya', '¡No pasa nada! Esta es la respuesta'),
  'quiz.hint': R('💡 힌트', '💡 Hint', '💡 ヒント', '💡 提示', '💡 Gợi ý', '💡 Petunjuk', '💡 Pista'),
  'quiz.answer': R('정답', 'Answer', '正解', '正确答案', 'Đáp án', 'Jawaban', 'Respuesta'),
  'quiz.follow': R('👉 정답 따라 누르고 계속하기', '👉 Follow the answer & continue', '👉 正解を押して次へ', '👉 跟着点答案并继续', '👉 Bấm theo đáp án rồi tiếp tục', '👉 Ikuti jawaban lalu lanjut', '👉 Toca la respuesta y continúa'),
  'quiz.reviewLater': R('🔄 나중에 복습', '🔄 Review later', '🔄 あとで復習', '🔄 以后复习', '🔄 Ôn lại sau', '🔄 Tinjau nanti', '🔄 Repasar después'),
  'quiz.doorOpened': R('문이 열렸어요! 다음 문으로 가요 →', 'The door is open! On to the next door →', 'ドアが開きました！次のドアへ →', '门开了！去下一扇门 →', 'Cửa đã mở! Đi tới cửa tiếp theo →', 'Pintu terbuka! Lanjut ke pintu berikutnya →', '¡Puerta abierta! Vamos a la siguiente →'),
  'quiz.answerIs': R('정답: {ans}', 'Answer: {ans}', '正解：{ans}', '正确答案：{ans}', 'Đáp án: {ans}', 'Jawaban: {ans}', 'Respuesta: {ans}'),
  'quiz.tryAgain': R('다시 골라 보세요', 'Try again', 'もう一度選ぼう', '再选一次', 'Chọn lại nhé', 'Coba pilih lagi', 'Elige otra vez'),
  'quiz.doorOf': R('문 {n}/5', 'Door {n}/5', 'ドア {n}/5', '门 {n}/5', 'Cửa {n}/5', 'Pintu {n}/5', 'Puerta {n}/5'),

  // 이벤트 로그
  'log.start': R('헤어샵 미로 입장! 1번 문 체크인 & 예약 도전', 'Entered the salon maze! Door 1: Check-in & Booking', 'ヘアサロンの迷路に入場！1番ドア・受付予約に挑戦', '进入美发店迷宫！挑战1号门 前台与预约', 'Đã vào mê cung tiệm tóc! Thử thách cửa 1: Check-in & đặt lịch', 'Masuk labirin salon! Tantangan pintu 1: Check-in & Reservasi', '¡Entraste al laberinto del salón! Reto de la puerta 1: Recepción y reserva'),
  'log.arrive': R('문 {n} 도착 · {zone}', 'Door {n} reached · {zone}', '{n}番ドアに到着・{zone}', '到达{n}号门 · {zone}', 'Đến cửa {n} · {zone}', 'Sampai di pintu {n} · {zone}', 'Llegaste a la puerta {n} · {zone}'),
  'log.hint': R('문 {n} 문제 {k} 힌트 사용', 'Door {n} Q{k}: hint used', '{n}番ドア 問題{k}：ヒント使用', '{n}号门 第{k}题：使用提示', 'Cửa {n} câu {k}: dùng gợi ý', 'Pintu {n} soal {k}: pakai petunjuk', 'Puerta {n} preg. {k}: pista usada'),
  'log.pass': R('문 {n} 문제 {k} 통과! +{pts}점', 'Door {n} Q{k} cleared! +{pts} pts', '{n}番ドア 問題{k} 突破！+{pts}点', '{n}号门 第{k}题通过！+{pts}分', 'Qua cửa {n} câu {k}! +{pts} điểm', 'Lolos pintu {n} soal {k}! +{pts} poin', '¡Puerta {n} preg. {k} superada! +{pts} pts'),
  'log.review': R('문 {n} 문제 {k} 정답 공개로 통과 +{pts}점 · 🔄 나중에 복습', 'Door {n} Q{k} passed with answer reveal +{pts} pts · 🔄 Review later', '{n}番ドア 問題{k} 正解公開で突破 +{pts}点・🔄 あとで復習', '{n}号门 第{k}题 看答案通过 +{pts}分 · 🔄 以后复习', 'Qua cửa {n} câu {k} nhờ xem đáp án +{pts} điểm · 🔄 Ôn lại sau', 'Lolos pintu {n} soal {k} dengan jawaban +{pts} poin · 🔄 Tinjau nanti', 'Puerta {n} preg. {k} superada con respuesta +{pts} pts · 🔄 Repasar después'),
  'log.timeout': R('문 {n} 문제 {k} 시간 초과 · 0점 → 다음 문제', 'Door {n} Q{k} time up · 0 pts → next question', '{n}番ドア 問題{k} 時間切れ・0点 → 次の問題', '{n}号门 第{k}题 超时 · 0分 → 下一题', 'Cửa {n} câu {k} hết giờ · 0 điểm → câu tiếp theo', 'Pintu {n} soal {k} waktu habis · 0 poin → soal berikutnya', 'Puerta {n} preg. {k} tiempo agotado · 0 pts → siguiente pregunta'),
  'log.timeHint': R('문 {n} 문제 {k} 20초 경과 → 힌트 ON', 'Door {n} Q{k}: 20s passed → hint ON', '{n}番ドア 問題{k} 20秒経過 → ヒントON', '{n}号门 第{k}题 过了20秒 → 提示 ON', 'Cửa {n} câu {k} quá 20 giây → bật gợi ý', 'Pintu {n} soal {k} lewat 20 dtk → petunjuk ON', 'Puerta {n} preg. {k}: pasaron 20 s → pista ON'),
  'log.open': R('문 {n} 열림! 🟢', 'Door {n} opened! 🟢', '{n}番ドアが開きました！🟢', '{n}号门已打开！🟢', 'Cửa {n} đã mở! 🟢', 'Pintu {n} terbuka! 🟢', '¡Puerta {n} abierta! 🟢'),
  'log.autoOn': R('🚶 자동 이동 ON — 다음 문까지 자동으로 걸어가요', '🚶 Auto move ON — walking to the next door', '🚶 自動移動ON — 次のドアまで自動で歩きます', '🚶 自动移动ON — 自动走到下一扇门', '🚶 Tự động đi ON — tự đi đến cửa tiếp theo', '🚶 Jalan otomatis ON — berjalan ke pintu berikutnya', '🚶 Avance automático ON — camina hasta la siguiente puerta'),
  'log.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動OFF', '🚶 自动移动OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'log.autoArrive': R('자동 안내 도착 — 문제는 직접 풀어요!', 'Auto-guided arrival — you solve the quiz!', '自動案内で到着 — 問題は自分で解こう！', '自动引导到达 — 题目要自己答哦！', 'Đã tự động đến — bạn tự giải câu đố nhé!', 'Tiba dengan pemandu otomatis — jawab sendiri ya!', '¡Llegada guiada — el reto lo resuelves tú!'),
  'log.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'log.demo': R('▶ AI 관전 데모 시작', '▶ AI demo started', '▶ AI観戦デモ開始', '▶ AI观战演示开始', '▶ Bắt đầu demo AI', '▶ Demo AI dimulai', '▶ Demo de IA iniciado'),
  'log.done': R('🏆 EXIT 탈출 성공! {score}점 · {time}', '🏆 EXIT escape complete! {score} pts · {time}', '🏆 EXIT脱出成功！{score}点・{time}', '🏆 EXIT 逃脱成功！{score}分 · {time}', '🏆 Thoát EXIT thành công! {score} điểm · {time}', '🏆 Berhasil kabur lewat EXIT! {score} poin · {time}', '¡🏆 Escape por el EXIT completado! {score} pts · {time}'),

  // 완료 화면
  'done.title': R('🏆 EXIT 탈출 성공!', '🏆 EXIT escape complete!', '🏆 EXIT脱出成功！', '🏆 EXIT 逃脱成功！', '🏆 Thoát EXIT thành công!', '🏆 Berhasil kabur lewat EXIT!', '¡🏆 Escape por el EXIT completado!'),
  'done.sub': R('헤어샵 미로 5개 구역에서 실생활 영어 15문제를 모두 풀었어요!', 'You answered all 15 real-life English questions across the 5 salon zones!', 'ヘアサロンの迷路5エリアで実生活英語15問を全部解きました！', '你在美发店迷宫的5个区域完成了15道生活英语题！', 'Bạn đã giải hết 15 câu tiếng Anh thực tế ở 5 khu vực tiệm tóc!', 'Kamu menjawab semua 15 soal bahasa Inggris di 5 area salon!', '¡Respondiste las 15 preguntas de inglés real en las 5 zonas del salón!'),
  'done.time': R('걸린 시간', 'Time', 'かかった時間', '用时', 'Thời gian', 'Waktu', 'Tiempo'),
  'done.score': R('점수', 'Score', 'スコア', '得分', 'Điểm', 'Skor', 'Puntos'),
  'done.review': R('복습할 문제', 'To review', '復習する問題', '要复习的题', 'Cần ôn lại', 'Perlu ditinjau', 'Para repasar'),
  'done.hints': R('힌트 사용', 'Hints used', 'ヒント使用', '使用提示', 'Đã dùng gợi ý', 'Petunjuk dipakai', 'Pistas usadas'),
  'done.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'done.reviewBadge': R('🔄 나중에 복습 {n}개', '🔄 Review later ×{n}', '🔄 あとで復習 {n}個', '🔄 以后复习 {n}个', '🔄 Ôn lại sau ×{n}', '🔄 Tinjau nanti ×{n}', '🔄 Repasar después ×{n}'),
  'done.reviewTitle': R('🔄 나중에 복습할 영어 문장', '🔄 English sentences to review later', '🔄 あとで復習する英文', '🔄 以后要复习的英语句子', '🔄 Câu tiếng Anh cần ôn lại sau', '🔄 Kalimat bahasa Inggris untuk ditinjau nanti', '🔄 Frases en inglés para repasar después'),
  'done.reviewNote': R('정답을 본 문제예요. 다음에 꼭 다시 풀어 봐요!', 'You saw the answer for these. Try them again next time!', '正解を見た問題です。次は必ず自分で解いてみよう！', '这些是看过答案的题，下次一定要自己再答一遍！', 'Đây là câu bạn đã xem đáp án. Lần sau hãy tự giải lại nhé!', 'Ini soal yang jawabannya kamu lihat. Coba jawab sendiri lain kali!', 'Viste la respuesta de estas. ¡Inténtalas otra vez la próxima vez!'),
  'done.again': R('🔄 다시 도전', '🔄 Play again', '🔄 もう一度', '🔄 再来一次', '🔄 Chơi lại', '🔄 Main lagi', '🔄 Jugar otra vez'),
  'done.home': R('🏠 홈으로', '🏠 Home', '🏠 ホームへ', '🏠 回首页', '🏠 Về trang chủ', '🏠 Ke beranda', '🏠 Inicio'),
  'done.broadcast': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),

  // 중계화면
  'b.title': R('💇 영어 헤어샵 3D 미로', '💇 English Hair Salon 3D Maze', '💇 英語ヘアサロン3D迷路', '💇 英语美发沙龙3D迷宫', '💇 Mê cung 3D tiệm tóc tiếng Anh', '💇 Labirin 3D Salon Rambut', '💇 Laberinto 3D peluquería en inglés'),
  'b.live': R('LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE'),
  'b.door': R('DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5', 'DOOR {n}/5'),
  'b.doorDone': R('EXIT 탈출!', 'EXIT ESCAPED!', 'EXIT脱出！', 'EXIT 逃脱！', 'Thoát EXIT!', 'Kabur lewat EXIT!', '¡Salida EXIT!'),
  'b.q': R('문제 {k}/3', 'Q {k}/3', '問題 {k}/3', '第 {k}/3 题', 'Câu {k}/3', 'Soal {k}/3', 'Preg. {k}/3'),
  'b.qTotal': R('15문제', '15 QUESTIONS', '15問', '15题', '15 CÂU', '15 SOAL', '15 PREGUNTAS'),
  'b.score': R('점수', 'SCORE', 'スコア', '得分', 'ĐIỂM', 'SKOR', 'PUNTOS'),
  'b.time': R('경과 시간', 'ELAPSED', '経過時間', '用时', 'THỜI GIAN', 'WAKTU', 'TIEMPO'),
  'b.progress': R('진행률', 'PROGRESS', '進行率', '进度', 'TIẾN ĐỘ', 'KEMAJUAN', 'PROGRESO'),
  'b.auto': R('🚶 자동 안내', '🚶 AUTO-GUIDED', '🚶 自動案内', '🚶 自动引导', '🚶 DẪN ĐƯỜNG TỰ ĐỘNG', '🚶 PEMANDU OTOMATIS', '🚶 GUÍA AUTOMÁTICA'),
  'b.manual': R('✋ 수동', '✋ MANUAL', '✋ 手動', '✋ 手动', '✋ THỦ CÔNG', '✋ MANUAL', '✋ MANUAL'),
  'b.events': R('📜 실시간 이벤트', '📜 LIVE EVENTS', '📜 リアルタイムイベント', '📜 实时事件', '📜 SỰ KIỆN TRỰC TIẾP', '📜 ACARA LANGSUNG', '📜 EVENTOS EN VIVO'),
  'b.waiting': R('플레이 화면을 기다리는 중…', 'Waiting for the player screen…', 'プレイ画面を待っています…', '正在等待游戏画面…', 'Đang chờ màn hình chơi…', 'Menunggu layar pemain…', 'Esperando la pantalla del jugador…'),
  'b.waitingSub': R('#/salon 에서 플레이를 시작하거나 ▶ AI 관전 데모를 눌러 보세요', 'Start playing at #/salon, or press ▶ AI demo', '#/salon でプレイを始めるか、▶ AI観戦デモを押してください', '在 #/salon 开始游戏，或点击 ▶ AI 观战演示', 'Bắt đầu chơi ở #/salon hoặc bấm ▶ Demo AI', 'Mulai bermain di #/salon atau tekan ▶ Demo AI', 'Empieza a jugar en #/salon o pulsa ▶ Demo IA'),
  'b.connected': R('🟢 실시간 연결됨', '🟢 Live connected', '🟢 リアルタイム接続中', '🟢 实时已连接', '🟢 Đã kết nối trực tiếp', '🟢 Terhubung langsung', '🟢 Conectado en vivo'),
  'b.standalone': R('⚪ 대기 중', '⚪ Standby', '⚪ 待機中', '⚪ 待机中', '⚪ Đang chờ', '⚪ Siaga', '⚪ En espera'),
  'b.demo': R('▶ AI 관전 데모', '▶ AI demo', '▶ AI観戦デモ', '▶ AI观战演示', '▶ Demo xem AI', '▶ Demo AI', '▶ Demo IA'),
  'b.demoStop': R('⏹ 데모 정지', '⏹ Stop demo', '⏹ デモ停止', '⏹ 停止演示', '⏹ Dừng demo', '⏹ Hentikan demo', '⏹ Detener demo'),
  'b.openPlayer': R('🎮 플레이 화면 열기', '🎮 Open player', '🎮 プレイ画面を開く', '🎮 打开游戏画面', '🎮 Mở màn hình chơi', '🎮 Buka layar pemain', '🎮 Abrir pantalla de juego'),
  'b.win': R('EXIT 탈출 성공!', 'EXIT ESCAPE SUCCESS!', 'EXIT脱出成功！', 'EXIT 逃脱成功！', 'THOÁT EXIT THÀNH CÔNG!', 'BERHASIL KABUR LEWAT EXIT!', '¡ESCAPE POR EL EXIT LOGRADO!'),
  'b.winSub': R('5개 문 · 15문제 완주 · {score}점 · {time}', '5 doors · 15 questions · {score} pts · {time}', '5ドア・15問完走・{score}点・{time}', '5扇门 · 15题完成 · {score}分 · {time}', '5 cửa · 15 câu · {score} điểm · {time}', '5 pintu · 15 soal · {score} poin · {time}', '5 puertas · 15 preguntas · {score} pts · {time}'),
  'b.zone': R('구역', 'ZONE', 'エリア', '区域', 'KHU VỰC', 'AREA', 'ZONA'),
  'b.quiz': R('미니게임', 'MINI-GAME', 'ミニゲーム', '小游戏', 'TRÒ CHƠI', 'MINI-GAME', 'MINIJUEGO'),
  'b.hints': R('💡 힌트 {n}', '💡 Hints {n}', '💡 ヒント {n}', '💡 提示 {n}', '💡 Gợi ý {n}', '💡 Petunjuk {n}', '💡 Pistas {n}'),
  'b.wrongs': R('❌ 오답 {n}', '❌ Misses {n}', '❌ ミス {n}', '❌ 错 {n}', '❌ Sai {n}', '❌ Salah {n}', '❌ Fallos {n}'),
  'b.review': R('🔄 복습 {n}', '🔄 Review {n}', '🔄 復習 {n}', '🔄 复习 {n}', '🔄 Ôn {n}', '🔄 Tinjau {n}', '🔄 Repaso {n}'),
  'b.rotate': R('📱 가로 화면(16:9)에서 가장 잘 보여요', '📱 Best viewed in landscape (16:9)', '📱 横向き（16:9）で最も見やすいです', '📱 横屏(16:9)观看效果最佳', '📱 Xem đẹp nhất ở màn hình ngang (16:9)', '📱 Paling enak dilihat dalam mode mendatar (16:9)', '📱 Se ve mejor en horizontal (16:9)'),
  'b.demoBadge': R('관전 데모', 'DEMO', '観戦デモ', '观战演示', 'DEMO', 'DEMO', 'DEMO'),
  'b.realBadge': R('실시간 플레이', 'LIVE PLAY', 'リアルタイムプレイ', '实时游戏', 'CHƠI TRỰC TIẾP', 'PERMAINAN LANGSUNG', 'JUEGO EN VIVO'),
  'b.status': R('연결 상태', 'STATUS', '接続状態', '连接状态', 'TRẠNG THÁI', 'STATUS', 'ESTADO'),
};

export function pickLang(arr) {
  if (!arr) return '';
  if (typeof arr === 'string') return arr;
  const i = LANG_IDX[getLang()] ?? 1;
  return arr[i] ?? arr[1] ?? arr[0] ?? '';
}
export function st(key, vars) {
  const row = SALON_I18N[key];
  let s = row ? pickLang(row) : key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// ---------- 미로 기본 정보 ----------
export const MAZE = { COLS: 8, ROWS: 6, CELL: 2, WALL_H: 1.85, WALL_T: 0.22, OUTER_H: 2.6, OUTER_T: 0.3 };
const { COLS, ROWS, CELL } = MAZE;
export const ORIGIN = { x: -8, z: -6 }; // 칸(0,0)의 왼쪽-뒤 모서리

// 구역 배치 (r0 = 뒤쪽 z=-5 … r5 = 앞쪽 z=+5) · 모두 직사각형 방
export const ZONE_GRID = [
  'AABBBCCC',
  'AABBBCCC',
  'AADDDCCC',
  'AADDDEEE',
  'AADDDEEE',
  'AADDDEEE',
];
export const ZONE_BOUNDS = {
  A: { x1: -8, x2: -4, z1: -6, z2: 6 },
  B: { x1: -4, x2: 2, z1: -6, z2: -2 },
  C: { x1: 2, x2: 8, z1: -6, z2: 0 },
  D: { x1: -4, x2: 2, z1: -2, z2: 6 },
  E: { x1: 2, x2: 8, z1: 0, z2: 6 },
};
export const ZONE_IDS = ['A', 'B', 'C', 'D', 'E'];
export const ZONE_EMOJI = { A: '🛎️', B: '✂️', C: '🫧', D: '🎨', E: '💳' };
export const START_CELL = [0, 5];

// 열린 칸 경계 (문이 없는 통로) — 각 구역 안의 미로 복도 (막다른 길 · 우회로 포함)
export const OPEN_EDGES = [
  // A 체크인 & 예약 (cols 0-1 × rows 0-5)
  [0, 5, 1, 5], [1, 5, 1, 4], [1, 4, 0, 4], [0, 4, 0, 3], [0, 3, 1, 3], [1, 3, 1, 2],
  [1, 2, 1, 1], [1, 2, 0, 2], [0, 2, 0, 1], [0, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 0],
  // B 헤어컷 상담 (cols 2-4 × rows 0-1)
  [2, 1, 3, 1], [3, 1, 4, 1], [4, 1, 4, 0], [3, 1, 3, 0], [3, 0, 4, 0], [2, 1, 2, 0],
  // C 샴푸 & 워시 (cols 5-7 × rows 0-2)
  [5, 0, 6, 0], [6, 0, 7, 0], [6, 0, 6, 1], [6, 1, 5, 1], [5, 1, 5, 2], [6, 1, 7, 1],
  [7, 1, 7, 2], [7, 2, 6, 2], [6, 2, 5, 2],
  // D 염색 & 펌 (cols 2-4 × rows 2-5)
  [4, 2, 3, 2], [3, 2, 2, 2], [3, 2, 3, 3], [3, 3, 2, 3], [2, 3, 2, 4], [2, 4, 2, 5],
  [2, 4, 3, 4], [3, 4, 4, 4], [3, 4, 3, 5], [3, 5, 4, 5], [4, 5, 4, 4], [4, 2, 4, 3], [4, 3, 4, 4],
  // E 스타일링 & 계산 (cols 5-7 × rows 3-5)
  [5, 4, 5, 3], [5, 3, 6, 3], [6, 3, 7, 3], [7, 3, 7, 4], [5, 4, 6, 4], [6, 4, 7, 4],
  [6, 4, 6, 5], [5, 4, 5, 5], [7, 4, 7, 5],
];

export function cellCenter(c, r) {
  return { x: ORIGIN.x + CELL * c + CELL / 2, z: ORIGIN.z + CELL * r + CELL / 2 };
}
export function zoneAt(c, r) {
  if (c < 0 || r < 0 || c >= COLS || r >= ROWS) return null;
  return ZONE_GRID[r][c];
}
export function zoneAtWorld(x, z) {
  const c = Math.floor((x - ORIGIN.x) / CELL);
  const r = Math.floor((z - ORIGIN.z) / CELL);
  return zoneAt(c, r) || 'A';
}
export function worldToCell(x, z) {
  const c = Math.max(0, Math.min(COLS - 1, Math.floor((x - ORIGIN.x) / CELL)));
  const r = Math.max(0, Math.min(ROWS - 1, Math.floor((z - ORIGIN.z) / CELL)));
  return [c, r];
}

// ---------- 문 5개 (구역 경계를 막는 문) ----------
// · 문 n = 구역 n 의 마지막 경계에 있어요. 문 앞에 도착하면 그 구역의 영어 문제 3개가 나옵니다.
// · axis 'v' = x가 일정한 세로 벽(문이 z 방향으로 열림) · axis 'exit' = 동쪽 외벽 EXIT 문
export const DOORS = [
  { n: 1, id: 'door1', zone: 'A', cellA: [1, 1], cellB: [2, 1], axis: 'v', x: -4, z: -3, swing: 1 },
  { n: 2, id: 'door2', zone: 'B', cellA: [4, 0], cellB: [5, 0], axis: 'v', x: 2, z: -5, swing: 1 },
  { n: 3, id: 'door3', zone: 'C', cellA: [5, 2], cellB: [4, 2], axis: 'v', x: 2, z: -1, swing: -1 },
  { n: 4, id: 'door4', zone: 'D', cellA: [4, 4], cellB: [5, 4], axis: 'v', x: 2, z: 3, swing: 1 },
  { n: 5, id: 'door5', zone: 'E', cellA: [7, 4], cellB: null, axis: 'exit', x: 8, z: 3, swing: 1 },
];
DOORS.forEach((d) => {
  const a = cellCenter(d.cellA[0], d.cellA[1]);
  if (d.axis === 'exit') {
    d.doorX = 7.95; d.doorZ = d.z;
    d.approach = { x: 7.38, z: d.z };
  } else {
    d.doorX = d.x; d.doorZ = d.z;
    const dx = d.doorX - a.x, dz = d.doorZ - a.z;
    const len = Math.hypot(dx, dz) || 1;
    d.approach = { x: a.x + (dx / len) * 0.52, z: a.z + (dz / len) * 0.52 };
  }
  const cA = cellCenter(d.cellA[0], d.cellA[1]);
  d.facing = Math.atan2(d.doorX - cA.x, d.doorZ - cA.z);
});
export function doorByN(n) { return DOORS.find((d) => d.n === n) || null; }
export const DOOR_OPENING = 1.1; // 문 개구부 폭
export const APPROACH_RADIUS = 0.62; // 문 앞 도착 판정
export const QUESTIONS_PER_DOOR = 3;
export const TOTAL_QUESTIONS = 15;

// ---------- 칸 경계 그래프 ----------
function ekey(c1, r1, c2, r2) {
  const a = r1 * COLS + c1, b = r2 * COLS + c2;
  return a < b ? `${c1},${r1}|${c2},${r2}` : `${c2},${r2}|${c1},${r1}`;
}
export const EDGE_OPEN = new Set(OPEN_EDGES.map(([c1, r1, c2, r2]) => ekey(c1, r1, c2, r2)));
export const EDGE_DOOR = new Map();
DOORS.filter((d) => d.cellB).forEach((d) => EDGE_DOOR.set(ekey(d.cellA[0], d.cellA[1], d.cellB[0], d.cellB[1]), d.n));

const ADJ = new Map(); // cell index → [neighbor index]
function idx(c, r) { return r * COLS + c; }
export function cellFromIdx(i) { return [i % COLS, Math.floor(i / COLS)]; }
OPEN_EDGES.forEach(([c1, r1, c2, r2]) => {
  const a = idx(c1, r1), b = idx(c2, r2);
  if (!ADJ.has(a)) ADJ.set(a, []);
  if (!ADJ.has(b)) ADJ.set(b, []);
  ADJ.get(a).push(b); ADJ.get(b).push(a);
});
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (!ADJ.has(idx(c, r))) ADJ.set(idx(c, r), []);
// 문으로 이어지는 칸 쌍 (열렸을 때만 통과 가능)
const DOOR_ADJ = new Map(); // `${fromIdx}|${doorN}` → toIdx
DOORS.filter((d) => d.cellB).forEach((d) => {
  const a = idx(d.cellA[0], d.cellA[1]), b = idx(d.cellB[0], d.cellB[1]);
  DOOR_ADJ.set(`${a}|${d.n}`, b);
  DOOR_ADJ.set(`${b}|${d.n}`, a);
});

// 문 열림 집합(Set 또는 열린 문 개수)을 받아 BFS 최단 경로 (칸 목록) 반환
export function findCellPath(fromCell, toCell, openDoors) {
  const openSet = openDoors instanceof Set ? openDoors : new Set(Array.from({ length: Number(openDoors) || 0 }, (_, i) => i + 1));
  const start = idx(fromCell[0], fromCell[1]);
  const goal = idx(toCell[0], toCell[1]);
  if (start === goal) return [fromCell.slice(), toCell.slice()];
  const prev = new Map([[start, -1]]);
  const q = [start];
  while (q.length) {
    const cur = q.shift();
    if (cur === goal) break;
    const nbrs = (ADJ.get(cur) || []).slice();
    for (const dn of openSet) {
      const to = DOOR_ADJ.get(`${cur}|${dn}`);
      if (to != null) nbrs.push(to);
    }
    for (const nb of nbrs) {
      if (prev.has(nb)) continue;
      prev.set(nb, cur);
      q.push(nb);
    }
  }
  if (!prev.has(goal)) return null;
  const path = [];
  let cur = goal;
  while (cur !== -1) { path.push(cellFromIdx(cur)); cur = prev.get(cur); }
  path.reverse();
  return path;
}

export function nextLockedDoor(openDoors) {
  for (const d of DOORS) if (!openDoors.has(d.n)) return d;
  return null;
}

// 문 앞까지 가는 웨이포인트(월드 좌표) — 칸 중심 → 문 앞 정지점
export function routeToDoor(door, doorsOpen, fromX, fromZ) {
  if (!door) return null;
  const fromCell = worldToCell(fromX, fromZ);
  const cellPath = findCellPath(fromCell, door.cellA, doorsOpen);
  if (!cellPath) return null;
  const pts = [];
  for (let i = 1; i < cellPath.length; i++) pts.push(cellCenter(cellPath[i][0], cellPath[i][1]));
  pts.push({ x: door.approach.x, z: door.approach.z });
  // 현재 칸에서 바로 문 앞이면 칸 중심은 건너뜀
  if (cellPath.length === 2) {
    const c0 = cellCenter(cellPath[0][0], cellPath[0][1]);
    if (Math.hypot(fromX - c0.x, fromZ - c0.z) < 0.4) pts.shift();
  }
  return { door: door.n, cellPath, points: pts };
}

// ---------- 벽 계산 (닫힌 칸 경계 + 외벽) ----------
export function computeWalls() {
  const vWalls = [], hWalls = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS - 1; c++) {
      const k = ekey(c, r, c + 1, r);
      if (EDGE_OPEN.has(k) || EDGE_DOOR.has(k)) continue;
      const x = ORIGIN.x + CELL * (c + 1);
      const zc = ORIGIN.z + CELL * r + CELL / 2;
      vWalls.push({ x, z: zc, x1: x, x2: x, z1: zc - CELL / 2, z2: zc + CELL / 2, c, r });
    }
  }
  for (let r = 0; r < ROWS - 1; r++) {
    for (let c = 0; c < COLS; c++) {
      const k = ekey(c, r, c, r + 1);
      if (EDGE_OPEN.has(k) || EDGE_DOOR.has(k)) continue;
      const z = ORIGIN.z + CELL * (r + 1);
      const xc = ORIGIN.x + CELL * c + CELL / 2;
      hWalls.push({ z, x: xc, x1: xc - CELL / 2, x2: xc + CELL / 2, z1: z, z2: z, c, r });
    }
  }
  return { vWalls, hWalls };
}

// 충돌용 상자 목록 (내부 벽 + 외벽 + 문 옆 벽기둥). 문 패널은 화면에서 열림 상태에 따라 추가.
export function computeCollisionBoxes() {
  const { vWalls, hWalls } = computeWalls();
  const T = MAZE.WALL_T / 2;
  const boxes = [];
  vWalls.forEach((w) => boxes.push({ x1: w.x - T, x2: w.x + T, z1: w.z1, z2: w.z2, kind: 'wall' }));
  hWalls.forEach((w) => boxes.push({ x1: w.x1, x2: w.x2, z1: w.z - T, z2: w.z + T, kind: 'wall' }));
  // 외벽 (안쪽 면: x=±7.9, z=±5.9) · 동쪽 벽은 EXIT 문 개구부(z 2.42~3.58)를 비움
  const OT = MAZE.OUTER_T;
  boxes.push({ x1: -8.2 - OT, x2: -7.9, z1: -6.2, z2: 6.2, kind: 'outer' });           // 왼쪽
  boxes.push({ x1: -8.2, x2: 8.2, z1: -6.2 - OT, z2: -5.9, kind: 'outer' });          // 뒤
  boxes.push({ x1: -8.2, x2: 8.2, z1: 5.9, z2: 6.2 + OT, kind: 'outer' });            // 앞
  boxes.push({ x1: 7.9, x2: 8.2 + OT, z1: -6.2, z2: 2.42, kind: 'outer' });           // 오른쪽(위쪽 조각)
  boxes.push({ x1: 7.9, x2: 8.2 + OT, z1: 3.58, z2: 6.2, kind: 'outer' });            // 오른쪽(아래쪽 조각)
  // 문 경계의 양옆 벽기둥 (개구부 1.1m 밖 스텁)
  DOORS.filter((d) => d.axis === 'v').forEach((d) => {
    const half = DOOR_OPENING / 2;
    const stub = (CELL - DOOR_OPENING) / 2;
    boxes.push({ x1: d.x - T, x2: d.x + T, z1: d.z - half - stub, z2: d.z - half, kind: 'stub' });
    boxes.push({ x1: d.x - T, x2: d.x + T, z1: d.z + half, z2: d.z + half + stub, kind: 'stub' });
  });
  return boxes;
}
export function doorCollisionBox(d) {
  if (d.axis === 'exit') return { x1: 7.79, x2: 8.11, z1: d.z - DOOR_OPENING / 2, z2: d.z + DOOR_OPENING / 2, kind: 'door', n: d.n };
  return { x1: d.doorX - 0.11, x2: d.doorX + 0.11, z1: d.doorZ - DOOR_OPENING / 2, z2: d.doorZ + DOOR_OPENING / 2, kind: 'door', n: d.n };
}

// ---------- 문 5개 × 문제 3개 = 15문제 (실생활 원어민 영어 · 정답은 언제나 1개) ----------
// · options/tiles/chips 의 영어 문자열은 모든 언어에서 그대로 보여 주는 "목표 표현"이에요.
// · prompt · meaning · hint · hint2 는 7개국어 (기본 ko → 한국인 학습자용 한국어 설명)
export const QUIZZES = [
  // ===== Zone A · 체크인 & 예약 (문 1) =====
  {
    no: 1, door: 1, k: 1, game: 'choice', zone: 'A',
    answer: "I have a 2 o'clock appointment.",
    say: "I have a 2 o'clock appointment.",
    prompt: R(
      "미용실에 도착했어요. '2시 예약이 있어요'라고 말하려면?",
      "You arrive at the salon for your 2 p.m. visit. What do you say?",
      "美容室に着きました。「2時に予約しています」は？",
      "你到了美发店，想说“我预约了2点的”。该怎么说？",
      "Bạn đến tiệm tóc, muốn nói “Tôi có hẹn lúc 2 giờ”. Bạn nói sao?",
      "Kamu tiba di salon, ingin bilang “Saya ada janji jam 2”. Apa yang kamu katakan?",
      "Llegas al salón y quieres decir «Tengo cita a las 2». ¿Qué dices?"
    ),
    meaning: R("2시 예약이 있어요.", "I have a 2 o'clock appointment.", "2時に予約しています。", "我预约了2点的。", "Tôi có hẹn lúc 2 giờ.", "Saya ada janji jam 2.", "Tengo cita a las 2."),
    options: ["I have a 2 o'clock appointment.", "I'm here to cut at two o'clock.", "I'm waiting for two hours."],
    correct: 0,
    hint: R(
      "예약 = appointment · \"2시에 예약이 있어요\" = I have a 2 o'clock appointment.",
      "예약 = appointment · \"I have a ___ appointment\" = I have a reservation at that time.",
      "予約 = appointment・「2時に予約しています」= I have a 2 o'clock appointment.",
      "예약 = appointment “我有2点的预约” = I have a 2 o'clock appointment.",
      "Đặt lịch = appointment · “Tôi có hẹn lúc 2 giờ” = I have a 2 o'clock appointment.",
      "Reservasi = appointment · “Saya ada janji jam 2” = I have a 2 o'clock appointment.",
      "Reserva = appointment · «Tengo cita a las 2» = I have a 2 o'clock appointment."
    ),
    hint2: R(
      "appointment(예약)는 미용실·병원 예약에 두루 쓰는 자연스러운 단어예요. cut at two / waiting for two hours 는 뜻이 달라요.",
      "appointment is the natural word for salon and clinic bookings. \"cut at two\" and \"waiting for two hours\" mean different things.",
      "appointment（予約）は美容室・病院の予約に広く使う自然な単語です。",
      "appointment（预约）是美发店、医院预约都常用的自然说法。",
      "appointment (đặt lịch) là từ tự nhiên dùng cho tiệm tóc và bệnh viện.",
      "appointment adalah kata alami untuk reservasi salon dan klinik.",
      "appointment es la palabra natural para reservas de salón y clínica."
    ),
  },
  {
    no: 2, door: 1, k: 2, game: 'fill', zone: 'A',
    show: "How long is the [ ___ ]?",
    options: ["wait", "waited", "waiting"],
    correct: 0,
    answer: "How long is the wait?",
    say: "How long is the wait?",
    meaning: R("예약했어요. 얼마나 기다려야 해요?", "I have an appointment. How long is the wait?", "予約しています。どのくらい待ちますか？", "我预约了。要等多久？", "Tôi đã đặt lịch. Phải đợi bao lâu?", "Saya sudah reservasi. Berapa lama menunggunya?", "Tengo cita. ¿Cuánto hay que esperar?"),
    hint: R(
      "\"기다리는 시간\"을 뜻하는 명사가 들어가요 → the wait",
      "\"기다리는 시간\" = the wait (a noun) → the wait",
      "「待ち時間」を表す名詞が入ります → the wait",
      "这里要填表示“等待时间”的名词 → the wait",
      "Danh từ chỉ “thời gian chờ” → the wait",
      "Kata benda untuk “waktu menunggu” → the wait",
      "Falta el sustantivo «tiempo de espera» → the wait"
    ),
    hint2: R(
      "How long is the wait? 는 \"얼마나 기다려야 해요?\"의 가장 자연스러운 표현이에요.",
      "How long is the wait? is the most natural way to ask \"How long do I have to wait?\"",
      "How long is the wait? は「どのくらい待ちますか？」の最も自然な表現です。",
      "How long is the wait? 是问“要等多久？”最自然的说法。",
      "How long is the wait? là cách hỏi “Phải đợi bao lâu?” tự nhiên nhất.",
      "How long is the wait? adalah cara paling alami bertanya “Berapa lama menunggu?”",
      "How long is the wait? es la forma más natural de preguntar cuánto hay que esperar."
    ),
  },
  {
    no: 3, door: 1, k: 3, game: 'listen', zone: 'A',
    answer: "Can I request a specific stylist?",
    say: "Can I request a specific stylist?",
    options: ["Can I request a specific stylist?", "Can I request a specific style?", "Can I remember a specific stylist?"],
    correct: 0,
    meaning: R("특정 스타일리스트를 지정할 수 있을까요?", "Can I request a specific stylist?", "特定のスタイリストを指名できますか？", "可以指定某位发型师吗？", "Tôi có thể chỉ định một stylist cụ thể không?", "Bisakah saya meminta penata rambut tertentu?", "¿Puedo pedir un estilista en concreto?"),
    hint: R(
      "request = 요청하다 · specific = 특정한 · stylist = 스타일리스트(사람)",
      "request = ask for · specific = a particular one · stylist = the person who styles hair",
      "request = お願いする・specific = 特定の・stylist = スタイリスト（人）",
      "request = 要求 · specific = 特定的 · stylist = 发型师（人）",
      "request = yêu cầu · specific = cụ thể · stylist = người làm tóc",
      "request = meminta · specific = tertentu · stylist = penata rambut",
      "request = pedir · specific = concreto · stylist = el estilista (persona)"
    ),
    hint2: R(
      "style(스타일)이 아니라 stylist(스타일리스트) — 사람을 지정할 때는 stylist 예요.",
      "It's stylist (the person), not style (the look), when you choose who cuts your hair.",
      "スタイル(style)ではなくスタイリスト(stylist) — 人を指名するときは stylist です。",
      "指定人时是 stylist（发型师），不是 style（发型）。",
      "Chọn người thì dùng stylist (thợ), không phải style (kiểu tóc).",
      "Untuk memilih orang, pakai stylist (penata), bukan style (gaya).",
      "Para elegir a la persona se dice stylist, no style."
    ),
  },

  // ===== Zone B · 헤어컷 상담 (문 2) =====
  {
    no: 4, door: 2, k: 1, game: 'type', zone: 'B',
    answer: "Just a trim, please.",
    say: "Just a trim, please.",
    meaning: R("조금만 다듬어 주세요.", "Please only trim it a little — I don't want a big change.", "少しだけ整えてください。", "只修剪一点点就好。", "Chỉ tỉa gọn một chút thôi.", "Tolong rapikan sedikit saja.", "Solo recórtame un poquito, por favor."),
    chips: ["Just", "a", "trim", "please"],
    accept: ["just a trim please", "just a trim"],
    hint: R(
      "다듬다 = trim → \"조금만 다듬어 주세요\" = Just a trim, please.",
      "다듬다 = trim · \"조금만 다듬어 주세요\" = Just a trim, please.",
      "整える = trim →「少しだけ整えてください」= Just a trim, please.",
      "修剪 = trim →“只修一点点” = Just a trim, please.",
      "Tỉa gọn = trim → \"Chỉ tỉa một chút\" = Just a trim, please.",
      "Rapikan = trim → “Rapikan sedikit saja” = Just a trim, please.",
      "Recortar un poco = trim → «Solo un recorte» = Just a trim, please."
    ),
    hint2: R(
      "trim은 \"가위로 조금 다듬다\"예요. Just a trim, please. 가 가장 짧고 자연스러워요.",
      "trim means to cut just a little with scissors. \"Just a trim, please.\" is short and natural.",
      "trim は「ハサミで少し整える」こと。Just a trim, please. が一番短く自然です。",
      "trim 是“用剪刀稍微修一修”。Just a trim, please. 最自然。",
      "trim nghĩa là tỉa nhẹ bằng kéo. \"Just a trim, please.\" ngắn và tự nhiên nhất.",
      "trim artinya memotong sedikit dengan gunting. \"Just a trim, please.\" paling singkat dan alami.",
      "trim significa recortar un poco con tijeras. «Just a trim, please.» es lo más natural."
    ),
  },
  {
    no: 5, door: 2, k: 2, game: 'choice', zone: 'B',
    answer: "Could you trim my bangs a little?",
    say: "Could you trim my bangs a little?",
    prompt: R(
      "앞머리를 조금만 다듬어 주실 수 있어요?",
      "How do you ask the stylist to trim your bangs just a little?",
      "前髪を少しだけ整えてもらえますか？",
      "请帮我把刘海稍微修短一点，怎么说？",
      "Nhờ thợ tỉa tóc mái ngắn lại một chút.",
      "Minta penata merapikan poni sedikit saja.",
      "Pide que te recorten un poquito el flequillo."
    ),
    meaning: R("앞머리를 조금만 다듬어 주실 수 있어요?", "Could you trim my bangs a little?", "前髪を少しだけ整えてもらえますか？", "可以帮我把刘海稍微修一下吗？", "Bạn tỉa tóc mái giúp tôi một chút được không?", "Bisakah rapikan poni saya sedikit?", "¿Puede recortarme un poco el flequillo?"),
    options: ["Could you trim my bangs a little?", "Could you wash my bangs a little?", "Could you trim my bangs a lot?"],
    correct: 0,
    hint: R(
      "앞머리(미국식) = bangs · 다듬다 = trim · 조금만 = a little",
      "bangs = the hair over your forehead · trim = cut a little · a little = just a bit",
      "前髪（アメリカ式）= bangs・整える = trim・少しだけ = a little",
      "刘海（美式）= bangs · 修剪 = trim · 一点点 = a little",
      "Tóc mái (Mỹ) = bangs · tỉa = trim · một chút = a little",
      "Poni (AS) = bangs · rapikan = trim · sedikit = a little",
      "Flequillo (EE. UU.) = bangs · recortar = trim · un poquito = a little"
    ),
    hint2: R(
      "영국식으로는 fringe 라고도 해요. wash(감다) · a lot(많이) 은 뜻이 달라요.",
      "In the UK people also say fringe. wash (with water) and a lot (too much) mean different things.",
      "イギリスでは fringe とも言います。wash（洗う）・a lot（たくさん）は意味が違います。",
      "英式也说 fringe。wash（洗）和 a lot（很多）意思不同。",
      "Ở Anh còn nói fringe. wash (rửa) và a lot (nhiều) khác nghĩa.",
      "Di Inggris juga disebut fringe. wash (cuci) dan a lot (banyak) berbeda arti.",
      "En Reino Unido también se dice fringe. wash (lavar) y a lot (mucho) significan otra cosa."
    ),
  },
  {
    no: 6, door: 2, k: 3, game: 'scramble', zone: 'B',
    tiles: ["Could", "you", "add", "some", "layers?"],
    answer: "Could you add some layers?",
    say: "Could you add some layers?",
    meaning: R("층을 좀 내 주세요.", "Please add some layers.", "レイヤーを入れてもらえますか？", "请帮我打一点层次。", "Hãy tỉa tạo lớp cho tóc.", "Tolong beri layers sedikit.", "Ponme unas capas, por favor."),
    hint: R(
      "층 = layers · \"~을 좀 내 주세요\" = Could you add some layers?",
      "층 = layers · \"~을 좀 내 주세요\" = Could you add some layers?",
      "レイヤー = layers →「レイヤーを入れてもらえますか？」= Could you add some layers?",
      "层次 = layers →“请打一点层次” = Could you add some layers?",
      "Lớp tóc = layers → \"Hãy tạo lớp cho tóc\" = Could you add some layers?",
      "Lapisan = layers → “Tolong beri layers” = Could you add some layers?",
      "Capas = layers → «Ponme unas capas» = Could you add some layers?"
    ),
    hint2: R(
      "layer는 머리 \"층\"이에요. 숱을 줄이는 thinning out 과 함께 많이 쓰는 표현이에요.",
      "A layer is a section of hair cut at different lengths. It is often paired with thinning it out.",
      "layer は髪の「レイヤー」。すき減らし（thinning out）とよく一緒に使います。",
      "layer 是头发的“层次”，常和打薄（thinning out）一起说。",
      "layer là lớp tóc. Thường đi cùng với tỉa mỏng (thinning out).",
      "layer adalah lapisan rambut. Sering dipakai bersama menipiskan (thinning out).",
      "Una capa (layer) es una sección de pelo de distinta longitud; va con aclarar (thinning out)."
    ),
  },

  // ===== Zone C · 샴푸 & 워시 (문 3) =====
  {
    no: 7, door: 3, k: 1, game: 'fill', zone: 'C',
    show: "Could you make the water a little [ ___ ]?",
    options: ["warmer", "warm", "warmest"],
    correct: 0,
    answer: "Could you make the water a little warmer?",
    say: "Could you make the water a little warmer?",
    meaning: R("물을 조금 더 따뜻하게 해 주실 수 있어요?", "Ask for the water to be a little hotter.", "お湯を少し温かくしてもらえますか？", "请把水调得再热一点，可以吗？", "Nhờ chỉnh nước ấm hơn một chút.", "Minta airnya sedikit lebih hangat.", "¿Puede poner el agua un poquito más caliente?"),
    hint: R(
      "a little 다음에는 비교급! warm → warmer (더 따뜻하게)",
      "After a little use the comparative: warm → warmer (more warm).",
      "a little の後は比較級！warm → warmer（もっと温かく）",
      "a little 后面用比较级！warm → warmer（更暖）",
      "Sau a little dùng so sánh hơn: warm → warmer (ấm hơn).",
      "Setelah a little pakai bentuk komparatif: warm → warmer (lebih hangat).",
      "Tras a little va el comparativo: warm → warmer (más caliente)."
    ),
    hint2: R(
      "반대로 \"조금 더 차갑게\"는 a little cooler 예요.",
      "The opposite, \"a little cooler,\" is also very useful at the shampoo chair.",
      "反対に「少し冷たく」は a little cooler です。",
      "反过来“稍微凉一点”是 a little cooler。",
      "Ngược lại “hơi mát hơn” là a little cooler.",
      "Sebaliknya, “sedikit lebih dingin” adalah a little cooler.",
      "Lo contrario, «un poco más frío», es a little cooler."
    ),
  },
  {
    no: 8, door: 3, k: 2, game: 'listen', zone: 'C',
    answer: "Could you give me a scalp massage?",
    say: "Could you give me a scalp massage?",
    options: ["Could you give me a scalp massage?", "Could you give me a scale massage?", "Could you give me a shoulder massage?"],
    correct: 0,
    meaning: R("두피 마사지 해 주실 수 있어요?", "Could you give me a scalp massage?", "頭皮マッサージをしてもらえますか？", "可以帮我做个头皮按摩吗？", "Bạn massage da đầu giúp tôi được không?", "Bisakah saya minta pijat kulit kepala?", "¿Puede darme un masaje en el cuero cabelludo?"),
    hint: R(
      "scalp = 두피(머리 피부) · scale = 저울·규모 (발음이 비슷해요)",
      "scalp = the skin on your head · scale = a weighing tool (similar sound!)",
      "scalp = 頭皮・scale = はかり・規模（発音が似ています）",
      "scalp = 头皮 · scale = 秤、规模（发音相近）",
      "scalp = da đầu · scale = cái cân (nghe na ná nhau)",
      "scalp = kulit kepala · scale = timbangan (bunyinya mirip)",
      "scalp = cuero cabelludo · scale = balanza (¡suenan parecido!)"
    ),
    hint2: R(
      "scalp massage = 두피 마사지. 머리를 감길 때 이렇게 부탁해 보세요!",
      "scalp massage = a massage on your head skin. Try saying it at the shampoo bowl!",
      "scalp massage = 頭皮マッサージ。シャンプーのときに言ってみましょう！",
      "scalp massage = 头皮按摩。洗头时可以这么说！",
      "scalp massage = massage da đầu. Hãy thử nói khi gội đầu nhé!",
      "scalp massage = pijat kulit kepala. Coba ucapkan saat keramas!",
      "scalp massage = masaje del cuero cabelludo. ¡Dilo en el lavado!"
    ),
  },
  {
    no: 9, door: 3, k: 3, game: 'scramble', zone: 'C',
    tiles: ["Could", "I", "have", "a", "fresh", "towel", "please?"],
    answer: "Could I have a fresh towel, please?",
    say: "Could I have a fresh towel, please?",
    meaning: R("깨끗한 수건 하나 주실 수 있어요?", "Can I get a clean towel, please?", "新しいタオルを1枚もらえますか？", "可以给我一条干净的毛巾吗？", "Cho tôi xin một chiếc khăn sạch nhé?", "Boleh minta handuk bersih satu?", "¿Me da una toalla limpia, por favor?"),
    hint: R(
      "fresh = 새것(깨끗한) · towel = 수건 · Could I have ~? = ~ 주실 수 있어요?",
      "fresh = clean/new · towel = cloth for drying · Could I have ~? = a polite request",
      "fresh = 新しい（清潔な）・towel = タオル・Could I have ~? = 〜をもらえますか？",
      "fresh = 干净的、新的 · towel = 毛巾 · Could I have ~? = 能给我…吗？",
      "fresh = sạch/mới · towel = khăn · Could I have ~? = cho tôi xin ~ được không?",
      "fresh = bersih/baru · towel = handuk · Could I have ~? = boleh minta ~?",
      "fresh = limpia/nueva · towel = toalla · Could I have ~? = ¿me da ~, por favor?"
    ),
    hint2: R(
      "Could I have ~, please? 는 미용실·식당 어디서나 쓰는 공손한 부탁 표현이에요.",
      "Could I have ~, please? is a polite way to ask for something anywhere.",
      "Could I have ~, please? は美容室でもレストランでも使える丁寧な依頼表現です。",
      "Could I have ~, please? 是美发店、餐厅都能用的礼貌请求表达。",
      "Could I have ~, please? là cách nhờ vả lịch sự dùng ở đâu cũng được.",
      "Could I have ~, please? adalah cara meminta yang sopan di mana saja.",
      "Could I have ~, please? es una forma educada de pedir algo en cualquier lugar."
    ),
  },

  // ===== Zone D · 염색 & 펌 (문 4) =====
  {
    no: 10, door: 4, k: 1, game: 'choice', zone: 'D',
    answer: "I'd like a natural dark brown.",
    say: "I'd like a natural dark brown.",
    prompt: R(
      "짙은 자연 갈색으로 하고 싶어요.",
      "You want a natural, dark brown hair color. What do you say?",
      "自然なダークブラウンにしたいです。",
      "我想染自然的深棕色。",
      "Tôi muốn màu nâu sẫm tự nhiên.",
      "Saya mau warna cokelat gelap alami.",
      "Quiero un castaño oscuro natural."
    ),
    meaning: R("짙은 자연 갈색으로 하고 싶어요.", "I'd like a natural dark brown.", "自然なダークブラウンにしたいです。", "我想染自然的深棕色。", "Tôi muốn màu nâu sẫm tự nhiên.", "Saya mau warna cokelat gelap alami.", "Quiero un castaño oscuro natural."),
    options: ["I'd like a natural dark brown.", "I'd like a natural light brown.", "I'd like a natural dark blonde."],
    correct: 0,
    hint: R(
      "짙은 = dark · 자연스러운 = natural · 갈색 = brown → natural dark brown",
      "짙은 = dark · 자연스러운 = natural · 갈색 = brown → natural dark brown",
      "濃い = dark・自然な = natural・茶色 = brown → natural dark brown",
      "深的 = dark · 自然的 = natural · 棕色 = brown → natural dark brown",
      "Sẫm = dark · tự nhiên = natural · nâu = brown → natural dark brown",
      "Gelap = dark · alami = natural · cokelat = brown → natural dark brown",
      "Oscuro = dark · natural = natural · castaño = brown → natural dark brown"
    ),
    hint2: R(
      "I'd like ~ . 는 \"~로 하고 싶어요\"의 가장 자연스러운 표현이에요. light brown 은 연한 갈색, blonde 는 금발이에요.",
      "I'd like ~ . is the most natural way to say what you want. light brown is pale, and blonde is yellow-gold hair.",
      "I'd like ~ . は「〜にしたい」の最も自然な表現。light brown は薄い茶色、blonde は金髪です。",
      "I'd like ~ . 是“我想要…”最自然的说法。light brown 是浅棕，blonde 是金发。",
      "I'd like ~ . là cách nói tự nhiên nhất. light brown là nâu nhạt, blonde là tóc vàng.",
      "I'd like ~ . adalah cara paling alami. light brown = cokelat muda, blonde = pirang.",
      "I'd like ~ . es la forma más natural. light brown = castaño claro, blonde = rubio."
    ),
  },
  {
    no: 11, door: 4, k: 2, game: 'fill', zone: 'D',
    show: "How long does the perm [ ___ ]?",
    options: ["take", "make", "give"],
    correct: 0,
    answer: "How long does the perm take?",
    say: "How long does the perm take?",
    meaning: R("펌은 시간이 얼마나 걸려요?", "Ask how much time the perm needs.", "パーマはどのくらい時間がかかりますか？", "烫发需要多长时间？", "Uốn tóc mất bao lâu?", "Perm butuh waktu berapa lama?", "¿Cuánto tarda la permanente?"),
    hint: R(
      "시간이 걸리다 = take → How long does the perm take?",
      "time needed = take → How long does the perm take?",
      "時間がかかる = take → How long does the perm take?",
      "花费时间 = take → How long does the perm take?",
      "Mất thời gian = take → How long does the perm take?",
      "Butuh waktu = take → How long does the perm take?",
      "Tardar = take → How long does the perm take?"
    ),
    hint2: R(
      "처리 시간은 processing time 이라고 해요. \"염색은 시간이 얼마나 걸려요?\"도 같은 패턴! (How long does the color take?)",
      "processing time = the time the color or perm sits on your hair. \"How long does the color take?\" works the same way.",
      "処理時間は processing time。\"How long does the color take?\"（カラーはどのくらい？）も同じ形です。",
      "处理时间叫 processing time。“染发要多久?”也是同一句型：How long does the color take?",
      "Thời gian xử lý = processing time. \"How long does the color take?\" cùng mẫu câu.",
      "Waktu proses = processing time. \"How long does the color take?\" polanya sama.",
      "El tiempo de proceso es processing time. «How long does the color take?» es igual."
    ),
  },
  {
    no: 12, door: 4, k: 3, game: 'type', zone: 'D',
    answer: "I'd like loose waves.",
    say: "I'd like loose waves.",
    meaning: R("자연스러운 웨이브로 해 주세요.", "Please give me soft, loose waves.", "ゆるいウェーブにしてください。", "请给我做自然的波浪卷。", "Hãy làm sóng lơi tự nhiên giúp tôi.", "Tolong buatkan ombak longgar (waves) alami.", "Quiero unas ondas suaves y naturales."),
    chips: ["I'd", "like", "loose", "waves"],
    accept: ["id like loose waves", "i would like loose waves"],
    hint: R(
      "느슨한(자연스러운) = loose · 웨이브 = waves",
      "느슨한(자연스러운) = loose · 웨이브 = waves",
      "ゆるい（自然な）= loose・ウェーブ = waves",
      "松散自然的 = loose · 波浪 = waves",
      "Lơi tự nhiên = loose · sóng = waves",
      "Longgar alami = loose · ombak = waves",
      "Suave y natural = loose · ondas = waves"
    ),
    hint2: R(
      "I'd = I would. I'd like ~ 로 정중하게 요청해요.",
      "I'd = I would. \"I'd like ~\" is a polite way to ask for what you want.",
      "I'd = I would。I'd like ~ で丁寧にお願いします。",
      "I'd = I would。用 I'd like ~ 礼貌地提出要求。",
      "I'd = I would. Dùng I'd like ~ để nhờ lịch sự.",
      "I'd = I would. Gunakan I'd like ~ untuk meminta dengan sopan.",
      "I'd = I would. Usa I'd like ~ para pedir con cortesía."
    ),
  },

  // ===== Zone E · 스타일링 & 계산 (문 5 · EXIT) =====
  {
    no: 13, door: 5, k: 1, game: 'scramble', zone: 'E',
    tiles: ["Blow-dry", "it", "straight", "please"],
    answer: "Blow-dry it straight, please.",
    say: "Blow-dry it straight, please.",
    meaning: R("드라이로 곧게 펴 주세요.", "Please use a blow-dryer to make it straight.", "ドライヤーでまっすぐに伸ばしてください。", "请用吹风机吹直。", "Hãy sấy cho thẳng.", "Tolong blower rambut lurus.", "Séquemelo liso con secador, por favor."),
    hint: R(
      "드라이기로 말리다 = blow-dry · 곧게 = straight",
      "드라이기로 말리다 = blow-dry · 곧게 = straight",
      "ドライヤーで乾かす = blow-dry・まっすぐ = straight",
      "用吹风机吹 = blow-dry · 直 = straight",
      "Sấy bằng máy = blow-dry · thẳng = straight",
      "Mengeringkan dengan hair dryer = blow-dry · lurus = straight",
      "Secar con secador = blow-dry · liso = straight"
    ),
    hint2: R(
      "Blow-dry 는 동사로도 쓰여요. \"Blow-dry it straight, please.\" = 드라이로 곧게 펴 주세요.",
      "Blow-dry works as a verb too. \"Blow-dry it straight, please.\" means dry it straight with a hair dryer.",
      "Blow-dry は動詞としても使います。「ドライヤーでまっすぐに」という意味です。",
      "Blow-dry 也能当动词。就是“用吹风机吹直”。",
      "Blow-dry dùng như động từ. Nghĩa là sấy thẳng bằng máy sấy.",
      "Blow-dry juga dipakai sebagai kata kerja: mengeringkan lurus dengan hair dryer.",
      "Blow-dry también es verbo: secar liso con secador."
    ),
  },
  {
    no: 14, door: 5, k: 2, game: 'listen', zone: 'E',
    answer: "Could you add a little hair serum?",
    say: "Could you add a little hair serum?",
    options: ["Could you add a little hair serum?", "Could you add a little hair spray?", "Could you add a little hair cream?"],
    correct: 0,
    meaning: R("헤어 세럼을 조금 발라 주실 수 있어요?", "Could you add a little hair serum?", "ヘアセラムを少し付けてもらえますか？", "可以帮我涂一点点护发精华吗？", "Bạn thêm một chút serum dưỡng tóc giúp tôi nhé?", "Bisakah tambahkan sedikit hair serum?", "¿Puede añadir un poquito de sérum para el pelo?"),
    hint: R(
      "serum = 헤어 세럼(영양 앰플) · spray = 스프레이 · cream = 크림",
      "serum = hair serum (a light oil/essence) · spray = mist in a can · cream = thick cream",
      "serum = ヘアセラム・spray = スプレー・cream = クリーム",
      "serum = 护发精华 · spray = 喷雾 · cream = 发霜",
      "serum = serum dưỡng tóc · spray = xịt · cream = kem",
      "serum = serum rambut · spray = semprot · cream = krim",
      "serum = sérum capilar · spray = espray · cream = crema"
    ),
    hint2: R(
      "세럼은 hair serum! 스타일링 마지막에 윤기를 주려고 발라요.",
      "Hair serum is an essence you put on at the end for shine and softness.",
      "セラムは hair serum。スタイリングの最後にツヤ出しに付けます。",
      "精华就是 hair serum，造型最后用来增加光泽。",
      "Serum dưỡng tóc là hair serum, dùng cuối cùng để thêm bóng mượt.",
      "Hair serum dipakai di akhir untuk kilau dan kelembutan.",
      "El sérum se aplica al final para dar brillo y suavidad."
    ),
  },
  {
    no: 15, door: 5, k: 3, game: 'type', zone: 'E',
    answer: "Can I pay by card?",
    say: "Can I pay by card?",
    meaning: R("카드로 계산할 수 있어요?", "Ask if you can pay with a card at the checkout.", "カードで払えますか？", "可以刷卡吗？", "Tôi có thể trả bằng thẻ không?", "Bisakah saya bayar dengan kartu?", "¿Puedo pagar con tarjeta?"),
    chips: ["Can", "I", "pay", "by", "card"],
    accept: ["can i pay by card"],
    hint: R(
      "카드로 계산하다 = pay by card · \"Can I ~?\" = ~해도 돼요?",
      "pay by card = pay with a card · \"Can I ~?\" = is it OK to…?",
      "カードで払う = pay by card・\"Can I ~?\" = 〜できますか？",
      "刷卡付款 = pay by card · “Can I ~?” = 可以…吗？",
      "Trả bằng thẻ = pay by card · \"Can I ~?\" = tôi có thể…?",
      "Bayar dengan kartu = pay by card · \"Can I ~?\" = bisakah saya…?",
      "Pagar con tarjeta = pay by card · \"Can I ~?\" = ¿puedo…?"
    ),
    hint2: R(
      "계산대 짝꿍 표현: \"Can I get a receipt?\" (영수증 주시겠어요?), 팁은 tip!",
      "At the counter also try \"Can I get a receipt?\" — and a tip is a tip!",
      "会計の相棒表現：\"Can I get a receipt?\"（レシートをもらえますか？）、チップは tip！",
      "结账好搭档：“Can I get a receipt?”（能给我收据吗？），小费是 tip！",
      "Ở quầy còn nói \"Can I get a receipt?\" (cho tôi xin hóa đơn). Tiền tip là tip!",
      "Di kasir coba juga \"Can I get a receipt?\" (boleh minta struk?). Tip itu tip!",
      "En caja también sirve \"Can I get a receipt?\" — ¡y la propina es tip!"
    ),
  },
];

export function quizForDoor(doorN, kIdx = 0) {
  return QUIZZES.find((q) => q.door === doorN && q.k === kIdx + 1) || null;
}
export function quizByNo(no) { return QUIZZES.find((q) => q.no === no) || null; }
export function quizzesForDoor(doorN) { return QUIZZES.filter((q) => q.door === doorN).sort((a, b) => a.k - b.k); }

// 타이핑 정답 판정 — 대소문자·문장부호·아포스트로피·공백 개수 차이는 눈감아 줍니다.
export function normalizeEnAnswer(s) {
  let v = String(s || '');
  try { v = v.normalize('NFKC'); } catch (_) {}
  v = v.toLowerCase().replace(/[’‘`]/g, "'");
  v = v.replace(/[.,!?~"'“”()[\]{}:;_-]/g, ' ');
  return v.replace(/\s+/g, ' ').trim();
}
export function isTypingCorrect(quiz, input) {
  const v = normalizeEnAnswer(input);
  if (!v) return false;
  const accept = quiz.accept || [quiz.answer];
  const squash = (x) => normalizeEnAnswer(x).replace(/\s+/g, '');
  return accept.some((a) => normalizeEnAnswer(a) === v || squash(a) === squash(input));
}

// 점수 규칙: 첫 시도 정답 +100 · 1번 틀림 후 정답 +60 · 2번 틀림(정답 공개 후 따라 누르기) +20 · 배틀 시간 초과 0
export const SCORE_RULES = { first: 100, oneWrong: 60, revealed: 20, timeout: 0 };
export const MAX_SCORE = TOTAL_QUESTIONS * SCORE_RULES.first;
export const BATTLE_SECONDS = 20; // 문제당 20초
export const SOFT_HINT_MS = 20000; // 혼자 연습: 문제당 20초 지나면 힌트 자동 ON

export function shuffleArr(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function fmtClock(ms) {
  const s = Math.max(0, Math.round((ms || 0) / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}
