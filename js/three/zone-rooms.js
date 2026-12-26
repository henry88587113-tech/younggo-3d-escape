// 영고학원 3D — 🎮 새 게임 공간 4곳 + ☕ 카페 토크 테이블 3D 공간 빌더
//  · 🎧 방송국·녹음실 (buildStudio)  · 📚 도서관·교실 (buildClassroom)
//  · ⌨️ PC방·오락실 (buildArcade)   · 🖼️ 갤러리·퍼즐방 (buildGallery)  · ☕ 카페 토크 테이블 (buildTalk)
//  · 단색 네모 박스 금지 — 공간마다 실제 소품(마이크·콘솔·칠판·책장·모니터·캐비닛·액자·이젤·테이블 등)을 충실히 구성
//  · 공통 규격 W 16 × D 12.6 × H 4.1 · 복도 가운데는 비워 두어 걸어 다니기 편함
import { THREE, canvasTex, labelSprite } from './engine.js';

export const ZONE_ROOM = { W: 16, D: 12.6, H: 4.1, walk: { minX: -7.25, maxX: 7.25, minZ: -5.25, maxZ: 5.25 } };

const std = (color, { rough = 0.78, metal = 0.04, ...rest } = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal, ...rest });
const glow = (color, opts = {}) => new THREE.MeshBasicMaterial({ color, ...opts });

function bx(w, h, d, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
function cy(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 18) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
function sp(r, mat, x = 0, y = 0, z = 0, seg = 16) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))), mat); m.position.set(x, y, z); m.castShadow = true; return m; }
function plane(w, h, mat, x, y, z, ry = 0, rx = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); return m; }
function tri(tex, opts = {}) { return new THREE.MeshBasicMaterial({ map: tex, ...opts }); }

// ---------- 공통 셸: 바닥 · 벽 4면 · 천장 · 조명 ----------
function shell(scene, { W, D, H, floorMat, wallBack, wallLeft, wallRight, wallFront, ceil = '#f4f1ea', fills = [] }) {
  const group = new THREE.Group(); scene.add(group);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; group.add(floor);
  const wb = bx(W, H, 0.2, wallBack, 0, H / 2, -D / 2); wb.receiveShadow = true; group.add(wb);
  const wl = bx(0.2, H, D, wallLeft, -W / 2, H / 2, 0); wl.receiveShadow = true; group.add(wl);
  const wr = bx(0.2, H, D, wallRight, W / 2, H / 2, 0); wr.receiveShadow = true; group.add(wr);
  const wf = bx(W, H, 0.2, wallFront, 0, H / 2, D / 2); wf.receiveShadow = true; group.add(wf);
  // 걸레받이
  const base = std('#cfc8bc', { rough: 0.85 });
  group.add(bx(W, 0.14, 0.06, base, 0, 0.07, -D / 2 + 0.13));
  group.add(bx(0.06, 0.14, D, base, -W / 2 + 0.13, 0.07, 0));
  group.add(bx(0.06, 0.14, D, base, W / 2 - 0.13, 0.07, 0));
  // 천장 + 매입등
  const ceiling = plane(W, D, std(ceil, { rough: 1 }), 0, H, 0, 0, Math.PI / 2); group.add(ceiling);
  const lampMat = glow('#fff8e8');
  for (let ix = -2; ix <= 2; ix++) for (let iz = -1; iz <= 1; iz++) {
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), lampMat);
    lamp.rotation.x = Math.PI / 2; lamp.position.set(ix * 3.1, H - 0.02, iz * 3.4); group.add(lamp);
  }
  fills.forEach(([c, i, x, y, z, d = 22]) => { const l = new THREE.PointLight(c, i, d, 2); l.position.set(x, y, z); group.add(l); });
  return group;
}

