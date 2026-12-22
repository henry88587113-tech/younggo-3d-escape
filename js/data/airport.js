// 영고학원 3D 영어 방탈출 — ✈️ 영어 공항 3D 미로형 방탈출 데이터
//   · 미로: 8 × 6 칸(칸 2m = 16m × 12m) · 구역 5개
//     A 체크인 · 수하물 위탁 → B 보안 검색대 → C 출국심사 · 면세점 → D 탑승구 → E 기내 · 입국/수하물 찾기 → EXIT
//   · 문 5개가 구역 경계를 막고 있음: 문 n = 지금 서 있는 구역 n 의 미니게임 3문제를 풀면 열림 · 문 5 = 동쪽 벽 EXIT 문
//   · 문마다 실생활 공항 영어 3문제 × 5구역 = 15문제 · 5종 미니게임(choice · fill · scramble · listen · type) 각 3문제
//   · 한국인 영어 학습자 대상(기준 #9): UI 안내·힌트는 기본 한국어(ko), 목표 표현은 자연스러운 원어민 영어(en) · 7개국어 토글 지원
//   · 정답은 언제나 1개 (옵션은 런타임에 섞고, correct 인덱스로만 판정)
//   · 훈련 모드 ? 없음 / 배틀 모드 ?mode=battle · ?tournament=1 (문제당 20초)
import { getLang } from '../core/i18n.js';

