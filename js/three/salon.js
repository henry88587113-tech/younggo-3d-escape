// 영고학원 3D 영어 방탈출 — 💇 영어 헤어샵 3D 미로형 방탈출 공간 (구역 5개 · 문 5개 · 실제 소품)
//  · 8×6 칸(2m = 16m×12m) 미로: 높은 파티션 벽 · 복도 · 막다른 길 · 우회로
//  · A 체크인 & 예약(안내 데스크·대기 소파·가격표·예약 보드) → B 헤어컷 상담(거울·미용 의자·스타일 북·트림/뱅스/레이어 안내판)
//  → C 샴푸 & 워시(샴푸대·세면대·수건걸이·거품) → D 염색 & 펌(후드 드라이기·염색 카트·컬러 칩 선반·포스터)
//  → E 스타일링 & 계산(드라이 의자·카운터·포스기·카드 리더·팁·영수증·EXIT 간판)
import { THREE, canvasTex, labelSprite, roundRect } from './engine.js';
import {
  MAZE, ZONE_BOUNDS, ZONE_IDS, ZONE_EMOJI, DOORS, DOOR_OPENING, computeWalls, cellCenter,
  st, pickLang,
} from '../data/salon.js?v=20261222-restaurant1';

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
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#d6b38a'; ctx.fillRect(0, 0, w, h);
      const rows = 8, pw = w / 2, ph = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let k = 0; k < 2; k++) {
          const x = k * pw + (r % 2 ? pw / 2 : 0);
          ctx.fillStyle = ['#d9b890', '#cfa97e', '#d3ae84', '#dbbd97'][(r + k) % 4];
          ctx.fillRect(((x % w) + w) % w - 0, r * ph, pw - 2, ph - 2);
          ctx.fillStyle = 'rgba(120,80,40,.08)';
          for (let g = 0; g < 4; g++) ctx.fillRect(x + 8, r * ph + 8 + g * 14, pw - 20, 2);
        }
      }
      ctx.strokeStyle = 'rgba(120,82,44,.35)'; ctx.lineWidth = 2;
      for (let r = 0; r <= rows; r++) { ctx.beginPath(); ctx.moveTo(0, r * ph); ctx.lineTo(w, r * ph); ctx.stroke(); }
    }, { repeat: [4, 6] });
  }
  // B 헤어컷 상담 — 로즈 체커 타일
  if (zone === 'B') {
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#f2d2d6'; ctx.fillRect(0, 0, w, h);
      const n = 6, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#e6bcc4' : '#f7e1e4';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      }
      ctx.strokeStyle = '#cfa0ab'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 2] });
  }
  // C 샴푸 & 워시 — 아쿠아 타일
  if (zone === 'C') {
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#bfe6e7'; ctx.fillRect(0, 0, w, h);
      const n = 8, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#a9d8db' : '#c9eef0';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
        ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(i * s + 4, j * s + 4, s * 0.35, 3);
      }
      ctx.strokeStyle = '#7fb9bf'; ctx.lineWidth = 2;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 3] });
  }
  if (zone === 'D') {
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#ebe4f6'; ctx.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#ded4f0' : '#f4effa';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
        ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(i * s + 8, j * s + 8, s * 0.3, 4);
      }
      ctx.strokeStyle = '#bcaed8'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 4] });
  }
  // E 계산대 · EXIT — 다크 슬레이트 + 골드 줄눈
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