// ---------- 🎧 방송국·녹음실 ----------
export function buildStudio(scene, { tex, labels = {} } = {}) {
  const { W, D, H } = ZONE_ROOM;
  const updaters = [];
  const g = new THREE.Group(); scene.add(g);

  // 바닥: 짙은 남색 카펫 타일 (사운드 스튜디오)
  const floorTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1d2c44'; ctx.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 ? '#22334f' : '#1a2840';
      ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4);
      ctx.fillStyle = 'rgba(120,170,255,.05)';
      for (let k = 0; k < 26; k++) ctx.fillRect(i * s + 6 + (k * 37) % (s - 14), j * s + 6 + (k * 53) % (s - 14), 2, 2);
    }
  }, { repeat: [4, 3] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);

  // 흡음재 벽 패널 텍스처
  const foamTex = (c1, c2) => canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = c1; ctx.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      ctx.fillStyle = (i + j) % 2 ? c2 : c1;
      ctx.fillRect(i * s + 4, j * s + 4, s - 8, s - 8);
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; ctx.strokeRect(i * s + 4, j * s + 4, s - 8, s - 8);
    }
  }, { repeat: [5, 2] });
  const foamB = new THREE.MeshStandardMaterial({ map: foamTex('#263a58', '#1f3150'), roughness: 0.96 });
  const foamS = new THREE.MeshStandardMaterial({ map: foamTex('#22334f', '#1b2b45'), roughness: 0.96 });

  const sh = shell(scene, {
    W, D, H, floorMat: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.92 }),
    wallBack: foamB, wallLeft: foamS, wallRight: foamS, wallFront: foamS, ceil: '#1a2438',
    fills: [['#9fc4ff', 16, -3.5, 3.3, -1.5], ['#ffd9a0', 18, 3.6, 3.2, -1.8], ['#8fb8ff', 10, 0, 3.0, 3.4]],
  });
  sh.children.forEach((c) => { if (c.isMesh) g.attach(c); }); // 셸을 이 빌더 그룹으로 이동
  scene.remove(sh);

  // ── ON AIR 간판 (빨간 불빛) ──
  const onAirTex = canvasTex(512, 180, (ctx, w, h) => {
    ctx.fillStyle = '#1a0606'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff2d2d'; ctx.fillRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#fff'; ctx.font = '900 104px system-ui,Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('ON AIR', w / 2, h / 2 + 4);
  });
  const onAirMat = tri(onAirTex);
  const onAir = plane(2.6, 0.92, onAirMat, 0.2, 3.45, -D / 2 + 0.14); g.add(onAir);
  g.add(bx(2.8, 1.06, 0.1, std('#2a0d0d', { rough: 0.5 }), 0.2, 3.45, -D / 2 + 0.08));
  const onAirLight = new THREE.PointLight('#ff3b3b', 9, 12, 2); onAirLight.position.set(0.2, 3.3, -D / 2 + 1.1); g.add(onAirLight);
  updaters.push((dt, t) => { const k = 0.65 + 0.35 * Math.abs(Math.sin(t * 1.6)); onAirMat.color.setRGB(1, 0.55 + 0.45 * k, 0.55 + 0.45 * k); onAirLight.intensity = 6 + 7 * k; });

  // ── 방음 유리 부스 (뒤벽 왼쪽) ──
  const glassMat = new THREE.MeshStandardMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.26, roughness: 0.08, metalness: 0.1 });
  const frameMat = std('#c9d4e2', { rough: 0.35, metal: 0.7 });
  const booth = new THREE.Group(); g.add(booth);
  booth.add(plane(5.0, 2.3, glassMat, -5.2, 1.55, -D / 2 + 0.16));
  booth.add(bx(5.1, 0.1, 0.12, frameMat, -5.2, 2.72, -D / 2 + 0.16));
  booth.add(bx(5.1, 0.1, 0.12, frameMat, -5.2, 0.38, -D / 2 + 0.16));
  [-7.72, -5.2, -2.68].forEach((x) => booth.add(bx(0.1, 2.4, 0.12, frameMat, x, 1.55, -D / 2 + 0.16)));
  // 부스 안: 스탠드 마이크 + 팝 필터 + 스툴
  const micMat = std('#2b2f36', { rough: 0.4, metal: 0.6 });
  const boothMic = new THREE.Group(); boothMic.position.set(-5.2, 0, -D / 2 + 0.95); booth.add(boothMic);
  boothMic.add(cy(0.03, 0.035, 1.5, micMat, 0, 0.75, 0));
  boothMic.add(cy(0.16, 0.2, 0.04, micMat, 0, 0.02, 0));
  const micHead = sp(0.11, std('#8f98a6', { rough: 0.55, metal: 0.5 }), 0, 1.62, 0.05); micHead.scale.set(1, 1.35, 1); boothMic.add(micHead);
  boothMic.add(cy(0.18, 0.18, 0.015, std('#1b1f26', { rough: 0.9 }), 0, 1.58, 0.2, 22)); // 팝 필터
  boothMic.rotation.x = 0;
  booth.add(cy(0.26, 0.3, 0.5, std('#3a4250', { rough: 0.8 }), -5.9, 0.25, -D / 2 + 0.75)); // 스툴
  booth.add(cy(0.2, 0.2, 0.05, std('#ff8a5a', { rough: 0.9 }), -5.9, 0.52, -D / 2 + 0.75)); // 스툴 방석
  // 부스 위 조명
  booth.add(bx(2.6, 0.05, 0.16, glow('#fff0cc'), -5.2, 2.5, -D / 2 + 0.35));
  booth.add(plane(2.2, 0.3, tri(canvasTex(512, 68, (ctx, w, h) => { ctx.fillStyle = '#16202f'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#9fd8ff'; ctx.font = '800 34px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('RECORDING BOOTH', w / 2, h / 2 + 2); })), -5.2, 2.92, -D / 2 + 0.2));

  // ── 🎧 듣기 부스 자리 (x -4.4, z -2.9) — 헤드폰 거치대 + 안내 스탠드 + 스피커 ──
  const listenStand = new THREE.Group(); listenStand.position.set(-4.4, 0, -3.75); g.add(listenStand);
  listenStand.add(cy(0.04, 0.05, 1.15, micMat, 0, 0.57, 0));
  listenStand.add(cy(0.24, 0.28, 0.05, micMat, 0, 0.025, 0));
  // 헤드폰 (머리띠 + 양쪽 이어컵)
  const headBand = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 10, 20, Math.PI), std('#e85d3a', { rough: 0.5 })); headBand.position.set(0, 1.2, 0); headBand.rotation.y = Math.PI / 2; listenStand.add(headBand);
  [-0.11, 0.11].forEach((dz) => { const cup = cy(0.085, 0.085, 0.07, std('#252a33', { rough: 0.6 }), 0, 1.18, dz, 16); cup.rotation.x = Math.PI / 2; listenStand.add(cup); });
  listenStand.add(bx(0.5, 0.3, 0.03, tri(canvasTex(256, 154, (ctx, w, h) => { ctx.fillStyle = '#0e2138'; ctx.fillRect(0, 0, w, h); ctx.strokeStyle = '#7fd6ff'; ctx.lineWidth = 6; ctx.strokeRect(6, 6, w - 12, h - 12); ctx.fillStyle = '#bfe9ff'; ctx.font = '900 60px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🎧', w / 2, h / 2 + 2); })), 0, 0.78, 0.03));
  listenStand.add(bx(0.56, 0.36, 0.04, std('#25354d', { rough: 0.7 }), 0, 0.78, -0.005));

  // ── 🎙️ 받아쓰기 데스크 (x 4.2, z -2.7) — 믹싱 콘솔 + 모니터 스피커 + 스크린 ──
  const desk = new THREE.Group(); desk.position.set(4.2, 0, -4.7); g.add(desk);
  desk.add(bx(3.3, 0.1, 1.15, std('#2d3644', { rough: 0.6 }), 0, 0.86, 0)); // 상판
  desk.add(bx(3.1, 0.8, 0.9, std('#232a35', { rough: 0.7 }), 0, 0.42, 0));
  // 믹싱 콘솔 패널 (슬라이더 + 노브 그림)
  const mixTex = canvasTex(512, 200, (ctx, w, h) => {
    ctx.fillStyle = '#1a212c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const x = 28 + i * 62;
      ctx.fillStyle = '#0e131a'; ctx.fillRect(x - 6, 26, 12, 150);
      ctx.fillStyle = '#9fe0ff'; ctx.fillRect(x - 17, 30 + ((i * 47) % 110), 34, 10);
      ctx.fillStyle = ['#ff6b6b', '#ffd166', '#6bffb8', '#7fb0ff'][i % 4];
      ctx.beginPath(); ctx.arc(x, 14, 5, 0, 6.3); ctx.fill();
    }
  });
  desk.add(plane(2.0, 0.78, tri(mixTex), 0, 0.915, 0.12, 0, -Math.PI / 2));
  desk.add(bx(2.08, 0.05, 0.86, std('#161b24', { rough: 0.5 }), 0, 0.9, 0.12));
  // 모니터 스피커 2개
  [-1.75, 1.75].forEach((x) => {
    const spk = new THREE.Group(); spk.position.set(x, 1.32, -0.15); desk.add(spk);
    spk.add(bx(0.5, 0.82, 0.42, std('#20252e', { rough: 0.6 }), 0, 0, 0));
    const cone = std('#555e6c', { rough: 0.4, metal: 0.5 });
    [0.18, -0.18].forEach((y, i) => { const c = cy(i ? 0.15 : 0.1, i ? 0.15 : 0.1, 0.04, cone, 0, y, 0.22, 20); c.rotation.x = Math.PI / 2; spk.add(c); });
  });
  // 스튜디오 모니터 (파형 화면)
  const waveTex = canvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#07131f'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#35e0ff'; ctx.lineWidth = 3; ctx.beginPath();
    for (let x = 0; x <= w; x += 6) { const y = h / 2 + Math.sin(x * 0.05) * 46 * Math.exp(-Math.pow((x - w * 0.45) / 120, 2)) + Math.sin(x * 0.31) * 8; if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.fillStyle = 'rgba(53,224,255,.25)'; ctx.fillRect(0, h - 46, w, 46);
  });
  const scr = bx(1.5, 0.82, 0.06, std('#121821', { rough: 0.5 }), 0, 1.52, -0.5); desk.add(scr);
  desk.add(plane(1.38, 0.7, tri(waveTex), 0, 1.52, -0.46));
  desk.add(cy(0.06, 0.08, 0.22, std('#222', { rough: 0.5 }), 0, 1.05, -0.5));
  // 데스크 마이크 (받아쓰기용)
  const dmic = new THREE.Group(); dmic.position.set(0.7, 0.92, 0.25); desk.add(dmic);
  dmic.add(cy(0.02, 0.025, 0.36, micMat, 0, 0.18, 0));
  dmic.add(sp(0.075, std('#9aa3b0', { rough: 0.5, metal: 0.5 }), 0, 0.4, 0));
  // ── 녹음 부스 쪽 소파 · 기타(소품) ──
  const sofa = new THREE.Group(); sofa.position.set(-0.4, 0, 3.9); g.add(sofa);
  sofa.add(bx(2.4, 0.42, 0.85, std('#33415a', { rough: 0.9 }), 0, 0.3, 0));
  sofa.add(bx(2.4, 0.62, 0.22, std('#2d3a52', { rough: 0.9 }), 0, 0.72, -0.36));
  [-1.2, 1.2].forEach((x) => sofa.add(bx(0.2, 0.5, 0.85, std('#2d3a52', { rough: 0.9 }), x, 0.5, 0)));
  sofa.add(bx(2.1, 0.12, 0.6, std('#c95c3c', { rough: 0.85 }), 0, 0.56, 0.05));
  // 벽면 액자(사인 포스터)
  const poster = (x, y, z, ry, t1, t2, c) => { const tex = canvasTex(256, 320, (ctx, w, h) => { ctx.fillStyle = c; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.font = '900 46px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t1, w / 2, h * 0.42); ctx.font = '800 30px system-ui,sans-serif'; ctx.fillText(t2, w / 2, h * 0.62); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 8; ctx.strokeRect(10, 10, w - 20, h - 20); }); const fr = bx(0.9 + 0.08, 1.12 + 0.08, 0.05, std('#20242c', { rough: 0.6 }), x, y, z); fr.rotation.y = ry; g.add(fr); const p = plane(0.9, 1.12, tri(tex), x + Math.sin(ry) * 0.035, y, z + Math.cos(ry) * 0.035, ry); g.add(p); };
  poster(-7.86, 1.9, 1.6, Math.PI / 2, 'K-POP', 'STUDIO', '#3b2a8c');
  poster(-7.86, 1.9, -1.4, Math.PI / 2, '🎙️', 'PODCAST', '#0e6c7a');
  poster(7.86, 1.9, 1.9, -Math.PI / 2, '🎧', 'MUSIC', '#7a2a5c');
  poster(7.86, 1.9, -1.5, -Math.PI / 2, '📻', 'RADIO', '#2a5c7a');
  // 천장 스피커/조명 레일
  g.add(bx(7.5, 0.06, 0.1, std('#2a3242', { rough: 0.5 }), 0, H - 0.12, -1.0));
  [-3, -1.5, 0, 1.5, 3].forEach((x) => { g.add(cy(0.1, 0.14, 0.18, glow('#ffedc4'), x, H - 0.25, -1.0)); });
  // 케이블 (바닥 소품)
  const cableMat = std('#14171c', { rough: 0.9 });
  const cable = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.02, 6, 28, Math.PI * 1.3), cableMat); cable.rotation.x = -Math.PI / 2; cable.position.set(1.6, 0.02, -3.5); g.add(cable);

  return {
    group: g, bounds: { W, D, H }, walkBounds: ZONE_ROOM.walk,
    boxes: [{ x1: 2.45, x2: 5.95, z1: -5.3, z2: -4.05 }],
    obstacles: [{ x: -0.4, z: 3.9, r: 0.7 }, { x: -4.4, z: -3.75, r: 0.34 }, { x: -6.9, z: 0.4, r: 0.45 }],
    update(dt, t) { updaters.forEach((fn) => fn(dt, t)); },
  };
}

