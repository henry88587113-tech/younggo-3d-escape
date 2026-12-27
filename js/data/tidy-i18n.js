// 🧹 싹 정리 단어 퍼즐 — 화면 문구 7개국어 (KO · EN · JA · ZH · VI · ID · ES)
// 값 배열 순서: [한국어, English, 日本語, 中文, Tiếng Việt, Bahasa Indonesia, Español]
// · 여기 있는 것은 화면 안내·버튼·피드백 문구만. 배우는 단어·예문(tidy-data.js)은 세계별 고정(말문=한국어 / 영고=영어).
import { getLang } from '../core/i18n.js';

const LANG_IDX = { ko: 0, en: 1, ja: 2, zh: 3, vi: 4, id: 5, es: 6 };

export const TI = {
  'td.title': ['싹 정리 단어 퍼즐', 'Tidy-Up Word Puzzle', 'すっきり整理 単語パズル', '收拾归类单词拼图', 'Dọn gọn Từ vựng', 'Rapikan Kata', 'Ordena y Aprende'],
  'td.room.kitchen': ['부엌 정리', 'Kitchen', 'キッチンを片付け', '厨房整理', 'Dọn bếp', 'Rapikan dapur', 'Ordena la cocina'],
  'td.room.store': ['편의점 진열', 'Convenience Store', 'コンビニ陳列', '便利店陈列', 'Trưng bày cửa hàng tiện lợi', 'Tata minimarket', 'Estante de tienda'],
  'td.room.travel': ['여행 가방', 'Travel Packing', '旅行カバン', '旅行行李', 'Hành lý du lịch', 'Koper perjalanan', 'Equipaje de viaje'],
  'td.room.verbs': ['동사 시제 정리', 'Verb Tenses', '動詞の時制', '动词时态', 'Thì động từ', 'Tenses kata kerja', 'Tiempos verbales'],
  'td.room.school': ['학교·교실', 'School', '学校・教室', '学校·教室', 'Trường học', 'Sekolah', 'Escuela'],
  'td.room.market': ['마트 장보기', 'Supermarket', 'スーパーで買い物', '超市购物', 'Mua sắm siêu thị', 'Belanja di supermarket', 'Compra en el súper'],
  'td.room.hospital': ['병원·약국', 'Hospital & Pharmacy', '病院・薬局', '医院·药房', 'Bệnh viện · Hiệu thuốc', 'Rumah sakit & Apotek', 'Hospital y farmacia'],
  'td.room.home': ['집·생활', 'Home & Living', '家・暮らし', '家·生活', 'Nhà · Sinh hoạt', 'Rumah & Keseharian', 'Casa y vida diaria'],
  'td.room.cafe': ['카페·식당', 'Café & Restaurant', 'カフェ・食堂', '咖啡·餐厅', 'Quán cà phê · Nhà hàng', 'Kafe & Restoran', 'Café y restaurante'],
  'td.room.transit': ['교통·길찾기', 'Transit & Directions', '交通・道案内', '交通·问路', 'Giao thông · Chỉ đường', 'Transportasi & Arah', 'Transporte y direcciones'],
  'td.room.feel': ['감정·날씨', 'Feelings & Weather', '気持ち・天気', '心情·天气', 'Cảm xúc · Thời tiết', 'Perasaan & Cuaca', 'Emociones y clima'],
  'td.roomShort.kitchen': ['부엌', 'Kitchen', 'キッチン', '厨房', 'Bếp', 'Dapur', 'Cocina'],
  'td.roomShort.store': ['편의점', 'Store', 'コンビニ', '便利店', 'Cửa hàng', 'Toko', 'Tienda'],
  'td.roomShort.travel': ['여행', 'Travel', '旅行', '旅行', 'Du lịch', 'Koper', 'Viaje'],
  'td.roomShort.verbs': ['동사', 'Verbs', '動詞', '动词', 'Động từ', 'Verba', 'Verbos'],
  'td.roomShort.school': ['학교', 'School', '学校', '学校', 'Trường', 'Sekolah', 'Escuela'],
  'td.roomShort.market': ['마트', 'Market', 'スーパー', '超市', 'Siêu thị', 'Pasar', 'Súper'],
  'td.roomShort.hospital': ['병원', 'Hospital', '病院', '医院', 'Bệnh viện', 'RS', 'Hospital'],
  'td.roomShort.home': ['집·생활', 'Home', '家・暮らし', '家·生活', 'Nhà', 'Rumah', 'Casa'],
  'td.roomShort.cafe': ['카페·식당', 'Café', 'カフェ', '咖啡', 'Quán', 'Kafe', 'Café'],
  'td.roomShort.transit': ['교통·길', 'Transit', '交通', '交通', 'Giao thông', 'Transportasi', 'Transporte'],
  'td.roomShort.feel': ['감정·날씨', 'Feelings', '気持ち', '心情', 'Cảm xúc', 'Perasaan', 'Emociones'],
  'td.setN': ['{n}세트', 'Set {n}', 'セット{n}', '第{n}套', 'Bộ {n}', 'Set {n}', 'Serie {n}'],
  'td.help': ['❓ 어떻게 하는지', '❓ How to play', '❓ あそびかた', '❓ 怎么玩', '❓ Cách chơi', '❓ Cara bermain', '❓ Cómo jugar'],
  'td.tray': ['임시 트레이', 'Holding Tray', '一時トレー', '临时托盘', 'Khay tạm', 'Baki sementara', 'Bandeja temporal'],
  'td.trayFull': ['임시 트레이 · 꽉 찼어요!', 'Holding Tray · FULL!', '一時トレー・いっぱい！', '临时托盘 · 满了！', 'Khay tạm · Đã đầy!', 'Baki sementara · PENUH!', 'Bandeja temporal · ¡LLENA!'],
  'td.idleCard': ['👆 물건을 콕 누르면 이름을 소리로 알려줘요', '👆 Tap an item — you will hear its name!', '👆 ものをタップすると名前を音声で教えてくれるよ', '👆 点一下物品，就会用声音读出名字', '👆 Chạm vào đồ vật để nghe tên', '👆 Ketuk benda untuk mendengar namanya', '👆 Toca un objeto y oirás su nombre'],
  'td.hintDefault': ['물건을 누르고 → 알맞은 상자에 쏙!', 'Tap an item → pop it in the right box!', 'ものを押して → 正しい箱へポン！', '点物品 → 放进对的箱子里！', 'Chạm đồ vật → bỏ vào hộp đúng!', 'Ketuk benda → masukkan ke kotak yang tepat!', 'Toca un objeto → ¡y ponlo en la caja correcta!'],
  'td.hintPick': ['먼저 물건을 콕 눌러요!', 'Tap an item first!', 'まずものを押そう！', '先点一下物品！', 'Hãy chạm vào đồ vật trước!', 'Ketuk benda dulu!', '¡Primero toca un objeto!'],
  'td.hintPlaced': ['쏙! {w} ✓', 'Snap! {w} ✓', 'ポン！{w} ✓', '放好！{w} ✓', 'Vào hộp! {w} ✓', 'Masuk! {w} ✓', '¡Dentro! {w} ✓'],
  'td.hintWrong': ['{w} → {c} 상자에 쏙!', '{w} goes in {c}!', '{w} は {c} の箱へ！', '{w} → 放进{c}！', '{w} → vào hộp {c}!', '{w} → ke kotak {c}!', '{w} → ¡va en {c}!'],
  'td.hintTrayFull': ['😱 트레이가 가득! 먼저 트레이 물건을 정리해요', '😱 Tray full! Clear a tray item first.', '😱 トレーがいっぱい！まずトレーのものを整理しよう', '😱 托盘满了！先整理托盘里的东西', '😱 Khay đầy! Hãy dọn đồ trong khay trước', '😱 Baki penuh! Rapikan isi baki dulu', '😱 ¡Bandeja llena! Ordena primero un objeto de la bandeja'],
  'td.hintRescue': ['{w} 구출 성공! 🎉', '{w} rescued! 🎉', '{w} を救出！🎉', '救出{w}成功！🎉', 'Giải cứu {w} thành công! 🎉', '{w} berhasil diselamatkan! 🎉', '¡{w} rescatado! 🎉'],
  'td.challengeCard': ['🔊 소리를 듣고 어떤 것인지 맞혀 봐요!', '🔊 Listen and guess the item!', '🔊 音を聞いて何か当てよう！', '🔊 听声音猜一猜是什么！', '🔊 Nghe và đoán xem là gì!', '🔊 Dengar dan tebak bendanya!', '🔊 ¡Escucha y adivina qué es!'],
  'td.peekBtn': ['👀 정답 보기', '👀 Peek', '👀 答えを見る', '👀 看答案', '👀 Xem đáp án', '👀 Lihat jawaban', '👀 Ver respuesta'],
  'td.peekUsed': ['힌트 사용', 'Hint used', 'ヒント使用', '已用提示', 'Đã dùng gợi ý', 'Petunjuk dipakai', 'Pista usada'],
  'td.cleanBanner': ['✨ 반짝반짝! 정리 완료!', '✨ Sparkling clean!', '✨ ピカピカ！整理完了！', '✨ 亮晶晶！整理完成！', '✨ Lấp lánh! Dọn xong!', '✨ Kinclong! Selesai!', '✨ ¡Brillante! ¡Ordenado!'],
  'td.bonusTitle': ['짝꿍 문장 보너스!', 'Sentence Bonus!', '相棒文ボーナス！', '搭档句子奖励！', 'Thưởng câu ghép!', 'Bonus Kalimat!', '¡Bonus de frase!'],
  'td.bonusSub': ['{c} 상자 완성! 30초 안에 빈칸에 알맞은 말을 골라요', '{c} box complete! Pick the word for the blank in 30 seconds', '{c} の箱が完成！30秒以内に空欄に合う言葉を選ぼう', '{c}箱子完成！30秒内选出适合空格的词', 'Hoàn thành hộp {c}! Chọn từ điền vào chỗ trống trong 30 giây', 'Kotak {c} selesai! Pilih kata untuk celah dalam 30 detik', '¡Caja {c} completa! Elige la palabra del hueco en 30 segundos'],
  'td.bonusRight': ['정답! 🎉', 'Correct! 🎉', '正解！🎉', '答对了！🎉', 'Chính xác! 🎉', 'Benar! 🎉', '¡Correcto! 🎉'],
  'td.bonusWrong': ['아쉬워요! 정답은:', 'Not quite! The answer is:', 'おしい！正解は：', '差一点！正确答案是：', 'Tiếc quá! Đáp án là:', 'Hampir! Jawabannya:', '¡Casi! La respuesta es:'],
  'td.bonusTimeout': ['시간 초과! 정답은:', 'Time is up! The answer is:', '時間切れ！正解は：', '时间到！正确答案是：', 'Hết giờ! Đáp án là:', 'Waktu habis! Jawabannya:', '¡Se acabó el tiempo! La respuesta es:'],
  'td.bonusRewardTray': ['트레이의 ‘{w}’을 {c} 상자로 자동 정리!', '‘{w}’ from the tray auto-moved to {c}!', 'トレーの「{w}」を {c} の箱へ自動整理！', '托盘里的“{w}”自动整理进{c}！', 'Tự động xếp ‘{w}’ trong khay vào hộp {c}!', '‘{w}’ di baki otomatis masuk kotak {c}!', '¡‘{w}’ de la bandeja se movió solo a {c}!'],
  'td.bonusRewardXp': ['완벽해요! 보너스 성공', 'Perfect! Bonus cleared', '完璧！ボーナス成功', '完美！奖励达成', 'Tuyệt vời! Hoàn thành thưởng', 'Sempurna! Bonus selesai', '¡Perfecto! Bonus superado'],
  'td.bonusContinue': ['계속 정리하기', 'Keep tidying', '整理を続ける', '继续整理', 'Tiếp tục dọn', 'Lanjut merapikan', 'Seguir ordenando'],
  'td.reviewProg': ['복습 {i}/{n}', 'Review {i}/{n}', '復習 {i}/{n}', '复习 {i}/{n}', 'Ôn tập {i}/{n}', 'Ulasan {i}/{n}', 'Repaso {i}/{n}'],
  'td.reviewSubFlag': ['⭐ 헷갈렸던 것부터 복습해요', '⭐ Tricky ones first', '⭐ 苦手なものから復習', '⭐ 先复习容易混的', '⭐ Ôn lại phần dễ nhầm trước', '⭐ Ulangi yang sulit dulu', '⭐ Primero los difíciles'],
  'td.reviewSubPlain': ['오늘 만난 단어를 기억해 볼까요?', 'Let us recall today’s words', '今日の単語を思い出そう', '回忆一下今天学的词吧', 'Cùng nhớ lại các từ hôm nay nhé', 'Mari ingat kata hari ini', '¿Recordamos las palabras de hoy?'],
  'td.reviewQ': ['이 물건의 이름은 뭐예요?', 'What is this item called?', 'このものの名前は？', '这个物品叫什么？', 'Đồ vật này tên là gì?', 'Apa nama benda ini?', '¿Cómo se llama este objeto?'],
  'td.reviewQV': ['빈칸에 알맞은 말은 뭐예요?', 'What goes in the blank?', '空欄に合う言葉は？', '空格里该填什么？', 'Từ nào hợp với chỗ trống?', 'Kata apa yang cocok untuk celah?', '¿Qué palabra va en el hueco?'],
  'td.reviewRight': ['정답! 🎉', 'Correct! 🎉', '正解！🎉', '答对了！🎉', 'Chính xác! 🎉', 'Benar! 🎉', '¡Correcto! 🎉'],
  'td.reviewWrong': ['아쉬워요! 정답은:', 'Not quite! The answer is:', 'おしい！正解は：', '差一点！正确答案是：', 'Tiếc quá! Đáp án là:', 'Hampir! Jawabannya:', '¡Casi! La respuesta es:'],
  'td.reviewNext': ['다음 ›', 'Next ›', '次へ ›', '下一个 ›', 'Tiếp ›', 'Lanjut ›', 'Siguiente ›'],
  'td.reviewFinish': ['결과 보기', 'See Results', '結果を見る', '查看结果', 'Xem kết quả', 'Lihat hasil', 'Ver resultados'],
  'td.sumTitle': ['싹 정리 완료!', 'All Tidy!', 'すっきり完了！', '整理完成！', 'Dọn gọn xong!', 'Rapi semua!', '¡Todo ordenado!'],
  'td.sumSub': ['{room} · {set} 반짝반짝 깨끗해졌어요', '{room} · {set} is sparkling clean', '{room}・{set} ピカピカになったよ', '{room} · {set} 变得亮晶晶了', '{room} · {set} đã sạch bóng lấp lánh', '{room} · {set} kini bersih kinclong', '{room} · {set} quedó reluciente'],
  'td.statTime': ['정리 속도', 'Time', 'かかった時間', '整理用时', 'Thời gian', 'Waktu', 'Tiempo'],
  'td.statCombo': ['최고 콤보', 'Best Combo', '最高コンボ', '最高连击', 'Combo cao nhất', 'Kombo terbaik', 'Mejor combo'],
  'td.statReview': ['복습 정답', 'Review Score', '復習の正解', '复习答对', 'Đúng phần ôn tập', 'Benar saat ulasan', 'Aciertos en repaso'],
  'td.statXp': ['오늘의 학습 XP', 'Today’s XP', '今日の学習XP', '今天的学习 XP', 'XP học hôm nay', 'XP belajar hari ini', 'XP de hoy'],
  'td.wordsTitle': ['기억한 단어 12개', '12 Words Remembered', '覚えた単語12個', '记住的 12 个词', '12 từ đã nhớ', '12 kata yang diingat', '12 palabras recordadas'],
  'td.listenAll': ['🔊 전체 듣기', '🔊 Listen All', '🔊 まとめて聞く', '🔊 全部听一遍', '🔊 Nghe tất cả', '🔊 Dengar semua', '🔊 Escuchar todo'],
  'td.flagAgain': ['🔁 한 번 더', '🔁 Again', '🔁 もう一度', '🔁 再来一遍', '🔁 Nghe lại', '🔁 Ulangi', '🔁 Otra vez'],
  'td.wordsNoteFlag': ['🔁 표시된 단어 {n}개는 한 번 더 들어 보세요!', '{n} word(s) marked 🔁 — give them one more listen!', '🔁 の{n}語はもう一度聞いてみよう！', '标了🔁的 {n} 个词请再听一遍！', '{n} từ có 🔁 hãy nghe lại một lần nữa!', '{n} kata bertanda 🔁 — dengarkan sekali lagi!', '¡{n} palabra(s) con 🔁 — escúchalas otra vez!'],
  'td.wordsNoteAll': ['모든 단어를 완벽하게 기억했어요! ⭐', 'You remembered every word! ⭐', '全部の単語を完璧に覚えたよ！⭐', '所有词都完美记住了！⭐', 'Bạn đã nhớ hết mọi từ! ⭐', 'Kamu ingat semua kata! ⭐', '¡Recordaste todas las palabras! ⭐'],
  'td.nextSetLabel': ['다음 차례', 'Up next', '次の番', '下一轮', 'Tiếp theo', 'Berikutnya', 'Siguiente'],
  'td.nextSet': ['다음 세트 도전 →', 'Next Set →', '次のセットへ →', '挑战下一套 →', 'Chơi bộ tiếp →', 'Set berikutnya →', 'Siguiente serie →'],
  'td.nextSetName': ['{room} · {set}', '{room} · {set}', '{room}・{set}', '{room} · {set}', '{room} · {set}', '{room} · {set}', '{room} · {set}'],
  'td.allDoneNote': ['11방 30세트 · 360장을 모두 정리했어요! 🏆', 'All 11 rooms · 30 sets · 360 cards cleared! 🏆', '11部屋30セット・360枚を全部クリア！🏆', '11 个房间 30 套 360 张全部完成！🏆', 'Xong cả 11 phòng · 30 bộ · 360 thẻ! 🏆', 'Semua 11 ruang · 30 set · 360 kartu selesai! 🏆', '¡11 salas · 30 series · 360 tarjetas completadas! 🏆'],
  'td.restart': ['다시 도전', 'Play Again', 'もう一度挑戦', '再来一次', 'Chơi lại', 'Main lagi', 'Jugar otra vez'],
  'td.home': ['🏠 홈', '🏠 Home', '🏠 ホーム', '🏠 首页', '🏠 Trang chủ', '🏠 Beranda', '🏠 Inicio'],
  'td.easy': ['쉬움', 'Easy', 'かんたん', '简单', 'Dễ', 'Mudah', 'Fácil'],
  'td.hard': ['도전', 'Challenge', 'チャレンジ', '挑战', 'Thử thách', 'Tantangan', 'Reto'],
  'td.soundOnAria': ['소리 켜짐 — 눌러서 끄기', 'Sound on — tap to mute', '音声オン — 押してオフ', '声音开 — 点按关闭', 'Đang bật tiếng — nhấn để tắt', 'Suara aktif — ketuk untuk matikan', 'Sonido activado — toca para silenciar'],
  'td.soundOffAria': ['소리 꺼짐 — 눌러서 켜기', 'Sound off — tap to turn on', '音声オフ — 押してオン', '声音关 — 点按开启', 'Đang tắt tiếng — nhấn để bật', 'Suara mati — ketuk untuk nyalakan', 'Sonido desactivado — toca para activar'],
  'td.donePill': ['✓ {n}/{t} 세트', '✓ {n}/{t} sets', '✓ {n}/{t} セット', '✓ {n}/{t} 套', '✓ {n}/{t} bộ', '✓ {n}/{t} set', '✓ {n}/{t} series'],
  'td.roomAria': ['방 고르기', 'Choose a room', '部屋を選ぶ', '选择房间', 'Chọn phòng', 'Pilih ruang', 'Elegir sala'],
  'td.setAria': ['세트 고르기', 'Choose a set', 'セットを選ぶ', '选择套', 'Chọn bộ', 'Pilih set', 'Elegir serie'],
  'td.modeAria': ['난이도', 'Difficulty', '難易度', '难度', 'Độ khó', 'Tingkat kesulitan', 'Dificultad'],
  // ⏱ 2026-12-28 tidy3 — 타이머 개편 (쉬움 = 카운트업 / 도전 = 60초 카운트다운 + 시간 보너스 XP + 시간 종료 카드)
  'td.timeUpTitle': ['시간 종료!', 'Time’s Up!', '時間切れ！', '时间到！', 'Hết giờ!', 'Waktu habis!', '¡Se acabó el tiempo!'],
  'td.timeUpSub': ['60초 안에 다 못 정리했어요. 다시 도전하거나 쉬움 모드로 연습해요', 'You did not finish in 60 seconds. Try again or practise in Easy mode', '60秒で終わらなかったね。もう一度挑戦するか、かんたんモードで練習しよう', '60 秒内没整理完。再挑战一次或到简单模式练习吧', 'Bạn chưa xong trong 60 giây. Thử lại hoặc luyện ở chế độ Dễ', 'Belum selesai dalam 60 detik. Coba lagi atau berlatih di mode Mudah', 'No terminaste en 60 segundos. Inténtalo otra vez o practica en modo Fácil'],
  'td.timeUpProg': ['{n}/{t} 정리 완료', '{n}/{t} tidied', '{n}/{t} 整理完了', '已整理 {n}/{t}', 'Đã dọn {n}/{t}', '{n}/{t} dirapikan', '{n}/{t} ordenados'],
  'td.tryAgain': ['🔄 도전 다시 하기', '🔄 Try Challenge Again', '🔄 もう一度チャレンジ', '🔄 再挑战一次', '🔄 Thử thách lại', '🔄 Coba tantangan lagi', '🔄 Intentar el reto otra vez'],
  'td.practiceEasy': ['😊 쉬움으로 연습', '😊 Practise in Easy Mode', '😊 かんたんで練習', '😊 到简单模式练习', '😊 Luyện ở chế độ Dễ', '😊 Latihan mode Mudah', '😊 Practicar en modo Fácil'],
  'td.timeBonus': ['⏱ 남은 시간 보너스', '⏱ Time bonus', '⏱ 残り時間ボーナス', '⏱ 剩余时间奖励', '⏱ Thưởng thời gian còn lại', '⏱ Bonus sisa waktu', '⏱ Bonus de tiempo restante'],
  'td.timerEasyAria': ['연습 시계 (시간 제한 없음)', 'Practice clock (no time limit)', '練習時計（時間制限なし）', '练习计时（不限时）', 'Đồng hồ luyện tập (không giới hạn)', 'Jam latihan (tanpa batas waktu)', 'Reloj de práctica (sin límite)'],
  'td.timerHardAria': ['남은 시간 60초 카운트다운', '60-second countdown', '残り60秒のカウントダウン', '60秒倒计时', 'Đếm ngược 60 giây', 'Hitung mundur 60 detik', 'Cuenta atrás de 60 segundos'],
  'td.reviewSpeakAria': ['다시 듣기', 'Listen again', 'もう一度聞く', '再听一次', 'Nghe lại', 'Dengar lagi', 'Escuchar de nuevo'],
};

export function tt(key, vars) {
  const row = TI[key];
  let s = row ? (row[LANG_IDX[getLang()] ?? 0] ?? row[0]) : key;
  if (vars) s = String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
  return s;
}

// 7개국어 배열에서 현재 언어 고르기 (상자 이름 등 tidy-data 안의 [ko,en,…] 값)
export function tPick(arr) {
  if (!arr) return '';
  if (typeof arr === 'string') return arr;
  const i = LANG_IDX[getLang()] ?? 0;
  return arr[i] ?? arr[0] ?? '';
}