export function buildSalon(scene, { tex } = {}) {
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
  // 뒤 (z=-6.05) · 왼쪽 (x=-8.05) · 앞 (z=6.05) · 오른쪽 (x=8.05, EXIT 개구부 z 2.42~3.58)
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
  // 문 n = 구역 n 끝 경계 → 구역 색과 맞춤: A(체크인) 골드 · B(상담) 로즈 · C(샴푸) 틸 · D(염색·펌) 퍼플 · EXIT 그린
  const ZONE_DOOR_COLOR = { A: '#b8862f', B: '#b24d5c', C: '#1f8f96', D: '#6b52a8', E: '#b8862f', EXIT: '#1c8f5a' };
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
    // 패널 장식 테두리 + 번호판 (도착하는 쪽 = -x 면)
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
      if (dr.matGlow) dr.matGlow.material.opacity = dr.open ? 0.25 + Math.sin(t * 3.2) * 0.12 : 0.08;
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

  // ---------- 소품 헬퍼 ----------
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

  function makeSofa(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    const fabric = std('#c96a78', { rough: 0.9 });
    const fabric2 = std('#d67c88', { rough: 0.9 });
    g.add(bx(0.74, 0.26, 1.5, fabric, 0, 0.3, 0));
    g.add(bx(0.2, 0.58, 1.5, fabric, -0.3, 0.62, 0));
    g.add(bx(0.74, 0.16, 0.14, fabric2, 0, 0.52, -0.68));
    g.add(bx(0.74, 0.16, 0.14, fabric2, 0, 0.52, 0.68));
    [-0.36, 0.36].forEach((dz) => { const c = bx(0.56, 0.12, 0.6, fabric2, 0.04, 0.46, dz); c.geometry = new THREE.BoxGeometry(0.56, 0.12, 0.6); g.add(c); });
    [[-0.28, -0.62], [-0.28, 0.62], [0.28, -0.62], [0.28, 0.62]].forEach(([dx, dz2]) => g.add(cy(0.03, 0.03, 0.16, goldMat, dx, 0.08, dz2, 8)));
    // 쿠션 2개
    const p1 = bx(0.12, 0.32, 0.32, std('#f2d38a', { rough: 0.85 }), -0.16, 0.64, -0.42); p1.rotation.z = 0.25; g.add(p1);
    const p2 = bx(0.12, 0.3, 0.3, std('#8fd1c8', { rough: 0.85 }), -0.16, 0.63, 0.4); p2.rotation.z = 0.22; g.add(p2);
    return g;
  }

  function makeReceptionDesk(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    const bodyMat = std('#f3e7d3', { rough: 0.6 });
    g.add(bx(1.5, 0.94, 0.62, bodyMat, 0, 0.47, 0));
    g.add(bx(1.58, 0.07, 0.72, std('#4a3323', { rough: 0.4 }), 0, 0.98, 0));
    g.add(bx(1.52, 0.1, 0.64, goldMat, 0, 0.12, 0));
    // 앞면 패널 (리셉션 글자)
    const frontTex = signTex(512, 220, (ctx, w, h) => {
      ctx.fillStyle = '#f7eddc'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#7a4a20'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 72px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🛎️ 체크인 · CHECK-IN', w / 2, 86);
      ctx.font = '800 40px system-ui,sans-serif'; ctx.fillStyle = '#b07a3c'; ctx.fillText('APPOINTMENT · BOOKING', w / 2, 162);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.55), new THREE.MeshBasicMaterial({ map: frontTex }));
    fp.position.set(0, 0.52, 0.315); g.add(fp);
    // 데스크 위 소품: 벨 · 브로슈어 · 작은 화분 · 스탠드
    const bellBase = cy(0.09, 0.11, 0.03, goldMat, -0.45, 1.03, 0.05, 20); g.add(bellBase);
    const bellDome = sp(0.085, goldMat, -0.45, 1.07, 0.05, 20); bellDome.scale.y = 0.75; g.add(bellDome);
    g.add(bx(0.32, 0.03, 0.22, std('#7fb7d8', { rough: 0.7 }), -0.05, 1.03, 0.02));
    g.add(bx(0.3, 0.02, 0.2, std('#f0b8c4', { rough: 0.7 }), -0.03, 1.055, 0.03));
    g.add(cy(0.07, 0.06, 0.12, std('#e8e0d2', { rough: 0.6 }), 0.42, 1.08, -0.08));
    const fl = sp(0.1, std('#4fae78', { rough: 0.7 }), 0.42, 1.2, -0.08); fl.scale.set(1.2, 0.7, 1); g.add(fl);
    return g;
  }

  function makeMagazineTable(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    g.add(cy(0.42, 0.42, 0.05, woodMat, 0, 0.44, 0, 24));
    g.add(cy(0.05, 0.05, 0.42, goldMat, 0, 0.21, 0, 12));
    g.add(cy(0.24, 0.26, 0.04, goldMat, 0, 0.02, 0, 20));
    g.add(bx(0.32, 0.025, 0.24, std('#e85d75', { rough: 0.7 }), 0.05, 0.48, 0.05));
    g.add(bx(0.3, 0.02, 0.22, std('#5aa9e6', { rough: 0.7 }), -0.06, 0.505, -0.04));
    return g;
  }

  function makeCoatRack(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    g.add(cy(0.24, 0.26, 0.05, darkMat, 0, 0.03, 0, 16));
    g.add(cy(0.025, 0.03, 1.7, goldMat, 0, 0.85, 0, 10));
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; const hook = bx(0.22, 0.03, 0.03, goldMat, Math.cos(a) * 0.1, 1.6, Math.sin(a) * 0.1); hook.rotation.y = -a; g.add(hook); }
    const coat = cy(0.13, 0.2, 0.62, std('#3f5f9c', { rough: 0.9 }), 0.14, 1.22, 0.02, 14); g.add(coat);
    const hat = cy(0.17, 0.17, 0.03, std('#e9c46a', { rough: 0.85 }), -0.05, 1.74, -0.02, 18); g.add(hat);
    g.add(cy(0.1, 0.12, 0.11, std('#e9c46a', { rough: 0.85 }), -0.05, 1.8, -0.02, 16));
    return g;
  }

  // 샴푸대 (목받침 + 세면대 + 샴푸 의자 + 수도꼭지 + 거품)
  function makeShampooUnit(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const cer = std('#f8fbfb', { rough: 0.25, metal: 0.05 });
    const teal = std('#2a9aa2', { rough: 0.7 });
    // 받침대
    g.add(cy(0.3, 0.36, 0.12, goldMat, 0, 0.06, -0.35, 20));
    g.add(cy(0.16, 0.2, 0.5, std('#d9dde0', { rough: 0.3, metal: 0.6 }), 0, 0.37, -0.4, 16));
    // 세면대 (흰 그릇) — 뒤(-z)쪽, 입을 위로
    const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.36, 22, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), cer);
    bowl.material.side = THREE.DoubleSide;
    bowl.scale.set(1, 0.74, 1); bowl.position.set(0, 0.98, -0.52); bowl.castShadow = true; g.add(bowl);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 10, 28), cer);
    rim.rotation.x = Math.PI / 2; rim.position.set(0, 0.98, -0.52); g.add(rim);
    const water = new THREE.Mesh(new THREE.CircleGeometry(0.27, 22), new THREE.MeshBasicMaterial({ color: '#a8e1ee', transparent: true, opacity: 0.8 }));
    water.rotation.x = -Math.PI / 2; water.position.set(0, 0.86, -0.52); g.add(water);
    // 목받침 (앞쪽 가장자리)
    const neck = bx(0.3, 0.06, 0.14, std('#2a2a2a', { rough: 0.7 }), 0, 0.96, -0.2); g.add(neck);
    // 수도꼭지 (크롬)
    g.add(cy(0.022, 0.022, 0.34, chromeMat, 0.3, 1.14, -0.52, 10));
    const spout = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.022, 8, 16, Math.PI * 0.55), chromeMat);
    spout.rotation.z = Math.PI * 0.95; spout.position.set(0.3 - 0.13, 1.3, -0.52); g.add(spout);
    g.add(cy(0.018, 0.018, 0.09, chromeMat, 0.3, 1.28, -0.52, 8));
    // 샴푸병 2개
    g.add(cy(0.045, 0.055, 0.18, std('#f08a5d', { rough: 0.5 }), -0.3, 1.02, -0.68, 12));
    g.add(cy(0.02, 0.02, 0.05, whiteMat, -0.3, 1.13, -0.68, 8));
    g.add(cy(0.04, 0.05, 0.16, std('#7ec8e3', { rough: 0.5 }), -0.18, 1.01, -0.74, 12));
    // 샴푸 의자 (앞쪽 +z)
    g.add(bx(0.56, 0.13, 0.56, teal, 0, 0.52, 0.26));
    const back = bx(0.56, 0.52, 0.11, teal, 0, 0.85, 0.02); back.rotation.x = -0.18; g.add(back);
    g.add(bx(0.09, 0.08, 0.44, std('#1f7c84', { rough: 0.7 }), -0.33, 0.72, 0.26));
    g.add(bx(0.09, 0.08, 0.44, std('#1f7c84', { rough: 0.7 }), 0.33, 0.72, 0.26));
    g.add(cy(0.07, 0.1, 0.4, goldMat, 0, 0.27, 0.26, 14));
    g.add(cy(0.26, 0.3, 0.06, goldMat, 0, 0.05, 0.26, 20));
    return g;
  }

  // 미용 의자 (커트/스타일링)
  function makeStylingChair(x, z, rotY = 0, { hood = false, color = '#7b3a4a', scale = 1 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; g.scale.setScalar(scale); group.add(g);
    const leather = std(color, { rough: 0.55 });
    const leather2 = std('#8d4757', { rough: 0.55 });
    // 5-star 베이스
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const leg = bx(0.42, 0.045, 0.07, darkMat, Math.cos(a) * 0.2, 0.06, Math.sin(a) * 0.2);
      leg.rotation.y = -a; g.add(leg);
      g.add(cy(0.035, 0.035, 0.05, darkMat, Math.cos(a) * 0.4, 0.03, Math.sin(a) * 0.4, 8));
    }
    g.add(cy(0.065, 0.075, 0.34, chromeMat, 0, 0.28, 0, 14));
    g.add(cy(0.09, 0.09, 0.05, chromeMat, 0, 0.46, 0, 14));
    // 좌석
    g.add(bx(0.58, 0.13, 0.58, leather, 0, 0.55, 0));
    // 등받이 + 머리받침
    const back = bx(0.56, 0.62, 0.11, leather, 0, 0.9, -0.28); back.rotation.x = -0.1; g.add(back);
    const head = bx(0.34, 0.2, 0.09, leather2, 0, 1.3, -0.33); head.rotation.x = -0.1; g.add(head);
    g.add(cy(0.02, 0.02, 0.12, chromeMat, 0, 1.2, -0.3, 8));
    // 팔걸이
    [-0.32, 0.32].forEach((dx) => {
      g.add(bx(0.07, 0.05, 0.42, leather2, dx, 0.78, 0.02));
      g.add(bx(0.04, 0.2, 0.04, chromeMat, dx, 0.66, -0.12));
      g.add(bx(0.04, 0.2, 0.04, chromeMat, dx, 0.66, 0.16));
    });
    // 발판
    g.add(bx(0.34, 0.04, 0.18, chromeMat, 0, 0.24, 0.42));
    g.add(bx(0.04, 0.24, 0.04, chromeMat, 0, 0.13, 0.36));
    if (hood) {
      // 후드 드라이기: 등 뒤 기둥 + 머리 위 돔 + 따뜻한 빛
      g.add(cy(0.04, 0.05, 1.25, chromeMat, 0, 0.62, -0.46, 12));
      const arm = bx(0.06, 0.06, 0.55, chromeMat, 0, 1.72, -0.24); g.add(arm);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.33, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#efe9dd', { rough: 0.35, metal: 0.15 }));
      dome.rotation.x = Math.PI; dome.position.set(0, 1.72, 0.02); dome.castShadow = true; g.add(dome);
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.035, 8, 24), goldMat);
      band.rotation.x = Math.PI / 2; band.position.set(0, 1.72, 0.02); g.add(band);
      const hl = new THREE.PointLight('#ffd9a0', 3, 2.2, 2); hl.position.set(0, 1.55, 0.02); g.add(hl);
    }
    return g;
  }

  // 스타일링 카트 (가위 · 빗 · 드라이기)
  function makeCart(x, z, rotY = 0, { dryers = 2, tools = true } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const body = std('#e8e2d8', { rough: 0.55 });
    g.add(bx(0.62, 0.05, 0.44, std('#4a3a2c', { rough: 0.5 }), 0, 0.72, 0));
    g.add(bx(0.58, 0.04, 0.4, std('#d8d2c8', { rough: 0.5 }), 0, 0.34, 0));
    [[-0.28, -0.19], [0.28, -0.19], [-0.28, 0.19], [0.28, 0.19]].forEach(([dx, dz]) => g.add(cy(0.02, 0.02, 0.68, chromeMat, dx, 0.36, dz, 8)));
    [[-0.28, -0.19], [0.28, -0.19], [-0.28, 0.19], [0.28, 0.19]].forEach(([dx, dz]) => g.add(cy(0.04, 0.04, 0.03, darkMat, dx, 0.05, dz, 8)));
    if (tools) {
      // 가위 (두 날 + 고리)
      const s1 = bx(0.03, 0.02, 0.22, chromeMat, -0.18, 0.75, 0.02); s1.rotation.y = 0.35; g.add(s1);
      const s2 = bx(0.03, 0.02, 0.22, chromeMat, -0.18, 0.76, 0.0); s2.rotation.y = -0.35; g.add(s2);
      [-0.22, -0.14].forEach((dx) => { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 14), chromeMat); ring.rotation.x = Math.PI / 2; ring.position.set(dx, 0.76, 0.13); g.add(ring); });
      // 빗
      g.add(bx(0.05, 0.02, 0.24, std('#222', { rough: 0.5 }), -0.02, 0.76, 0.0));
      for (let i = 0; i < 7; i++) g.add(bx(0.07, 0.015, 0.015, std('#222', { rough: 0.5 }), -0.02, 0.755, -0.09 + i * 0.03));
      // 스프레이 병들
      g.add(cy(0.035, 0.04, 0.16, std('#e76f8a', { rough: 0.45 }), 0.14, 0.83, -0.1, 12));
      g.add(cy(0.03, 0.035, 0.14, std('#59b7d6', { rough: 0.45 }), 0.22, 0.82, -0.05, 12));
    }
    if (dryers) {
      for (let i = 0; i < dryers; i++) {
        const dg = new THREE.Group(); dg.position.set(-0.18 + i * 0.25, 0.775, 0.02); dg.rotation.y = 0.5 + i * 0.6; g.add(dg);
        const barrel = cy(0.055, 0.045, 0.2, std(i ? '#e85d75' : '#3a3f4a', { rough: 0.4, metal: 0.2 }), 0, 0.06, 0, 14);
        barrel.rotation.x = Math.PI / 2; dg.add(barrel);
        const noz = cy(0.03, 0.055, 0.08, std('#2b2f36', { rough: 0.45 }), 0, 0.06, 0.14, 12); noz.rotation.x = Math.PI / 2; dg.add(noz);
        const hnd = bx(0.035, 0.12, 0.05, std('#2b2f36', { rough: 0.5 }), 0, -0.02, -0.04); dg.add(hnd);
      }
    }
    return g;
  }

  // 상품 진열 선반 (벽면용)
  function makeProductShelf(x, z, rotY = 0, { w = 1.1, h = 1.5 } = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const wood = std('#efe6d8', { rough: 0.65 });
    g.add(bx(w, h, 0.08, wood, 0, h / 2, -0.04));
    [0.35, 0.78, 1.2].forEach((y) => g.add(bx(w + 0.02, 0.045, 0.28, std('#d9c9ae', { rough: 0.55 }), 0, y, 0.1)));
    g.add(bx(w, 0.1, 0.28, std('#c9a25e', { rough: 0.45, metal: 0.35 }), 0, 0.05, 0.1));
    const cols = ['#e76f8a', '#59b7d6', '#f2b84b', '#7ac58f', '#a98be0', '#f08a5d', '#4d4d5c', '#f2efe6'];
    [0.4, 0.83, 1.25].forEach((y, ri) => {
      for (let i = 0; i < 5; i++) {
        const c = cols[(ri * 3 + i * 2) % cols.length];
        g.add(cy(0.045, 0.055, 0.16 + (i % 2) * 0.05, std(c, { rough: 0.45 }), -w / 2 + 0.14 + i * (w - 0.24) / 4, y + 0.1, 0.12, 10));
        g.add(cy(0.02, 0.02, 0.04, whiteMat, -w / 2 + 0.14 + i * (w - 0.24) / 4, y + 0.2, 0.12, 8));
      }
    });
    return g;
  }

  // 벽면 거울 + 전구 조명
  function makeMirrorWall(x, z, rotY, { w = 1.3, h = 1.0, y = 1.48, bulb = true, light = true } = {}) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(w + 0.14, h + 0.14, 0.07, goldMat, 0, 0, -0.04));
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: '#cfe9f2', roughness: 0.06, metalness: 0.9, emissive: '#8fc8dd', emissiveIntensity: 0.22 }));
    glass.position.z = 0.002; g.add(glass);
    // 하이라이트 반사
    const hl = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.34, h * 0.16), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.35 }));
    hl.position.set(-w * 0.18, h * 0.24, 0.004); hl.rotation.z = -0.5; g.add(hl);
    if (bulb) {
      const bm = new THREE.MeshBasicMaterial({ color: '#fff3c2' });
      const n = 7;
      for (let i = 0; i < n; i++) {
        const bxp = -w / 2 + 0.06 + i * ((w - 0.12) / (n - 1));
        const b = sp(0.045, bm, bxp, h / 2 + 0.12, 0.03, 10); g.add(b);
        g.add(sp(0.05, std('#f2d38a', { rough: 0.4 }), bxp, h / 2 + 0.12, -0.05, 10));
      }
      if (light) {
        const pl = new THREE.PointLight('#fff0c9', 7, 3.6, 2); pl.position.set(0, 0.15, 0.55); g.add(pl);
        addUpdater((dt, t) => { pl.intensity = 6.2 + Math.sin(t * 2.3 + x) * 0.6; });
      }
    }
    return g;
  }

  function makeCounter(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.55, 0.96, 0.68, std('#f4efe6', { rough: 0.55 }), 0, 0.48, 0));
    g.add(bx(1.62, 0.07, 0.78, std('#2b2f36', { rough: 0.35, metal: 0.15 }), 0, 0.995, 0));
    g.add(bx(1.56, 0.08, 0.7, goldMat, 0, 0.1, 0));
    // 앞면 라벨
    const t = signTex(512, 200, (ctx, w, h) => {
      ctx.fillStyle = '#f4efe6'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#c9a25e'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#3b2a1a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 72px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('💳 CHECKOUT · 계산', w / 2, 80);
      ctx.font = '800 40px system-ui,sans-serif'; ctx.fillStyle = '#b07a3c'; ctx.fillText('CARD · CASH · TIP · RECEIPT', w / 2, 150);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.52), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.52, 0.345); g.add(fp);
    // 포스기 (모니터 + 받침 + 화면)
    const pos = new THREE.Group(); pos.position.set(-0.12, 1.03, 0); g.add(pos);
    pos.add(bx(0.5, 0.07, 0.4, darkMat, 0, 0.035, 0));
    pos.add(cy(0.045, 0.055, 0.26, darkMat, 0, 0.2, 0, 10));
    const screen = bx(0.6, 0.4, 0.05, darkMat, 0, 0.52, 0); screen.rotation.x = -0.25; pos.add(screen);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.32), new THREE.MeshBasicMaterial({ map: signTex(256, 160, (ctx, w, h) => {
      ctx.fillStyle = '#0e2a3a'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#67e8f9'; ctx.font = '900 44px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('POS', w / 2, 52);
      ctx.fillStyle = '#b7f5d8'; ctx.font = '800 26px "Noto Sans KR",sans-serif'; ctx.fillText('TRIM 15,000', w / 2, 98); ctx.fillText('COLOR 50,000', w / 2, 134);
    }) }));
    scr.position.set(0, 0.52, 0.028); scr.rotation.x = -0.25; pos.add(scr);
    // 카드 리더
    const reader = bx(0.2, 0.07, 0.28, std('#333b38', { rough: 0.45 }), 0.56, 0.045, 0.16); reader.rotation.x = 0.12; pos.add(reader);
    const led = bx(0.08, 0.015, 0.03, new THREE.MeshBasicMaterial({ color: '#4dff9d' }), 0.56, 0.085, 0.04); pos.add(led);
    // 영수증 프린터 + 종이
    pos.add(bx(0.24, 0.13, 0.24, std('#e8e4dc', { rough: 0.5 }), 0.55, 0.065, -0.18));
    pos.add(bx(0.12, 0.01, 0.16, whiteMat, 0.55, 0.14, -0.12));
    // 작은 안내판
    const signStand = bx(0.36, 0.26, 0.03, std('#ffe7a8', { rough: 0.5 }), 0.24, 1.18, -0.26); signStand.rotation.x = -0.15; g.add(signStand);
    return g;
  }

  function makeBench(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const f = std('#3f7f8f', { rough: 0.85 });
    g.add(bx(1.1, 0.12, 0.44, f, 0, 0.44, 0));
    g.add(bx(1.1, 0.34, 0.08, f, 0, 0.66, -0.2));
    [[-0.46, -0.17], [0.46, -0.17], [-0.46, 0.17], [0.46, 0.17]].forEach(([dx, dz]) => g.add(cy(0.025, 0.025, 0.42, goldMat, dx, 0.21, dz, 8)));
    return g;
  }

  function makeStanchion(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    g.add(cy(0.17, 0.2, 0.05, goldMat, 0, 0.03, 0, 18));
    g.add(cy(0.026, 0.03, 0.92, goldMat, 0, 0.5, 0, 12));
    g.add(sp(0.06, goldMat, 0, 0.98, 0, 14));
    return g;
  }

  function makeWetSign(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = 0.5; group.add(g);
    const y = std('#ffd23f', { rough: 0.6 });
    const a = bx(0.3, 0.56, 0.03, y, 0, 0.3, -0.09); a.rotation.x = 0.28; g.add(a);
    const b = bx(0.3, 0.56, 0.03, y, 0, 0.3, 0.09); b.rotation.x = -0.28; g.add(b);
    const t = signTex(128, 200, (ctx, w, h) => { ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 0, w, h); ctx.font = '900 64px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2b2b2b'; ctx.fillText('⚠️', w / 2, 52); ctx.font = '900 30px system-ui,sans-serif'; ctx.fillText('WET', w / 2, 108); ctx.fillText('FLOOR', w / 2, 142); ctx.font = '800 22px "Noto Sans KR",sans-serif'; ctx.fillText('미끄럼', w / 2, 174); });
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.42), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p1.position.set(0, 0.31, 0.125); p1.rotation.x = -0.28; g.add(p1);
    return g;
  }

  function makeHairPoster(title, sub, c1, c2, emoji) {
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

  // 헤어컷 상담 A자 안내판 (TRIM · BANGS · LAYERS)
  function makeConsultStand(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = 0.55; group.add(g);
    const y = std('#f7e1e4', { rough: 0.7 });
    const a = bx(0.42, 0.62, 0.03, y, 0, 0.33, -0.1); a.rotation.x = 0.28; g.add(a);
    const b = bx(0.42, 0.62, 0.03, y, 0, 0.33, 0.1); b.rotation.x = -0.28; g.add(b);
    const t = signTex(256, 320, (ctx, w, h) => {
      ctx.fillStyle = '#f7e1e4'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#b24d5c'; ctx.lineWidth = 10; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#7b2a3a'; ctx.font = '900 54px system-ui,sans-serif'; ctx.fillText('✂️ TRIM', w / 2, 64);
      ctx.font = '900 46px system-ui,sans-serif'; ctx.fillText('BANGS', w / 2, 152);
      ctx.fillText('LAYERS', w / 2, 228);
      ctx.fillStyle = '#b24d5c'; ctx.font = '800 30px "Noto Sans KR",sans-serif'; ctx.fillText('앞머리 · 층', w / 2, 288);
    });
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.48), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p1.position.set(0, 0.35, 0.135); p1.rotation.x = -0.28; g.add(p1);
    const p2 = p1.clone(); p2.position.z = -0.135; p2.rotation.y = Math.PI; p2.rotation.x = 0.28; g.add(p2);
    return g;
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
      const fs = lines.length >= 3 && Math.max(...lines.map((l) => l.length)) > 34 ? 44 : 50;
      lines.forEach((ln, i) => {
        ctx.font = `800 ${fs}px "Segoe UI", system-ui, sans-serif`;
        ctx.fillStyle = '#ffcf5a'; ctx.fillText(String(i + 1) + '.', 70, 190 + i * 120);
        ctx.fillStyle = '#fff6e4'; ctx.fillText(ln, 122, 190 + i * 120);
      });
    });
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(w + 0.1, h + 0.1, 0.06, std('#2b1b10', { rough: 0.55 }), 0, 0, -0.035));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    face.position.z = 0.006; g.add(face);
    return g;
  }

  // 염색 카트 (염색 볼 · 브러시 · 호일 · 빗)
  function makeColorCart(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(0.62, 0.05, 0.44, std('#4a3a2c', { rough: 0.5 }), 0, 0.72, 0));
    g.add(bx(0.58, 0.04, 0.4, std('#d8d2c8', { rough: 0.5 }), 0, 0.34, 0));
    [[-0.28, -0.19], [0.28, -0.19], [-0.28, 0.19], [0.28, 0.19]].forEach(([dx, dz]) => g.add(cy(0.02, 0.02, 0.68, chromeMat, dx, 0.36, dz, 8)));
    [[-0.28, -0.19], [0.28, -0.19], [-0.28, 0.19], [0.28, 0.19]].forEach(([dx, dz]) => g.add(cy(0.04, 0.04, 0.03, darkMat, dx, 0.05, dz, 8)));
    // 염색 볼 3개 (짙은 갈색 · 밝은 갈색 · 커피)
    [['#4a2c1a', -0.18, -0.08], ['#8a5a32', 0.02, 0.1], ['#c89a6a', 0.2, -0.06]].forEach(([c, dx, dz]) => {
      g.add(cy(0.075, 0.055, 0.07, std(c, { rough: 0.45 }), dx, 0.78, dz, 14));
      g.add(cy(0.05, 0.05, 0.01, std(c, { rough: 0.3 }), dx, 0.82, dz, 14));
    });
    // 염색 브러시 2개
    [-0.1, 0.14].forEach((dx, i) => {
      const h = bx(0.03, 0.03, 0.24, std('#2b2f36', { rough: 0.5 }), dx, 0.81, 0.02); h.rotation.y = 0.4 + i * 0.5; g.add(h);
    });
    // 호일 시트
    g.add(bx(0.2, 0.012, 0.16, std('#d7dee4', { rough: 0.25, metal: 0.7 }), 0.16, 0.76, 0.14));
    return g;
  }

  // ---------- 소품 배치 ----------
  const obstacles = [];
  const obs = (x, z, r) => obstacles.push({ x, z, r });

  // ── A 입구 리셉션 (cols 0-1 × rows 0-5)
  makeSofa(-7.55, 4); obs(-7.55, 4, 0.5);
  makeReceptionDesk(-6, 4); obs(-6, 4, 0.55);
  makePlant(-7.62, 0); obs(-7.62, 0, 0.28);
  makeMagazineTable(-6, -2); obs(-6, -2, 0.48);
  makeCoatRack(-7.6, -4); obs(-7.6, -4, 0.3);
  makePlant(-7.72, 5.5, 0.9); obs(-7.72, 5.5, 0.24); // 시작 지점 옆 장식 (앞-왼쪽 모서리)
  // 입구 웰컴 매트
  const welcomeTex = signTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#7a2f2a'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e0b96a'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 92px system-ui,sans-serif'; ctx.fillText('WELCOME', w / 2, h / 2 - 18);
    ctx.font = '800 44px "Noto Sans KR",sans-serif'; ctx.fillText('영고 헤어살롱 · YG HAIR SALON', w / 2, h / 2 + 62);
  });
  const welcome = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.78), new THREE.MeshBasicMaterial({ map: welcomeTex }));
  welcome.rotation.x = -Math.PI / 2; welcome.position.set(-7, 0.014, 5.05); group.add(welcome);
  // 가격표 (뒤벽 · A 구역)
  {
    const pb = boardMesh(signTex(768, 512, (ctx, w, h) => {
      ctx.fillStyle = '#20140c'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 10; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.font = '900 62px "Noto Sans KR","Apple SD Gothic Neo",sans-serif';
      ctx.fillText('✂️ 영고 헤어살롱 PRICE', w / 2, 88);
      ctx.fillStyle = '#d9b25f'; ctx.fillRect(60, 118, w - 120, 4);
      const rows = [['✂️ TRIM · 커트', '15,000'], ['🫧 SHAMPOO · 샴푸', '8,000'], ['💨 BLOW-DRY · 드라이', '10,000'], ['🎨 COLOR · 염색', '50,000']];
      rows.forEach(([a, b], i) => {
        ctx.fillStyle = '#fff3df'; ctx.font = '800 44px "Noto Sans KR",sans-serif'; ctx.textAlign = 'left'; ctx.fillText(a, 62, 190 + i * 72);
        ctx.textAlign = 'right'; ctx.fillStyle = '#ffd98a'; ctx.fillText('₩ ' + b, w - 62, 190 + i * 72);
      });
      ctx.textAlign = 'center'; ctx.fillStyle = '#b89a6a'; ctx.font = '700 28px system-ui,sans-serif'; ctx.fillText('OPEN 10:00 – 20:00 · JUST A TRIM, PLEASE', w / 2, h - 30);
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
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: makeHairPoster('JUST A TRIM', 'HAIRCUT 15,000', '#7a2f4a', '#d17a9a', '💇') }));
    p1.rotation.y = Math.PI / 2; p1.position.set(-7.86, 1.45, -1.2); group.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: makeHairPoster('BOOK NOW', '2 O\'CLOCK APPOINTMENT', '#1f4d6b', '#5fa8c9', '🛎️') }));
    p2.rotation.y = Math.PI / 2; p2.position.set(-7.86, 1.45, -2.6); group.add(p2);
  }

  // ── B 헤어컷 상담 (cols 2-4 × rows 0-1)
  // 거울 앞 미용 의자 2개 (앞머리·층 상담하고 바로 잘라요) + 스타일 칩 안내판 + 스타일 북
  makeStylingChair(-2, -5.35, Math.PI, { color: '#7b3a4a' }); obs(-2, -5.35, 0.5);
  makeStylingChair(0, -4.1, Math.PI, { color: '#7b3a4a' }); obs(0, -4.1, 0.5);
  makeConsultStand(-3.55, -2.3); obs(-3.55, -2.3, 0.25);
  makeMagazineTable(-3.3, -4.9); obs(-3.3, -4.9, 0.42);
  // 큰 상담 거울 (뒤벽 z=-6) · 전구 조명
  makeMirrorWall(-1, -5.86, 0, { w: 3.0, h: 1.0, y: 1.55, bulb: true, light: true });
  // 벽 거울 (서쪽 벽 x=-4 → +x 면)
  makeMirrorWall(-3.86, -2.9, Math.PI / 2, { w: 1.4, h: 1.0, y: 1.45, bulb: true, light: true });
  // 상담 구역 문장 보드 (서쪽 벽)
  makePhraseBoard('✂️ HAIRCUT CONSULTATION', [
    'Just a trim, please.',
    'Could you trim my bangs a little?',
    'Could you add some layers?',
  ], -3.86, 2.35, -4.6, Math.PI / 2, { w: 1.35, h: 0.85 });
  // 헤어 스타일 포스터 (뒤벽 오른쪽)
  {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: makeHairPoster('BANGS', 'LAYERS · TRIM', '#5a2140', '#b0566f', '✂️') }));
    p.position.set(1.2, 1.55, -5.86); group.add(p);
  }

  // ── C 샴푸 & 워시 (cols 5-7 × rows 0-2)
  makeShampooUnit(4, -4, -Math.PI / 2); obs(4, -4, 0.5);
  makeShampooUnit(4, -2, -Math.PI / 2); obs(4, -2, 0.5);
  makeWetSign(2.55, -0.15); obs(2.55, -0.15, 0.32);
  // 수건걸이 (동쪽 벽 x=7.9 안쪽 면 · C 구역)
  {
    const g = new THREE.Group(); g.position.set(7.86, 0, -0.6); g.rotation.y = -Math.PI / 2; group.add(g);
    g.add(bx(1.05, 0.05, 0.05, chromeMat, 0, 1.35, 0.05));
    [-0.4, 0.4].forEach((dx) => g.add(bx(0.05, 0.05, 0.1, chromeMat, dx, 1.35, 0.02)));
    const cols = ['#fbe8d3', '#f7c6cf', '#cfe9f2', '#e8e2d0'];
    cols.forEach((c, i) => {
      const tw = bx(0.2, 0.52, 0.05, std(c, { rough: 0.95 }), -0.39 + i * 0.26, 1.09, 0.075);
      tw.castShadow = true; g.add(tw);
    });
  }
  // 샴푸·수건 선반 (뒤벽 z=-6 오른쪽)
  makeProductShelf(6.9, -5.7, 0, { w: 0.9, h: 1.3 });
  // 벽 거울 (서쪽 벽 x=2 → +x 면)
  makeMirrorWall(2.14, -3, Math.PI / 2, { w: 1.7, h: 1.0, y: 1.42, bulb: true, light: true });
  // 샴푸 구역 문장 보드 (뒤벽 z=-6 왼쪽)
  makePhraseBoard('🫧 SHAMPOO & WASH', [
    'Could you make the water a little warmer?',
    'Could you give me a scalp massage?',
    'Could I have a fresh towel, please?',
  ], 4.9, 1.62, -5.86, 0, { w: 1.5, h: 0.9 });
  // 샴푸폼 거품 (통통 떠오르는 비눗방울 · 샴푸대 주변)
  {
    const bub = [];
    const bm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.62 });
    for (let i = 0; i < 16; i++) {
      const r = 0.05 + Math.random() * 0.07;
      const s = sp(r, bm, 3.3 + Math.random() * 2.4, 0.9 + Math.random() * 0.8, -4.8 + Math.random() * 2.6, 10);
      group.add(s); bub.push({ s, y0: s.position.y, ph: Math.random() * 6.28, sp: 0.35 + Math.random() * 0.4 });
    }
    addUpdater((dt, t) => {
      bub.forEach((b) => { b.s.position.y = b.y0 + Math.sin(t * b.sp + b.ph) * 0.16; b.s.position.x += Math.sin(t * 0.7 + b.ph) * dt * 0.05; });
    });
  }

  // ── D 염색 & 펌 (cols 2-4 × rows 2-5)
  makeStylingChair(0, 0, -Math.PI / 2, { hood: true, color: '#54506e' }); obs(0, 0, 0.5);
  makeStylingChair(-2, 2, -Math.PI / 2, { hood: true, color: '#54506e' }); obs(-2, 2, 0.5);
  makeColorCart(0, 4, 0.2); obs(0, 4, 0.45);
  makeProductShelf(1.72, 5.0, -Math.PI / 2, { w: 1.2, h: 1.5 }); obs(1.72, 5.0, 0.28);
  // 서쪽 벽 거울 3개 (전구 조명)
  makeMirrorWall(-3.86, -0.7, Math.PI / 2, { w: 1.25, h: 1.0, y: 1.42, bulb: true, light: true });
  makeMirrorWall(-3.86, 1.8, Math.PI / 2, { w: 1.5, h: 1.0, y: 1.42, bulb: true, light: true });
  makeMirrorWall(-3.86, 4.5, Math.PI / 2, { w: 1.4, h: 1.0, y: 1.42, bulb: true, light: false });
  // 염색·펌 포스터 (북벽 z=-2)
  {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: makeHairPoster('COLOR', 'DARK BROWN', '#6e2f4a', '#c06a8a', '🎨') }));
    p.position.set(-2.2, 1.48, -1.86); group.add(p);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: makeHairPoster('PERM', 'LOOSE WAVES', '#1f5c4a', '#4fa88a', '🌀') }));
    p2.position.set(-0.2, 1.48, -1.86); group.add(p2);
    const p3 = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: makeHairPoster('PROCESS', 'HOW LONG?', '#3d2f6e', '#8a74d1', '⏱️') }));
    p3.position.set(1.2, 1.48, -1.86); group.add(p3);
  }
  // 염색·펌 구역 문장 보드 (앞벽 z=5.9 안쪽 면)
  makePhraseBoard('🎨 COLORING & PERM', [
    "I'd like a natural dark brown.",
    'How long does the perm take?',
    "I'd like loose waves.",
  ], -1.0, 1.7, 5.86, Math.PI, { w: 1.5, h: 0.9 });

  // ── E 스타일링 & 계산 (cols 5-7 × rows 3-5)
  makeCounter(4, 4, 0); obs(4, 4, 0.55);
  makeStanchion(6, 2); obs(6, 2, 0.3);
  makePlant(7.6, 5.6); obs(7.6, 5.6, 0.3);
  // 드라이 스타일링 의자 (막다른 칸 · 서쪽 벽 거울 앞)
  makeStylingChair(3.2, 1.25, -Math.PI / 2, { color: '#7b3a4a' }); obs(3.2, 1.25, 0.45);
  makeMirrorWall(2.14, 1.25, Math.PI / 2, { w: 1.2, h: 1.0, y: 1.42, bulb: true, light: true });
  // 드라이 카트 (막다른 칸)
  makeCart(6.7, 5.15, 0.3, { dryers: 2, tools: true }); obs(6.7, 5.15, 0.42);
  // 북벽 (z=0) 결제 안내 보드
  {
    const t = signTex(768, 256, (ctx, w, h) => {
      ctx.fillStyle = '#1f232b'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#d9b25f'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#ffd98a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 66px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('💳 CARD · CASH · TIP', w / 2, 86);
      ctx.font = '800 42px system-ui,sans-serif'; ctx.fillStyle = '#fff3df'; ctx.fillText('Can I pay by card? · Can I get a receipt?', w / 2, 168);
    });
    const b = boardMesh(t, 2.3, 0.76, { frame: '#d9b25f', frameW: 0.06 });
    b.position.set(4.5, 2.1, 0.14); group.add(b);
  }
  // 스타일링·계산 구역 문장 보드 (북벽 z=0 오른쪽)
  makePhraseBoard('💳 STYLING & CHECKOUT', [
    'Blow-dry it straight, please.',
    'Could you add a little hair serum?',
    'Can I pay by card?',
  ], 6.85, 1.55, 0.14, 0, { w: 1.45, h: 0.88 });
  // EXIT 주변 포스터·화분
  makeProductShelf(2.22, 4.6, Math.PI / 2, { w: 0.8, h: 1.1 });
  {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), new THREE.MeshBasicMaterial({ map: makeHairPoster('THANK YOU', 'SEE YOU AGAIN', '#1c5c46', '#4fa884', '🙏') }));
    p.position.set(2.14, 1.5, 5.3); p.rotation.y = Math.PI / 2; group.add(p);
  }

  // ---------- 구역 표지 (벽면 간판 + 떠 있는 이름표) ----------
  const ZONE_SIGN = {
    A: { text: '🛎️ CHECK-IN & BOOKING · 체크인·예약', x: -7.86, y: 2.08, z: -3.6, rotY: Math.PI / 2, w: 2.0 },
    B: { text: '✂️ HAIRCUT CONSULTATION · 컷 상담', x: -3.86, y: 1.95, z: -1.45, rotY: Math.PI / 2, w: 1.9 },
    C: { text: '🫧 SHAMPOO & WASH · 샴푸·워시', x: 5.2, y: 2.1, z: -0.14, rotY: Math.PI, w: 2.1 },
    D: { text: '🎨 COLORING & PERM · 염색·펌', x: -1.0, y: 2.14, z: -1.86, rotY: 0, w: 2.3 },
    E: { text: '💳 STYLING & CHECKOUT · 스타일링·계산', x: 5.6, y: 2.14, z: 0.14, rotY: 0, w: 2.3 },
  };
  ZONE_IDS.forEach((z) => {
    const s = ZONE_SIGN[z];
    const t = signTex(1024, 140, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(24,14,8,.82)'; roundRect(ctx, 4, 4, w - 8, h - 8, 40); ctx.fill();
      ctx.strokeStyle = '#e0b96a'; ctx.lineWidth = 6; roundRect(ctx, 8, 8, w - 16, h - 16, 36); ctx.stroke();
      ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 70px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(s.text, w / 2, h / 2 + 2);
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
      ctx.font = '900 80px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('💇 영고 헤어살롱  YOUNGGO HAIR SALON', w / 2, h / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.62), new THREE.MeshBasicMaterial({ map: t }));
    sign.position.set(0, 2.88, -6.17); group.add(sign);
  }
  // 앞벽(안쪽 면 z=5.9) 장식: 거울 프레임 하나 + 안내
  {
    const t = signTex(1024, 150, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(24,14,8,.85)'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffe9c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 60px "Noto Sans KR",sans-serif'; ctx.fillText('🚪 문 앞에서 영어 문제 3개를 풀고 EXIT로 탈출!', w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(-6, 2.25, 5.86); m.rotation.y = Math.PI; group.add(m);
  }

  // ---------- 구역별 조명 ----------
  [[-6, 3.2, 1.5, '#ffd9a8', 8], [-1, 3.0, -4, '#9fe8ef', 8], [5, 3.2, -3, '#ffc9d2', 9], [-1, 3.2, 2, '#d9c9ff', 8], [5, 3.2, 3.2, '#ffd27a', 9]].forEach(([x, y, z, c, i]) => {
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
    update(dt, t) { updaters.forEach((fn) => { try { fn(dt, t); } catch (e) { console.warn('[salon updater]', e); } }); },
  };
}
