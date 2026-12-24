// 영고학원 3D 영어 방탈출 — ✈️ 영어 공항 3D 미로형 방탈출 공간 (구역 5개 · 문 5개 · 실제 공항 소품)
//  · 8×6 칸(2m = 16m×12m) 미로: 터미널 파티션 벽 · 복도 · 막다른 길 · 우회로
//  · A 체크인·수하물 위탁(체크인 카운터 3·수하물 컨베이어·셀프 체크인 키오스크·출발 안내판 FIDS·웰컴 매트)
//  → B 보안 검색대(금속 탐지 아치·X-ray 검색기·트레이 선반·보안 안내판)
//  → C 출국심사·면세점(출국심사 부스 2·여권 도장·면세 선반·향수 진열대·면세 DUTY FREE 간판)
//  → D 탑승구·게이트 안내(GATE 15 카운터·출발 게이트 FIDS·대기 좌석·활주로 창가 벽화·탑승 안내 키오스크)
//  → E 기내·입국/수하물 찾기(기내 객실 단면·수하물 찾는 컨베이어 벨트(움직이는 가방)·도착 안내판·도착 출구 EXIT 간판)
import { THREE, canvasTex, labelSprite, roundRect } from './engine.js';
import {
  MAZE, ZONE_BOUNDS, ZONE_IDS, ZONE_EMOJI, DOORS, DOOR_OPENING, computeWalls, cellCenter,
  st, pickLang,
} from '../data/airport.js?v=20261224-userblock1';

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

// ---------- 바닥 텍스처 (구역별 공항 터미널 바닥) ----------
function floorTex(zone) {
  if (zone === 'A') {
    // A 체크인 홀 — 밝은 스카이블루·크림 광택 타일
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#e3eef8'; ctx.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#d3e3f2' : '#f2f8fd';
        ctx.fillRect(i * s + 3, j * s + 3, s - 6, s - 6);
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(i * s + 10, j * s + 10, s * 0.36, 4);
      }
      ctx.strokeStyle = '#b3c9dd'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
      // 안내 스트라이프 (하늘색)
      ctx.fillStyle = 'rgba(47,127,208,.22)'; ctx.fillRect(0, h * 0.46, w, 12);
    }, { repeat: [3, 3] });
  }
  if (zone === 'B') {
    // B 보안 검색대 — 스틸 그레이 타일 + 노란 안전선
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#d5dde5'; ctx.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#c6d1db' : '#e4ebf1';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      }
      ctx.strokeStyle = '#a7b6c3'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
      // 노란 안전선
      ctx.fillStyle = '#f2c53d'; ctx.fillRect(0, 0, w, 14);
      ctx.fillStyle = '#2b2f36';
      for (let k = 0; k < 12; k++) ctx.fillRect(k * (w / 12), 0, (w / 24), 14);
    }, { repeat: [3, 3] });
  }
  if (zone === 'C') {
    // C 출국심사·면세점 — 크림 골드 대리석 타일
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#f5e8cc'; ctx.fillRect(0, 0, w, h);
      const n = 2, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#efdcb2' : '#fbf2dc';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
        // 대각선 대리석 결
        ctx.strokeStyle = 'rgba(201,162,94,.35)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(i * s + 20, j * s + s * 0.7); ctx.quadraticCurveTo(i * s + s * 0.45, j * s + s * 0.3, i * s + s - 20, j * s + 30); ctx.stroke();
      }
      ctx.strokeStyle = '#d2b26a'; ctx.lineWidth = 5; ctx.strokeRect(0, 0, w, h);
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 3] });
  }
  if (zone === 'D') {
    // D 탑승구 — 인디고·실버 카펫 타일 (대기 라운지)
    return canvasTex(512, 512, (ctx, w, h) => {
      ctx.fillStyle = '#cfd6ea'; ctx.fillRect(0, 0, w, h);
      const n = 4, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.fillStyle = (i + j) % 2 ? '#c2cae2' : '#dde3f3';
        ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      }
      // 카펫 짜임 점무늬
      ctx.fillStyle = 'rgba(72,86,201,.16)';
      for (let k = 0; k < 90; k++) { const x = (k * 53) % w, y = (k * 97) % h; ctx.fillRect(x, y, 4, 4); }
      ctx.strokeStyle = '#a9b3d4'; ctx.lineWidth = 3;
      for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
    }, { repeat: [3, 3] });
  }
  // E 수하물 찾기 — 틸 그레이 타일
  return canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d2e5e5'; ctx.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#c2dada' : '#e5f2f2';
      ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      ctx.fillStyle = 'rgba(255,255,255,.42)'; ctx.fillRect(i * s + 8, j * s + 8, s * 0.32, 4);
    }
    ctx.strokeStyle = '#9cc2c2'; ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) { ctx.beginPath(); ctx.moveTo(i * s, 0); ctx.lineTo(i * s, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * s); ctx.lineTo(w, i * s); ctx.stroke(); }
  }, { repeat: [3, 3] });
}

// ---------- 문 번호판 텍스처 ----------
function plaqueTex(n, emoji, color) {
  return canvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(w / 2, h / 2, 104, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d8efff'; ctx.lineWidth = 14; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 116px system-ui,sans-serif'; ctx.fillText(String(n), w / 2, h / 2 + 10);
    ctx.font = '900 52px system-ui,sans-serif'; ctx.fillText(emoji, w / 2, h / 2 - 72);
  });
}

// 간판 텍스처
function signTex(w, h, draw) { return canvasTex(w, h, draw); }
function boardMesh(tex, w, h, { frame = '#1d3550', frameW = 0.08 } = {}) {
  const g = new THREE.Group();
  const fr = bx(w + frameW * 2, h + frameW * 2, 0.06, std(frame, { rough: 0.55 }), 0, 0, -0.035);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.z = 0.005;
  g.add(fr, face);
  return g;
}

// 공항 FIDS 출발/도착 안내판 텍스처 (진짜 공항 전광판 느낌)
function fidsTex(w, h, title, rows, accent = '#ffd34d') {
  return signTex(w, h, (ctx, cw, ch) => {
    ctx.fillStyle = '#0b1622'; ctx.fillRect(0, 0, cw, ch);
    ctx.strokeStyle = '#2a4a68'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, cw - 8, ch - 8);
    ctx.fillStyle = '#12263a'; ctx.fillRect(4, 4, cw - 8, ch * 0.2);
    ctx.fillStyle = accent; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.font = `900 ${Math.round(ch * 0.11)}px "Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif`;
    ctx.fillText(title, 18, ch * 0.115);
    const cols = [0.05, 0.22, 0.46, 0.63, 0.80];
    const heads = ['FLIGHT', 'DESTINATION', 'TIME', 'GATE', 'STATUS'];
    ctx.fillStyle = '#7fa8c9'; ctx.font = `800 ${Math.round(ch * 0.075)}px "Noto Sans KR",sans-serif`;
    heads.forEach((hd, i) => ctx.fillText(hd, cw * cols[i], ch * 0.27));
    const y0 = ch * 0.36, step = (ch * 0.62) / Math.max(1, rows.length);
    rows.forEach((r, ri) => {
      const y = y0 + ri * step + step * 0.35;
      ctx.font = `800 ${Math.round(ch * 0.095)}px "Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif`;
      r.forEach((cell, ci) => {
        ctx.fillStyle = ci === 4 ? accent : (ci === 3 ? '#8dffc4' : '#eaf5ff');
        ctx.fillText(String(cell), cw * cols[ci], y);
      });
      ctx.strokeStyle = 'rgba(90,140,180,.25)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(14, y + step * 0.34); ctx.lineTo(cw - 14, y + step * 0.34); ctx.stroke();
    });
  });
}

