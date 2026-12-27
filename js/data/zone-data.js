// 영고학원 3D — 🎮 새 게임 공간 5곳 · 13종 게임 설정 + 첫 안내('어떻게 하는지') 카드 7개국어 데이터
// · 공간(SPACES): #/studio · #/classroom · #/arcade · #/gallery · #/talk · #/escape
// · HOWTO: 공간·게임마다 처음 열 때 1번 보여 주는 초간단 안내 카드(제목 1줄 + 3단계 카드)

export const HOWTO_STORAGE_PREFIX = 'yg3d.howto.v1.';

// ---------- 공간 설정 ----------
// stations: avatar 가 걸어갈 자리(approach) · game id · 3D 소품 좌표는 js/three/zone-rooms.js
export const SPACES = {
  studio: {
    id: 'studio', emoji: '🎧', titleKey: 'sp.studio', howtoKey: 'space.studio', route: '#/studio',
    bg: '#101c30', fog: ['#13233c', 22, 52], shirt: '#e2624a',
    start: { x: 0, z: 4.3, rot: Math.PI },
    stationOrder: ['listen', 'dictation'],
    stations: [
      { id: 'listen', game: 'listening', emoji: '🎧', labelKey: 'st.listen', x: -4.4, z: -2.9, faceYaw: Math.PI },
      { id: 'dictation', game: 'dictation', emoji: '🎙️', labelKey: 'st.dictation', x: 4.2, z: -2.7, faceYaw: Math.PI },
    ],
  },
  classroom: {
    id: 'classroom', emoji: '📚', titleKey: 'sp.classroom', howtoKey: 'space.classroom', route: '#/classroom',
    bg: '#f3ead8', fog: ['#efe2ca', 24, 54], shirt: '#2f7f6f',
    start: { x: 0, z: 4.4, rot: Math.PI },
    stationOrder: ['fillblank', 'transform', 'wrong'],
    stations: [
      { id: 'fillblank', game: 'fillblank', emoji: '📝', labelKey: 'st.fillblank', x: -4.4, z: -2.7, faceYaw: Math.PI },
      { id: 'transform', game: 'transform', emoji: '📖', labelKey: 'st.transform', x: 0, z: -2.9, faceYaw: Math.PI },
      { id: 'wrong', game: 'wrong', emoji: '🪟', labelKey: 'st.wrong', x: 4.4, z: -2.5, faceYaw: Math.PI },
    ],
  },
  arcade: {
    id: 'arcade', emoji: '⌨️', titleKey: 'sp.arcade', howtoKey: 'space.arcade', route: '#/arcade',
    bg: '#15102a', fog: ['#1b1236', 22, 52], shirt: '#5b6cff',
    start: { x: 0, z: 4.3, rot: Math.PI },
    stationOrder: ['typing', 'verbtyping', 'wordrush'],
    stations: [
      { id: 'typing', game: 'typing', emoji: '⌨️', labelKey: 'st.typing', x: -4.6, z: -2.5, faceYaw: Math.PI },
      { id: 'verbtyping', game: 'verbtyping', emoji: '🖥️', labelKey: 'st.verbtyping', x: 0, z: -2.7, faceYaw: Math.PI },
      { id: 'wordrush', game: 'wordrush', emoji: '🕹️', labelKey: 'st.wordrush', x: 4.6, z: -2.3, faceYaw: Math.PI },
    ],
  },
  gallery: {
    id: 'gallery', emoji: '🖼️', titleKey: 'sp.gallery', howtoKey: 'space.gallery', route: '#/gallery',
    bg: '#f4efe6', fog: ['#efe8da', 24, 54], shirt: '#b0563c',
    start: { x: 0, z: 4.4, rot: Math.PI },
    stationOrder: ['wordmatch', 'wordpuzzle', 'imageword'],
    stations: [
      { id: 'wordmatch', game: 'wordmatch', emoji: '🖼️', labelKey: 'st.wordmatch', x: -4.4, z: -2.5, faceYaw: Math.PI },
      { id: 'wordpuzzle', game: 'wordpuzzle', emoji: '🧩', labelKey: 'st.wordpuzzle', x: 0, z: 0.6, faceYaw: Math.PI },
      { id: 'imageword', game: 'imageword', emoji: '🎨', labelKey: 'st.imageword', x: 4.4, z: -2.3, faceYaw: Math.PI },
    ],
  },
  talk: {
    id: 'talk', emoji: '☕', titleKey: 'sp.talk', howtoKey: 'space.talk', route: '#/talk',
    bg: '#f1e3d0', fog: ['#ecdcc6', 22, 50], shirt: '#c86a3a',
    start: { x: 0, z: 4.2, rot: Math.PI },
    stationOrder: ['sentencechain', 'tikitaka'],
    stations: [
      { id: 'sentencechain', game: 'sentencechain', emoji: '💬', labelKey: 'st.sentencechain', x: -2.6, z: 0.6, faceYaw: Math.PI },
      { id: 'tikitaka', game: 'tikitaka', emoji: '☕', labelKey: 'st.tikitaka', x: 2.8, z: 0.6, faceYaw: Math.PI },
    ],
  },
};