// ---------- 📚 도서관·교실 ----------
export function buildClassroom(scene, { tex, labels = {} } = {}) {
  const { W, D, H } = ZONE_ROOM;
  // 바닥: 밝은 원목 마루
  const floorTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#d9b07c'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const y = i * (h / 8);
      ctx.fillStyle = i % 2 ? '#d3a874' : '#e0b987'; ctx.fillRect(0, y, w, h / 8 - 2);
      ctx.strokeStyle = 'rgba(120,80,40,.35)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      ctx.strokeStyle = 'rgba(120,80,40,.2)'; for (let k = 0; k < 4; k++) { const x = ((i * 97 + k * 131) % w); ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + h / 8 - 4); ctx.stroke(); }
    }
  }, { repeat: [4, 3] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
  const sh = shell(scene, {
    W, D, H, floorMat: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.7 }),
    wallBack: std('#f3ecd9', { rough: 0.95 }), wallLeft: std('#efe7d4', { rough: 0.95 }), wallRight: std('#f5eedc', { rough: 0.95 }), wallFront: std('#efe7d4', { rough: 0.95 }), ceil: '#f8f5ee',
    fills: [['#fff4dc', 18, 0, 3.4, 0], ['#ffffff', 10, -4.5, 3.0, -2.0], ['#fff1d6', 10, 4.5, 3.0, -2.0]],
  });
  const g = new THREE.Group(); scene.add(g);
  sh.children.forEach((c) => g.attach(c)); scene.remove(sh);

  const woodMat = std('#9a6637', { rough: 0.7 });
  const woodDark = std('#6f4724', { rough: 0.72 });

  // ── 초록 칠판 (뒤벽 왼쪽) ──
  const boardTex = canvasTex(1024, 512, (ctx, w, h) => {
    ctx.fillStyle = '#1f5c3a'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.05)'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d7b98a'; ctx.lineWidth = 16; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.textAlign = 'center';
    ctx.font = '900 72px system-ui,Arial,sans-serif'; ctx.fillText("TODAY'S ENGLISH", w / 2, 110);
    ctx.font = '800 50px system-ui,Arial,sans-serif'; ctx.fillStyle = '#ffe680'; ctx.fillText('Fill in the Blank · Transform · Correct Sentence', w / 2, 200);
    ctx.font = '700 44px system-ui,sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.fillText('Hello!  I am a student.', w / 2, 300);
    ctx.fillText('A  B  C    a  b  c', w / 2, 390);
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(160, 420, 46, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(120, 410, 7, 0, 6.3); ctx.stroke(); ctx.beginPath(); ctx.arc(200, 410, 7, 0, 6.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(132, 440); ctx.quadraticCurveTo(160, 462, 188, 440); ctx.stroke();
  });
  g.add(bx(6.2, 2.5, 0.12, woodDark, -4.3, 2.05, -D / 2 + 0.2));
  g.add(plane(5.7, 2.15, tri(boardTex), -4.3, 2.08, -D / 2 + 0.27));
  g.add(bx(6.0, 0.09, 0.24, woodMat, -4.3, 0.82, -D / 2 + 0.34)); // 분필 받침
  g.add(bx(0.16, 0.06, 0.08, std('#fff', { rough: 0.9 }), -5.6, 0.9, -D / 2 + 0.36));
  g.add(bx(0.3, 0.07, 0.12, std('#3b3b3b', { rough: 0.9 }), -4.8, 0.9, -D / 2 + 0.36));
  // 교탁 (칠판 아래)
  const podium = new THREE.Group(); podium.position.set(-4.4, 0, -4.7); g.add(podium);
  podium.add(bx(1.5, 0.1, 0.7, woodMat, 0, 0.95, 0));
  podium.add(bx(1.3, 0.9, 0.55, woodDark, 0, 0.46, 0));
  podium.add(cy(0.16, 0.16, 0.03, glow('#fff3c4'), 0.45, 1.04, 0.12)); // 교탁 램프
  podium.add(cy(0.02, 0.02, 0.3, std('#333', { rough: 0.4, metal: 0.6 }), 0.45, 1.15, 0.12));
  podium.add(sp(0.15, std('#3b82c4', { rough: 0.5 }), -0.45, 1.16, 0)); // 지구본
  podium.add(cy(0.03, 0.06, 0.1, woodDark, -0.45, 1.02, 0));

  // ── 책장 (뒤벽 오른쪽) — 책등 텍스처 ──
  const bookTex = (seed) => canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#4a2f19'; ctx.fillRect(0, 0, w, h);
    const rows = 5, rh = h / rows;
    let s = seed;
    const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh + 8;
      ctx.fillStyle = '#331f10'; ctx.fillRect(0, y0 + rh - 26, w, 26); // 선반
      let x = 10;
      while (x < w - 14) {
        const bw = 16 + Math.floor(rnd() * 22); const bh = rh - 46 - Math.floor(rnd() * 24);
        const col = ['#e85d4a', '#f2b84b', '#4f9d69', '#4a7fd1', '#8a5cd1', '#d15c9a', '#e8e0c8', '#3b9da8'][Math.floor(rnd() * 8)];
        ctx.fillStyle = col; ctx.fillRect(x, y0 + rh - 26 - bh, bw, bh);
        ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x + 3, y0 + rh - 26 - bh + 8, bw - 6, 4);
        x += bw + 2;
      }
    }
  });
  const shelfGroup = (x, z, w, h, ry, seed) => {
    const s = new THREE.Group(); s.position.set(x, 0, z); s.rotation.y = ry; g.add(s);
    s.add(bx(w, h, 0.42, woodDark, 0, h / 2, 0));
    s.add(plane(w - 0.16, h - 0.2, tri(bookTex(seed)), 0, h / 2, 0.215));
  };
  shelfGroup(4.9, -D / 2 + 0.32, 3.6, 2.9, 0, 11);
  // 가운데 낮은 책장 (책장 자리 스테이션 뒤)
  shelfGroup(0, -5.05, 2.6, 1.5, 0, 37);

  // ── 책상 · 의자 (4개) ──
  const deskChair = (x, z) => {
    const d = new THREE.Group(); d.position.set(x, 0, z); g.add(d);
    d.add(bx(1.0, 0.06, 0.66, std('#c8925a', { rough: 0.65 }), 0, 0.74, 0));
    d.add(bx(0.06, 0.72, 0.06, std('#7c8590', { rough: 0.5, metal: 0.5 }), -0.42, 0.36, -0.26));
    d.add(bx(0.06, 0.72, 0.06, std('#7c8590', { rough: 0.5, metal: 0.5 }), 0.42, 0.36, -0.26));
    d.add(bx(0.06, 0.72, 0.06, std('#7c8590', { rough: 0.5, metal: 0.5 }), -0.42, 0.36, 0.26));
    d.add(bx(0.06, 0.72, 0.06, std('#7c8590', { rough: 0.5, metal: 0.5 }), 0.42, 0.36, 0.26));
    d.add(bx(0.34, 0.04, 0.3, std('#e3b06a', { rough: 0.7 }), 0.35, 0.8, -0.02)); // 공책
    const ch = new THREE.Group(); ch.position.set(0, 0, 0.62); d.add(ch);
    ch.add(bx(0.48, 0.05, 0.46, woodMat, 0, 0.46, 0));
    ch.add(bx(0.48, 0.5, 0.05, woodMat, 0, 0.7, 0.22));
    [-0.2, 0.2].forEach((cx) => [-0.19, 0.19].forEach((cz) => ch.add(bx(0.05, 0.46, 0.05, woodDark, cx, 0.23, cz))));
  };
  deskChair(-1.9, 0.6); deskChair(1.9, 0.6); deskChair(-1.9, 2.3); deskChair(1.9, 2.3);

  // ── 스탠드 조명 (책장 옆) ──
  const lamp = new THREE.Group(); lamp.position.set(-1.55, 0, -4.55); g.add(lamp);
  lamp.add(cy(0.3, 0.34, 0.06, woodDark, 0, 0.03, 0));
  lamp.add(cy(0.03, 0.03, 1.75, std('#3a3f47', { rough: 0.4, metal: 0.6 }), 0, 0.9, 0));
  const shade = cy(0.26, 0.36, 0.42, glow('#fff0c0'), 0, 1.95, 0, 20); lamp.add(shade);
  const ll = new THREE.PointLight('#ffe2a8', 14, 9, 2); ll.position.set(0, 1.9, 0); lamp.add(ll);

  // ── 창문 (오른쪽 벽) — 밝은 햇살 ──
  const skyTex = canvasTex(256, 320, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#9fd4ff'); gr.addColorStop(0.7, '#d9f0ff'); gr.addColorStop(1, '#f7f0d8');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.arc(70, 70, 30, 0, 6.3); ctx.arc(100, 62, 36, 0, 6.3); ctx.arc(130, 74, 26, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(120,160,110,.55)'; ctx.fillRect(0, h - 60, w, 60);
  });
  [-2.2, 2.2].forEach((z) => {
    g.add(plane(2.4, 2.2, tri(skyTex), W / 2 - 0.13, 2.15, z, -Math.PI / 2));
    g.add(bx(0.1, 2.4, 0.14, std('#ffffff', { rough: 0.6 }), W / 2 - 0.16, 2.15, z - 1.24));
    g.add(bx(0.1, 2.4, 0.14, std('#ffffff', { rough: 0.6 }), W / 2 - 0.16, 2.15, z + 1.24));
    g.add(bx(0.1, 0.14, 2.5, std('#ffffff', { rough: 0.6 }), W / 2 - 0.16, 3.28, z));
    g.add(bx(0.1, 0.14, 2.5, std('#ffffff', { rough: 0.6 }), W / 2 - 0.16, 1.02, z));
    g.add(bx(0.08, 2.2, 0.08, std('#ffffff', { rough: 0.6 }), W / 2 - 0.16, 2.15, z));
  });
  const sunL = new THREE.PointLight('#fff3d2', 20, 16, 2); sunL.position.set(6.4, 2.4, 0); g.add(sunL);

  // ── 🪟 창가 교탁 자리 (x 4.4, z -2.5) — 작은 책상 + 의자 + 화분 ──
  const winDesk = new THREE.Group(); winDesk.position.set(4.4, 0, -3.7); g.add(winDesk);
  winDesk.add(bx(1.25, 0.07, 0.62, woodMat, 0, 0.76, 0));
  winDesk.add(bx(0.08, 0.74, 0.5, woodDark, -0.52, 0.38, 0)); winDesk.add(bx(0.08, 0.74, 0.5, woodDark, 0.52, 0.38, 0));
  winDesk.add(bx(0.36, 0.05, 0.28, std('#fff', { rough: 0.8 }), -0.2, 0.82, 0)); // 펼친 책
  winDesk.add(bx(0.3, 0.04, 0.24, std('#ffe9a8', { rough: 0.8 }), 0.3, 0.81, 0.02));
  const plant = new THREE.Group(); plant.position.set(6.7, 0, -4.8); g.add(plant);
  plant.add(cy(0.26, 0.2, 0.46, std('#b8673c', { rough: 0.85 }), 0, 0.23, 0));
  [[0, 0.75, 0, 0.36], [0.16, 0.62, 0.08, 0.26], [-0.15, 0.66, -0.06, 0.28], [0.05, 0.95, -0.05, 0.24]].forEach(([x, y, z, r]) => plant.add(sp(r, std('#3f8f55', { rough: 0.9 }), x, y, z, 12)));

  // 벽시계
  const clockTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 116, 0, 6.3); ctx.fill();
    ctx.strokeStyle = '#4a3520'; ctx.lineWidth = 12; ctx.stroke();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128, 66); ctx.stroke(); ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(176, 146); ctx.stroke();
    ctx.fillStyle = '#333'; ctx.beginPath(); ctx.arc(128, 128, 10, 0, 6.3); ctx.fill();
  });
  g.add(plane(0.8, 0.8, new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }), 0.9, 3.3, -D / 2 + 0.14));

  return {
    group: g, bounds: { W, D, H }, walkBounds: ZONE_ROOM.walk,
    boxes: [
      { x1: -5.7, x2: -3.1, z1: -5.3, z2: -4.25 }, // 교탁
      { x1: 2.95, x2: 6.85, z1: -5.3, z2: -4.95 }, // 책장 (얇음)
      { x1: -1.45, x2: 1.45, z1: -5.3, z2: -4.7 },
      { x1: 3.65, x2: 5.15, z1: -4.15, z2: -3.25 }, // 창가 책상
    ],
    obstacles: [
      { x: -1.9, z: 0.95, r: 0.62 }, { x: 1.9, z: 0.95, r: 0.62 }, { x: -1.9, z: 2.65, r: 0.62 }, { x: 1.9, z: 2.65, r: 0.62 },
      { x: 6.7, z: -4.8, r: 0.45 },
    ],
    update() {},
  };
}