// ---------- 7개국어 (KO · EN · JA · ZH · VI · ID · ES) ----------
export const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const R = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const AIRPORT_I18N = {
  // 상단 · 공통
  'air.title': R('영어 공항 3D 미로', 'English Airport 3D Maze', '英語空港3D迷路', '英语机场3D迷宫', 'Mê cung 3D sân bay tiếng Anh', 'Labirin 3D Bandara Bahasa Inggris', 'Laberinto 3D del aeropuerto en inglés'),
  'air.broadcastOpen': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'air.battle': R('⚔️ 배틀 모드 · 문제당 20초', '⚔️ Battle mode · 20s per question', '⚔️ バトルモード・問題ごと20秒', '⚔️ 对战模式 · 每题20秒', '⚔️ Chế độ đấu · 20 giây mỗi câu', '⚔️ Mode duel · 20 dtk per soal', '⚔️ Modo batalla · 20 s por pregunta'),
  'air.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'air.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'air.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'air.distTop': R('🧭 {n}번 게이트({zone})까지 {dist}m', '🧭 Gate {n} ({zone}) · {dist}m', '🧭 {n}番ゲート（{zone}）まで {dist}m', '🧭 距{n}号登机口（{zone}）{dist}m', '🧭 Cổng {n} ({zone}) · {dist}m', '🧭 Gerbang {n} ({zone}) · {dist}m', '🧭 Puerta {n} ({zone}) · {dist}m'),
  'air.arrivedTop': R('🚪 {n}번 게이트 도착! 문제를 풀어 주세요', '🚪 Gate {n} reached! Solve the quiz', '🚪 {n}番ゲートに到着！問題を解こう', '🚪 到达{n}号登机口！请答题', '🚪 Đã đến cổng {n}! Hãy giải câu đố', '🚪 Sampai di gerbang {n}! Jawab soalnya', '🚪 ¡Llegaste a la puerta {n}! Resuelve el reto'),
  'air.qCount': R('문제 {k}/3', 'Question {k}/3', '問題 {k}/3', '第 {k}/3 题', 'Câu {k}/3', 'Soal {k}/3', 'Pregunta {k}/3'),
  'air.qTotal': R('15문제', '15 questions', '15問', '15题', '15 câu', '15 soal', '15 preguntas'),
  'air.nextZoneExit': R('도착 출구 밖', 'Outside the arrivals exit', '到着出口の外', '到达出口外', 'Ngoài lối ra đến', 'Luar pintu keluar kedatangan', 'Fuera de la salida de llegadas'),
  'air.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'air.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'air.timeout': R('⏰ 시간 초과! 0점 · 다음 문제로', '⏰ Time up! 0 pts · next question', '⏰ 時間切れ！0点・次の問題へ', '⏰ 超时！0分 · 下一题', '⏰ Hết giờ! 0 điểm · câu tiếp theo', '⏰ Waktu habis! 0 poin · soal berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente pregunta'),
  'air.arriveCta': R('{zone} 문제 풀기 →', '{zone} — Solve it →', '{zone} 問題を解く →', '{zone} 开始答题 →', '{zone} — Giải câu hỏi →', '{zone} — Kerjakan soal →', '{zone} — Resolver →'),

  // 구역
  'zone.A': R('체크인 · 수하물 위탁', 'Check-in & Baggage Drop', 'チェックイン・荷物預け', '值机与行李托运', 'Check-in & gửi hành lý', 'Check-in & Titip Bagasi', 'Facturación y equipaje'),
  'zone.B': R('보안 검색대', 'Security Checkpoint', '保安検査場', '安全检查站', 'Kiểm tra an ninh', 'Pemeriksaan Keamanan', 'Control de seguridad'),
  'zone.C': R('출국심사 · 면세점', 'Immigration & Duty-Free', '出国審査・免税店', '出境检查与免税店', 'Xuất cảnh & Miễn thuế', 'Imigrasi & Bebas Pajak', 'Control de salida y duty-free'),
  'zone.D': R('탑승구', 'Boarding Gate', '搭乗口', '登机口', 'Cổng lên máy bay', 'Gerbang Boarding', 'Puerta de embarque'),
  'zone.E': R('기내 · 입국·수하물 찾기', 'In-flight & Baggage Claim', '機内・入国・手荷物受取', '机内 · 入境与行李提取', 'Trên máy bay & Nhận hành lý', 'Di Pesawat & Ambil Bagasi', 'A bordo y recogida de equipaje'),

  'door.n': R('{n}번 문', 'Door {n}', '{n}番ドア', '{n}号门', 'Cửa {n}', 'Pintu {n}', 'Puerta {n}'),

  // 미니게임 종류
  'game.choice': R('표현 고르기', 'Multiple choice', '表現を選ぶ', '选择表达', 'Chọn cách nói', 'Pilih ungkapan', 'Elegir expresión'),
  'game.fill': R('빈칸 채우기', 'Fill in the blank', '空欄うめ', '填空', 'Điền vào chỗ trống', 'Isi rumpang', 'Completar el espacio'),
  'game.scramble': R('문장 나열', 'Sentence scramble', '文の並べ替え', '句子排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'game.listen': R('듣기 고르기', 'Listening', '聞いて選ぶ', '听音选择', 'Nghe chọn đáp án', 'Dengar lalu pilih', 'Escuchar y elegir'),
  'game.type': R('타이핑', 'Typing', 'タイピング', '打字', 'Gõ chữ', 'Mengetik', 'Escribir'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {n}번 게이트 · {zone}', 'Next goal: Gate {n} · {zone}', '次の目標：{n}番ゲート・{zone}', '下一目标：{n}号登机口 · {zone}', 'Mục tiêu tiếp theo: Cổng {n} · {zone}', 'Tujuan berikutnya: Gerbang {n} · {zone}', 'Siguiente meta: Puerta {n} · {zone}'),
  'guide.sub': R('바닥 화살표를 따라 공항 미로를 지나가요. 게이트 앞에서 영어 문제 3개를 풀면 게이트가 열려요!', 'Follow the floor arrows through the airport maze. Solve 3 English questions at the gate to open it!', '床の矢印に沿って空港の迷路を進み、ゲートの前で英語問題3問を解くとゲートが開きます！', '沿着地面箭头穿过机场迷宫，在登机口前答对3道英语题就能开门！', 'Đi theo mũi tên trên sàn qua mê cung sân bay. Giải 3 câu tiếng Anh ở cổng để mở cổng!', 'Ikuti panah di lantai melewati labirin bandara. Jawab 3 soal bahasa Inggris di gerbang untuk membukanya!', 'Sigue las flechas del suelo por el laberinto del aeropuerto. ¡Responde 3 preguntas de inglés en la puerta para abrirla!'),
  'guide.go': R('🧭 바로 안내 (걸어가기)', '🧭 Guide me (walk)', '🧭 案内する（歩く）', '🧭 带我去（走路）', '🧭 Dẫn đường (đi bộ)', '🧭 Antar saya (jalan)', '🧭 Guiarme (caminar)'),
  'guide.auto': R('🚶 자동 이동', '🚶 Auto move', '🚶 自動移動', '🚶 自动移动', '🚶 Tự động đi', '🚶 Jalan otomatis', '🚶 Avance automático'),
  'guide.autoOn': R('🚶 자동 이동 ON', '🚶 Auto move ON', '🚶 自動移動 ON', '🚶 自动移动 ON', '🚶 Tự động đi ON', '🚶 Jalan otomatis ON', '🚶 Avance automático ON'),
  'guide.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動 OFF', '🚶 自动移动 OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'guide.autoTip': R('벽을 피해 다음 게이트까지 자동으로 걸어가요 · 문제는 내가 직접 풀어요!', 'Walks to the next gate without crossing walls · you solve the quiz yourself!', '壁を避けて次のゲートまで自動で歩きます・問題は自分で解きます！', '自动绕开墙壁走到下一个登机口 · 题目由你自己来答！', 'Tự đi đến cổng tiếp theo mà không xuyên tường · bạn tự giải câu đố nhé!', 'Berjalan ke gerbang berikutnya tanpa menembus dinding · kamu sendiri yang menjawab soal!', 'Camina hasta la siguiente puerta sin atravesar paredes · ¡el reto lo resuelves tú!'),
  'guide.arrivedBanner': R('🚪 게이트 앞 도착! 문제를 풀고 게이트를 여세요', '🚪 At the gate! Solve the quiz to open it', '🚪 ゲートの前に到着！問題を解いて開けよう', '🚪 到达登机口！答题开门', '🚪 Đã đến cổng! Giải câu đố để mở', '🚪 Di depan gerbang! Jawab soal untuk membuka', '🚪 ¡En la puerta! Resuelve para abrir'),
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
  'quiz.correctOpen': R('정답! 🎉 게이트가 열려요!', 'Correct! 🎉 The gate opens!', '正解！🎉 ゲートが開きます！', '答对了！🎉 登机口开了！', 'Chính xác! 🎉 Cổng mở rồi!', 'Benar! 🎉 Gerbangnya terbuka!', '¡Correcto! 🎉 ¡La puerta se abre!'),
  'quiz.wrong1': R('아쉬워요! 힌트를 볼까요?', 'Not quite! Here is a hint', 'おしい！ヒントを見よう', '差一点！看看提示吧', 'Suýt đúng rồi! Xem gợi ý nhé', 'Hampir benar! Lihat petunjuknya', '¡Casi! Mira la pista'),
  'quiz.wrong2': R('괜찮아요! 정답을 알려 줄게요', 'It is okay! Here is the answer', '大丈夫！正解を教えるね', '没关系！告诉你正确答案', 'Không sao! Đây là đáp án', 'Tidak apa-apa! Ini jawabannya', '¡No pasa nada! Esta es la respuesta'),
  'quiz.hint': R('💡 힌트', '💡 Hint', '💡 ヒント', '💡 提示', '💡 Gợi ý', '💡 Petunjuk', '💡 Pista'),
  'quiz.answer': R('정답', 'Answer', '正解', '正确答案', 'Đáp án', 'Jawaban', 'Respuesta'),
  'quiz.follow': R('👉 정답 따라 누르고 계속하기', '👉 Follow the answer & continue', '👉 正解を押して次へ', '👉 跟着点答案并继续', '👉 Bấm theo đáp án rồi tiếp tục', '👉 Ikuti jawaban lalu lanjut', '👉 Toca la respuesta y continúa'),
  'quiz.reviewLater': R('🔄 나중에 복습', '🔄 Review later', '🔄 あとで復習', '🔄 以后复习', '🔄 Ôn lại sau', '🔄 Tinjau nanti', '🔄 Repasar después'),
  'quiz.doorOpened': R('게이트가 열렸어요! 다음 게이트로 가요 →', 'The gate is open! On to the next gate →', 'ゲートが開きました！次のゲートへ →', '登机口开了！去下一个登机口 →', 'Cổng đã mở! Đi tới cổng tiếp theo →', 'Gerbang terbuka! Lanjut ke gerbang berikutnya →', '¡Puerta abierta! Vamos a la siguiente →'),
  'quiz.answerIs': R('정답: {ans}', 'Answer: {ans}', '正解：{ans}', '正确答案：{ans}', 'Đáp án: {ans}', 'Jawaban: {ans}', 'Respuesta: {ans}'),
  'quiz.tryAgain': R('다시 골라 보세요', 'Try again', 'もう一度選ぼう', '再选一次', 'Chọn lại nhé', 'Coba pilih lagi', 'Elige otra vez'),
  'quiz.doorOf': R('게이트 {n}/5', 'Gate {n}/5', 'ゲート {n}/5', '登机口 {n}/5', 'Cổng {n}/5', 'Gerbang {n}/5', 'Puerta {n}/5'),

  // 이벤트 로그
  'log.start': R('공항 미로 입장! 1번 게이트 체크인 · 수하물 위탁 도전', 'Entered the airport maze! Gate 1: Check-in & Baggage Drop', '空港の迷路に入場！1番ゲート・チェックインと荷物預けに挑戦', '进入机场迷宫！挑战1号登机口 值机与行李托运', 'Đã vào mê cung sân bay! Thử thách cổng 1: Check-in & gửi hành lý', 'Masuk labirin bandara! Tantangan gerbang 1: Check-in & Titip Bagasi', '¡Entraste al laberinto del aeropuerto! Reto de la puerta 1: Facturación y equipaje'),
  'log.arrive': R('게이트 {n} 도착 · {zone}', 'Gate {n} reached · {zone}', '{n}番ゲートに到着・{zone}', '到达{n}号登机口 · {zone}', 'Đến cổng {n} · {zone}', 'Sampai di gerbang {n} · {zone}', 'Llegaste a la puerta {n} · {zone}'),
  'log.hint': R('게이트 {n} 문제 {k} 힌트 사용', 'Gate {n} Q{k}: hint used', '{n}番ゲート 問題{k}：ヒント使用', '{n}号登机口 第{k}题：使用提示', 'Cổng {n} câu {k}: dùng gợi ý', 'Gerbang {n} soal {k}: pakai petunjuk', 'Puerta {n} preg. {k}: pista usada'),
  'log.pass': R('게이트 {n} 문제 {k} 통과! +{pts}점', 'Gate {n} Q{k} cleared! +{pts} pts', '{n}番ゲート 問題{k} 突破！+{pts}点', '{n}号登机口 第{k}题通过！+{pts}分', 'Qua cổng {n} câu {k}! +{pts} điểm', 'Lolos gerbang {n} soal {k}! +{pts} poin', '¡Puerta {n} preg. {k} superada! +{pts} pts'),
  'log.review': R('게이트 {n} 문제 {k} 정답 공개로 통과 +{pts}점 · 🔄 나중에 복습', 'Gate {n} Q{k} passed with answer reveal +{pts} pts · 🔄 Review later', '{n}番ゲート 問題{k} 正解公開で突破 +{pts}点・🔄 あとで復習', '{n}号登机口 第{k}题 看答案通过 +{pts}分 · 🔄 以后复习', 'Qua cổng {n} câu {k} nhờ xem đáp án +{pts} điểm · 🔄 Ôn lại sau', 'Lolos gerbang {n} soal {k} dengan jawaban +{pts} poin · 🔄 Tinjau nanti', 'Puerta {n} preg. {k} superada con respuesta +{pts} pts · 🔄 Repasar después'),
  'log.timeout': R('게이트 {n} 문제 {k} 시간 초과 · 0점 → 다음 문제', 'Gate {n} Q{k} time up · 0 pts → next question', '{n}番ゲート 問題{k} 時間切れ・0点 → 次の問題', '{n}号登机口 第{k}题 超时 · 0分 → 下一题', 'Cổng {n} câu {k} hết giờ · 0 điểm → câu tiếp theo', 'Gerbang {n} soal {k} waktu habis · 0 poin → soal berikutnya', 'Puerta {n} preg. {k} tiempo agotado · 0 pts → siguiente pregunta'),
  'log.timeHint': R('게이트 {n} 문제 {k} 20초 경과 → 힌트 ON', 'Gate {n} Q{k}: 20s passed → hint ON', '{n}番ゲート 問題{k} 20秒経過 → ヒントON', '{n}号登机口 第{k}题 过了20秒 → 提示 ON', 'Cổng {n} câu {k} quá 20 giây → bật gợi ý', 'Gerbang {n} soal {k} lewat 20 dtk → petunjuk ON', 'Puerta {n} preg. {k}: pasaron 20 s → pista ON'),
  'log.open': R('게이트 {n} 열림! 🟢', 'Gate {n} opened! 🟢', '{n}番ゲートが開きました！🟢', '{n}号登机口已打开！🟢', 'Cổng {n} đã mở! 🟢', 'Gerbang {n} terbuka! 🟢', '¡Puerta {n} abierta! 🟢'),
  'log.autoOn': R('🚶 자동 이동 ON — 다음 게이트까지 자동으로 걸어가요', '🚶 Auto move ON — walking to the next gate', '🚶 自動移動ON — 次のゲートまで自動で歩きます', '🚶 自动移动ON — 自动走到下一个登机口', '🚶 Tự động đi ON — tự đi đến cổng tiếp theo', '🚶 Jalan otomatis ON — berjalan ke gerbang berikutnya', '🚶 Avance automático ON — camina hasta la siguiente puerta'),
  'log.autoOff': R('🚶 자동 이동 OFF', '🚶 Auto move OFF', '🚶 自動移動OFF', '🚶 自动移动OFF', '🚶 Tự động đi OFF', '🚶 Jalan otomatis OFF', '🚶 Avance automático OFF'),
  'log.autoArrive': R('자동 안내 도착 — 문제는 직접 풀어요!', 'Auto-guided arrival — you solve the quiz!', '自動案内で到着 — 問題は自分で解こう！', '自动引导到达 — 题目要自己答哦！', 'Đã tự động đến — bạn tự giải câu đố nhé!', 'Tiba dengan pemandu otomatis — jawab sendiri ya!', '¡Llegada guiada — el reto lo resuelves tú!'),
  'log.autoBadge': R('🚶 자동 안내 완주', '🚶 Auto-guided clear', '🚶 自動案内で完走', '🚶 自动引导通关', '🚶 Hoàn thành có dẫn đường', '🚶 Tuntas dengan pemandu', '🚶 Completado con guía'),
  'log.demo': R('▶ AI 관전 데모 시작', '▶ AI demo started', '▶ AI観戦デモ開始', '▶ AI观战演示开始', '▶ Bắt đầu demo AI', '▶ Demo AI dimulai', '▶ Demo de IA iniciado'),
  'log.done': R('🏆 EXIT 탈출 성공! {score}점 · {time}', '🏆 EXIT escape complete! {score} pts · {time}', '🏆 EXIT脱出成功！{score}点・{time}', '🏆 EXIT 逃脱成功！{score}分 · {time}', '🏆 Thoát EXIT thành công! {score} điểm · {time}', '🏆 Berhasil kabur lewat EXIT! {score} poin · {time}', '¡🏆 Escape por el EXIT completado! {score} pts · {time}'),

  // 완료 화면
  'done.title': R('🏆 EXIT 탈출 성공!', '🏆 EXIT escape complete!', '🏆 EXIT脱出成功！', '🏆 EXIT 逃脱成功！', '🏆 Thoát EXIT thành công!', '🏆 Berhasil kabur lewat EXIT!', '¡🏆 Escape por el EXIT completado!'),
  'done.sub': R('공항 미로 5개 구역에서 실생활 영어 15문제를 모두 풀었어요!', 'You answered all 15 real-life English questions across the 5 airport zones!', '空港の迷路5エリアで実生活英語15問を全部解きました！', '你在机场迷宫的5个区域完成了15道生活英语题！', 'Bạn đã giải hết 15 câu tiếng Anh thực tế ở 5 khu vực sân bay!', 'Kamu menjawab semua 15 soal bahasa Inggris di 5 area bandara!', '¡Respondiste las 15 preguntas de inglés real en las 5 zonas del aeropuerto!'),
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
  'done.speak': R('🎙️ 한영 입트임 말하기 →', '🎙️ KO·EN Speak practice →', '🎙️ 韓英スピーキングへ →', '🎙️ 去韩英开口说 →', '🎙️ Luyện nói Hàn–Anh →', '🎙️ Latihan bicara KO·EN →', '🎙️ Práctica de hablar KO·EN →'),
  'done.nextMission': R('🎬 다음 미션: 동사 액션 챌린지 →', '🎬 Next mission: Verb Action Challenge →', '🎬 次のミッション：動詞アクションチャレンジ →', '🎬 下一个任务：动词动作挑战 →', '🎬 Nhiệm vụ tiếp: Thử thách động từ →', '🎬 Misi berikut: Tantangan Aksi Kata Kerja →', '🎬 Siguiente misión: Reto de verbos →'),

  // 중계화면
  'b.title': R('✈️ 영어 공항 3D 미로', '✈️ English Airport 3D Maze', '✈️ 英語空港3D迷路', '✈️ 英语机场3D迷宫', '✈️ Mê cung 3D sân bay tiếng Anh', '✈️ Labirin 3D Bandara Bahasa Inggris', '✈️ Laberinto 3D del aeropuerto en inglés'),
  'b.live': R('LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE', 'LIVE'),
  'b.door': R('GATE {n}/5', 'GATE {n}/5', 'GATE {n}/5', 'GATE {n}/5', 'GATE {n}/5', 'GATE {n}/5', 'GATE {n}/5'),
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
  'b.waitingSub': R('#/airport 에서 플레이를 시작하거나 ▶ AI 관전 데모를 눌러 보세요', 'Start playing at #/airport, or press ▶ AI demo', '#/airport でプレイを始めるか、▶ AI観戦デモを押してください', '在 #/airport 开始游戏，或点击 ▶ AI 观战演示', 'Bắt đầu chơi ở #/airport hoặc bấm ▶ Demo AI', 'Mulai bermain di #/airport atau tekan ▶ Demo AI', 'Empieza a jugar en #/airport o pulsa ▶ Demo IA'),
  'b.connected': R('🟢 실시간 연결됨', '🟢 Live connected', '🟢 リアルタイム接続中', '🟢 实时已连接', '🟢 Đã kết nối trực tiếp', '🟢 Terhubung langsung', '🟢 Conectado en vivo'),
  'b.standalone': R('⚪ 대기 중', '⚪ Standby', '⚪ 待機中', '⚪ 待机中', '⚪ Đang chờ', '⚪ Siaga', '⚪ En espera'),
  'b.demo': R('▶ AI 관전 데모', '▶ AI demo', '▶ AI観戦デモ', '▶ AI观战演示', '▶ Demo xem AI', '▶ Demo AI', '▶ Demo IA'),
  'b.demoStop': R('⏹ 데모 정지', '⏹ Stop demo', '⏹ デモ停止', '⏹ 停止演示', '⏹ Dừng demo', '⏹ Hentikan demo', '⏹ Detener demo'),
  'b.openPlayer': R('🎮 플레이 화면 열기', '🎮 Open player', '🎮 プレイ画面を開く', '🎮 打开游戏画面', '🎮 Mở màn hình chơi', '🎮 Buka layar pemain', '🎮 Abrir pantalla de juego'),
  'b.win': R('EXIT 탈출 성공!', 'EXIT ESCAPE SUCCESS!', 'EXIT脱出成功！', 'EXIT 逃脱成功！', 'THOÁT EXIT THÀNH CÔNG!', 'BERHASIL KABUR LEWAT EXIT!', '¡ESCAPE POR EL EXIT LOGRADO!'),
  'b.winSub': R('5개 게이트 · 15문제 완주 · {score}점 · {time}', '5 gates · 15 questions · {score} pts · {time}', '5ゲート・15問完走・{score}点・{time}', '5个登机口 · 15题完成 · {score}分 · {time}', '5 cổng · 15 câu · {score} điểm · {time}', '5 gerbang · 15 soal · {score} poin · {time}', '5 puertas · 15 preguntas · {score} pts · {time}'),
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
  const row = AIRPORT_I18N[key];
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
export const ZONE_EMOJI = { A: '🧳', B: '🔍', C: '🛂', D: '🛫', E: '🛬' };
export const START_CELL = [0, 5];

// 열린 칸 경계 (문이 없는 통로) — 각 구역 안의 미로 복도 (막다른 길 · 우회로 포함)
export const OPEN_EDGES = [
  // A 체크인 · 수하물 위탁 (cols 0-1 × rows 0-5)
  [0, 5, 1, 5], [1, 5, 1, 4], [1, 4, 0, 4], [0, 4, 0, 3], [0, 3, 1, 3], [1, 3, 1, 2],
  [1, 2, 1, 1], [1, 2, 0, 2], [0, 2, 0, 1], [0, 1, 0, 0], [0, 1, 1, 1], [1, 1, 1, 0],
  // B 보안 검색대 (cols 2-4 × rows 0-1)
  [2, 1, 3, 1], [3, 1, 4, 1], [4, 1, 4, 0], [3, 1, 3, 0], [3, 0, 4, 0], [2, 1, 2, 0],
  // C 출국심사 · 면세점 (cols 5-7 × rows 0-2)
  [5, 0, 6, 0], [6, 0, 7, 0], [6, 0, 6, 1], [6, 1, 5, 1], [5, 1, 5, 2], [6, 1, 7, 1],
  [7, 1, 7, 2], [7, 2, 6, 2], [6, 2, 5, 2],
  // D 탑승구 (cols 2-4 × rows 2-5)
  [4, 2, 3, 2], [3, 2, 2, 2], [3, 2, 3, 3], [3, 3, 2, 3], [2, 3, 2, 4], [2, 4, 2, 5],
  [2, 4, 3, 4], [3, 4, 4, 4], [3, 4, 3, 5], [3, 5, 4, 5], [4, 5, 4, 4], [4, 2, 4, 3], [4, 3, 4, 4],
  // E 기내 · 입국/수하물 찾기 (cols 5-7 × rows 3-5)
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
  // ===== Zone A · 체크인 · 수하물 위탁 (게이트 1) =====
  {
    no: 1, door: 1, k: 1, game: 'choice', zone: 'A',
    answer: `I'd like a window seat, please.`,
    say: `I'd like a window seat, please.`,
    prompt: R(
      `체크인 카운터에서 직원에게 '창가 좌석으로 주세요'라고 말하려면?`,
      `At the check-in counter, how do you ask the staff for a window seat?`,
      `チェックインカウンターで係員に「窓側の席をお願いします」と言うには？`,
      `在值机柜台想对工作人员说“请给我靠窗的座位”，该怎么说？`,
      `Ở quầy check-in, muốn nói với nhân viên “Cho tôi ghế cạnh cửa sổ” thì nói sao?`,
      `Di konter check-in, bagaimana meminta kursi dekat jendela kepada petugas?`,
      `En el mostrador de facturación, ¿cómo pides al personal un asiento de ventana?`
    ),
    meaning: R(`창가 좌석으로 주세요.`, `I'd like a window seat, please.`, `窓側の席でお願いします。`, `请给我靠窗的座位。`, `Cho tôi ghế cạnh cửa sổ, làm ơn.`, `Tolong kursi dekat jendela.`, `Un asiento de ventana, por favor.`),
    options: [`I'd like a window seat, please.`, `I'd like an aisle seat, please.`, `I'd like a window table, please.`],
    correct: 0,
    hint: R(
      `창가 = window · 좌석 = seat · aisle = 복도 → "I'd like a window seat, please."`,
      `window = by the window · seat = seat · aisle = the walkway between seats → "I'd like a window seat, please."`,
      `窓側 = window・席 = seat・aisle = 通路 →「I'd like a window seat, please.」`,
      `靠窗 = window · 座位 = seat · aisle = 过道 → “I'd like a window seat, please.”`,
      `cạnh cửa sổ = window · ghế = seat · aisle = lối đi → "I'd like a window seat, please."`,
      `dekat jendela = window · kursi = seat · aisle = lorong → "I'd like a window seat, please."`,
      `junto a la ventana = window · asiento = seat · pasillo = aisle → «I'd like a window seat, please.»`
    ),
    hint2: R(
      `좌석을 부탁할 때는 "I'd like a window seat, please." 가 가장 자연스러워요. 복도 좌석은 an aisle seat 이에요.`,
      `"I'd like a ... seat, please." is the most natural way to ask for a seat. An aisle seat is the one next to the walkway.`,
      `「I'd like a window seat, please.」が一番自然です。通路側の席は an aisle seat です。`,
      `请求座位时 “I'd like a window seat, please.” 最自然。靠过道的座位是 an aisle seat。`,
      `Muốn xin chỗ ngồi, hãy nói "I'd like a window seat, please." là tự nhiên nhất. Ghế cạnh lối đi là an aisle seat.`,
      `"I'd like a window seat, please." adalah cara paling alami meminta kursi. Kursi dekat lorong disebut an aisle seat.`,
      `La forma más natural es «I'd like a window seat, please.». El asiento junto al pasillo es an aisle seat.`
    ),
  },
  {
    no: 2, door: 1, k: 2, game: 'fill', zone: 'A',
    show: `I'd like to [ ___ ] my bag.`,
    options: [`check`, `take`, `carry`],
    correct: 0,
    answer: `I'd like to check my bag.`,
    say: `I'd like to check my bag.`,
    meaning: R(`가방을 위탁하고 싶어요.`, `I'd like to check my bag.`, `荷物を預けたいです。`, `我想托运这个包。`, `Tôi muốn gửi hành lý.`, `Saya ingin menitipkan tas saya.`, `Quiero facturar mi maleta.`),
    hint: R(
      `짐을 맡기다 = check a bag · take = 가져가다 · carry = 들고 가다 → "I'd like to check my bag."`,
      `check a bag = hand your bag to the airline · take = carry away · carry = hold in your hands → "I'd like to check my bag."`,
      `荷物を預ける = check a bag・take = 持っていく・carry = 手で運ぶ →「I'd like to check my bag.」`,
      `托运行李 = check a bag · take = 拿走 · carry = 手提 → “I'd like to check my bag.”`,
      `gửi hành lý = check a bag · take = mang đi · carry = cầm tay → "I'd like to check my bag."`,
      `menitipkan tas = check a bag · take = membawa pergi · carry = menggendong → "I'd like to check my bag."`,
      `facturar la maleta = check a bag · take = llevarse · carry = llevar en la mano → «I'd like to check my bag.»`
    ),
    hint2: R(
      `체크인 카운터에서 짐을 맡길 때는 check my bag 이에요. "I'd like to check in my bag." 도 자주 써요.`,
      `At the check-in counter, say "I'd like to check my bag." "I'd like to check in my bag." is also common.`,
      `チェックインカウンターで荷物を預けるときは check my bag。「I'd like to check in my bag.」もよく使います。`,
      `在值机柜台托运行李时说 check my bag。“I'd like to check in my bag.” 也很常用。`,
      `Ở quầy check-in, hãy nói "I'd like to check my bag." Câu "I'd like to check in my bag." cũng rất phổ biến.`,
      `Di konter check-in, katakan "I'd like to check my bag." "I'd like to check in my bag." juga sering dipakai.`,
      `En el mostrador de facturación, di «I'd like to check my bag.». También es común «I'd like to check in my bag.».`
    ),
  },
  {
    no: 3, door: 1, k: 3, game: 'listen', zone: 'A',
    answer: `May I see your passport, please?`,
    say: `May I see your passport, please?`,
    options: [`May I see your passport, please?`, `May I see your boarding pass, please?`, `May I see your luggage, please?`],
    correct: 0,
    meaning: R(`여권 좀 보여 주시겠어요?`, `May I see your passport, please?`, `パスポートを見せていただけますか？`, `请出示一下您的护照好吗？`, `Cho tôi xem hộ chiếu của bạn được không?`, `Boleh saya lihat paspor Anda?`, `¿Me permite ver su pasaporte, por favor?`),
    hint: R(
      `여권 = passport · 탑승권 = boarding pass · 짐 = luggage → 체크인 직원이 여권을 확인할 때 하는 말이에요.`,
      `passport = the ID book for travel · boarding pass = the ticket for the plane · luggage = bags → the check-in agent asks for your passport.`,
      `パスポート = passport・搭乗券 = boarding pass・荷物 = luggage → チェックイン係員がパスポートを確認するときの言葉です。`,
      `护照 = passport · 登机牌 = boarding pass · 行李 = luggage → 这是值机人员确认护照时说的话。`,
      `hộ chiếu = passport · thẻ lên máy bay = boarding pass · hành lý = luggage → nhân viên check-in hỏi hộ chiếu của bạn.`,
      `paspor = passport · boarding pass = tiket pesawat · bagasi = luggage → petugas check-in meminta paspor Anda.`,
      `pasaporte = passport · tarjeta de embarque = boarding pass · equipaje = luggage → el agente de facturación pide su pasaporte.`
    ),
    hint2: R(
      `체크인 카운터에서 직원이 여권을 요청할 때 쓰는 정중한 말이에요: "May I see your passport, please?"`,
      `This is the polite way the check-in agent asks for your passport: "May I see your passport, please?"`,
      `チェックインカウンターで係員がパスポートを求める丁寧な言い方です。「May I see your passport, please?」`,
      `这是值机柜台工作人员礼貌地要求查看护照时的说法：“May I see your passport, please?”`,
      `Đây là cách lịch sự mà nhân viên check-in hỏi hộ chiếu của bạn: "May I see your passport, please?"`,
      `Ini cara sopan petugas check-in meminta paspor Anda: "May I see your passport, please?"`,
      `Es la forma cortés en que el agente de facturación pide su pasaporte: «May I see your passport, please?»`
    ),
  },

  // ===== Zone B · 보안 검색대 (게이트 2) =====
  {
    no: 4, door: 2, k: 1, game: 'type', zone: 'B',
    answer: `Do I need to take out my laptop?`,
    say: `Do I need to take out my laptop?`,
    meaning: R(`노트북을 꺼내야 하나요?`, `Ask if you need to take your laptop out at security.`, `ノートパソコンを取り出す必要がありますか？`, `我需要把笔记本电脑拿出来吗？`, `Tôi có cần lấy máy tính xách tay ra không?`, `Apakah saya perlu mengeluarkan laptop?`, `¿Tengo que sacar el portátil?`),
    chips: [`Do`, `I`, `need`, `to`, `take`, `out`, `my`, `laptop`],
    accept: [`do i need to take out my laptop`, `do i have to take out my laptop`],
    hint: R(
      `~해야 하나요? = Do I need to ~? · 꺼내다 = take out · 노트북 = laptop → "Do I need to take out my laptop?"`,
      `need to = have to · take out = remove from your bag · laptop = the computer → "Do I need to take out my laptop?"`,
      `〜する必要がありますか？ = Do I need to ~?・取り出す = take out・ノートパソコン = laptop →「Do I need to take out my laptop?」`,
      `需要……吗？ = Do I need to ~? · 拿出来 = take out · 笔记本电脑 = laptop → “Do I need to take out my laptop?”`,
      `có cần ~ không? = Do I need to ~? · lấy ra = take out · laptop = máy tính xách tay → "Do I need to take out my laptop?"`,
      `perlu ~? = Do I need to ~? · mengeluarkan = take out · laptop = laptop → "Do I need to take out my laptop?"`,
      `¿tengo que…? = Do I need to ~? · sacar = take out · portátil = laptop → «Do I need to take out my laptop?»`
    ),
    hint2: R(
      `"Do I need to take out my laptop?" 는 보안 검색대에서 가장 많이 쓰는 질문이에요. "Do I have to ~?" 로도 말해요.`,
      `"Do I need to take out my laptop?" is the most common question at airport security. You can also say "Do I have to ~?"`,
      `「Do I need to take out my laptop?」は保安検査場で一番よく使う質問です。「Do I have to ~?」とも言えます。`,
      `“Do I need to take out my laptop?” 是安检时最常用的问题。也可以说 “Do I have to ~?”。`,
      `"Do I need to take out my laptop?" là câu hỏi phổ biến nhất ở chỗ kiểm tra an ninh. Cũng có thể nói "Do I have to ~?"`,
      `"Do I need to take out my laptop?" adalah pertanyaan paling umum di pemeriksaan keamanan bandara. Bisa juga bilang "Do I have to ~?"`,
      `«Do I need to take out my laptop?» es la pregunta más común en el control de seguridad. También puedes decir «Do I have to ~?».`
    ),
  },
  {
    no: 5, door: 2, k: 2, game: 'choice', zone: 'B',
    answer: `Do I have to take off my shoes?`,
    say: `Do I have to take off my shoes?`,
    prompt: R(
      `보안 검색대에서 '신발을 벗어야 하나요?'라고 묻고 싶어요.`,
      `At security, how do you ask whether you need to remove your shoes?`,
      `保安検査場で「靴を脱ぐ必要がありますか？」と聞くには？`,
      `在安检处想问“需要脱鞋吗？”该怎么说？`,
      `Ở chỗ kiểm tra an ninh, muốn hỏi “Có phải cởi giày không?” thì nói sao?`,
      `Di pemeriksaan keamanan, bagaimana menanyakan apakah harus melepas sepatu?`,
      `En el control de seguridad, ¿cómo preguntas si tienes que quitarte los zapatos?`
    ),
    meaning: R(`신발을 벗어야 하나요?`, `Do I have to take off my shoes?`, `靴を脱ぐ必要がありますか？`, `我需要脱鞋吗？`, `Tôi có phải cởi giày không?`, `Apakah saya harus melepas sepatu?`, `¿Tengo que quitarme los zapatos?`),
    options: [`Do I have to take off my shoes?`, `Do I have to put on my shoes?`, `Do I have to take away my shoes?`],
    correct: 0,
    hint: R(
      `벗다 = take off · 신다 = put on · 가져가다 = take away → "Do I have to take off my shoes?"`,
      `take off = remove (clothes or shoes) · put on = wear · take away = carry away → "Do I have to take off my shoes?"`,
      `脱ぐ = take off・履く = put on・持っていく = take away →「Do I have to take off my shoes?」`,
      `脱 = take off · 穿 = put on · 拿走 = take away → “Do I have to take off my shoes?”`,
      `cởi = take off · đi vào = put on · mang đi = take away → "Do I have to take off my shoes?"`,
      `melepas = take off · memakai = put on · membawa pergi = take away → "Do I have to take off my shoes?"`,
      `quitarse = take off · ponerse = put on · llevarse = take away → «Do I have to take off my shoes?»`
    ),
    hint2: R(
      `take off 는 '벗다', put on 은 '신다'예요. "Do I have to take off my shoes?" 기억해요!`,
      `take off means to remove, and put on means to wear. Remember "Do I have to take off my shoes?"`,
      `take off は「脱ぐ」、put on は「履く」です。「Do I have to take off my shoes?」を覚えましょう！`,
      `take off 是“脱”，put on 是“穿”。记住 “Do I have to take off my shoes?”！`,
      `take off nghĩa là cởi, put on nghĩa là mang vào. Hãy nhớ "Do I have to take off my shoes?" nhé!`,
      `take off berarti melepas, put on berarti memakai. Ingat "Do I have to take off my shoes?" ya!`,
      `take off significa quitarse y put on significa ponerse. ¡Recuerda «Do I have to take off my shoes?»!`
    ),
  },
  {
    no: 6, door: 2, k: 3, game: 'scramble', zone: 'B',
    answer: `Please take everything out of your pockets.`,
    say: `Please take everything out of your pockets.`,
    tiles: [`Please`, `take`, `everything`, `out`, `of`, `your`, `pockets.`],
    meaning: R(`주머니에 있는 것을 모두 꺼내 주세요.`, `Please take everything out of your pockets.`, `ポケットの中のものを全部出してください。`, `请把口袋里的东西都拿出来。`, `Hãy lấy hết mọi thứ trong túi ra.`, `Tolong keluarkan semua isi kantong Anda.`, `Saque todo lo que tenga en los bolsillos, por favor.`),
    hint: R(
      `모두 = everything · 꺼내다 = take out of · 주머니 = pockets → "Please take everything out of your pockets."`,
      `everything = all things · take out of = remove from · pockets = pockets → "Please take everything out of your pockets."`,
      `全部 = everything・取り出す = take out of・ポケット = pockets →「Please take everything out of your pockets.」`,
      `所有东西 = everything · 拿出来 = take out of · 口袋 = pockets → “Please take everything out of your pockets.”`,
      `mọi thứ = everything · lấy ra khỏi = take out of · túi = pockets → "Please take everything out of your pockets."`,
      `semua = everything · mengeluarkan dari = take out of · kantong = pockets → "Please take everything out of your pockets."`,
      `todo = everything · sacar de = take out of · bolsillos = pockets → «Please take everything out of your pockets.»`
    ),
    hint2: R(
      `보안 검색대에서 자주 듣는 안내예요. out of 를 빼먹지 마세요.`,
      `This is a common announcement at security. Don't forget "out of".`,
      `保安検査場でよく聞く案内です。out of を忘れずに。`,
      `这是安检处常听到的提示。别忘了 out of。`,
      `Đây là hướng dẫn thường nghe ở chỗ kiểm tra an ninh. Đừng quên "out of" nhé.`,
      `Ini pengumuman yang sering didengar di pemeriksaan keamanan. Jangan lupa "out of".`,
      `Es un aviso común en el control de seguridad. No olvides «out of».`
    ),
  },

  // ===== Zone C · 출국심사 · 면세점 (게이트 3) =====
  {
    no: 7, door: 3, k: 1, game: 'fill', zone: 'C',
    show: `What is the [ ___ ] of your visit?`,
    options: [`purpose`, `plan`, `place`],
    correct: 0,
    answer: `What is the purpose of your visit?`,
    say: `What is the purpose of your visit?`,
    meaning: R(`방문 목적이 무엇인가요?`, `What is the purpose of your visit?`, `訪問の目的は何ですか？`, `您此行的目的是什么？`, `Mục đích chuyến thăm của bạn là gì?`, `Apa tujuan kunjungan Anda?`, `¿Cuál es el propósito de su visita?`),
    hint: R(
      `목적 = purpose · 방문 = visit · 계획 = plan · 장소 = place → "What is the purpose of your visit?"`,
      `purpose = the reason for something · visit = your trip · plan = what you will do · place = a location → "What is the purpose of your visit?"`,
      `目的 = purpose・訪問 = visit・計画 = plan・場所 = place →「What is the purpose of your visit?」`,
      `目的 = purpose · 访问 = visit · 计划 = plan · 地点 = place → “What is the purpose of your visit?”`,
      `mục đích = purpose · chuyến thăm = visit · kế hoạch = plan · địa điểm = place → "What is the purpose of your visit?"`,
      `tujuan = purpose · kunjungan = visit · rencana = plan · tempat = place → "What is the purpose of your visit?"`,
      `propósito = purpose · visita = visit · plan = plan · lugar = place → «What is the purpose of your visit?»`
    ),
    hint2: R(
      `"What is the purpose of your visit?" 는 출국심사에서 가장 많이 듣는 질문이에요. 대답은 "I'm here for sightseeing." / "I'm here on business."`,
      `"What is the purpose of your visit?" is the most common question at immigration. Answer: "I'm here for sightseeing." or "I'm here on business."`,
      `「What is the purpose of your visit?」は出国審査で一番よく聞く質問です。答えは「I'm here for sightseeing.」や「I'm here on business.」です。`,
      `“What is the purpose of your visit?” 是出境检查中最常听到的问题。回答：“I'm here for sightseeing.” 或 “I'm here on business.”`,
      `"What is the purpose of your visit?" là câu hỏi phổ biến nhất ở xuất cảnh. Trả lời: "I'm here for sightseeing." hoặc "I'm here on business."`,
      `"What is the purpose of your visit?" adalah pertanyaan paling umum di imigrasi. Jawab: "I'm here for sightseeing." atau "I'm here on business."`,
      `«What is the purpose of your visit?» es la pregunta más común en el control de salida. Respuesta: «I'm here for sightseeing.» o «I'm here on business.».`
    ),
  },
  {
    no: 8, door: 3, k: 2, game: 'listen', zone: 'C',
    answer: `I'm here for sightseeing.`,
    say: `I'm here for sightseeing.`,
    options: [`I'm here for sightseeing.`, `I'm here on business.`, `I'm here to see a friend.`],
    correct: 0,
    meaning: R(`관광하러 왔어요.`, `I'm here for sightseeing.`, `観光に来ました。`, `我是来旅游的。`, `Tôi đến để tham quan du lịch.`, `Saya datang untuk berwisata.`, `Vine de turismo.`),
    hint: R(
      `관광 = sightseeing · 출장 = business · 친구 = friend → 심사관이 방문 목적을 물으면 "I'm here for sightseeing."`,
      `sightseeing = visiting places for fun · business = work · friend = a person you know → "I'm here for sightseeing."`,
      `観光 = sightseeing・出張 = business・友達 = friend → 審査官に目的を聞かれたら「I'm here for sightseeing.」`,
      `观光 = sightseeing · 出差 = business · 朋友 = friend → 被问到访问目的时回答 “I'm here for sightseeing.”`,
      `tham quan = sightseeing · công tác = business · bạn bè = friend → khi được hỏi mục đích, hãy nói "I'm here for sightseeing."`,
      `wisata = sightseeing · dinas = business · teman = friend → saat ditanya tujuan, katakan "I'm here for sightseeing."`,
      `turismo = sightseeing · negocios = business · amigo = friend → si te preguntan el motivo, di «I'm here for sightseeing.»`
    ),
    hint2: R(
      `"I'm here for sightseeing." 는 관광 목적으로 입국할 때 쓰는 가장 자연스러운 대답이에요.`,
      `"I'm here for sightseeing." is the most natural answer when you enter a country as a tourist.`,
      `「I'm here for sightseeing.」は観光目的で入国するときの一番自然な答えです。`,
      `“I'm here for sightseeing.” 是以旅游目的入境时最自然的回答。`,
      `"I'm here for sightseeing." là câu trả lời tự nhiên nhất khi bạn nhập cảnh để du lịch.`,
      `"I'm here for sightseeing." adalah jawaban paling alami saat masuk negara sebagai wisatawan.`,
      `«I'm here for sightseeing.» es la respuesta más natural al entrar a un país como turista.`
    ),
  },
  {
    no: 9, door: 3, k: 3, game: 'scramble', zone: 'C',
    answer: `Where is the duty-free shop?`,
    say: `Where is the duty-free shop?`,
    tiles: [`Where`, `is`, `the`, `duty-free`, `shop?`],
    meaning: R(`면세점이 어디예요?`, `Where is the duty-free shop?`, `免税店はどこですか？`, `免税店在哪里？`, `Cửa hàng miễn thuế ở đâu?`, `Di mana toko bebas pajak?`, `¿Dónde está la tienda duty-free?`),
    hint: R(
      `면세점 = duty-free shop · 어디예요? = Where is ~? → "Where is the duty-free shop?"`,
      `duty-free shop = the store with no tax · Where is ~? = ask the location → "Where is the duty-free shop?"`,
      `免税店 = duty-free shop・どこですか？ = Where is ~? →「Where is the duty-free shop?」`,
      `免税店 = duty-free shop · 在哪里？ = Where is ~? → “Where is the duty-free shop?”`,
      `cửa hàng miễn thuế = duty-free shop · ở đâu? = Where is ~? → "Where is the duty-free shop?"`,
      `toko bebas pajak = duty-free shop · di mana? = Where is ~? → "Where is the duty-free shop?"`,
      `tienda libre de impuestos = duty-free shop · ¿dónde está? = Where is ~? → «Where is the duty-free shop?»`
    ),
    hint2: R(
      `공항에서 면세점을 찾을 때는 "Where is the duty-free shop?" 이 한 문장이면 충분해요.`,
      `Just one sentence is enough to find duty-free at the airport: "Where is the duty-free shop?"`,
      `空港で免税店を探すときは「Where is the duty-free shop?」の一文で十分です。`,
      `在机场找免税店，一句 “Where is the duty-free shop?” 就够了。`,
      `Ở sân bay, chỉ cần một câu là đủ để tìm cửa hàng miễn thuế: "Where is the duty-free shop?"`,
      `Cukup satu kalimat untuk menemukan toko bebas pajak di bandara: "Where is the duty-free shop?"`,
      `En el aeropuerto basta con una frase para encontrar duty-free: «Where is the duty-free shop?»`
    ),
  },

  // ===== Zone D · 탑승구 (게이트 4) =====
  {
    no: 10, door: 4, k: 1, game: 'choice', zone: 'D',
    answer: `What time does boarding start?`,
    say: `What time does boarding start?`,
    prompt: R(
      `탑승구에서 탑승이 몇 시에 시작하는지 묻고 싶어요.`,
      `At the boarding gate, how do you ask what time boarding starts?`,
      `搭乗口で搭乗開始の時間を聞くには？`,
      `在登机口想问几点开始登机，该怎么说？`,
      `Ở cổng lên máy bay, muốn hỏi mấy giờ bắt đầu lên máy bay thì nói sao?`,
      `Di gerbang boarding, bagaimana menanyakan jam berapa boarding dimulai?`,
      `En la puerta de embarque, ¿cómo preguntas a qué hora empieza el embarque?`
    ),
    meaning: R(`탑승은 몇 시에 시작해요?`, `What time does boarding start?`, `搭乗は何時に始まりますか？`, `几点开始登机？`, `Mấy giờ bắt đầu lên máy bay?`, `Jam berapa boarding dimulai?`, `¿A qué hora empieza el embarque?`),
    options: [`What time does boarding start?`, `What time does boarding end?`, `What time does the flight land?`],
    correct: 0,
    hint: R(
      `탑승 = boarding · 시작하다 = start · 끝나다 = end · 착륙하다 = land → "What time does boarding start?"`,
      `boarding = getting on the plane · start = begin · end = finish · land = arrive on the ground → "What time does boarding start?"`,
      `搭乗 = boarding・始まる = start・終わる = end・着陸する = land →「What time does boarding start?」`,
      `登机 = boarding · 开始 = start · 结束 = end · 降落 = land → “What time does boarding start?”`,
      `lên máy bay = boarding · bắt đầu = start · kết thúc = end · hạ cánh = land → "What time does boarding start?"`,
      `boarding = naik pesawat · mulai = start · selesai = end · mendarat = land → "What time does boarding start?"`,
      `embarque = boarding · empezar = start · terminar = end · aterrizar = land → «What time does boarding start?»`
    ),
    hint2: R(
      `"What time does boarding start?" 로 탑승 시작 시간을 물어요. 답은 "Boarding starts at 2 p.m." 처럼 말해요.`,
      `Ask "What time does boarding start?" The answer sounds like "Boarding starts at 2 p.m."`,
      `「What time does boarding start?」で搭乗開始時間を聞きます。答えは「Boarding starts at 2 p.m.」のように言います。`,
      `用 “What time does boarding start?” 问登机时间。回答可以说 “Boarding starts at 2 p.m.”。`,
      `Hỏi "What time does boarding start?" để biết giờ lên máy bay. Câu trả lời như "Boarding starts at 2 p.m."`,
      `Tanyakan "What time does boarding start?" Jawabannya seperti "Boarding starts at 2 p.m."`,
      `Pregunta «What time does boarding start?». La respuesta suena así: «Boarding starts at 2 p.m.»`
    ),
  },
  {
    no: 11, door: 4, k: 2, game: 'fill', zone: 'D',
    show: `The gate has [ ___ ] to 15.`,
    options: [`changed`, `change`, `changing`],
    correct: 0,
    answer: `The gate has changed to 15.`,
    say: `The gate has changed to 15.`,
    meaning: R(`게이트가 15번으로 바뀌었어요.`, `The gate has changed to 15.`, `ゲートが15番に変わりました。`, `登机口改到15号了。`, `Cổng đã đổi sang số 15.`, `Gerbang telah berubah ke nomor 15.`, `La puerta ha cambiado al número 15.`),
    hint: R(
      `has + 과거분사(현재완료) = has changed · 바뀌다 = change → "The gate has changed to 15."`,
      `has + past participle = present perfect · change = become different → "The gate has changed to 15."`,
      `has + 過去分詞（現在完了）= has changed・変わる = change →「The gate has changed to 15.」`,
      `has + 过去分词（现在完成时）= has changed · 改变 = change → “The gate has changed to 15.”`,
      `has + quá khứ phân từ (hiện tại hoàn thành) = has changed · thay đổi = change → "The gate has changed to 15."`,
      `has + kata kerja bentuk ketiga = has changed · berubah = change → "The gate has changed to 15."`,
      `has + participio pasado = has changed · cambiar = change → «The gate has changed to 15.»`
    ),
    hint2: R(
      `공항 방송에서 자주 듣는 문장이에요. "The gate has changed to number 15." 라고도 해요.`,
      `You often hear this in airport announcements. People also say "The gate has changed to number 15."`,
      `空港のアナウンスでよく聞く文です。「The gate has changed to number 15.」とも言います。`,
      `这是机场广播里常听到的句子。也可以说 “The gate has changed to number 15.”`,
      `Bạn thường nghe câu này trong thông báo sân bay. Người ta cũng nói "The gate has changed to number 15."`,
      `Anda sering mendengar ini di pengumuman bandara. Orang juga bilang "The gate has changed to number 15."`,
      `Se oye a menudo en los avisos del aeropuerto. También se dice «The gate has changed to number 15.»`
    ),
  },
  {
    no: 12, door: 4, k: 3, game: 'type', zone: 'D',
    answer: `Is this the right gate for my flight?`,
    say: `Is this the right gate for my flight?`,
    meaning: R(`이게 제 항공편 탑승구가 맞나요?`, `Ask if this is the correct gate for your flight.`, `これは私のフライトの搭乗口で合っていますか？`, `这是我这趟航班的登机口吗？`, `Đây có phải cổng lên máy bay cho chuyến của tôi không?`, `Apakah ini gerbang yang benar untuk penerbangan saya?`, `¿Es esta la puerta correcta para mi vuelo?`),
    chips: [`Is`, `this`, `the`, `right`, `gate`, `for`, `my`, `flight`],
    accept: [`is this the right gate for my flight`, `is this the correct gate for my flight`],
    hint: R(
      `맞나요? = Is this the right ~? · 탑승구 = gate · 항공편 = flight → "Is this the right gate for my flight?"`,
      `right = correct · gate = the door to the plane · flight = your plane trip → "Is this the right gate for my flight?"`,
      `合っていますか？ = Is this the right ~?・搭乗口 = gate・フライト = flight →「Is this the right gate for my flight?」`,
      `对吗？ = Is this the right ~? · 登机口 = gate · 航班 = flight → “Is this the right gate for my flight?”`,
      `đúng không? = Is this the right ~? · cổng = gate · chuyến bay = flight → "Is this the right gate for my flight?"`,
      `benar? = Is this the right ~? · gerbang = gate · penerbangan = flight → "Is this the right gate for my flight?"`,
      `¿correcta? = Is this the right ~? · puerta = gate · vuelo = flight → «Is this the right gate for my flight?»`
    ),
    hint2: R(
      `게이트가 헷갈릴 때 직원에게 "Is this the right gate for my flight?" 라고 물어보세요.`,
      `When you are not sure about the gate, ask a staff member: "Is this the right gate for my flight?"`,
      `ゲートが不安なときは係員に「Is this the right gate for my flight?」と聞きましょう。`,
      `不确定登机口时，问工作人员：“Is this the right gate for my flight?”`,
      `Khi không chắc về cổng, hãy hỏi nhân viên: "Is this the right gate for my flight?"`,
      `Saat tidak yakin soal gerbang, tanyakan ke petugas: "Is this the right gate for my flight?"`,
      `Si dudas de la puerta, pregunta al personal: «Is this the right gate for my flight?»`
    ),
  },

  // ===== Zone E · 기내 · 입국/수하물 찾기 (게이트 5 · EXIT) =====
  {
    no: 13, door: 5, k: 1, game: 'scramble', zone: 'E',
    answer: `Where is the baggage claim?`,
    say: `Where is the baggage claim?`,
    tiles: [`Where`, `is`, `the`, `baggage`, `claim?`],
    meaning: R(`수하물 찾는 곳이 어디예요?`, `Where is the baggage claim?`, `手荷物受取所はどこですか？`, `行李提取处在哪里？`, `Nơi nhận hành lý ở đâu?`, `Di mana tempat pengambilan bagasi?`, `¿Dónde está la recogida de equipaje?`),
    hint: R(
      `수하물 = baggage · 찾는 곳 = claim · 어디예요? = Where is ~? → "Where is the baggage claim?"`,
      `baggage = your bags · claim = the place to pick them up · Where is ~? = ask the location → "Where is the baggage claim?"`,
      `手荷物 = baggage・受け取り所 = claim・どこですか？ = Where is ~? →「Where is the baggage claim?」`,
      `行李 = baggage · 领取处 = claim · 在哪里？ = Where is ~? → “Where is the baggage claim?”`,
      `hành lý = baggage · nơi nhận = claim · ở đâu? = Where is ~? → "Where is the baggage claim?"`,
      `bagasi = baggage · pengambilan = claim · di mana? = Where is ~? → "Where is the baggage claim?"`,
      `equipaje = baggage · recogida = claim · ¿dónde está? = Where is ~? → «Where is the baggage claim?»`
    ),
    hint2: R(
      `공항에 도착하면 "Where is the baggage claim?" 로 수하물 찾는 곳을 물어보세요.`,
      `After you land, ask "Where is the baggage claim?" to find where your bags are.`,
      `空港に着いたら「Where is the baggage claim?」で手荷物受取所を聞きましょう。`,
      `到达机场后，用 “Where is the baggage claim?” 询问行李提取处。`,
      `Khi đến sân bay, hãy hỏi "Where is the baggage claim?" để tìm nơi nhận hành lý.`,
      `Setelah mendarat, tanyakan "Where is the baggage claim?" untuk menemukan pengambilan bagasi.`,
      `Al llegar al aeropuerto, pregunta «Where is the baggage claim?» para encontrar tu equipaje.`
    ),
  },
  {
    no: 14, door: 5, k: 2, game: 'listen', zone: 'E',
    answer: `Could I have a blanket, please?`,
    say: `Could I have a blanket, please?`,
    options: [`Could I have a blanket, please?`, `Could I have a pillow, please?`, `Could I have a window, please?`],
    correct: 0,
    meaning: R(`담요 하나 주실 수 있어요?`, `Could I have a blanket, please?`, `毛布を1枚いただけますか？`, `可以给我一条毯子吗？`, `Cho tôi xin một cái chăn được không?`, `Bisakah saya minta selimut?`, `¿Me puede dar una manta, por favor?`),
    hint: R(
      `담요 = blanket · 베개 = pillow → 비행기 안에서 담요를 부탁할 때는 "Could I have a blanket, please?"`,
      `blanket = the warm cover for sleeping · pillow = the soft head rest → "Could I have a blanket, please?"`,
      `毛布 = blanket・枕 = pillow → 機内で毛布を頼むときは「Could I have a blanket, please?」`,
      `毯子 = blanket · 枕头 = pillow → 在飞机上要毯子时说 “Could I have a blanket, please?”`,
      `chăn = blanket · gối = pillow → trên máy bay, xin chăn hãy nói "Could I have a blanket, please?"`,
      `selimut = blanket · bantal = pillow → di pesawat, minta selimut dengan "Could I have a blanket, please?"`,
      `manta = blanket · almohada = pillow → en el avión, pide una manta con «Could I have a blanket, please?»`
    ),
    hint2: R(
      `기내에서 승무원에게 부탁할 때는 "Could I have ~, please?" 가 정중하고 자연스러워요.`,
      `On a plane, "Could I have ~, please?" is a polite and natural way to ask a flight attendant.`,
      `機内で客室乗務員に頼むときは「Could I have ~, please?」が丁寧で自然です。`,
      `在飞机上向空乘提出请求时，“Could I have ~, please?” 既礼貌又自然。`,
      `Trên máy bay, "Could I have ~, please?" là cách nhờ tiếp viên lịch sự và tự nhiên.`,
      `Di pesawat, "Could I have ~, please?" adalah cara sopan dan alami meminta kepada pramugari.`,
      `En el avión, «Could I have ~, please?» es una forma cortés y natural de pedir a la azafata.`
    ),
  },
  {
    no: 15, door: 5, k: 3, game: 'type', zone: 'E',
    answer: `How do I get to the arrivals hall?`,
    say: `How do I get to the arrivals hall?`,
    meaning: R(`입국장에 어떻게 가요?`, `Ask how to get to the arrivals hall.`, `入国ロビーへはどう行きますか？`, `去入境大厅怎么走？`, `Làm sao để đi đến sảnh nhập cảnh?`, `Bagaimana cara ke ruang kedatangan?`, `¿Cómo llego a la sala de llegadas?`),
    chips: [`How`, `do`, `I`, `get`, `to`, `the`, `arrivals`, `hall`],
    accept: [`how do i get to the arrivals hall`, `how can i get to the arrivals hall`],
    hint: R(
      `어떻게 가요? = How do I get to ~? · 입국장 = arrivals hall → "How do I get to the arrivals hall?"`,
      `How do I get to ~? = ask the way · arrivals hall = the place where you enter the country → "How do I get to the arrivals hall?"`,
      `どう行きますか？ = How do I get to ~?・入国ロビー = arrivals hall →「How do I get to the arrivals hall?」`,
      `怎么走？ = How do I get to ~? · 入境大厅 = arrivals hall → “How do I get to the arrivals hall?”`,
      `đi thế nào? = How do I get to ~? · sảnh nhập cảnh = arrivals hall → "How do I get to the arrivals hall?"`,
      `bagaimana cara ke ~? = How do I get to ~? · ruang kedatangan = arrivals hall → "How do I get to the arrivals hall?"`,
      `¿cómo llego a…? = How do I get to ~? · sala de llegadas = arrivals hall → «How do I get to the arrivals hall?»`
    ),
    hint2: R(
      `공항에 도착한 뒤 입국장을 찾을 때 쓰는 표현이에요. "Where is the arrivals hall?" 도 자연스러워요.`,
      `Use this after landing to find the arrivals hall. "Where is the arrivals hall?" is also natural.`,
      `空港に着いて入国ロビーを探すときの表現です。「Where is the arrivals hall?」も自然です。`,
      `到达机场后找入境大厅时用。说 “Where is the arrivals hall?” 也很自然。`,
      `Dùng câu này sau khi đến sân bay để tìm sảnh nhập cảnh. "Where is the arrivals hall?" cũng tự nhiên.`,
      `Gunakan ini setelah mendarat untuk mencari ruang kedatangan. "Where is the arrivals hall?" juga alami.`,
      `Úsalo al llegar al aeropuerto para encontrar la sala de llegadas. «Where is the arrivals hall?» también es natural.`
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