export function buildAirport(scene, { tex } = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];
  const addUpdater = (fn) => { updaters.push(fn); return fn; };
  const W = MAZE.COLS * CELL, D = MAZE.ROWS * CELL;

  // ---------- 바닥 ----------
  const baseFloor = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.6, D + 0.6), std('#1b2a3a', { rough: 0.9 }));
  baseFloor.rotation.x = -Math.PI / 2; baseFloor.position.y = -0.02; baseFloor.receiveShadow = true; group.add(baseFloor);
  ZONE_IDS.forEach((z, zi) => {
    const b = ZONE_BOUNDS[z];
    const mat = new THREE.MeshStandardMaterial({ map: floorTex(z), roughness: 0.55, metalness: z === 'A' || z === 'C' ? 0.16 : 0.05 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(b.x2 - b.x1, b.z2 - b.z1), mat);
    m.rotation.x = -Math.PI / 2;
    m.position.set((b.x1 + b.x2) / 2, 0.002 + zi * 0.0012, (b.z1 + b.z2) / 2);
    m.receiveShadow = true; group.add(m);
  });

  // ---------- 공통 재질 (공항 터미널 팔레트) ----------
  const wallMat = std('#eef4fa', { rough: 0.88 });
  const capMat = std('#7fb4dd', { rough: 0.4, metal: 0.45 });
  const outerMat = std('#1e2f42', { rough: 0.85 });
  const outerCapMat = std('#9fd3f2', { rough: 0.4, metal: 0.5 });
  const goldMat = std('#d9b25f', { rough: 0.35, metal: 0.65 });
  const steelMat = std('#c9d3dc', { rough: 0.3, metal: 0.7 });
  const chromeMat = std('#d7dee4', { rough: 0.18, metal: 0.88 });
  const darkMat = std('#222c38', { rough: 0.6 });
  const whiteMat = std('#fbfcfe', { rough: 0.5 });
  const woodMat = std('#b98a5d', { rough: 0.7 });
  const frameMat = std('#23405c', { rough: 0.5, metal: 0.25 });
  const blueMat = std('#2f7fd0', { rough: 0.5 });
  const skyMat = std('#8fd3f4', { rough: 0.5 });

  // ---------- 외벽 4면 ----------
  const backW = bx(W + OUTER_T * 2, OUTER_H, OUTER_T, outerMat, 0, OUTER_H / 2, -D / 2 - OUTER_T / 2);
  const leftW = bx(OUTER_T, OUTER_H, D + OUTER_T * 2, outerMat, -W / 2 - OUTER_T / 2, OUTER_H / 2, 0);
  const frontW = bx(W + OUTER_T * 2, OUTER_H, OUTER_T, outerMat, 0, OUTER_H / 2, D / 2 + OUTER_T / 2);
  group.add(backW, leftW, frontW);
  // 오른쪽 벽 조각 (도착 출구 문 위/아래 + 상인방)
  const exitZ1 = 3 - DOOR_OPENING / 2 - 0.03, exitZ2 = 3 + DOOR_OPENING / 2 + 0.03;
  const rwTopLen = (exitZ1 + 6.2);
  group.add(bx(OUTER_T, OUTER_H, rwTopLen, outerMat, W / 2 + OUTER_T / 2, OUTER_H / 2, -6.2 + rwTopLen / 2));
  const rwBotLen = 6.2 - exitZ2;
  group.add(bx(OUTER_T, OUTER_H, rwBotLen, outerMat, W / 2 + OUTER_T / 2, OUTER_H / 2, exitZ2 + rwBotLen / 2));
  group.add(bx(OUTER_T, OUTER_H - 2.15, exitZ2 - exitZ1, outerMat, W / 2 + OUTER_T / 2, 2.15 + (OUTER_H - 2.15) / 2, 3));
  // 외벽 상단 스카이블루 몰딩 + 걸레받이
  group.add(bx(W + OUTER_T * 2 + 0.1, 0.08, OUTER_T + 0.12, outerCapMat, 0, OUTER_H + 0.04, -D / 2 - OUTER_T / 2));
  group.add(bx(OUTER_T + 0.12, 0.08, D + OUTER_T * 2 + 0.1, outerCapMat, -W / 2 - OUTER_T / 2, OUTER_H + 0.04, 0));
  group.add(bx(W + OUTER_T * 2 + 0.1, 0.08, OUTER_T + 0.12, outerCapMat, 0, OUTER_H + 0.04, D / 2 + OUTER_T / 2));
  group.add(bx(OUTER_T + 0.12, 0.08, rwTopLen + 0.1, outerCapMat, W / 2 + OUTER_T / 2, OUTER_H + 0.04, -6.2 + (rwTopLen + 0.1) / 2));
  group.add(bx(OUTER_T + 0.12, 0.08, rwBotLen + 0.1, outerCapMat, W / 2 + OUTER_T / 2, OUTER_H + 0.04, exitZ2 + (rwBotLen + 0.1) / 2));
  const skirtMat = std('#152230', { rough: 0.7 });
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
  const ZONE_DOOR_COLOR = { A: '#2f7fd0', B: '#2f8a86', C: '#b8862f', D: '#4856c9', E: '#1c7a52' };
  const doorObjs = [];

  function buildInteriorDoor(d) {
    const half = DOOR_OPENING / 2, stub = (CELL - DOOR_OPENING) / 2;
    const g = new THREE.Group(); group.add(g);
    const zc = d.z;
    [-1, 1].forEach((s) => {
      group.add(bx(WALL_T, WALL_H, stub, wallMat, d.x, WALL_H / 2, zc + s * (half + stub / 2)));
      group.add(bx(WALL_T + 0.08, 0.07, stub + 0.02, capMat, d.x, WALL_H + 0.035, zc + s * (half + stub / 2)));
      group.add(bx(0.17, 1.72, 0.17, frameMat, d.x, 0.86, zc + s * (half - 0.02)));
    });
    group.add(bx(0.3, 0.15, DOOR_OPENING + 0.32, frameMat, d.x, 1.79, zc));
    group.add(bx(WALL_T, WALL_H - 1.86, DOOR_OPENING + 0.02, wallMat, d.x, 1.86 + (WALL_H - 1.86) / 2, zc));
    const pivot = new THREE.Group();
    pivot.position.set(d.x, 0, zc - half + 0.03);
    g.add(pivot);
    const panelColor = ZONE_DOOR_COLOR[d.zone] || '#2f7fd0';
    const panel = bx(0.07, 1.64, DOOR_OPENING - 0.05, std(panelColor, { rough: 0.45 }), 0, 0.84, (DOOR_OPENING - 0.05) / 2 + 0.03);
    pivot.add(panel);
    pivot.add(bx(0.085, 0.06, DOOR_OPENING - 0.14, goldMat, 0, 1.66, (DOOR_OPENING - 0.05) / 2 + 0.03));
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: plaqueTex(d.n, ZONE_EMOJI[d.zone] || '🚪', panelColor), transparent: true }));
    plaque.rotation.y = -Math.PI / 2; plaque.position.set(-0.041, 1.05, (DOOR_OPENING - 0.05) / 2 + 0.04);
    pivot.add(plaque);
    const plaqueB = plaque.clone(); plaqueB.rotation.y = Math.PI / 2; plaqueB.position.x = 0.041; pivot.add(plaqueB);
    pivot.add(bx(0.12, 0.05, 0.16, goldMat, 0, 0.86, DOOR_OPENING - 0.18));
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.55), std(panelColor, { rough: 0.95 }));
    mat.rotation.x = -Math.PI / 2; mat.rotation.z = Math.PI / 2;
    mat.position.set(d.approach.x - (d.approach.x < d.doorX ? 0.15 : -0.15), 0.012, d.approach.z);
    group.add(mat);
    const lockSprite = labelSprite(`🔒 ${d.n}`, { bg: 'rgba(120,25,25,.94)', color: '#fff', size: 36, border: '#ff9b8a', pad: 14 });
    lockSprite.scale.multiplyScalar(0.5); lockSprite.position.set(d.x, 2.24, zc); g.add(lockSprite);
    const openSprite = labelSprite(`🟢 ${d.n}`, { bg: 'rgba(10,80,48,.94)', color: '#d6ffe9', size: 36, border: '#4dffab', pad: 14 });
    openSprite.scale.multiplyScalar(0.5); openSprite.position.set(d.x, 2.24, zc); openSprite.visible = false; g.add(openSprite);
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
    const pivot = new THREE.Group(); pivot.position.set(xw - 0.02, 0, zc - DOOR_OPENING / 2 + 0.03); g.add(pivot);
    pivot.add(bx(0.07, 2.08, DOOR_OPENING - 0.05, std('#1c7a52', { rough: 0.5 }), 0, 1.04, (DOOR_OPENING - 0.05) / 2 + 0.03));
    pivot.add(bx(0.085, 0.1, DOOR_OPENING - 0.1, goldMat, 0, 0.35, (DOOR_OPENING - 0.05) / 2 + 0.03));
    pivot.add(bx(0.085, 0.1, DOOR_OPENING - 0.1, goldMat, 0, 1.7, (DOOR_OPENING - 0.05) / 2 + 0.03));
    pivot.add(bx(0.14, 0.05, 0.2, goldMat, 0, 1.02, DOOR_OPENING - 0.18));
    const exitTex = signTex(512, 200, (ctx, w, h) => {
      ctx.fillStyle = '#0c1a12'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#28ff9a'; ctx.font = '900 108px system-ui,sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('EXIT', w / 2, h / 2 + 4);
      ctx.strokeStyle = '#28ff9a'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#c8ffe2'; ctx.font = '800 30px system-ui,sans-serif'; ctx.fillText('도착 · 到着 · 到达 · ARRIVALS', w / 2, h - 30);
    });
    const exitSignMat = new THREE.MeshBasicMaterial({ map: exitTex });
    const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.58), exitSignMat);
    exitSign.rotation.y = -Math.PI / 2; exitSign.position.set(xw - 0.14, 2.42, zc); g.add(exitSign);
    g.add(bx(0.05, 0.66, 1.58, std('#0c1a12', { rough: 0.5 }), xw - 0.1, 2.42, zc));
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), std('#175c3c', { rough: 0.95 }));
    mat.rotation.x = -Math.PI / 2; mat.position.set(7.35, 0.013, zc); group.add(mat);
    const matGlow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), new THREE.MeshBasicMaterial({ color: '#3cff9c', transparent: true, opacity: 0.22 }));
    matGlow.rotation.x = -Math.PI / 2; matGlow.position.set(7.35, 0.016, zc); group.add(matGlow);
    const lockSprite = labelSprite('🔒 EXIT', { bg: 'rgba(120,25,25,.94)', color: '#fff', size: 38, border: '#ff9b8a', pad: 14 });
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

  // ---------- 공항 소품 헬퍼 ----------
  function makePlant(x, z, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(scale); group.add(g);
    g.add(cy(0.22, 0.17, 0.32, std('#e6ecf2', { rough: 0.6 }), 0, 0.16, 0));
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

  // 스탠드 (줄 서기 · 탑승구)
  function makeStanchion(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z); group.add(g);
    g.add(cy(0.17, 0.2, 0.05, chromeMat, 0, 0.03, 0, 18));
    g.add(cy(0.026, 0.03, 0.92, chromeMat, 0, 0.5, 0, 12));
    g.add(sp(0.06, chromeMat, 0, 0.98, 0, 14));
    const band = cy(0.032, 0.032, 0.09, std('#2f7fd0', { rough: 0.5 }), 0, 0.78, 0, 14); g.add(band);
    return g;
  }

  // 안내 표지판 (둥근 스탠드형)
  function makeSignStand(x, z, rotY, title, sub, c1 = '#123a5e', c2 = '#2f7fd0', emoji = 'ℹ️') {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(cy(0.2, 0.24, 0.05, steelMat, 0, 0.03, 0, 18));
    g.add(cy(0.03, 0.03, 1.05, steelMat, 0, 0.55, 0, 12));
    const t = signTex(512, 320, (ctx, w, h) => {
      const grd = ctx.createLinearGradient(0, 0, w, h); grd.addColorStop(0, c1); grd.addColorStop(1, c2);
      ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 96px system-ui,sans-serif'; ctx.fillText(emoji, w / 2, 96);
      ctx.fillStyle = '#ffffff'; ctx.font = '900 58px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(title, w / 2, 190);
      ctx.font = '800 34px system-ui,sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillText(sub, w / 2, 252);
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.45), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
    board.position.set(0, 1.28, 0.03); g.add(board);
    const back = bx(0.78, 0.51, 0.04, std(c1, { rough: 0.5 }), 0, 1.28, 0); g.add(back);
    return g;
  }

  // 수하물 (캐리어) — 색·크기 다양하게
  function makeSuitcase(x, y, z, color = '#e2624a', w = 0.42, h = 0.6, d = 0.26, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; group.add(g);
    const body = bx(w, h, d, std(color, { rough: 0.55 }), 0, h / 2 + 0.06, 0); g.add(body);
    g.add(bx(w * 0.72, 0.035, d + 0.012, std('#ffffff', { rough: 0.5 }), 0, h * 0.78 + 0.06, 0));
    g.add(bx(w * 0.34, 0.03, 0.035, chromeMat, 0, h + 0.07, 0)); // 손잡이
    g.add(bx(0.05, 0.05, 0.05, darkMat, -w * 0.32, 0.045, d * 0.28)); // 바퀴
    g.add(bx(0.05, 0.05, 0.05, darkMat, w * 0.32, 0.045, d * 0.28));
    g.add(bx(0.05, 0.05, 0.05, darkMat, -w * 0.32, 0.045, -d * 0.28));
    g.add(bx(0.05, 0.05, 0.05, darkMat, w * 0.32, 0.045, -d * 0.28));
    // 수하물 태그
    const tag = bx(0.09, 0.12, 0.012, std('#f5f1e6', { rough: 0.6 }), w * 0.45, h * 0.62 + 0.06, d * 0.5 + 0.02);
    tag.rotation.z = 0.25; g.add(tag);
    return g;
  }

  // 체크인 카운터 (앞면 = 로컬 +z, 등 뒤 컨베이어 벨트 + 수하물)
  function makeCheckinCounter(x, z, rotY = 0, no = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const bodyMat = std('#eef4fa', { rough: 0.55 });
    const topMat = std('#26405c', { rough: 0.35, metal: 0.2 });
    g.add(bx(1.5, 0.92, 0.62, bodyMat, 0, 0.46, 0));
    g.add(bx(1.58, 0.07, 0.72, topMat, 0, 0.955, 0));
    g.add(bx(1.52, 0.1, 0.64, blueMat, 0, 0.1, 0));
    // 앞면 라벨 (체크인 번호 + 항공사)
    const frontTex = signTex(512, 220, (ctx, w, h) => {
      ctx.fillStyle = '#f4f9fe'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2f7fd0'; ctx.fillRect(0, 0, w, 58);
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 40px system-ui,sans-serif'; ctx.fillText(`✈ YOUNGGO AIR  ·  CHECK-IN ${no}`, w / 2, 32);
      ctx.fillStyle = '#1b3552'; ctx.font = '900 68px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(`🧳 CHECK-IN ${no}`, w / 2, 112);
      ctx.fillStyle = '#5c7c99'; ctx.font = '800 34px system-ui,sans-serif'; ctx.fillText('BAGGAGE DROP · 수하물 위탁', w / 2, 178);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.56), new THREE.MeshBasicMaterial({ map: frontTex }));
    fp.position.set(0, 0.5, 0.315); g.add(fp);
    // 모니터 (탑승권 발급 화면)
    const pos = new THREE.Group(); pos.position.set(-0.36, 1.0, 0.02); g.add(pos);
    pos.add(bx(0.42, 0.05, 0.3, darkMat, 0, 0.03, 0));
    pos.add(cy(0.04, 0.05, 0.18, darkMat, 0, 0.13, 0, 10));
    const screen = bx(0.46, 0.32, 0.04, darkMat, 0, 0.4, 0); screen.rotation.x = -0.28; pos.add(screen);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.26), new THREE.MeshBasicMaterial({ map: signTex(256, 170, (ctx, w, h) => {
      ctx.fillStyle = '#0d2233'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7fe3ff'; ctx.textAlign = 'center'; ctx.font = '900 34px system-ui,sans-serif'; ctx.fillText('BOARDING PASS', w / 2, 40);
      ctx.fillStyle = '#d9fff2'; ctx.font = '700 22px system-ui,sans-serif'; ctx.fillText('ICN → NRT', w / 2, 78); ctx.fillText('KE 701 · SEAT 24A', w / 2, 108); ctx.fillText('GATE 15 · 14:30', w / 2, 138);
    }) }));
    scr.position.set(0, 0.4, 0.026); scr.rotation.x = -0.28; pos.add(scr);
    // 수하물 저울 + 컨베이어 + 가방
    const belt = new THREE.Group(); belt.position.set(0.32, 0.99, -0.02); g.add(belt);
    belt.add(bx(0.56, 0.04, 0.5, darkMat, 0, 0.02, 0));
    for (let k = 0; k < 5; k++) belt.add(cy(0.035, 0.035, 0.5, steelMat, -0.2 + k * 0.1, 0.055, 0, 10)).rotation.x = Math.PI / 2;
    const bag = bx(0.3, 0.2, 0.16, std('#e2624a', { rough: 0.55 }), 0.32, 1.17, -0.02); g.add(bag);
    g.add(bx(0.32, 0.03, 0.03, darkMat, 0.32, 1.29, -0.02));
    // 서류·여권
    g.add(bx(0.15, 0.015, 0.11, std('#b8382e', { rough: 0.6 }), -0.02, 0.995, 0.2));
    g.add(bx(0.13, 0.012, 0.09, std('#f5f1e6', { rough: 0.6 }), -0.03, 1.01, 0.21));
    return g;
  }

  // 수하물 위탁 컨베이어 벨트 (움직이는 가방)
  function makeBaggageConveyor(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const len = 2.5, wid = 0.62;
    g.add(bx(len, 0.58, wid, std('#e6edf4', { rough: 0.5 }), 0, 0.29, 0));
    g.add(bx(len + 0.04, 0.05, wid + 0.06, steelMat, 0, 0.6, 0));
    // 롤러
    for (let k = 0; k < 12; k++) {
      const r = cy(0.045, 0.045, wid - 0.04, std('#8d99a5', { rough: 0.35, metal: 0.6 }), -len / 2 + 0.16 + k * 0.2, 0.635, 0, 8);
      r.rotation.x = Math.PI / 2; g.add(r);
    }
    // 벨트 위 가방들 (움직임)
    const bags = [];
    const cols = ['#e2624a', '#3a8fe0', '#f2c53d', '#3fbf7a'];
    for (let i = 0; i < 4; i++) {
      const bg = new THREE.Group(); bg.position.set(-1.0 + i * 0.66, 0.66, 0); g.add(bg);
      bg.add(bx(0.36, 0.5, 0.22, std(cols[i], { rough: 0.55 }), 0, 0.25, 0));
      bg.add(bx(0.26, 0.035, 0.23, std('#ffffff', { rough: 0.5 }), 0, 0.4, 0));
      bg.add(bx(0.12, 0.035, 0.035, chromeMat, 0, 0.53, 0));
      bags.push({ g: bg, off: i * 0.66 });
    }
    // 앞면 라벨
    const t = signTex(512, 130, (ctx, w, h) => {
      ctx.fillStyle = '#14324c'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9fd3f2'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#eaf6ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 46px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🧳 BAGGAGE DROP · 수하물 위탁', w / 2, h / 2 + 2);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.42), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.34, wid / 2 + 0.005); g.add(fp);
    addUpdater((dt, t2) => {
      bags.forEach((b) => {
        b.off = (b.off + dt * 0.34) % 2.64;
        b.g.position.x = -1.32 + b.off;
      });
    });
    return g;
  }

  // 셀프 체크인 키오스크
  function makeSelfKiosk(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(cy(0.22, 0.26, 0.05, darkMat, 0, 0.03, 0, 18));
    g.add(bx(0.5, 1.3, 0.34, std('#e4edf5', { rough: 0.45 }), 0, 0.68, 0));
    g.add(bx(0.52, 0.08, 0.36, blueMat, 0, 1.33, 0));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.3), new THREE.MeshBasicMaterial({ map: signTex(256, 190, (ctx, w, h) => {
      ctx.fillStyle = '#0e2438'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7fe3ff'; ctx.textAlign = 'center'; ctx.font = '900 34px system-ui,sans-serif'; ctx.fillText('✈ SELF CHECK-IN', w / 2, 48);
      ctx.fillStyle = '#d9fff2'; ctx.font = '800 22px system-ui,sans-serif'; ctx.fillText('SCAN PASSPORT', w / 2, 96); ctx.fillText('PRINT BOARDING PASS', w / 2, 132);
      ctx.fillStyle = '#ffd34d'; ctx.font = '900 26px system-ui,sans-serif'; ctx.fillText('TOUCH ▶', w / 2, 166);
    }) }));
    scr.position.set(0, 1.06, 0.175); scr.rotation.x = -0.18; g.add(scr);
    g.add(bx(0.2, 0.04, 0.05, std('#0f1b26', { rough: 0.4 }), 0, 0.8, 0.18));
    g.add(bx(0.13, 0.012, 0.1, whiteMat, 0, 0.775, 0.21));
    return g;
  }

  // 금속 탐지기 아치 (보안 검색대)
  function makeSecurityArch(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const body = std('#e8eef4', { rough: 0.4, metal: 0.2 });
    [-0.74, 0.74].forEach((sx) => {
      g.add(bx(0.22, 2.05, 0.42, body, sx, 1.02, 0));
      g.add(bx(0.24, 0.1, 0.44, std('#2f7fd0', { rough: 0.45 }), sx, 0.05, 0));
    });
    g.add(bx(1.9, 0.26, 0.42, body, 0, 2.15, 0));
    // 상단 안내등 (초록/빨강 LED)
    const leds = [];
    for (let i = 0; i < 5; i++) {
      const led = bx(0.1, 0.07, 0.03, new THREE.MeshStandardMaterial({ color: '#3cff9c', emissive: '#2fd17a', emissiveIntensity: 0.8, roughness: 0.4 }), -0.4 + i * 0.2, 2.15, 0.225);
      g.add(led); leds.push(led);
    }
    const t = signTex(512, 120, (ctx, w, h) => {
      ctx.fillStyle = '#14324c'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 46px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🔍 SECURITY CHECKPOINT', w / 2, h / 2 + 2);
    });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.35), new THREE.MeshBasicMaterial({ map: t }));
    sg.position.set(0, 2.5, 0.03); g.add(sg);
    addUpdater((dt, t2) => {
      leds.forEach((l, i) => { l.material.emissiveIntensity = 0.5 + 0.5 * Math.sin(t2 * 3.2 + i * 0.8); });
    });
    // 다리 장애물
    obstacles.push({ x: x - Math.cos(rotY) * 0.74, z: z + Math.sin(rotY) * 0.74, r: 0.13 });
    obstacles.push({ x: x + Math.cos(rotY) * 0.74, z: z - Math.sin(rotY) * 0.74, r: 0.13 });
    return g;
  }

  // X-ray 검사기 (터널 + 벨트 + 모니터)
  function makeXrayMachine(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const body = std('#dfe7ee', { rough: 0.45, metal: 0.15 });
    g.add(bx(0.62, 1.28, 1.3, body, -0.78, 0.64, 0));
    g.add(bx(0.66, 0.08, 1.34, std('#2f7fd0', { rough: 0.45 }), -0.78, 1.32, 0));
    // 터널 입구 (검은 커튼)
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshBasicMaterial({ color: '#0a1218' }));
    hole.position.set(-0.46, 0.72, 0); hole.rotation.y = Math.PI / 2; g.add(hole);
    // 컨베이어 벨트 + 트레이
    g.add(bx(1.5, 0.09, 0.52, std('#39424d', { rough: 0.5 }), 0.42, 0.42, 0));
    [[-0.28, -0.2], [1.08, -0.2], [-0.28, 0.2], [1.08, 0.2]].forEach(([dx, dz]) => g.add(cy(0.03, 0.03, 0.42, steelMat, dx, 0.21, dz, 8)));
    const tray = bx(0.44, 0.08, 0.4, std('#8f9aa6', { rough: 0.5 }), 0.72, 0.5, 0); g.add(tray);
    const bag = bx(0.3, 0.17, 0.22, std('#e2624a', { rough: 0.55 }), 0.72, 0.62, 0); g.add(bag);
    // 모니터 (스캔 화면)
    const pos = new THREE.Group(); pos.position.set(0.55, 0.48, -0.1); g.add(pos);
    pos.add(cy(0.035, 0.045, 0.5, darkMat, 0, 0.25, 0, 8));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.34), new THREE.MeshBasicMaterial({ map: signTex(256, 170, (ctx, w, h) => {
      ctx.fillStyle = '#08131c'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#2fd17a'; ctx.lineWidth = 4; ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.fillStyle = '#7fffc4'; ctx.font = '900 26px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('X-RAY SCAN', w / 2, 32);
      ctx.strokeStyle = '#eaf6ff'; ctx.lineWidth = 3; ctx.strokeRect(66, 62, 124, 70);
      ctx.fillStyle = '#ffd34d'; ctx.fillRect(88, 86, 30, 26); ctx.fillStyle = '#ff7b5c'; ctx.fillRect(130, 78, 40, 34);
      ctx.fillStyle = '#9fe8ff'; ctx.font = '700 18px "Noto Sans KR",sans-serif'; ctx.fillText('OK · 통과', w / 2, 154);
    }) }));
    scr.position.set(0, 0.74, 0.02); scr.rotation.x = -0.15; pos.add(scr);
    return g;
  }

  // 보안 트레이 선반 (트레이 적재대)
  function makeTrayTable(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.05, 0.07, 0.55, std('#c9d3dc', { rough: 0.4, metal: 0.4 }), 0, 0.78, 0));
    [[-0.44, -0.2], [0.44, -0.2], [-0.44, 0.2], [0.44, 0.2]].forEach(([dx, dz]) => g.add(cy(0.025, 0.03, 0.76, steelMat, dx, 0.38, dz, 8)));
    // 회색 트레이 4개 스택
    for (let k = 0; k < 5; k++) g.add(bx(0.46, 0.05, 0.34, std(k % 2 ? '#8f9aa6' : '#a9b4be', { rough: 0.55 }), -0.24, 0.84 + k * 0.052, 0));
    g.add(bx(0.46, 0.05, 0.34, std('#8f9aa6', { rough: 0.55 }), 0.3, 0.84, 0.02));
    const t = signTex(512, 120, (ctx, w, h) => {
      ctx.fillStyle = '#14324c'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 40px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🧺 Put your items in the tray', w / 2, h / 2 + 2);
    });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.22), new THREE.MeshBasicMaterial({ map: t }));
    sg.position.set(0, 2.1, 0); g.add(sg);
    g.add(bx(0.04, 1.25, 0.04, steelMat, 0, 1.45, -0.02));
    return g;
  }

  // 출국심사 부스 (여권 심사 창구)
  function makeImmigrationBooth(x, z, rotY = 0, no = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.05, 0.95, 0.55, std('#edf3f9', { rough: 0.5 }), 0, 0.475, 0));
    g.add(bx(1.12, 0.07, 0.62, std('#26405c', { rough: 0.35, metal: 0.2 }), 0, 0.985, 0));
    g.add(bx(1.08, 0.09, 0.58, blueMat, 0, 0.1, 0));
    // 유리 가림판 + 창구
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.86), new THREE.MeshStandardMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide }));
    glass.position.set(0, 1.52, 0.12); g.add(glass);
    [-0.5, 0.5].forEach((sx) => g.add(bx(0.06, 1.08, 0.08, frameMat, sx, 1.52, 0.12)));
    g.add(bx(1.1, 0.1, 0.12, frameMat, 0, 2.06, 0.12));
    // 앞면 라벨
    const t = signTex(512, 190, (ctx, w, h) => {
      ctx.fillStyle = '#f4f9fe'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#2f7fd0'; ctx.fillRect(0, 0, w, 46);
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 30px system-ui,sans-serif'; ctx.fillText(`🛂 IMMIGRATION ${no}`, w / 2, 25);
      ctx.fillStyle = '#1b3552'; ctx.font = '900 54px system-ui,sans-serif'; ctx.fillText('PASSPORT', w / 2, 100);
      ctx.fillStyle = '#5c7c99'; ctx.font = '800 28px "Noto Sans KR",sans-serif'; ctx.fillText('Please show your passport', w / 2, 152);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.35), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.56, 0.28); g.add(fp);
    // 책상 위: 여권 스캐너 + 도장 + 모니터
    g.add(bx(0.3, 0.05, 0.24, darkMat, -0.2, 1.045, 0.02));
    const stamp = cy(0.04, 0.05, 0.09, goldMat, 0.28, 1.07, 0.08, 14); g.add(stamp); g.add(cy(0.02, 0.02, 0.1, goldMat, 0.28, 1.16, 0.08, 10));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.22), new THREE.MeshBasicMaterial({ map: signTex(256, 170, (ctx, w, h) => {
      ctx.fillStyle = '#0d2233'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#7fe3ff'; ctx.textAlign = 'center'; ctx.font = '900 26px system-ui,sans-serif'; ctx.fillText('PASSPORT CHECK', w / 2, 38);
      ctx.fillStyle = '#d9fff2'; ctx.font = '700 20px system-ui,sans-serif'; ctx.fillText('TOURIST · 관광', w / 2, 82); ctx.fillText('✅ OK TO ENTER', w / 2, 120);
    }) }));
    scr.position.set(0.05, 1.32, -0.12); scr.rotation.x = -0.12; g.add(scr);
    const mon = bx(0.4, 0.3, 0.04, darkMat, 0.05, 1.32, -0.15); mon.rotation.x = -0.12; g.add(mon);
    return g;
  }

  // 면세점 진열 선반
  function makeDutyFreeShelf(x, z, rotY = 0, w = 1.2, h = 1.5) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(w, h, 0.1, std('#f7efdc', { rough: 0.6 }), 0, h / 2, -0.05));
    [0.42, 0.82, 1.2].forEach((y) => g.add(bx(w + 0.02, 0.045, 0.3, std('#e7d9b6', { rough: 0.5 }), 0, y, 0.1)));
    g.add(bx(w, 0.12, 0.32, std('#c9a25e', { rough: 0.4, metal: 0.35 }), 0, 0.06, 0.1));
    const cols = ['#f2c53d', '#e04a3a', '#3fbf7a', '#3a8fe0', '#e88a4a', '#8f6fe0', '#ffffff', '#d94f7a'];
    [0.48, 0.88, 1.26].forEach((y, ri) => {
      for (let i = 0; i < 5; i++) {
        const c = cols[(ri * 3 + i * 2) % cols.length];
        const cx = -w / 2 + 0.14 + i * (w - 0.24) / 4;
        if ((ri + i) % 3 === 0) { const b = sp(0.075, std(c, { rough: 0.35 }), cx, y + 0.1, 0.12, 12); b.scale.y = 1.25; g.add(b); g.add(cy(0.03, 0.04, 0.05, goldMat, cx, y + 0.24, 0.12, 8)); }
        else if ((ri + i) % 3 === 1) { g.add(bx(0.11, 0.18, 0.08, std(c, { rough: 0.5 }), cx, y + 0.115, 0.12)); g.add(bx(0.11, 0.05, 0.085, std('#f5f1e6', { rough: 0.5 }), cx, y + 0.13, 0.12)); }
        else { g.add(cy(0.06, 0.07, 0.17, std(c, { rough: 0.4 }), cx, y + 0.105, 0.12, 12)); g.add(cy(0.025, 0.03, 0.05, goldMat, cx, y + 0.21, 0.12, 10)); }
      }
    });
    // 가격 태그
    for (let i = 0; i < 3; i++) g.add(bx(0.16, 0.07, 0.012, std('#ffffff', { rough: 0.5 }), -w / 2 + 0.2 + i * 0.36, 0.42 + 0.4, 0.26));
    return g;
  }

  // 면세점 향수 진열대 (원형)
  function makeDutyDisplay(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(cy(0.46, 0.5, 0.06, goldMat, 0, 0.03, 0, 24));
    g.add(cy(0.16, 0.22, 0.78, std('#f7efdc', { rough: 0.5 }), 0, 0.45, 0, 20));
    g.add(cy(0.44, 0.44, 0.05, std('#f2e6c6', { rough: 0.45 }), 0, 0.86, 0, 24));
    g.add(cy(0.34, 0.34, 0.04, std('#f2e6c6', { rough: 0.45 }), 0, 1.24, 0, 24));
    g.add(cy(0.1, 0.1, 0.4, goldMat, 0, 1.06, 0, 14));
    const cols = ['#e04a3a', '#f2c53d', '#3a8fe0', '#3fbf7a', '#d94f7a', '#8f6fe0'];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const c = cols[i % cols.length];
      g.add(bx(0.1, 0.16, 0.07, std(c, { rough: 0.4 }), Math.cos(a) * 0.3, 0.97, Math.sin(a) * 0.3));
      g.add(cy(0.022, 0.026, 0.05, goldMat, Math.cos(a) * 0.3, 1.08, Math.sin(a) * 0.3, 8));
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 + 0.3;
      g.add(sp(0.06, std(cols[(i + 2) % cols.length], { rough: 0.35 }), Math.cos(a) * 0.2, 1.33, Math.sin(a) * 0.2, 10));
    }
    // 꼭대기 DUTY FREE 표지
    const t = signTex(256, 128, (ctx, w, h) => {
      ctx.fillStyle = '#123a5e'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 5; ctx.strokeRect(5, 5, w - 10, h - 10);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 30px system-ui,sans-serif'; ctx.fillText('🛍️ DUTY FREE', w / 2, 40);
      ctx.font = '900 26px "Noto Sans KR",sans-serif'; ctx.fillText('면세점', w / 2, 88);
    });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.26), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
    sg.position.set(0, 1.66, 0); g.add(sg);
    g.add(cy(0.02, 0.02, 0.2, goldMat, 0, 1.52, 0, 8));
    return g;
  }

  // 탑승구 안내 카운터 (GATE 15)
  function makeGateCounter(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(1.45, 0.94, 0.62, std('#eef4fa', { rough: 0.5 }), 0, 0.47, 0));
    g.add(bx(1.52, 0.07, 0.7, std('#26405c', { rough: 0.35, metal: 0.2 }), 0, 0.98, 0));
    g.add(bx(1.46, 0.09, 0.64, std('#4856c9', { rough: 0.45 }), 0, 0.1, 0));
    const t = signTex(512, 200, (ctx, w, h) => {
      ctx.fillStyle = '#f4f9fe'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#4856c9'; ctx.fillRect(0, 0, w, 54);
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 36px system-ui,sans-serif'; ctx.fillText('🛫 BOARDING GATE · 탑승구', w / 2, 29);
      ctx.fillStyle = '#1b3552'; ctx.font = '900 86px system-ui,sans-serif'; ctx.fillText('GATE 15', w / 2, 112);
      ctx.fillStyle = '#5c7c99'; ctx.font = '800 32px system-ui,sans-serif'; ctx.fillText('ICN → NRT · 14:30', w / 2, 170);
    });
    const fp = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.5), new THREE.MeshBasicMaterial({ map: t }));
    fp.position.set(0, 0.53, 0.315); g.add(fp);
    // 탑승권 스캐너 + 모니터 + 탑승 안내 표지
    const scn = new THREE.Group(); scn.position.set(-0.34, 1.02, 0.04); g.add(scn);
    scn.add(bx(0.44, 0.05, 0.32, darkMat, 0, 0.03, 0));
    scn.add(cy(0.04, 0.05, 0.16, darkMat, 0, 0.13, 0, 10));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.26), new THREE.MeshBasicMaterial({ map: signTex(256, 170, (ctx, w, h) => {
      ctx.fillStyle = '#0d2233'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#8dffc4'; ctx.textAlign = 'center'; ctx.font = '900 34px system-ui,sans-serif'; ctx.fillText('BOARDING', w / 2, 40);
      ctx.fillStyle = '#eaf5ff'; ctx.font = '700 20px system-ui,sans-serif'; ctx.fillText('BOARDING 14:00', w / 2, 82); ctx.fillText('GATE 15 · SEAT 24A', w / 2, 114); ctx.fillText('NOW BOARDING', w / 2, 144);
    }) }));
    scr.position.set(0, 0.38, 0.026); scr.rotation.x = -0.22; scn.add(scr);
    const scrBack = bx(0.42, 0.3, 0.04, darkMat, 0, 0.38, 0); scrBack.rotation.x = -0.22; scn.add(scrBack);
    // 탑승권 스캔대
    g.add(bx(0.22, 0.04, 0.2, std('#2f7fd0', { rough: 0.4 }), 0.42, 1.02, 0.1));
    g.add(bx(0.12, 0.01, 0.18, whiteMat, 0.42, 1.045, 0.1));
    // 스탠드형 GATE 15 표지
    const gs = new THREE.Group(); gs.position.set(0.52, 0, -0.66); g.add(gs);
    gs.add(cy(0.16, 0.2, 0.05, steelMat, 0, 0.03, 0, 16));
    gs.add(cy(0.025, 0.03, 1.15, steelMat, 0, 0.6, 0, 10));
    const gt = signTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#4856c9'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 118, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 44px system-ui,sans-serif'; ctx.fillText('GATE', w / 2, 86);
      ctx.font = '900 112px system-ui,sans-serif'; ctx.fillText('15', w / 2, 160);
    });
    const sign = new THREE.Mesh(new THREE.CircleGeometry(0.3, 28), new THREE.MeshBasicMaterial({ map: gt, side: THREE.DoubleSide }));
    sign.position.set(0, 1.42, 0.03); gs.add(sign);
    return g;
  }

  // 공항 대기 좌석 줄 (4석)
  function makeSeatRow(x, z, rotY = 0, seats = 4) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const metal = std('#c9d3dc', { rough: 0.3, metal: 0.7 });
    const seatMat = std('#3f6fc4', { rough: 0.55 });
    const w = seats * 0.46;
    // 프레임
    g.add(bx(w, 0.06, 0.1, metal, 0, 0.42, -0.18));
    g.add(bx(w, 0.06, 0.1, metal, 0, 0.42, 0.2));
    [-w / 2, w / 2].forEach((sx) => { g.add(cy(0.03, 0.03, 0.4, metal, sx, 0.2, -0.18, 8)); g.add(cy(0.03, 0.03, 0.4, metal, sx, 0.2, 0.2, 8)); });
    for (let i = 0; i < seats; i++) {
      const cx = -w / 2 + 0.23 + i * 0.46;
      g.add(bx(0.4, 0.07, 0.42, seatMat, cx, 0.47, 0.02));
      const back = bx(0.4, 0.44, 0.07, seatMat, cx, 0.72, -0.22); back.rotation.x = -0.14; g.add(back);
    }
    // 좌석 번호 표시
    const t = signTex(256, 64, (ctx, ww, hh) => {
      ctx.fillStyle = '#12324e'; ctx.fillRect(0, 0, ww, hh);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 30px "Noto Sans KR",sans-serif'; ctx.fillText('🪑 SEATING · 대기 좌석', ww / 2, hh / 2 + 1);
    });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.17), new THREE.MeshBasicMaterial({ map: t }));
    sg.position.set(0, 1.12, -0.26); g.add(sg);
    return g;
  }

  // 활주로 창가 벽 (비행기 창밖 풍경 벽화 + 창틀)
  function makeRunwayWall(x, y, z, rotY = 0, w = 3.0, h = 1.5) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; group.add(g);
    const t = signTex(1024, 512, (ctx, cw, ch) => {
      const sky = ctx.createLinearGradient(0, 0, 0, ch);
      sky.addColorStop(0, '#3a8fe0'); sky.addColorStop(0.55, '#9fd3f4'); sky.addColorStop(0.8, '#ffe7c2');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, cw, ch);
      // 구름
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      [[180, 120, 60], [480, 90, 50], [800, 140, 66]].forEach(([cx, cyy, r]) => {
        ctx.beginPath(); ctx.arc(cx, cyy, r, 0, Math.PI * 2); ctx.arc(cx + r * 0.9, cyy + 8, r * 0.75, 0, Math.PI * 2); ctx.arc(cx - r * 0.9, cyy + 10, r * 0.65, 0, Math.PI * 2); ctx.fill();
      });
      // 활주로
      ctx.fillStyle = '#5b6b7a'; ctx.beginPath(); ctx.moveTo(0, ch * 0.8); ctx.lineTo(cw, ch * 0.8); ctx.lineTo(cw, ch); ctx.lineTo(0, ch); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.setLineDash([46, 34]); ctx.beginPath(); ctx.moveTo(0, ch * 0.92); ctx.lineTo(cw, ch * 0.92); ctx.stroke(); ctx.setLineDash([]);
      // 비행기 실루엣
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(150, 300); ctx.quadraticCurveTo(420, 250, 760, 232); ctx.quadraticCurveTo(870, 228, 910, 250);
      ctx.quadraticCurveTo(820, 268, 690, 280); ctx.lineTo(560, 360); ctx.lineTo(480, 360); ctx.lineTo(560, 284); ctx.lineTo(330, 300); ctx.lineTo(250, 350); ctx.lineTo(200, 350); ctx.lineTo(240, 300); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2f7fd0'; ctx.fillRect(300, 268, 420, 8);
      // 창틀
      ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 26; ctx.strokeRect(13, 13, cw - 26, ch - 26);
    });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    g.add(face);
    const fr = bx(w + 0.16, h + 0.16, 0.08, std('#e8eef4', { rough: 0.6 }), 0, 0, -0.05); g.add(fr);
    return g;
  }

  // 수하물 찾는 컨베이어 벨트 (경사 슬라이드 + 움직이는 가방)
  function makeBaggageCarousel(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    const len = 2.9, wid = 0.66;
    g.add(bx(len, 0.5, wid, std('#dbe6ee', { rough: 0.5 }), 0, 0.25, 0));
    g.add(bx(len + 0.04, 0.06, wid + 0.08, std('#2a4a68', { rough: 0.4, metal: 0.25 }), 0, 0.53, 0));
    // 롤러
    for (let k = 0; k < 14; k++) { const r = cy(0.05, 0.05, wid - 0.06, std('#8d99a5', { rough: 0.35, metal: 0.6 }), -len / 2 + 0.16 + k * 0.2, 0.575, 0, 8); r.rotation.x = Math.PI / 2; g.add(r); }
    const bags = [];
    const cols = ['#e2624a', '#3a8fe0', '#f2c53d', '#3fbf7a', '#8f6fe0'];
    for (let i = 0; i < 4; i++) {
      const bg = makeSuitcase(-1.1 + i * 0.74, 0.61, 0, cols[i], 0.4, 0.48, 0.24, 0.1 * (i % 2 ? 1 : -1));
      g.add(bg); bags.push({ g: bg, off: i * 0.74 });
    }
    // 위에 "수하물 찾는 곳" 표지판 기둥
    [-len / 2, len / 2].forEach((px) => { g.add(cy(0.03, 0.035, 1.05, steelMat, px, 0.52, -0.32, 10)); });
    const t = signTex(768, 180, (ctx, w, h) => {
      ctx.fillStyle = '#123a5e'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 56px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🛄 BAGGAGE CLAIM', w / 2, 60);
      ctx.fillStyle = '#eaf6ff'; ctx.font = '800 36px "Noto Sans KR",sans-serif'; ctx.fillText('수하물 찾는 곳', w / 2, 128);
    });
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.6), new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide }));
    sg.position.set(0, 1.32, -0.32); g.add(sg);
    addUpdater((dt, t2) => {
      bags.forEach((b) => {
        b.off = (b.off + dt * 0.42) % 3.0;
        b.g.position.x = -1.45 + b.off;
        b.g.position.y = 0.61 + Math.abs(Math.sin(b.off * 2.2)) * 0.015;
      });
    });
    return g;
  }

  // 기내 객실 단면 (좌석 2 + 타원 창 + 머리 위 선반)
  function makeCabinCutaway(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; group.add(g);
    // 기체 안쪽 벽 (곡면 느낌의 패널)
    const wallTex = signTex(512, 512, (ctx, w, h) => {
      const grd = ctx.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#f3f6fa'); grd.addColorStop(1, '#d9e2ec');
      ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(0, 40, w, 12);
      // 타원 비행기 창 2개 (하늘 + 구름)
      [[140, 210], [372, 210]].forEach(([cx, cyy]) => {
        ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cyy, 78, 106, 0, 0, Math.PI * 2); ctx.clip();
        const sky = ctx.createLinearGradient(0, cyy - 106, 0, cyy + 106); sky.addColorStop(0, '#3a8fe0'); sky.addColorStop(0.7, '#9fd3f4'); sky.addColorStop(1, '#fff3df');
        ctx.fillStyle = sky; ctx.fillRect(cx - 90, cyy - 112, 180, 224);
        ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.beginPath(); ctx.arc(cx - 18, cyy + 20, 30, 0, Math.PI * 2); ctx.arc(cx + 16, cyy + 26, 22, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#b9c7d6'; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(cx, cyy, 78, 106, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(cx, cyy, 86, 114, 0, 0, Math.PI * 2); ctx.stroke();
      });
      ctx.fillStyle = '#26405c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 44px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('✈ IN-FLIGHT · 기내', w / 2, 48);
    });
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.75), new THREE.MeshBasicMaterial({ map: wallTex }));
    panel.position.set(0, 1.28, 0.0); g.add(panel);
    // 머리 위 선반 (오버헤드 빈)
    g.add(bx(1.9, 0.28, 0.34, std('#e4ebf2', { rough: 0.45 }), 0, 2.18, 0.18));
    g.add(bx(1.94, 0.05, 0.38, std('#26405c', { rough: 0.4 }), 0, 2.05, 0.18));
    [-1.24, 1.24].forEach((sx) => g.add(bx(0.05, 1.5, 0.28, std('#b8c5d3', { rough: 0.5 }), sx, 1.3, 0.1)));
    // 좌석 2개 (창가/복도)
    [-0.48, 0.14].forEach((sx) => {
      g.add(bx(0.5, 0.14, 0.52, std('#2f5aa8', { rough: 0.6 }), sx, 0.42, 0.42));
      g.add(bx(0.5, 0.12, 0.5, std('#3f6fc4', { rough: 0.6 }), sx, 0.52, 0.42));
      const back = bx(0.5, 0.72, 0.14, std('#2f5aa8', { rough: 0.6 }), sx, 0.82, 0.2); back.rotation.x = -0.12; g.add(back);
      g.add(bx(0.42, 0.2, 0.08, std('#f5f1e6', { rough: 0.6 }), sx, 1.02, 0.2)); // 머리받침 커버
      [-0.2, 0.2].forEach((dx) => g.add(bx(0.05, 0.08, 0.5, steelMat, sx + dx, 0.34, 0.42)));
      // 팔걸이
      g.add(bx(0.06, 0.05, 0.4, steelMat, sx + 0.27, 0.6, 0.4));
    });
    // 바닥 매트 (기내 카펫)
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.86), std('#24406b', { rough: 0.95 }));
    carpet.rotation.x = -Math.PI / 2; carpet.position.set(0, 0.014, 0.7); g.add(carpet);
    return g;
  }

  // 벽면 구역별 핵심 영어 문장 보드 (그 구역의 3문제 목표 표현)
  function makePhraseBoard(title, lines, x, y, z, rotY = 0, { w = 1.5, h = 0.95 } = {}) {
    const t = signTex(1024, 640, (ctx, cw, ch) => {
      ctx.fillStyle = '#0e2236'; ctx.fillRect(0, 0, cw, ch);
      ctx.strokeStyle = '#9fd3f2'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, cw - 24, ch - 24);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 54px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(title, cw / 2, 76);
      ctx.fillStyle = '#9fd3f2'; ctx.fillRect(90, 116, cw - 180, 4);
      ctx.textAlign = 'left';
      const fs = Math.max(...lines.map((l) => l.length)) > 34 ? 38 : 44;
      lines.forEach((ln, i) => {
        ctx.font = `800 ${fs}px "Segoe UI", system-ui, sans-serif`;
        ctx.fillStyle = '#ffd34d'; ctx.fillText(String(i + 1) + '.', 60, 190 + i * 120);
        ctx.fillStyle = '#f2fbff'; ctx.fillText(ln, 106, 190 + i * 120);
      });
    });
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; group.add(g);
    g.add(bx(w + 0.1, h + 0.1, 0.06, std('#14324c', { rough: 0.55 }), 0, 0, -0.035));
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
    face.position.z = 0.006; g.add(face);
    return g;
  }

  // ---------- 소품 배치 (장애물 원은 모든 칸 중심을 비켜 세운다) ----------
  const obstacles = [];
  const obs = (x, z, r) => obstacles.push({ x, z, r });

  // ── A 체크인 · 수하물 위탁 (cols 0-1 × rows 0-5)
  makeCheckinCounter(-7.5, 4.0, Math.PI / 2, 1); obs(-7.5, 4.0, 0.52);
  makeCheckinCounter(-7.5, 2.0, Math.PI / 2, 2); obs(-7.5, 2.0, 0.52);
  makeCheckinCounter(-7.5, 0.0, Math.PI / 2, 3); obs(-7.5, 0.0, 0.52);
  makeBaggageConveyor(-6.2, -5.45, 0); obs(-6.6, -5.55, 0.3); obs(-5.6, -5.55, 0.3);
  makeSelfKiosk(-5.62, -4.1, 0.25); obs(-5.62, -4.1, 0.34);
  makePlant(-7.62, 5.5, 0.9); obs(-7.62, 5.5, 0.24);
  // 입구 웰컴 매트
  {
    const welcomeTex = signTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#14324c'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9fd3f2'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 70px system-ui,sans-serif'; ctx.fillText('✈ YOUNGGO AIRPORT', w / 2, h / 2 - 18);
      ctx.fillStyle = '#eaf6ff'; ctx.font = '800 44px "Noto Sans KR",sans-serif'; ctx.fillText('영고 공항 3D', w / 2, h / 2 + 62);
    });
    const welcome = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.78), new THREE.MeshBasicMaterial({ map: welcomeTex }));
    welcome.rotation.x = -Math.PI / 2; welcome.position.set(-7, 0.014, 5.05); group.add(welcome);
  }
  // 뒤벽(z=-6) 출발 안내판 FIDS (체크인 홀)
  {
    const pb = boardMesh(fidsTex(900, 480, '🛫 DEPARTURES · 출발', [
      ['KE 701', 'TOKYO NRT', '14:30', '15', 'BOARDING'],
      ['OZ 102', 'OSAKA KIX', '15:10', '22', 'CHECK-IN'],
      ['7C 1101', 'FUKUOKA', '15:45', '08', 'CHECK-IN'],
      ['KE 893', 'SHANGHAI', '16:20', '31', 'ON TIME'],
      ['OZ 222', 'NEW YORK JFK', '17:00', '42', 'ON TIME'],
    ]), 2.3, 1.22, { frame: '#9fd3f2', frameW: 0.07 });
    pb.position.set(-5.2, 1.5, -5.86); group.add(pb);
  }
  // 왼쪽 벽(x=-8) 안내 포스터 2장 + 벽시계
  {
    const clockTex = signTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f7fbff'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 118, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#23405c'; ctx.lineWidth = 12; ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.fillStyle = '#23405c'; ctx.beginPath(); ctx.arc(w / 2 + Math.cos(a) * 94, h / 2 + Math.sin(a) * 94, 6, 0, Math.PI * 2); ctx.fill(); }
      ctx.strokeStyle = '#12263a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w / 2 + 46, h / 2 - 34); ctx.stroke();
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(w / 2, h / 2); ctx.lineTo(w / 2 - 14, h / 2 - 64); ctx.stroke();
      ctx.fillStyle = '#2f7fd0'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 12, 0, Math.PI * 2); ctx.fill();
    });
    const ck = new THREE.Mesh(new THREE.CircleGeometry(0.28, 28), new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }));
    ck.rotation.y = Math.PI / 2; ck.position.set(-7.86, 2.2, 3.1); group.add(ck);
    const p1 = makePosterTex('ICN', 'INCHEON AIRPORT', '#123a5e', '#2f7fd0', '✈️');
    const m1 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: p1 }));
    m1.rotation.y = Math.PI / 2; m1.position.set(-7.86, 1.55, -1.0); group.add(m1);
    const p2 = makePosterTex('KOREA', 'WELCOME', '#2f5aa8', '#6fb7f0', '🇰🇷');
    const m2 = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: p2 }));
    m2.rotation.y = Math.PI / 2; m2.position.set(-7.86, 1.55, -2.2); group.add(m2);
  }
  makeStanchion(-4.42, 4.4); makeStanchion(-4.42, 5.4);

  // ── B 보안 검색대 (cols 2-4 × rows 0-1)
  makeSecurityArch(-1.0, -4.0, 0);
  makeXrayMachine(-2.62, -4.02, 0); obs(-2.62, -4.02, 0.62);
  makeTrayTable(0.0, -4.05, 0); obs(0.0, -4.05, 0.42);
  // 보안 검색대 안내판 (뒤벽 z=-6 안쪽 면, 못 쓰는 벽면이라 살짝 앞에 세움)
  makeSignStand(-3.55, -2.55, 0.2, 'SECURITY', 'Put your bag on the belt', '#12324e', '#2f8a86', '🔍');
  obs(-3.55, -2.55, 0.3);
  // 바닥 "여기에 서 주세요" 매트 (검색대 앞)
  {
    const mt = signTex(512, 256, (ctx, w, h) => {
      ctx.fillStyle = '#f2c53d'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#1b2a3a'; ctx.lineWidth = 12; ctx.strokeRect(12, 12, w - 24, h - 24);
      ctx.fillStyle = '#1b2a3a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 62px "Noto Sans KR",sans-serif'; ctx.fillText('🦶 STAND HERE', w / 2, h / 2 - 14);
      ctx.font = '800 38px system-ui,sans-serif'; ctx.fillText('여기에 서 주세요 · 1명씩', w / 2, h / 2 + 62);
    });
    const mat = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.42), new THREE.MeshBasicMaterial({ map: mt }));
    mat.rotation.x = -Math.PI / 2; mat.position.set(-1.0, 0.016, -3.05); group.add(mat);
  }
  // 보안 절차 안내 보드 (벽 x=-4 안쪽 면, 서쪽 벽면)
  {
    const b = boardMesh(signTex(768, 256, (ctx, w, h) => {
      ctx.fillStyle = '#12324e'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#9fd3f2'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 54px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🔍 SECURITY CHECK', w / 2, 78);
      ctx.fillStyle = '#eaf6ff'; ctx.font = '800 32px system-ui,sans-serif'; ctx.fillText('① Liquids out  ② Laptop out  ③ Items in the tray', w / 2, 166);
    }), 2.0, 0.64, { frame: '#9fd3f2', frameW: 0.05 });
    b.position.set(-3.86, 1.68, -4.9); b.rotation.y = Math.PI / 2; group.add(b);
  }

  // ── C 출국심사 · 면세점 (cols 5-7 × rows 0-2)
  makeImmigrationBooth(4.0, -4.0, Math.PI, 1); obs(4.0, -4.0, 0.52);
  makeImmigrationBooth(6.0, -4.0, Math.PI, 2); obs(6.0, -4.0, 0.52);
  makeDutyDisplay(6.0, -2.0, 0); obs(6.0, -2.0, 0.5);
  makeDutyFreeShelf(7.82, -4.0, -Math.PI / 2, 1.2, 1.5); obs(7.82, -4.0, 0.32);
  makeDutyFreeShelf(7.82, -2.0, -Math.PI / 2, 1.2, 1.5); obs(7.82, -2.0, 0.32);
  makeDutyFreeShelf(7.82, -0.55, -Math.PI / 2, 0.9, 1.45); obs(7.82, -0.55, 0.28);
  makePlant(7.62, -5.55, 0.9); obs(7.62, -5.55, 0.22);
  // 출국심사 안내 표지 (뒤벽 z=-6 위 출국심사 배너)
  {
    const t = signTex(900, 200, (ctx, w, h) => {
      ctx.fillStyle = '#12324e'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 58px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🛂 IMMIGRATION · 출국심사', w / 2, 78);
      ctx.font = '800 36px system-ui,sans-serif'; ctx.fillStyle = '#eaf6ff'; ctx.fillText('PASSPORT · BOARDING PASS · 출국 도장', w / 2, 152);
    });
    const b = boardMesh(t, 2.3, 0.52, { frame: '#ffd34d', frameW: 0.05 });
    b.position.set(5.0, 2.1, -5.86); group.add(b);
  }
  // 면세점 배너 (동쪽 벽 위쪽)
  {
    const t = signTex(768, 200, (ctx, w, h) => {
      ctx.fillStyle = '#3a2a10'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#ffd34d'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 60px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🛍️ DUTY-FREE SHOP · 면세점', w / 2, 78);
      ctx.font = '800 36px system-ui,sans-serif'; ctx.fillStyle = '#fff3d6'; ctx.fillText('Perfume · Cosmetics · Gifts · TAX FREE', w / 2, 150);
    });
    const b = boardMesh(t, 2.0, 0.52, { frame: '#ffd34d', frameW: 0.05 });
    b.position.set(3.1, 2.12, -0.14); b.rotation.y = Math.PI; group.add(b);
  }
  makeSignStand(2.62, -4.4, 0.5, 'IMMIGRATION', 'Your passport, please', '#12324e', '#b8862f', '🛂'); obs(2.62, -4.4, 0.26);

  // ── D 탑승구 · 게이트 안내 (cols 2-4 × rows 2-5)
  makeGateCounter(0.1, 0.0, 0); obs(0.05, 0.0, 0.55);
  makeSeatRow(0.32, 2.28, 0.0, 4); obs(0.32, 2.28, 0.55);
  makeSeatRow(-1.95, 2.3, Math.PI, 4); obs(-1.95, 2.3, 0.52);
  makeSignStand(-2.05, 0.0, 0.9, 'BOARDING', 'Gate 15 · Boarding 14:00', '#2a2a62', '#4856c9', '🛫'); obs(-2.05, 0.0, 0.34);
  // 출발 게이트 FIDS (북벽 z=-2 안쪽 면)
  {
    const b = boardMesh(fidsTex(900, 460, '🛫 GATES · 탑승구', [
      ['KE 701', 'TOKYO NRT', '14:30', '15', 'BOARDING'],
      ['OZ 102', 'OSAKA KIX', '15:10', '22', 'WAIT'],
      ['7C 1101', 'FUKUOKA', '15:45', '08', 'WAIT'],
      ['KE 893', 'SHANGHAI', '16:20', '31', 'ON TIME'],
    ]), 1.9, 0.95, { frame: '#9fd3f2', frameW: 0.06 });
    b.position.set(-0.9, 1.52, -1.86); group.add(b);
  }
  // 활주로 창가 벽화 (남벽 z=6 안쪽 면)
  makeRunwayWall(-1.0, 1.55, 5.86, Math.PI, 3.2, 1.55);
  // 서쪽 벽(x=-4) 탑승구 포스터 2장
  {
    const p1 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePosterTex('BOARDING', 'GATE 15 · 14:30', '#2a2a62', '#4856c9', '🛫') }));
    p1.rotation.y = Math.PI / 2; p1.position.set(-3.86, 1.5, 4.0); group.add(p1);
    const p2 = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: makePosterTex('ICN → NRT', 'ENJOY YOUR FLIGHT', '#123a5e', '#2f7fd0', '✈️') }));
    p2.rotation.y = Math.PI / 2; p2.position.set(-3.86, 1.5, 5.2); group.add(p2);
  }
  makePlant(-3.6, 0.6, 0.95); obs(-3.6, 0.6, 0.24);
  makeStanchion(0.9, 0.42); makeStanchion(0.9, -0.42);
  makeStanchion(1.75, 0.42); makeStanchion(1.75, -0.42);

  // ── E 기내 · 입국/수하물 찾기 (cols 5-7 × rows 3-5)
  makeCabinCutaway(3.0, 5.62, Math.PI); obs(2.6, 5.62, 0.28); obs(3.4, 5.62, 0.28);
  makeBaggageCarousel(6.2, 5.45, Math.PI); obs(5.2, 5.62, 0.28); obs(6.2, 5.62, 0.28); obs(7.2, 5.62, 0.28);
  makeSignStand(4.05, 4.05, 0.35, 'ARRIVALS', 'Baggage claim · 입국', '#123a5e', '#1c7a8a', '🛬'); obs(4.05, 4.05, 0.34);
  makePlant(7.6, 0.66, 0.9); obs(7.6, 0.66, 0.22);
  // 도착 안내 FIDS (북벽 z=0 안쪽 면)
  {
    const b = boardMesh(fidsTex(900, 460, '🛬 ARRIVALS · 도착', [
      ['KE 702', 'TOKYO NRT', '13:40', '5', 'BAGGAGE'],
      ['OZ 103', 'OSAKA KIX', '14:15', '9', 'BAGGAGE'],
      ['7C 1102', 'FUKUOKA', '14:50', '12', 'ARRIVED'],
      ['KE 894', 'SHANGHAI', '15:30', '3', 'DELAYED'],
    ]), 1.9, 0.95, { frame: '#9fd3f2', frameW: 0.06 });
    b.position.set(5.9, 1.55, 0.14); group.add(b);
  }
  // "입국을 환영합니다" 배너 (남쪽 벽 위 요 문 옆)
  {
    const t = signTex(768, 200, (ctx, w, h) => {
      ctx.fillStyle = '#0e3a3a'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#8dffd2'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.fillStyle = '#c8ffe9'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 56px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('🇰🇷 WELCOME · 입국을 환영합니다', w / 2, 78);
      ctx.font = '800 36px system-ui,sans-serif'; ctx.fillStyle = '#9fe8d8'; ctx.fillText('ARRIVALS · BAGGAGE CLAIM · EXIT →', w / 2, 150);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.62), new THREE.MeshBasicMaterial({ map: t }));
    m.position.set(6.2, 2.08, 5.86); m.rotation.y = Math.PI; group.add(m);
  }
  // 동쪽 벽(x=8) 근처 세관 안내 포스터
  {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.82), new THREE.MeshBasicMaterial({ map: makePosterTex('CUSTOMS', 'DECLARE · 세관 신고', '#123a5e', '#1c7a8a', '🛃') }));
    p.position.set(7.96, 1.5, 5.1); p.rotation.y = -Math.PI / 2; group.add(p);
  }

  // ---------- 구역별 핵심 영어 문장 보드 (그 구역의 3문제 목표 표현) ----------
  makePhraseBoard('🧳 CHECK-IN & BAGGAGE', [
    "I'd like a window seat, please.",
    "I'd like to check my bag.",
    'May I see your passport, please?',
  ], -7.86, 1.62, -4.95, Math.PI / 2, { w: 1.35, h: 0.84 });
  makePhraseBoard('🔍 SECURITY CHECKPOINT', [
    'Do I need to take out my laptop?',
    'Do I have to take off my shoes?',
    'Please take everything out of your pockets.',
  ], 0.75, 1.62, -5.86, 0, { w: 1.55, h: 0.9 });
  makePhraseBoard('🛂 IMMIGRATION & DUTY-FREE', [
    'What is the purpose of your visit?',
    "I'm here for sightseeing.",
    'Where is the duty-free shop?',
  ], 6.5, 1.55, -0.14, Math.PI, { w: 1.5, h: 0.88 });
  makePhraseBoard('🛫 BOARDING GATE', [
    'What time does boarding start?',
    'The gate has changed to 15.',
    'Is this the right gate for my flight?',
  ], 1.32, 1.55, -1.86, 0, { w: 1.3, h: 0.8 });
  makePhraseBoard('🛬 IN-FLIGHT & BAGGAGE CLAIM', [
    'Where is the baggage claim?',
    'Could I have a blanket, please?',
    'How do I get to the arrivals hall?',
  ], 3.45, 1.52, 0.14, 0, { w: 1.5, h: 0.88 });

  // ---------- 구역 표지 (벽면 간판 + 떠 있는 이름표) ----------
  const ZONE_SIGN = {
    A: { text: '🧳 CHECK-IN & BAGGAGE · 체크인·수하물 위탁', x: -7.86, y: 2.1, z: -3.2, rotY: Math.PI / 2, w: 2.2 },
    B: { text: '🔍 SECURITY CHECKPOINT · 보안 검색대', x: -3.86, y: 2.08, z: -3.0, rotY: Math.PI / 2, w: 2.0 },
    C: { text: '🛂 IMMIGRATION & DUTY-FREE · 출국심사·면세점', x: 5.0, y: 2.12, z: -0.14, rotY: Math.PI, w: 2.3 },
    D: { text: '🛫 BOARDING GATE · 탑승구', x: -3.86, y: 2.12, z: 2.9, rotY: Math.PI / 2, w: 1.9 },
    E: { text: '🛬 IN-FLIGHT & BAGGAGE CLAIM · 기내·수하물 찾기', x: 3.25, y: 2.12, z: 0.14, rotY: 0, w: 2.3 },
  };
  ZONE_IDS.forEach((z) => {
    const s = ZONE_SIGN[z];
    const t = signTex(1024, 140, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(10,26,42,.86)'; roundRect(ctx, 4, 4, w - 8, h - 8, 40); ctx.fill();
      ctx.strokeStyle = '#9fd3f2'; ctx.lineWidth = 6; roundRect(ctx, 8, 8, w - 16, h - 16, 36); ctx.stroke();
      ctx.fillStyle = '#eaf6ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 58px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(s.text, w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.w * 0.137), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(s.x, s.y, s.z); m.rotation.y = s.rotY; group.add(m);
  });
  // 머리 위 구역 이름표 (스프라이트)
  ZONE_IDS.forEach((z) => {
    const b = ZONE_BOUNDS[z];
    const name = `${ZONE_EMOJI[z]} ${st('zone.' + z)}`;
    const sp1 = labelSprite(name, { bg: 'rgba(10,26,42,.78)', color: '#eaf6ff', size: 30, border: '#9fd3f2', pad: 14 });
    sp1.scale.multiplyScalar(0.62);
    sp1.position.set((b.x1 + b.x2) / 2, 2.55, (b.z1 + b.z2) / 2);
    group.add(sp1);
  });
  // 큰 간판 (뒤벽 위 · 외벽 상단)
  {
    const t = signTex(1536, 160, (ctx, w, h) => {
      ctx.fillStyle = '#0e2236'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#bfe6ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 78px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText('✈ 영고 공항  YOUNGGO AIRPORT 3D', w / 2, h / 2 + 2);
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.62), new THREE.MeshBasicMaterial({ map: t }));
    sign.position.set(0, 2.88, -6.17); group.add(sign);
  }
  // 앞벽(안쪽 면 z=5.9) 안내
  {
    const t = signTex(1024, 150, (ctx, w, h) => {
      ctx.fillStyle = 'rgba(10,26,42,.88)'; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#eaf6ff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '900 54px "Noto Sans KR",sans-serif'; ctx.fillText('🚪 게이트 앞에서 영어 문제 3개를 풀고 EXIT로 탈출!', w / 2, h / 2 + 2);
    });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.5), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(-6, 2.3, 5.86); m.rotation.y = Math.PI; group.add(m);
  }

  // ---------- 구역별 조명 (A 체크인=스카이 화이트 · B 보안=스틸 블루 · C 면세=골드 · D 탑승구=인디고 화이트 · E 수하물=틸) ----------
  [[-6, 3.2, 1.5, '#e6f3ff', 8], [-1, 3.0, -4, '#d6e9f7', 8], [5, 3.2, -3, '#ffe7b8', 9], [-1, 3.2, 2, '#d3d9ff', 8], [5, 3.2, 3.2, '#c8f5ee', 9]].forEach(([x, y, z, c, i]) => {
    const l = new THREE.PointLight(c, i, 10, 2); l.position.set(x, y, z); group.add(l);
  });
  const exitAmbient = new THREE.PointLight('#35ffa0', 3, 5, 2); exitAmbient.position.set(7.2, 2.3, 3); group.add(exitAmbient);

  // ---------- 먼지 입자 (공항 조명 먼지) ----------
  {
    const n = 60; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); const meta = [];
    for (let i = 0; i < n; i++) { meta.push({ x: -7.4 + Math.random() * 14.8, y: 0.6 + Math.random() * 1.8, z: -5.4 + Math.random() * 10.8, ph: Math.random() * 6.28, sp: 0.1 + Math.random() * 0.2 }); pos[i * 3] = meta[i].x; pos[i * 3 + 1] = meta[i].y; pos[i * 3 + 2] = meta[i].z; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: '#dff3ff', size: 0.035, transparent: true, opacity: 0.42, depthWrite: false, blending: THREE.AdditiveBlending }));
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
    update(dt, t) { updaters.forEach((fn) => { try { fn(dt, t); } catch (e) { console.warn('[airport updater]', e); } }); },
  };
}

// 포스터 텍스처 (공항 포스터 공용)
function makePosterTex(title, sub, c1, c2, emoji) {
  return signTex(512, 512, (ctx, w, h) => {
    const grd = ctx.createLinearGradient(0, 0, w, h); grd.addColorStop(0, c1); grd.addColorStop(1, c2);
    ctx.fillStyle = grd; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.beginPath(); ctx.arc(w * 0.78, h * 0.22, 150, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(0,20,40,.14)'; ctx.beginPath(); ctx.arc(w * 0.22, h * 0.8, 120, 0, Math.PI * 2); ctx.fill();
    ctx.font = '900 170px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(emoji, w / 2, h * 0.36);
    ctx.fillStyle = '#ffffff'; ctx.font = '900 76px "Noto Sans KR","Apple SD Gothic Neo",sans-serif'; ctx.fillText(title, w / 2, h * 0.62);
    ctx.font = '800 40px system-ui,sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillText(sub, w / 2, h * 0.79);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 12; ctx.strokeRect(14, 14, w - 28, h - 28);
  });
}