// ---------- 게임 메타 ----------
// levels: 난이도 선택(초·중·고) 있는 게임 · total: 한 판에 푸는 문제/라운드 수
export const GAMES = {
  listening: { id: 'listening', emoji: '👂', nameKey: 'gn.listening', descKey: 'gd.listening', howtoKey: 'game.listening', levels: null, total: 5 },
  dictation: { id: 'dictation', emoji: '✍️', nameKey: 'gn.dictation', descKey: 'gd.dictation', howtoKey: 'game.dictation', levels: null, total: 5 },
  fillblank: { id: 'fillblank', emoji: '📝', nameKey: 'gn.fillblank', descKey: 'gd.fillblank', howtoKey: 'game.fillblank', levels: null, total: 5 },
  transform: { id: 'transform', emoji: '🔄', nameKey: 'gn.transform', descKey: 'gd.transform', howtoKey: 'game.transform', levels: null, total: 5 },
  wrong: { id: 'wrong', emoji: '🔍', nameKey: 'gn.wrong', descKey: 'gd.wrong', howtoKey: 'game.wrong', levels: null, total: 5 },
  typing: { id: 'typing', emoji: '⌨️', nameKey: 'gn.typing', descKey: 'gd.typing', howtoKey: 'game.typing', levels: ['b', 'i', 'a'], total: 5 },
  verbtyping: { id: 'verbtyping', emoji: '🖥️', nameKey: 'gn.verbtyping', descKey: 'gd.verbtyping', howtoKey: 'game.verbtyping', levels: ['b', 'i', 'a'], total: 5 },
  wordrush: { id: 'wordrush', emoji: '🔥', nameKey: 'gn.wordrush', descKey: 'gd.wordrush', howtoKey: 'game.wordrush', levels: null, total: 1 },
  wordmatch: { id: 'wordmatch', emoji: '🃏', nameKey: 'gn.wordmatch', descKey: 'gd.wordmatch', howtoKey: 'game.wordmatch', levels: null, total: 3 },
  wordpuzzle: { id: 'wordpuzzle', emoji: '🧩', nameKey: 'gn.wordpuzzle', descKey: 'gd.wordpuzzle', howtoKey: 'game.wordpuzzle', levels: null, total: 5 },
  imageword: { id: 'imageword', emoji: '🎨', nameKey: 'gn.imageword', descKey: 'gd.imageword', howtoKey: 'game.imageword', levels: null, total: 2 },
  sentencechain: { id: 'sentencechain', emoji: '💬', nameKey: 'gn.sentencechain', descKey: 'gd.sentencechain', howtoKey: 'game.sentencechain', levels: null, total: 5 },
  tikitaka: { id: 'tikitaka', emoji: '🗣️', nameKey: 'gn.tikitaka', descKey: 'gd.tikitaka', howtoKey: 'game.tikitaka', levels: null, total: 5 },
};