// ---------- ⌨️ PC방·오락실 ----------
export function buildArcade(scene, { tex, labels = {} } = {}) {
  const { W, D, H } = ZONE_ROOM;
  const updaters = [];
  // 바닥: 어두운 카펫 + 네온 격자
  const floorTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#17122c'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(0,229,255,.34)'; ctx.lineWidth = 4;
    for (let i = 0; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * w / 4, 0); ctx.lineTo(i * w / 4, h); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i * h / 4); ctx.lineTo(w, i * h / 4); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,60,200,.08)'; ctx.fillRect(0, 0, w, h);
  }, { repeat: [4, 3] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
  const sh = shell(scene, {
    W, D, H, floorMat: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.8 }),
    wallBack: std('#1b1638', { rough: 0.9 }), wallLeft: std('#191433', { rough: 0.9 }), wallRight: std('#191433', { rough: 0.9 }), wallFront: std('#161230', { rough: 0.9 }), ceil: '#120e26',
    fills: [['#7cd8ff', 18, -3.6, 3.2, -1.6], ['#ff7ad9', 18, 3.6, 3.2, -1.6], ['#9f9cff', 12, 0, 3.2, 2.8]],
  });
  const g = new THREE.Group(); scene.add(g);
  sh.children.forEach((c) => g.attach(c)); scene.remove(sh);

  // ── 네온 간판 (뒤벽 가운데) ──
  const neonTex = canvasTex(1024, 260, (ctx, w, h) => {
    ctx.fillStyle = '#0e0a22'; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.shadowColor = '#00e5ff'; ctx.shadowBlur = 26; ctx.fillStyle = '#aef6ff'; ctx.font = '900 120px system-ui,Arial,sans-serif'; ctx.fillText('PC ARCADE', w / 2, h / 2 + 4);
    ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 12; ctx.strokeStyle = '#ff9bea'; ctx.lineWidth = 6; ctx.strokeText('PC ARCADE', w / 2, h / 2 + 4);
  });
  const neon = plane(5.4, 1.36, tri(neonTex), 0, 3.35, -D / 2 + 0.15); g.add(neon);
  const neonL = new THREE.PointLight('#39d7ff', 12, 14, 2); neonL.position.set(0, 3.2, -D / 2 + 1.4); g.add(neonL);
  updaters.push((dt, t) => { const k = 0.78 + 0.22 * Math.sin(t * 3.1); neon.material.color.setRGB(k, k, k); neonL.intensity = 9 + 5 * Math.sin(t * 2.3); });
  // 천장 네온 스트립
  [['#00e5ff', -5.2], ['#ff4fd8', 5.2]].forEach(([c, x]) => g.add(bx(0.08, 0.08, 9.5, glow(c), x, H - 0.2, -0.4)));
  g.add(bx(11.5, 0.07, 0.07, glow('#9c6bff'), 0, H - 0.2, -3.4));
  g.add(bx(11.5, 0.07, 0.07, glow('#9c6bff'), 0, H - 0.2, 3.2));

  // ── PC 자리 만들기 (게이밍 데스크 + 모니터 + 키보드 + 본체 + 의자) ──
  const screenTex = (title, c1, c2) => canvasTex(512, 300, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.16)'; for (let i = 0; i < 6; i++) ctx.fillRect(30 + i * 80, 200 - ((i * 53) % 120), 46, 140);
    ctx.fillStyle = '#fff'; ctx.font = '900 64px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, w / 2, h * 0.32);
    ctx.font = '800 36px system-ui,Arial,sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fillText('ENGLISH TYPING', w / 2, h * 0.58);
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 10; ctx.strokeRect(10, 10, w - 20, h - 20);
  });
  const keyTex = canvasTex(256, 96, (ctx, w, h) => {
    ctx.fillStyle = '#20222c'; ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
      ctx.fillStyle = (r === 1 && c === 4) ? '#ff5bb0' : '#3a3f52';
      ctx.fillRect(6 + c * 20.5, 6 + r * 21, 17, 18);
    }
  });
  const pcStation = (x, title, c1, c2) => {
    const s = new THREE.Group(); s.position.set(x, 0, -4.55); g.add(s);
    // 데스크
    s.add(bx(2.5, 0.08, 0.9, std('#2a2d3a', { rough: 0.6 }), 0, 0.8, 0));
    s.add(bx(0.08, 0.78, 0.8, std('#1c1f29', { rough: 0.7 }), -1.15, 0.39, 0)); s.add(bx(0.08, 0.78, 0.8, std('#1c1f29', { rough: 0.7 }), 1.15, 0.39, 0));
    // 모니터 (곡면 느낌 없이 큰 스크린 + 스탠드)
    s.add(bx(1.62, 0.94, 0.07, std('#101219', { rough: 0.5 }), 0, 1.55, -0.22));
    s.add(plane(1.5, 0.84, tri(screenTex(title, c1, c2)), 0, 1.55, -0.17));
    s.add(cy(0.05, 0.07, 0.3, std('#22252f', { rough: 0.5, metal: 0.4 }), 0, 1.0, -0.22));
    s.add(bx(0.5, 0.03, 0.26, std('#22252f', { rough: 0.5, metal: 0.4 }), 0, 0.86, -0.22));
    // 기계식 키보드
    s.add(plane(1.0, 0.34, tri(keyTex), -0.15, 0.86, 0.16, 0, -Math.PI / 2));
    s.add(bx(1.04, 0.04, 0.38, std('#14161e', { rough: 0.5 }), -0.15, 0.83, 0.16));
    // 마우스 + 패드
    s.add(bx(0.55, 0.012, 0.36, std('#0f2233', { rough: 0.8 }), 0.62, 0.846, 0.14));
    s.add(sp(0.07, std('#1b1e28', { rough: 0.4 }), 0.62, 0.87, 0.14, 10));
    // 본체 (RGB 팬 3개)
    const tower = bx(0.46, 1.25, 0.8, std('#14161e', { rough: 0.5 }), 1.9, 0.63, -0.05); s.add(tower);
    [0.22, 0.63, 1.04].forEach((y, i) => {
      const fan = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 20), glow(['#39d7ff', '#ff4fd8', '#8dff6b'][i])); fan.position.set(1.9, y, 0.36); s.add(fan);
    });
    // 게이밍 의자
    const chair = new THREE.Group(); chair.position.set(0, 0, -0.05 + 1.7); s.add(chair);
    chair.add(bx(0.62, 0.1, 0.6, std('#20242f', { rough: 0.8 }), 0, 0.52, 0));
    chair.add(bx(0.62, 0.95, 0.12, std('#20242f', { rough: 0.8 }), 0, 1.02, 0.3));
    chair.add(bx(0.5, 0.2, 0.1, std(['#e8455a', '#4a7dff', '#f2a33a'][Math.floor(Math.abs(x)) % 3], { rough: 0.7 }), 0, 1.32, 0.3));
    [-0.34, 0.34].forEach((cx) => chair.add(bx(0.08, 0.06, 0.4, std('#2a2e3a', { rough: 0.6 }), cx, 0.74, 0.05)));
    chair.add(cy(0.05, 0.05, 0.36, std('#2a2e3a', { rough: 0.5, metal: 0.4 }), 0, 0.3, 0));
    chair.add(cy(0.3, 0.3, 0.05, std('#2a2e3a', { rough: 0.5 }), 0, 0.05, 0, 20));
  };
  pcStation(-4.6, 'TYPING', '#1d3b8f', '#6a2ea8');
  pcStation(0, 'VERB', '#6a2ea8', '#1d3b8f');

  // ── 🕹️ 아케이드 캐비닛 2대 (x 4.6, z -3.9 부근) ──
  const arcadeCab = (x, z, c1, c2, c3, seed) => {
    const s = new THREE.Group(); s.position.set(x, 0, z); g.add(s);
    s.add(bx(0.86, 1.9, 0.78, std(c1, { rough: 0.55 }), 0, 0.95, 0));
    s.add(bx(0.86, 0.7, 0.2, std(c1, { rough: 0.55 }), 0, 2.1, -0.32)); // 상단 간판부
    // 마퀴 간판
    const mq = canvasTex(256, 96, (ctx, w, h) => {
      const gr = ctx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c2); gr.addColorStop(1, c3);
      ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#fff'; ctx.font = '900 46px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(seed === 1 ? 'WORD RUSH' : 'ARCADE', w / 2, h / 2 + 2);
    });
    s.add(plane(0.8, 0.3, tri(mq), 0, 2.12, -0.21));
    // 스크린 (별·점수 그림)
    const stx = canvasTex(256, 256, (ctx, w, h) => {
      ctx.fillStyle = '#050814'; ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) { ctx.fillStyle = ['#fff', '#9fe8ff', '#ffe066'][i % 3]; ctx.fillRect((i * 67 + seed * 31) % w, (i * 43 + seed * 17) % (h * 0.6), 3, 3); }
      ctx.fillStyle = ['#7dff8a', '#ff7a7a', '#ffe066'][seed % 3]; for (let i = 0; i < 5; i++) ctx.fillRect(40 + i * 44, 150 - (i % 2) * 26, 30, 16);
      ctx.fillStyle = '#fff'; ctx.font = '900 30px monospace'; ctx.fillText('SCORE 1280', 30, 220);
      ctx.fillStyle = '#ff4fa3'; ctx.beginPath(); ctx.arc(128, 60, 18, 0, 6.3); ctx.fill();
    });
    s.add(plane(0.72, 0.62, tri(stx), 0, 1.46, 0.395, 0, -0.28));
    // 조작판 (조이스틱 + 버튼)
    s.add(bx(0.8, 0.08, 0.42, std('#1d202b', { rough: 0.6 }), 0, 1.03, 0.52));
    s.add(cy(0.025, 0.025, 0.2, std('#aaa', { rough: 0.3, metal: 0.8 }), -0.22, 1.16, 0.54));
    s.add(sp(0.07, std('#ff3b5c', { rough: 0.4 }), -0.22, 1.28, 0.54, 12));
    [['#ffd23f', 0.06], ['#39d7ff', 0.25], ['#8dff6b', 0.42]].forEach(([c, bx2]) => s.add(cy(0.05, 0.05, 0.05, std(c, { rough: 0.4 }), bx2, 1.09, 0.56, 14)));
    // 사이드 네온
    s.add(bx(0.9, 0.05, 0.05, glow(c2), 0, 1.88, 0.41));
  };
  arcadeCab(4.2, -4.35, '#d13a4a', '#ff5bb0', '#ffd23f', 1);
  arcadeCab(5.35, -4.35, '#2a5fd1', '#39d7ff', '#8dff6b', 2);

  // ── 자판기 (왼쪽 벽) ──
  const vend = new THREE.Group(); vend.position.set(-7.25, 0, 0.6); vend.rotation.y = Math.PI / 2; g.add(vend);
  vend.add(bx(1.3, 2.0, 0.75, std('#2a3340', { rough: 0.5 }), 0, 1.0, 0));
  const vendTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#eaf6ff'; ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { ctx.fillStyle = ['#ff5b5b', '#ffd23f', '#39c7ff', '#7dff8a', '#ff8ad8'][(r + c) % 5]; ctx.fillRect(12 + c * 48, 12 + r * 50, 36, 40); }
    ctx.fillStyle = '#1d2530'; ctx.fillRect(0, h - 44, w, 44); ctx.fillStyle = '#9fe8ff'; ctx.fillRect(20, h - 34, 120, 24);
  });
  vend.add(plane(1.1, 1.1, tri(vendTex), 0, 1.35, 0.385));
  // 스낵 선반 (오른쪽 벽)
  const snack = new THREE.Group(); snack.position.set(7.3, 0, 1.8); snack.rotation.y = -Math.PI / 2; g.add(snack);
  snack.add(bx(1.8, 2.1, 0.5, std('#2b2637', { rough: 0.7 }), 0, 1.05, 0));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const col = ['#ff6b6b', '#ffd166', '#6bffb8', '#7fb0ff', '#d18aff', '#ffa45c'][(r * 2 + c) % 6]; snack.add(bx(0.22, 0.3, 0.18, std(col, { rough: 0.7 }), -0.7 + c * 0.28, 0.55 + r * 0.58, 0.3)); }

  return {
    group: g, bounds: { W, D, H }, walkBounds: ZONE_ROOM.walk,
    boxes: [
      { x1: -6.1, x2: -3.1, z1: -5.3, z2: -3.85 },
      { x1: -1.5, x2: 1.5, z1: -5.3, z2: -3.85 },
      { x1: 3.55, x2: 6.0, z1: -5.3, z2: -3.6 },
      { x1: -7.6, x2: -6.7, z1: -0.25, z2: 1.45 },
      { x1: 6.85, x2: 7.7, z1: 0.8, z2: 2.8 },
    ],
    obstacles: [],
    update(dt, t) { updaters.forEach((fn) => fn(dt, t)); },
  };
}

