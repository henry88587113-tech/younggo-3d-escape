// 🧹 싹 정리 단어 퍼즐 — 그림(인라인 SVG) 모음 · 외부 이미지 요청 0 · ₩0 · 오프라인 OK
// · TIDY_BG   : 방마다의 배경 장면 4장 (kitchen · store · travel · verbs) — 360×430
// · TIDY_ICON : 상자(분류) 아이콘 12개 + 물건 카드 72개 + 동사 카드 15개 + 반짝이 1개
// (말문 월드·영고학원 3D 같은 그림 파일 — 그림은 언어와 무관)
export const TIDY_BG = {
  kitchen: `<svg viewBox="0 0 360 430" width="360" height="430" aria-hidden="true">
  <defs>
    <linearGradient id="tdkbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF4DE"/><stop offset="1" stop-color="#F9E4C3"/></linearGradient>
    <pattern id="tdkbTile" width="40" height="34" patternUnits="userSpaceOnUse"><path d="M40 0H0V34" fill="none" stroke="#F0D9B5" stroke-width="1.6"/></pattern>
    <linearGradient id="tdkbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6DDF3"/><stop offset="1" stop-color="#E9F8FD"/></linearGradient>
    <linearGradient id="tdkbCounter" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBE4BC"/><stop offset="1" stop-color="#F0CD98"/></linearGradient>
    <linearGradient id="tdkbCab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6D0AC"/><stop offset="1" stop-color="#84B590"/></linearGradient>
    <linearGradient id="tdkbFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAC08A"/><stop offset="1" stop-color="#DFAE6E"/></linearGradient>
    <linearGradient id="tdkbIsland" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FCE7C2"/><stop offset="1" stop-color="#F3D29E"/></linearGradient>
    <linearGradient id="tdkbSink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E9F6FA"/><stop offset="1" stop-color="#C3E2EB"/></linearGradient>
  </defs>
  <rect width="360" height="142" fill="url(#tdkbWall)"/>
  <rect width="360" height="140" fill="url(#tdkbTile)"/>
  <rect x="100" y="8" width="160" height="98" rx="12" fill="#FFFDF8" stroke="#E7CDA3" stroke-width="3"/>
  <rect x="108" y="16" width="144" height="82" rx="8" fill="url(#tdkbSky)"/>
  <circle cx="224" cy="36" r="11" fill="#FFE27A"/>
  <ellipse cx="140" cy="40" rx="16" ry="6" fill="#fff" opacity=".9"/><ellipse cx="154" cy="36" rx="11" ry="5" fill="#fff" opacity=".9"/>
  <ellipse cx="196" cy="56" rx="13" ry="5" fill="#fff" opacity=".8"/>
  <path d="M108 96 C130 74 152 88 170 80 C194 70 224 86 252 78 L252 98 L108 98 Z" fill="#B4DFA2"/>
  <path d="M108 98 C136 86 160 94 186 90 C212 86 236 94 252 90 L252 98 L108 98 Z" fill="#9BD08C"/>
  <path d="M180 16V98 M108 57H252" stroke="#FFFDF8" stroke-width="4.5"/>
  <rect x="126" y="102" width="22" height="14" rx="4" fill="#F08A6C"/>
  <path d="M137 102 C132 92 128 90 124 88 M137 102 C140 92 146 88 150 90 M137 102 C136 92 136 88 137 84" stroke="#66AE5D" stroke-width="3" fill="none" stroke-linecap="round"/>
  <g transform="rotate(-2 50 60)">
    <rect x="20" y="26" width="60" height="70" rx="6" fill="#FFF8EA" stroke="#D8AC74" stroke-width="4"/>
    <rect x="28" y="34" width="44" height="54" rx="3" fill="#FFE9C7"/>
    <circle cx="43" cy="56" r="8.5" fill="#FFAE4D"/><circle cx="56" cy="64" r="7.5" fill="#FF8B7B"/>
    <path d="M43 47 C45 43 49 42 52 42" stroke="#6DAF5A" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <path d="M34 78 C42 74 58 74 66 78" stroke="#E9C08E" stroke-width="2.5" fill="none" stroke-linecap="round"/>
  </g>
  <rect x="272" y="58" width="76" height="7" rx="3.5" fill="#D7A267"/>
  <rect x="279" y="36" width="16" height="23" rx="4" fill="#FF9D89"/><rect x="281" y="31" width="12" height="6" rx="2" fill="#E0B25E"/>
  <rect x="299" y="26" width="14" height="33" rx="4" fill="#7FC8DC"/><rect x="302" y="18" width="8" height="9" rx="2" fill="#5AA6BA"/>
  <rect x="319" y="40" width="20" height="19" rx="4" fill="#B8DD90"/><rect x="319" y="36" width="20" height="6" rx="3" fill="#8FBE66"/>
  <rect x="0" y="134" width="360" height="8" fill="#F2D5AA"/>
  <rect x="0" y="141" width="360" height="67" fill="url(#tdkbCounter)"/>
  <rect x="0" y="206" width="360" height="4" fill="#DDB77F"/>
  <rect x="0" y="210" width="360" height="46" fill="url(#tdkbCab)"/>
  <g stroke="#6E9E7B" stroke-width="2" fill="none" opacity=".55">
    <rect x="12" y="218" width="60" height="30" rx="5"/><rect x="80" y="218" width="60" height="30" rx="5"/><rect x="148" y="218" width="60" height="30" rx="5"/><rect x="216" y="218" width="58" height="30" rx="5"/><rect x="282" y="218" width="66" height="30" rx="5"/>
  </g>
  <g fill="#F4DD9E"><circle cx="66" cy="233" r="3"/><circle cx="134" cy="233" r="3"/><circle cx="202" cy="233" r="3"/><circle cx="268" cy="233" r="3"/><circle cx="342" cy="233" r="3"/></g>
  <rect x="170" y="213" width="30" height="22" rx="5" fill="#FFC4B5" stroke="#E89C8B" stroke-width="1.5"/>
  <path d="M180 213 V235 M190 213 V235" stroke="#FFDAD0" stroke-width="2"/>
  <rect x="0" y="254" width="360" height="176" fill="url(#tdkbFloor)"/>
  <g stroke="#C9965A" stroke-width="1.4" opacity=".5" fill="none">
    <path d="M0 286 H360 M0 318 H360 M0 350 H360 M0 382 H360 M0 414 H360"/>
    <path d="M58 254 V286 M150 286 V318 M40 318 V350 M112 350 V382 M212 382 V414 M302 350 V382 M252 318 V350 M66 382 V414"/>
  </g>
  <rect x="22" y="147" width="88" height="56" rx="10" fill="url(#tdkbSink)" stroke="#9AC6D2" stroke-width="2.5"/>
  <rect x="28" y="152" width="76" height="46" rx="8" fill="#BFE0EA"/>
  <circle cx="86" cy="186" r="4" fill="#9AC6D2"/>
  <path d="M68 149 V122 C68 106 92 102 98 114 L98 122" fill="none" stroke="#B6C2CB" stroke-width="6.5" stroke-linecap="round"/>
  <rect x="59" y="141" width="18" height="10" rx="4" fill="#B6C2CB"/>
  <circle cx="52" cy="147" r="3.5" fill="#CFD8DE"/>
  <rect x="95" y="176" width="13" height="22" rx="4" fill="#FFD45E" stroke="#D9AC33" stroke-width="1.4"/>
  <rect x="99" y="169" width="5" height="9" rx="2" fill="#B6C2CB"/><rect x="99" y="167" width="10" height="3.5" rx="1.7" fill="#B6C2CB"/>
  <rect x="282" y="148" width="68" height="54" rx="9" fill="#4D5560"/>
  <circle cx="301" cy="165" r="10.5" fill="none" stroke="#7A8490" stroke-width="3.2"/><circle cx="301" cy="165" r="4.5" fill="#7A8490"/>
  <circle cx="331" cy="165" r="10.5" fill="none" stroke="#7A8490" stroke-width="3.2"/><circle cx="331" cy="165" r="4.5" fill="#7A8490"/>
  <circle cx="301" cy="190" r="3.4" fill="#98A2AD"/><circle cx="331" cy="190" r="3.4" fill="#98A2AD"/>
  <ellipse cx="182" cy="410" rx="170" ry="14" fill="#7C5024" opacity=".16"/>
  <rect x="22" y="242" width="316" height="166" rx="20" fill="url(#tdkbIsland)" stroke="#E2BB85" stroke-width="3"/>
  <rect x="32" y="250" width="296" height="150" rx="15" fill="#FFF4DE" opacity=".5"/>
  <g transform="rotate(-2 252 322)">
    <rect x="178" y="264" width="150" height="122" rx="14" fill="#FFE3B8" stroke="#EFCB96" stroke-width="2.5"/>
    <rect x="186" y="272" width="134" height="106" rx="10" fill="none" stroke="#F6D7AB" stroke-width="2" stroke-dasharray="6 6"/>
  </g>
  <ellipse cx="44" cy="252" rx="14" ry="4" fill="#7C5024" opacity=".15"/>
  <rect x="33" y="243" width="22" height="14" rx="5" fill="#F08A6C"/>
  <path d="M44 244 C39 234 35 232 31 230 M44 244 C47 234 52 230 56 232 M44 244 C43 234 43 230 44 226" stroke="#66AE5D" stroke-width="3" fill="none" stroke-linecap="round"/>
</svg>`,

  store: `<svg viewBox="0 0 360 430" width="360" height="430" aria-hidden="true">
  <defs>
    <linearGradient id="tdsbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EAF6FF"/><stop offset="1" stop-color="#D9ECF9"/></linearGradient>
    <linearGradient id="tdsbShelf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#F2F9FF"/><stop offset="1" stop-color="#DDEDF9"/></linearGradient>
    <linearGradient id="tdsbFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CFE3F1"/><stop offset="1" stop-color="#B7D2E5"/></linearGradient>
  </defs>
  <rect width="360" height="430" fill="url(#tdsbWall)"/>
  <!-- awning -->
  <rect x="0" y="0" width="360" height="26" fill="#2F9A6C"/>
  <g>
    <path d="M0 26 h36 a18 18 0 0 1 -36 0 Z" fill="#2F9A6C"/><path d="M36 26 h36 a18 18 0 0 1 -36 0 Z" fill="#FFFFFF"/><path d="M72 26 h36 a18 18 0 0 1 -36 0 Z" fill="#2F9A6C"/><path d="M108 26 h36 a18 18 0 0 1 -36 0 Z" fill="#FFFFFF"/><path d="M144 26 h36 a18 18 0 0 1 -36 0 Z" fill="#2F9A6C"/><path d="M180 26 h36 a18 18 0 0 1 -36 0 Z" fill="#FFFFFF"/><path d="M216 26 h36 a18 18 0 0 1 -36 0 Z" fill="#2F9A6C"/><path d="M252 26 h36 a18 18 0 0 1 -36 0 Z" fill="#FFFFFF"/><path d="M288 26 h36 a18 18 0 0 1 -36 0 Z" fill="#2F9A6C"/><path d="M324 26 h36 a18 18 0 0 1 -36 0 Z" fill="#FFFFFF"/>
  </g>
  <!-- 24 sign -->
  <rect x="132" y="38" width="96" height="34" rx="10" fill="#FFFFFF" stroke="#2F9A6C" stroke-width="3"/>
  <text x="180" y="63" text-anchor="middle" font-size="22" font-weight="900" fill="#237A55" font-family="Arial, Helvetica, sans-serif">24</text>
  <circle cx="146" cy="55" r="4" fill="#FFC93C"/><circle cx="214" cy="55" r="4" fill="#FFC93C"/>
  <!-- shelf unit -->
  <rect x="12" y="82" width="336" height="322" rx="20" fill="url(#tdsbShelf)" stroke="#9CC7E2" stroke-width="3"/>
  <rect x="18" y="88" width="10" height="310" rx="5" fill="#C2DDEF" opacity=".9"/>
  <rect x="332" y="88" width="10" height="310" rx="5" fill="#C2DDEF" opacity=".9"/>
  <!-- shelf boards -->
  <rect x="22" y="199" width="316" height="10" rx="5" fill="#8FC3E0" stroke="#6FA8C9" stroke-width="1.5"/>
  <rect x="22" y="318" width="316" height="10" rx="5" fill="#8FC3E0" stroke="#6FA8C9" stroke-width="1.5"/>
  <rect x="22" y="383" width="316" height="10" rx="5" fill="#8FC3E0" stroke="#6FA8C9" stroke-width="1.5"/>
  <!-- price tags -->
  <g><rect x="36" y="188" width="26" height="12" rx="3" fill="#FFFDF5" stroke="#C9DCEB"/><circle cx="42" cy="194" r="2.4" fill="#FF8A6B"/><rect x="47" y="192" width="11" height="4" rx="2" fill="#D6E6F2"/>
     <rect x="160" y="188" width="26" height="12" rx="3" fill="#FFFDF5" stroke="#C9DCEB"/><circle cx="166" cy="194" r="2.4" fill="#58B368"/><rect x="171" y="192" width="11" height="4" rx="2" fill="#D6E6F2"/>
     <rect x="290" y="188" width="26" height="12" rx="3" fill="#FFFDF5" stroke="#C9DCEB"/><circle cx="296" cy="194" r="2.4" fill="#4BA3D3"/><rect x="301" y="192" width="11" height="4" rx="2" fill="#D6E6F2"/></g>
  <g><rect x="52" y="307" width="26" height="12" rx="3" fill="#FFFDF5" stroke="#C9DCEB"/><circle cx="58" cy="313" r="2.4" fill="#F2953A"/><rect x="63" y="311" width="11" height="4" rx="2" fill="#D6E6F2"/>
     <rect x="196" y="307" width="26" height="12" rx="3" fill="#FFFDF5" stroke="#C9DCEB"/><circle cx="202" cy="313" r="2.4" fill="#FF8A6B"/><rect x="207" y="311" width="11" height="4" rx="2" fill="#D6E6F2"/>
     <rect x="300" y="307" width="26" height="12" rx="3" fill="#FFFDF5" stroke="#C9DCEB"/><circle cx="306" cy="313" r="2.4" fill="#58B368"/><rect x="311" y="311" width="11" height="4" rx="2" fill="#D6E6F2"/></g>
  <!-- floor -->
  <rect x="0" y="406" width="360" height="24" fill="url(#tdsbFloor)"/>
  <g stroke="#A9C8DE" stroke-width="1.2" opacity=".7"><path d="M0 418 H360 M60 406 V418 M150 406 V418 M240 406 V418 M330 406 V418 M30 418 V430 M110 418 V430 M200 418 V430 M290 418 V430"/></g>
  <ellipse cx="180" cy="421" rx="166" ry="7" fill="#2C6A94" opacity=".12"/>
</svg>`,

  travel: `<svg viewBox="0 0 360 430" width="360" height="430" aria-hidden="true">
  <defs>
    <linearGradient id="tdtbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#EDF6FF"/><stop offset="1" stop-color="#DCEBF9"/></linearGradient>
    <linearGradient id="tdtbCase" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C3B0F0"/><stop offset="1" stop-color="#A68CE0"/></linearGradient>
    <linearGradient id="tdtbInner" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FBF8FF"/><stop offset="1" stop-color="#EEE6FF"/></linearGradient>
    <linearGradient id="tdtbSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A9DDF6"/><stop offset="1" stop-color="#E7F7FE"/></linearGradient>
  </defs>
  <rect width="360" height="430" fill="url(#tdtbWall)"/>
  <!-- window with sky + plane -->
  <rect x="24" y="12" width="150" height="58" rx="14" fill="#FFFFFF" stroke="#C9DDEF" stroke-width="3"/>
  <rect x="31" y="19" width="136" height="44" rx="9" fill="url(#tdtbSky)"/>
  <ellipse cx="60" cy="34" rx="15" ry="5.5" fill="#fff" opacity=".9"/><ellipse cx="72" cy="31" rx="10" ry="4.5" fill="#fff" opacity=".9"/>
  <path d="M118 38 l16 -5 l4 6 l-6 1 l-1 5 l-3 -4 l-10 2 l1 -3 Z" fill="#5C7FA8" opacity=".85"/>
  <!-- ticket sticking out at right -->
  <g transform="rotate(8 286 42)">
    <rect x="238" y="22" width="96" height="40" rx="7" fill="#FFFFFF" stroke="#7FB8E8" stroke-width="2.5"/>
    <path d="M262 22 V62" stroke="#BFDCF2" stroke-width="2" stroke-dasharray="4 4"/>
    <rect x="270" y="32" width="52" height="5" rx="2.5" fill="#BFDCF2"/><rect x="270" y="43" width="34" height="5" rx="2.5" fill="#DCEBF8"/>
    <circle cx="250" cy="42" r="7" fill="#FFD34D" stroke="#D9A021" stroke-width="1.5"/>
  </g>
  <!-- suitcase -->
  <path d="M134 94 C134 76 226 76 226 94" fill="none" stroke="#7E66C2" stroke-width="8" stroke-linecap="round"/>
  <rect x="16" y="92" width="328" height="316" rx="30" fill="url(#tdtbCase)" stroke="#7E66C2" stroke-width="4"/>
  <rect x="30" y="106" width="300" height="288" rx="22" fill="url(#tdtbInner)" stroke="#CDBBEF" stroke-width="2.5"/>
  <rect x="120" y="106" width="16" height="288" fill="#D9CCF5" opacity=".55"/>
  <rect x="224" y="106" width="16" height="288" fill="#D9CCF5" opacity=".55"/>
  <rect x="36" y="112" width="288" height="276" rx="17" fill="none" stroke="#B9A3EA" stroke-width="2" stroke-dasharray="6 6" opacity=".8"/>
  <!-- corner guards -->
  <path d="M16 122 C16 106 28 94 44 92 L52 92 C40 96 32 104 30 116 Z" fill="#8E76CC" opacity=".75"/>
  <path d="M344 122 C344 106 332 94 316 92 L308 92 C320 96 328 104 330 116 Z" fill="#8E76CC" opacity=".75"/>
  <path d="M16 378 C16 394 28 406 44 408 L52 408 C40 404 32 396 30 384 Z" fill="#8E76CC" opacity=".75"/>
  <path d="M344 378 C344 394 332 406 316 408 L308 408 C320 404 328 396 330 384 Z" fill="#8E76CC" opacity=".75"/>
  <!-- stamp labels -->
  <circle cx="70" cy="398" r="8" fill="#FFD34D" opacity=".8"/>
  <ellipse cx="180" cy="420" rx="168" ry="8" fill="#5A4A8C" opacity=".14"/>
</svg>`,

  verbs: `<svg viewBox="0 0 360 430" width="360" height="430" aria-hidden="true">
  <defs>
    <linearGradient id="tdvbWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF8EA"/><stop offset="1" stop-color="#FFEFD6"/></linearGradient>
    <linearGradient id="tdvbBoard" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFEFB"/><stop offset="1" stop-color="#FFF8E8"/></linearGradient>
  </defs>
  <rect width="360" height="430" fill="url(#tdvbWall)"/>
  <!-- bunting -->
  <path d="M0 22 Q 90 46 180 24 T 360 22" fill="none" stroke="#E7C48E" stroke-width="2"/>
  <g>
    <path d="M22 25 L40 28 L31 46 Z" fill="#FF9F68"/><path d="M56 30 L74 32 L65 50 Z" fill="#7FB8E8"/><path d="M92 32 L110 32 L101 50 Z" fill="#FFD34D"/><path d="M128 30 L146 28 L137 46 Z" fill="#8FD69C"/><path d="M200 28 L218 30 L209 48 Z" fill="#FF9FB0"/><path d="M236 30 L254 32 L245 50 Z" fill="#7FB8E8"/><path d="M272 29 L290 27 L281 45 Z" fill="#FFD34D"/><path d="M306 27 L324 24 L315 42 Z" fill="#FF9F68"/><path d="M338 24 L354 21 L346 39 Z" fill="#8FD69C"/>
  </g>
  <!-- clock (left) -->
  <circle cx="54" cy="74" r="23" fill="#FFFFFF" stroke="#4B6A8C" stroke-width="3"/>
  <circle cx="54" cy="74" r="17" fill="#F2F9FF"/>
  <path d="M54 74 V61 M54 74 L64 79" stroke="#4B6A8C" stroke-width="2.6" stroke-linecap="round"/>
  <circle cx="54" cy="74" r="2.6" fill="#E85D4A"/>
  <!-- calendar (right) -->
  <rect x="284" y="50" width="48" height="48" rx="7" fill="#FFFFFF" stroke="#D9756A" stroke-width="2.6"/>
  <path d="M284 62 H332" stroke="#D9756A" stroke-width="2.2"/>
  <rect x="284" y="50" width="48" height="12" rx="6" fill="#E85D4A"/>
  <g fill="#F0B9B2"><circle cx="296" cy="74" r="2.6"/><circle cx="306" cy="74" r="2.6"/><circle cx="316" cy="74" r="2.6"/><circle cx="296" cy="84" r="2.6"/><circle cx="306" cy="84" r="2.6"/></g>
  <circle cx="316" cy="84" r="3.4" fill="#58B368"/>
  <!-- board -->
  <rect x="18" y="104" width="324" height="306" rx="20" fill="url(#tdvbBoard)" stroke="#E9C48C" stroke-width="3"/>
  <g fill="#F1DDB9"><circle cx="40" cy="126" r="2"/><circle cx="180" cy="126" r="2"/><circle cx="320" cy="126" r="2"/><circle cx="40" cy="392" r="2"/><circle cx="180" cy="392" r="2"/><circle cx="320" cy="392" r="2"/></g>
  <!-- three shelves (rows) -->
  <rect x="32" y="202" width="296" height="10" rx="5" fill="#F5D9A8" stroke="#DDB77C" stroke-width="1.5"/>
  <rect x="32" y="318" width="296" height="10" rx="5" fill="#F5D9A8" stroke="#DDB77C" stroke-width="1.5"/>
  <rect x="32" y="382" width="296" height="10" rx="5" fill="#F5D9A8" stroke="#DDB77C" stroke-width="1.5"/>
  <ellipse cx="180" cy="421" rx="168" ry="7" fill="#8C6A3C" opacity=".14"/>
</svg>`,
};