// ---------- 첫 안내 카드 ('어떻게 하는지') — 7개국어 ----------
// icon: 카드 이모지 · title: 큰 제목 1줄 · steps: 3단계 (아이콘 + 1줄)
export const HOWTO = {
  'space.studio': {
    icon: '🎧',
    title: ['🎧 방송국 3D — 영어 듣기 · 받아쓰기', '🎧 Studio 3D — Listening & Dictation', '🎧 放送局 3D — リスニング・ディクテーション', '🎧 广播站 3D — 听力·听写', '🎧 Đài phát thanh 3D — Nghe & Chép chính tả', '🎧 Studio 3D — Menyimak & Dikte', '🎧 Estudio 3D — Escucha y dictado'],
    steps: [
      { icon: '🗺️', text: ['바닥의 노란 화살표를 따라가요', 'Follow the yellow arrows on the floor', '床の黄色い矢印をたどろう', '跟着地上的黄色箭头走', 'Đi theo mũi tên vàng trên sàn', 'Ikuti panah kuning di lantai', 'Sigue las flechas amarillas del suelo'] },
      { icon: '👆', text: ['빛나는 자리에서 [클릭하세요]를 눌러요', 'At the glowing spot tap [Tap here]', '光る場所で [ここを押して] を押そう', '在发光的位置点[点这里]', 'Tại chỗ sáng nhấn [Nhấn vào đây]', 'Di titik bercahaya ketuk [Ketuk di sini]', 'En el punto brillante toca [Toca aquí]'] },
      { icon: '👂', text: ['🎧 듣기 부스 → 🎙️ 받아쓰기 데스크 순서로 풀어요', 'Play 🎧 Listening Booth → 🎙️ Dictation Desk', '🎧 リスニングブース → 🎙️ ディクテーション机の順に解こう', '按 🎧 听力台 → 🎙️ 听写台 的顺序玩', 'Chơi 🎧 Buồng nghe → 🎙️ Bàn chép chính tả', 'Main 🎧 Bilik Dengar → 🎙️ Meja Dikte', 'Juega 🎧 Cabina de escucha → 🎙️ Mesa de dictado'] },
    ],
  },
  'space.classroom': {
    icon: '📚',
    title: ['📚 도서관·교실 3D — 빈칸 · 문장 변환 · 틀린 문장', '📚 Library · Classroom 3D — Blank, Transform, Correct Sentence', '📚 図書館・教室 3D — 穴埋め・文の変形・正しい文', '📚 图书馆·教室 3D — 填空·句子变换·找错句', '📚 Thư viện · Lớp học 3D — Điền khuyết, Biến đổi câu, Câu đúng', '📚 Perpustakaan · Kelas 3D — Rumpang, Ubah Kalimat, Kalimat Benar', '📚 Biblioteca · Aula 3D — Hueco, Transformar, Frase correcta'],
    steps: [
      { icon: '🗺️', text: ['바닥의 노란 화살표를 따라가요', 'Follow the yellow arrows on the floor', '床の黄色い矢印をたどろう', '跟着地上的黄色箭头走', 'Đi theo mũi tên vàng trên sàn', 'Ikuti panah kuning di lantai', 'Sigue las flechas amarillas del suelo'] },
      { icon: '👆', text: ['빛나는 자리에서 [클릭하세요]를 눌러요', 'At the glowing spot tap [Tap here]', '光る場所で [ここを押して] を押そう', '在发光的位置点[点这里]', 'Tại chỗ sáng nhấn [Nhấn vào đây]', 'Di titik bercahaya ketuk [Ketuk di sini]', 'En el punto brillante toca [Toca aquí]'] },
      { icon: '📝', text: ['📝 칠판 교실 → 📖 책장 자리 → 🪟 창가 교탁 순서로 풀어요', 'Play 📝 Chalkboard → 📖 Bookshelf → 🪟 Window Desk in order', '📝 黒板 → 📖 本棚 → 🪟 窓際の教卓の順に解こう', '按 📝 黑板 → 📖 书架 → 🪟 窗边讲台 的顺序玩', 'Chơi 📝 Bảng đen → 📖 Kệ sách → 🪟 Bàn cửa sổ', 'Main 📝 Papan tulis → 📖 Rak buku → 🪟 Meja jendela', 'Juega 📝 Pizarra → 📖 Estantería → 🪟 Mesa ventana'] },
    ],
  },
  'space.arcade': {
    icon: '⌨️',
    title: ['⌨️ PC방·오락실 3D — 타이핑 · 동사 타이핑 · 워드 러시', '⌨️ PC Bang · Arcade 3D — Typing, Verb Typing, Word Rush', '⌨️ PCバン・ゲーセン 3D — タイピング・動詞・ワードラッシュ', '⌨️ 网吧·游戏厅 3D — 打字·动词打字·单词冲刺', '⌨️ Tiệm net 3D — Gõ chữ, Gõ động từ, Word Rush', '⌨️ PC Bang 3D — Ketik, Ketik Kata Kerja, Word Rush', '⌨️ PC Bang 3D — Escribir, Verbos, Word Rush'],
    steps: [
      { icon: '🗺️', text: ['바닥의 노란 화살표를 따라가요', 'Follow the yellow arrows on the floor', '床の黄色い矢印をたどろう', '跟着地上的黄色箭头走', 'Đi theo mũi tên vàng trên sàn', 'Ikuti panah kuning di lantai', 'Sigue las flechas amarillas del suelo'] },
      { icon: '👆', text: ['빛나는 자리에서 [클릭하세요]를 눌러요', 'At the glowing spot tap [Tap here]', '光る場所で [ここを押して] を押そう', '在发光的位置点[点这里]', 'Tại chỗ sáng nhấn [Nhấn vào đây]', 'Di titik bercahaya ketuk [Ketuk di sini]', 'En el punto brillante toca [Toca aquí]'] },
      { icon: '⌨️', text: ['뜻을 보고 영어로 타이핑! 🕹️ 워드 러시는 60초 속도전!', 'Type the English for each meaning! 🕹️ Word Rush is a 60-second dash!', '意味を見て英語をタイプ！🕹️ ワードラッシュは60秒勝負！', '看意思打英语！🕹️ 单词冲刺是60秒竞速！', 'Xem nghĩa và gõ tiếng Anh! 🕹️ Word Rush là cuộc đua 60 giây!', 'Lihat arti lalu ketik bahasa Inggris! 🕹️ Word Rush 60 detik!', '¡Escribe en inglés! 🕹️ ¡Word Rush son 60 segundos!'] },
    ],
  },
  'space.gallery': {
    icon: '🖼️',
    title: ['🖼️ 갤러리·퍼즐방 3D — 짝 맞추기 · 글자 퍼즐 · 그림 단어', '🖼️ Gallery · Puzzle Room 3D — Word Match, Letter Puzzle, Picture Words', '🖼️ ギャラリー・パズル部屋 3D — ペア・文字パズル・絵の単語', '🖼️ 画廊·解谜室 3D — 配对·字母解谜·看图单词', '🖼️ Phòng tranh 3D — Ghép cặp, Đố chữ, Từ theo tranh', '🖼️ Galeri 3D — Cocokkan, Puzzle Huruf, Kata Gambar', '🖼️ Galería 3D — Parejas, Puzle de letras, Palabras de imagen'],
    steps: [
      { icon: '🗺️', text: ['바닥의 노란 화살표를 따라가요', 'Follow the yellow arrows on the floor', '床の黄色い矢印をたどろう', '跟着地上的黄色箭头走', 'Đi theo mũi tên vàng trên sàn', 'Ikuti panah kuning di lantai', 'Sigue las flechas amarillas del suelo'] },
      { icon: '👆', text: ['빛나는 자리에서 [클릭하세요]를 눌러요', 'At the glowing spot tap [Tap here]', '光る場所で [ここを押して] を押そう', '在发光的位置点[点这里]', 'Tại chỗ sáng nhấn [Nhấn vào đây]', 'Di titik bercahaya ketuk [Ketuk di sini]', 'En el punto brillante toca [Toca aquí]'] },
      { icon: '🧩', text: ['🖼️ 액자 벽 → 🧩 퍼즐 테이블 → 🎨 이젤 순서로 풀어요', 'Play 🖼️ Frame Wall → 🧩 Puzzle Table → 🎨 Easel in order', '🖼️ 額縁の壁 → 🧩 パズルテーブル → 🎨 イーゼルの順に解こう', '按 🖼️ 画框墙 → 🧩 解谜桌 → 🎨 画架 的顺序玩', 'Chơi 🖼️ Tường khung tranh → 🧩 Bàn ghép hình → 🎨 Giá vẽ', 'Main 🖼️ Dinding bingkai → 🧩 Meja puzzle → 🎨 Kuda-kuda', 'Juega 🖼️ Pared de cuadros → 🧩 Mesa de puzle → 🎨 Caballete'] },
    ],
  },
  'space.talk': {
    icon: '☕',
    title: ['☕ 카페 토크 테이블 3D — 문장 잇기 AI · 티키타카', '☕ Café Talk Table 3D — Sentence Chain AI · Tikitaka', '☕ カフェ・トークテーブル 3D — 文つなぎ AI・ティキタカ', '☕ 咖啡厅聊天桌 3D — AI 句子接龙·对对答', '☕ Bàn trò chuyện 3D — Nối câu AI · Tikitaka', '☕ Meja Ngobrol Kafe 3D — Rantai Kalimat AI · Tikitaka', '☕ Mesa de charla 3D — Cadena de frases AI · Tikitaka'],
    steps: [
      { icon: '🗺️', text: ['바닥의 노란 화살표를 따라가요', 'Follow the yellow arrows on the floor', '床の黄色い矢印をたどろう', '跟着地上的黄色箭头走', 'Đi theo mũi tên vàng trên sàn', 'Ikuti panah kuning di lantai', 'Sigue las flechas amarillas del suelo'] },
      { icon: '👆', text: ['💬 토크 테이블에서 시작 문장에 이어 내 문장을 써요', 'At 💬 Talk Table write your sentence after the starter', '💬 トークテーブルで始まりの文に続けて書こう', '在 💬 聊天桌接着起始句写自己的句子', 'Tại 💬 Bàn trò chuyện, viết tiếp câu của bạn', 'Di 💬 Meja Ngobrol tulis lanjutan kalimatmu', 'En 💬 Mesa de charla continúa la frase inicial'] },
      { icon: '🗣️', text: ['☕ 창가 자리에서는 티키타카로 자연스러운 대답을 골라요', 'At ☕ the window seat pick natural replies in Tikitaka', '☕ 窓際の席ではティキタカで自然な返事を選ぼう', '在 ☕ 窗边座位玩对对答，选出自然的回答', 'Ở ☕ cửa sổ, chọn câu trả lời tự nhiên với Tikitaka', 'Di ☕ dekat jendela pilih jawaban alami di Tikitaka', 'En ☕ la ventana elige respuestas naturales en Tikitaka'] },
    ],
  },
  'space.escape': {
    icon: '🔐',
    title: ['🔐 영어 방탈출 3D — 잠긴 문을 열고 탈출!', '🔐 English Escape Room 3D — Unlock the doors and escape!', '🔐 英語脱出ゲーム 3D — 鍵のドアを開けて脱出！', '🔐 英语密室逃脱 3D — 打开门逃出去！', '🔐 Phòng giải đố tiếng Anh 3D — Mở cửa khóa và thoát ra!', '🔐 Kabur Ruangan Inggris 3D — Buka pintu lalu kabur!', '🔐 Escape Room en inglés 3D — ¡Abre las puertas y escapa!'],
    steps: [
      { icon: '🎯', text: ['코스를 고르고 노란 바닥 화살표를 따라가요', 'Pick a course and follow the yellow floor arrows', 'コースを選んで黄色い矢印をたどろう', '选好路线，跟着地上的黄色箭头走', 'Chọn khóa rồi đi theo mũi tên vàng dưới sàn', 'Pilih jalur lalu ikuti panah kuning di lantai', 'Elige un recorrido y sigue las flechas amarillas'] },
      { icon: '🔢', text: ['문 앞 키패드에서 문제를 풀어요! 틀리면 잠깐 잠겨요', 'Solve the puzzle at the door keypad! A wrong answer locks it briefly', 'ドア前のキーパッドで問題を解こう！間違えると少しロック', '在门旁的键盘上答题！答错会暂时锁住', 'Giải câu đố ở bàn phím trước cửa! Sai thì sẽ khóa tạm', 'Jawab soal di keypad depan pintu! Salah akan terkunci sebentar', '¡Resuelve en el teclado de la puerta! Si fallas se bloquea un momento'] },
      { icon: '🚪', text: ['모든 문을 열면 출구가 활짝! 빛 속으로 뛰어가요 🎉', 'Open every door and the exit shines! Run into the light 🎉', '全部のドアを開けると出口が開く！光へ走ろう 🎉', '打开所有门，出口就会亮起来！冲进光里 🎉', 'Mở hết các cửa là lối ra sáng rực! Chạy vào ánh sáng 🎉', 'Buka semua pintu, pintu keluar menyala! Lari ke cahaya 🎉', '¡Abre todas las puertas y la salida brillará! Corre a la luz 🎉'] },
    ],
  },
  'game.listening': {
    icon: '👂',
    title: ['👂 영어 듣기 — 소리를 듣고 맞는 문장을 골라요', '👂 Listening — hear it and pick the sentence', '👂 リスニング — 聞いて文を選ぼう', '👂 听力游戏 — 听声音选句子', '👂 Nghe hiểu — nghe rồi chọn câu', '👂 Menyimak — dengar lalu pilih kalimat', '👂 Escucha — oye y elige la frase'],
    steps: [
      { icon: '🔊', text: ['[🔊 다시 듣기] 또는 [🐢 0.75배속]을 눌러 영어 소리를 들어요', 'Tap [🔊 Listen again] or [🐢 0.75x slow] to hear the English', '[🔊 もう一度聞く] か [🐢 0.75倍速] を押して英語を聞こう', '点[🔊 再听一次]或[🐢 0.75倍速]听英语', 'Nhấn [🔊 Nghe lại] hoặc [🐢 0.75x chậm] để nghe tiếng Anh', 'Ketuk [🔊 Dengar lagi] atau [🐢 0.75x pelan] untuk dengar bahasa Inggris', 'Toca [🔊 Escuchar otra vez] o [🐢 0,75x lento] para oír el inglés'] },
      { icon: '👆', text: ['들은 문장과 똑같은 보기를 눌러요', 'Tap the option that matches what you heard', '聞こえた文と同じ選択肢を押そう', '点与听到的句子相同的选项', 'Nhấn lựa chọn giống câu bạn nghe', 'Ketuk pilihan yang sama dengan yang didengar', 'Toca la opción igual a lo que oíste'] },
      { icon: '✅', text: ['맞히면 다음 문제! 틀려도 💡 힌트가 있어요', 'Correct moves you on! A 💡 hint is ready if you miss', '正解なら次の問題！間違えても 💡 ヒントがあるよ', '答对就下一题！答错也有 💡 提示', 'Đúng thì sang câu tiếp! Sai đã có 💡 gợi ý', 'Benar lanjut! Salah ada 💡 petunjuk', '¡Si aciertas, siguiente! Si fallas hay 💡 pista'] },
    ],
  },
  'game.dictation': {
    icon: '✍️',
    title: ['✍️ 영어 받아쓰기 — 들은 대로 쓰세요', '✍️ Dictation — type what you hear', '✍️ ディクテーション — 聞こえたとおりに書こう', '✍️ 听写 — 听到什么写什么', '✍️ Chép chính tả — nghe gì viết nấy', '✍️ Dikte — tulis yang didengar', '✍️ Dictado — escribe lo que oyes'],
    steps: [
      { icon: '🔊', text: ['[🔊 다시 듣기]로 소리를 여러 번 들어요', 'Play [🔊 Listen again] as many times as you like', '[🔊 もう一度聞く] で何度でも聞けるよ', '点[🔊 再听一次]可以反复听', 'Nhấn [🔊 Nghe lại] nghe bao nhiêu lần cũng được', 'Tekan [🔊 Dengar lagi] sesering yang kamu mau', 'Toca [🔊 Escuchar otra vez] las veces que quieras'] },
      { icon: '⌨️', text: ['들은 문장을 그대로 입력하고 [확인]을 눌러요', 'Type exactly what you heard and tap [Check]', '聞こえたとおりに入力して [確認] を押そう', '按听到的原样输入，再点[确认]', 'Gõ đúng điều nghe được rồi nhấn [Kiểm tra]', 'Ketik persis lalu ketuk [Periksa]', 'Escribe igual y toca [Comprobar]'] },
      { icon: '✅', text: ['맞히면 다음 문제! 대소문자·마침표는 조금 달라도 괜찮아요', 'Correct moves on! Small case or punctuation differences are OK', '正解なら次へ！大文字・句読点は少し違っても大丈夫', '答对就下一题！大小写、标点稍有不同也可以', 'Đúng là sang câu tiếp! Khác chút hoa/thường hay dấu câu cũng được', 'Benar lanjut! Beda huruf besar atau tanda baca sedikit tidak masalah', '¡Si aciertas, siguiente! Mayúsculas o puntos pueden variar un poco'] },
    ],
  },
  'game.fillblank': {
    icon: '📝',
    title: ['📝 빈칸 채우기 — 빈칸에 맞는 영어 단어를 골라요', '📝 Fill in the Blank — pick the English word for the gap', '📝 穴埋め — 空欄に合う英語の単語を選ぼう', '📝 填空 — 选出适合空格的英语单词', '📝 Điền khuyết — chọn từ tiếng Anh cho chỗ trống', '📝 Isi Rumpang — pilih kata bahasa Inggris untuk celah', '📝 Completar — elige la palabra en inglés del hueco'],
    steps: [
      { icon: '👀', text: ['문장 속 ___ 빈칸을 먼저 읽어요', 'Read the sentence with the ___ gap first', '文の中の ___ をまず読もう', '先读一读带 ___ 的句子', 'Đọc câu có chỗ trống ___ trước', 'Baca kalimat dengan celah ___ dulu', 'Primero lee la frase con el hueco ___'] },
      { icon: '👆', text: ['빈칸에 알맞은 영어 단어를 하나 눌러요', 'Tap the one English word that fits the gap', '空欄に合う英語の単語をひとつ押そう', '点一个适合空格的英语单词', 'Nhấn một từ tiếng Anh thích hợp với chỗ trống', 'Ketuk satu kata bahasa Inggris yang pas', 'Toca la palabra en inglés que encaja'] },
      { icon: '✅', text: ['맞히면 다음 문제! 틀리면 💡 힌트를 봐요', 'Correct moves on! On a miss, see the 💡 hint', '正解なら次へ！間違えたら 💡 ヒント', '答对就下一题！答错看 💡 提示', 'Đúng thì sang tiếp! Sai thì xem 💡 gợi ý', 'Benar lanjut! Salah lihat 💡 petunjuk', '¡Si aciertas, siguiente! Si fallas, mira la 💡 pista'] },
    ],
  },
  'game.transform': {
    icon: '🔄',
    title: ['🔄 문장 변환 — 과거·미래·부정으로 바꿔요', '🔄 Sentence Transform — past, future, negative', '🔄 文の変形 — 過去・未来・否定に変えよう', '🔄 句子变换 — 变成过去·未来·否定', '🔄 Biến đổi câu — quá khứ, tương lai, phủ định', '🔄 Ubah Kalimat — lampau, akan datang, negatif', '🔄 Transformar — pasado, futuro, negativo'],
    steps: [
      { icon: '👀', text: ['위에 나온 영어 문장을 읽어요', 'Read the English sentence shown at the top', '上に出ている英語の文を読もう', '读一读上方显示的英语句子', 'Đọc câu tiếng Anh hiện ở trên', 'Baca kalimat bahasa Inggris di atas', 'Lee la frase en inglés de arriba'] },
      { icon: '🔁', text: ['[과거형으로 바꾸세요] 같은 문제를 보고 알맞은 문장을 찾아요', 'Read the task, e.g. [Change it to the past tense], and find the right sentence', '[過去形に変えよう] などのお題に合う文を探そう', '看[改成过去式]这类要求，找出正确的句子', 'Đọc yêu cầu như [Đổi sang quá khứ] rồi tìm câu đúng', 'Baca tugas seperti [Ubah ke lampau] lalu cari kalimatnya', 'Lee la tarea, p. ej. [Cámbialo al pasado], y elige la frase'] },
      { icon: '✅', text: ['맞히면 바뀐 문장을 한 번 더 확인해요', 'Correct shows the changed sentence one more time', '正解すると変わった文をもう一度確認できるよ', '答对还能再看一遍变化后的句子', 'Đúng sẽ xem lại câu đã đổi một lần nữa', 'Benar menampilkan kalimat yang sudah diubah', 'Si aciertas verás otra vez la frase cambiada'] },
    ],
  },
  'game.wrong': {
    icon: '🔍',
    title: ['🔍 틀린 문장 찾기 — 올바른 영어 문장을 골라요', '🔍 Find the Correct Sentence — pick the right one', '🔍 正しい文を探そう — 正しい英語の文を選ぶ', '🔍 找错句 — 选出正确的英语句子', '🔍 Tìm câu đúng — chọn câu tiếng Anh đúng', '🔍 Cari Kalimat Benar — pilih yang benar', '🔍 Encuentra la frase correcta — elige la frase correcta'],
    steps: [
      { icon: '👀', text: ['보기 4개 문장을 천천히 읽어요', 'Read the four choices slowly', '選択肢4つの文をゆっくり読もう', '慢慢读四个选项的句子', 'Đọc chậm 4 lựa chọn', 'Baca pelan keempat pilihan', 'Lee despacio las cuatro opciones'] },
      { icon: '👆', text: ['시제·주어-동사·철자가 올바른 문장 하나를 눌러요', 'Tap the one sentence with correct tense, verb form and spelling', '時制・主語と動詞・つづりが正しい文を押そう', '点时态、主谓一致和拼写都正确的那一句', 'Nhấn câu đúng thì, chia động từ và chính tả', 'Ketuk satu kalimat dengan tenses, kata kerja, dan ejaan benar', 'Toca la frase con tiempo, verbo y ortografía correctos'] },
      { icon: '✅', text: ['왜 그런지 설명을 꼭 읽어 봐요!', 'Be sure to read the explanation why!', 'なぜなのか説明を読んでみよう！', '一定要读读解释哦！', 'Hãy đọc phần giải thích vì sao nhé!', 'Baca penjelasan kenapa ya!', '¡Lee la explicación del porqué!'] },
    ],
  },
  'game.typing': {
    icon: '⌨️',
    title: ['⌨️ 타이핑 연습 — 뜻을 보고 영어로 쓰세요', '⌨️ Typing — see the meaning, type the English word', '⌨️ タイピング練習 — 意味を見て英語で書こう', '⌨️ 打字练习 — 看意思写英语', '⌨️ Luyện gõ — xem nghĩa, gõ tiếng Anh', '⌨️ Latihan Mengetik — lihat arti, ketik bahasa Inggris', '⌨️ Práctica — mira el significado y escribe en inglés'],
    steps: [
      { icon: '🎚️', text: ['먼저 초급 · 중급 · 고급 난이도를 골라요', 'First pick a level: beginner, intermediate or advanced', 'まず初級・中級・上級を選ぼう', '先选初级·中级·高级难度', 'Đầu tiên chọn độ khó sơ · trung · cao cấp', 'Pertama pilih level pemula · menengah · mahir', 'Primero elige nivel: principiante, intermedio o avanzado'] },
      { icon: '⌨️', text: ['화면의 뜻을 보고 영어 단어를 입력해요', 'Look at the meaning and type the English word', '画面の意味を見て英語の単語を入力', '看屏幕上的意思，输入英语单词', 'Xem nghĩa rồi nhập từ tiếng Anh', 'Lihat arti lalu ketik kata bahasa Inggris', 'Mira el significado y escribe la palabra en inglés'] },
      { icon: '✅', text: ['[확인]을 누르면 바로 정답 확인!', 'Tap [Check] to see right away!', '[確認] を押すとすぐ答え合わせ！', '点[确认]马上核对答案！', 'Nhấn [Kiểm tra] để xem đáp án ngay!', 'Ketuk [Periksa] untuk cek langsung!', '¡Toca [Comprobar] para ver al instante!'] },
    ],
  },
  'game.verbtyping': {
    icon: '🖥️',
    title: ['🖥️ 동사 활용 타이핑 — 뜻 → 영어 동사', '🖥️ Verb Typing — meaning → English verb', '🖥️ 動詞タイピング — 意味 → 英語の動詞', '🖥️ 动词打字 — 意思 → 英语动词', '🖥️ Gõ động từ — nghĩa → động từ tiếng Anh', '🖥️ Ketik Kata Kerja — arti → kata kerja Inggris', '🖥️ Escribir verbos — significado → verbo en inglés'],
    steps: [
      { icon: '🎚️', text: ['먼저 초급 · 중급 · 고급 난이도를 골라요', 'First pick a level: beginner, intermediate or advanced', 'まず初級・中級・上級を選ぼう', '先选初级·中级·高级难度', 'Đầu tiên chọn độ khó sơ · trung · cao cấp', 'Pertama pilih level pemula · menengah · mahir', 'Primero elige nivel: principiante, intermedio o avanzado'] },
      { icon: '⌨️', text: ['샤워하다 같은 뜻을 보고 영어 동사를 입력해요', 'Read the meaning (e.g. “to shower”) and type the English verb', '意味（例：「to shower」）を見て英語の動詞を入力', '看意思（例：to shower），输入英语动词', 'Xem nghĩa (vd. “to shower”) rồi nhập động từ tiếng Anh', 'Lihat arti (mis. “to shower”) lalu ketik kata kerja bahasa Inggris', 'Mira el significado (p. ej. «to shower») y escribe el verbo en inglés'] },
      { icon: '✅', text: ['[확인]을 누르면 바로 정답 확인!', 'Tap [Check] to see right away!', '[確認] を押すとすぐ答え合わせ！', '点[确认]马上核对答案！', 'Nhấn [Kiểm tra] để xem đáp án ngay!', 'Ketuk [Periksa] untuk cek langsung!', '¡Toca [Comprobar] para ver al instante!'] },
    ],
  },
  'game.wordrush': {
    icon: '🔥',
    title: ['🔥 워드 러시 — 60초 속도 타이핑!', '🔥 Word Rush — a 60-second typing dash!', '🔥 ワードラッシュ — 60秒タイピング勝負！', '🔥 单词冲刺 — 60秒打字竞速！', '🔥 Word Rush — đua gõ chữ 60 giây!', '🔥 Word Rush — lomba ketik 60 detik!', '🔥 Word Rush — ¡carrera de escritura de 60 s!'],
    steps: [
      { icon: '⏱️', text: ['시작하면 60초 타이머가 흘러요', 'Once you start, a 60-second timer runs', '始めると60秒のタイマーが動くよ', '开始后 60 秒倒计时', 'Bắt đầu là đồng hồ 60 giây chạy', 'Setelah mulai, timer 60 detik berjalan', 'Al empezar corre un reloj de 60 segundos'] },
      { icon: '⌨️', text: ['뜻에 맞는 영어 단어를 빠르게 입력해요', 'Quickly type the English word for each meaning', '意味に合う英語の単語を素早く入力', '快速输入符合意思的英语单词', 'Nhanh tay nhập từ tiếng Anh đúng nghĩa', 'Cepat ketik kata bahasa Inggris sesuai arti', 'Escribe rápido la palabra en inglés para cada significado'] },
      { icon: '🔥', text: ['맞힐수록 연속 콤보! 시간이 끝나면 결과를 봐요', 'Correct answers build a streak! See your score when time is up', '当たるほど連続コンボ！時間切れで結果発表', '连对越多连击越高！时间到看成绩', 'Đúng càng nhiều càng chuỗi combo! Hết giờ xem kết quả', 'Semakin banyak benar, makin panjang streak! Waktu habis lihat hasil', '¡Los aciertos suman racha! Al acabar ves el resultado'] },
    ],
  },
  'game.wordmatch': {
    icon: '🃏',
    title: ['🃏 단어 짝 맞추기 — 영어와 뜻을 짝지어요', '🃏 Word Match — pair English with its meaning', '🃏 単語ペア合わせ — 英語と意味をペアに', '🃏 单词配对 — 把英文和意思配成对', '🃏 Ghép cặp từ — ghép tiếng Anh với nghĩa', '🃏 Cocokkan Kata — pasangkan Inggris dan artinya', '🃏 Parejas de palabras — empareja inglés y significado'],
    steps: [
      { icon: '🅰️', text: ['영어 카드를 하나 눌러요', 'Tap one English card', '英語カードをひとつ押そう', '先点一张英文卡片', 'Nhấn một thẻ tiếng Anh', 'Ketuk satu kartu bahasa Inggris', 'Toca una tarjeta en inglés'] },
      { icon: '🅺', text: ['같은 뜻의 카드를 눌러 짝을 만들어요', 'Tap the card with the same meaning to make a pair', '同じ意味のカードを押してペアにする', '再点相同意思的卡片配成一对', 'Nhấn thẻ cùng nghĩa để ghép cặp', 'Ketuk kartu yang sama artinya untuk memasangkan', 'Toca la tarjeta del mismo significado'] },
      { icon: '✅', text: ['5쌍을 다 맞히면 한 판 완주! 3판을 풀어요', 'Match all 5 pairs to clear a round! Play 3 rounds', '5ペアすべて完成で1回クリア！全3回', '5 对全部配对成功完成一局！共 3 局', 'Ghép hết 5 cặp là xong một ván! Chơi 3 ván', 'Cocokkan 5 pasang untuk satu babak! Main 3 babak', '¡Empareja las 5 parejas! Son 3 rondas'] },
    ],
  },
  'game.wordpuzzle': {
    icon: '🧩',
    title: ['🧩 단어 퍼즐 — 글자 힌트로 영어 단어를 맞혀요', '🧩 Word Puzzle — guess the English word from letters', '🧩 単語パズル — 文字ヒントで英語の単語を当てよう', '🧩 单词解谜 — 看字母提示猜英语单词', '🧩 Giải đố từ — đoán từ tiếng Anh từ chữ cái gợi ý', '🧩 Puzzle Kata — tebak kata bahasa Inggris dari huruf', '🧩 Puzle de palabras — adivina la palabra en inglés por letras'],
    steps: [
      { icon: '🔤', text: ['a _ _ _ e 같은 글자 힌트와 뜻을 봐요', 'Look at the letter hint like a _ _ _ e and the meaning', 'a _ _ _ e のような文字ヒントと意味を見よう', '看 a _ _ _ e 这样的字母提示和意思', 'Xem gợi ý chữ như a _ _ _ e và nghĩa', 'Lihat petunjuk huruf seperti a _ _ _ e dan artinya', 'Mira la pista como a _ _ _ e y el significado'] },
      { icon: '⌨️', text: ['힌트를 보고 알맞은 영어 단어를 입력해요', 'Read the hint and type the English word', 'ヒントを見て英語の単語を入力', '看提示输入正确的英语单词', 'Đọc gợi ý rồi nhập từ tiếng Anh đúng', 'Baca petunjuk lalu ketik kata bahasa Inggris', 'Lee la pista y escribe la palabra en inglés'] },
      { icon: '✅', text: ['틀리면 글자 수·끝 글자 힌트가 하나씩 열려요', 'If you miss, hints like letter count and last letter open up', '間違えると文字数・最後の文字ヒントが開くよ', '答错会逐步给出字母数、最后一个字母等提示', 'Sai sẽ mở dần gợi ý số chữ, chữ cuối', 'Salah membuka petunjuk jumlah huruf, huruf terakhir', 'Si fallas se abren pistas como nº de letras y última letra'] },
    ],
  },
  'game.imageword': {
    icon: '🎨',
    title: ['🎨 이미지 단어 타이핑 — 그림에서 찾은 영어 단어를 쓰세요', '🎨 Picture Word Typing — type the English words you see', '🎨 絵の単語タイピング — 絵の中の英語の単語を書こう', '🎨 看图打字 — 写出图中看到的英语单词', '🎨 Gõ từ theo tranh — viết từ tiếng Anh bạn thấy', '🎨 Ketik Kata dari Gambar — tulis kata bahasa Inggris yang terlihat', '🎨 Escribir palabras de la imagen — escribe las palabras en inglés que ves'],
    steps: [
      { icon: '🖼️', text: ['그림을 3초쯤 천천히 살펴봐요', 'Look at the picture for about 3 seconds', '絵を3秒ほどよく見てみよう', '花约 3 秒仔细看看图片', 'Xem kỹ bức tranh khoảng 3 giây', 'Perhatikan gambar sekitar 3 detik', 'Mira la imagen unos 3 segundos'] },
      { icon: '⌨️', text: ['그림에서 찾은 영어 단어를 하나씩 입력해요', 'Type the English words you find in the picture, one by one', '絵で見つけた英語の単語をひとつずつ入力', '把图中找到的英语单词一个一个输入', 'Nhập từng từ tiếng Anh tìm thấy trong tranh', 'Ketik kata bahasa Inggris yang ditemukan satu per satu', 'Escribe una a una las palabras en inglés que encuentres'] },
      { icon: '✅', text: ['목표 개수만큼 찾으면 통과! 2장을 풀어요', 'Find the target number to pass! There are 2 pictures', '目標の数だけ見つけたら合格！全2枚', '找到目标数量就通过！共 2 张', 'Tìm đủ số lượng mục tiêu là qua! Có 2 tranh', 'Temukan sesuai target lalu lanjut! Ada 2 gambar', '¡Encuentra el número objetivo para pasar! Son 2 imágenes'] },
    ],
  },
  'game.sentencechain': {
    icon: '💬',
    title: ['💬 문장 잇기 AI — 앞 문장에 이어 내 영어 문장을 써요', '💬 Sentence Chain AI — continue the chain in English', '💬 文つなぎ AI — 前の文に続けて英語で書こう', '💬 AI 句子接龙 — 接着上一句写英语句子', '💬 Nối câu AI — viết tiếp câu tiếng Anh của bạn', '💬 Rantai Kalimat AI — sambung kalimat dalam bahasa Inggris', '💬 Cadena de frases AI — continúa la cadena en inglés'],
    steps: [
      { icon: '📖', text: ['AI 선생님이 시작 문장을 보여 줘요', 'The AI teacher shows a starting sentence', 'AIの先生が始まりの文を見せてくれる', 'AI 老师会给出起始句', 'Thầy AI đưa ra câu mở đầu', 'Guru AI memberi kalimat awal', 'El profe AI muestra una frase inicial'] },
      { icon: '⌨️', text: ['앞 문장에 이어지는 내 영어 문장을 입력하고 [이어 말하기]를 눌러요', 'Type your English sentence continuing it, then tap [Continue]', '続く英語の文を入力して [続けて言う] を押そう', '输入接着的英语句子，点[接着说]', 'Nhập câu tiếng Anh tiếp nối rồi nhấn [Nói tiếp]', 'Ketik kalimat bahasa Inggris lanjutan lalu ketuk [Lanjutkan]', 'Escribe tu frase en inglés y toca [Continuar]'] },
      { icon: '🎉', text: ['5번 이어 말하면 완성! AI가 자연스럽게 답해 줘요', 'Continue 5 turns to finish! The AI replies naturally', '5回つなげたら完成！AIが自然に返事してくれる', '接 5 句就完成！AI 会自然回应', 'Nối 5 lượt là xong! AI trả lời tự nhiên', 'Sambung 5 giliran selesai! AI menjawab alami', '¡Continúa 5 turnos para terminar! La IA responde'] },
    ],
  },
  'game.tikitaka': {
    icon: '🗣️',
    title: ['🗣️ 티키타카 — 가장 자연스러운 영어 대답을 골라요', '🗣️ Tikitaka — pick the most natural English reply', '🗣️ ティキタカ — 一番自然な英語の返事を選ぼう', '🗣️ 对对答 — 选出最自然的英语回答', '🗣️ Tikitaka — chọn câu trả lời tiếng Anh tự nhiên nhất', '🗣️ Tikitaka — pilih jawaban bahasa Inggris paling alami', '🗣️ Tikitaka — elige la respuesta más natural en inglés'],
    steps: [
      { icon: '💬', text: ['질문을 읽고 ___ 빈칸에 들어갈 대답을 생각해요', 'Read the question and think about the reply blank', '質問を読んで、返事の ___ に入る言葉を考えよう', '读提问，想想回答的空该怎么接', 'Đọc câu hỏi và nghĩ chỗ trống cho câu trả lời', 'Baca pertanyaan lalu pikirkan celah jawabannya', 'Lee la pregunta y piensa el hueco de la respuesta'] },
      { icon: '👆', text: ['가장 자연스러운 영어 대답 하나를 눌러요', 'Tap the most natural English reply', '一番自然な英語の返事をひとつ押そう', '点最自然的一个英语回答', 'Nhấn câu trả lời tiếng Anh tự nhiên nhất', 'Ketuk jawaban bahasa Inggris paling alami', 'Toca la respuesta más natural en inglés'] },
      { icon: '✅', text: ['5문제를 맞히면 완성! 대화 예문도 볼 수 있어요', 'Five correct replies complete it! You can see the example dialogue too', '5問正解で完成！会話例も見られるよ', '答对 5 题完成！还能看对话例句', 'Đúng 5 câu là xong! Còn xem được ví dụ hội thoại', 'Benar 5 soal selesai! Contoh dialog juga ada', '¡Cinco respuestas correctas y listo! También verás el diálogo de ejemplo'] },
    ],
  },
  // 🧹 2026-12-28 — 싹 정리 단어 퍼즐 (#/tidy) 첫 안내 카드 (11방 30세트 360장 · 7개국어 · 도전 60초 타이머)
  'game.tidy': {
    icon: '🧹',
    title: ['🧹 싹 정리 단어 퍼즐 — 물건을 맞는 상자에 쏙!', '🧹 Tidy-Up Word Puzzle — Snap it in the right box!', '🧹 すっきり整理 単語パズル — 正しい箱へポン！', '🧹 收拾归类单词拼图 — 放进对的箱子！', '🧹 Dọn gọn Từ vựng — Bỏ đồ vào hộp đúng!', '🧹 Rapikan Kata — Masukkan ke kotak yang tepat!', '🧹 Ordena y Aprende — ¡Pon cada cosa en su caja!'],
    steps: [
      { icon: '👆', text: ['카드를 콕 누르면 영어 단어와 문장을 소리로 읽어 줘요', 'Tap a card — you will hear the English word and sentence aloud', 'カードをタップすると英単語と例文を音声で読んでくれるよ', '点一下卡片，会用声音读出英语单词和例句', 'Chạm vào thẻ để nghe từ và câu tiếng Anh', 'Ketuk kartu, lalu dengar kata dan kalimat bahasa Inggris', 'Toca una tarjeta y oirás la palabra y la frase en inglés'] },
      { icon: '📦', text: ['위의 세 상자 중 맞는 곳을 누르면 쏙! 틀리면 7칸 트레이로 가요', 'Tap the right box above — a wrong box sends the card to the 7-slot tray', '上の3つの箱から正しい箱を押すとポン！間違えると7マスのトレーへ', '点上面三个箱子中正确的那个！错了就去7格托盘', 'Nhấn hộp đúng ở trên — sai thì thẻ vào khay 7 ô', 'Ketuk kotak yang benar di atas — salah kartu masuk baki 7 slot', 'Toca la caja correcta de arriba — si fallas la tarjeta va a la bandeja de 7 espacios'] },
      { icon: '⏱️', text: ['상자 4칸을 채우면 문장 보너스! 도전 모드는 60초 타이머 — 남은 시간만큼 보너스 XP, 0초가 되면 다시 도전!', 'Fill a box (4/4) for a sentence bonus! Challenge mode has a 60-second timer — earn bonus XP for time left!', '箱を4つ埋めると文ボーナス！チャレンジモードは60秒タイマー — 残り時間でボーナスXP！', '装满4个箱子就开句子奖励！挑战模式有60秒计时——剩余时间换奖励 XP！', 'Đủ 4 ô hộp mở thưởng câu! Chế độ Thử thách có đồng hồ 60 giây — thời gian còn lại nhận XP thưởng!', 'Isi penuh kotak (4/4) dapat bonus kalimat! Mode Tantangan punya timer 60 detik — sisa waktu jadi bonus XP!', '¡Completa una caja (4/4) para el bonus de frase! El modo Reto tiene un temporizador de 60 s: ¡gana XP extra por el tiempo que sobre!'], },
    ],
  },
};

export function howtoKeys() { return Object.keys(HOWTO); }