// ---------- 🖼️ 갤러리·퍼즐방 ----------
export function buildGallery(scene, { tex, labels = {} } = {}) {
  const { W, D, H } = ZONE_ROOM;
  // 바닥: 밝은 대리석 타일
  const floorTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#efe9dc'; ctx.fillRect(0, 0, w, h);
    const n = 2, s = w / n;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.fillStyle = (i + j) % 2 ? '#e6dfcf' : '#f6f1e6'; ctx.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); ctx.strokeStyle = 'rgba(180,160,120,.3)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(i * s + 20, j * s + s * 0.7); ctx.quadraticCurveTo(i * s + s * 0.4, j * s + s * 0.3, i * s + s - 20, j * s + 30); ctx.stroke(); }
  }, { repeat: [4, 3] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
  const sh = shell(scene, {
    W, D, H, floorMat: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 }),
    wallBack: std('#f6f1e6', { rough: 0.95 }), wallLeft: std('#f2ece0', { rough: 0.95 }), wallRight: std('#f4eee2', { rough: 0.95 }), wallFront: std('#f2ece0', { rough: 0.95 }), ceil: '#faf7f0',
    fills: [['#fff3d8', 20, 0, 3.4, -1.0], ['#ffffff', 12, -4.5, 3.0, 1.5], ['#fff0d0', 12, 4.5, 3.0, 1.5]],
  });
  const g = new THREE.Group(); scene.add(g);
  sh.children.forEach((c) => g.attach(c)); scene.remove(sh);

  const artTex = (en, emoji, c1, c2) => canvasTex(256, 320, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, w, h); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.arc(w * 0.75, h * 0.25, 70, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 104px system-ui,sans-serif'; ctx.fillText(emoji, w / 2, h * 0.36);
    ctx.font = '900 54px system-ui,Arial,sans-serif'; ctx.fillText(en, w / 2, h * 0.65);
    ctx.font = '800 40px system-ui,sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillText('★ ★ ★', w / 2, h * 0.82);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
  });
  const arts = [
    ['apple', '🍎', '#e2543c', '#8a1f2a'], ['school', '🏫', '#3c7ae2', '#1c3a8a'], ['sea', '🌊', '#2fa8c9', '#134d7a'], ['coffee', '☕', '#8a5a34', '#3a2312'],
    ['bus', '🚌', '#2f9a5a', '#14522e'], ['music', '🎵', '#8a4ad1', '#3c1c78'], ['puppy', '🐶', '#e0a03a', '#8a4d12'], ['flower', '🌸', '#e05a9a', '#7a1f52'],
  ];
  const frame = (x, y, z, ry, i) => {
    const [en, em, c1, c2] = arts[i % arts.length];
    const fr = bx(1.04, 1.28, 0.07, std(i % 2 ? '#c9a14a' : '#5a3d22', { rough: 0.5, metal: i % 2 ? 0.55 : 0.1 }), x, y, z); fr.rotation.y = ry; g.add(fr);
    const p = plane(0.92, 1.14, tri(artTex(en, em, c1, c2)), x + Math.sin(ry) * 0.045, y, z + Math.cos(ry) * 0.045, ry); g.add(p);
    // 그림 조명
    const l = bx(0.5, 0.06, 0.16, glow('#fff3c8'), x + Math.sin(ry) * 0.16, y + 0.78, z + Math.cos(ry) * 0.16); l.rotation.y = ry; g.add(l);
  };
  [-5.6, -3.8, -2.0, 2.2, 4.0, 5.8].forEach((x, i) => frame(x, 2.25, -D / 2 + 0.16, 0, i));
  [-1.8, 1.6].forEach((z, i) => frame(-W / 2 + 0.16, 2.2, z, Math.PI / 2, i + 2));
  [0.2, 3.2].forEach((z, i) => frame(W / 2 - 0.16, 2.2, z, -Math.PI / 2, i + 4));

  // 천장 조명 레일 + 스포트라이트
  const railMat = std('#2a2a2e', { rough: 0.5, metal: 0.5 });
  g.add(bx(11.5, 0.07, 0.12, railMat, 0, H - 0.16, -3.6));
  g.add(bx(11.5, 0.07, 0.12, railMat, 0, H - 0.16, 1.0));
  [-4.8, -2.4, 0, 2.4, 4.8].forEach((x) => { [-3.6, 1.0].forEach((z) => { const spot = cy(0.09, 0.13, 0.22, std('#232326', { rough: 0.5, metal: 0.5 }), x, H - 0.32, z); spot.rotation.z = 0.3; g.add(spot); g.add(cy(0.065, 0.065, 0.02, glow('#fff2c4'), x + 0.03, H - 0.45, z)); }); });

  // ── 🧩 중앙 퍼즐 테이블 (x 0, z -0.3) ──
  const table = new THREE.Group(); table.position.set(0, 0, -0.35); g.add(table);
  table.add(cy(1.05, 1.05, 0.09, std('#8a5a34', { rough: 0.6 }), 0, 0.86, 0, 36));
  table.add(cy(0.16, 0.24, 0.82, std('#5a3a20', { rough: 0.7 }), 0, 0.42, 0, 18));
  table.add(cy(0.5, 0.55, 0.06, std('#4a2f1a', { rough: 0.7 }), 0, 0.03, 0, 24));
  const puzzleTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#fff8ea'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 250, 0, 6.3); ctx.fill();
    const cols = ['#ff6b6b', '#ffd166', '#6bd6ff', '#8dff6b', '#d18aff', '#ffa45c', '#5c8dff', '#ff8ad8'];
    const n = 4, s = 100;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      ctx.fillStyle = cols[(i * n + j) % cols.length];
      const x = 56 + i * s, y = 56 + j * s;
      ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, s - 6, s - 6, 12) : ctx.rect(x, y, s - 6, s - 6); ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; ctx.stroke();
    }
  });
  table.add(plane(1.9, 1.9, tri(puzzleTex, { transparent: true }), 0, 0.91, 0, 0, -Math.PI / 2));
  // 퍼즐 조각 몇 개 테이블 위에
  [[-0.5, 0.45, 0.12, '#ff6b6b'], [0.55, 0.38, 0.1, '#6bd6ff'], [0.2, -0.55, 0.11, '#ffd166']].forEach(([x, z, s, c]) => table.add(bx(s + 0.14, 0.03, s + 0.14, std(c, { rough: 0.6 }), x, 0.93, z)));

  // ── 🎨 나무 이젤 (x 4.4, z -3.9) ──
  const easel = new THREE.Group(); easel.position.set(4.4, 0, -3.95); g.add(easel);
  const legMat = std('#a8743f', { rough: 0.7 });
  [-0.5, 0.5].forEach((x) => { const l = bx(0.07, 2.2, 0.07, legMat, x, 1.1, 0); l.rotation.z = x < 0 ? -0.16 : 0.16; easel.add(l); });
  const backLeg = bx(0.07, 2.1, 0.07, legMat, 0, 1.05, -0.5); backLeg.rotation.x = 0.22; easel.add(backLeg);
  easel.add(bx(1.3, 0.09, 0.14, legMat, 0, 1.05, 0.14)); // 받침
  const painting = canvasTex(512, 400, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#9fd8ff'); sky.addColorStop(0.6, '#ffe9c4'); sky.addColorStop(1, '#ffd08a'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffe066'; ctx.beginPath(); ctx.arc(w * 0.72, h * 0.3, 52, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#4a8a5a'; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, h * 0.62); ctx.quadraticCurveTo(w * 0.3, h * 0.42, w * 0.55, h * 0.66); ctx.quadraticCurveTo(w * 0.8, h * 0.55, w, h * 0.7); ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3a6fd1'; ctx.fillRect(0, h * 0.78, w, h * 0.22);
    ctx.fillStyle = '#fff'; ctx.font = '900 54px system-ui,Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('LANDSCAPE', w / 2, h * 0.28);
  });
  easel.add(bx(1.2, 0.94, 0.06, std('#f5efe2', { rough: 0.8 }), 0, 1.62, 0.16));
  easel.add(plane(1.08, 0.84, tri(painting), 0, 1.62, 0.2));
  // 물감 통 + 붓
  easel.add(cy(0.11, 0.09, 0.18, std('#c9c2b4', { rough: 0.5 }), 0.75, 0.09, 0.5));
  [-0.02, 0, 0.02].forEach((dx, i) => { const b2 = cy(0.012, 0.012, 0.42, std(['#ff6b6b', '#ffd166', '#6bd6ff'][i], { rough: 0.5 }), 0.75 + dx, 0.36, 0.5, 8); b2.rotation.z = (i - 1) * 0.2; easel.add(b2); });

  // ── 긴 벤치 · 화분 · 카펫 ──
  const bench = new THREE.Group(); bench.position.set(-1.0, 0, 3.9); g.add(bench);
  bench.add(bx(2.4, 0.1, 0.6, std('#c8925a', { rough: 0.7 }), 0, 0.46, 0));
  [-1.05, 1.05].forEach((x) => bench.add(bx(0.12, 0.45, 0.54, std('#6f4724', { rough: 0.7 }), x, 0.23, 0)));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.2, 40), std('#c9b48e', { rough: 0.98 })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, -0.35); g.add(rug);
  [[-6.6, 3.9], [6.6, 3.9], [-6.9, -4.6]].forEach(([x, z]) => {
    const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p);
    p.add(cy(0.3, 0.24, 0.52, std('#d8d2c6', { rough: 0.7 }), 0, 0.26, 0, 20));
    [[0, 0.85, 0, 0.4], [0.2, 0.72, 0.1, 0.3], [-0.18, 0.76, -0.06, 0.32], [0.06, 1.08, -0.04, 0.26]].forEach(([ox, y, oz, r]) => p.add(sp(r, std('#3f8f55', { rough: 0.9 }), ox, y, oz, 12)));
  });
  // 관람 줄 (로프 스탠드)
  [[-2.2, -2.0], [2.2, -2.0]].forEach(([x, z]) => { g.add(cy(0.04, 0.05, 0.9, std('#c9a14a', { rough: 0.4, metal: 0.6 }), x, 0.45, z)); g.add(cy(0.1, 0.12, 0.04, std('#c9a14a', { rough: 0.4, metal: 0.6 }), x, 0.02, z)); });

  return {
    group: g, bounds: { W, D, H }, walkBounds: ZONE_ROOM.walk,
    boxes: [{ x1: 3.55, x2: 5.25, z1: -4.6, z2: -3.4 }],
    obstacles: [{ x: 0, z: -0.35, r: 1.22 }, { x: -1.0, z: 3.9, r: 0.65 }, { x: -6.6, z: 3.9, r: 0.45 }, { x: 6.6, z: 3.9, r: 0.45 }, { x: -6.9, z: -4.6, r: 0.45 }],
    update() {},
  };
}

