// 영고학원 3D 영어 방탈출 — 🍽️ 영어 레스토랑 3D 미로형 방탈출 공간 (구역 5개 · 문 5개 · 실제 소품)
//  · 8×6 칸(2m = 16m×12m) 미로: 높은 파티션 벽 · 복도 · 막다른 길 · 우회로
//  · A 자리 안내 & 입장(호스트 데스크·대기 벤치·예약 확인 키오스크·오늘의 메뉴판·웰컴 매트) → B 주문하기(대형 메뉴판·주문 카운터·식탁·메뉴 거치대)
//  → C 맛 & 맞춤 주문(샐러드 토핑 바·소스·드레싱 선반·음료 냉장고·알레르기 입간판) → D 식사 & 리필(식탁 3개·물·리필 스테이션·정수기)
//  → E 계산 & 포장(계산대·포스기·카드 리더·영수증 프린터·포장대·종이봉투 적재대·EXIT 간판) · 구역별 핵심 영어 문장 보드 · 2등신 Chibi 아바타와 함께
import { THREE, canvasTex, labelSprite, roundRect } from './engine.js';
import {
  MAZE, ZONE_BOUNDS, ZONE_IDS, ZONE_EMOJI, DOORS, DOOR_OPENING, computeWalls, cellCenter,
  st, pickLang,
} from '../data/restaurant.js?v=20261222-restaurant1';

const CELL = MAZE.CELL, WALL_H = MAZE.WALL_H, WALL_T = MAZE.WALL_T, OUTER_H = MAZE.OUTER_H, OUTER_T = MAZE.OUTER_T;

const std = (color, { rough = 0.8, metal = 0.03, ...rest } = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...rest });

function bx(w, h, d, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function cy(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 18) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m;
}
function sp(r, mat, x = 0, y = 0, z = 0, seg = 16) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))), mat);
  m.position.set(x, y, z); m.castShadow = true; return m;
}

// ---------- 바닥 텍스처 (구역별) ----------
function floorTex(zone) {
  if (zone === 'A') {
    // A 입구·자리 안내 — 따뜻한 베이지 체크 타일
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e3c6a2'; ctx.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#d4af87' : '#ecd4b4';
        ctx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
        ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(i * s + 8, j * s + 8, s * 0.3, 4);
      }
      ctx.strokeStyle = '#c49a6c'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 3] });
  }
  if (zone === 'B') {
    // B 메뉴·주문 — 따뜻한 오크 마루
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#c99a66'; ctx.fillRect(0, 0, w, h);
      const rows = 8, pw = w / 2, ph = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < 2; k++) {
          const x = k * pw + (r % 2 ? pw / 2 : 0);
          ctx.fillStyle = ['#cfa06c', '#c2925e', '#d4a774', '#c89862'][(r + k) % 4];
          ctx.fillRect(((x % w) + w) % w, r * ph, pw - 2, ph - 2);
          ctx.fillStyle = 'rgba(90,55,25,.1)';
          for (let g = 0; g < 4; g++) ctx.fillRect(x + 8, r * ph + 8 + g * 14, pw - 20, 2);
        }
      }
      ctx.strokeStyle = 'rgba(90,55,25,.4)'; ctx.lineWidth = 2;
      for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * ph); ctx.lineTo(w, r * ph); ctx.stroke(); }
    }, { repeat: [3, 2] });
  }
  if (zone === 'C') {
    // C 맛·추가 요청 — 신선한 세이지 그린 체크 타일 (반찬바)
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#cfe0b6'; ctx.fillRect(0, 0, w, h);
      const n = 6, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#bcd3a0' : '#e4efd2';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(i * s + 5, j * s + 5, s * 0.34, 3);
      }
      ctx.strokeStyle = '#9db67f'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 3] });
  }
  if (zone === 'D') {
    // D 식사·리필 — 붉은 기가 도는 원목 마루
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#b0764a'; ctx.fillRect(0, 0, w, h);
      const rows = 6, pw = w / 2, ph = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < 2; k++) {
          const x = k * pw + (r % 2 ? pw / 2 : 0);
          ctx.fillStyle = ['#b97f50', '#a96f43', '#c08a5a', '#b0764a'][(r + k) % 4];
          ctx.fillRect(((x % w) + w) % w, r * ph, pw - 2, ph - 2);
          ctx.fillStyle = 'rgba(70,35,15,.12)';
          for (let g = 0; g < 4; g++) ctx.fillRect(x + 8, r * ph + 8 + g * 18, pw - 20, 2);
        }
      }
      ctx.strokeStyle = 'rgba(70,35,15,.42)'; ctx.lineWidth = 2;
      for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * ph); ctx.lineTo(w, r * ph); ctx.stroke(); }
    }, { repeat: [3, 4] });
  }
  // E 계산·포장 — 다크 슬레이트 + 골드 줄눈
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2f3542'; ctx.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#3a4252' : '#333a48';
      ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
    }
    ctx.strokeStyle = '#c8a45c'; ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
  }, { repeat: [3, 3] });
}

// ---------- 문 번호판 텍스처 ----------
function plaqueTex(n, emoji, color) {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(w / 2, h / 2, 104, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffe6a8'; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 116px system-ui,sans-serif'; ctx.fillText(String(n), w / 2, h / 2 + 10);
    ctx.font = '900 52px system-ui,sans-serif'; ctx.fillText(emoji, w / 2, h / 2 - 72);
  });
}

// 간판 텍스처
function signTex(w, h, draw) { return canvasTex(w, h, draw); }
function boardMesh(tex, w, h, { frame = '#2b1b10', frameW = 0.08 } = {}) {
  const g = new THREE.Group();
  const fr = bx(w + frameW * 2, h + frameW * 2, 0.06, std(frame, { rough: 0.55 }), 0, 0, -0.035);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.z = 0.005;
  g.add(fr, face);
  return g;
}