export const TIDY_ICON = {
  // ---------- 상자(분류) 아이콘 12개 ----------
  cat_waste: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4 C25 7 27 18 16 28 C5 18 7 7 16 4 Z" fill="#5FBE72"/><path d="M16 9 V25 M16 14 L20 11 M16 18 L12 15" stroke="#DBF5DF" stroke-width="2" stroke-linecap="round" fill="none"/></svg>`,
  cat_tools: `<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke-linecap="round"><rect x="13.5" y="16" width="5" height="13" rx="2.5" fill="#8C5A2E"/><path d="M10 4 H22 C24 4 25 6 25 8 V14 C25 17 22 18 20 18 H12 C10 18 7 17 7 14 V8 C7 6 8 4 10 4 Z" fill="#F2A13C" stroke="#C97A1E" stroke-width="1.6"/><path d="M12 8 V14 M16 8 V14 M20 8 V14" stroke="#C97A1E" stroke-width="2"/></g></svg>`,
  cat_dishes: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.5" fill="#E3F4FC" stroke="#57A6D0" stroke-width="2"/><circle cx="16" cy="16" r="7.5" fill="#FFFFFF" stroke="#9ACDE8" stroke-width="1.6"/><circle cx="16" cy="16" r="3" fill="#BFE3F4"/></svg>`,
  cat_drinks: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 10 H24 L21 28 H11 Z" fill="#BFE6F7" stroke="#4B8FB5" stroke-width="1.8" stroke-linejoin="round"/><path d="M17 11 L22 3" stroke="#E85D4A" stroke-width="2.4" stroke-linecap="round"/><path d="M10.5 17 H21.5" stroke="#4B8FB5" stroke-width="1.6"/><circle cx="14" cy="22" r="1.5" fill="#fff"/><circle cx="18" cy="24" r="1.2" fill="#fff"/></svg>`,
  cat_snacks: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12.5" fill="#E0A962" stroke="#A66F38" stroke-width="1.8"/><circle cx="12" cy="12" r="1.9" fill="#6B4226"/><circle cx="20" cy="13" r="1.9" fill="#6B4226"/><circle cx="15" cy="20" r="1.9" fill="#6B4226"/><circle cx="21" cy="21" r="1.6" fill="#6B4226"/></svg>`,
  cat_ready: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 4 L28 26 C29 28 28 29 26 29 H6 C4 29 3 28 4 26 Z" fill="#FFFDF5" stroke="#B8B0A0" stroke-width="1.8" stroke-linejoin="round"/><rect x="11" y="20" width="10" height="9" rx="1.5" fill="#2E4630"/><circle cx="14" cy="14" r="1" fill="#C9C2B0"/><circle cx="18" cy="17" r="1" fill="#C9C2B0"/></svg>`,
  cat_summer: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="7" fill="#FFC93C" stroke="#E2A60E" stroke-width="1.8"/><g stroke="#F2953A" stroke-width="2.4" stroke-linecap="round"><path d="M16 2 V5 M16 27 V30 M2 16 H5 M27 16 H30 M6 6 L8.2 8.2 M23.8 23.8 L26 26 M26 6 L23.8 8.2 M8.2 23.8 L6 26"/></g></svg>`,
  cat_winter: `<svg viewBox="0 0 32 32" aria-hidden="true"><g stroke="#4BA3D3" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M16 3 V29 M5 9 L27 23 M27 9 L5 23"/><path d="M16 8 L13 5 M16 8 L19 5 M16 24 L13 27 M16 24 L19 27 M8 12 L7 16 M8 12 L12 11 M24 20 L25 16 M24 20 L20 21 M24 12 L25 16 M24 12 L20 11 M8 20 L7 16 M8 20 L12 21"/></g></svg>`,
  cat_essentials: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 13 L15 4 H26 V15 L17 27 Z" fill="#FFD9A3" stroke="#C98A3C" stroke-width="1.8" stroke-linejoin="round"/><circle cx="21" cy="10" r="2.2" fill="#fff" stroke="#C98A3C" stroke-width="1.6"/><path d="M11 16 l5 -5" stroke="#C98A3C" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  cat_past: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 16 A10 10 0 1 1 11 24" fill="none" stroke="#B06BD1" stroke-width="2.6" stroke-linecap="round"/><path d="M5 20 L11 24 L7 29" fill="none" stroke="#B06BD1" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 11 V16 L20 18" stroke="#8A4BB0" stroke-width="2.2" stroke-linecap="round" fill="none"/></svg>`,
  cat_present: `<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12" fill="#F2F9FF" stroke="#4BA3D3" stroke-width="2"/><path d="M16 9 V16 L21 19" stroke="#1F6690" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="16" cy="16" r="2" fill="#E85D4A"/></svg>`,
  cat_future: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8 4 H24 M8 28 H24" stroke="#E2A60E" stroke-width="2.6" stroke-linecap="round"/><path d="M10 5 C10 12 14 14 16 16 C18 14 22 12 22 5 Z" fill="#FFE79A" stroke="#E2A60E" stroke-width="1.8" stroke-linejoin="round"/><path d="M10 27 C10 20 14 18 16 16 C18 18 22 20 22 27 Z" fill="#FFC93C" stroke="#E2A60E" stroke-width="1.8" stroke-linejoin="round"/><path d="M13 25 C14 22 15 21 16 20" stroke="#E2A60E" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`,

  // ---------- 🍳 부엌 정리 · 1세트 ----------
  k1_banana: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M32 30 C22 36 12 46 8 55 C17 58 27 50 32 40 Z" fill="#FFD94F" stroke="#D9A300" stroke-width="1.6"/>
  <path d="M32 30 C42 36 52 46 56 55 C47 58 37 50 32 40 Z" fill="#FFE37A" stroke="#D9A300" stroke-width="1.6"/>
  <path d="M32 28 C30 40 29 50 32 57 C35 50 35 40 34 28 Z" fill="#F6C331" stroke="#D9A300" stroke-width="1.6"/>
  <path d="M10 55 C15 52 19 49 22 45 M54 55 C49 52 45 49 42 45" fill="none" stroke="#C89000" stroke-width="1.5"/>
  <rect x="29.5" y="20" width="6" height="11" rx="2.5" fill="#8B5A2B"/>
  <path d="M38 40 C40 43 42 46 44 48 M26 40 C24 43 22 46 20 48" fill="none" stroke="#E5B21F" stroke-width="1.4"/>
</g></svg>`,
  k1_orange: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M22 50 C10 42 12 26 26 22 C40 18 54 28 50 42 C46 54 30 56 24 47 C20 40 27 32 38 33" stroke="#FF9A2E" stroke-width="10"/>
  <path d="M22 50 C10 42 12 26 26 22 C40 18 54 28 50 42 C46 54 30 56 24 47 C20 40 27 32 38 33" stroke="#FFD9A3" stroke-width="3.2"/>
  <circle cx="45" cy="36" r="1.3" fill="#E27F12" stroke="none"/><circle cx="18" cy="33" r="1.3" fill="#E27F12" stroke="none"/><circle cx="34" cy="49" r="1.3" fill="#E27F12" stroke="none"/>
</g></svg>`,
  k1_onion: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 44 C14 24 32 10 52 14 C52 30 42 46 24 52 C17 53 12 50 10 44 Z" fill="#EAB45E" stroke="#C4872F" stroke-width="1.8"/>
  <path d="M17 43 C21 29 33 19 46 18 M22 47 C27 36 36 29 48 27 M14 39 C18 28 28 18 40 15" fill="none" stroke="#FBDD9C" stroke-width="2"/>
  <path d="M40 50 C46 44 52 42 58 42 C56 50 50 56 42 58 C38 56 38 53 40 50 Z" fill="#F3CA7C" stroke="#C4872F" stroke-width="1.8"/>
  <path d="M44 52 C48 48 52 46 55 45" fill="none" stroke="#FDE9BD" stroke-width="1.8"/>
</g></svg>`,
  k1_eggshell: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M38 12 L52 16 L56 26 L50 30 L46 24 L41 29 L36 22 Z" fill="#FFF8EC" stroke="#D6C3A8" stroke-width="1.7"/>
  <path d="M12 36 L18 33 L22 37 L27 32 L32 37 L37 32 L42 37 L47 33 L51 36 C50 48 42 56 31 56 C20 56 13 48 12 36 Z" fill="#FFF8EC" stroke="#D6C3A8" stroke-width="1.8"/>
  <path d="M17 40 C21 46 26 49 31 49 C36 49 41 46 45 40" fill="none" stroke="#EADBC3" stroke-width="2"/>
  <ellipse cx="31" cy="37" rx="15" ry="3.4" fill="#F0DFC3"/>
</g></svg>`,
  k1_knife: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-42 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <path d="M26 26 L56 21 C61 27 62 35 57 41 L26 38 Z" fill="#DCE5ED" stroke="#93A5B5" stroke-width="1.8"/>
  <path d="M30 30 L51 26" stroke="#FFFFFF" stroke-width="2" opacity=".85" fill="none"/>
  <rect x="5" y="26.5" width="22" height="11" rx="5" fill="#4B3A32"/>
  <circle cx="11.5" cy="32" r="1.7" fill="#CDBBA8"/><circle cx="19" cy="32" r="1.7" fill="#CDBBA8"/>
  <rect x="24" y="24.5" width="4.5" height="15" rx="2" fill="#8C99A6"/>
</g></svg>`,
  k1_scissors: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-38 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <path d="M30 34 L61 24 L31 37 Z" fill="#DCE5ED" stroke="#8FA2B3" stroke-width="1.5"/>
  <path d="M30 30 L61 40 L31 27 Z" fill="#C9D5DF" stroke="#8FA2B3" stroke-width="1.5"/>
  <path d="M31 32 L15 22" stroke="#E85D4A" stroke-width="5.5" fill="none"/>
  <path d="M31 32 L15 42" stroke="#E85D4A" stroke-width="5.5" fill="none"/>
  <ellipse cx="9" cy="17" rx="7" ry="5" transform="rotate(-35 9 17)" fill="none" stroke="#E85D4A" stroke-width="4.5"/>
  <ellipse cx="9" cy="47" rx="7" ry="5" transform="rotate(35 9 47)" fill="none" stroke="#E85D4A" stroke-width="4.5"/>
  <circle cx="31" cy="32" r="2.6" fill="#6D7C8A" stroke="none"/>
</g></svg>`,
  k1_peeler: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-18 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <rect x="28" y="30" width="8.5" height="29" rx="4.2" fill="#67BB5E" stroke="#43913C" stroke-width="1.6"/>
  <ellipse cx="32.2" cy="52" rx="1.8" ry="2.6" fill="#E9F5E7"/>
  <path d="M32.2 34 C32.2 26 22 24 20 15 M32.2 34 C32.2 26 42.4 24 44.4 15" fill="none" stroke="#9CAAB7" stroke-width="4.4"/>
  <rect x="12" y="10" width="40" height="10" rx="5" fill="#D6E0E9" stroke="#8FA2B3" stroke-width="1.7"/>
  <rect x="19" y="13.5" width="26" height="3" rx="1.5" fill="#5C6C7A"/>
</g></svg>`,
  k1_board: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-7 32 32)">
  <rect x="5" y="15" width="54" height="38" rx="9" fill="#D99E60" stroke="#A66F38" stroke-width="2"/>
  <rect x="9.5" y="19.5" width="45" height="29" rx="6" fill="#EFC088"/>
  <path d="M15 27 C25 25 39 29 50 27 M14 34 C24 32 40 36 51 34 M16 41 C26 39 38 43 49 41" fill="none" stroke="#DDA86A" stroke-width="1.6" stroke-linecap="round"/>
  <circle cx="49" cy="25.5" r="3" fill="#FFF4E2" stroke="#A66F38" stroke-width="1.3"/>
</g></svg>`,
  k1_bowl: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M7 25 C7 44 18 56 32 56 C46 56 57 44 57 25 Z" fill="#7CC6E6" stroke="#4791B8" stroke-width="1.9"/>
  <ellipse cx="32" cy="25" rx="25" ry="7.5" fill="#E3F4FC" stroke="#4791B8" stroke-width="1.9"/>
  <path d="M13 35 C17 45 24 50 32 51" fill="none" stroke="#B9E2F4" stroke-width="2.6"/>
  <ellipse cx="32" cy="25.5" rx="13" ry="3.6" fill="#CDEBF8"/>
</g></svg>`,
  k1_chopsticks: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-22 32 32)" stroke-linejoin="round">
  <path d="M4 19 L60 14 L60 18.5 L4 23 Z" fill="#C98A4B" stroke="#96622C" stroke-width="1.5"/>
  <path d="M4 28 L60 23 L60 27.5 L4 32 Z" fill="#E0A96E" stroke="#96622C" stroke-width="1.5"/>
  <path d="M11 18.5 L15 18.1 L15 22.4 L11 22.7 Z" fill="#7A4C25"/>
  <path d="M11 27.5 L15 27.1 L15 31.4 L11 31.7 Z" fill="#7A4C25"/>
  <path d="M50 15.1 L54 14.7 L54 19 L50 19.3 Z" fill="#7A4C25"/>
  <path d="M50 24.1 L54 23.7 L54 28 L50 28.3 Z" fill="#7A4C25"/>
</g></svg>`,
  k1_spoon: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(36 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <rect x="29" y="28" width="6.5" height="31" rx="3.2" fill="#CBD6E0" stroke="#8FA2B3" stroke-width="1.6"/>
  <ellipse cx="32.2" cy="17" rx="11.5" ry="14.5" fill="#DCE5ED" stroke="#8FA2B3" stroke-width="1.8"/>
  <ellipse cx="32.2" cy="18" rx="7.6" ry="10" fill="#C2CED9"/>
  <path d="M27 11 C28 8.5 30 7 33 7" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity=".9"/>
</g></svg>`,
  k1_mug: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M21 13 C19 10 23 8 21 4.5 M33 13 C31 10 35 8 33 4.5" fill="none" stroke="#C5D0DA" stroke-width="2.2" opacity=".9"/>
  <path d="M46 25 C57 25 57 43 46 43 L46 37.5 C52 37.5 52 30.5 46 30.5 Z" fill="#FF7A6B" stroke="#C24A3A" stroke-width="1.8"/>
  <path d="M11 20 L45 20 L42 51 C41.5 54.5 38 56 34 56 L22 56 C18 56 14.5 54.5 14 51 Z" fill="#FF8575" stroke="#C24A3A" stroke-width="1.9"/>
  <rect x="10" y="15" width="36" height="9" rx="4.5" fill="#FFB8AC" stroke="#C24A3A" stroke-width="1.8"/>
  <ellipse cx="28" cy="19.5" rx="14" ry="2.8" fill="#7C3B31"/>
  <path d="M28 44 C24 40 21.5 37.5 24 35 C26 33 28 34.5 28 36.5 C28 34.5 30 33 32 35 C34.5 37.5 32 40 28 44 Z" fill="#FFFFFF" opacity=".85"/>
</g></svg>`,

  // ---------- 🍳 부엌 정리 · 2세트 ----------
  k2_applecore: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M24 18 C16 18 12 25 12 34 C12 46 20 56 28 56 C31 56 33 54 34 54 C36 54 38 56 41 56 C48 56 52 46 52 36 C52 27 48 20 42 18 C38 17 36 19 34 19 C31 19 28 18 24 18 Z" fill="#FF6B5E" stroke="#C9432F" stroke-width="1.8"/>
  <path d="M34 14 C34 9 37 6 41 5" fill="none" stroke="#7A4A25" stroke-width="2.6"/>
  <path d="M37 9 C42 5 48 6 50 8 C47 13 41 14 37 12 Z" fill="#6DBE63" stroke="#3F8F3A" stroke-width="1.4"/>
  <path d="M22 24 C17 30 16 40 19 48 C21 53 24 55 26 55" fill="none" stroke="#FFC0B6" stroke-width="5" opacity=".8"/>
  <path d="M40 24 C46 30 47 42 44 50" fill="none" stroke="#FFC0B6" stroke-width="5" opacity=".8"/>
  <circle cx="31" cy="42" r="1.5" fill="#5A2B1E"/><circle cx="38" cy="47" r="1.4" fill="#5A2B1E"/>
</g></svg>`,
  k2_teabag: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M36 22 C42 16 46 12 50 10" fill="none" stroke="#C9A96A" stroke-width="2"/>
  <rect x="46" y="4" width="14" height="11" rx="2.5" fill="#E85D4A" stroke="#B23A2E" stroke-width="1.5" transform="rotate(12 53 9)"/>
  <path d="M20 20 L44 20 L46 52 C46 55 44 57 41 57 L23 57 C20 57 18 55 18 52 Z" fill="#F7EAD0" stroke="#C9A96A" stroke-width="1.8"/>
  <path d="M22 24 H42 L43 46 H21 Z" fill="#C69051" opacity=".85"/>
  <path d="M24 30 C28 27 34 33 40 30 M24 38 C28 35 34 41 40 38" fill="none" stroke="#9A6A2E" stroke-width="1.6" opacity=".8"/>
  <path d="M20 20 C24 16 40 16 44 20" fill="#FFF7E4" stroke="#C9A96A" stroke-width="1.6"/>
</g></svg>`,
  k2_fishbone: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">
  <path d="M12 24 C20 26 26 30 28 32 C26 34 20 38 12 40 C14 36 14 28 12 24 Z" fill="#DCE5ED" stroke="#8FA2B3" stroke-width="1.8"/>
  <circle cx="18" cy="31" r="2" fill="#5A6B7A"/>
  <path d="M28 32 H52" stroke="#B8C6D2" stroke-width="3.2"/>
  <path d="M36 32 C34 26 36 20 38 16 M40 32 C38 26 40 20 42 16 M42 32 C46 26 48 22 50 18 M36 32 C34 38 36 44 38 48 M40 32 C38 38 40 44 42 48 M42 32 C46 38 48 42 50 46" fill="none" stroke="#B8C6D2" stroke-width="2.4"/>
  <path d="M52 32 L60 24 L58 32 L60 40 Z" fill="#DCE5ED" stroke="#8FA2B3" stroke-width="1.8"/>
</g></svg>`,
  k2_coffee: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 34 C16 26 48 26 54 34 C52 48 44 56 32 56 C20 56 12 48 10 34 Z" fill="#F6ECD9" stroke="#C9A46E" stroke-width="1.9"/>
  <path d="M14 34 C20 28 44 28 50 34 C45 41 19 41 14 34 Z" fill="#7A4B2A"/>
  <circle cx="24" cy="34" r="1.2" fill="#4E2C16"/><circle cx="32" cy="36" r="1.2" fill="#4E2C16"/><circle cx="40" cy="33" r="1.2" fill="#4E2C16"/>
  <ellipse cx="24" cy="34" rx="5" ry="3.4" transform="rotate(-24 24 34)" fill="#5E361C" stroke="#3C2010" stroke-width="1.2"/>
  <path d="M24 31.4 C25 34 25 35 24 36.6" fill="none" stroke="#3C2010" stroke-width="1.1"/>
  <ellipse cx="44" cy="34" rx="4.4" ry="3" transform="rotate(28 44 34)" fill="#5E361C" stroke="#3C2010" stroke-width="1.2"/>
</g></svg>`,
  k2_whisk: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-16 32 32)" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path d="M32 40 C32 28 22 26 22 16 C22 8 28 4 32 4 C36 4 42 8 42 16 C42 26 32 28 32 40 Z" stroke="#B8C6D2" stroke-width="2.2"/>
  <path d="M32 40 C32 28 27 26 27 14 C27 8 30 4 32 4 C34 4 37 8 37 14 C37 26 32 28 32 40 Z" stroke="#D2DCE5" stroke-width="2"/>
  <path d="M32 40 C32 28 16 28 16 18 C16 10 24 4 32 4 C40 4 48 10 48 18 C48 28 32 28 32 40 Z" stroke="#9FB0BF" stroke-width="2"/>
  <rect x="28" y="40" width="8" height="20" rx="4" fill="#8FA2B3" stroke="#6E8091" stroke-width="1.6"/>
</g></svg>`,
  k2_ladle: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(30 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <rect x="29" y="3" width="6" height="38" rx="3" fill="#CBD6E0" stroke="#8FA2B3" stroke-width="1.6"/>
  <path d="M14 40 H50 C50 52 43 60 32 60 C21 60 14 52 14 40 Z" fill="#DCE5ED" stroke="#8FA2B3" stroke-width="1.9"/>
  <ellipse cx="32" cy="40" rx="18" ry="4.4" fill="#B8C7D3" stroke="#8FA2B3" stroke-width="1.4"/>
  <path d="M22 46 C25 52 29 54 32 54" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity=".85"/>
</g></svg>`,
  k2_spatula: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-24 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <rect x="29" y="26" width="6" height="33" rx="3" fill="#C98A4B" stroke="#96622C" stroke-width="1.6"/>
  <path d="M18 8 C18 5 20 4 22 4 H42 C44 4 46 5 46 8 V22 C46 26 44 28 40 28 H24 C20 28 18 26 18 22 Z" fill="#DCE5ED" stroke="#8FA2B3" stroke-width="1.9"/>
  <path d="M24 12 V22 M32 11 V23 M40 12 V22" stroke="#8FA2B3" stroke-width="2.4"/>
  <circle cx="32" cy="54" r="2" fill="#7A4C25"/>
</g></svg>`,
  k2_tongs: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">
  <path d="M32 10 C22 18 15 34 15 56" fill="none" stroke="#9FB0BF" stroke-width="6.5"/>
  <path d="M32 10 C42 18 49 34 49 56" fill="none" stroke="#CBD6E0" stroke-width="6.5"/>
  <circle cx="32" cy="10" r="5" fill="#8FA2B3" stroke="#6E8091" stroke-width="1.5"/>
  <path d="M11 54 L19 54 M45 54 L53 54" stroke="#6E8091" stroke-width="3"/>
  <circle cx="32" cy="10" r="1.8" fill="#E9F1F7"/>
</g></svg>`,
  k2_plate: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round">
  <circle cx="32" cy="32" r="26" fill="#FFFFFF" stroke="#9ACDE8" stroke-width="2"/>
  <circle cx="32" cy="32" r="19.5" fill="#F2FAFE" stroke="#B9DFF0" stroke-width="1.6"/>
  <circle cx="32" cy="32" r="11" fill="#FFFFFF" stroke="#CFE8F5" stroke-width="1.4"/>
  <path d="M12 24 C16 16 24 10 32 9" fill="none" stroke="#FFFFFF" stroke-width="2.6" opacity=".9"/>
</g></svg>`,
  k2_fork: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(18 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <path d="M22 32 C20 25 20 16 21 8 C21 5.5 24 5.5 24 8 V17 H27 V6 C27 3.5 30 3.5 30 6 V17 H33 V6 C33 3.5 36 3.5 36 6 V17 H39 V8 C39 5.5 42 5.5 42 8 C43 16 44 25 42 32 Z" fill="#DCE5ED" stroke="#8FA2B3" stroke-width="1.8"/>
  <rect x="29.5" y="31" width="5.5" height="28" rx="2.7" fill="#CBD6E0" stroke="#8FA2B3" stroke-width="1.6"/>
</g></svg>`,
  k2_wineglass: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M17 8 H47 C47 25 42 33 32 34 C22 33 17 25 17 8 Z" fill="#EDF8FE" stroke="#9ACDE8" stroke-width="2"/>
  <path d="M20 17 H44 C43 25 39 31 32 32 C25 31 21 25 20 17 Z" fill="#CE4B6B"/>
  <path d="M32 34 V52" stroke="#9ACDE8" stroke-width="2.8"/>
  <ellipse cx="32" cy="54" rx="12" ry="3.8" fill="#DDF0FA" stroke="#9ACDE8" stroke-width="2"/>
  <path d="M22 14 C22 18 23 22 25 25" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity=".9"/>
</g></svg>`,
  k2_cup: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M48 26 C59 26 59 44 48 44" fill="none" stroke="#D9A65B" stroke-width="5.5"/>
  <path d="M14 16 H46 L42 52 C41.5 56 39 58 35 58 H25 C21 58 18.5 56 18 52 Z" fill="#FFF4E0" stroke="#D9A65B" stroke-width="1.9"/>
  <ellipse cx="30" cy="16" rx="16" ry="4.4" fill="#FBE3BD" stroke="#D9A65B" stroke-width="1.8"/>
  <ellipse cx="30" cy="17" rx="12" ry="2.6" fill="#C98A4B"/>
  <path d="M18 30 H42" stroke="#EBD3AB" stroke-width="2"/>
</g></svg>`,

  // ---------- 🏪 편의점 진열 · 1세트 ----------
  s1_milk: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M18 22 L32 10 L46 22 Z" fill="#DCEEFB" stroke="#7FAED2" stroke-width="1.8"/>
  <rect x="18" y="22" width="28" height="36" rx="3.5" fill="#FFFFFF" stroke="#7FAED2" stroke-width="1.9"/>
  <path d="M18 38 H46 V46 H18 Z" fill="#6DB6E8"/>
  <path d="M32 41.5 C30 44 29.5 45.5 32 47.5 C34.5 45.5 34 44 32 41.5 Z" fill="#FFFFFF"/>
  <path d="M22 27 H42" stroke="#BFDCEE" stroke-width="2"/>
</g></svg>`,
  s1_bananamilk: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="27" y="6" width="10" height="9" rx="2.5" fill="#F2C14E" stroke="#C69324" stroke-width="1.6"/>
  <path d="M22 18 H42 C46 22 48 28 48 36 V52 C48 56 45 58 41 58 H23 C19 58 16 56 16 52 V36 C16 28 18 22 22 18 Z" fill="#FFE27A" stroke="#C69324" stroke-width="1.9"/>
  <rect x="16" y="34" width="32" height="14" fill="#FFF9E3" opacity=".9"/>
  <path d="M22 44 C26 36 38 34 44 40 C38 48 28 50 22 44 Z" fill="#FFD94F" stroke="#C69324" stroke-width="1.5"/>
  <path d="M22 34 H49" stroke="#E5C35A" stroke-width="1.4"/>
</g></svg>`,
  s1_cola: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="32" cy="14" rx="12" ry="4.4" fill="#D9DEE3" stroke="#8E9AA6" stroke-width="1.6"/>
  <path d="M20 15 V51 C20 55 25 58 32 58 C39 58 44 55 44 51 V15" fill="#E44B43" stroke="#A92C26" stroke-width="1.9"/>
  <path d="M20 27 C26 33 38 33 44 27 V36 C38 42 26 42 20 36 Z" fill="#FFFFFF" opacity=".92"/>
  <circle cx="27" cy="46" r="2" fill="#FFD34D"/><circle cx="37" cy="49" r="1.5" fill="#FFD34D"/>
  <path d="M24 18 V50" stroke="#FF9C96" stroke-width="2.4" opacity=".8"/>
</g></svg>`,
  s1_water: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="27" y="5" width="10" height="7" rx="2.5" fill="#5AA9E0" stroke="#3A7FB0" stroke-width="1.5"/>
  <path d="M27 12 H37 V17 C43 20 46 26 46 34 V51 C46 55 43 58 39 58 H25 C21 58 18 55 18 51 V34 C18 26 21 20 27 17 Z" fill="#D6F0FD" stroke="#6FB3DC" stroke-width="1.9"/>
  <path d="M18 36 H46 V48 H18 Z" fill="#7FC8EA" opacity=".9"/>
  <path d="M24 24 C22 30 22 38 24 46" fill="none" stroke="#FFFFFF" stroke-width="2.4" opacity=".9"/>
  <circle cx="36" cy="42" r="2" fill="#FFFFFF" opacity=".8"/>
</g></svg>`,
  s1_chips: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M16 12 H48 L52 50 C52 55 49 58 44 58 H20 C15 58 12 55 12 50 Z" fill="#FFC93C" stroke="#D9A021" stroke-width="1.9"/>
  <path d="M16 12 L20 16 L24 12 L28 16 L32 12 L36 16 L40 12 L44 16 L48 12" fill="none" stroke="#D9A021" stroke-width="1.6"/>
  <ellipse cx="26" cy="36" rx="9" ry="6" transform="rotate(-24 26 36)" fill="#FFE8A6" stroke="#D9A021" stroke-width="1.5"/>
  <ellipse cx="40" cy="44" rx="8" ry="5.4" transform="rotate(18 40 44)" fill="#FFE8A6" stroke="#D9A021" stroke-width="1.5"/>
  <circle cx="40" cy="28" r="5" fill="#FF8A5B" stroke="#C95A2E" stroke-width="1.4"/>
</g></svg>`,
  s1_chocopie: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <circle cx="32" cy="32" r="23" fill="#7E4A28" stroke="#4E2A14" stroke-width="2"/>
  <circle cx="32" cy="32" r="17" fill="#9A6036"/>
  <path d="M18 28 C24 22 40 22 46 28 M16 36 C24 30 40 30 48 36 M20 44 C26 39 38 39 44 44" fill="none" stroke="#C58B5A" stroke-width="2" opacity=".85"/>
  <path d="M50 24 C56 30 56 42 48 48 C52 40 52 32 50 24 Z" fill="#F7EBD9" stroke="#C9AE8C" stroke-width="1.4"/>
  <circle cx="24" cy="26" r="1.6" fill="#FFE9CF" opacity=".8"/>
</g></svg>`,
  s1_candy: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M20 32 L6 20 C10 28 10 36 6 44 Z" fill="#FFB8D0" stroke="#D9577E" stroke-width="1.7"/>
  <path d="M44 32 L58 20 C54 28 54 36 58 44 Z" fill="#FFB8D0" stroke="#D9577E" stroke-width="1.7"/>
  <ellipse cx="32" cy="32" rx="14" ry="11" fill="#FF8FB1" stroke="#D9577E" stroke-width="1.9"/>
  <path d="M22 27 C26 24 38 24 42 27 M22 37 C26 40 38 40 42 37" fill="none" stroke="#FFFFFF" stroke-width="2.2" opacity=".85"/>
  <ellipse cx="28" cy="29" rx="3" ry="2" fill="#FFFFFF" opacity=".6"/>
</g></svg>`,
  s1_cookie: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round">
  <path d="M32 9 C45 9 55 19 55 32 C55 45 45 55 32 55 C19 55 9 45 9 32 C9 26 11 21 15 17 C18 20 23 19 23 14 C23 11 25 9 27 9 Z" fill="#E0A962" stroke="#B07A35" stroke-width="1.9"/>
  <circle cx="24" cy="28" r="2.8" fill="#6B4226"/><circle cx="38" cy="24" r="2.5" fill="#6B4226"/><circle cx="40" cy="40" r="2.8" fill="#6B4226"/><circle cx="26" cy="42" r="2.4" fill="#6B4226"/><circle cx="33" cy="33" r="2" fill="#6B4226"/>
  <path d="M16 38 C20 46 28 50 36 50" fill="none" stroke="#F2C98F" stroke-width="2.2" opacity=".8"/>
</g></svg>`,
  s1_kimbap: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round">
  <circle cx="32" cy="32" r="24" fill="#2E4630" stroke="#1B2C1C" stroke-width="2"/>
  <circle cx="32" cy="32" r="19.5" fill="#FFFDF5" stroke="#D9D2BE" stroke-width="1.4"/>
  <rect x="29" y="14" width="6" height="12" rx="2" fill="#F0764B"/>
  <rect x="22" y="24" width="9" height="6" rx="2" fill="#69B356" transform="rotate(-20 26 27)"/>
  <rect x="34" y="24" width="9" height="6" rx="2" fill="#FFD34D" transform="rotate(18 38 27)"/>
  <rect x="27" y="36" width="10" height="6" rx="2" fill="#F2A7A0"/>
  <circle cx="22" cy="36" r="2.6" fill="#69B356"/><circle cx="42" cy="36" r="2.6" fill="#FFD34D"/>
</g></svg>`,
  s1_ramen: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M18 20 L22 46 C24 40 28 44 30 38 C32 44 36 40 38 46 C40 40 44 42 46 36 L48 20 Z" fill="#FFE27A" stroke="#D9A021" stroke-width="1.7"/>
  <path d="M14 22 H50 L44 54 C43.5 57 41 58 38 58 H26 C23 58 20.5 57 20 54 Z" fill="#FF6B5E" stroke="#C43F36" stroke-width="1.9"/>
  <ellipse cx="32" cy="22" rx="18" ry="4.6" fill="#FFF3D9" stroke="#C43F36" stroke-width="1.8"/>
  <path d="M18 34 H46" stroke="#FFD9D3" stroke-width="3"/>
  <path d="M26 56 V44 M38 56 V44" stroke="#FFB3AA" stroke-width="2" opacity=".8"/>
  <path d="M26 10 C24 7 27 5 25 2 M38 10 C36 7 39 5 37 2" fill="none" stroke="#C5D0DA" stroke-width="2" opacity=".9"/>
</g></svg>`,
  s1_riceball: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M32 8 L55 50 C56.5 53 55 56 51 56 H13 C9 56 7.5 53 9 50 Z" fill="#FFFDF5" stroke="#BFB7A3" stroke-width="1.9"/>
  <path d="M23 36 H41 V56 H23 Z" fill="#2E4630"/>
  <circle cx="32" cy="24" r="1.4" fill="#D9D2BE"/><circle cx="26" cy="30" r="1.2" fill="#D9D2BE"/><circle cx="38" cy="30" r="1.2" fill="#D9D2BE"/>
</g></svg>`,
  s1_hotbar: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M8 56 L56 8" stroke="#C99B5C" stroke-width="3.4"/>
  <rect x="22" y="12" width="26" height="42" rx="13" transform="rotate(45 35 33)" fill="#E8794B" stroke="#B8502A" stroke-width="1.9"/>
  <path d="M27 29 C30 32 34 36 37 39" stroke="#FFC09E" stroke-width="3" fill="none" opacity=".85"/>
  <path d="M18 44 L26 36 M20 47 L28 39" stroke="#FFE0C9" stroke-width="2" fill="none"/>
</g></svg>`,

  // ---------- 🏪 편의점 진열 · 2세트 ----------
  s2_oj: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M16 20 H48 L44 54 C43.5 57 41 59 38 59 H26 C23 59 20.5 57 20 54 Z" fill="#FFE6C4" stroke="#D9915B" stroke-width="1.9"/>
  <path d="M17.5 30 H46.5 L44 54 C43.5 57 41 59 38 59 H26 C23 59 20.5 57 20 54 Z" fill="#FFA62E"/>
  <path d="M24 14 L32 30" stroke="#E85D4A" stroke-width="3.4"/>
  <circle cx="44" cy="18" r="9" fill="#FFC93C" stroke="#E0A018" stroke-width="1.8"/>
  <path d="M44 18 V10 M44 18 L50 22 M44 18 L38 22 M44 18 L50 14 M44 18 L38 14" stroke="#FFF3C4" stroke-width="1.5"/>
  <path d="M48 28 L52 26 L56 34 L51 36 Z" fill="#FFC93C" stroke="#E0A018" stroke-width="1.4"/>
  <ellipse cx="32" cy="20" rx="16" ry="4.4" fill="#FFF1DA" stroke="#D9915B" stroke-width="1.8"/>
</g></svg>`,
  s2_icedcoffee: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M38 6 L32 26" stroke="#E85D4A" stroke-width="3.2"/>
  <path d="M14 22 H50 L45 54 C44.5 57 42 59 39 59 H25 C22 59 19.5 57 19 54 Z" fill="#F6E3C8" stroke="#C9A06B" stroke-width="1.9"/>
  <path d="M16 30 H48 L45 54 C44.5 57 42 59 39 59 H25 C22 59 19.5 57 19 54 Z" fill="#8A5A35"/>
  <rect x="22" y="34" width="9" height="9" rx="2" fill="#D9F0FB" opacity=".85" transform="rotate(-12 26 38)"/>
  <rect x="34" y="38" width="9" height="9" rx="2" fill="#D9F0FB" opacity=".85" transform="rotate(14 38 42)"/>
  <rect x="12" y="18" width="40" height="7" rx="3.5" fill="#FFFFFF" stroke="#C9A06B" stroke-width="1.8"/>
  <path d="M15 31 H49" stroke="#EBD3AB" stroke-width="1.6"/>
</g></svg>`,
  s2_greentea: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="27" y="5" width="10" height="7" rx="2.5" fill="#5B9E4B" stroke="#3D7A31" stroke-width="1.5"/>
  <path d="M27 12 H37 V17 C43 20 46 26 46 34 V51 C46 55 43 58 39 58 H25 C21 58 18 55 18 51 V34 C18 26 21 20 27 17 Z" fill="#BFE6A8" stroke="#5B9E4B" stroke-width="1.9"/>
  <path d="M18 36 H46 V48 H18 Z" fill="#FFFDF2" opacity=".9"/>
  <path d="M23 44 C28 36 38 36 42 40 C38 48 28 50 23 44 Z" fill="#7DBB6A" stroke="#3D7A31" stroke-width="1.5"/>
  <path d="M24 24 C22 30 22 38 24 46" fill="none" stroke="#FFFFFF" stroke-width="2.4" opacity=".8"/>
</g></svg>`,
  s2_sparkling: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="27" y="5" width="10" height="7" rx="2.5" fill="#4BA3D3" stroke="#1F6690" stroke-width="1.5"/>
  <path d="M27 12 H37 V17 C43 20 46 26 46 34 V51 C46 55 43 58 39 58 H25 C21 58 18 55 18 51 V34 C18 26 21 20 27 17 Z" fill="#E3F6FF" stroke="#4BA3D3" stroke-width="1.9"/>
  <path d="M18 38 H46 V50 H18 Z" fill="#9AD8F5" opacity=".8"/>
  <circle cx="26" cy="30" r="2.6" fill="#FFFFFF" stroke="#4BA3D3" stroke-width="1.2"/>
  <circle cx="36" cy="26" r="2" fill="#FFFFFF" stroke="#4BA3D3" stroke-width="1.2"/>
  <circle cx="32" cy="44" r="2.8" fill="#FFFFFF" stroke="#4BA3D3" stroke-width="1.2"/>
  <circle cx="40" cy="40" r="1.8" fill="#FFFFFF" stroke="#4BA3D3" stroke-width="1.2"/>
  <circle cx="25" cy="48" r="1.6" fill="#FFFFFF" stroke="#4BA3D3" stroke-width="1.2"/>
</g></svg>`,
  s2_jelly: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M14 22 H50 L45 54 C44.5 57 42 59 39 59 H25 C22 59 19.5 57 19 54 Z" fill="#FFE9F0" stroke="#E88FB0" stroke-width="1.9"/>
  <path d="M16 26 C16 18 24 12 32 12 C40 12 48 18 48 26 Z" fill="#FF7FA8" stroke="#D9577E" stroke-width="1.8"/>
  <ellipse cx="32" cy="26" rx="16" ry="4" fill="#FFB3CB" stroke="#D9577E" stroke-width="1.6"/>
  <path d="M22 36 C26 42 38 42 42 36" fill="none" stroke="#FFC4D6" stroke-width="2.2"/>
  <circle cx="30" cy="36" r="2.6" fill="#FFD34D"/><circle cx="37" cy="46" r="2.2" fill="#FFD34D"/>
  <path d="M22 20 C23 16 26 14 29 13" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".8"/>
</g></svg>`,
  s2_chocolate: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-10 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <rect x="16" y="8" width="32" height="48" rx="4" fill="#6B3F22" stroke="#452510" stroke-width="1.9"/>
  <path d="M16 24 H48 M16 40 H48 M27 8 V40 M37 8 V40" stroke="#452510" stroke-width="1.6"/>
  <rect x="16" y="6" width="32" height="8" rx="3" fill="#8A5632" stroke="#452510" stroke-width="1.4"/>
  <path d="M14 42 H50 L48 56 C47.5 58 45.5 59 43 59 H21 C18.5 59 16.5 58 16 56 Z" fill="#EDE3F7" stroke="#B9A6CC" stroke-width="1.7"/>
  <path d="M22 48 H42" stroke="#B9A6CC" stroke-width="2"/>
</g></svg>`,
  s2_popcorn: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <circle cx="22" cy="18" r="7" fill="#FFF3D6" stroke="#D9B36A" stroke-width="1.6"/>
  <circle cx="33" cy="13" r="8" fill="#FFF8E4" stroke="#D9B36A" stroke-width="1.6"/>
  <circle cx="44" cy="18" r="7" fill="#FFF3D6" stroke="#D9B36A" stroke-width="1.6"/>
  <circle cx="28" cy="24" r="6" fill="#FFF8E4" stroke="#D9B36A" stroke-width="1.6"/>
  <circle cx="39" cy="24" r="6" fill="#FFF3D6" stroke="#D9B36A" stroke-width="1.6"/>
  <path d="M14 26 H50 L45 56 H19 Z" fill="#FFFFFF" stroke="#E85D4A" stroke-width="1.9"/>
  <path d="M18 26 L22 56 M26 26 L28 56 M36 26 L36 56 M46 26 L42 56" stroke="#E85D4A" stroke-width="4"/>
</g></svg>`,
  s2_crackers: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="10" y="24" width="38" height="30" rx="5" transform="rotate(-8 29 39)" fill="#EBC98D" stroke="#B98B45" stroke-width="1.9"/>
  <rect x="18" y="10" width="38" height="30" rx="5" transform="rotate(6 37 25)" fill="#F4DCA8" stroke="#B98B45" stroke-width="1.9"/>
  <g fill="#B98B45"><circle cx="28" cy="19" r="1.6"/><circle cx="37" cy="17" r="1.6"/><circle cx="46" cy="20" r="1.6"/><circle cx="30" cy="28" r="1.6"/><circle cx="40" cy="27" r="1.6"/><circle cx="48" cy="30" r="1.6"/></g>
  <g fill="#B98B45" opacity=".8"><circle cx="20" cy="38" r="1.5"/><circle cx="30" cy="40" r="1.5"/><circle cx="40" cy="36" r="1.5"/></g>
</g></svg>`,
  s2_sandwich: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M8 52 L56 52 L32 12 Z" fill="#F7E3B0" stroke="#C9A05B" stroke-width="2"/>
  <path d="M15 44 L49 44" stroke="#69B356" stroke-width="4" stroke-linecap="round"/>
  <path d="M17 38 L47 38" stroke="#F0764B" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M20 31 L44 31" stroke="#FFD34D" stroke-width="3.4" stroke-linecap="round"/>
  <path d="M24 24 L40 24" stroke="#F7E3B0" stroke-width="3.4"/>
  <path d="M32 13 L32 52" stroke="#D9B877" stroke-width="1.2" opacity=".4"/>
</g></svg>`,
  s2_bento: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round">
  <rect x="6" y="16" width="52" height="36" rx="7" fill="#E85D4A" stroke="#B23A2E" stroke-width="2"/>
  <rect x="11" y="20" width="42" height="28" rx="4" fill="#2F2A25"/>
  <ellipse cx="22" cy="29" rx="8" ry="6" fill="#FFFDF5"/>
  <circle cx="22" cy="40" r="4.5" fill="#E85D4A"/><circle cx="22" cy="40" r="2" fill="#FFD34D"/>
  <rect x="31" y="23" width="9" height="9" rx="2" fill="#FFD34D"/>
  <rect x="42" y="23" width="9" height="10" rx="2" fill="#69B356"/>
  <rect x="31" y="35" width="20" height="10" rx="2" fill="#F2A7A0"/>
  <path d="M34 40 H48" stroke="#D9756A" stroke-width="1.6"/>
</g></svg>`,
  s2_tteokbokki: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M15 22 H49 L44 54 C43.5 57 41 59 38 59 H26 C23 59 20.5 57 20 54 Z" fill="#FFF0E0" stroke="#D9A65B" stroke-width="1.9"/>
  <ellipse cx="32" cy="22" rx="17" ry="4.6" fill="#E44B43" stroke="#A92C26" stroke-width="1.8"/>
  <ellipse cx="26" cy="21" rx="5" ry="3" fill="#FFF8EC" stroke="#D9A65B" stroke-width="1.2"/>
  <ellipse cx="36" cy="23" rx="5" ry="3" fill="#FFF8EC" stroke="#D9A65B" stroke-width="1.2"/>
  <ellipse cx="31" cy="19" rx="4" ry="2.4" fill="#FFE0C9" stroke="#D9756A" stroke-width="1.2"/>
  <circle cx="40" cy="18" r="1.4" fill="#69B356"/><circle cx="22" cy="19" r="1.4" fill="#69B356"/>
  <path d="M18 38 H46" stroke="#E85D4A" stroke-width="3"/>
  <path d="M25 10 C23 7 26 5 24 2 M39 10 C37 7 40 5 38 2" fill="none" stroke="#C5D0DA" stroke-width="2" opacity=".9"/>
</g></svg>`,
  s2_sausage: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M6 58 L58 6" stroke="#C99B5C" stroke-width="3.4"/>
  <rect x="17" y="20" width="30" height="24" rx="12" transform="rotate(-45 32 32)" fill="#E8794B" stroke="#B8502A" stroke-width="1.9"/>
  <path d="M20 40 C24 36 28 32 32 28" stroke="#FFC09E" stroke-width="3" fill="none" opacity=".85"/>
  <path d="M36 22 L40 26 M40 18 L44 22 M32 26 L36 30" stroke="#FFD34D" stroke-width="2.4" fill="none"/>
  <rect x="42" y="10" width="12" height="10" rx="3" transform="rotate(-45 48 15)" fill="#FFF8E4" stroke="#C99B5C" stroke-width="1.5"/>
</g></svg>`,

  // ---------- 🧳 여행 가방 · 1세트 ----------
  t1_tshirt: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M22 11 L9 20 L14 31 L20 28 V56 H44 V28 L50 31 L55 20 L42 11 C40 17 36 20 32 20 C28 20 24 17 22 11 Z" fill="#7FB8E8" stroke="#4E86BE" stroke-width="1.9"/>
  <path d="M22 11 C24 17 28 20 32 20 C36 20 40 17 42 11" fill="none" stroke="#4E86BE" stroke-width="2"/>
  <path d="M26 40 H38" stroke="#BFE0FA" stroke-width="2.4"/>
</g></svg>`,
  t1_shorts: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M16 14 H48 L53 48 L39 53 L32 31 L25 53 L11 48 Z" fill="#FFB25B" stroke="#D9822A" stroke-width="1.9"/>
  <path d="M16 20 H48" stroke="#D9822A" stroke-width="2.2"/>
  <path d="M32 22 V31" stroke="#D9822A" stroke-width="2" stroke-linecap="round"/>
</g></svg>`,
  t1_cap: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M14 35 C14 21 23 12 32 12 C41 12 50 21 50 35 Z" fill="#FFF0D6" stroke="#D9A95B" stroke-width="1.9"/>
  <path d="M27 15 C26 22 26 28 27 34 M37 15 C38 22 38 28 37 34" fill="none" stroke="#D9A95B" stroke-width="1.5" opacity=".8"/>
  <path d="M10 36 C28 29 46 31 60 43 C46 47 22 46 10 36 Z" fill="#FFD27D" stroke="#D9A95B" stroke-width="1.9"/>
  <circle cx="32" cy="12" r="3.4" fill="#E85D4A" stroke="#B23A2E" stroke-width="1.4"/>
</g></svg>`,
  t1_sunglasses: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M6 26 L14 26 M50 26 L58 26" stroke="#1E2B3C" stroke-width="4"/>
  <rect x="8" y="22" width="21" height="15" rx="7" fill="#3B4B63" stroke="#1E2B3C" stroke-width="2"/>
  <rect x="35" y="22" width="21" height="15" rx="7" fill="#3B4B63" stroke="#1E2B3C" stroke-width="2"/>
  <path d="M29 27 C31 24 33 24 35 27" fill="none" stroke="#1E2B3C" stroke-width="2.4"/>
  <path d="M12 27 C14 25 18 25 21 27" fill="none" stroke="#9AD3F0" stroke-width="2.2" opacity=".85"/>
  <path d="M39 27 C41 25 45 25 48 27" fill="none" stroke="#9AD3F0" stroke-width="2.2" opacity=".85"/>
</g></svg>`,
  t1_coat: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M24 9 L10 21 L14 40 L20 38 L18 58 H46 L44 38 L50 40 L54 21 L40 9 L32 18 Z" fill="#B9895E" stroke="#7E5734" stroke-width="1.9"/>
  <path d="M24 9 L32 22 L40 9 M32 22 V56" fill="none" stroke="#7E5734" stroke-width="1.8"/>
  <circle cx="36" cy="30" r="1.6" fill="#F2D7B0"/><circle cx="36" cy="38" r="1.6" fill="#F2D7B0"/><circle cx="36" cy="46" r="1.6" fill="#F2D7B0"/>
  <path d="M12 26 L19 37 M52 26 L45 37" stroke="#7E5734" stroke-width="1.6" fill="none"/>
</g></svg>`,
  t1_scarf: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M36 28 L48 26 L47 55 C43 58 37 55 37 50 Z" fill="#E85D4A" stroke="#B23A2E" stroke-width="1.9"/>
  <path d="M12 18 C22 11 40 11 52 18 L47 31 C38 26 26 26 17 31 Z" fill="#F27463" stroke="#B23A2E" stroke-width="1.9"/>
  <path d="M20 22 L24 28 M30 20 L32 27 M40 20 L42 27" stroke="#FFD9D0" stroke-width="2.4" fill="none"/>
  <path d="M38 38 H47 M38 44 H47 M38 50 H47" stroke="#FFD9D0" stroke-width="2.2"/>
</g></svg>`,
  t1_gloves: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <g transform="rotate(-12 22 32)">
    <path d="M12 22 C12 16 15 14 17 16 L18 26 L19 12 C19 9 23 9 23 12 L23 25 L24 11 C24 8 28 8 28 11 L28 25 L29 14 C29 11 33 11 33 14 L33 28 C33 40 30 50 26 54 H16 C13 48 12 36 12 22 Z" fill="#7A9BE0" stroke="#4E6CB8" stroke-width="1.8"/>
    <rect x="14" y="46" width="14" height="8" rx="3" fill="#BFD0F5" stroke="#4E6CB8" stroke-width="1.4"/>
  </g>
  <g transform="rotate(14 44 32)">
    <path d="M34 24 C34 18 37 16 39 18 L40 28 L41 14 C41 11 45 11 45 14 L45 27 L46 13 C46 10 50 10 50 13 L50 27 L51 16 C51 13 55 13 55 16 L55 30 C55 42 52 52 48 56 H38 C35 50 34 38 34 24 Z" fill="#FF9FB0" stroke="#D96B80" stroke-width="1.8"/>
    <rect x="36" y="48" width="14" height="8" rx="3" fill="#FFD3DC" stroke="#D96B80" stroke-width="1.4"/>
  </g>
</g></svg>`,
  t1_beanie: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <circle cx="32" cy="8" r="6" fill="#FFF0D6" stroke="#D9A95B" stroke-width="1.7"/>
  <path d="M12 42 C12 23 22 13 32 13 C42 13 52 23 52 42 Z" fill="#58B368" stroke="#2C7A3E" stroke-width="1.9"/>
  <path d="M24 15 C23 24 23 32 24 40 M40 15 C41 24 41 32 40 40" fill="none" stroke="#2C7A3E" stroke-width="1.5" opacity=".6"/>
  <rect x="9" y="40" width="46" height="12" rx="6" fill="#8FD69C" stroke="#2C7A3E" stroke-width="1.9"/>
  <path d="M18 42 V50 M26 42 V50 M34 42 V50 M42 42 V50 M48 42 V50" stroke="#2C7A3E" stroke-width="1.6" opacity=".6"/>
</g></svg>`,
  t1_passport: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="14" y="8" width="36" height="48" rx="5" fill="#2E5C9A" stroke="#1D3B66" stroke-width="2"/>
  <path d="M20 8 V56" stroke="#1D3B66" stroke-width="1.8" opacity=".7"/>
  <circle cx="35" cy="27" r="9" fill="none" stroke="#F2C14E" stroke-width="2"/>
  <ellipse cx="35" cy="27" rx="4" ry="9" fill="none" stroke="#F2C14E" stroke-width="1.5"/>
  <path d="M26 27 H44 M27.5 22 H42.5 M27.5 32 H42.5" stroke="#F2C14E" stroke-width="1.4" fill="none"/>
  <path d="M28 42 H42 M28 47 H38" stroke="#F2C14E" stroke-width="2.2"/>
</g></svg>`,
  t1_charger: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="16" y="12" width="22" height="19" rx="5" fill="#FFFFFF" stroke="#8FA2B3" stroke-width="1.9"/>
  <rect x="21" y="6" width="4" height="8" rx="1.5" fill="#8FA2B3"/><rect x="29" y="6" width="4" height="8" rx="1.5" fill="#8FA2B3"/>
  <path d="M27 31 C27 40 36 40 36 46 C36 50 42 52 46 50" fill="none" stroke="#5A6B7A" stroke-width="3.4"/>
  <rect x="44" y="44" width="12" height="12" rx="4" fill="#8FA2B3" stroke="#5A6B7A" stroke-width="1.6"/>
  <path d="M49 47 V53" stroke="#FFFFFF" stroke-width="2"/>
</g></svg>`,
  t1_toothbrush: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g transform="rotate(-28 32 32)" stroke-linejoin="round" stroke-linecap="round">
  <rect x="20" y="28" width="42" height="8" rx="4" fill="#6DB6E8" stroke="#4E86BE" stroke-width="1.8"/>
  <rect x="4" y="25" width="20" height="14" rx="6" fill="#FFFFFF" stroke="#4E86BE" stroke-width="1.8"/>
  <path d="M8 22 V25 M13 22 V25 M18 22 V25 M8 39 V42 M13 39 V42 M18 39 V42" stroke="#4E86BE" stroke-width="2.2"/>
  <path d="M28 28 C30 23 36 22 40 25 C37 28 33 30 28 28 Z" fill="#8FD69C" stroke="#4E9A5B" stroke-width="1.4"/>
</g></svg>`,
  t1_umbrella: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M32 6 V10" stroke="#7A5C3E" stroke-width="3"/>
  <path d="M7 35 C7 16 20 8 32 8 C44 8 57 16 57 35 C52 30 46 30 42 35 C39 30 25 30 22 35 C18 30 12 30 7 35 Z" fill="#E85D4A" stroke="#B23A2E" stroke-width="1.9"/>
  <path d="M32 10 C25 18 22 26 22 35 M32 10 C39 18 42 26 42 35 M32 10 V35" fill="none" stroke="#B23A2E" stroke-width="1.5" opacity=".7"/>
  <path d="M32 35 V53 C32 60 23 60 23 54" fill="none" stroke="#7A5C3E" stroke-width="3.2"/>
</g></svg>`,

  // ---------- 🧳 여행 가방 · 2세트 ----------
  t2_swimsuit: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M22 10 C26 14 38 14 42 10 C47 17 46 25 41 29 C44 37 44 47 40 56 C36 59 28 59 24 56 C20 47 20 37 23 29 C18 25 17 17 22 10 Z" fill="#4BA3D3" stroke="#1F6690" stroke-width="1.9"/>
  <path d="M25 29 C29 32 35 32 39 29" fill="none" stroke="#BFE6F7" stroke-width="2.4"/>
  <path d="M24 44 C29 48 35 48 40 44" fill="none" stroke="#BFE6F7" stroke-width="2.4"/>
  <circle cx="32" cy="37" r="2.4" fill="#FFD34D"/>
</g></svg>`,
  t2_sandals: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <g transform="rotate(-16 24 34)">
    <ellipse cx="24" cy="36" rx="12" ry="22" fill="#F2C14E" stroke="#C69324" stroke-width="1.9"/>
    <path d="M15 28 C20 25 28 25 33 28 M14 38 C20 35 28 35 34 38 M22 14 V58" fill="none" stroke="#C69324" stroke-width="2.2"/>
  </g>
  <g transform="rotate(14 42 34)">
    <ellipse cx="42" cy="36" rx="12" ry="22" fill="#FF9FB0" stroke="#D96B80" stroke-width="1.9"/>
    <path d="M33 28 C38 25 46 25 51 28 M32 38 C38 35 46 35 52 38 M40 14 V58" fill="none" stroke="#D96B80" stroke-width="2.2"/>
  </g>
</g></svg>`,
  t2_tanktop: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M22 10 L15 16 C13 22 13 28 15 33 L19 33 V56 H45 V33 L49 33 C51 28 51 22 49 16 L42 10 C40 16 36 20 32 20 C28 20 24 16 22 10 Z" fill="#FF9FB0" stroke="#D96B80" stroke-width="1.9"/>
  <path d="M20 42 H44" stroke="#FFD3DC" stroke-width="2.6"/>
</g></svg>`,
  t2_linen: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M22 12 L11 22 L15 34 L20 31 V56 H44 V31 L49 34 L53 22 L42 12 L32 20 Z" fill="#F4EBD3" stroke="#C9B98A" stroke-width="1.9"/>
  <path d="M22 12 L32 20 L42 12" fill="none" stroke="#C9B98A" stroke-width="2"/>
  <path d="M32 20 V56" stroke="#C9B98A" stroke-width="1.6"/>
  <circle cx="32" cy="28" r="1.5" fill="#C9B98A"/><circle cx="32" cy="36" r="1.5" fill="#C9B98A"/><circle cx="32" cy="44" r="1.5" fill="#C9B98A"/>
  <rect x="36" y="26" width="7" height="8" rx="1.5" fill="none" stroke="#C9B98A" stroke-width="1.4"/>
</g></svg>`,
  t2_padded: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M24 9 L9 21 L13 42 L19 40 L17 58 H47 L45 40 L51 42 L55 21 L40 9 L32 18 Z" fill="#3F6FB5" stroke="#26497C" stroke-width="1.9"/>
  <path d="M24 9 L32 20 L40 9 M32 20 V56" fill="none" stroke="#26497C" stroke-width="1.8"/>
  <path d="M11 26 H54 M12 34 H53 M12 42 H53 M14 50 H50" stroke="#8FB3E6" stroke-width="1.8" fill="none" opacity=".8"/>
</g></svg>`,
  t2_sweater: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M22 11 L8 23 L12 45 L18 43 V56 H46 V43 L52 45 L56 23 L42 11 C40 17 36 20 32 20 C28 20 24 17 22 11 Z" fill="#D99A5B" stroke="#A66F38" stroke-width="1.9"/>
  <path d="M18 36 L22 32 L26 36 L30 32 L34 36 L38 32 L42 36 L46 32" fill="none" stroke="#FFE0BD" stroke-width="2.2"/>
  <path d="M20 44 L24 40 L28 44 L32 40 L36 44 L40 40 L44 44" fill="none" stroke="#FFE0BD" stroke-width="2" opacity=".8"/>
  <path d="M22 11 C24 17 28 20 32 20 C36 20 40 17 42 11" fill="none" stroke="#A66F38" stroke-width="2.2"/>
</g></svg>`,
  t2_earmuffs: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 42 C10 18 54 18 54 42" fill="none" stroke="#7A9BE0" stroke-width="6.5"/>
  <circle cx="11" cy="43" r="10" fill="#FF9FB0" stroke="#D96B80" stroke-width="1.9"/>
  <circle cx="53" cy="43" r="10" fill="#FF9FB0" stroke="#D96B80" stroke-width="1.9"/>
  <circle cx="11" cy="43" r="4.5" fill="#FFD3DC"/><circle cx="53" cy="43" r="4.5" fill="#FFD3DC"/>
</g></svg>`,
  t2_thermalsocks: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M14 10 H28 V38 C28 44 44 44 46 50 C46 56 38 56 32 54 C22 52 14 48 14 38 Z" fill="#F2953A" stroke="#C46A18" stroke-width="1.9"/>
  <path d="M14 16 H28 M14 22 H28" stroke="#FFF3E0" stroke-width="2.6"/>
  <path d="M38 10 H52 V38 C52 44 60 46 60 52 C60 58 54 58 50 56" fill="#FFC07E" stroke="#C46A18" stroke-width="1.7" opacity=".9" transform="translate(-2 2)"/>
  <path d="M24 36 C28 42 36 44 42 46" fill="none" stroke="#FFD9B5" stroke-width="2.4"/>
</g></svg>`,
  t2_powerbank: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="18" y="10" width="28" height="44" rx="7" fill="#4B5563" stroke="#2A313B" stroke-width="2"/>
  <rect x="24" y="26" width="16" height="16" rx="3" fill="#FDE68A" stroke="#D9A021" stroke-width="1.4"/>
  <path d="M33 28 L29.5 35 H32.5 L31 41 L35 33.5 H32 Z" fill="#E8794B"/>
  <circle cx="25" cy="18" r="2" fill="#9AE6A8"/><circle cx="31" cy="18" r="2" fill="#9AE6A8"/><circle cx="37" cy="18" r="2" fill="#6B7684"/>
  <rect x="28" y="54" width="8" height="4" rx="2" fill="#2A313B"/>
</g></svg>`,
  t2_ticket: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="6" y="18" width="52" height="28" rx="5" fill="#FFFFFF" stroke="#6DB6E8" stroke-width="2"/>
  <path d="M22 18 V46" stroke="#BFDCF2" stroke-width="2" stroke-dasharray="4 4"/>
  <circle cx="14" cy="32" r="5" fill="#FFD34D" stroke="#D9A021" stroke-width="1.4"/>
  <path d="M28 27 H50 M28 33 H44 M28 39 H38" stroke="#BFDCF2" stroke-width="2.4"/>
  <path d="M40 22 l9 -2 l1 3 l-3 0.6 l-0.4 2.6 l-1.6 -2 l-5 1 Z" fill="#5C7FA8" transform="translate(2 14)"/>
</g></svg>`,
  t2_camera: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="24" y="14" width="16" height="9" rx="3" fill="#4B5563" stroke="#2A313B" stroke-width="1.8"/>
  <rect x="8" y="21" width="48" height="30" rx="7" fill="#4B5563" stroke="#2A313B" stroke-width="2"/>
  <circle cx="32" cy="36" r="11" fill="#8FA2B3" stroke="#2A313B" stroke-width="1.8"/>
  <circle cx="32" cy="36" r="6.5" fill="#2A313B"/>
  <circle cx="29" cy="33" r="2" fill="#DCE5ED" opacity=".85"/>
  <circle cx="47" cy="28" r="2.4" fill="#FFD34D"/>
  <rect x="12" y="26" width="6" height="4" rx="1.5" fill="#9FB0BF"/>
</g></svg>`,
  t2_neckpillow: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round" fill="none">
  <path d="M30 52 C18 52 10 44 10 34 C10 21 20 12 32 12 C44 12 54 21 54 34 C54 44 46 52 34 52" stroke="#6FA8DC" stroke-width="13"/>
  <path d="M30 52 C18 52 10 44 10 34 C10 21 20 12 32 12 C44 12 54 21 54 34 C54 44 46 52 34 52" stroke="#A9D3F5" stroke-width="6"/>
  <circle cx="30" cy="52" r="6.5" fill="#6FA8DC"/><circle cx="34" cy="52" r="6.5" fill="#6FA8DC"/>
  <circle cx="30" cy="52" r="6.5" fill="#A9D3F5"/><circle cx="34" cy="52" r="6.5" fill="#A9D3F5"/>
</g></svg>`,

  // ---------- ⏰ 동사 시제 카드 아이콘 15개 ----------
  v_go: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <g fill="#7FB8E8" stroke="#4E86BE" stroke-width="1.8">
    <ellipse cx="31" cy="39" rx="11" ry="15"/>
    <circle cx="21" cy="19" r="4"/><circle cx="28" cy="15" r="4"/><circle cx="35" cy="14" r="3.8"/><circle cx="41" cy="16" r="3.4"/><circle cx="46" cy="20" r="3"/>
  </g>
  <path d="M6 30 H13 M4 38 H11 M6 46 H13" stroke="#9CC7EA" stroke-width="2.6" fill="none"/>
</g></svg>`,
  v_eat: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <ellipse cx="32" cy="28" rx="16" ry="7" fill="#FFFDF5" stroke="#C9B98A" stroke-width="1.8"/>
  <path d="M8 31 H56 C56 46 46 57 32 57 C18 57 8 46 8 31 Z" fill="#FF9F68" stroke="#C96A2E" stroke-width="1.9"/>
  <ellipse cx="32" cy="31" rx="24" ry="5" fill="#FFE0C2" stroke="#C96A2E" stroke-width="1.6"/>
  <path d="M24 10 C22 7 25 5 23 2 M40 10 C38 7 41 5 39 2" fill="none" stroke="#C5D0DA" stroke-width="2.4"/>
  <path d="M44 20 L54 8" stroke="#C98A4B" stroke-width="3.4"/>
</g></svg>`,
  v_see: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M5 32 C15 15 49 15 59 32 C49 49 15 49 5 32 Z" fill="#FFFFFF" stroke="#3A4A5C" stroke-width="2.2"/>
  <circle cx="32" cy="32" r="11.5" fill="#4BA3D3" stroke="#1F6690" stroke-width="1.8"/>
  <circle cx="32" cy="32" r="5.4" fill="#1E2B3C"/>
  <circle cx="28" cy="28" r="2.4" fill="#FFFFFF" opacity=".9"/>
  <path d="M10 18 L7 13 M20 12 L18 6 M44 12 L46 6 M54 18 L57 13" stroke="#3A4A5C" stroke-width="2.2" fill="none"/>
</g></svg>`,
  v_sleep: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M38 8 C24 12 14 25 19 40 C23 52 36 58 48 53 C37 48 32 36 35 23 C36 17 38 12 38 8 Z" fill="#FFD34D" stroke="#D9A021" stroke-width="1.9"/>
  <path d="M44 14 h9 l-9 9 h9 M54 28 h7 l-7 7 h7" fill="none" stroke="#4BA3D3" stroke-width="2.6" stroke-linejoin="round"/>
  <circle cx="46" cy="46" r="2" fill="#FFE79A"/><circle cx="54" cy="20" r="1.6" fill="#FFE79A"/>
</g></svg>`,
  v_study: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M8 18 C18 14 26 16 32 21 C38 16 46 14 56 18 V50 C46 46 38 48 32 53 C26 48 18 46 8 50 Z" fill="#FFFDF5" stroke="#8FA2B3" stroke-width="1.9"/>
  <path d="M32 21 V53" stroke="#8FA2B3" stroke-width="1.8"/>
  <path d="M14 26 C20 24 25 25 28 27 M14 33 C20 31 25 32 28 34 M36 27 C40 25 44 24 50 26 M36 34 C40 32 44 31 50 33" fill="none" stroke="#C5D0DA" stroke-width="2"/>
  <rect x="38" y="4" width="8" height="22" rx="2" fill="#FFC93C" stroke="#D9A021" stroke-width="1.6" transform="rotate(28 42 15)"/>
  <path d="M52 34 l6 4 l-6 4 Z" fill="#E85D4A" stroke="#B23A2E" stroke-width="1.4" transform="rotate(28 42 15)"/>
</g></svg>`,
  v_buy: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M24 24 C24 9 40 9 40 24" fill="none" stroke="#D96B80" stroke-width="3.6"/>
  <path d="M13 24 H51 L47 56 H17 Z" fill="#FF9FB0" stroke="#D96B80" stroke-width="1.9"/>
  <path d="M32 32 C30 35 27 37 28.5 39.5 C29.5 41 31 41 32 40 C33 41 34.5 41 35.5 39.5 C37 37 34 35 32 32 Z" fill="#FFFFFF" opacity=".9"/>
</g></svg>`,
  v_meet: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M8 56 C8 41 15 35 22 35 C29 35 35 41 35 56 Z" fill="#7FB8E8" stroke="#4E86BE" stroke-width="1.9"/>
  <path d="M29 56 C29 41 36 35 43 35 C50 35 56 41 56 56 Z" fill="#FFB25B" stroke="#D9822A" stroke-width="1.9"/>
  <circle cx="22" cy="23" r="9" fill="#FFD1A6" stroke="#C98A5B" stroke-width="1.9"/>
  <circle cx="43" cy="23" r="9" fill="#FFE0C2" stroke="#C98A5B" stroke-width="1.9"/>
  <circle cx="19" cy="23" r="1.4" fill="#4A3220"/><circle cx="25" cy="23" r="1.4" fill="#4A3220"/>
  <circle cx="40" cy="23" r="1.4" fill="#4A3220"/><circle cx="46" cy="23" r="1.4" fill="#4A3220"/>
  <path d="M19 27 C21 29 24 29 26 27 M40 27 C42 29 45 29 47 27" fill="none" stroke="#C98A5B" stroke-width="1.6"/>
  <path d="M31 46 L34 42 L37 46 L34 50 Z" fill="#E85D4A"/>
</g></svg>`,
  v_read: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M8 16 C18 12 26 14 32 20 C38 14 46 12 56 16 V50 C46 46 38 48 32 53 C26 48 18 46 8 50 Z" fill="#E4F5E7" stroke="#4E9A5B" stroke-width="1.9"/>
  <path d="M32 20 V53" stroke="#4E9A5B" stroke-width="1.8"/>
  <path d="M14 25 C20 23 25 24 28 26 M14 32 C20 30 25 31 28 33 M14 39 C20 37 25 38 28 40" fill="none" stroke="#9BD0A6" stroke-width="2"/>
  <path d="M40 16 V36 L44 32 L48 36 V15 Z" fill="#E85D4A" stroke="#B23A2E" stroke-width="1.4"/>
</g></svg>`,
  v_drink: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M14 18 H50 L45 56 L19 56 Z" fill="#EAF6FC" stroke="#6FB3DC" stroke-width="1.9"/>
  <path d="M17 28 H47 L45 56 L19 56 Z" fill="#9AD3F0"/>
  <path d="M38 6 L32 26" stroke="#E85D4A" stroke-width="3.4"/>
  <ellipse cx="32" cy="18" rx="18" ry="4.4" fill="#F7FCFF" stroke="#6FB3DC" stroke-width="1.8"/>
  <circle cx="26" cy="40" r="2.4" fill="#FFFFFF" opacity=".85"/><circle cx="36" cy="46" r="2" fill="#FFFFFF" opacity=".85"/>
</g></svg>`,
  v_make: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M40 16 L54 6" stroke="#C98A4B" stroke-width="4"/>
  <path d="M10 32 H54 C54 46 44 56 32 56 C20 56 10 46 10 32 Z" fill="#FFD27D" stroke="#C69324" stroke-width="1.9"/>
  <ellipse cx="32" cy="32" rx="22" ry="5" fill="#FFF3D6" stroke="#C69324" stroke-width="1.7"/>
  <path d="M22 42 C26 48 32 51 38 50" fill="none" stroke="#FFF3D6" stroke-width="2.4"/>
  <path d="M50 18 l3 6 l6 2 l-6 2 l-3 6 l-3 -6 l-6 -2 l6 -2 Z" fill="#FFC93C" stroke="#E2A60E" stroke-width="1.3"/>
</g></svg>`,
  v_listen: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M22 54 C12 46 12 32 18 22 C24 11 40 8 47 17 C53 25 50 34 43 39 C38 42 37 46 37 54" fill="none" stroke="#C98A5B" stroke-width="6"/>
  <path d="M22 54 C12 46 12 32 18 22 C24 11 40 8 47 17 C53 25 50 34 43 39 C38 42 37 46 37 54" fill="none" stroke="#FFD1A6" stroke-width="2.4"/>
  <path d="M30 26 C30 20 38 19 39 25 C40 30 33 31 33 38" fill="none" stroke="#C98A5B" stroke-width="3.4"/>
  <path d="M50 28 C54 32 54 40 50 44 M55 22 C62 29 62 43 55 50" fill="none" stroke="#4BA3D3" stroke-width="2.6"/>
</g></svg>`,
  v_write: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="8" y="10" width="34" height="44" rx="5" fill="#FFFFFF" stroke="#8FA2B3" stroke-width="1.9"/>
  <path d="M14 20 H34 M14 27 H34 M14 34 H28" stroke="#C5D0DA" stroke-width="2.2"/>
  <g transform="rotate(38 40 36)">
    <rect x="35" y="10" width="9" height="32" rx="2" fill="#FFC93C" stroke="#D9A021" stroke-width="1.6"/>
    <rect x="35" y="6" width="9" height="6" rx="2" fill="#E85D4A" stroke="#B23A2E" stroke-width="1.4"/>
    <path d="M35 42 L39.5 52 L44 42 Z" fill="#F2D7B0" stroke="#A66F38" stroke-width="1.4"/>
    <path d="M37.8 48 L39.5 52 L41.2 48 Z" fill="#4A3220"/>
  </g>
</g></svg>`,
  v_take: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <rect x="7" y="14" width="50" height="32" rx="8" fill="#FFC93C" stroke="#C69324" stroke-width="1.9"/>
  <rect x="12" y="19" width="18" height="12" rx="3" fill="#CDEBFB" stroke="#6FA8C9" stroke-width="1.4"/>
  <rect x="34" y="19" width="18" height="12" rx="3" fill="#CDEBFB" stroke="#6FA8C9" stroke-width="1.4"/>
  <circle cx="20" cy="49" r="6.5" fill="#4B5563" stroke="#2A313B" stroke-width="1.6"/><circle cx="20" cy="49" r="2.4" fill="#DCE5ED"/>
  <circle cx="44" cy="49" r="6.5" fill="#4B5563" stroke="#2A313B" stroke-width="1.6"/><circle cx="44" cy="49" r="2.4" fill="#DCE5ED"/>
  <circle cx="52" cy="36" r="2.4" fill="#FFF3D6"/><circle cx="12" cy="36" r="2.4" fill="#E8794B"/>
  <path d="M26 38 H38" stroke="#C69324" stroke-width="2.4"/>
</g></svg>`,
  v_speak: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 10 H50 C53 10 55 12 55 15 V38 C55 41 53 43 50 43 H31 L19 55 V43 H10 C7 43 5 41 5 38 V15 C5 12 7 10 10 10 Z" fill="#9AD3F0" stroke="#4789B8" stroke-width="1.9"/>
  <path d="M16 20 H42 M16 27 H38 M16 34 H32" stroke="#FFFFFF" stroke-width="3" opacity=".9"/>
  <path d="M59 22 C62 26 62 32 59 36" fill="none" stroke="#4789B8" stroke-width="2.4"/>
</g></svg>`,
  v_run: `<svg class="ic" viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">
  <path d="M6 28 H18 M4 38 H16 M8 48 H18" stroke="#FFC7A6" stroke-width="2.8"/>
  <path d="M16 46 C16 37 21 34 27 33 C31 26 39 23 45 27 C51 31 56 34 60 40 L60 46 Z" fill="#FF9F68" stroke="#C96A2E" stroke-width="1.9"/>
  <path d="M14 46 H60 V52 H14 C12 52 12 46 16 46 Z" fill="#FFFFFF" stroke="#C96A2E" stroke-width="1.6"/>
  <path d="M30 31 L35 35 M36 28 L41 32 M42 28 L47 32" stroke="#FFFFFF" stroke-width="2.4"/>
</g></svg>`,

  spark: `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2 C17.5 10 20 13 30 16 C20 19 17.5 22 16 30 C14.5 22 12 19 2 16 C12 13 14.5 10 16 2 Z" fill="#FFC93C" stroke="#E2A60E" stroke-width="1.4"/></svg>`,
};
