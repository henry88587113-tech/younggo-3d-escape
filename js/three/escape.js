// 영고학원 3D — 🔐 방탈출 3D 공간 (잠긴 문 5개 · 키패드 · 자물쇠 · 힌트 메모판 · 카운트다운 · 진행등 · 빛나는 출구)
//  · 실제 방탈출실 분위기: 벽돌 벽 · 나무 바닥 · 상자 · 배럴 · 벽 파이프 · 천장 랜턴 · 금고 · 낡은 시계
//  · 문을 열면 초록불 + 문이 활짝, 모든 문을 열면 출구 게이트가 열리며 환한 빛이 쏟아져요!
import { THREE, canvasTex, labelSprite } from './engine.js';
import { ESCAPE_ROOM, ESCAPE_DOORS, ESCAPE_EXIT } from '../data/escape-data.js';

const std = (c, { rough = 0.8, metal = 0.04, ...rest } = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: rough, metalness: metal, ...rest });
const glow = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
function bx(w, h, d, mat, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
function cy(rt, rb, h, mat, x = 0, y = 0, z = 0, seg = 16) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; return m; }
function sp(r, mat, x = 0, y = 0, z = 0, seg = 14) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.max(8, Math.round(seg * 0.7))), mat); m.position.set(x, y, z); m.castShadow = true; return m; }
function plane(w, h, mat, x, y, z, ry = 0, rx = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); return m; }
function tri(tex, o = {}) { return new THREE.MeshBasicMaterial({ map: tex, ...o }); }

