// 영고학원 3D 영어 방탈출 — 🍽️ 영어 레스토랑 3D 미로형 방탈출 데이터
//   · 미로: 8 × 6 칸(칸 2m = 16m × 12m) · 구역 5개
//     A 자리 안내 & 입장 → B 주문하기 → C 맛 & 맞춤 주문 → D 식사 & 리필 → E 계산 & 포장 → EXIT
//   · 문 5개가 구역 경계를 막고 있음: 문 n = 지금 서 있는 구역 n 의 미니게임 3문제를 풀면 열림 · 문 5 = 동쪽 벽 EXIT 문
//   · 문마다 실생활 영어 3문제 × 5구역 = 15문제 · 5종 미니게임(choice · fill · scramble · listen · type) 각 3문제
//   · 한국인 영어 학습자 대상(기준 #9): UI 안내·힌트는 기본 한국어(ko), 목표 표현은 자연스러운 원어민 영어(en) · 7개국어 토글 지원
//   · 정답은 언제나 1개 (옵션은 런타임에 섞고, correct 인덱스로만 판정)
//   · 훈련 모드 ? 없음 / 배틀 모드 ?mode=battle · ?tournament=1 (문제당 20초)
import { getLang } from '../core/i18n.js';

// ---------- 7개국어 (KO · EN · JA · ZH · VI · ID · ES) ----------
export const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };
const R = (ko, en, ja, zh, vi, id, es) => [ko, en, ja, zh, vi, id, es];