export function buildRestaurant(scene, { tex } = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];
  const addUpdater = (fn) => { updaters.push(fn); return fn; };
  const W = MAZE.COLS * CELL, D = MAZE.ROWS * CELL;

  // ---------- 바닥 ----------
  const baseFloor = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, D + 0.6), std('#2a1d15', { rough: 0.9 }));
  baseFloor.rotation.x = -Math.PI / 2; baseFloor.position.y = -0.02; baseFloor.receiveShadow = true; group.add(baseFloor);
  ZONE_IDS.forEach((z, zi) => {
    const b = ZONE_BOUNDS[z];
    const mat = new THREE.MeshStandardMaterial({ map: floorTex(z), roughness: 0.72, metalness: z === 'E' ? 0.15 : 0.03 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b.x2 - b.x1, b.z2 - b.z1), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((b.x1 + b.x2) / 2, 0.002 + zi * 0.0012, (b.z1 + b.z2) / 2);
    m.receiveShadow = true; group.add(m);
  });

  // ---------- 공통 재질 ----------
  const wallMat = std('#f6efe2', { rough: 0.92 });
  const capMat = std('#c9a25e', { rough: 0.45, metal: 0.4 });
  const outerMat = std('#3a2a21', { rough: 0.86 });
  const outerCapMat = std('#d7b46a', { rough: 0.4, metal: 0.5 });
  const goldMat = std('#d9b25f', { rough: 0.35, metal: 0.65 });
  const chromeMat = std('#d7dee4', { rough: 0.18, metal: 0.88 });
  const darkMat = std('#2b2622', { rough: 0.6 });
  const whiteMat = std('#fbfaf6', { rough: 0.5 });
  const woodMat = std('#b98a5d', { rough: 0.7 });
  const frameMat = std('#5a3a24', { rough: 0.55 });

  // ---------- 외벽 4면 ----------
  const HW = W / 2 + OUTER_T, HD = D / 2 + OUTER_T;
  const backW = bx(W + OUTER_T * 2, OUTER_H, OUTER_T, outerMat, 0, OUTER_H / 2, -D / 2 - OUTER_T / 2);
  const leftW = bx(OUTER_T, OUTER_H, D + OUTER_T * 2, outerMat, -W / 2 - OUTER_T / 2, OUTER_H / 2, 0);
  const frontW = bx(W + OUTER_T * 2, OUTER_H, OUTER_T, outerMat, 0, OUTER_H / 2, D / 2 + OUTER_T / 2);
  group.add(backW, leftW, frontW);
  // 오른쪽 벽 조각 (EXIT 문 위쪽/아래쪽 + 상인방)
  const exitZ1 = 3 - DOOR_OPENING / 2 - 0.03, exitZ2 = 3 + DOOR_OPENING / 2 + 0.03;
  const rwTopLen = (exitZ1 + 6.2);
  group.add(bx(OUTER_T, OUTER_H, rwTopLen, outerMat, W / 2 + OUTER_T / 2, OUTER_H / 2, -6.2 + rwTopLen / 2));
  const rwBotLen = 6.2 - exitZ2;
  group.add(bx(OUTER_T, OUTER_H, rwBotLen, outerMat, W / 2 + OUTER_T / 2, OUTER_H / 2, exitZ2 + rwBotLen / 2));
  group.add(bx(OUTER_T, OUTER_H - 2.15, exitZ2 - exitZ1, outerMat, W / 2 + OUTER_T / 2, 2.15 + (OUTER_H - 2.15) / 2, 3));
  // 외벽 골드 상단 몰딩 + 걸레받이
  group.add(bx(W + OUTER_T * 2 + 0.1, 0.08, OUTER_T + 0.12, outerCapMat, 0, OUTER_H + 0.04, -D / 2 - OUTER_T / 2));
  group.add(bx(OUTER_T + 0.12, 0.08, D + OUTER_T * 2 + 0.1, outerCapMat, -W / 2 - OUTER_T / 2, OUTER_H + 0.04, 0));
  group.add(bx(W + OUTER_T * 2 + 0.1, 0.08, OUTER_T + 0.12, outerCapMat, 0, OUTER_H + 0.04, D / 2 + OUTER_T / 2));
  group.add(bx(OUTER_T + 0.12, 0.08, rwTopLen + 0.1, outerCapMat, W / 2 + OUTER_T / 2, OUTER_H + 0.04, -6.2 + (rwTopLen + 0.1) / 2));
  group.add(bx(OUTER_T + 0.12, 0.08, rwBotLen + 0.1, outerCapMat, W / 2 + OUTER_T / 2, OUTER_H + 0.04, exitZ2 + (rwBotLen + 0.1) / 2));
  // 걸레받이 (어두운 나무)
  const skirtMat = std('#2c1c12', { rough: 0.7 });
  group.add(bx(W, 0.14, 0.04, skirtMat, 0, 0.07, -D / 2 + 0.02));
  group.add(bx(0.04, 0.14, D, skirtMat, -W / 2 + 0.02, 0.07, 0));
  group.add(bx(W, 0.14, 0.04, skirtMat, 0, 0.07, D / 2 - 0.02));
  group.add(bx(0.04, 0.14, exitZ1 + D / 2, skirtMat, W / 2 - 0.02, 0.07, (-D / 2 + exitZ1) / 2));
  group.add(bx(0.04, 0.14, D / 2 - exitZ2, skirtMat, W / 2 - 0.02, 0.07, (exitZ2 + D / 2) / 2));

  // ---------- 내부 파티션 벽 ----------
  const { vWalls, hWalls } = computeWalls();
  vWalls.forEach((w) => {
    group.add(bx(WALL_T, WALL_H, CELL, wallMat, w.x, WALL_H / 2, w.z));
    group.add(bx(WALL_T + 0.08, 0.07, CELL + 0.04, capMat, w.x, WALL_H + 0.035, w.z));
  });
  hWalls.forEach((w) => {
    group.add(bx(CELL, WALL_H, WALL_T, wallMat, w.x, WALL_H / 2, w.z));
    group.add(bx(CELL + 0.04, 0.07, WALL_T + 0.08, capMat, w.x, WALL_H + 0.035, w.z));
  });

  // ---------- 문 5개 ----------
  const ZONE_DOOR_COLOR = { A: '#b8862f', B: '#b23a2e', C: '#4f8f3a', D: '#8a5a2b', E: '#a3782a' };
  const doorObjs = [];

  function buildInteriorDoor(d) {
    const half = DOOR_OPENING / 2, stub = (CELL - DOOR_OPENING) / 2;
    const g = new THREE.Group(); group.add(g);
    const zc = d.z;
    [-1, 1].forEach((s) => {
      const stubMesh = bx(WALL_T, WALL_H, stub, wallMat, d.x, WALL_H / 2, zc + s * (half + stub / 2));
      group.add(stubMesh);
      group.add(bx(WALL_T + 0.08, 0.07, stub + 0.02, capMat, d.x, WALL_H + 0.035, zc + s * (half + stub / 2)));
      const post = bx(0.17, 1.72, 0.17, frameMat, d.x, 0.86, zc + s * (half - 0.02));
      group.add(post);
    });
    // 상인방 + 상단 벽
    group.add(bx(0.3, 0.15, DOOR_OPENING + 0.32, frameMat, d.x, 1.79, zc));
    group.add(bx(WALL_T, WALL_H - 1.86, DOOR_OPENING + 0.02, wallMat, d.x, 1.86 + (WALL_H - 1.86) / 2, zc));
    // 문 패널 (경첩: z = zc - half)
    const pivot = new THREE.Group();
    pivot.position.set(d.x, 0, zc - half + 0.03);
    g.add(pivot);
    const panelColor = ZONE_DOOR_COLOR[d.zone] || '#8a5428';
    const panel = bx(0.07, 1.64, DOOR_OPENING - 0.05, std(panelColor, { rough: 0.5 }), 0, 0.84, (DOOR_OPENING - 0.05) / 2 + 0.03);
    pivot.add(panel);
    // 패널 장식 테두리 + 번호판
    const trim = bx(0.085, 0.06, DOOR_OPENING - 0.14, goldMat, 0, 1.66, (DOOR_OPENING - 0.05) / 2 + 0.03);
    pivot.add(trim);
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: plaqueTex(d.n, ZONE_EMOJI[d.zone] || '🚪', panelColor), transparent: true }));
    plaque.rotation.y = -Math.PI / 2; plaque.position.set(-0.041, 1.05, (DOOR_OPENING - 0.05) / 2 + 0.04);
    pivot.add(plaque);
    const plaqueB = plaque.clone(); plaqueB.rotation.y = Math.PI / 2; plaqueB.position.x = 0.041; pivot.add(plaqueB);
    // 손잡이
    pivot.add(bx(0.12, 0.05, 0.16, goldMat, 0, 0.86, DOOR_OPENING - 0.18));
    // 문 앞 매트
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), std(panelColor, { rough: 0.95 }));
    mat.rotation.x = -Math.PI / 2; mat.rotation.z = Math.PI / 2;
    mat.position.set(d.approach.x - (d.approach.x < d.doorX ? 0.15 : -0.15), 0.012, d.approach.z);
    group.add(mat);
    // 잠금 / 열림 스프라이트
    const lockSprite = labelSprite(`🔒 ${d.n}`, { bg: 'rgba(120,20,20,.94)', color: '#fff', size: 36, border: '#ff9b8a', pad: 14 });
    lockSprite.scale.multiplyScalar(0.5); lockSprite.position.set(d.x, 2.24, zc); g.add(lockSprite);
    const openSprite = labelSprite(`🟢 ${d.n}`, { bg: 'rgba(10,80,48,.94)', color: '#d6ffe9', size: 36, border: '#4dffab', pad: 14 });
    openSprite.scale.multiplyScalar(0.5); openSprite.position.set(d.x, 2.24, zc); openSprite.visible = false; g.add(openSprite);
    // 초록 빛 (열리면 켜짐)
    const glow = new THREE.PointLight('#3cff9c', 0, 5.2, 2); glow.position.set(d.x, 1.35, zc); g.add(glow);
    return { n: d.n, pivot, swing: d.swing, angle: 0, target: 0, open: false, lockSprite, openSprite, glow, glowTarget: 0, x: d.x, z: zc };
  }

  function buildExitDoor(d) {
    const g = new THREE.Group(); group.add(g);
    const zc = d.z, xw = W / 2 - 0.02;
    [-1, 1].forEach((s) => {
      g.add(bx(0.22, 2.16, 0.16, frameMat, xw, 1.08, zc + s * (DOOR_OPENING / 2 + 0.01)));
    });
    g.add(bx(0.22, 0.15, DOOR_OPENING + 0.34, frameMat, xw, 2.22, zc));
    // 문 패널 — 바깥(+x)으로 열림
    const pivot = new THREE.Group(); pivot.position.set(xw - 0.02, 0, zc - DOOR_OPENING / 2 + 0.03); g.add(pivot);
    pivot.add(bx(0.07, 2.08, DOOR_OPENING - 0.05, std('#1c7a52', { rough: 0.5 }), 0, 1.04, (DOOR_OPENING - 0.05) / 2 + 0.03));
    pivot.add(bx(0.085, 0.1, DOOR_OPENING - 0.1, goldMat, 0, 0.35, (DOOR_OPENING - 0.05) / 2 + 0.03));
    pivot.add(bx(0.085, 0.1, DOOR_OPENING - 0.1, goldMat, 0, 1.7, (DOOR_OPENING - 0.05) / 2 + 0.03));
    pivot.add(bx(0.14, 0.05, 0.2, goldMat, 0, 1.02, DOOR_OPENING - 0.18));
    // 초록 EXIT 간판 (실내 쪽 = -x 면)
    const exitTex = signTex(512, 200, (ctx, w, h) => {
      ctx.fillStyle = '#0c1a12'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#28ff9a'; ctx.font = '900 108px system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('EXIT', w / 2, h / 2 + 4);
      ctx.strokeStyle = '#28ff9a'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#c8ffe2'; ctx.font = '800 30px system-ui,sans-serif'; ctx.fillText('비상구 · 非常口 · 出口', w / 2, h - 30);
    });
    const exitSignMat = new THREE.MeshBasicMaterial({ map: exitTex });
    const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.58), exitSignMat);
    exitSign.rotation.y = -Math.PI / 2; exitSign.position.set(xw - 0.14, 2.42, zc); g.add(exitSign);
    const exitBack = bx(0.05, 0.66, 1.58, std('#0c1a12', { rough: 0.5 }), xw - 0.1, 2.42, zc); g.add(exitBack);
    // EXIT 앞 초록 매트
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), std('#175c3c', { rough: 0.95 }));
    mat.rotation.x = -Math.PI / 2; mat.position.set(7.35, 0.013, zc); group.add(mat);
    const matGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), new THREE.MeshBasicMaterial({ color: '#3cff9c', transparent: true, opacity: 0.22 }));
    matGlow.rotation.x = -Math.PI / 2; matGlow.position.set(7.35, 0.016, zc); group.add(matGlow);
    const lockSprite = labelSprite('🔒 EXIT', { bg: 'rgba(120,20,20,.94)', color: '#fff', size: 38, border: '#ff9b8a', pad: 14 });
    lockSprite.scale.multiplyScalar(0.56); lockSprite.position.set(7.72, 1.55, zc); g.add(lockSprite);
    const openSprite = labelSprite('🟢 EXIT', { bg: 'rgba(10,80,48,.94)', color: '#d6ffe9', size: 38, border: '#4dffab', pad: 14 });
    openSprite.scale.multiplyScalar(0.56); openSprite.position.set(7.72, 1.55, zc); openSprite.visible = false; g.add(openSprite);
    const glow = new THREE.PointLight('#3cff9c', 0, 6.5, 2); glow.position.set(7.3, 1.7, zc); g.add(glow);
    return { n: d.n, pivot, swing: d.swing, angle: 0, target: 0, open: false, lockSprite, openSprite, glow, glowTarget: 0, x: d.doorX, z: zc, signMat: exitSignMat, matGlow };
  }

  DOORS.forEach((d) => doorObjs.push(d.axis === 'exit' ? buildExitDoor(d) : buildInteriorDoor(d)));

  addUpdater((dt, t) => {
    doorObjs.forEach((dr) => {
      dr.angle += (dr.target - dr.angle) * Math.min(1, dt * 4.2);
      dr.pivot.rotation.y = dr.angle;
      dr.glow.intensity += (dr.glowTarget - dr.glow.intensity) * Math.min(1, dt * 3.2);
      if (dr.glowTarget > 0) dr.glow.intensity = dr.glowTarget * (0.78 + Math.sin(t * 3.4) * 0.16);
      dr.lockSprite.material.opacity = 0.86 + Math.sin(t * 3 + dr.n) * 0.12;
      if (dr.matGlow) dr.matGlow.opacity = dr.open ? 0.25 + Math.sin(t * 3.2) * 0.12 : 0.08;
    });
  });

  function setDoorOpen(n, open = true) {
    const dr = doorObjs.find((d) => d.n === n); if (!dr) return;
    dr.open = !!open;
    dr.target = dr.open ? dr.swing * 1.86 : 0;
    dr.lockSprite.visible = !dr.open;
    dr.openSprite.visible = dr.open;
    dr.glowTarget = dr.open ? (n === 5 ? 26 : 15) : 0;
    if (dr.signMat) dr.signMat.color.set(dr.open ? '#ffffff' : '#7f8f86');
  }
  function isDoorOpen(n) { const dr = doorObjs.find((d) => d.n === n); return !!(dr && dr.open); }

  // ---------- 식당 소품 헬퍼 ----------
  function makePlant(x, z, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); group.add(g);
    g.add(cy(0.22, 0.17, 0.32, std('#e9dfd2', { rough: 0.6 }), 0, 0.16, 0));
    g.add(cy(0.2, 0.2, 0.03, std('#4a3524', { rough: 0.95 }), 0, 0.315, 0));
    g.add(cy(0.03, 0.04, 0.5, std('#6b4a2c', { rough: 0.9 }), 0, 0.56, 0));
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      const leaf = sp(0.17, std(i % 2 ? '#2f8f5b' : '#3fa86b', { rough: 0.75 }), Math.cos(a) * 0.19, 0.82 + (i % 3) * 0.08, Math.sin(a) * 0.19);
      leaf.scale.set(1.35, 0.32, 0.7); leaf.rotation.y = -a; leaf.rotation.z = 0.3; g.add(leaf);
    }
    const top = sp(0.14, std('#3fa86b', { rough: 0.75 }), 0, 1.02, 0); top.scale.set(1.2, 0.45, 0.8); g.add(top);
    return g;
  }

  // 대기 벤치 (입구)
  function makeWaitingBench(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const leather = std('#9c3b2f', { rough: 0.8 });
    const leather2 = std('#b04a38', { rough: 0.8 });
    g.add(bx(0.72, 0.22, 1.5, leather, 0, 0.32, 0));
    g.add(bx(0.2, 0.62, 1.5, leather, -0.28, 0.64, 0));
    // 좌석 2칸 쿠션
    [-0.38, 0.38].forEach((dz) => g.add(bx(0.62, 0.1, 0.66, leather2, 0.05, 0.47, dz)));
    g.add(bx(0.7, 0.1, 0.12, woodMat, 0, 0.56, -0.7));
    g.add(bx(0.7, 0.1, 0.12, woodMat, 0, 0.56, 0.7));
    [[-0.26, -0.64], [-0.26, 0.64], [0.26, -0.64], [0.26, 0.64]].forEach(([dx, dz]) => g.add(cy(0.035, 0.035, 0.22, goldMat, dx, 0.11, dz, 8)));
    // 등받이 쪽 메뉴판 하나
    const m = bx(0.04, 0.3, 0.24, std('#f2d38a', { rough: 0.7 }), -0.14, 0.74, 0.5); m.rotation.z = 0.18; g.add(m);
    return g;
  }

  // 입구 안내 데스크 (예약·대기 명단)
  function makeGreeterDesk(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const bodyMat = std('#f3e7d3', { rough: 0.6 });
    g.add(bx(1.5, 0.94, 0.62, bodyMat, 0, 0.47, 0));
    g.add(bx(1.58, 0.07, 0.72, std('#4a3323', { rough: 0.4 }), 0, 0.98, 0));
    g.add(bx(1.52, 0.1, 0.64, goldMat, 0, 0.12, 0));
    // 앞면 패널 (안내 · 자리 안내 글자)
    const frontTex = signTex(512, 220, (ctx, w, h) => {
      ctx.fillStyle = '#f7eddc'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#7a4a20'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 66px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🛎️ HOST · 자리 안내', w / 2, 84);
      ctx.font = '800 38px system-ui,sans-serif'; ctx.fillStyle = '#b07a3c'; ctx.fillText('TABLE FOR TWO · RESERVATION', w / 2, 160);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.55), new THREE.MeshBasicMaterial({ map: frontTex }));
    fp.position.set(0, 0.52, 0.315); g.add(fp);
    // 데스크 위: 호출 벨 · 예약 태블릿 · 메뉴북 2권 · 작은 화분
    const bellBase = cy(0.09, 0.11, 0.03, goldMat, -0.48, 1.03, 0.05, 20); g.add(bellBase);
    const bellDome = sp(0.085, goldMat, -0.48, 1.07, 0.05, 20); bellDome.scale.y = 0.75; g.add(bellDome);
    // 예약 명단 태블릿
    const tab = new THREE.Group(); tab.position.set(-0.06, 1.045, 0.02); tab.rotation.x = -0.32; g.add(tab);
    tab.add(bx(0.36, 0.03, 0.26, darkMat, 0, 0, 0));
    const tabScr = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.21), new THREE.MeshBasicMaterial({ map: signTex(256, 180, (ctx, w, h) => {
      ctx.fillStyle = '#10262e'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7ff0d0'; ctx.textAlign = 'center'; ctx.font = '900 32px system-ui,sans-serif'; ctx.fillText('RESERVATION', w / 2, 44);
      ctx.fillStyle = '#d7fff2'; ctx.font = '700 22px system-ui,sans-serif'; ctx.fillText('KIM · 2 · 19:00', w / 2, 90); ctx.fillText('LEE · 4 · 19:30', w / 2, 124); ctx.fillText('WAIT 3 · 12 MIN', w / 2, 156);
    }) }));
    tabScr.rotation.x = -Math.PI / 2; tabScr.position.y = 0.017; tab.add(tabScr);
    // 메뉴북 2권
    g.add(bx(0.3, 0.03, 0.22, std('#8f2d22', { rough: 0.7 }), 0.36, 1.03, 0.02));
    g.add(bx(0.28, 0.025, 0.2, std('#c9973a', { rough: 0.7 }), 0.34, 1.06, 0.03));
    // 작은 화분
    g.add(cy(0.07, 0.06, 0.12, std('#e8e0d2', { rough: 0.6 }), 0.56, 1.08, -0.14));
    const fl = sp(0.1, std('#4fae78', { rough: 0.7 }), 0.56, 1.2, -0.14); fl.scale.set(1.2, 0.7, 1); g.add(fl);
    return g;
  }

  // 번호표 발권기 (대기 접수)
  function makeTicketKiosk(x, z, rotY = 0.45) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(cy(0.22, 0.26, 0.05, darkMat, 0, 0.03, 0, 18));
    g.add(bx(0.38, 1.06, 0.3, std('#333b46', { rough: 0.45, metal: 0.25 }), 0, 0.56, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.22), new THREE.MeshBasicMaterial({ map: signTex(256, 180, (ctx, w, h) => {
      ctx.fillStyle = '#0e2430'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.font = '900 34px system-ui,sans-serif'; ctx.fillText('🪪 CHECK-IN', w / 2, 56);
      ctx.fillStyle = '#9fe8ff'; ctx.font = '800 24px system-ui,sans-serif'; ctx.fillText('RESERVATION', w / 2, 104);
      ctx.fillStyle = '#5cffb0'; ctx.font = '900 30px system-ui,sans-serif'; ctx.fillText('PRESS ▶', w / 2, 146);
    }) }));
    scr.position.set(0, 1.0, 0.155); g.add(scr);
    g.add(bx(0.34, 0.05, 0.16, darkMat, 0, 1.16, 0.03)); // 상단 캡
    // 번호표 배출구 + 종이
    g.add(bx(0.2, 0.05, 0.06, std('#111', { rough: 0.4 }), 0, 0.82, 0.16));
    g.add(bx(0.12, 0.012, 0.09, whiteMat, 0, 0.8, 0.2));
    const btn = cy(0.035, 0.035, 0.02, new THREE.MeshStandardMaterial({ color: '#4dff9d', emissive: '#2fd17a', emissiveIntensity: 0.6, roughness: 0.4 }), 0.1, 0.88, 0.155, 14); btn.rotation.x = Math.PI / 2; g.add(btn);
    return g;
  }

  // 입구 오늘의 메뉴판 (이젤)
  function makeMenuStand(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const wood = std('#7a4f2a', { rough: 0.65 });
    [-1, 1].forEach((s) => {
      g.add(bx(0.06, 1.26, 0.07, wood, s * 0.26, 0.63, 0));
      g.add(bx(0.06, 0.07, 0.56, wood, s * 0.26, 0.36, 0.18));
    });
    g.add(bx(0.66, 0.06, 0.08, wood, 0, 1.22, 0));
    g.add(bx(0.6, 0.05, 0.16, wood, 0, 0.46, 0.16));
    const t = signTex(640, 760, (ctx, w, h) => {
      ctx.fillStyle = '#20140c'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.font = '900 60px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🍽️ TODAY\'S MENU', w / 2, 112);
      ctx.fillStyle = '#d9b25f'; ctx.fillRect(70, 150, w - 140, 4);
      const rows = [['PASTA', '15,000'], ['PIZZA', '18,000'], ['STEAK', '25,000'], ['SALAD', '12,000'], ['SOUP', '8,000'], ['LEMONADE', '5,000']];
      rows.forEach(([a, b], i) => {
        ctx.fillStyle = '#fff3df'; ctx.font = '800 48px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillText(a, 84, 248 + i * 78);
        ctx.textAlign = 'right'; ctx.fillStyle = '#ffd98a'; ctx.fillText('₩ ' + b, w - 84, 248 + i * 78);
      });
      ctx.textAlign = 'center'; ctx.fillStyle = '#b89a6a'; ctx.font = '700 34px system-ui,sans-serif'; ctx.fillText("TODAY'S MENU · OPEN 10:00–22:00", w / 2, h - 44);
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.78), new THREE.MeshBasicMaterial({ map: t }));
    board.position.set(0, 0.86, 0.055); board.rotation.x = -0.1; g.add(board);
    const back = bx(0.62, 0.82, 0.035, wood, 0, 0.86, 0.02); back.rotation.x = -0.1; g.add(back);
    return g;
  }

  // 의자 (등받이가 로컬 -z · 앉는 사람은 +z를 봄)
  function addChair(parent, lx, lz, rotY = 0) {
    const c = new THREE.Group(); c.position.set(lx, 0, lz); c.rotation.y = rotY; parent.add(c);
    const wood = std('#6f4524', { rough: 0.65 });
    const cushion = std('#a5422f', { rough: 0.85 });
    c.add(bx(0.42, 0.05, 0.42, wood, 0, 0.45, 0));
    c.add(bx(0.36, 0.05, 0.36, cushion, 0, 0.49, 0.01));
    c.add(bx(0.42, 0.44, 0.05, wood, 0, 0.72, -0.19));
    c.add(bx(0.32, 0.3, 0.03, cushion, 0, 0.74, -0.16));
    [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([dx, dz]) => c.add(cy(0.022, 0.025, 0.45, wood, dx, 0.225, dz, 8)));
    return c;
  }

  // 작은 그릇 (밥그릇 · 뚝배기 · 반찬 접시)
  function bowlMesh(r, color, x, y, z, { inner = '#f7f3ea', soup = null } = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z);
    g.add(cy(r, r * 0.62, r * 0.86, std(color, { rough: 0.4 }), 0, r * 0.43, 0, 18));
    const top = cy(r * 0.82, r * 0.82, 0.015, std(soup || inner, { rough: 0.5 }), 0, r * 0.87, 0, 18);
    g.add(top);
    return g;
  }

  // 식탁 (의자 2~4개 + 상차림: pasta · pizza · steak · salad)
  function makeTable(x, z, rotY = 0, { chairs = 2, dish = 'pasta' } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const wood = std('#8a5a2f', { rough: 0.65 });
    const woodTop = std('#c9975a', { rough: 0.5 });
    const woodDark = std('#5f3a1c', { rough: 0.6 });
    g.add(bx(1.0, 0.06, 0.88, wood, 0, 0.74, 0));
    g.add(bx(1.04, 0.03, 0.92, woodTop, 0, 0.775, 0));
    g.add(cy(0.07, 0.09, 0.66, woodDark, 0, 0.39, 0, 12));
    g.add(bx(0.5, 0.06, 0.44, woodDark, 0, 0.06, 0));
    if (chairs === 2) { addChair(g, 0, -0.62, 0); addChair(g, 0, 0.62, Math.PI); }
    else if (chairs === 4) { addChair(g, 0, -0.62, 0); addChair(g, 0, 0.62, Math.PI); addChair(g, -0.66, 0, -Math.PI / 2); addChair(g, 0.66, 0, Math.PI / 2); }
    const TY = 0.8;
    const glass = () => new THREE.MeshStandardMaterial({ color: '#cfe9f2', transparent: true, opacity: 0.55, roughness: 0.1 });
    if (dish === 'pasta') {
      g.add(cy(0.18, 0.14, 0.03, whiteMat, -0.1, TY + 0.015, 0, 22));
      g.add(cy(0.13, 0.13, 0.025, std('#f2c53d', { rough: 0.5 }), -0.1, TY + 0.04, 0, 20));
      for (let i = 0; i < 6; i++) { const a = i * 1.05; g.add(sp(0.028, std(i % 2 ? '#c9302a' : '#3f8a4a', { rough: 0.6 }), -0.1 + Math.cos(a) * 0.06, TY + 0.06, Math.sin(a) * 0.06, 8)); }
      g.add(sp(0.02, std('#f5f0e0', { rough: 0.5 }), -0.1, TY + 0.075, 0, 8));
      g.add(bx(0.02, 0.012, 0.2, chromeMat, 0.2, TY + 0.008, 0.06));
      g.add(cy(0.045, 0.035, 0.11, glass(), 0.26, TY + 0.065, -0.18, 14));
      g.add(cy(0.09, 0.07, 0.015, whiteMat, -0.34, TY + 0.01, 0.22, 16));
      g.add(sp(0.055, std('#b97a3c', { rough: 0.7 }), -0.34, TY + 0.05, 0.22, 10));
    } else if (dish === 'pizza') {
      g.add(cy(0.2, 0.18, 0.03, std('#b97a3c', { rough: 0.65 }), -0.08, TY + 0.015, 0, 22));
      g.add(cy(0.17, 0.17, 0.02, std('#f2c53d', { rough: 0.5 }), -0.08, TY + 0.04, 0, 22));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; g.add(cy(0.028, 0.028, 0.012, std('#c9302a', { rough: 0.5 }), -0.08 + Math.cos(a) * 0.09, TY + 0.055, Math.sin(a) * 0.09, 10)); }
      g.add(sp(0.02, std('#3f8a4a', { rough: 0.6 }), -0.08, TY + 0.058, 0, 8));
      g.add(cy(0.045, 0.035, 0.11, glass(), 0.3, TY + 0.065, 0.18, 14));
      g.add(bx(0.025, 0.012, 0.2, chromeMat, 0.24, TY + 0.008, -0.16));
    } else if (dish === 'steak') {
      g.add(cy(0.19, 0.15, 0.03, whiteMat, -0.1, TY + 0.015, 0, 22));
      g.add(bx(0.18, 0.04, 0.12, std('#6b3a22', { rough: 0.6 }), -0.12, TY + 0.05, -0.02));
      for (let i = 0; i < 3; i++) g.add(bx(0.16, 0.008, 0.012, std('#3a2012', { rough: 0.6 }), -0.12, TY + 0.074, -0.05 + i * 0.035));
      g.add(sp(0.04, std('#3f8a4a', { rough: 0.7 }), 0.02, TY + 0.06, 0.1, 10));
      g.add(sp(0.035, std('#e2b34a', { rough: 0.6 }), -0.02, TY + 0.055, -0.12, 10));
      g.add(bx(0.02, 0.012, 0.2, chromeMat, 0.22, TY + 0.008, 0.06));
      g.add(bx(0.025, 0.012, 0.2, chromeMat, 0.27, TY + 0.008, 0.06));
      g.add(cy(0.045, 0.035, 0.11, glass(), -0.34, TY + 0.065, -0.2, 14));
    } else {
      g.add(bowlMesh(0.17, '#f7f3ea', -0.08, TY, 0, { soup: '#4a9a3a' }));
      for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; g.add(sp(0.03, std(i % 3 === 0 ? '#d9402a' : i % 3 === 1 ? '#8ac86a' : '#f2d54b', { rough: 0.6 }), -0.08 + Math.cos(a) * 0.07, TY + 0.12, Math.sin(a) * 0.07, 8)); }
      g.add(cy(0.055, 0.045, 0.05, whiteMat, 0.26, TY + 0.025, 0.16, 14));
      g.add(cy(0.045, 0.045, 0.015, std('#f2c53d', { rough: 0.45 }), 0.26, TY + 0.055, 0.16, 14));
      g.add(bx(0.02, 0.012, 0.2, chromeMat, 0.24, TY + 0.008, -0.14));
      g.add(cy(0.045, 0.035, 0.11, glass(), -0.34, TY + 0.065, -0.2, 14));
    }
    g.add(bx(0.16, 0.05, 0.11, std('#f6efe2', { rough: 0.7 }), 0.36, TY + 0.025, -0.3));
    return g;
  }

  // 샐러드 · 토핑 맞춤 바 (구역 C) — "No onions, please." · "extra sauce"
  function makeSaladBar(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const steel = std('#c9d1d6', { rough: 0.3, metal: 0.7 });
    const steelDark = std('#8d979e', { rough: 0.4, metal: 0.55 });
    g.add(bx(1.86, 0.88, 0.64, std('#eef0ea', { rough: 0.45 }), 0, 0.44, 0));
    g.add(bx(1.94, 0.06, 0.72, steel, 0, 0.91, 0));
    g.add(bx(1.88, 0.08, 0.66, steelDark, 0, 0.08, 0));
    const t = signTex(640, 200, (ctx, w, h) => {
      ctx.fillStyle = '#f4f6f2'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#4f8f3a'; ctx.lineWidth = 9; ctx.strokeRect(9, 9, w - 18, h - 18);
      ctx.fillStyle = '#2f5a1c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 58px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🥗 SALAD BAR · 맞춤 바', w / 2, 76);
      ctx.font = '800 34px system-ui,sans-serif'; ctx.fillStyle = '#4f8f3a'; ctx.fillText('NO ONIONS? · DRESSING ON THE SIDE?', w / 2, 148);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.47), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.52, 0.325); g.add(fp);
    const foods = [['ONION', '#f0e8f0', '#c99ac0'], ['OLIVES', '#2b2f34', '#4a5a3a'], ['TOMATO', '#d9402a', '#f08a6a'], ['CHEESE', '#f2d54b', '#f8e98a'], ['LETTUCE', '#4a9a3a', '#8ac86a']];
    foods.forEach(([name, c1, c2], i) => {
      const tx = -0.72 + i * 0.33;
      const tray = new THREE.Group(); tray.position.set(tx, 0.94, 0.02); g.add(tray);
      tray.add(bx(0.3, 0.05, 0.46, steelDark, 0, 0.025, 0));
      tray.add(bx(0.25, 0.045, 0.4, std('#2b2f34', { rough: 0.5 }), 0, 0.055, 0));
      if (i === 0) { for (let k = 0; k < 5; k++) tray.add(cy(0.035, 0.035, 0.02, std(k % 2 ? c1 : c2, { rough: 0.5 }), -0.07 + (k % 2) * 0.09, 0.082, -0.13 + k * 0.065, 10)); }
      else if (i === 1) { for (let k = 0; k < 8; k++) tray.add(cy(0.028, 0.028, 0.022, std(k % 2 ? c1 : c2, { rough: 0.5 }), -0.08 + (k % 3) * 0.07, 0.083, -0.13 + Math.floor(k / 3) * 0.09, 10)); }
      else { for (let k = 0; k < 8; k++) tray.add(sp(0.03, std(k % 2 ? c1 : c2, { rough: 0.6 }), -0.09 + (k % 4) * 0.06, 0.08, -0.11 + Math.floor(k / 4) * 0.14 + (k % 2) * 0.05, 8)); }
      const nm = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex(128, 64, (ctx, w, h) => {
        ctx.fillStyle = 'rgba(20,16,10,.85)'; ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#ffe9c4'; ctx.font = '900 26px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(name, w / 2, h / 2 + 2);
      }), transparent: true, depthWrite: false }));
      nm.scale.set(0.36, 0.18, 1); nm.position.set(0, 0.24, 0.22); tray.add(nm);
    });
    const glassMat = new THREE.MeshStandardMaterial({ color: '#d6f0f5', transparent: true, opacity: 0.22, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide });
    const guard = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.42), glassMat);
    guard.position.set(0, 1.32, 0.28); guard.rotation.x = -0.36; g.add(guard);
    [-0.9, 0.9].forEach((sx) => g.add(cy(0.02, 0.02, 0.5, chromeMat, sx, 1.2, 0.14, 8)));
    g.add(bx(1.84, 0.03, 0.03, chromeMat, 0, 1.5, 0.06));
    for (let k = 0; k < 6; k++) g.add(cy(0.075, 0.055, 0.02, whiteMat, 0.87, 0.95 + k * 0.022, 0.16, 14));
    g.add(bx(0.02, 0.02, 0.22, chromeMat, 0.78, 1.02, 0.2));
    return g;
  }

  // 벽면 양념 선반 (C 구역 · 서쪽 벽 x=2 안쪽 면)
  function makeSauceRack(z) {
    const g = new THREE.Group(); g.position.set(2.16, 0, z); g.rotation.y = Math.PI / 2; group.add(g);
    g.add(bx(1.0, 0.05, 0.24, std('#c9975a', { rough: 0.6 }), 0, 1.22, 0.1));
    g.add(bx(1.0, 0.04, 0.2, std('#d9b88a', { rough: 0.6 }), 0, 0.94, 0.08));
    [-0.44, 0.44].forEach((dx) => g.add(bx(0.04, 0.06, 0.24, std('#5f3a1c', { rough: 0.6 }), dx, 1.17, 0.04)));
    // 간장 · 고추장 · 참기름 · 식초 · 소금
    g.add(cy(0.045, 0.05, 0.22, std('#3a2416', { rough: 0.35 }), -0.32, 1.36, 0.1, 12));
    g.add(cy(0.018, 0.018, 0.05, std('#c9302a', { rough: 0.5 }), -0.32, 1.49, 0.1, 8));
    g.add(cy(0.07, 0.065, 0.12, std('#b83a2a', { rough: 0.45 }), -0.1, 1.31, 0.1, 14));
    g.add(cy(0.07, 0.07, 0.02, std('#e8d24a', { rough: 0.5 }), -0.1, 1.375, 0.1, 14));
    g.add(cy(0.035, 0.04, 0.2, std('#d9a72c', { rough: 0.3 }), 0.14, 1.35, 0.1, 12));
    g.add(cy(0.035, 0.04, 0.18, std('#cfe2e6', { rough: 0.25 }), 0.3, 1.34, 0.1, 12));
    g.add(cy(0.03, 0.035, 0.1, whiteMat, -0.3, 1.0, 0.1, 10));
    // 고춧가루 그릇 · 깨 통
    g.add(bowlMesh(0.075, '#f1ece2', -0.05, 0.96, 0.1, { soup: '#c9302a' }));
    g.add(bowlMesh(0.06, '#f1ece2', 0.2, 0.96, 0.1, { soup: '#e8d8a0' }));
    // 라벨 간판
    const t = signTex(384, 96, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(24,14,8,.85)'; roundRect(ctx, 2, 2, w - 4, h - 4, 22); ctx.fill();
      ctx.strokeStyle = '#e0b96a'; ctx.lineWidth = 4; roundRect(ctx, 5, 5, w - 10, h - 10, 20); ctx.stroke();
      ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 38px "Noto Sans KR",sans-serif'; ctx.fillText('🌶️ SAUCE & DRESSING · 소스', w / 2, h / 2 + 2);
    });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.24), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    sg.position.set(0, 1.72, 0.06); g.add(sg);
    return g;
  }

  // 정수기 (물 · 컵)
  function makeWaterDispenser(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(0.36, 0.9, 0.34, std('#f4f5f3', { rough: 0.45 }), 0, 0.45, 0));
    g.add(bx(0.38, 0.05, 0.36, std('#d7dadd', { rough: 0.4 }), 0, 0.92, 0));
    g.add(bx(0.3, 0.08, 0.12, std('#c9ced2', { rough: 0.4 }), 0, 0.16, 0.2));
    // 물통 (위에 거꾸로)
    g.add(cy(0.13, 0.13, 0.36, new THREE.MeshStandardMaterial({ color: '#8fd3ef', transparent: true, opacity: 0.72, roughness: 0.15 }), 0, 1.15, 0, 18));
    g.add(cy(0.05, 0.09, 0.08, std('#7fb6cf', { rough: 0.3 }), 0, 0.97, 0, 14));
    // 냉수(파랑) · 온수(빨강) 레버
    g.add(bx(0.05, 0.04, 0.1, std('#2f7fd0', { rough: 0.45 }), -0.08, 0.76, 0.2));
    g.add(bx(0.05, 0.04, 0.1, std('#d0402f', { rough: 0.45 }), 0.08, 0.76, 0.2));
    // 컵 스택 (옆에)
    for (let k = 0; k < 6; k++) g.add(cy(0.04, 0.03, 0.02, std('#f0f0ea', { rough: 0.5 }), 0.28, 0.52 + k * 0.025, 0.08, 12));
    g.add(cy(0.035, 0.04, 0.42, std('#c9ced2', { rough: 0.4 }), 0.28, 0.3, 0.08, 10));
    return g;
  }

  // 음료 냉장고 (구역 C · 동벽)
  function makeDrinkFridge(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const dark = std('#2b3038', { rough: 0.5, metal: 0.2 });
    g.add(bx(0.9, 1.78, 0.56, dark, 0, 0.89, 0));
    // 유리문 (앞면 +z)
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.24), new THREE.MeshStandardMaterial({ color: '#a9e0f0', transparent: true, opacity: 0.24, roughness: 0.06, metalness: 0.1 }));
    glass.position.set(0, 1.04, 0.285); g.add(glass);
    g.add(bx(0.84, 0.06, 0.04, chromeMat, 0, 0.42, 0.29));
    g.add(bx(0.84, 0.06, 0.04, chromeMat, 0, 1.68, 0.29));
    g.add(bx(0.03, 1.2, 0.03, chromeMat, -0.4, 1.04, 0.29));
    g.add(bx(0.03, 1.2, 0.03, chromeMat, 0.4, 1.04, 0.29));
    g.add(bx(0.03, 0.3, 0.03, chromeMat, 0.34, 1.04, 0.31));
    // 내부 선반 + 음료
    const cols = ['#e04a3a', '#3a8fe0', '#f2c53d', '#3fbf7a', '#e88a4a', '#8f6fe0'];
    [0.62, 0.92, 1.22, 1.52].forEach((yy, r) => {
      g.add(bx(0.74, 0.025, 0.4, std('#6a737c', { rough: 0.4, metal: 0.4 }), 0, yy - 0.11, 0.05));
      for (let i = 0; i < 6; i++) {
        const c = cols[(r * 2 + i) % cols.length];
        g.add(cy(0.032, 0.035, r % 2 ? 0.15 : 0.2, std(c, { rough: 0.4 }), -0.3 + i * 0.12, yy, 0.1, 10));
      }
    });
    const pl = new THREE.PointLight('#bfeaff', 3.2, 2.6, 2); pl.position.set(0, 1.2, 0.34); g.add(pl);
    // 상단 간판
    const t = signTex(512, 110, (ctx, w, h) => {
      ctx.fillStyle = '#0e2430'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#9fe8ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 46px "Noto Sans KR",sans-serif'; ctx.fillText('🥤 LEMONADE · SODA · DRINKS', w / 2, h / 2 + 2);
    });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.185), new THREE.MeshBasicMaterial({ map: t }));
    sg.position.set(0, 1.86, 0.285); g.add(sg);
    return g;
  }

  // 물 · 리필 스테이션 (구역 D) — "Could I get some water?" · "an extra fork"
  function makeRefillStation(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.4, 0.9, 0.62, std('#f0e6d4', { rough: 0.55 }), 0, 0.45, 0));
    g.add(bx(1.48, 0.06, 0.7, std('#7a4f2a', { rough: 0.45 }), 0, 0.93, 0));
    g.add(bx(1.42, 0.08, 0.64, goldMat, 0, 0.1, 0));
    const t = signTex(512, 200, (ctx, w, h) => {
      ctx.fillStyle = '#faf3e6'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9973a'; ctx.lineWidth = 9; ctx.strokeRect(9, 9, w - 18, h - 18);
      ctx.fillStyle = '#6b4318'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 58px "Noto Sans KR",sans-serif'; ctx.fillText('💧 WATER · 리필', w / 2, 76);
      ctx.font = '800 36px system-ui,sans-serif'; ctx.fillStyle = '#b07a3c'; ctx.fillText('WATER · NAPKIN · FORK', w / 2, 148);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.47), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.5, 0.315); g.add(fp);
    const jug = new THREE.Group(); jug.position.set(-0.36, 0.96, 0.02); g.add(jug);
    jug.add(cy(0.13, 0.15, 0.3, new THREE.MeshStandardMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 0.15, 0, 18));
    jug.add(cy(0.115, 0.115, 0.19, new THREE.MeshStandardMaterial({ color: '#7fc9e8', transparent: true, opacity: 0.72, roughness: 0.1 }), 0, 0.1, 0, 18));
    jug.add(cy(0.06, 0.1, 0.07, std('#e8f2f6', { rough: 0.3 }), 0, 0.33, 0, 14));
    jug.add(bx(0.12, 0.04, 0.03, std('#e8f2f6', { rough: 0.3 }), 0.12, 0.24, 0));
    for (let k = 0; k < 7; k++) g.add(cy(0.05, 0.038, 0.025, std('#f4f8fa', { rough: 0.35 }), 0.02, 0.97 + k * 0.026, 0.14, 14));
    g.add(bx(0.24, 0.14, 0.18, std('#d9d2c4', { rough: 0.5 }), 0.34, 1.03, -0.06));
    g.add(bx(0.16, 0.1, 0.02, whiteMat, 0.34, 1.1, 0.04));
    g.add(bx(0.34, 0.035, 0.2, std('#c9d1d6', { rough: 0.35, metal: 0.6 }), -0.34, 0.955, 0.26));
    for (let k = 0; k < 5; k++) g.add(bx(0.02, 0.012, 0.17, chromeMat, -0.44 + k * 0.05, 0.985, 0.26));
    const rl = new THREE.PointLight('#ffe6b0', 2.0, 1.8, 2); rl.position.set(0, 1.3, 0.2); g.add(rl);
    return g;
  }

  // 상품/반찬 진열 선반 (벽면용)
  function makeProductShelf(x, z, rotY = 0, { w = 1.0, h = 1.4 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const wood = std('#efe6d8', { rough: 0.65 });
    g.add(bx(w, h, 0.08, wood, 0, h / 2, -0.04));
    [0.35, 0.75, 1.12].forEach((y) => g.add(bx(w + 0.02, 0.045, 0.28, std('#d9c9ae', { rough: 0.55 }), 0, y, 0.1)));
    g.add(bx(w, 0.1, 0.28, std('#c9a25e', { rough: 0.45, metal: 0.35 }), 0, 0.05, 0.1));
    const cols = ['#e04a3a', '#f2c53d', '#3fbf7a', '#3a8fe0', '#e88a4a', '#8f6fe0', '#c9402a', '#f0e6d4'];
    [0.4, 0.8, 1.17].forEach((y, ri) => {
      for (let i = 0; i < 5; i++) {
        const c = cols[(ri * 3 + i * 2) % cols.length];
        g.add(cy(0.05, 0.055, 0.15 + (i % 2) * 0.05, std(c, { rough: 0.45 }), -w / 2 + 0.13 + i * (w - 0.22) / 4, y + 0.1, 0.12, 10));
        g.add(cy(0.025, 0.025, 0.04, whiteMat, -w / 2 + 0.13 + i * (w - 0.22) / 4, y + 0.2, 0.12, 8));
      }
    });
    return g;
  }

  // 주문 카운터 (구역 B)
  function makeOrderCounter(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.56, 0.94, 0.66, std('#f3e7d3', { rough: 0.6 }), 0, 0.47, 0));
    g.add(bx(1.64, 0.07, 0.76, std('#4a3323', { rough: 0.4 }), 0, 0.98, 0));
    g.add(bx(1.58, 0.09, 0.68, goldMat, 0, 0.1, 0));
    const t = signTex(512, 200, (ctx, w, h) => {
      ctx.fillStyle = '#f7eddc'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 9; ctx.strokeRect(9, 9, w - 18, h - 18);
      ctx.fillStyle = '#7a2f1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 66px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('📋 ORDER · 주문', w / 2, 80);
      ctx.font = '800 36px system-ui,sans-serif'; ctx.fillStyle = '#b07a3c'; ctx.fillText('COULD I HAVE THE PASTA?', w / 2, 150);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.5), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.52, 0.335); g.add(fp);
    // 주문 태블릿 + 영수증 줄 + 메뉴북 + 호출 벨
    const tab = new THREE.Group(); tab.position.set(-0.3, 1.06, 0.02); tab.rotation.x = -0.25; g.add(tab);
    tab.add(bx(0.44, 0.05, 0.34, darkMat, 0, 0.02, 0));
    tab.add(cy(0.045, 0.055, 0.1, darkMat, 0, -0.03, 0, 10));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.28), new THREE.MeshBasicMaterial({ map: signTex(256, 190, (ctx, w, h) => {
      ctx.fillStyle = '#10262e'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.font = '900 30px system-ui,sans-serif'; ctx.fillText('ORDER', w / 2, 42);
      ctx.fillStyle = '#d7fff2'; ctx.font = '700 22px system-ui,sans-serif'; ctx.fillText('PASTA ×1', w / 2, 88); ctx.fillText('SALAD ×1', w / 2, 122); ctx.fillText('LEMONADE ×2', w / 2, 154);
    }) }));
    scr.rotation.x = -Math.PI / 2; scr.position.set(0, 0.047, 0.01); tab.add(scr);
    // 주문 전표 꽂이
    g.add(bx(0.18, 0.02, 0.14, chromeMat, 0.12, 1.03, -0.22));
    for (let k = 0; k < 4; k++) { const slip = bx(0.12, 0.11, 0.008, whiteMat, 0.12, 1.1 + k * 0.004, -0.22 + k * 0.01); slip.rotation.x = -0.1; g.add(slip); }
    // 메뉴북 2권 · 벨
    g.add(bx(0.32, 0.03, 0.24, std('#8f2d22', { rough: 0.7 }), 0.5, 1.03, 0.04));
    g.add(bx(0.3, 0.025, 0.22, std('#c9973a', { rough: 0.7 }), 0.48, 1.06, 0.05));
    const bellBase = cy(0.08, 0.1, 0.03, goldMat, 0.48, 1.12, -0.2, 18); g.add(bellBase);
    g.add(sp(0.075, goldMat, 0.48, 1.16, -0.2, 18));
    return g;
  }

  // 계산대 (구역 E)
  function makeCheckoutCounter(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.55, 0.96, 0.68, std('#f4efe6', { rough: 0.55 }), 0, 0.48, 0));
    g.add(bx(1.62, 0.07, 0.78, std('#2b2f36', { rough: 0.35, metal: 0.15 }), 0, 0.995, 0));
    g.add(bx(1.56, 0.08, 0.7, goldMat, 0, 0.1, 0));
    const t = signTex(512, 200, (ctx, w, h) => {
      ctx.fillStyle = '#f4efe6'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#3b2a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 66px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('💳 CHECK · PAY HERE', w / 2, 80);
      ctx.font = '800 38px system-ui,sans-serif'; ctx.fillStyle = '#b07a3c'; ctx.fillText('CHECK · CARD · SPLIT', w / 2, 150);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.52), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.52, 0.345); g.add(fp);
    // 포스기 (모니터 + 받침 + 화면)
    const pos = new THREE.Group(); pos.position.set(-0.14, 1.03, 0); g.add(pos);
    pos.add(bx(0.5, 0.07, 0.4, darkMat, 0, 0.035, 0));
    pos.add(cy(0.045, 0.055, 0.26, darkMat, 0, 0.2, 0, 10));
    const screen = bx(0.6, 0.4, 0.05, darkMat, 0, 0.52, 0); screen.rotation.x = -0.25; pos.add(screen);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), new THREE.MeshBasicMaterial({ map: signTex(256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#0e2a3a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#67e8f9'; ctx.font = '900 44px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('POS', w / 2, 54);
      ctx.fillStyle = '#b7f5d8'; ctx.font = '800 24px system-ui,sans-serif'; ctx.fillText('PASTA 15,000', w / 2, 98); ctx.fillText('SALAD 12,000', w / 2, 130); ctx.fillText('TOTAL 27,000', w / 2, 156);
    }) }));
    scr.position.set(0, 0.52, 0.028); scr.rotation.x = -0.25; pos.add(scr);
    // 카드 리더
    const reader = bx(0.2, 0.07, 0.28, std('#333b38', { rough: 0.45 }), 0.56, 0.045, 0.16); reader.rotation.x = 0.12; pos.add(reader);
    const led = bx(0.08, 0.015, 0.03, new THREE.MeshBasicMaterial({ color: '#4dff9d' }), 0.56, 0.085, 0.04); pos.add(led);
    // 영수증 프린터 + 종이
    pos.add(bx(0.24, 0.13, 0.24, std('#e8e4dc', { rough: 0.5 }), 0.55, 0.065, -0.18));
    pos.add(bx(0.12, 0.01, 0.16, whiteMat, 0.55, 0.14, -0.12));
    // 포장 봉투·테이프 소품
    g.add(bx(0.26, 0.2, 0.03, std('#f5f1e6', { rough: 0.7 }), 0.3, 1.15, -0.28));
    return g;
  }

  // 포장대 (구역 E)
  function makeTakeoutTable(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.3, 0.06, 0.74, std('#c9975a', { rough: 0.55 }), 0, 0.78, 0));
    g.add(bx(1.36, 0.03, 0.8, std('#e0b478', { rough: 0.5 }), 0, 0.815, 0));
    [[-0.56, -0.28], [0.56, -0.28], [-0.56, 0.28], [0.56, 0.28]].forEach(([dx, dz]) => g.add(cy(0.03, 0.035, 0.78, std('#5f3a1c', { rough: 0.6 }), dx, 0.39, dz, 8)));
    // 앞면 라벨
    const t = signTex(512, 130, (ctx, w, h) => {
      ctx.fillStyle = '#1f232b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 54px "Noto Sans KR",sans-serif'; ctx.fillText('🥡 TO GO · 포장', w / 2, h / 2 + 2);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.28), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.5, 0.375); g.add(fp);
    // 포장 용기 더미 · 비닐봉지 · 반찬통 스택
    for (let i = 0; i < 3; i++) {
      g.add(bx(0.3, 0.09, 0.22, std(i % 2 ? '#2e333b' : '#f5f1e6', { rough: 0.55 }), -0.36, 0.86 + i * 0.095, 0.02));
      g.add(bx(0.31, 0.02, 0.23, std('#f5f1e6', { rough: 0.55 }), -0.36, 0.865 + i * 0.095, 0.02));
    }
    for (let i = 0; i < 4; i++) g.add(cy(0.1, 0.085, 0.07, new THREE.MeshStandardMaterial({ color: '#f0ede2', transparent: true, opacity: 0.86, roughness: 0.5 }), 0.06, 0.85 + i * 0.075, -0.12, 16));
    // 비닐봉지 (반투명)
    const bag = sp(0.16, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.7 }), 0.36, 0.98, 0.08, 12); bag.scale.set(1, 1.15, 0.8); g.add(bag);
    const bagTop = bx(0.16, 0.1, 0.02, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, roughness: 0.7 }), 0.36, 1.17, 0.08); g.add(bagTop);
    // 테이프 디스펜서 + 라벨 스티커
    g.add(cy(0.055, 0.055, 0.06, std('#c9a25e', { rough: 0.45 }), 0.2, 0.86, 0.24, 14));
    g.add(bx(0.14, 0.01, 0.1, whiteMat, -0.1, 0.83, 0.24));
    return g;
  }

  // 포장 카트 (구역 E 남쪽)
  function makeTakeoutCart(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(0.72, 0.05, 0.48, std('#4a3a2c', { rough: 0.5 }), 0, 0.72, 0));
    g.add(bx(0.68, 0.04, 0.44, std('#d8d2c8', { rough: 0.5 }), 0, 0.32, 0));
    [[-0.32, -0.2], [0.32, -0.2], [-0.32, 0.2], [0.32, 0.2]].forEach(([dx, dz]) => g.add(cy(0.022, 0.022, 0.7, chromeMat, dx, 0.37, dz, 8)));
    [[-0.32, -0.2], [0.32, -0.2], [-0.32, 0.2], [0.32, 0.2]].forEach(([dx, dz]) => g.add(cy(0.045, 0.045, 0.03, darkMat, dx, 0.05, dz, 8)));
    g.add(bx(0.3, 0.12, 0.24, std('#f5f1e6', { rough: 0.55 }), -0.15, 0.8, 0)); g.add(bx(0.3, 0.09, 0.24, std('#2e333b', { rough: 0.55 }), -0.15, 0.9, 0));
    g.add(bx(0.26, 0.16, 0.2, std('#f5f1e6', { rough: 0.55 }), 0.18, 0.82, 0.02));
    for (let k = 0; k < 5; k++) g.add(cy(0.05, 0.04, 0.22, std('#f0ede2', { rough: 0.5 }), 0.22, 0.5 + 0.0, -0.02 + k * 0.0, 10));
    return g;
  }

  // 포장 박스 적재대 (바닥에 쌓인 박스 + 비닐봉지)
  function makeBoxStack(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(0.56, 0.34, 0.44, std('#c9975a', { rough: 0.75 }), 0, 0.17, 0));
    g.add(bx(0.5, 0.3, 0.4, std('#d6a468', { rough: 0.75 }), 0.02, 0.49, 0.01));
    g.add(bx(0.56, 0.02, 0.06, std('#f5f1e6', { rough: 0.7 }), 0, 0.17, 0.225));
    g.add(bx(0.3, 0.2, 0.3, std('#2e333b', { rough: 0.6 }), 0.5, 0.1, 0.12));
    const bag = sp(0.17, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, roughness: 0.7 }), -0.42, 0.17, 0.1, 12); bag.scale.set(1, 1.05, 0.85); g.add(bag);
    return g;
  }

  // 스탠드 (줄 서기)
  function makeStanchion(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    g.add(cy(0.17, 0.2, 0.05, goldMat, 0, 0.03, 0, 18));
    g.add(cy(0.026, 0.03, 0.92, goldMat, 0, 0.5, 0, 12));
    g.add(sp(0.06, goldMat, 0, 0.98, 0, 14));
    return g;
  }

  // A형 입간판 (매운맛 · 알레르기 · 양파 빼기 안내)
  function makeAllergySign(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = 0.5; group.add(g);
    const red = std('#c9302a', { rough: 0.6 });
    const a = bx(0.36, 0.62, 0.03, red, 0, 0.32, -0.1); a.rotation.x = 0.28; g.add(a);
    const b = bx(0.36, 0.62, 0.03, red, 0, 0.32, 0.1); b.rotation.x = -0.28; g.add(b);
    const t = signTex(160, 240, (ctx, w, h) => {
      ctx.fillStyle = '#c9302a'; ctx.fillRect(0, 0, w, h);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 54px system-ui,sans-serif'; ctx.fillText('🌶️', w / 2, 44);
      ctx.fillStyle = '#fff3df'; ctx.font = '900 26px system-ui,sans-serif'; ctx.fillText('SPICY?', w / 2, 92);
      ctx.fillText('NO ONIONS?', w / 2, 126);
      ctx.fillText('ALLERGY?', w / 2, 160);
      ctx.font = '800 22px "Noto Sans KR",sans-serif'; ctx.fillText('매워요? · 양파 빼기', w / 2, 200);
    });
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.31, 0.48), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p1.position.set(0, 0.33, 0.135); p1.rotation.x = -0.28; g.add(p1);
    return g;
  }

  function makePoster(title, sub, c1, c2, emoji) {
    return signTex(512, 512, (ctx, w, h) => {
      const grd = ctx.createLinearGradient(0, 0, w, h); grd.addColorStop(0, c1); grd.addColorStop(1, c2);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.22, 150, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(20,10,5,.12)'; ctx.beginPath(); ctx.arc(w * 0.22, h * 0.8, 120, 0, Math.PI * 2); ctx.fill();
      ctx.font = '900 170px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emoji, w / 2, h * 0.36);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 84px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(title, w / 2, h * 0.62);
      ctx.font = '800 46px system-ui,sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillText(sub, w / 2, h * 0.79);
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
    });
  }

  // 벽면 구역별 핵심 영어 문장 보드 (그 구역의 3문제 목표 표현)
  function makePhraseBoard(title, lines, x, y, z, rotY = 0, { w = 1.5, h = 0.95 } = {}) {
    const t = signTex(1024, 640, (ctx, cw, ch) => {
      ctx.fillStyle = '#1d120b'; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#e0b96a'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, cw - 24, ch - 24);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 56px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(title, cw / 2, 78);
      ctx.fillStyle = '#d9b25f'; ctx.fillRect(90, 118, cw - 180, 4);
      ctx.textAlign = 'left'; ctx.fillStyle = '#fff6e4';
      const fs = Math.max(...lines.map((l) => l.length)) > 34 ? 40 : 46;
      lines.forEach((ln, i) => {
        ctx.font = `800 ${fs}px "Segoe UI", system-ui, sans-serif`;
        ctx.fillStyle = '#ffcf5a'; ctx.fillText(String(i + 1) + '.', 64, 190 + i * 120);
        ctx.fillStyle = '#fff6e4'; ctx.fillText(ln, 112, 190 + i * 120);
      });
    });
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(w + 0.1, h + 0.1, 0.06, std('#2b1b10', { rough: 0.55 }), 0, 0, -0.035));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    face.position.z = 0.006; g.add(face);
    return g;
  }

  // ---------- 소품 배치 ----------
  const obstacles = [];
  const obs = (x, z, r) => obstacles.push({ x, z, r });

  // ── A 자리 안내 & 입장 (cols 0-1 × rows 0-5)
  makeWaitingBench(-7.55, 4, 0); obs(-7.55, 4, 0.52);
  makeGreeterDesk(-6, 4, 0); obs(-6, 4, 0.55);
  makePlant(-7.62, 0); obs(-7.62, 0, 0.28);
  makeMenuStand(-6, -2, 0.16); obs(-6, -2, 0.45);
  makeTicketKiosk(-7.6, -4, 0.5); obs(-7.6, -4, 0.3);
  makePlant(-7.72, 5.5, 0.9); obs(-7.72, 5.5, 0.24); // 시작 지점 옆 장식 (앞-왼쪽 모서리)
  // 입구 웰컴 매트
  const welcomeTex = signTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7a2f1a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e0b96a'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 88px system-ui,sans-serif'; ctx.fillText('WELCOME', w / 2, h / 2 - 18);
    ctx.font = '800 42px "Noto Sans KR",sans-serif'; ctx.fillText('영고 레스토랑 · YG RESTAURANT', w / 2, h / 2 + 62);
  });
  const welcome = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.78), new THREE.MeshBasicMaterial({ map: welcomeTex }));
  welcome.rotation.x = -Math.PI / 2; welcome.position.set(-7, 0.014, 5.05); group.add(welcome);
  // 오늘의 메뉴판 (뒤벽 · A 구역)
  {
    const pb = boardMesh(signTex(768, 512, (ctx, w, h) => {
      ctx.fillStyle = '#20140c'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 10; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.font = '900 64px "Noto Sans KR","Apple SD Gothic Neo",sans-serif';
      ctx.fillText('🍽️ YOUNGGO RESTAURANT · MENU', w / 2, 92);
      ctx.fillStyle = '#d9b25f'; ctx.fillRect(60, 122, w - 120, 4);
      const rows = [['PASTA  파스타', '15,000'], ['PIZZA  피자', '18,000'], ['STEAK  스테이크', '25,000'], ['SALAD  샐러드', '12,000']];
      rows.forEach(([a, b], i) => {
        ctx.fillStyle = '#fff3df'; ctx.font = '800 44px "Noto Sans KR",sans-serif'; ctx.textAlign = 'left'; ctx.fillText(a, 68, 196 + i * 74);
        ctx.textAlign = 'right'; ctx.fillStyle = '#ffd98a'; ctx.fillText('₩ ' + b, w - 68, 196 + i * 74);
      });
      ctx.textAlign = 'center'; ctx.fillStyle = '#b89a6a'; ctx.font = '700 30px system-ui,sans-serif'; ctx.fillText('OPEN 11:00 – 22:00 · TABLE FOR TWO, PLEASE', w / 2, h - 34);
    }), 1.7, 1.12, { frame: '#d9b25f', frameW: 0.07 });
    pb.position.set(-6.1, 1.42, -5.86); group.add(pb);
  }
  // 벽 시계 (왼쪽 벽 x=-7.9)
  {
    const clockTex = signTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 118, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5a3a24'; ctx.lineWidth = 12; ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.fillStyle = '#5a3a24'; ctx.beginPath(); ctx.arc(w / 2 + Math.cos(a) * 94, h / 2 + Math.sin(a) * 94, 6, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#2b1b10'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w / 2 + 46, h / 2 - 34); ctx.stroke();
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w / 2 - 14, h / 2 - 64); ctx.stroke();
      ctx.fillStyle = '#c9a25e'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 12, 0, Math.PI * 2); ctx.fill();
    });
    const ck = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }));
    ck.rotation.y = Math.PI / 2; ck.position.set(-7.86, 2.12, 3.8); group.add(ck);
  }
  // 왼쪽 벽 포스터 2장
  {
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: makePoster('TABLE FOR TWO', 'HOST STAND · SEATING', '#7a2f1a', '#d17a3a', '🛎️') }));
    p1.rotation.y = Math.PI / 2; p1.position.set(-7.86, 1.45, -1.2); group.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: makePoster('RESERVATION', 'BOOK A TABLE', '#1f4d6b', '#5fa8c9', '📅') }));
    p2.rotation.y = Math.PI / 2; p2.position.set(-7.86, 1.45, -2.6); group.add(p2);
  }

  // ── B 주문하기 (cols 2-4 × rows 0-1) — 대형 메뉴판 · 주문 카운터 · 파스타 식탁 · 메뉴 거치대 · 핵심 문장 보드
  {
    const mb = boardMesh(signTex(900, 512, (ctx, w, h) => {
      ctx.fillStyle = '#1c120b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 10; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.font = '900 62px "Noto Sans KR","Apple SD Gothic Neo",sans-serif';
      ctx.fillText('📋 MENU · 메뉴판', w / 2, 82);
      ctx.fillStyle = '#d9b25f'; ctx.fillRect(56, 108, w - 112, 4);
      const rows = [['PASTA', '15,000'], ['PIZZA', '18,000'], ['STEAK', '25,000'], ['SALAD', '12,000'], ['SOUP', '8,000'], ['LEMONADE', '5,000']];
      rows.forEach(([a, b], i) => {
        const col = i < 3 ? 0 : 1, row = i % 3;
        const cx0 = 60 + col * (w - 120) / 2, cw = (w - 120) / 2 - 20;
        ctx.fillStyle = 'rgba(255,243,223,.07)'; roundRect(ctx, cx0, 132 + row * 112, cw, 92, 14); ctx.fill();
        ctx.fillStyle = '#fff3df'; ctx.font = '800 44px system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.fillText(a, cx0 + 20, 190 + row * 112);
        ctx.textAlign = 'right'; ctx.fillStyle = '#ffd98a'; ctx.fillText('₩ ' + b, cx0 + cw - 20, 190 + row * 112);
      });
      ctx.textAlign = 'center'; ctx.fillStyle = '#b89a6a'; ctx.font = '700 30px system-ui,sans-serif'; ctx.fillText('ORDER AT THE COUNTER · COULD I HAVE THE PASTA?', w / 2, h - 30);
    }), 2.05, 1.16, { frame: '#d9b25f', frameW: 0.07 });
    mb.position.set(-2.85, 1.52, -5.86); group.add(mb);
  }
  makeOrderCounter(-2.9, -4.9, 0); obs(-2.9, -4.9, 0.56);
  makeTable(-0.2, -4.82, 0, { chairs: 2, dish: 'pasta' }); obs(-0.2, -4.82, 0.62);
  makeMenuStand(-1.45, -2.32, -0.3); obs(-1.45, -2.32, 0.4);
  makeProductShelf(-0.6, -2.22, Math.PI, { w: 1.1, h: 1.35 }); obs(-0.6, -2.22, 0.28);
  // 메뉴 추천 포스터 (서벽 x=-4 안쪽 면, 문 1 위쪽)
  {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePoster('MENU', 'ORDER & ENJOY', '#5a2418', '#c06a3a', '📋') }));
    p.position.set(1.2, 1.55, -5.86); group.add(p);
  }
  // 주문하기 구역 문장 보드 (서쪽 벽 x=-4)
  makePhraseBoard('📋 ORDERING', [
    'Could I have the pasta?',
    "Is it spicy? I'm allergic to peanuts.",
    'Could I have a glass of lemonade?',
  ], -3.86, 2.35, -4.6, Math.PI / 2, { w: 1.35, h: 0.85 });

  // ── C 맛 & 맞춤 주문 (cols 5-7 × rows 0-2) — 샐러드 토핑 바 · 소스·드레싱 선반 · 음료 냉장고 · 알레르기 입간판
  makeSaladBar(6.82, -5.32, 0); obs(6.82, -5.32, 0.62);
  makeAllergySign(4.1, -4.4); obs(4.1, -4.4, 0.24);
  makeSauceRack(-3.0); // 서쪽 벽 x=2 안쪽 면
  makeDrinkFridge(7.64, -3.7, -Math.PI / 2); obs(7.64, -3.7, 0.32);
  // 뒷벽 핵심 문장 보드 (샐러드 바 위)
  makePhraseBoard('🥗 TASTE & CUSTOMIZATION', [
    'No onions, please.',
    'Could I have the dressing on the side?',
    'Could I get some extra sauce?',
  ], 4.9, 1.72, -5.86, 0, { w: 1.55, h: 0.9 });

  // ── D 식사 & 리필 (cols 2-4 × rows 2-5) — 식탁 3개(파스타 · 피자 · 스테이크) · 물·리필 스테이션 · 정수기
  makeTable(0, 0, 0, { chairs: 2, dish: 'pasta' }); obs(0, 0, 0.62);
  makeTable(-2, 2, Math.PI / 2, { chairs: 2, dish: 'pizza' }); obs(-2, 2, 0.62);
  makeTable(-2.2, 4.4, 0, { chairs: 2, dish: 'steak' }); obs(-2.2, 4.4, 0.62);
  makeRefillStation(0, 4, 0); obs(0, 4, 0.56);
  makeWaterDispenser(0.3, 5.55, Math.PI); obs(0.3, 5.55, 0.36);
  makeProductShelf(1.78, 5.0, -Math.PI / 2, { w: 1.0, h: 1.3 }); obs(1.78, 5.0, 0.28);
  // 서쪽 벽 포스터 3장
  {
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: makePoster('PASTA', 'AL DENTE', '#6e2f1a', '#d08a3a', '🍝') }));
    p1.rotation.y = Math.PI / 2; p1.position.set(-3.86, 1.48, -0.7); group.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: makePoster('STEAK', 'GRILLED & JUICY', '#5a2418', '#b0562f', '🥩') }));
    p2.rotation.y = Math.PI / 2; p2.position.set(-3.86, 1.48, 1.8); group.add(p2);
    const p3 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: makePoster('REFILL', 'WATER · FORK · NAPKIN', '#2f4a1c', '#6a9a3a', '💧') }));
    p3.rotation.y = Math.PI / 2; p3.position.set(-3.86, 1.48, 4.5); group.add(p3);
  }
  // 북벽(z=-2) 포스터 3장
  {
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePoster('PIZZA', 'FRESH & HOT', '#6e2f1a', '#d17a3a', '🍕') }));
    p1.position.set(-2.2, 1.48, -1.86); group.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePoster('SALAD', 'DRESSING ON THE SIDE', '#2f4a1c', '#6a9a3a', '🥗') }));
    p2.position.set(-0.2, 1.48, -1.86); group.add(p2);
    const p3 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePoster('REFILL', 'JUST ASK!', '#1f4d6b', '#5fa8c9', '♻️') }));
    p3.position.set(1.2, 1.48, -1.86); group.add(p3);
  }
  // 식사 & 리필 구역 문장 보드 (앞벽 z=5.9 안쪽 면)
  makePhraseBoard('🍝 DINING & REFILLS', [
    'Could I get some water?',
    'Could I get an extra fork, please?',
    'Excuse me, I think this is the wrong dish.',
  ], -1.0, 1.7, 5.86, Math.PI, { w: 1.5, h: 0.9 });

  // ── E 계산 & 포장 (cols 5-7 × rows 3-5) — 계산대 · 카드 리더 · 영수증 프린터 · 포장대 · 포장 카트 · 종이봉투 적재대 · EXIT
  makeCheckoutCounter(4, 4, 0); obs(4, 4, 0.56);
  makeStanchion(6, 2);
  makePlant(7.6, 5.6); obs(7.6, 5.6, 0.3);
  makeTakeoutTable(4, 2.1, 0); obs(4, 2.1, 0.46);
  makeTakeoutCart(6.55, 5.2, 0); obs(6.55, 5.2, 0.45);
  makeBoxStack(5.05, 5.42, 0.2); obs(5.05, 5.42, 0.36);
  // 북벽 (z=0) 결제 안내 보드
  {
    const t = signTex(768, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1f232b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 66px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('💳 CHECK · CARD · SPLIT OK', w / 2, 86);
      ctx.font = '800 42px system-ui,sans-serif'; ctx.fillStyle = '#fff3df'; ctx.fillText('CHECK · CARD · SPLIT · RECEIPT · TO GO 🥡', w / 2, 168);
    });
    const b = boardMesh(t, 2.3, 0.76, { frame: '#d9b25f', frameW: 0.06 });
    b.position.set(4.3, 2.1, 0.14); group.add(b);
  }
  // 계산 & 포장 구역 문장 보드 (북벽 z=0 오른쪽)
  makePhraseBoard('🧾 CHECK & TAKEOUT', [
    'Could we get the check?',
    'Could I get this to go, please?',
    'Can we split the bill?',
  ], 6.55, 1.55, 0.14, 0, { w: 1.45, h: 0.88 });
  // 남벽 포장 간판 · 동쪽 벽 선반·포스터
  {
    const t = signTex(768, 200, (ctx, w, h) => {
      ctx.fillStyle = '#1f232b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 66px "Noto Sans KR",sans-serif'; ctx.fillText('🥡 TO GO · 포장 · 포장해 드려요', w / 2, h / 2 + 2);
    });
    const m2 = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.56), new THREE.MeshBasicMaterial({ map: t }));
    m2.position.set(6.4, 2.05, 5.86); m2.rotation.y = Math.PI; group.add(m2);
  }
  makeProductShelf(2.22, 4.6, Math.PI / 2, { w: 0.8, h: 1.1 });
  {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: makePoster('THANK YOU', 'SEE YOU AGAIN', '#1c5c46', '#4fa884', '🙏') }));
    p.position.set(2.14, 1.5, 5.3); p.rotation.y = Math.PI / 2; group.add(p);
  }

  // ---------- 구역 표지 (벽면 간판 + 떠 있는 이름표) ----------
  const ZONE_SIGN = {
    A: { text: '🛎️ HOST STAND & SEATING · 자리 안내', x: -7.86, y: 2.08, z: -3.0, rotY: Math.PI / 2, w: 1.95 },
    B: { text: '📋 ORDERING · 주문하기', x: -3.86, y: 1.98, z: -2.9, rotY: Math.PI / 2, w: 1.7 },
    C: { text: '🥗 TASTE & CUSTOMIZATION · 맛·맞춤', x: 5.2, y: 2.1, z: -0.14, rotY: Math.PI, w: 2.2 },
    D: { text: '🍝 DINING & REFILLS · 식사·리필', x: -1.0, y: 2.14, z: -1.86, rotY: 0, w: 2.3 },
    E: { text: '🧾 CHECK & TAKEOUT · 계산·포장', x: 5.6, y: 2.14, z: 0.14, rotY: 0, w: 2.1 },
  };
  ZONE_IDS.forEach((z) => {
    const s = ZONE_SIGN[z];
    const t = signTex(1024, 140, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(24,14,8,.82)'; roundRect(ctx, 4, 4, w - 8, h - 8, 40); ctx.fill();
      ctx.strokeStyle = '#e0b96a'; ctx.lineWidth = 6; roundRect(ctx, 8, 8, w - 16, h - 16, 36); ctx.stroke();
      ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 62px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(s.text, w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.w * 0.137), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(s.x, s.y, s.z); m.rotation.y = s.rotY; group.add(m);
  });
  // 머리 위 구역 이름표 (스프라이트)
  ZONE_IDS.forEach((z) => {
    const b = ZONE_BOUNDS[z];
    const name = `${ZONE_EMOJI[z]} ${st('zone.' + z)}`;
    const sp1 = labelSprite(name, { bg: 'rgba(20,12,8,.72)', color: '#ffe9c4', size: 30, border: '#e0b96a', pad: 14 });
    sp1.scale.multiplyScalar(0.62);
    sp1.position.set((b.x1 + b.x2) / 2, 2.55, (b.z1 + b.z2) / 2);
    group.add(sp1);
  });
  // 큰 간판 (뒤벽 위 · 외벽 상단)
  {
    const t = signTex(1536, 160, (ctx, w, h) => {
      ctx.fillStyle = '#1c120b'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffcf5a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 82px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🍽️ 영고 레스토랑  YOUNGGO RESTAURANT', w / 2, h / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.62), new THREE.MeshBasicMaterial({ map: t }));
    sign.position.set(0, 2.88, -6.17); group.add(sign);
  }
  // 앞벽(안쪽 면 z=5.9) 안내
  {
    const t = signTex(1024, 150, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(24,14,8,.85)'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 60px "Noto Sans KR",sans-serif'; ctx.fillText('🚪 문 앞에서 영어 문제 3개를 풀고 EXIT로 탈출!', w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(-6, 2.25, 5.86); m.rotation.y = Math.PI; group.add(m);
  }

  // ---------- 구역별 조명 (A 자리 안내=따뜻한 호박 · B 주문=주홍 · C 맞춤=프레시 그린 · D 식사=살구 · E 계산=골드) ----------
  [[-6, 3.2, 1.5, '#ffd9a8', 8], [-1, 3.0, -4, '#ffc9a0', 8], [5, 3.2, -3, '#c9f0b8', 9], [-1, 3.2, 2, '#ffcf9a', 8], [5, 3.2, 3.2, '#ffd27a', 9]].forEach(([x, y, z, c, i]) => {
    const l = new THREE.PointLight(c, i, 10, 2); l.position.set(x, y, z); group.add(l);
  });
  // EXIT 간판 초록빛 (살짝)
  const exitAmbient = new THREE.PointLight('#35ffa0', 3, 5, 2); exitAmbient.position.set(7.2, 2.3, 3); group.add(exitAmbient);

  // ---------- 먼지 입자 ----------
  {
    const n = 60; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); const meta = [];
    for (let i = 0; i < n; i++) { meta.push({ x: -7.4 + Math.random() * 14.8, y: 0.6 + Math.random() * 1.8, z: -5.4 + Math.random() * 10.8, ph: Math.random() * 6.28, sp: 0.1 + Math.random() * 0.2 }); pos[i * 3] = meta[i].x; pos[i * 3 + 1] = meta[i].y; pos[i * 3 + 2] = meta[i].z; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#fff2d8', size: 0.035, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }));
    group.add(pts);
    addUpdater((dt, t) => { const a = geo.attributes.position.array; for (let i = 0; i < n; i++) { const m = meta[i]; a[i * 3 + 1] = m.y + Math.sin(t * m.sp + m.ph) * 0.25; a[i * 3] = m.x + Math.cos(t * m.sp * 0.7 + m.ph) * 0.15; } geo.attributes.position.needsUpdate = true; });
  }

  return {
    group,
    bounds: { W, D, H: OUTER_H },
    center: new THREE.Vector3(0, 0, 0),
    exitPosition: { x: 7.0, z: 3 },
    walkBounds: { minX: -7.66, maxX: 7.66, minZ: -5.66, maxZ: 5.66 },
    obstacles,
    doors: doorObjs,
    setDoorOpen, isDoorOpen,
    update(dt, t) { updaters.forEach((fn) => { try { fn(dt, t); } catch (e) { console.warn('[restaurant updater]', e); } }); },
  };
}