// ---------- ☕ 카페 토크 테이블 ----------
export function buildTalk(scene, { tex, labels = {} } = {}) {
  const { W, D, H } = ZONE_ROOM;
  const floorTex = tex.load('./assets/wood-floor.jpg', { repeat: [10, 8] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(10, 8);
  const brick = tex.load('./assets/brick.jpg', { repeat: [8, 3] });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(8, 3);
  const sh = shell(scene, {
    W, D, H, floorMat: new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62 }),
    wallBack: new THREE.MeshStandardMaterial({ map: brick, roughness: 0.92 }), wallLeft: std('#efe3d2', { rough: 0.95 }), wallRight: std('#f3e8d8', { rough: 0.95 }), wallFront: std('#efe3d2', { rough: 0.95 }), ceil: '#f7f1e6',
    fills: [['#fff1dc', 18, 0, 3.3, -0.5], ['#ffd9a8', 12, -4.5, 3.0, 1.5], ['#fff6e4', 12, 4.5, 3.0, 1.0]],
  });
  const g = new THREE.Group(); scene.add(g);
  sh.children.forEach((c) => g.attach(c)); scene.remove(sh);

  const wood = std('#8a5a34', { rough: 0.62 });
  const woodD = std('#5c3a1e', { rough: 0.7 });

  // ── 카운터 (뒤벽 왼쪽) + 에스프레소 머신 ──
  const counter = new THREE.Group(); counter.position.set(-4.6, 0, -4.6); g.add(counter);
  counter.add(bx(4.2, 1.05, 0.85, std('#6b4324', { rough: 0.65 }), 0, 0.525, 0));
  counter.add(bx(4.3, 0.08, 0.95, std('#e6d6ba', { rough: 0.5 }), 0, 1.08, 0.03));
  const esp = new THREE.Group(); esp.position.set(-0.9, 1.12, -0.05); counter.add(esp);
  esp.add(bx(0.8, 0.5, 0.5, std('#c9cfd6', { rough: 0.25, metal: 0.8 }), 0, 0.25, 0));
  esp.add(bx(0.74, 0.14, 0.46, std('#9aa3ad', { rough: 0.3, metal: 0.8 }), 0, 0.56, 0));
  esp.add(cy(0.05, 0.05, 0.18, std('#3a3a3a', { rough: 0.3, metal: 0.6 }), 0.22, 0.52, 0.22));
  esp.add(cy(0.04, 0.04, 0.2, std('#3a3a3a', { rough: 0.3, metal: 0.6 }), -0.2, 0.12, 0.3));
  esp.add(sp(0.1, std('#f5f1e8', { rough: 0.4 }), -0.2, 0.06, 0.3, 12)); // 머그컵
  // 머그컵 줄 + 케이크 쇼케이스
  for (let i = 0; i < 4; i++) counter.add(cy(0.07, 0.055, 0.12, std(['#f5f1e8', '#ffd9c2', '#c2e2ff', '#e2ffd9'][i], { rough: 0.4 }), 0.5 + i * 0.24, 1.18, 0.2, 14));
  counter.add(bx(1.1, 0.55, 0.5, new THREE.MeshStandardMaterial({ color: '#dff4ff', transparent: true, opacity: 0.35, roughness: 0.1 }), 1.25, 1.4, -0.05));
  counter.add(bx(1.1, 0.06, 0.5, woodD, 1.25, 1.13, -0.05));
  [[-0.3, '#ffd0d0'], [0.15, '#ffe8b0'], [0.4, '#c9a07a']].forEach(([dx, c]) => counter.add(cy(0.1, 0.12, 0.14, std(c, { rough: 0.6 }), 1.25 + dx, 1.24, -0.05, 12)));

  // 메뉴판 (뒤벽)
  const menuTex = canvasTex(768, 420, (ctx, w, h) => {
    ctx.fillStyle = '#22301f'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9a14a'; ctx.lineWidth = 14; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center'; ctx.font = '900 70px system-ui,Arial,sans-serif'; ctx.fillText('☕ CAFE MENU', w / 2, 100);
    ctx.fillStyle = '#ffffff'; ctx.font = '800 48px system-ui,Arial,sans-serif';
    ctx.fillText('Americano 4,000', w / 2, 185); ctx.fillText('Green tea · Black tea 3,500', w / 2, 255); ctx.fillText('Cake 5,000', w / 2, 325);
    ctx.fillStyle = '#9fe8c0'; ctx.font = '700 34px system-ui,sans-serif'; ctx.fillText('TALK TABLE · FREE', w / 2, 385);
  });
  g.add(bx(3.0, 1.7, 0.08, woodD, 0.6, 2.65, -D / 2 + 0.18));
  g.add(plane(2.8, 1.5, tri(menuTex), 0.6, 2.65, -D / 2 + 0.24));

  // ── 창문 (오른쪽 벽) ──
  const skyTex = canvasTex(256, 320, (ctx, w, h) => {
    const gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe9b8'); gr.addColorStop(0.55, '#fff6dc'); gr.addColorStop(1, '#ffe0a8');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(80, 70, 34, 0, 6.3); ctx.arc(112, 62, 30, 0, 6.3); ctx.fill();
    ctx.fillStyle = 'rgba(140,110,80,.35)'; for (let i = 0; i < 5; i++) ctx.fillRect(10 + i * 50, h - 90 - (i % 2) * 20, 36, 100);
  });
  [-0.4, 1.9, 4.2].forEach((z) => {
    g.add(plane(1.9, 2.1, tri(skyTex), W / 2 - 0.13, 2.2, z, -Math.PI / 2));
    g.add(bx(0.1, 2.3, 0.12, std('#f5efe2', { rough: 0.6 }), W / 2 - 0.16, 2.2, z - 0.99));
    g.add(bx(0.1, 2.3, 0.12, std('#f5efe2', { rough: 0.6 }), W / 2 - 0.16, 2.2, z + 0.99));
    g.add(bx(0.1, 0.12, 2.0, std('#f5efe2', { rough: 0.6 }), W / 2 - 0.16, 3.28, z));
    g.add(bx(0.1, 0.12, 2.0, std('#f5efe2', { rough: 0.6 }), W / 2 - 0.16, 1.12, z));
  });

  // ── 원형 테이블 + 의자 (토크 테이블 2곳 + 여분 1곳) ──
  const cupMat = std('#f7f3ea', { rough: 0.35 });
  const roundTable = (x, z, withSign = '') => {
    const t = new THREE.Group(); t.position.set(x, 0, z); g.add(t);
    t.add(cy(0.62, 0.62, 0.07, wood, 0, 0.76, 0, 28));
    t.add(cy(0.06, 0.08, 0.72, woodD, 0, 0.38, 0, 14));
    t.add(cy(0.32, 0.36, 0.05, woodD, 0, 0.025, 0, 20));
    // 커피 두 잔 + 접시 + 작은 메모
    [[-0.2, 0.12], [0.22, -0.1]].forEach(([dx, dz]) => { t.add(cy(0.16, 0.16, 0.02, std('#ffffff', { rough: 0.4 }), dx, 0.8, dz, 18)); t.add(cy(0.055, 0.045, 0.09, cupMat, dx, 0.855, dz, 14)); t.add(cy(0.045, 0.045, 0.012, std('#5a3418', { rough: 0.3 }), dx, 0.905, dz, 12)); });
    t.add(bx(0.24, 0.012, 0.18, std('#fff7e0', { rough: 0.8 }), 0.02, 0.8, 0.03));
    // 작은 화병
    t.add(cy(0.05, 0.07, 0.14, std('#9fd8c9', { rough: 0.3 }), 0, 0.87, -0.28, 14));
    t.add(sp(0.06, std('#ff8a9a', { rough: 0.8 }), 0, 0.99, -0.28, 10));
    // 의자 2개
    [-1, 1].forEach((s) => {
      const ch = new THREE.Group(); ch.position.set(s * 0.92, 0, 0.05); t.add(ch);
      ch.add(bx(0.44, 0.05, 0.44, wood, 0, 0.45, 0));
      ch.add(bx(0.05, 0.5, 0.44, wood, s * 0.21, 0.7, 0));
      [-0.18, 0.18].forEach((cx) => [-0.18, 0.18].forEach((cz) => ch.add(bx(0.045, 0.45, 0.045, woodD, cx, 0.225, cz))));
    });
    if (withSign) { const sp2 = labelSprite(withSign, { size: 40, bg: 'rgba(90,52,24,.9)', color: '#fff7e0', border: '#ffd98a' }); sp2.position.set(0, 1.65, 0); t.add(sp2); }
    return t;
  };
  roundTable(-2.6, -0.6, labels.sentencechain || '💬');
  roundTable(2.8, -0.9, labels.tikitaka || '☕');
  roundTable(0.0, 1.4, '');
  // 카운터 앞 스툴 3개
  [-5.6, -4.6, -3.6].forEach((x) => { g.add(cy(0.2, 0.22, 0.62, std('#c96a44', { rough: 0.8 }), x, 0.31, -3.55, 16)); g.add(cy(0.17, 0.17, 0.05, std('#7a3a22', { rough: 0.8 }), x, 0.64, -3.55, 16)); });
  // 펜던트 조명 3개
  [[-2.6, -0.6], [2.8, -0.9], [0, 1.4]].forEach(([x, z]) => { g.add(cy(0.012, 0.012, 1.1, std('#2a2a2a', { rough: 0.5 }), x, H - 0.55, z, 8)); g.add(cy(0.1, 0.3, 0.3, std('#e8a34a', { rough: 0.5 }), x, H - 1.22, z, 20)); g.add(cy(0.26, 0.26, 0.03, glow('#fff0c8'), x, H - 1.38, z, 20)); });
  // 화분 + 책장 소품
  [[-6.9, 3.6], [6.6, -4.6]].forEach(([x, z]) => { const p = new THREE.Group(); p.position.set(x, 0, z); g.add(p); p.add(cy(0.3, 0.24, 0.5, std('#b8673c', { rough: 0.85 }), 0, 0.25, 0, 20)); [[0, 0.85, 0, 0.4], [0.2, 0.72, 0.1, 0.28], [-0.16, 0.78, -0.05, 0.3]].forEach(([ox, y, oz, r]) => p.add(sp(r, std('#3f8f55', { rough: 0.9 }), ox, y, oz, 12))); });
  // 벽 액자 (카페 그림)
  const cafeArt = canvasTex(512, 360, (ctx, w, h) => {
    ctx.fillStyle = '#3c2a1e'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#ffe9c4'; ctx.font = '900 60px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.fillText('☕', w * 0.3, h * 0.48); ctx.fillText('💬', w * 0.7, h * 0.48);
    ctx.font = '900 44px system-ui,Arial,sans-serif'; ctx.fillText('TALK & COFFEE', w / 2, h * 0.8);
  });
  g.add(plane(2.0, 1.4, tri(cafeArt), -6.4, 2.4, -D / 2 + 0.16));
  g.add(plane(1.6, 1.1, tri(cafeArt), -W / 2 + 0.15, 2.3, 1.2, Math.PI / 2));

  return {
    group: g, bounds: { W, D, H }, walkBounds: ZONE_ROOM.walk,
    boxes: [{ x1: -6.8, x2: -2.4, z1: -5.4, z2: -4.05 }],
    obstacles: [{ x: -2.6, z: -0.6, r: 0.82 }, { x: 2.8, z: -0.9, r: 0.82 }, { x: 0, z: 1.4, r: 0.82 }, { x: -5.6, z: -3.55, r: 0.3 }, { x: -4.6, z: -3.55, r: 0.3 }, { x: -3.6, z: -3.55, r: 0.3 }, { x: -6.9, z: 3.6, r: 0.45 }, { x: 6.6, z: -4.6, r: 0.45 }],
    update() {},
  };
}