export const REST_I18N = {
  // 상단 · 공통
  'rest.title': R('영어 레스토랑 3D 미로', 'English Restaurant 3D Maze', '英語レストラン3D迷路', '英语餐厅3D迷宫', 'Mê cung 3D nhà hàng tiếng Anh', 'Labirin 3D Restoran Bahasa Inggris', 'Laberinto 3D de restaurante en inglés'),
  'rest.broadcastOpen': R('📺 중계화면 열기', '📺 Open broadcast', '📺 中継画面を開く', '📺 打开直播画面', '📺 Mở màn hình truyền hình', '📺 Buka siaran', '📺 Abrir transmisión'),
  'rest.battle': R('⚔️ 배틀 모드 · 문제당 20초', '⚔️ Battle mode · 20s per question', '⚔️ バトルモード・問題ごと20秒', '⚔️ 对战模式 · 每题20秒', '⚔️ Chế độ đấu · 20 giây mỗi câu', '⚔️ Mode duel · 20 dtk per soal', '⚔️ Modo batalla · 20 s por pregunta'),
  'rest.solo': R('🌱 혼자 연습 모드', '🌱 Solo practice', '🌱 ひとり練習モード', '🌱 单人练习模式', '🌱 Luyện tập một mình', '🌱 Latihan sendiri', '🌱 Práctica en solitario'),
  'rest.soloShort': R('🌱 연습', '🌱 Solo', '🌱 練習', '🌱 练习', '🌱 Luyện', '🌱 Latihan', '🌱 Práctica'),
  'rest.battleShort': R('⚔️ 배틀', '⚔️ Battle', '⚔️ バトル', '⚔️ 对战', '⚔️ Đấu', '⚔️ Duel', '⚔️ Batalla'),
  'rest.distTop': R('🧭 {n}번 문({zone})까지 {dist}m', '🧭 Door {n} ({zone}) · {dist}m', '🧭 {n}番ドア（{zone}）まで {dist}m', '🧭 距{n}号门（{zone}）{dist}m', '🧭 Cửa {n} ({zone}) · {dist}m', '🧭 Pintu {n} ({zone}) · {dist}m', '🧭 Puerta {n} ({zone}) · {dist}m'),
  'rest.arrivedTop': R('🚪 {n}번 문 도착! 문제를 풀어 주세요', '🚪 Door {n} reached! Solve the quiz', '🚪 {n}番ドアに到着！問題を解こう', '🚪 到达{n}号门！请答题', '🚪 Đã đến cửa {n}! Hãy giải câu đố', '🚪 Sampai di pintu {n}! Jawab soalnya', '🚪 ¡Llegaste a la puerta {n}! Resuelve el reto'),
  'rest.qCount': R('문제 {k}/3', 'Question {k}/3', '問題 {k}/3', '第 {k}/3 题', 'Câu {k}/3', 'Soal {k}/3', 'Pregunta {k}/3'),
  'rest.qTotal': R('15문제', '15 questions', '15問', '15题', '15 câu', '15 soal', '15 preguntas'),
  'rest.nextZoneExit': R('EXIT 밖', 'Outside EXIT', 'EXITの外', 'EXIT 外面', 'Ngoài EXIT', 'Luar EXIT', 'Fuera del EXIT'),
  'rest.timerLeft': R('⏰ {s}초', '⏰ {s}s', '⏰ {s}秒', '⏰ {s}秒', '⏰ {s} giây', '⏰ {s} dtk', '⏰ {s} s'),
  'rest.hintOn': R('⏰ 20초 경과 · 힌트 ON', '⏰ 20s passed · hint ON', '⏰ 20秒経過・ヒントON', '⏰ 过了20秒 · 提示 ON', '⏰ Quá 20 giây · bật gợi ý', '⏰ Lewat 20 dtk · petunjuk ON', '⏰ Pasaron 20 s · pista ON'),
  'rest.timeout': R('⏰ 시간 초과! 0점 · 다음 문제로', '⏰ Time up! 0 pts · next question', '⏰ 時間切れ！0点・次の問題へ', '⏰ 超时！0分 · 下一题', '⏰ Hết giờ! 0 điểm · câu tiếp theo', '⏰ Waktu habis! 0 poin · soal berikutnya', '⏰ ¡Tiempo agotado! 0 pts · siguiente pregunta'),

  // 구역
  'zone.A': R('자리 안내 & 입장', 'Host Stand & Seating', '席の案内・入店', '迎宾与入座', 'Đón khách & xếp chỗ', 'Resepsionis & Tempat Duduk', 'Recepción y asientos'),
  'zone.B': R('주문하기', 'Ordering', '注文', '点餐', 'Gọi món', 'Memesan', 'Tomar pedido'),
  'zone.C': R('맛 & 맞춤 주문', 'Taste & Customization', '味・カスタマイズ', '口味与定制', 'Khẩu vị & tùy chỉnh', 'Rasa & Kustomisasi', 'Sabor y personalización'),
  'zone.D': R('식사 & 리필', 'Dining & Refills', '食事・おかわり', '用餐与续加', 'Dùng bữa & xin thêm', 'Makan & Isi Ulang', 'Comer y rellenar'),
  'zone.E': R('계산 & 포장', 'Check & Takeout', '会計・お持ち帰り', '结账与打包', 'Thanh toán & mang về', 'Bayar & Bungkus', 'Cuenta y para llevar'),

  'door.n': R('{n}번 문', 'Door {n}', '{n}番ドア', '{n}号门', 'Cửa {n}', 'Pintu {n}', 'Puerta {n}'),

  // 미니게임 종류
  'game.choice': R('표현 고르기', 'Multiple choice', '表現を選ぶ', '选择表达', 'Chọn cách nói', 'Pilih ungkapan', 'Elegir expresión'),
  'game.fill': R('빈칸 채우기', 'Fill in the blank', '空欄うめ', '填空', 'Điền vào chỗ trống', 'Isi rumpang', 'Completar el espacio'),
  'game.scramble': R('문장 나열', 'Sentence scramble', '文の並べ替え', '句子排序', 'Sắp xếp câu', 'Susun kalimat', 'Ordenar la frase'),
  'game.listen': R('듣기 고르기', 'Listening', '聞いて選ぶ', '听音选择', 'Nghe chọn đáp án', 'Dengar lalu pilih', 'Escuchar y elegir'),
  'game.type': R('타이핑', 'Typing', 'タイピング', '打字', 'Gõ chữ', 'Mengetik', 'Escribir'),

  // 이동 안내 카드
  'guide.title': R('다음 목표: {n}번 문 · {zone}', 'Next goal: Door {n} · {zone}', '次の目標：{n}番ドア・{zone}', '下一目标：{n}号门 · {zone}', 'Mục tiêu tiếp theo: Cửa {n} · {zone}', 'Tujuan berikutnya: Pintu {n} · {zone}', 'Siguiente meta: Puerta {n} · {zone}'),
  'guide.sub': R('바닥 화살표를 따라 레스토랑 미로를 지나가요. 문 앞에서 영어 문제 3개를 풀면 문이 열려요!', 'Follow the floor arrows through the restaurant maze. Solve 3 English questions at the door to open it!', '床の矢印に沿ってレストランの迷路を進み、ドアの前で英語問題3問を解くとドアが開きます！', '沿着地面箭头穿过餐厅迷宫，在门前答对3道英语题就能开门！', 'Đi theo mũi tên trên sàn qua mê cung nhà hàng. Giải 3 câu tiếng Anh ở cửa để mở cửa!', 'Ikuti panah di lantai melewati labirin restoran. Jawab 3 soal bahasa Inggris di pintu untuk membukanya!', 'Sigue las flechas del suelo por el laberinto del restaurante. ¡Responde 3 preguntas de inglés en la puerta para abrirla!'),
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
  'log.start': R('레스토랑 미로 입장! 1번 문 자리 안내 & 입장 도전', 'Entered the restaurant maze! Door 1: Host Stand & Seating', 'レストランの迷路に入場！1番ドア・席の案内と入店に挑戦', '进入餐厅迷宫！挑战1号门 迎宾与入座', 'Đã vào mê cung nhà hàng! Thử thách cửa 1: Đón khách & xếp chỗ', 'Masuk labirin restoran! Tantangan pintu 1: Resepsionis & Tempat Duduk', '¡Entraste al laberinto del restaurante! Reto de la puerta 1: Recepción y asientos'),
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
  'done.sub': R('레스토랑 미로 5개 구역에서 실생활 영어 15문제를 모두 풀었어요!', 'You answered all 15 real-life English questions across the 5 restaurant zones!', 'レストランの迷路5エリアで実生活英語15問を全部解きました！', '你在餐厅迷宫的5个区域完成了15道生活英语题！', 'Bạn đã giải hết 15 câu tiếng Anh thực tế ở 5 khu vực nhà hàng!', 'Kamu menjawab semua 15 soal bahasa Inggris di 5 area restoran!', '¡Respondiste las 15 preguntas de inglés real en las 5 zonas del restaurante!'),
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
  'b.title': R('🍽️ 영어 레스토랑 3D 미로', '🍽️ English Restaurant 3D Maze', '🍽️ 英語レストラン3D迷路', '🍽️ 英语餐厅3D迷宫', '🍽️ Mê cung 3D nhà hàng tiếng Anh', '🍽️ Labirin 3D Restoran', '🍽️ Laberinto 3D restaurante en inglés'),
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
  'b.waitingSub': R('#/restaurant 에서 플레이를 시작하거나 ▶ AI 관전 데모를 눌러 보세요', 'Start playing at #/restaurant, or press ▶ AI demo', '#/restaurant でプレイを始めるか、▶ AI観戦デモを押してください', '在 #/restaurant 开始游戏，或点击 ▶ AI 观战演示', 'Bắt đầu chơi ở #/restaurant hoặc bấm ▶ Demo AI', 'Mulai bermain di #/restaurant atau tekan ▶ Demo AI', 'Empieza a jugar en #/restaurant o pulsa ▶ Demo IA'),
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
  const row = REST_I18N[key];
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
export const ZONE_EMOJI = { A: '🛎️', B: '📋', C: '🥗', D: '🍝', E: '🧾' };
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
  // ===== Zone A · 자리 안내 & 입장 (문 1) =====
  {
    no: 1, door: 1, k: 1, game: 'choice', zone: 'A',
    answer: "Table for two, please.",
    say: "Table for two, please.",
    prompt: R(
      "레스토랑 입구에서 직원에게 '두 명이요, 자리 부탁드려요'라고 말하려면?",
      "At the restaurant entrance, how do you ask the host for a table for two?",
      "レストランの入口で「2人です、席をお願いします」と言うには？",
      "在餐厅入口，想对店员说“两位，请给我们安排座位”，该怎么说？",
      "Ở cửa nhà hàng, muốn nói với nhân viên “Cho hai người, làm ơn xếp bàn” thì nói sao?",
      "Di pintu masuk restoran, bagaimana meminta meja untuk dua orang?",
      "En la entrada del restaurante, ¿cómo pides una mesa para dos?"
    ),
    meaning: R("두 명이요, 자리 부탁드려요.", "Table for two, please.", "2人です、席をお願いします。", "两位，麻烦安排座位。", "Cho hai người, làm ơn xếp bàn.", "Meja untuk dua orang, tolong.", "Mesa para dos, por favor."),
    options: ["Table for two, please.", "Two tables, please.", "Table of two, please."],
    correct: 0,
    hint: R(
      "두 명 = table for two · please = 부탁드려요 → \"Table for two, please.\"",
      "two people at a restaurant = a table for two · please = polite request → \"Table for two, please.\"",
      "2人 = table for two・please = お願いします →「Table for two, please.」",
      "两位 = table for two · please = 请 → “Table for two, please.”",
      "hai người = table for two · please = làm ơn → \"Table for two, please.\"",
      "dua orang = table for two · please = tolong → \"Table for two, please.\"",
      "dos personas = table for two · please = por favor → «Table for two, please.»"
    ),
    hint2: R(
      "식당에 들어가며 자리를 부탁할 때 가장 자주 쓰는 표현이에요. two tables 는 '테이블 두 개'라는 뜻이에요.",
      "This is the most common way to ask for a seat when you walk in. \"Two tables\" means two separate tables.",
      "レストランに入って席を頼むときの一番よく使う表現です。two tables は「テーブル2つ」という意味です。",
      "进餐厅请店员安排座位时最常用的说法。two tables 是“两张桌子”的意思。",
      "Đây là cách nói phổ biến nhất khi vào nhà hàng xin chỗ. \"Two tables\" nghĩa là hai cái bàn.",
      "Ini ungkapan paling umum saat minta tempat duduk di restoran. \"Two tables\" berarti dua meja terpisah.",
      "Es la forma más común de pedir sitio al entrar. «Two tables» significa dos mesas separadas."
    ),
  },
  {
    no: 2, door: 1, k: 2, game: 'fill', zone: 'A',
    show: "I have a [ ___ ] for two at seven.",
    options: ["reservation", "reserve", "reserved"],
    correct: 0,
    answer: "I have a reservation for two at seven.",
    say: "I have a reservation for two at seven.",
    meaning: R("7시에 두 명으로 예약했어요.", "I have a reservation for two at seven.", "7時に2人で予約しています。", "我预约了7点两个人。", "Tôi có đặt bàn cho hai người lúc 7 giờ.", "Saya reservasi untuk dua orang jam tujuh.", "Tengo una reserva para dos a las siete."),
    hint: R(
      "예약(명사) = reservation → a reservation · reserve 는 동사(예약하다)예요.",
      "The noun for a booking is \"reservation\" → a reservation. \"Reserve\" is the verb.",
      "予約（名詞） = reservation → a reservation・reserve は動詞です。",
      "预约（名词）= reservation → a reservation；reserve 是动词。",
      "Danh từ “đặt bàn” là reservation → a reservation. Reserve là động từ.",
      "Kata benda untuk reservasi adalah reservation → a reservation. Reserve adalah kata kerja.",
      "El sustantivo de «reserva» es reservation → a reservation. Reserve es el verbo."
    ),
    hint2: R(
      "\"I have a reservation for two at seven.\" 이 자연스러워요. 인원과 시간은 for two at seven 처럼 for 로 이어요.",
      "Say \"I have a reservation for two at seven.\" Use for for the number of people and the time.",
      "「I have a reservation for two at seven.」が自然です。人数と時間は for でつなぎます。",
      "“I have a reservation for two at seven.” 最自然。人数和时间用 for 连接。",
      "Nói \"I have a reservation for two at seven.\" Dùng for cho số người và giờ.",
      "Ucapkan \"I have a reservation for two at seven.\" Gunakan for untuk jumlah orang dan jam.",
      "Di «I have a reservation for two at seven.» Se usa for para las personas y la hora."
    ),
  },
  {
    no: 3, door: 1, k: 3, game: 'listen', zone: 'A',
    answer: "Could we see the menu, please?",
    say: "Could we see the menu, please?",
    options: ["Could we see the menu, please?", "Could we see the chef, please?", "Could we see the bill, please?"],
    correct: 0,
    meaning: R("메뉴판 좀 볼 수 있을까요?", "Could we see the menu, please?", "メニューを見せてもらえますか？", "可以给我们看一下菜单吗？", "Cho chúng tôi xem thực đơn được không?", "Bisakah kami melihat menunya?", "¿Podemos ver el menú, por favor?"),
    hint: R(
      "menu = 메뉴판 · chef = 요리사 · bill = 계산서 → 메뉴판을 보고 싶을 때는 menu!",
      "menu = the list of dishes · chef = the cook · bill = the check → you want the menu!",
      "menu = メニュー・chef = 料理人・bill = 会計 → メニューを見たいときは menu！",
      "menu = 菜单 · chef = 厨师 · bill = 账单 → 想看菜单就用 menu！",
      "menu = thực đơn · chef = đầu bếp · bill = hóa đơn → muốn xem thực đơn thì dùng menu!",
      "menu = daftar makanan · chef = koki · bill = tagihan → kalau mau lihat menu, pakai menu!",
      "menu = la carta · chef = el cocinero · bill = la cuenta → ¡si quieres ver la carta, usa menu!"
    ),
    hint2: R(
      "\"Could we ~?\" 는 '저희 ~할 수 있을까요?'라는 정중한 표현이에요. 메뉴 요청은 Could we see the menu, please?",
      "\"Could we ~?\" is a polite way to ask for something. For the menu, say \"Could we see the menu, please?\"",
      "「Could we ~?」は「〜させてもらえますか？」という丁寧な表現。メニューは Could we see the menu, please?",
      "“Could we ~?” 是“我们可以……吗？”的礼貌说法。要菜单就说 Could we see the menu, please?",
      "\"Could we ~?\" là cách hỏi lịch sự. Muốn xem thực đơn hãy nói \"Could we see the menu, please?\"",
      "\"Could we ~?\" adalah cara sopan meminta sesuatu. Untuk menu, katakan \"Could we see the menu, please?\"",
      "«Could we ~?» es una forma cortés de pedir algo. Para la carta: «Could we see the menu, please?»"
    ),
  },

  // ===== Zone B · 주문하기 (문 2) =====
  {
    no: 4, door: 2, k: 1, game: 'type', zone: 'B',
    answer: "Could I have the pasta?",
    say: "Could I have the pasta?",
    meaning: R("파스타 하나 주실 수 있어요?", "Ask the server for the pasta politely.", "パスタを1ついただけますか？", "可以给我一份意面吗？", "Cho tôi một phần mì Ý được không?", "Bisakah saya pesan pasta?", "¿Me puede traer la pasta?"),
    chips: ["Could", "I", "have", "the", "pasta"],
    accept: ["could i have the pasta", "can i have the pasta"],
    hint: R(
      "주문할 때 = Could I have ~? · pasta = 파스타 → \"Could I have the pasta?\"",
      "To order politely: Could I have ~? · pasta = pasta → \"Could I have the pasta?\"",
      "注文は Could I have ~?・pasta = パスタ →「Could I have the pasta?」",
      "点餐用 Could I have ~? · pasta = 意面 → “Could I have the pasta?”",
      "Gọi món lịch sự: Could I have ~? · pasta = mì Ý → \"Could I have the pasta?\"",
      "Memesan dengan sopan: Could I have ~? · pasta = pasta → \"Could I have the pasta?\"",
      "Para pedir con cortesía: Could I have ~? · pasta = la pasta → «Could I have the pasta?»"
    ),
    hint2: R(
      "서버에게 메뉴 하나를 정중히 주문할 때 쓰는 대표 문장이에요. Could I have the pasta?",
      "This is the classic polite way to order one dish from the server: \"Could I have the pasta?\"",
      "店員に料理を1つ丁寧に注文する定番の文です。Could I have the pasta?",
      "向店员礼貌点一道菜时最常用的句子：Could I have the pasta?",
      "Đây là câu lịch sự điển hình để gọi một món từ nhân viên: \"Could I have the pasta?\"",
      "Ini kalimat sopan klasik untuk memesan satu hidangan: \"Could I have the pasta?\"",
      "Es la frase clásica y cortés para pedir un plato al camarero: «Could I have the pasta?»"
    ),
  },
  {
    no: 5, door: 2, k: 2, game: 'choice', zone: 'B',
    answer: "Is it spicy? I'm allergic to peanuts.",
    say: "Is it spicy? I'm allergic to peanuts.",
    prompt: R(
      "주문 전에 매운지 묻고, 땅콩 알레르기도 함께 알리려면?",
      "Before ordering, how do you ask if a dish is spicy and mention your peanut allergy?",
      "注文前に辛さを聞き、ピーナッツアレルギーも伝えるには？",
      "点餐前想问辣不辣，并说明对花生过敏，该怎么说？",
      "Trước khi gọi món, muốn hỏi có cay không và nói mình dị ứng đậu phộng?",
      "Sebelum memesan, bagaimana menanyakan pedas dan memberi tahu alergi kacang?",
      "Antes de pedir, ¿cómo preguntas si pica y avisas de tu alergia a los cacahuetes?"
    ),
    meaning: R("이거 매워요? 저는 땅콩 알레르기가 있어요.", "Is it spicy? I'm allergic to peanuts.", "これ辛いですか？ピーナッツアレルギーがあります。", "这个辣吗？我对花生过敏。", "Món này cay không? Tôi bị dị ứng đậu phộng.", "Ini pedas? Saya alergi kacang.", "¿Pica? Soy alérgico a los cacahuetes."),
    options: ["Is it spicy? I'm allergic to peanuts.", "Is it sweet? I'm allergic to peanuts.", "Is it spicy? I don't like peanuts."],
    correct: 0,
    hint: R(
      "매운 = spicy · 알레르기가 있어요 = I'm allergic to ~ · 땅콩 = peanuts",
      "spicy = hot from chili · allergic to ~ = allergy to something · peanuts = the nuts",
      "辛い = spicy・アレルギーがある = I'm allergic to ~・ピーナッツ = peanuts",
      "辣 = spicy · 过敏 = I'm allergic to ~ · 花生 = peanuts",
      "cay = spicy · dị ứng = I'm allergic to ~ · đậu phộng = peanuts",
      "pedas = spicy · alergi = I'm allergic to ~ · kacang = peanuts",
      "picante = spicy · alérgico a = I'm allergic to ~ · cacahuetes = peanuts"
    ),
    hint2: R(
      "allergy 는 명사, allergic 는 형용사예요. \"I'm allergic to peanuts.\" 가 맞아요. 매운지 물을 때는 \"Is it spicy?\"",
      "allergy is a noun and allergic is the adjective. Say \"I'm allergic to peanuts.\" To ask about heat: \"Is it spicy?\"",
      "allergy は名詞、allergic は形容詞。「I'm allergic to peanuts.」が正解。辛さは「Is it spicy?」",
      "allergy 是名词，allergic 是形容词。正确说法是 I'm allergic to peanuts. 问辣度用 Is it spicy?",
      "allergy là danh từ, allergic là tính từ. Nói \"I'm allergic to peanuts.\" Hỏi độ cay: \"Is it spicy?\"",
      "allergy kata benda, allergic kata sifat. Katakan \"I'm allergic to peanuts.\" Untuk pedas: \"Is it spicy?\"",
      "allergy es sustantivo y allergic es adjetivo. Di «I'm allergic to peanuts.» Para el picante: «Is it spicy?»"
    ),
  },
  {
    no: 6, door: 2, k: 3, game: 'scramble', zone: 'B',
    answer: "Could I have a glass of lemonade?",
    say: "Could I have a glass of lemonade?",
    tiles: ["Could", "I", "have", "a", "glass", "of", "lemonade?"],
    meaning: R("레모네이드 한 잔 주실 수 있어요?", "Could I have a glass of lemonade?", "レモネードを1杯いただけますか？", "可以给我一杯柠檬水吗？", "Cho tôi một ly nước chanh được không?", "Bisakah saya minta satu gelas lemonade?", "¿Me trae un vaso de limonada?"),
    hint: R(
      "한 잔 = a glass of · 레모네이드 = lemonade → \"Could I have a glass of lemonade?\"",
      "a glass of = one cup of · lemonade = sweet lemon drink → \"Could I have a glass of lemonade?\"",
      "1杯 = a glass of・レモネード = lemonade →「Could I have a glass of lemonade?」",
      "一杯 = a glass of · 柠檬水 = lemonade → “Could I have a glass of lemonade?”",
      "một ly = a glass of · nước chanh = lemonade → \"Could I have a glass of lemonade?\"",
      "satu gelas = a glass of · lemonade = limun manis → \"Could I have a glass of lemonade?\"",
      "un vaso = a glass of · limonada = lemonade → «Could I have a glass of lemonade?»"
    ),
    hint2: R(
      "음료를 주문할 때도 \"Could I have ~?\" 를 써요. a glass of 를 빼먹지 마세요.",
      "Use \"Could I have ~?\" for drinks too. Don't forget \"a glass of\".",
      "飲み物の注文でも「Could I have ~?」。a glass of を忘れずに。",
      "点饮料也用 “Could I have ~?” 别忘了 a glass of。",
      "Gọi đồ uống cũng dùng \"Could I have ~?\" Đừng quên \"a glass of\".",
      "Untuk minuman juga pakai \"Could I have ~?\" Jangan lupa \"a glass of\".",
      "Para bebidas también se usa «Could I have ~?» No olvides «a glass of»."
    ),
  },

  // ===== Zone C · 맛 & 맞춤 주문 (문 3) =====
  {
    no: 7, door: 3, k: 1, game: 'fill', zone: 'C',
    show: "No [ ___ ], please.",
    options: ["onions", "olives", "anchovies"],
    correct: 0,
    answer: "No onions, please.",
    say: "No onions, please.",
    meaning: R("양파는 빼 주세요.", "No onions, please.", "玉ねぎは抜いてください。", "请去掉洋葱。", "Đừng cho hành, làm ơn.", "Tanpa bawang, tolong.", "Sin cebolla, por favor."),
    hint: R(
      "양파 = onion · 여러 개면 onions → 빼 달라고 할 때는 No + 재료, please.",
      "onion = onion · more than one = onions → to leave it out, say No + ingredient, please.",
      "玉ねぎ = onion・複数で onions → 抜いてもらうには No + 材料, please.",
      "洋葱 = onion · 多个用 onions → 不要某种配料就说 No + 食材, please.",
      "hành = onion · nhiều củ = onions → xin bỏ ra thì nói No + nguyên liệu, please.",
      "bawang = onion · banyak = onions → minta tanpa: No + bahan, please.",
      "cebolla = onion · varias = onions → para quitarlo: No + ingrediente, please."
    ),
    hint2: R(
      "\"No onions, please.\" 는 식당에서 가장 짧고 분명하게 빼 달라고 하는 말이에요.",
      "\"No onions, please.\" is the shortest, clearest way to ask them to leave an ingredient out.",
      "「No onions, please.」は材料を抜いてもらう一番短くはっきりした言い方です。",
      "“No onions, please.” 是请店家去掉配料最简短清楚的说法。",
      "\"No onions, please.\" là cách ngắn gọn, rõ ràng nhất để xin bỏ nguyên liệu.",
      "\"No onions, please.\" adalah cara paling singkat dan jelas minta tanpa bahan.",
      "«No onions, please.» es la forma más corta y clara de pedir que quiten un ingrediente."
    ),
  },
  {
    no: 8, door: 3, k: 2, game: 'listen', zone: 'C',
    answer: "Could I have the dressing on the side?",
    say: "Could I have the dressing on the side?",
    options: ["Could I have the dressing on the side?", "Could I have the dressing on the salad?", "Could I have the dessert on the side?"],
    correct: 0,
    meaning: R("드레싱은 따로 주실 수 있어요?", "Could I have the dressing on the side?", "ドレッシングは別にしてもらえますか？", "沙拉酱可以分开给吗？", "Cho tôi nước sốt để riêng được không?", "Bisakah sausnya dipisah?", "¿Me da el aliño aparte?"),
    hint: R(
      "dressing = 드레싱 · on the side = 따로(옆에) · dessert = 디저트 → 소리를 잘 듣고 골라 보세요.",
      "dressing = salad sauce · on the side = in a separate dish · dessert = sweet dish after the meal",
      "dressing = ドレッシング・on the side = 別に・dessert = デザート",
      "dressing = 沙拉酱 · on the side = 分开、另放 · dessert = 甜点",
      "dressing = nước sốt trộn · on the side = để riêng · dessert = món tráng miệng",
      "dressing = saus salad · on the side = dipisah · dessert = makanan penutup",
      "dressing = aliño para ensalada · on the side = aparte · dessert = postre"
    ),
    hint2: R(
      "\"on the side\" 는 '따로'라는 뜻이에요. 디저트(dessert)와 헷갈리지 마세요.",
      "\"on the side\" means \"in a separate dish.\" Don't mix it up with \"dessert.\"",
      "「on the side」は「別に」という意味。dessert（デザート）と混同しないで。",
      "“on the side” 是“分开、另放”的意思，别和 dessert（甜点）搞混。",
      "\"on the side\" nghĩa là \"để riêng\". Đừng nhầm với \"dessert\".",
      "\"on the side\" artinya \"dipisah\". Jangan tertukar dengan \"dessert\".",
      "«on the side» significa «aparte». No lo confundas con «dessert»."
    ),
  },
  {
    no: 9, door: 3, k: 3, game: 'scramble', zone: 'C',
    answer: "Could I get some extra sauce?",
    say: "Could I get some extra sauce?",
    tiles: ["Could", "I", "get", "some", "extra", "sauce?"],
    meaning: R("소스를 조금 더 주실 수 있어요?", "Could I get some extra sauce?", "ソースをもう少しもらえますか？", "可以再给我一些酱吗？", "Cho tôi thêm một chút sốt được không?", "Bisakah saya minta tambahan saus?", "¿Me da un poco más de salsa?"),
    hint: R(
      "더 = extra · 소스 = sauce · 조금 = some → \"Could I get some extra sauce?\"",
      "extra = more · sauce = sauce · some = a little → \"Could I get some extra sauce?\"",
      "もっと = extra・ソース = sauce・少し = some →「Could I get some extra sauce?」",
      "更多 = extra · 酱 = sauce · 一些 = some → “Could I get some extra sauce?”",
      "thêm = extra · sốt = sauce · một chút = some → \"Could I get some extra sauce?\"",
      "tambahan = extra · saus = sauce · sedikit = some → \"Could I get some extra sauce?\"",
      "extra = más · salsa = sauce · un poco = some → «Could I get some extra sauce?»"
    ),
    hint2: R(
      "\"Could I get ~?\" 도 주문·요청할 때 쓰는 자연스러운 표현이에요. extra sauce = 소스 추가.",
      "\"Could I get ~?\" is also natural for orders and requests. extra sauce = a little more sauce.",
      "「Could I get ~?」も注文・お願いでよく使う自然な表現。extra sauce = ソース追加。",
      "“Could I get ~?” 也是点餐、请求时很自然的说法。extra sauce = 多加酱。",
      "\"Could I get ~?\" cũng tự nhiên khi gọi món hay nhờ vả. extra sauce = thêm sốt.",
      "\"Could I get ~?\" juga alami untuk pesanan dan permintaan. extra sauce = tambahan saus.",
      "«Could I get ~?» también es natural para pedidos. extra sauce = un poco más de salsa."
    ),
  },

  // ===== Zone D · 식사 & 리필 (문 4) =====
  {
    no: 10, door: 4, k: 1, game: 'choice', zone: 'D',
    answer: "Could I get some water?",
    say: "Could I get some water?",
    prompt: R(
      "식사 중에 물이 다 떨어졌어요. '물 좀 주실 수 있어요?'라고 말하려면?",
      "You run out of water during your meal. How do you ask for some water?",
      "食事中に水がなくなりました。「お水を少しもらえますか？」は？",
      "用餐时水喝完了，想说“可以给我点水吗？”该怎么说？",
      "Đang ăn mà hết nước. Muốn hỏi “Cho tôi xin ít nước được không?” thì nói sao?",
      "Saat makan airmu habis. Bagaimana meminta air?",
      "Durante la comida te quedas sin agua. ¿Cómo pides un poco de agua?"
    ),
    meaning: R("물 좀 주실 수 있어요?", "Could I get some water?", "お水を少しもらえますか？", "可以给我点水吗？", "Cho tôi xin ít nước được không?", "Bisakah saya minta air?", "¿Me trae un poco de agua?"),
    options: ["Could I get some water?", "Could I get some bread?", "Could I get some coffee?"],
    correct: 0,
    hint: R(
      "물 = water · 좀 = some · 요청 = Could I get ~? → \"Could I get some water?\"",
      "water = water · some = a little · request = Could I get ~? → \"Could I get some water?\"",
      "水 = water・少し = some・依頼 = Could I get ~? →「Could I get some water?」",
      "水 = water · 一点 = some · 请求 = Could I get ~? → “Could I get some water?”",
      "nước = water · một chút = some · nhờ = Could I get ~? → \"Could I get some water?\"",
      "air = water · sedikit = some · permintaan = Could I get ~? → \"Could I get some water?\"",
      "agua = water · un poco = some · petición = Could I get ~? → «Could I get some water?»"
    ),
    hint2: R(
      "식사 중 리필을 부탁할 때는 \"Could I get some water?\" 가 짧고 자연스러워요.",
      "When you want a refill during a meal, \"Could I get some water?\" is short and natural.",
      "食事中のおかわりのお願いは「Could I get some water?」が短く自然です。",
      "用餐中想续水，说 “Could I get some water?” 简短又自然。",
      "Khi muốn xin thêm nước trong bữa ăn, \"Could I get some water?\" ngắn gọn và tự nhiên.",
      "Saat ingin isi ulang air, \"Could I get some water?\" singkat dan alami.",
      "Para pedir que te rellenen el agua: «Could I get some water?» es corto y natural."
    ),
  },
  {
    no: 11, door: 4, k: 2, game: 'fill', zone: 'D',
    show: "Could I get an extra [ ___ ], please?",
    options: ["fork", "forks", "forking"],
    correct: 0,
    answer: "Could I get an extra fork, please?",
    say: "Could I get an extra fork, please?",
    meaning: R("포크 하나 더 주실 수 있어요?", "Could I get an extra fork, please?", "フォークをもう1本もらえますか？", "可以再给我一把叉子吗？", "Cho tôi thêm một cái nĩa được không?", "Bisakah saya minta satu garpu lagi?", "¿Me trae un tenedor más, por favor?"),
    hint: R(
      "하나 더 = an extra + 단수 명사 · 포크 = fork → an extra fork",
      "one more = an extra + singular noun · fork = fork → an extra fork",
      "もう1つ = an extra + 単数名詞・フォーク = fork → an extra fork",
      "再一个 = an extra + 单数名词 · 叉子 = fork → an extra fork",
      "thêm một = an extra + danh từ số ít · nĩa = fork → an extra fork",
      "satu lagi = an extra + kata benda tunggal · garpu = fork → an extra fork",
      "uno más = an extra + sustantivo singular · tenedor = fork → an extra fork"
    ),
    hint2: R(
      "\"an extra fork\" 처럼 한 개를 더 달라고 할 때는 단수명사를 써요. 냅킨도 \"an extra napkin\"!",
      "Use a singular noun for one more item: \"an extra fork.\" A napkin works the same way: \"an extra napkin.\"",
      "1つ追加は単数名詞で「an extra fork」。ナプキンも「an extra napkin」！",
      "再要一个时用单数名词：an extra fork。餐巾纸也一样：an extra napkin！",
      "Xin thêm một cái thì dùng danh từ số ít: \"an extra fork.\" Khăn giấy cũng vậy: \"an extra napkin.\"",
      "Untuk satu tambahan, pakai kata benda tunggal: \"an extra fork.\" Serbet juga: \"an extra napkin.\"",
      "Para uno más se usa el singular: «an extra fork». Una servilleta igual: «an extra napkin»."
    ),
  },
  {
    no: 12, door: 4, k: 3, game: 'type', zone: 'D',
    answer: "Excuse me, I think this is the wrong dish.",
    say: "Excuse me, I think this is the wrong dish.",
    meaning: R("죄송하지만, 주문이 잘못 나온 것 같아요.", "Politely tell the server that the dish is not what you ordered.", "すみません、注文と違う料理のようです。", "不好意思，这好像不是我点的菜。", "Xin lỗi, tôi nghĩ món này không phải món tôi gọi.", "Maaf, sepertinya ini bukan pesanan saya.", "Perdone, creo que este no es el plato que pedí."),
    chips: ["Excuse", "me", "I", "think", "this", "is", "the", "wrong", "dish"],
    accept: ["excuse me i think this is the wrong dish", "i think this is the wrong dish", "excuse me i think this is the wrong order"],
    hint: R(
      "죄송하지만 = Excuse me · ~인 것 같아요 = I think ~ · 잘못된 음식 = the wrong dish",
      "Excuse me = polite opener · I think ~ = soft guess · the wrong dish = the wrong food",
      "すみません = Excuse me・〜だと思う = I think ~・間違った料理 = the wrong dish",
      "不好意思 = Excuse me · 我觉得 = I think ~ · 上错的菜 = the wrong dish",
      "Xin lỗi = Excuse me · tôi nghĩ = I think ~ · sai món = the wrong dish",
      "Maaf = Excuse me · saya rasa = I think ~ · salah hidangan = the wrong dish",
      "Perdone = Excuse me · creo que = I think ~ · el plato equivocado = the wrong dish"
    ),
    hint2: R(
      "직원에게 정중하게 말할 때는 Excuse me, I think ~ 로 부드럽게 시작해요.",
      "To be polite to the server, start softly with \"Excuse me, I think ~\".",
      "店員に丁寧に言うときは「Excuse me, I think ~」でやわらかく始めましょう。",
      "对店员要礼貌时，先用 “Excuse me, I think ~” 温和地开口。",
      "Nói lịch sự với nhân viên: bắt đầu nhẹ nhàng bằng \"Excuse me, I think ~\".",
      "Bersikap sopan ke pelayan: mulai dengan lembut \"Excuse me, I think ~\".",
      "Para ser cortés con el camarero, empieza suave: «Excuse me, I think ~»."
    ),
  },

  // ===== Zone E · 계산 & 포장 (문 5 · EXIT) =====
  {
    no: 13, door: 5, k: 1, game: 'scramble', zone: 'E',
    answer: "Could we get the check?",
    say: "Could we get the check?",
    tiles: ["Could", "we", "get", "the", "check?"],
    meaning: R("계산서 주실 수 있어요?", "Could we get the check?", "お会計をお願いできますか？", "可以给我们账单吗？", "Cho chúng tôi xin hóa đơn được không?", "Bisakah kami minta tagihannya?", "¿Nos trae la cuenta?"),
    hint: R(
      "계산서 = check(미국식) · get = 받다 → \"Could we get the check?\"",
      "the check = the restaurant bill (US) · get = receive → \"Could we get the check?\"",
      "お会計 = the check（米国式）・もらう = get →「Could we get the check?」",
      "账单 = the check（美式）· 拿到 = get → “Could we get the check?”",
      "hóa đơn = the check (Mỹ) · nhận = get → \"Could we get the check?\"",
      "tagihan = the check (AS) · minta = get → \"Could we get the check?\"",
      "la cuenta = the check (EE. UU.) · recibir = get → «Could we get the check?»"
    ),
    hint2: R(
      "미국 식당에서는 계산서를 check, 영국에서는 bill 이라고 해요. 둘 다 통해요!",
      "In the US you say the check; in the UK people say the bill. Both are fine!",
      "アメリカのレストランでは check、イギリスでは bill。どちらも通じます！",
      "美国餐厅说 check，英国说 bill，两种都可以！",
      "Ở Mỹ nói the check, ở Anh nói the bill. Cả hai đều được!",
      "Di AS bilang the check, di Inggris bilang the bill. Keduanya bisa!",
      "En EE. UU. se dice the check; en el Reino Unido, the bill. ¡Ambos sirven!"
    ),
  },
  {
    no: 14, door: 5, k: 2, game: 'listen', zone: 'E',
    answer: "Could I get this to go, please?",
    say: "Could I get this to go, please?",
    options: ["Could I get this to go, please?", "Could I get this for here, please?", "Could I get this to run, please?"],
    correct: 0,
    meaning: R("이거 포장해 주실 수 있어요?", "Could I get this to go, please?", "これを持ち帰りにしてもらえますか？", "这个可以打包带走吗？", "Cái này cho tôi mang về được không?", "Bisakah ini dibungkus untuk dibawa pulang?", "¿Me lo puede dar para llevar?"),
    hint: R(
      "포장 = to go(미국식) · for here = 매장에서 먹기 · to run = 도망가다 → 포장은 to go!",
      "to go = takeout (US) · for here = eat in the restaurant · to run = running away → takeout is to go!",
      "持ち帰り = to go（米国式）・店内飲食 = for here・to run = 逃げる → 持ち帰りは to go！",
      "打包 = to go（美式）· 堂食 = for here · to run = 跑开 → 打包用 to go！",
      "mang về = to go (Mỹ) · ăn tại chỗ = for here · to run = chạy → mang về là to go!",
      "dibawa pulang = to go (AS) · makan di tempat = for here · to run = lari → bungkus = to go!",
      "para llevar = to go (EE. UU.) · comer aquí = for here · to run = huir → ¡para llevar es to go!"
    ),
    hint2: R(
      "\"To go, please.\" 만으로도 충분해요. 정중하게는 \"Could I get this to go, please?\"",
      "\"To go, please.\" is enough on its own. More polite: \"Could I get this to go, please?\"",
      "「To go, please.」だけでも十分。丁寧には「Could I get this to go, please?」",
      "只说 “To go, please.” 也可以。更礼貌地说：“Could I get this to go, please?”",
      "Chỉ \"To go, please.\" là đủ. Lịch sự hơn: \"Could I get this to go, please?\"",
      "\"To go, please.\" sudah cukup. Lebih sopan: \"Could I get this to go, please?\"",
      "«To go, please.» basta. Más cortés: «Could I get this to go, please?»"
    ),
  },
  {
    no: 15, door: 5, k: 3, game: 'type', zone: 'E',
    answer: "Can we split the bill?",
    say: "Can we split the bill?",
    meaning: R("계산서를 나눠서 낼 수 있어요?", "Ask if you can pay separately, each paying their own share.", "会計を割り勘にできますか？", "我们可以分开付账吗？", "Chúng tôi có thể chia tiền hóa đơn không?", "Bisakah kami membagi tagihannya?", "¿Podemos dividir la cuenta?"),
    chips: ["Can", "we", "split", "the", "bill"],
    accept: ["can we split the bill", "could we split the bill"],
    hint: R(
      "나누다 = split · 계산서 = the bill → \"Can we split the bill?\" (카드로 계산: Can we pay by card?)",
      "split = divide · the bill = the check → \"Can we split the bill?\" (card: Can we pay by card?)",
      "割る = split・お会計 = the bill →「Can we split the bill?」（カードは Can we pay by card?）",
      "分开 = split · 账单 = the bill → “Can we split the bill?”（刷卡：Can we pay by card?）",
      "chia = split · hóa đơn = the bill → \"Can we split the bill?\" (thẻ: Can we pay by card?)",
      "membagi = split · tagihan = the bill → \"Can we split the bill?\" (kartu: Can we pay by card?)",
      "dividir = split · la cuenta = the bill → «Can we split the bill?» (tarjeta: Can we pay by card?)"
    ),
    hint2: R(
      "여럿이 각자 낼 때는 \"Can we split the bill?\" 카드 결제는 \"Can we pay by card?\" 기억해요!",
      "When each person pays their share: \"Can we split the bill?\" For a card: \"Can we pay by card?\"",
      "それぞれ払うときは「Can we split the bill?」カードは「Can we pay by card?」",
      "各自付账时说 “Can we split the bill?” 刷卡说 “Can we pay by card?”",
      "Mỗi người trả phần mình: \"Can we split the bill?\" Trả thẻ: \"Can we pay by card?\"",
      "Jika masing-masing bayar bagiannya: \"Can we split the bill?\" Pakai kartu: \"Can we pay by card?\"",
      "Si cada uno paga su parte: «Can we split the bill?» Con tarjeta: «Can we pay by card?»"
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