export function buildEscape(scene, { tex, labels = {} } = {}) {
  const { W, D, H } = ESCAPE_ROOM;
  const g = new THREE.Group(); scene.add(g);
  const updaters = [];

  // ---------- 바닥 (낡은 나무 마루) ----------
  const floorTex = canvasTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#5a3d26'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      const y = i * (h / 8);
      ctx.fillStyle = i % 2 ? '#54371f' : '#63452b'; ctx.fillRect(0, y, w, h / 8 - 2);
      ctx.strokeStyle = 'rgba(20,10,4,.55)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      ctx.strokeStyle = 'rgba(20,10,4,.3)'; for (let k = 0; k < 3; k++) { const x = (i * 89 + k * 173) % w; ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + h / 8 - 4); ctx.stroke(); }
    }
  }, { repeat: [4, 3] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(4, 3);
  const floor = plane(W, D, new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.78 }), 0, 0, 0, 0, -Math.PI / 2); floor.receiveShadow = true; g.add(floor);

  // ---------- 벽 (벽돌) ----------
  const brick = tex.load('./assets/brick.jpg', { repeat: [9, 3] });
  brick.wrapS = brick.wrapT = THREE.RepeatWrapping; brick.repeat.set(9, 3);
  const wallMat = new THREE.MeshStandardMaterial({ map: brick, color: '#b8967a', roughness: 0.95 });
  const wallPlain = std('#3a2a20', { rough: 0.95 });
  const wb = bx(W, H, 0.2, wallMat, 0, H / 2, -D / 2); wb.receiveShadow = true; g.add(wb);
  const wl = bx(0.2, H, D, wallPlain, -W / 2, H / 2, 0); wl.receiveShadow = true; g.add(wl);
  const wr = bx(0.2, H, D, wallPlain, W / 2, H / 2, 0); wr.receiveShadow = true; g.add(wr);
  const wf = bx(W, H, 0.2, wallMat, 0, H / 2, D / 2); wf.receiveShadow = true; g.add(wf);
  const ceil = plane(W, D, std('#2a1e16', { rough: 1 }), 0, H, 0, 0, Math.PI / 2); g.add(ceil);
  // 천장 나무 들보
  [-5.2, -1.8, 1.8, 5.2].forEach((x) => g.add(bx(0.24, 0.24, D, std('#3a2416', { rough: 0.85 }), x, H - 0.14, 0)));

  // ---------- 조명 ----------
  g.add(new THREE.HemisphereLight('#ffe4c4', '#3a2618', 0.55));
  const l1 = new THREE.PointLight('#ffd9a0', 30, 11, 2); l1.position.set(-4.6, 3.5, -4.2); g.add(l1);
  const l2 = new THREE.PointLight('#ffd9a0', 30, 11, 2); l2.position.set(4.6, 3.5, -4.2); g.add(l2);
  const l3 = new THREE.PointLight('#ffe2b0', 26, 12, 2); l3.position.set(0, 3.6, -1.0); g.add(l3);
  const l4 = new THREE.PointLight('#ffcf9a', 22, 12, 2); l4.position.set(0, 3.2, 3.2); g.add(l4);
  // 천장 랜턴 3개 (줄 + 링 + 전구)
  [[-4.6, -3.6], [0, -1.2], [4.6, -3.6]].forEach(([x, z]) => {
    g.add(cy(0.012, 0.012, 0.7, std('#1c1c1c'), x, H - 0.42, z, 6));
    g.add(cy(0.2, 0.3, 0.26, std('#2a2a2e', { rough: 0.5, metal: 0.5 }), x, H - 0.82, z, 16));
    g.add(sp(0.11, glow('#ffe9b0'), x, H - 0.96, z, 12));
  });

  // ---------- 벽 파이프 · 선반 · 상자 · 배럴 ----------
  const pipeMat = std('#6b5a48', { rough: 0.5, metal: 0.6 });
  g.add(cy(0.08, 0.08, 7.2, pipeMat, -7.7, 3.45, -2.0, 10).rotateX(Math.PI / 2));
  g.add(cy(0.08, 0.08, 7.2, pipeMat, 7.7, 3.45, -2.0, 10).rotateX(Math.PI / 2));
  g.add(cy(0.07, 0.07, 2.6, pipeMat, -7.68, 3.1, 4.4, 10));
  // 상자 (나무 크레이트)
  const crate = (x, z, s = 1, rot = 0) => {
    const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = rot; g.add(c);
    c.add(bx(1.0 * s, 1.0 * s, 1.0 * s, std('#8a6238', { rough: 0.85 }), 0, 0.5 * s, 0));
    [[-0.36, 0.7], [0.36, 0.7], [0, 0.42]].forEach(([o, y]) => { const p = bx(0.12 * s, 1.0 * s, 1.03 * s, std('#6b4826', { rough: 0.85 }), o * s, 0.5 * s, 0); c.add(p); });
    c.add(bx(1.02 * s, 0.1 * s, 1.02 * s, std('#5a3a1e', { rough: 0.85 }), 0, 0.9 * s, 0));
    return c;
  };
  crate(5.6, 2.7, 1.0, 0.3); crate(6.5, 2.9, 0.72, -0.2); crate(5.75, 3.6, 0.62, 0.6);
  const barrel = (x, z) => { const b = new THREE.Group(); b.position.set(x, 0, z); g.add(b); b.add(cy(0.42, 0.42, 1.05, std('#7a5230', { rough: 0.8 }), 0, 0.525, 0, 18)); [0.2, 0.5, 0.85].forEach((y) => b.add(cy(0.44, 0.44, 0.07, std('#3a3a3e', { rough: 0.4, metal: 0.7 }), 0, y, 0, 18))); return b; };
  barrel(-6.3, 3.3); barrel(-7.0, 2.6); barrel(-7.1, -4.6);
  // 선반 (왼쪽 벽) + 병·상자 소품
  const shelf = new THREE.Group(); shelf.position.set(-7.3, 0, -3.4); shelf.rotation.y = Math.PI / 2; g.add(shelf);
  shelf.add(bx(2.4, 1.9, 0.42, std('#4a3020', { rough: 0.85 }), 0, 0.95, 0));
  for (let r = 0; r < 3; r++) { shelf.add(bx(2.4, 0.06, 0.46, std('#6b4826', { rough: 0.8 }), 0, 0.3 + r * 0.6, 0.02)); for (let c2 = 0; c2 < 4; c2++) shelf.add(cy(0.07, 0.08, 0.26, std(['#7fa6b8', '#b87f5a', '#9a8fbf', '#c9b46a'][(r + c2) % 4], { rough: 0.3 }), -0.8 + c2 * 0.52, 0.48 + r * 0.6, 0.12, 12)); }

  // ---------- 힌트 메모판 (칠판 easel) ----------
  const boardCanvas = document.createElement('canvas'); boardCanvas.width = 768; boardCanvas.height = 512;
  const boardTex = new THREE.CanvasTexture(boardCanvas); boardTex.colorSpace = THREE.SRGBColorSpace;
  function drawBoard(title, lines) {
    const ctx = boardCanvas.getContext('2d'); const w = 768, h = 512;
    ctx.fillStyle = '#f7f3e6'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 20; ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#5a3a1e'; ctx.textAlign = 'center'; ctx.font = '900 54px system-ui,Arial,sans-serif'; ctx.fillText(title || '', w / 2, 86);
    ctx.textAlign = 'left'; ctx.fillStyle = '#29323a';
    (lines || []).forEach((ln, i) => { ctx.font = `${i === lines.length - 1 ? 900 : 700} 44px system-ui,Arial,sans-serif`; ctx.fillStyle = i === lines.length - 1 ? '#b02a1a' : '#29323a'; ctx.fillText(ln, 56, 158 + i * 62); });
    boardTex.needsUpdate = true;
  }
  drawBoard('', []);
  const board = new THREE.Group(); board.position.set(-2.6, 0, -1.3); g.add(board);
  board.add(bx(1.9, 1.3, 0.07, std('#8a6238', { rough: 0.7 }), 0, 1.55, 0));
  board.add(plane(1.76, 1.16, tri(boardTex), 0, 1.55, 0.045));
  [-0.78, 0.78].forEach((x) => { const leg = bx(0.07, 2.3, 0.07, std('#6b4826', { rough: 0.8 }), x, 1.15, 0.02); leg.rotation.x = 0.1; board.add(leg); });
  const bleg = bx(1.6, 0.08, 0.08, std('#6b4826', { rough: 0.8 }), 0, 0.92, 0.14); board.add(bleg);

  // ---------- 카운트다운 표시판 + 진행등 ----------
  const timerCanvas = document.createElement('canvas'); timerCanvas.width = 512; timerCanvas.height = 256;
  const timerTex = new THREE.CanvasTexture(timerCanvas); timerTex.colorSpace = THREE.SRGBColorSpace;
  function drawTimer(text, over = false) {
    const ctx = timerCanvas.getContext('2d'); const w = 512, h = 256;
    ctx.fillStyle = '#0c0a08'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = over ? '#ff5a3c' : '#c9a14a'; ctx.lineWidth = 14; ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = over ? '#ff6a4a' : '#ffd24a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 150px "Courier New",monospace'; ctx.fillText(text || '00:00', w / 2, h / 2 + 6);
    if (over) { ctx.fillStyle = '#ff9a7a'; ctx.font = '800 30px system-ui,Arial,sans-serif'; ctx.fillText('⏰ TIME UP', w / 2, 34); }
    timerTex.needsUpdate = true;
  }
  drawTimer('00:00');
  const timerStand = new THREE.Group(); timerStand.position.set(2.6, 0, -1.3); g.add(timerStand);
  timerStand.add(bx(1.5, 0.8, 0.24, std('#231a14', { rough: 0.6 }), 0, 1.95, 0));
  timerStand.add(plane(1.38, 0.68, tri(timerTex), 0, 1.95, 0.125));
  timerStand.add(cy(0.06, 0.08, 1.55, std('#3a3028', { rough: 0.6, metal: 0.4 }), 0, 0.78, 0, 12));
  timerStand.add(bx(0.9, 0.06, 0.5, std('#2a2018', { rough: 0.7 }), 0, 0.03, 0));
  // 진행등 5개 (문 개수만큼 켜짐)
  const lamps = [];
  for (let i = 0; i < 5; i++) {
    const mat = new THREE.MeshStandardMaterial({ color: '#3a2a24', emissive: '#000000', roughness: 0.4 });
    const bulb = sp(0.12, mat, 2.6 - 0.64 + i * 0.32, 1.28, -1.12, 14); g.add(bulb);
    const cap = cy(0.14, 0.14, 0.05, std('#4a3a2c', { rough: 0.5, metal: 0.5 }), 2.6 - 0.64 + i * 0.32, 1.28, -1.15, 12); cap.rotation.x = Math.PI / 2; g.add(cap);
    lamps.push({ mat, bulb });
  }
  const lampBase = bx(1.9, 0.34, 0.1, std('#2a1e16', { rough: 0.7 }), 2.6, 1.28, -1.2); g.add(lampBase);
  function setLamps(openCount, total) {
    lamps.forEach((l, i) => {
      const on = i < openCount; const active = i < total && i >= openCount;
      l.mat.emissive.set(on ? '#2fff8a' : active ? '#ffb020' : '#000000');
      l.mat.color.set(on ? '#6dffb0' : active ? '#c9a14a' : '#3a2a24');
      l.bulb.visible = i < total || i === 0;
    });
  }
  setLamps(0, 0);

  // ---------- 잠긴 문 5개 (키패드 · 자물쇠 · 표시등 · 빛줄기) ----------
  const keyClosed = canvasTex(256, 400, (ctx, w, h) => {
    ctx.fillStyle = '#14181e'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3a0f0f'; ctx.fillRect(24, 24, w - 48, 74); ctx.fillStyle = '#ff5a4a'; ctx.font = '900 34px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔒 LOCKED', w / 2, 62);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { const d = '123456789*0#'[r * 3 + c]; ctx.fillStyle = '#2b323c'; ctx.fillRect(30 + c * 68, 120 + r * 68, 56, 56); ctx.fillStyle = '#cfe0ff'; ctx.font = '900 30px monospace'; ctx.fillText(d, 58 + c * 68, 150 + r * 68); }
  });
  const keyOpen = canvasTex(256, 400, (ctx, w, h) => {
    ctx.fillStyle = '#0c1a12'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0f5132'; ctx.fillRect(24, 24, w - 48, 74); ctx.fillStyle = '#6dffb0'; ctx.font = '900 34px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('🔓 OPEN', w / 2, 62);
    ctx.font = '900 150px system-ui,sans-serif'; ctx.fillText('✓', w / 2, 230);
  });

  const doors = [];
  ESCAPE_DOORS.forEach((d) => {
    const grp = new THREE.Group();
    const inward = d.rotY === 0 ? 0.13 : d.rotY > 0 ? 0.13 : 0.13;
    grp.position.set(d.x + Math.sin(d.rotY) * inward, 0, d.z + Math.cos(d.rotY) * inward);
    grp.rotation.y = d.rotY; g.add(grp);
    const frameMat = std('#2a2a33', { rough: 0.5, metal: 0.55 });
    grp.add(bx(1.5, 0.18, 0.2, frameMat, 0, 2.42, 0));
    grp.add(bx(0.18, 2.5, 0.2, frameMat, -0.66, 1.25, 0));
    grp.add(bx(0.18, 2.5, 0.2, frameMat, 0.66, 1.25, 0));
    // 문짝 (경첩 기준 회전)
    const pivot = new THREE.Group(); pivot.position.set(-0.57, 0, 0.02); grp.add(pivot);
    const panel = bx(1.14, 2.34, 0.09, std('#7a4a2a', { rough: 0.62 }), 0.57, 1.17, 0); pivot.add(panel);
    [-0.32, 0.32].forEach((y) => pivot.add(bx(1.18, 0.1, 0.12, std('#30323a', { rough: 0.4, metal: 0.65 }), 0.57, 1.17 + y, 0.01)));
    pivot.add(bx(0.16, 0.5, 0.05, std('#30323a', { rough: 0.4, metal: 0.65 }), 1.02, 1.15, 0.07)); // 손잡이 판
    const handle = cy(0.035, 0.035, 0.2, std('#d9c48a', { rough: 0.3, metal: 0.85 }), 1.02, 1.12, 0.14, 10); handle.rotation.x = Math.PI / 2; pivot.add(handle);
    // 키패드 (문 오른쪽)
    const keyMat = tri(keyClosed);
    grp.add(bx(0.36, 0.56, 0.1, std('#1a1e24', { rough: 0.5 }), 0.98, 1.4, 0.05));
    grp.add(plane(0.31, 0.5, keyMat, 0.98, 1.4, 0.105));
    // 문 위 표시등
    const ledMat = glow('#ff3b30'); const led = bx(1.3, 0.07, 0.07, ledMat, 0, 2.6, 0.08); grp.add(led);
    const doorLight = new THREE.PointLight('#ff4030', 3, 5, 2); doorLight.position.set(0, 2.2, 0.8); grp.add(doorLight);
    // 자물쇠 표시
    const lockSp = labelSprite('🔒', { size: 44, bg: 'rgba(120,20,20,.92)', color: '#fff', border: '#ff8a7a' }); lockSp.position.set(0, 3.0, 0.14); grp.add(lockSp);
    // 문 번호
    const numLabel = labelSprite(labels['door' + d.n] || String(d.n), { size: 38, bg: 'rgba(20,14,10,.88)', color: '#ffe9b0', border: 'rgba(255,210,110,.8)' }); numLabel.position.set(0, 3.42, 0.14); grp.add(numLabel);
    // 문 뒤 빛 (열리면 환하게)
    const beamMat = new THREE.MeshBasicMaterial({ color: '#fff2c4', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false });
    grp.add(plane(1.1, 2.3, beamMat, 0, 1.15, -0.06));
    const beamLight = new THREE.PointLight('#fff0b8', 0, 7, 2); beamLight.position.set(0, 1.7, 0.5); grp.add(beamLight);

    const dObj = { n: d.n, grp, pivot, ledMat, doorLight, lockSp, keyMat, beamMat, beamLight, open: false, angle: 0, flashT: 0 };
    doors.push(dObj);
    updaters.push((dt) => {
      const target = dObj.open ? -1.25 : 0;
      dObj.angle += (target - dObj.angle) * Math.min(1, dt * 4.2);
      dObj.pivot.rotation.y = dObj.angle;
      if (dObj.flashT > 0) {
        dObj.flashT = Math.max(0, dObj.flashT - dt);
        const k = dObj.flashT > 0 ? (Math.sin(dObj.flashT * 26) > 0 ? '#ff2020' : '#3a0f0f') : null;
        if (k) { dObj.ledMat.color.set(k); dObj.doorLight.color.set('#ff2020'); dObj.doorLight.intensity = 9; }
      }
      const pulse = dObj.open ? 1 : 0.75 + 0.25 * Math.sin(performance.now() / 420 + dObj.n);
      dObj.doorLight.intensity = dObj.flashT > 0 ? dObj.doorLight.intensity : (dObj.open ? 5 : 2.2 * pulse);
      dObj.beamMat.opacity = dObj.open ? Math.min(0.85, dObj.beamMat.opacity + dt * 1.6) : 0;
      dObj.beamLight.intensity = dObj.open ? Math.min(16, dObj.beamLight.intensity + dt * 30) : 0;
      dObj.grp.visible = true;
    });
  });
  const doorMap = new Map(doors.map((d) => [d.n, d]));
  function setDoorVisible(n, on) { const d = doorMap.get(n); if (d) d.grp.visible = on; }
  function setDoorOpen(n, open) {
    const d = doorMap.get(n); if (!d) return;
    d.open = !!open;
    d.ledMat.color.set(open ? '#2fff8a' : '#ff3b30');
    d.doorLight.color.set(open ? '#2fff8a' : '#ff4030');
    d.keyMat.map = open ? keyOpen : keyClosed; d.keyMat.needsUpdate = true;
    d.lockSp.visible = false;
    if (open) { const s = labelSprite('🔓', { size: 44, bg: 'rgba(10,80,40,.92)', color: '#fff', border: '#8ff5c0' }); s.position.copy(d.lockSp.position); d.grp.add(s); }
  }
  function flashLock(n) { const d = doorMap.get(n); if (!d || d.open) return; d.flashT = 0.8; d.doorLight.intensity = 9; }

  // ---------- 출구 게이트 (앞벽 가운데) ----------
  const exitGrp = new THREE.Group(); exitGrp.position.set(ESCAPE_EXIT.x, 0, ESCAPE_EXIT.z - 0.13); exitGrp.rotation.y = Math.PI; g.add(exitGrp);
  const gateFrame = std('#2f2f38', { rough: 0.45, metal: 0.6 });
  exitGrp.add(bx(3.1, 0.24, 0.24, gateFrame, 0, 2.86, 0));
  exitGrp.add(bx(0.24, 2.9, 0.24, gateFrame, -1.42, 1.45, 0)); exitGrp.add(bx(0.24, 2.9, 0.24, gateFrame, 1.42, 1.45, 0));
  const leafMat = std('#5a6a58', { rough: 0.5, metal: 0.5 });
  const leafL = bx(1.26, 2.66, 0.1, leafMat, -0.65, 1.33, 0); exitGrp.add(leafL);
  const leafR = bx(1.26, 2.66, 0.1, leafMat, 0.65, 1.33, 0); exitGrp.add(leafR);
  [-0.6, 0.6].forEach((x) => { [0.4, 1.33, 2.26].forEach((y) => { const r = bx(1.2, 0.08, 0.13, std('#30323a', { rough: 0.4, metal: 0.65 }), x, y, 0); exitGrp.add(r); }); });
  const exitSignTex = canvasTex(512, 160, (ctx, w, h) => { ctx.fillStyle = '#06140c'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#33ff99'; ctx.font = '900 104px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('EXIT', w / 2, h / 2 + 4); ctx.strokeStyle = '#33ff99'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16); });
  const exitSign = plane(1.8, 0.56, tri(exitSignTex), 0, 3.22, 0.14); exitSign.material.color.set('#555'); exitGrp.add(exitSign);
  // 게이트 뒤 환한 빛
  const exitBeamTex = canvasTex(256, 512, (ctx, w, h) => {
    const gr = ctx.createRadialGradient(w / 2, h * 0.5, 20, w / 2, h * 0.5, w * 0.9); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#fff3c4'); gr.addColorStop(1, '#ffe08a');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, w, h);
  });
  const exitBeamMat = tri(exitBeamTex, { transparent: true, opacity: 0, depthWrite: false });
  exitGrp.add(plane(2.5, 2.7, exitBeamMat, 0, 1.36, -0.08));
  const exitLight = new THREE.PointLight('#fff4c8', 0, 22, 2); exitLight.position.set(0, 1.8, 1.6); exitGrp.add(exitLight);
  // 바닥으로 쏟아지는 빛
  const exitFloorMat = new THREE.MeshBasicMaterial({ color: '#fff2c0', transparent: true, opacity: 0, depthWrite: false });
  const exitFloor = plane(3.2, 4.4, exitFloorMat, 0, 0.03, 2.3, 0, -Math.PI / 2); exitGrp.add(exitFloor);
  const exitLockSp = labelSprite('🔒', { size: 46, bg: 'rgba(120,20,20,.92)', color: '#fff', border: '#ff8a7a' }); exitLockSp.position.set(0, 3.75, 0.16); exitGrp.add(exitLockSp);
  let exitOpen = false;
  const exitState = { open: false };
  function setExitOpen(open) {
    exitOpen = !!open; exitState.open = exitOpen;
    exitSign.material.color.set(open ? '#ffffff' : '#555555');
    exitLockSp.visible = !open;
    if (open) { const s = labelSprite('🎉', { size: 46, bg: 'rgba(10,80,40,.92)', color: '#fff' }); s.position.copy(exitLockSp.position); exitGrp.add(s); }
  }
  updaters.push((dt, t) => {
    const k = Math.min(1, dt * 3);
    leafL.position.x += ((-0.65 - (exitOpen ? 1.2 : 0)) - leafL.position.x) * k;
    leafR.position.x += ((0.65 + (exitOpen ? 1.2 : 0)) - leafR.position.x) * k;
    exitBeamMat.opacity += ((exitOpen ? 0.95 : 0) - exitBeamMat.opacity) * k;
    exitFloorMat.opacity += ((exitOpen ? 0.34 + 0.06 * Math.sin(t * 3) : 0) - exitFloorMat.opacity) * k;
    exitLight.intensity += ((exitOpen ? 48 + 8 * Math.sin(t * 4) : 0) - exitLight.intensity) * k;
  });

  // ---------- 소품: 상자 위 금고 · 낡은 시계 · 양탄자 · 벽 액자 ----------
  const rug = plane(2.6, 1.8, std('#6a2a26', { rough: 0.98 }), 0, 0.015, 0.8, 0, -Math.PI / 2); g.add(rug);
  const clockTex = canvasTex(256, 256, (ctx, w, h) => { ctx.fillStyle = '#1e1712'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 120, 0, 6.3); ctx.fill(); ctx.strokeStyle = '#c9a14a'; ctx.lineWidth = 10; ctx.stroke(); ctx.fillStyle = '#ffe9b0'; ctx.font = '900 44px serif'; ctx.textAlign = 'center'; ctx.fillText('12', w / 2, 56); ctx.fillText('6', w / 2, 220); ctx.fillText('3', 220, h / 2 + 16); ctx.fillText('9', 40, h / 2 + 16); ctx.strokeStyle = '#ffe9b0'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128, 62); ctx.stroke(); ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(176, 150); ctx.stroke(); });
  const clk = plane(0.9, 0.9, new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }), -2.6, 3.3, -D / 2 + 0.14); g.add(clk);
  // 벽 초상화 액자 2개 (방탈출실 분위기)
  const portrait = (x, y, z, ry, c) => { const tx = canvasTex(200, 250, (ctx, w, h) => { ctx.fillStyle = c; ctx.fillRect(0, 0, w, h); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(w / 2, h * 0.42, 44, 56, 0, 0, 6.3); ctx.fill(); ctx.fillRect(w / 2 - 60, h * 0.66, 120, 80); ctx.fillStyle = '#ffd24a'; ctx.beginPath(); ctx.arc(w / 2 - 18, h * 0.4, 6, 0, 6.3); ctx.arc(w / 2 + 18, h * 0.4, 6, 0, 6.3); ctx.fill(); }); const fr = bx(0.9, 1.1, 0.06, std('#8a6238', { rough: 0.6 }), x, y, z); fr.rotation.y = ry; g.add(fr); g.add(plane(0.78, 0.98, tri(tx), x + Math.sin(ry) * 0.045, y, z + Math.cos(ry) * 0.045, ry)); };
  portrait(-W / 2 + 0.16, 2.5, -3.4, Math.PI / 2, '#3c2c4a');
  portrait(W / 2 - 0.16, 2.5, -3.4, -Math.PI / 2, '#2c3c4a');
  // 금고 (상자 옆)
  const safe = new THREE.Group(); safe.position.set(6.6, 0, 2.0); safe.rotation.y = -0.5; g.add(safe);
  safe.add(bx(0.8, 0.8, 0.8, std('#3a3f47', { rough: 0.4, metal: 0.7 }), 0, 0.4, 0));
  safe.add(cy(0.16, 0.16, 0.06, std('#c9c9c9', { rough: 0.3, metal: 0.85 }), 0, 0.42, 0.42, 18).rotateX(Math.PI / 2));
  // 먼지 입자
  { const n = 50; const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); const meta = []; for (let i = 0; i < n; i++) { meta.push({ x: -7 + Math.random() * 14, y: 0.6 + Math.random() * 2.4, z: -5.5 + Math.random() * 10.5, ph: Math.random() * 6.3, sp: 0.1 + Math.random() * 0.2 }); pos[i * 3] = meta[i].x; pos[i * 3 + 1] = meta[i].y; pos[i * 3 + 2] = meta[i].z; } geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#ffe9c4', size: 0.035, transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending }))); updaters.push((dt, t) => { const a = geo.attributes.position.array; for (let i = 0; i < n; i++) { const m = meta[i]; a[i * 3 + 1] = m.y + Math.sin(t * m.sp + m.ph) * 0.25; } geo.attributes.position.needsUpdate = true; }); }

  return {
    group: g, bounds: { W, D, H }, walkBounds: ESCAPE_ROOM.walk,
    boxes: [],
    obstacles: [
      { x: -2.6, z: -1.3, r: 0.66 }, { x: 2.6, z: -1.3, r: 0.56 },
      { x: 5.6, z: 2.7, r: 0.72 }, { x: 6.5, z: 3.0, r: 0.52 }, { x: 6.6, z: 2.0, r: 0.55 },
      { x: -6.3, z: 3.3, r: 0.48 }, { x: -7.0, z: 2.6, r: 0.48 }, { x: -7.1, z: -4.6, r: 0.48 },
    ],
    doors, setDoorOpen, flashLock, setDoorVisible, setLamps, setExitOpen, setBoard: drawBoard, setTimer: drawTimer,
    isExitOpen: () => exitOpen,
    update(dt, t) { updaters.forEach((fn) => { try { fn(dt, t); } catch (e) { console.warn('[escape updater]', e); } }); },
  };
}
