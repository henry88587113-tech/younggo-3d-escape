// 영고학원 3D 영어 방탈출 — 실사 프리미엄 영어학원 3D 공간
// ① 리셉션 로비 + YOUNGGO ACADEMY 간판 ② 우드·유리 파티션 교실 · 화이트보드
// ③ ☕ Café Zone ④ ✈️ Airport Zone ⑤ 🎤 Speaking Booth ⑥ 출구 EXIT 문
// 사진 텍스처는 모두 CC0 / CC BY / Public Domain (assets/sources 참고) · 간판·포스터는 캔버스 자체 제작
import { THREE, canvasTex, labelSprite, roundRect } from './engine.js';

const A = (f) => `./assets/${f}`;

function std(color, opts = {}) {
  const { rough, metal, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.75, metalness: metal ?? 0.03, ...rest });
}

export function buildAcademy(scene, { tex, labels = {} } = {}) {
  const group = new THREE.Group();
  scene.add(group);
  const updaters = [];
  const W = 16.2, D = 13.2, H = 4.3;
  const HW = W / 2, HD = D / 2;

  // 공통 재질
  const woodTex = tex.load(A('wood.jpg'), { repeat: [1, 1] });
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.6, metalness: 0.03 });
  const woodDark = std('#3d2b1e', { rough: 0.65 });
  const navyMat = std('#0f2547', { rough: 0.6 });
  const navy2 = std('#1c3d6e', { rough: 0.6 });
  const goldMat = std('#f5b942', { rough: 0.32, metal: 0.55 });
  const whiteMat = std('#f7f9fc', { rough: 0.55 });
  const wallMat = std('#eff4fb', { rough: 0.92 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.17, roughness: 0.06, metalness: 0.0, transmission: 0.55, side: THREE.DoubleSide, depthWrite: false });

  function box(w, h, d, m, x, y, z, cast = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = false;
    group.add(mesh);
    return mesh;
  }
  function frame(photoTex, w, h, x, y, z, rotY = 0, frameCol = '#0f2547') {
    const fg = new THREE.Group();
    fg.position.set(x, y, z);
    fg.rotation.y = rotY;
    const fr = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.06), std(frameCol, { rough: 0.55 }));
    fr.castShadow = true;
    fg.add(fr);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: photoTex }));
    pic.position.z = 0.035;
    fg.add(pic);
    group.add(fg);
    return fg;
  }
  function signPlane(texMap, w, h, x, y, z, rotY = 0, opts = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texMap, transparent: opts.transparent ?? false, side: opts.double ? THREE.DoubleSide : THREE.FrontSide }));
    m.position.set(x, y, z);
    m.rotation.y = rotY;
    group.add(m);
    return m;
  }

  // ---------- 바닥 ----------
  const floorTex = tex.load(A('wood-floor.jpg'), { repeat: [11, 9] });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(11, 9);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.62, metalness: 0.04 }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // 로비 라운드 러그 (네이비 + 골드 링)
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.55, 56), std('#1b3a69', { rough: 0.98 }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.012, 1.0); rug.receiveShadow = true;
  group.add(rug);
  const rugRing = new THREE.Mesh(new THREE.RingGeometry(2.25, 2.5, 56), std('#f5c542', { rough: 0.7 }));
  rugRing.rotation.x = -Math.PI / 2; rugRing.position.set(0.2, 0.016, 1.0);
  group.add(rugRing);
  const rugCenter = new THREE.Mesh(new THREE.CircleGeometry(1.1, 40), std('#24497f', { rough: 0.95 }));
  rugCenter.rotation.x = -Math.PI / 2; rugCenter.position.set(0.2, 0.014, 1.0);
  group.add(rugCenter);

  // 큰 창 햇살 바닥 패치 (따뜻한 빛웅덩이)
  const sunPatchTex = canvasTex(512, 512, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,240,196,.6)'); g.addColorStop(0.6, 'rgba(255,236,180,.25)'); g.addColorStop(1, 'rgba(255,236,180,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const sunPatch = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 5.4), new THREE.MeshBasicMaterial({ map: sunPatchTex, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  sunPatch.rotation.x = -Math.PI / 2; sunPatch.position.set(-3.6, 0.02, 0.6);
  group.add(sunPatch);

  // ---------- 벽 · 천장 ----------
  const backWall = box(W, H, 0.2, wallMat, 0, H / 2, -HD, false); backWall.receiveShadow = true;
  const leftWall = box(0.2, H, D, wallMat, -HW, H / 2, 0, false); leftWall.receiveShadow = true;
  const rightWall = box(0.2, H, D, wallMat, HW, H / 2, 0, false); rightWall.receiveShadow = true;
  const frontWall = box(W, H, 0.2, wallMat, 0, H / 2, HD, false); frontWall.receiveShadow = true;

  // 우드 걸레받이 (하단 몰딩) — 프리미엄 인테리어 포인트
  box(W, 0.16, 0.28, woodMat, 0, 0.08, -HD + 0.14, false);
  box(0.28, 0.16, D, woodMat, -HW + 0.14, 0.08, 0, false);
  box(0.28, 0.16, D, woodMat, HW - 0.14, 0.08, 0, false);
  box(W, 0.16, 0.28, woodMat, 0, 0.08, HD - 0.14, false);

  // 천장 + 매입 조명 + LED 라인 바
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), std('#f8fafd', { rough: 1 }));
  ceiling.rotation.x = Math.PI / 2; ceiling.position.y = H;
  group.add(ceiling);
  for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) {
    const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), new THREE.MeshBasicMaterial({ color: '#fff7e2' }));
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(ix * 3.0, H - 0.02, iz * 2.5);
    group.add(lamp);
  }
  [-3.3, 0, 3.3].forEach((z) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.22), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    led.position.set(0, H - 0.06, z);
    group.add(led);
  });

  // ---------- 왼쪽 벽: 큰 창 + 햇살 빛줄기 + 창가 바 좌석 ----------
  const streetTex = tex.load(A('seoul-street.jpg'));
  const winW = 5.6, winH = 2.6;
  const win = new THREE.Mesh(new THREE.PlaneGeometry(winW, winH), new THREE.MeshBasicMaterial({ map: streetTex }));
  win.rotation.y = Math.PI / 2;
  win.position.set(-HW + 0.11, 2.2, -0.4);
  group.add(win);
  const frameMat = std('#24364f', { rough: 0.5, metal: 0.3 });
  [[2.2 + winH / 2 + 0.05], [2.2 - winH / 2 - 0.05]].forEach(([y]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, winW + 0.2), frameMat);
    bar.position.set(-HW + 0.16, y, -0.4); group.add(bar);
  });
  [-0.4 - winW / 2, -0.4, -0.4 + winW / 2].forEach((z) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.14, winH + 0.1, 0.1), frameMat);
    bar.position.set(-HW + 0.16, 2.2, z); group.add(bar);
  });
  // 햇살 빛줄기 (반투명 애디티브 평면)
  const beamMat = new THREE.MeshBasicMaterial({ color: '#fff0cc', transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  for (let i = 0; i < 4; i++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 8.0), beamMat.clone());
    beam.material.opacity = 0.06 + i * 0.014;
    beam.position.set(-HW + 2.7 + i * 0.55, 1.7, -0.4 + (i - 1.5) * 1.2);
    beam.rotation.set(0, Math.PI / 2, -0.62);
    group.add(beam);
    updaters.push((dt, t) => { beam.material.opacity = (0.055 + i * 0.014) * (0.82 + Math.sin(t * 0.55 + i) * 0.18); });
  }
  // 창가 바 카운터 + 스툴
  box(0.52, 0.06, 5.0, woodMat, -HW + 0.55, 0.98, -0.4);
  const windowSeats = [];
  for (let i = 0; i < 3; i++) {
    const sz = -1.9 + i * 1.5;
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.17, 0.07, 16), std('#24497f', { rough: 0.7 }));
    seat.position.set(-HW + 1.1, 0.7, sz); seat.castShadow = true; group.add(seat);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, 0.68, 8), std('#2a3446', { rough: 0.4, metal: 0.5 }));
    pole.position.set(-HW + 1.1, 0.35, sz); group.add(pole);
    windowSeats.push({
      id: `stool-${i}`, kind: 'seat', tag: 'window', x: -HW + 1.1, z: sz, y: 0, seatY: 0.735,
      faceYaw: -Math.PI / 2, label: 'Window seat', emoji: '🪟',
    });
  }
  // 왼쪽 벽 영어 교실 사진 액자 (창 뒤편)
  frame(tex.load(A('academy-classroom.jpg')), 2.2, 1.5, -HW + 0.13, 2.15, -4.5, Math.PI / 2, '#0f2547');

  // ---------- 뒷벽: YOUNGGO ACADEMY 간판 · 네온 · 화이트보드 · 미션 보드 ----------
  const academySignTex = canvasTex(1400, 330, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0b1e3d'); g.addColorStop(0.55, '#143462'); g.addColorStop(1, '#0d2548');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5b942'; ctx.lineWidth = 8; roundRect(ctx, 16, 16, w - 32, h - 32, 26); ctx.stroke();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.font = '900 104px "Segoe UI","Arial Black",system-ui,sans-serif';
    const w1 = ctx.measureText('YOUNGGO').width, w2 = ctx.measureText('ACADEMY').width, gap = 34;
    let tx = (w - (w1 + w2 + gap)) / 2;
    ctx.fillStyle = '#ffffff'; ctx.fillText('YOUNGGO', tx, h * 0.44);
    tx += w1 + gap;
    ctx.fillStyle = '#f5c542'; ctx.fillText('ACADEMY', tx, h * 0.44);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cfe3ff'; ctx.font = '800 34px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('3D ENGLISH ESCAPE   ·   SPEAK  ·  PLAY  ·  ESCAPE', w * 0.5, h * 0.79);
    ctx.fillStyle = '#f5c542'; ctx.font = '900 30px "Noto Sans KR","Malgun Gothic",sans-serif';
    ctx.textAlign = 'left'; ctx.fillText('영고학원', 44, 52);
  });
  const signFrame = box(5.8, 1.46, 0.08, navyMat, -0.5, 3.42, -HD + 0.08, false);
  const academySign = signPlane(academySignTex, 5.6, 1.32, -0.5, 3.42, -HD + 0.13);

  // 네온 "SPEAK UP!" (빛나는 사인)
  const neonTex = canvasTex(760, 280, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 128px "Segoe UI","Arial Black",system-ui,sans-serif';
    ctx.shadowColor = '#ff4fd8'; ctx.shadowBlur = 34;
    ctx.lineWidth = 14; ctx.strokeStyle = '#ff5fdf'; ctx.strokeText('SPEAK UP!', w / 2, h / 2);
    ctx.shadowColor = '#38e8ff'; ctx.shadowBlur = 26;
    ctx.fillStyle = '#eafcff'; ctx.fillText('SPEAK UP!', w / 2, h / 2);
    ctx.shadowBlur = 0; ctx.fillStyle = '#38e8ff'; ctx.font = '800 30px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('ENGLISH ONLY ZONE', w / 2, h - 26);
  });
  const neon = signPlane(neonTex, 2.5, 0.92, -5.0, 3.52, -HD + 0.15, 0, { transparent: true });
  const neonGlowMat = new THREE.MeshBasicMaterial({ map: neonTex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false });
  const neonGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.0), neonGlowMat);
  neonGlow.position.set(-5.0, 3.52, -HD + 0.14);
  group.add(neonGlow);
  const neonLight = new THREE.PointLight('#66e6ff', 9, 5, 2);
  neonLight.position.set(-5.0, 3.4, -HD + 0.9);
  group.add(neonLight);
  updaters.push((dt, t) => {
    const f = 0.82 + Math.sin(t * 2.4) * 0.1 + Math.sin(t * 13.7) * 0.045;
    neon.material.opacity = 1; neonGlowMat.opacity = 0.38 * f + 0.15;
    neonLight.intensity = 7 + f * 4;
  });

  // 화이트보드 (오늘의 영어)
  const wbTex = canvasTex(900, 580, (ctx, w, h) => {
    ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c9d8ec'; ctx.lineWidth = 10; ctx.strokeRect(6, 6, w - 12, h - 12);
    ctx.fillStyle = '#0f2547'; ctx.font = '900 56px "Segoe UI",system-ui,sans-serif'; ctx.textAlign = 'left';
    ctx.fillText("Today's English", 46, 76);
    ctx.fillStyle = '#f5b942'; ctx.fillRect(46, 92, 330, 8);
    const lines = ['🪑  Sit down', '🧍  Stand up', '👋  Wave hello', '📖  Open your book', '👏  Clap hands'];
    ctx.font = '800 44px "Segoe UI","Noto Sans KR",sans-serif';
    lines.forEach((ln, i) => {
      ctx.fillStyle = i % 2 ? '#1c3d6e' : '#0f2547';
      ctx.fillText(ln, 52, 168 + i * 76);
    });
    ctx.fillStyle = '#e8f1ff'; roundRect(ctx, 592, 140, 260, 300, 24); ctx.fill();
    ctx.strokeStyle = '#1c3d6e'; ctx.lineWidth = 5; roundRect(ctx, 592, 140, 260, 300, 24); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#1c3d6e'; ctx.font = '900 42px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('10 stamps', 722, 226);
    ctx.fillStyle = '#f5b942'; ctx.font = '900 84px system-ui,sans-serif'; ctx.fillText('→', 722, 318);
    ctx.fillStyle = '#0f2547'; ctx.font = '900 52px "Segoe UI",system-ui,sans-serif'; ctx.fillText('EXIT 🔓', 722, 400);
    ctx.fillStyle = '#6b7f9c'; ctx.font = '700 24px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('Speak → Act → Stamp → Escape!', w / 2, h - 26);
  });
  const wbFrame = box(3.0, 1.94, 0.08, navyMat, -5.0, 2.15, -HD + 0.08, false);
  signPlane(wbTex, 2.84, 1.78, -5.0, 2.15, -HD + 0.13);
  box(2.6, 0.05, 0.12, std('#c7d2e2', { rough: 0.4, metal: 0.3 }), -5.0, 1.2, -HD + 0.15, false);

  // 미션 보드 (리셉션 뒤)
  const missionTex = canvasTex(1000, 340, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#102a51'); g.addColorStop(1, '#1c4277');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(245,185,66,.55)'; ctx.lineWidth = 4; roundRect(ctx, 10, 10, w - 20, h - 20, 20); ctx.stroke();
    ctx.fillStyle = '#f5c542'; ctx.font = '900 44px "Segoe UI","Noto Sans KR",sans-serif'; ctx.textAlign = 'left';
    ctx.fillText("TODAY'S MISSION", 42, 66);
    const steps = [['1', 'Listen & Speak English'], ['2', 'Collect 10 stamps'], ['3', 'Open the EXIT door!']];
    steps.forEach(([n, txt], i) => {
      const y = 136 + i * 66;
      ctx.fillStyle = '#f5b942'; ctx.beginPath(); ctx.arc(64, y - 10, 22, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#102a51'; ctx.font = '900 28px "Segoe UI",sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(n, 64, y - 1);
      ctx.textAlign = 'left'; ctx.fillStyle = '#f2f7ff'; ctx.font = '800 36px "Segoe UI","Noto Sans KR",sans-serif';
      ctx.fillText(txt, 104, y + 2);
    });
  });
  box(3.7, 1.24, 0.07, navyMat, -0.5, 2.3, -HD + 0.08, false);
  signPlane(missionTex, 3.56, 1.12, -0.5, 2.3, -HD + 0.125);

  // ---------- 리셉션 데스크 ----------
  const recGroup = new THREE.Group();
  recGroup.position.set(-0.5, 0, -5.42);
  group.add(recGroup);
  const recBody = new THREE.Mesh(new THREE.BoxGeometry(4.9, 1.04, 0.95), woodMat);
  recBody.position.y = 0.52; recBody.castShadow = recBody.receiveShadow = true;
  recGroup.add(recBody);
  const recTop = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.09, 1.12), std('#f7f9fc', { rough: 0.35 }));
  recTop.position.y = 1.08; recTop.castShadow = true;
  recGroup.add(recTop);
  // 데스크 앞판 (RECEPTION)
  const recPanelTex = canvasTex(900, 190, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#0d2344'); g.addColorStop(1, '#1c4277');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f5b942'; ctx.fillRect(0, 0, w, 10); ctx.fillRect(0, h - 10, w, 10);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 74px "Segoe UI",system-ui,sans-serif'; ctx.fillText('RECEPTION', w / 2, h / 2 - 10);
    ctx.fillStyle = '#f5c542'; ctx.font = '700 24px "Segoe UI",system-ui,sans-serif'; ctx.fillText('YOUNGGO ACADEMY  ·  INFORMATION', w / 2, h / 2 + 46);
  });
  const recPanel = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 0.9), new THREE.MeshBasicMaterial({ map: recPanelTex }));
  recPanel.position.set(0, 0.56, 0.48);
  recGroup.add(recPanel);
  // 모니터 · 골드 벨 · 책 더미 · 브로슈어
  const monitor = new THREE.Group(); monitor.position.set(-1.55, 1.36, -0.06); recGroup.add(monitor);
  monitor.add(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.4, 0.04), std('#1b2433', { rough: 0.35 })));
  const mScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ color: '#bfe4ff' }));
  mScreen.position.z = 0.022; monitor.add(mScreen);
  monitor.position.y = 1.4;
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.05), std('#303a4c', { rough: 0.4 })); stand.position.set(-1.55, 1.24, -0.06); recGroup.add(stand);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), goldMat);
  bell.position.set(-0.2, 1.17, 0.18); recGroup.add(bell);
  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.03, 16), goldMat); bellBase.position.set(-0.2, 1.135, 0.18); recGroup.add(bellBase);
  [['#1c4277', 1.1], ['#f5b942', 1.2], ['#ffffff', 1.26]].forEach(([c, y], i) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.46 - i * 0.03, 0.055, 0.32), std(c, { rough: 0.7 }));
    b.position.set(1.6, 1.15 + i * 0.055, 0.06); b.rotation.y = 0.15 * (i - 1); recGroup.add(b);
  });
  box(0.34, 0.5, 0.06, std('#ffffff', { rough: 0.6 }), 0.85, 1.37, -0.05).rotation.y = -0.25;
  // 리셉션 뒤 액자 (리셉션 사진)
  frame(tex.load(A('reception.jpg')), 1.7, 1.15, 3.15, 2.2, -HD + 0.12, 0, '#0f2547'); // 책장 위 자리 비우고 왼쪽? → 책장을 x=3.9로

  // 책장 (백월 오른쪽)
  const shelf = new THREE.Group(); shelf.position.set(4.1, 0, -6.2); group.add(shelf);
  shelf.add(new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.35, 0.42), woodMat));
  shelf.children[0].position.y = 1.175; shelf.children[0].castShadow = true;
  for (let r = 0; r < 4; r++) {
    const y = 0.42 + r * 0.52;
    const shelfBoard = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.36), woodDark); shelfBoard.position.set(0, y, 0.05); shelf.add(shelfBoard);
    const cols = ['#1c4277', '#f5b942', '#e05d4f', '#2a9d8f', '#ffffff', '#7c3aed', '#f4a261'];
    for (let b = 0; b < 6; b++) {
      const bw = 0.07 + ((b * 7 + r * 3) % 3) * 0.02;
      const bh = 0.26 + ((b + r * 2) % 4) * 0.035;
      const book = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.22), std(cols[(b + r * 3) % cols.length], { rough: 0.75 }));
      book.position.set(-0.52 + b * 0.19, y + 0.02 + bh / 2, 0.14); shelf.add(book);
    }
  }
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), std('#3b82f6', { rough: 0.5 }));
  globe.position.set(0.25, 2.52, 0.05); shelf.add(globe);
  const globeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.1, 0.1, 10), goldMat); globeBase.position.set(0.25, 2.36, 0.05); shelf.add(globeBase);
  // ENGLISH ONLY ZONE 포스터 (책장 위)
  const posterTex = canvasTex(640, 400, (ctx, w, h) => {
    ctx.fillStyle = '#f5c542'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#0f2547'; ctx.lineWidth = 14; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#0f2547'; ctx.textAlign = 'center'; ctx.font = '900 70px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('ENGLISH', w / 2, 140); ctx.fillText('ONLY ZONE', w / 2, 220);
    ctx.font = '800 40px "Segoe UI","Noto Sans KR",sans-serif'; ctx.fillText('여기서는 영어로 말해요!', w / 2, 300);
    ctx.font = '900 30px "Segoe UI",system-ui,sans-serif'; ctx.fillText('SPEAK · PLAY · ESCAPE', w / 2, 352);
  });
  box(1.42, 0.92, 0.06, navyMat, 4.1, 3.05, -HD + 0.08, false);
  signPlane(posterTex, 1.32, 0.82, 4.1, 3.05, -HD + 0.125);

  // ---------- 우드·유리 파티션 (교실 구역) ----------
  const partGroup = new THREE.Group(); partGroup.position.set(0, 0, 1.62); group.add(partGroup);
  const px0 = -7.15, px1 = -2.05;
  const postXs = [-7.15, -5.85, -4.55, -3.25, -2.05];
  postXs.forEach((x) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.25, 0.12), woodMat);
    post.position.set(x, 1.125, 0); post.castShadow = true; partGroup.add(post);
  });
  const rail = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0 + 0.2, 0.12, 0.14), woodMat);
  rail.position.set((px0 + px1) / 2, 2.25, 0); rail.castShadow = true; partGroup.add(rail);
  const kick = new THREE.Mesh(new THREE.BoxGeometry(px1 - px0, 0.16, 0.1), woodDark);
  kick.position.set((px0 + px1) / 2, 0.1, 0); partGroup.add(kick);
  for (let i = 0; i < postXs.length - 1; i++) {
    const cx = (postXs[i] + postXs[i + 1]) / 2;
    const pane = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.96, 0.03), glassMat.clone());
    pane.position.set(cx, 1.13, 0);
    partGroup.add(pane);
  }

  // ---------- 교실: 학생 책상 4개 + 의자 + 소품 ----------
  const deskSpots = [[-4.9, -1.25], [-3.05, -1.25], [-4.9, 0.4], [-3.05, 0.4]];
  const chairSpots = [];     // 정밀 착석 좌표 (책상 의자 좌판 높이·책상 정면 방향)
  const deskObstacles = [];
  deskSpots.forEach(([x, z], idx) => {
    deskObstacles.push({ x: x - 0.31, z, r: 0.36 }, { x: x + 0.31, z, r: 0.36 });
    const d = new THREE.Group(); d.position.set(x, 0, z); group.add(d);
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.06, 0.62), std('#f3f6fb', { rough: 0.45 }));
    top.position.y = 0.73; top.castShadow = top.receiveShadow = true; d.add(top);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.05, 0.64), woodMat); edge.position.y = 0.69; d.add(edge);
    [[-0.52, -0.24], [0.52, -0.24], [-0.52, 0.24], [0.52, 0.24]].forEach(([dx, dz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.69, 6), std('#2a3446', { rough: 0.4, metal: 0.5 }));
      leg.position.set(dx, 0.345, dz); d.add(leg);
    });
    // 책 · 공책 · 필통
    const bookColors = ['#1c4277', '#f5b942', '#e05d4f', '#2a9d8f'];
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.04, 0.22), std(bookColors[idx % 4], { rough: 0.7 }));
    book.position.set(-0.22, 0.79, 0.02); book.rotation.y = 0.16; d.add(book);
    const book2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.035, 0.2), std('#ffffff', { rough: 0.8 }));
    book2.position.set(-0.2, 0.83, 0.02); book2.rotation.y = -0.08; d.add(book2);
    const pencilCase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.1), std('#f5c542', { rough: 0.6 }));
    pencilCase.position.set(0.3, 0.79, -0.1); d.add(pencilCase);
    // 의자 (책상 +z 쪽, 책상을 향함)
    const ch = new THREE.Group(); ch.position.set(0, 0, 0.62); d.add(ch);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.44), std('#1c4277', { rough: 0.75 })); seat.position.y = 0.45; seat.castShadow = true; ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.42, 0.06), std('#1c4277', { rough: 0.75 })); back.position.set(0, 0.72, 0.2); back.castShadow = true; ch.add(back);
    [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].forEach(([dx, dz]) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), std('#2a3446', { rough: 0.4, metal: 0.5 })); l.position.set(dx, 0.22, dz); ch.add(l);
    });
    chairSpots.push({
      id: `chair-${idx}`, kind: 'seat', x, z: z + 0.62, y: 0, seatY: 0.48,
      faceYaw: Math.PI, tableX: x, tableZ: z, label: 'Chair', emoji: '🪑',
    });
  });
  // 교사용 책상 + 화분 (교실 왼쪽 구석)
  box(1.0, 0.76, 0.6, woodMat, -6.95, 0.38, -2.6);
  const teacherPlant = new THREE.Group(); teacherPlant.position.set(-7.3, 0, -5.2); group.add(teacherPlant);
  teacherPlant.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.4, 14), std('#d9dde5', { rough: 0.8 })).translateY(0.2));
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), std('#3f8a4f', { rough: 0.85 }));
    leaf.scale.set(1, 0.36, 1.5); leaf.position.set(Math.cos(i * 1.05) * 0.2, 0.52 + (i % 3) * 0.09, Math.sin(i * 1.05) * 0.2); leaf.rotation.y = i * 1.05;
    teacherPlant.add(leaf);
  }

  // ---------- ☕ Café Zone (오른쪽 벽 카운터) ----------
  const cafeG = new THREE.Group(); group.add(cafeG);
  // 벽돌 포인트월
  const brickTex = tex.load(A('brick.jpg'), { repeat: [3.6, 3.2] });
  brickTex.wrapS = brickTex.wrapT = THREE.RepeatWrapping; brickTex.repeat.set(3.6, 3.2);
  const brickWall = new THREE.Mesh(new THREE.PlaneGeometry(5.0, H), new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.92 }));
  brickWall.rotation.y = -Math.PI / 2; brickWall.position.set(HW - 0.115, H / 2, -1.35); brickWall.receiveShadow = true; group.add(brickWall);
  // 카운터 몸체 (x 6.62..7.7, z -2.95..0.25)
  const cBody = box(1.02, 1.04, 3.2, woodMat, 7.14, 0.52, -1.35); cBody.receiveShadow = true;
  box(1.16, 0.09, 3.34, std('#f7f9fc', { rough: 0.35 }), 7.1, 1.085, -1.35);
  // 에스프레소 머신
  const espTex = tex.load(A('espresso.jpg'));
  const espG = new THREE.Group(); espG.position.set(7.06, 1.13, -2.25); group.add(espG);
  const espBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.64, 1.05), new THREE.MeshStandardMaterial({ map: espTex, roughness: 0.42, metalness: 0.35 }));
  espBody.position.y = 0.32; espBody.castShadow = true; espG.add(espBody);
  espG.add(new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 1.1), std('#cfd6e0', { rough: 0.28, metal: 0.7 })).translateY(0.67));
  [-0.28, 0.28].forEach((dz) => {
    const pf = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.1, 8), std('#2b2b2b', { rough: 0.4, metal: 0.5 }));
    pf.position.set(0.3, 0.16, dz); pf.rotation.z = Math.PI / 2; espG.add(pf);
    const cs = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.08, 12), std('#ffffff', { rough: 0.3 }));
    cs.position.set(0.31, 0.06, dz); espG.add(cs);
  });
  // 케이크 쇼케이스
  const showG = new THREE.Group(); showG.position.set(7.02, 1.13, -0.85); group.add(showG);
  showG.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 1.15), std('#f1ece2', { rough: 0.4 })).translateY(0.03));
  const showGlass = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.46, 1.15), new THREE.MeshPhysicalMaterial({ color: '#dff1ff', transparent: true, opacity: 0.24, roughness: 0.08, transmission: 0.6 }));
  showGlass.position.y = 0.29; showG.add(showGlass);
  ['#ffd9a8', '#ffb3c7', '#c8a06a', '#ffe9c9', '#e879a0'].forEach((c, i) => {
    const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.11, 12), std(c, { rough: 0.85 }));
    cake.position.set(0, 0.12, -0.44 + i * 0.22); showG.add(cake);
  });
  // 컵 진열
  for (let i = 0; i < 5; i++) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.034, 0.09, 12), std(i % 2 ? '#ffffff' : '#f5c542', { rough: 0.4 }));
    c.position.set(6.78, 1.2, 0.05 - i * 0.11); group.add(c);
  }
  // 카페 메뉴판 (벽)
  const cafeMenuTex = canvasTex(900, 620, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2b1b11'); g.addColorStop(1, '#17100b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#3a2617'; roundRect(ctx, 16, 16, w - 32, h - 32, 24); ctx.fill();
    ctx.strokeStyle = '#f5b942'; ctx.lineWidth = 6; roundRect(ctx, 28, 28, w - 56, h - 56, 20); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd98b';
    ctx.font = '900 70px "Segoe UI","Noto Sans KR",sans-serif'; ctx.fillText('☕  CAFÉ ZONE', w / 2, 108);
    ctx.font = '700 28px "Segoe UI",system-ui,sans-serif'; ctx.fillStyle = '#e8c9a0';
    ctx.fillText('YOUNGGO ACADEMY CAFÉ  ·  ORDER & SPEAK ENGLISH', w / 2, 152);
    const items = [['Iced Latte', '$5.00'], ['Iced Americano', '$4.50'], ['Vanilla Latte', '$5.50'], ['Hot Chocolate', '$4.50'], ['Cheese Cake', '$6.00'], ['Croissant', '$4.00'], ['Fresh Juice', '$4.50'], ['Water', '$1.50']];
    ctx.font = '800 38px "Segoe UI",system-ui,sans-serif';
    items.forEach(([nm, price], i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = 84 + col * 430, y = 232 + row * 88;
      ctx.textAlign = 'left'; ctx.fillStyle = i % 2 ? '#fff4e2' : '#f7e8d2'; ctx.fillText(nm, x, y);
      ctx.textAlign = 'right'; ctx.fillStyle = '#f5c542'; ctx.fillText(price, x + 360, y);
    });
    ctx.textAlign = 'center'; ctx.fillStyle = '#e8c9a0'; ctx.font = '700 26px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('Order at the counter  ·  Wi-Fi: Younggo_Academy  ·  Restroom →', w / 2, h - 42);
  });
  box(3.1, 2.12, 0.08, navyMat, HW - 0.3, 2.72, -1.35, false);
  const cafeBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.96, 1.98), new THREE.MeshBasicMaterial({ map: cafeMenuTex }));
  cafeBoard.rotation.y = -Math.PI / 2; cafeBoard.position.set(HW - 0.37, 2.72, -1.35); group.add(cafeBoard);
  const cafeSignTex = canvasTex(800, 200, (ctx, w, h) => {
    ctx.fillStyle = '#0f2547'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#f5b942'; ctx.lineWidth = 8; roundRect(ctx, 10, 10, w - 20, h - 20, 22); ctx.stroke();
    ctx.fillStyle = '#ffd98b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 84px "Segoe UI","Noto Sans KR",sans-serif'; ctx.fillText('☕  CAFÉ ZONE', w / 2, h / 2 + 4);
  });
  const cafeSign = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.62), new THREE.MeshBasicMaterial({ map: cafeSignTex }));
  cafeSign.rotation.y = -Math.PI / 2; cafeSign.position.set(HW - 0.37, 4.0, -1.35); group.add(cafeSign);
  // 카페 펜던트 조명 3개
  [-2.3, -1.35, -0.4].forEach((z, i) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 5), std('#1f2937', { rough: 0.5 }));
    cord.position.set(6.45, H - 0.6, z); group.add(cord);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.26, 16, 1, true), std('#0f2547', { rough: 0.5, side: THREE.DoubleSide }));
    shade.position.set(6.45, H - 1.24, z); group.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe9b8' }));
    bulb.position.set(6.45, H - 1.33, z); group.add(bulb);
    if (i === 1) { const pl = new THREE.PointLight('#ffd79a', 11, 8, 2); pl.position.set(6.3, H - 1.4, z); group.add(pl); }
  });
  // 카페 테이블 + 의자 2개
  const ct = new THREE.Group(); ct.position.set(5.25, 0, -2.45); group.add(ct);
  const ctTop = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.06, 22), woodMat); ctTop.position.y = 0.76; ctTop.castShadow = true; ct.add(ctTop);
  const ctLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.72, 10), std('#2a3446', { rough: 0.5, metal: 0.4 })); ctLeg.position.y = 0.36; ct.add(ctLeg);
  const ctCup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.042, 0.1, 14), std('#ffffff', { rough: 0.3 })); ctCup.position.set(0.16, 0.84, -0.1); ct.add(ctCup);
  const ctCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.04, 12), std('#6b3f21', { rough: 0.35 })); ctCoffee.rotation.x = -Math.PI / 2; ctCoffee.position.set(0.16, 0.892, -0.1); ct.add(ctCoffee);
  [-0.72, 0.72].forEach((dz) => {
    const ch = new THREE.Group(); ch.position.set(0, 0, dz); ch.rotation.y = dz > 0 ? 0 : Math.PI; ct.add(ch);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), std('#1c4277', { rough: 0.75 })); seat.position.y = 0.45; seat.castShadow = true; ch.add(seat);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06), std('#1c4277', { rough: 0.75 })); back.position.set(0, 0.7, 0.19); ch.add(back);
    [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]].forEach(([dx, dz2]) => {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.45, 6), std('#2a3446', { rough: 0.4, metal: 0.5 })); l.position.set(dx, 0.22, dz2); ch.add(l);
    });
    chairSpots.push({
      id: dz > 0 ? 'chair-cafe-s' : 'chair-cafe-n', kind: 'seat',
      x: 5.25, z: -2.45 + dz, y: 0, seatY: 0.48,
      faceYaw: dz > 0 ? Math.PI : 0, tableX: 5.25, tableZ: -2.45, label: 'Café chair', emoji: '🪑',
    });
  });
  // 커피 김 파티클
  const steamTex = canvasTex(64, 64, (ctx, w, h) => {
    const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
    g.addColorStop(0, 'rgba(255,255,255,.85)'); g.addColorStop(0.5, 'rgba(255,250,240,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  const steamSpots = [new THREE.Vector3(5.41, 0.95, -2.55), new THREE.Vector3(7.4, 1.6, -2.25)];
  const steamCount = 42;
  const steamGeo = new THREE.BufferGeometry();
  const sPos = new Float32Array(steamCount * 3);
  const sMeta = [];
  for (let i = 0; i < steamCount; i++) {
    const spot = steamSpots[i % steamSpots.length];
    sMeta.push({ spot, life: Math.random(), speed: 0.35 + Math.random() * 0.35, wobble: Math.random() * 6.28, drift: (Math.random() - 0.5) * 0.12 });
    sPos[i * 3] = spot.x; sPos[i * 3 + 1] = spot.y; sPos[i * 3 + 2] = spot.z;
  }
  steamGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
  const steamMat = new THREE.PointsMaterial({ map: steamTex, size: 0.26, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, color: '#fff6e8' });
  const steam = new THREE.Points(steamGeo, steamMat); group.add(steam);
  updaters.push((dt, t) => {
    const arr = steamGeo.attributes.position.array;
    for (let i = 0; i < steamCount; i++) {
      const m = sMeta[i]; m.life += dt * m.speed; if (m.life > 1) m.life -= 1;
      const l = m.life;
      arr[i * 3] = m.spot.x + Math.sin(t * 1.3 + m.wobble) * 0.06 * l + m.drift * l;
      arr[i * 3 + 1] = m.spot.y + l * 1.0;
      arr[i * 3 + 2] = m.spot.z + Math.cos(t * 1.1 + m.wobble) * 0.06 * l;
    }
    steamGeo.attributes.position.needsUpdate = true;
  });

  // ---------- ✈️ Airport Zone (오른쪽 앞) ----------
  const airG = new THREE.Group(); group.add(airG);
  // 벽 액자 (인천공항 · 리셉션 사진)
  frame(tex.load(A('airport-2.jpg')), 1.8, 1.2, HW - 0.13, 2.2, 1.35, -Math.PI / 2, '#0f2547');
  frame(tex.load(A('reception.jpg')), 1.5, 1.02, HW - 0.13, 2.95, 1.35, -Math.PI / 2, '#0f2547');
  // 출발 안내판
  const depTex = canvasTex(900, 600, (ctx, w, h) => {
    ctx.fillStyle = '#081426'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 5; roundRect(ctx, 10, 10, w - 20, h - 20, 16); ctx.stroke();
    ctx.fillStyle = '#f5c542'; ctx.font = '900 52px "Segoe UI",system-ui,sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('DEPARTURES  ✈️', 36, 70);
    ctx.fillStyle = '#9cc0f5'; ctx.font = '700 24px "Segoe UI",system-ui,sans-serif';
    ['FLIGHT', 'DESTINATION', 'TIME', 'GATE', 'STATUS'].forEach((t, i) => ctx.fillText(t, 36 + i * 168, 118));
    const rows = [['YG101', 'NEW YORK', '10:30', 'A1', 'ON TIME', '#52dfa1'], ['YG202', 'LONDON', '11:15', 'B4', 'BOARDING', '#f5c542'], ['YG303', 'SYDNEY', '13:40', 'C2', 'ON TIME', '#52dfa1'], ['YG404', 'PARIS', '15:05', 'A7', 'DELAYED', '#ff8f8f'], ['YG505', 'TOKYO', '16:20', 'B1', 'ON TIME', '#52dfa1']];
    rows.forEach((r, ri) => {
      const y = 178 + ri * 74;
      ctx.fillStyle = ri % 2 ? '#0d203b' : '#102846'; ctx.fillRect(24, y - 40, w - 48, 62);
      r.slice(0, 4).forEach((t, i) => { ctx.fillStyle = '#f2f7ff'; ctx.font = '800 30px "Segoe UI",system-ui,sans-serif'; ctx.fillText(t, 36 + i * 168, y + 2); });
      ctx.fillStyle = r[5]; ctx.font = '900 26px "Segoe UI",system-ui,sans-serif'; ctx.fillText(r[4], 36 + 4 * 168, y + 2);
    });
    ctx.fillStyle = '#9cc0f5'; ctx.font = '700 24px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('Check in your bag  ·  Show your passport  ·  Gate 1–8', 36, h - 28);
  });
  box(2.96, 2.0, 0.08, navyMat, HW - 0.3, 2.55, 4.1, false);
  const depBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.84, 1.88), new THREE.MeshBasicMaterial({ map: depTex }));
  depBoard.rotation.y = -Math.PI / 2; depBoard.position.set(HW - 0.37, 2.55, 4.1); group.add(depBoard);
  const airSignTex = canvasTex(800, 200, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#1d4ed8'); g.addColorStop(1, '#38bdf8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 80px "Segoe UI","Noto Sans KR",sans-serif';
    ctx.fillText('✈️  AIRPORT ZONE', w / 2, h / 2 + 4);
  });
  const airSign = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.62), new THREE.MeshBasicMaterial({ map: airSignTex }));
  airSign.rotation.y = -Math.PI / 2; airSign.position.set(HW - 0.37, 3.84, 4.1); group.add(airSign);
  // 체크인 카운터 (앞쪽 오른편)
  const checkBody = box(3.1, 1.02, 0.82, std('#eef3fb', { rough: 0.5 }), 6.4, 0.51, 5.55); checkBody.receiveShadow = true;
  box(3.28, 0.09, 0.96, std('#1d4ed8', { rough: 0.45 }), 6.4, 1.065, 5.55);
  const checkinTex = canvasTex(900, 220, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#1d4ed8'); g.addColorStop(1, '#2563eb');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 78px "Segoe UI","Noto Sans KR",sans-serif';
    ctx.fillText('✈️  CHECK-IN', w / 2, h / 2 - 12);
    ctx.fillStyle = '#bfdbfe'; ctx.font = '800 28px "Segoe UI",system-ui,sans-serif';
    ctx.fillText('SHOW YOUR PASSPORT  ·  CHECK IN YOUR BAG', w / 2, h - 44);
  });
  const checkPanel = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.72), new THREE.MeshBasicMaterial({ map: checkinTex }));
  checkPanel.position.set(6.4, 0.56, 5.55 - 0.42);
  checkPanel.rotation.y = Math.PI; group.add(checkPanel);
  // 카운터 위 안내판 (두 기둥)
  [5.25, 7.55].forEach((x) => { box(0.06, 0.95, 0.06, std('#2a3446', { rough: 0.4, metal: 0.5 }), x, 1.6, 5.45); });
  const checkBoard = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.52), new THREE.MeshBasicMaterial({ map: checkinTex, side: THREE.DoubleSide }));
  checkBoard.position.set(6.4, 2.08, 5.45); group.add(checkBoard);
  // 여행 가방 2개 + 스탠치온 로프
  function makeLuggage(color, x, z, ry, scale = 1) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.scale.setScalar(scale); group.add(g);
    const mat1 = std(color, { rough: 0.5, metal: 0.1 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.64, 0.28), mat1); body.position.y = 0.36; body.castShadow = true; g.add(body);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.06, 0.29), std('#f5c542', { rough: 0.5 })); stripe.position.y = 0.5; g.add(stripe);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.05), std('#1f2937', { rough: 0.5 })); handle.position.y = 0.75; g.add(handle);
    [-0.18, 0.18].forEach((dx) => { const w2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.06, 10), std('#1f2937', { rough: 0.5 })); w2.rotation.z = Math.PI / 2; w2.position.set(dx, 0.055, 0.08); g.add(w2); });
    return g;
  }
  makeLuggage('#0ea5a4', 4.95, 4.75, 0.4, 1.0);
  makeLuggage('#f5b942', 5.45, 4.95, -0.3, 0.86);
  // 스탠치온 포스트 + 로프
  [[4.0, 3.75], [4.0, 4.85]].forEach(([x, z]) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.95, 10), std('#cfd6e0', { rough: 0.3, metal: 0.6 })); post.position.set(x, 0.475, z); group.add(post);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.05, 14), std('#2a3446', { rough: 0.5 })); base.position.set(x, 0.025, z); group.add(base);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), goldMat); cap.position.set(x, 0.98, z); group.add(cap);
  });
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.02, 8), std('#b91c1c', { rough: 0.8 }));
  rope.rotation.x = Math.PI / 2; rope.position.set(4.0, 0.82, 4.3); group.add(rope);
  // 천장에 매달린 장난감 비행기
  const planeG = new THREE.Group(); planeG.position.set(5.5, 3.6, 4.2); group.add(planeG);
  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.62, 6, 12), std('#f7f9fc', { rough: 0.4 })); fuselage.rotation.z = Math.PI / 2; planeG.add(fuselage);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 1.0), std('#1d4ed8', { rough: 0.5 })); planeG.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.26, 0.03), std('#f5b942', { rough: 0.5 })); tail.position.set(-0.36, 0.12, 0); planeG.add(tail);
  const hTail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.03, 0.4), std('#1d4ed8', { rough: 0.5 })); hTail.position.set(-0.36, 0.04, 0); planeG.add(hTail);
  const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.55, 4), std('#64748b', { rough: 0.4 })); wire.position.y = 0.42; planeG.add(wire);
  updaters.push((dt, t) => { planeG.rotation.y = t * 0.35; planeG.position.y = 3.6 + Math.sin(t * 1.2) * 0.06; });

  // ---------- 🎤 Speaking Booth (앞쪽 왼편) ----------
  const booth = new THREE.Group(); booth.position.set(-6.25, 0, 4.85); group.add(booth);
  const BW = 2.25, BD = 2.25, BH = 2.45;
  const metal = std('#1b2b45', { rough: 0.42, metal: 0.45 });
  [[-BW / 2, -BD / 2], [BW / 2, -BD / 2], [-BW / 2, BD / 2], [BW / 2, BD / 2]].forEach(([dx, dz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, BH, 0.1), metal); post.position.set(dx, BH / 2, dz); post.castShadow = true; booth.add(post);
  });
  [[0, -BD / 2], [0, BD / 2]].forEach(([dx, dz]) => { const t1 = new THREE.Mesh(new THREE.BoxGeometry(BW, 0.1, 0.1), metal); t1.position.set(dx, BH, dz); booth.add(t1); });
  [[-BW / 2, 0], [BW / 2, 0]].forEach(([dx, dz]) => { const t1 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, BD), metal); t1.position.set(dx, BH, dz); booth.add(t1); });
  const glassPanel = (w, h, x, y, z, ry) => { const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.025), glassMat.clone()); p.position.set(x, y, z); p.rotation.y = ry; booth.add(p); };
  glassPanel(BW - 0.12, BH - 0.14, 0, BH / 2, -BD / 2, 0);
  glassPanel(BW - 0.12, BH - 0.14, 0, BH / 2, BD / 2, 0);
  glassPanel(BD - 0.12, BH - 0.14, -BW / 2, BH / 2, 0, Math.PI / 2);
  glassPanel(BD - 0.12, BH - 0.14, BW / 2, BH / 2, 0, Math.PI / 2);
  // 부스 안 스툴 · 마이크 스탠드 · ON AIR
  const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.07, 16), std('#1c4277', { rough: 0.7 })); stool.position.set(0.1, 0.55, 0.15); booth.add(stool);
  const stoolPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.52, 8), std('#2a3446', { rough: 0.4, metal: 0.5 })); stoolPole.position.set(0.1, 0.26, 0.15); booth.add(stoolPole);
  const micPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.5, 8), std('#2a3446', { rough: 0.4, metal: 0.5 })); micPole.position.set(-0.55, 0.75, -0.2); booth.add(micPole);
  const micHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.1, 6, 10), std('#334155', { rough: 0.35, metal: 0.5 })); micHead.position.set(-0.55, 1.56, -0.2); micHead.rotation.z = 0.5; booth.add(micHead);
  const micRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 8, 24), std('#94a3b8', { rough: 0.3, metal: 0.5 })); micRing.position.set(-0.48, 1.52, -0.02); booth.add(micRing);
  const onAirTex = canvasTex(520, 170, (ctx, w, h) => {
    ctx.fillStyle = '#1a0707'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 8; roundRect(ctx, 8, 8, w - 16, h - 16, 18); ctx.stroke();
    ctx.fillStyle = '#ff5252'; ctx.beginPath(); ctx.arc(74, h / 2, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe3e3'; ctx.font = '900 76px "Segoe UI",system-ui,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText('ON AIR', 116, h / 2 + 4);
  });
  const onAir = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.31), new THREE.MeshBasicMaterial({ map: onAirTex, side: THREE.DoubleSide }));
  onAir.position.set(0, 2.15, BD / 2 + 0.02); booth.add(onAir);
  const boothGlow = new THREE.PointLight('#ff4d4d', 5, 4, 2); boothGlow.position.set(0, 2.1, BD / 2 + 0.3); booth.add(boothGlow);
  updaters.push((dt, t) => { boothGlow.intensity = 4.2 + Math.sin(t * 3.1) * 1.6; });
  const boothSignTex = canvasTex(900, 220, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#3b1d8f'); g.addColorStop(1, '#7c3aed');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 78px "Segoe UI","Noto Sans KR",sans-serif';
    ctx.fillText('🎤  SPEAKING BOOTH', w / 2, h / 2 + 4);
  });
  const boothSign = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.55), new THREE.MeshBasicMaterial({ map: boothSignTex, side: THREE.DoubleSide }));
  boothSign.position.set(0, 2.92, BD / 2 + 0.02); booth.add(boothSign);
  // 부스 옆 화분
  const plant2 = new THREE.Group(); plant2.position.set(-3.55, 0, 5.95); group.add(plant2);
  plant2.add(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.42, 14), std('#a9622f', { rough: 0.9 })).translateY(0.21));
  for (let i = 0; i < 6; i++) {
    const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), std('#3f8a4f', { rough: 0.85 }));
    leaf.scale.set(1, 0.35, 1.5); leaf.position.set(Math.cos(i * 1.05) * 0.22, 0.56 + (i % 3) * 0.1, Math.sin(i * 1.05) * 0.22); leaf.rotation.y = i * 1.05; plant2.add(leaf);
  }

  // ---------- 출구 EXIT 문 (뒷벽 오른쪽) ----------
  const exitGroup = new THREE.Group();
  exitGroup.position.set(6.35, 0, -HD + 0.22);
  exitGroup.rotation.y = Math.PI / 2;
  group.add(exitGroup);
  const doorFrameMat = std('#1b2b45', { rough: 0.5, metal: 0.3 });
  const dfTop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 1.7), doorFrameMat);
  dfTop.position.set(0, 2.6, 0); exitGroup.add(dfTop);
  [-0.85, 0.85].forEach((dz) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), doorFrameMat);
    post.position.set(0, 1.3, dz); exitGroup.add(post);
  });
  const doorPivot = new THREE.Group();
  doorPivot.position.set(0, 0, -0.72);
  exitGroup.add(doorPivot);
  const doorMat = std('#1d4ed8', { rough: 0.55 });
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.5, 1.44), doorMat);
  door.position.set(0, 1.25, 0.72); door.castShadow = true; doorPivot.add(door);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), goldMat);
  handle.rotation.x = Math.PI / 2; handle.position.set(-0.1, 1.1, 1.28); doorPivot.add(handle);
  const doorGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.86), new THREE.MeshBasicMaterial({ map: tex.load(A('academy-hero.jpg')), transparent: true, opacity: 0.85 }));
  doorGlass.rotation.y = -Math.PI / 2; doorGlass.position.set(-0.06, 1.78, 0.72); doorPivot.add(doorGlass);
  const exitSignTex = canvasTex(512, 200, (ctx, w, h) => {
    ctx.fillStyle = '#07130c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#25e086'; ctx.fillRect(16, 16, w - 32, h - 32); ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#07130c'; ctx.fillRect(0, 0, w, h); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#25e086'; ctx.lineWidth = 8; ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.fillStyle = '#25e086'; ctx.font = '900 96px "Segoe UI",system-ui,sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('EXIT', w / 2, h / 2 + 4);
  });
  const exitSign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.58), new THREE.MeshBasicMaterial({ map: exitSignTex }));
  exitSign.rotation.y = -Math.PI / 2; exitSign.position.set(-0.15, 2.94, 0); exitGroup.add(exitSign);
  const exitGlow = new THREE.PointLight('#28ff9a', 0, 6, 2);
  exitGlow.position.set(-0.7, 2.4, 0); exitGroup.add(exitGlow);
  const exitLockSprite = labelSprite(labels.lock || '🔒 Locked', { bg: 'rgba(120,20,20,.92)', color: '#fff', size: 40 });
  exitLockSprite.position.set(-0.65, 1.6, 0.75); exitGroup.add(exitLockSprite);
  const mat0 = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.1), std('#24497f', { rough: 0.95 }));
  mat0.rotation.x = -Math.PI / 2; mat0.position.set(-0.9, 0.018, 0); mat0.rotation.z = Math.PI / 2; exitGroup.add(mat0);
  frame(tex.load(A('reading-lounge.jpg')), 1.6, 1.1, 3.15, 2.15, -HD + 0.12, 0, '#0f2547'); // 책장 옆 액자

  // 벽시계 (오른쪽 벽 가운데)
  const clockTex = canvasTex(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#f7f9fc'; ctx.beginPath(); ctx.arc(w / 2, h / 2, 116, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0f2547'; ctx.lineWidth = 12; ctx.stroke();
    ctx.strokeStyle = '#0f2547'; ctx.lineWidth = 5;
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92); ctx.lineTo(128 + Math.cos(a) * 106, 128 + Math.sin(a) * 106); ctx.stroke(); }
    ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + 52, 128 - 30); ctx.stroke();
    ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(128, 128); ctx.lineTo(128 + 26, 128 + 74); ctx.stroke();
    ctx.fillStyle = '#f5b942'; ctx.beginPath(); ctx.arc(128, 128, 9, 0, Math.PI * 2); ctx.fill();
  });
  const clockMesh = new THREE.Mesh(new THREE.CircleGeometry(0.34, 32), new THREE.MeshBasicMaterial({ map: clockTex, transparent: true }));
  clockMesh.rotation.y = -Math.PI / 2; clockMesh.position.set(HW - 0.13, 3.3, 2.7); group.add(clockMesh);

  // 공기 중 빛 입자 (먼지)
  const dustCount = 80;
  const dustGeo = new THREE.BufferGeometry();
  const dPos = new Float32Array(dustCount * 3);
  const dMeta = [];
  for (let i = 0; i < dustCount; i++) {
    dMeta.push({ x: -HW + 0.8 + Math.random() * 6.5, y: 0.7 + Math.random() * 2.7, z: -3.2 + Math.random() * 7.2, ph: Math.random() * 6.28, sp: 0.15 + Math.random() * 0.25 });
    dPos[i * 3] = dMeta[i].x; dPos[i * 3 + 1] = dMeta[i].y; dPos[i * 3 + 2] = dMeta[i].z;
  }
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dustMat = new THREE.PointsMaterial({ color: '#fff4d6', size: 0.045, transparent: true, opacity: 0.72, depthWrite: false, blending: THREE.AdditiveBlending });
  const dust = new THREE.Points(dustGeo, dustMat); group.add(dust);
  updaters.push((dt, t) => {
    const arr = dustGeo.attributes.position.array;
    for (let i = 0; i < dustCount; i++) {
      const m = dMeta[i];
      arr[i * 3 + 1] = m.y + Math.sin(t * m.sp + m.ph) * 0.35;
      arr[i * 3] = m.x + Math.cos(t * m.sp * 0.7 + m.ph) * 0.25;
    }
    dustGeo.attributes.position.needsUpdate = true;
  });

  // ---------- 출구 상태 ----------
  let exitOpen = false;
  let doorAngle = 0;
  function setExitOpen(open) {
    exitOpen = open;
    exitLockSprite.visible = !open;
    exitGlow.intensity = open ? 24 : 0;
    exitSign.material.color.set(open ? '#ffffff' : '#8a9bb0');
  }
  updaters.push((dt) => {
    const targetAngle = exitOpen ? -1.15 : 0;
    doorAngle += (targetAngle - doorAngle) * Math.min(1, dt * 3.4);
    doorPivot.rotation.y = doorAngle;
  });

  // ---------- 정밀 이동 좌표(spots) · 장애물(obstacles) 등록 ----------
  const standSpots = [
    { id: 'board', kind: 'stand', x: -5.0, z: -5.35, y: 0, faceYaw: Math.PI, label: 'Whiteboard', emoji: '📋' },
    { id: 'teacher_desk', kind: 'stand', x: -6.0, z: -2.6, y: 0, faceYaw: -Math.PI / 2, label: "Teacher's desk", emoji: '🧑‍🏫' },
    { id: 'bookshelf', kind: 'stand', x: 4.1, z: -5.35, y: 0, faceYaw: Math.PI, label: 'Bookshelf', emoji: '📚' },
    { id: 'door', kind: 'stand', x: 6.35, z: -4.95, y: 0, faceYaw: Math.PI, label: 'Exit door', emoji: '🚪' },
    { id: 'reception', kind: 'stand', x: -0.5, z: -4.2, y: 0, faceYaw: Math.PI, label: 'Reception', emoji: '🏫' },
    { id: 'cafe', kind: 'stand', x: 5.85, z: -0.55, y: 0, faceYaw: Math.PI / 2, label: 'Café counter', emoji: '☕' },
    { id: 'airport', kind: 'stand', x: 5.6, z: 4.0, y: 0, faceYaw: 0.52, label: 'Check-in', emoji: '✈️' },
    { id: 'booth', kind: 'stand', x: -3.9, z: 4.4, y: 0, faceYaw: -1.38, label: 'Speaking Booth', emoji: '🎤' },
    { id: 'window', kind: 'stand', x: -5.85, z: -0.4, y: 0, faceYaw: -Math.PI / 2, label: 'Window', emoji: '🪟' },
  ];
  const spots = [...chairSpots, ...windowSeats, ...standSpots];
  const obstacles = [
    ...deskObstacles,
    // 리셉션 데스크
    { x: -2.2, z: -5.42, r: 0.8 }, { x: -0.5, z: -5.42, r: 0.85 }, { x: 1.2, z: -5.42, r: 0.8 },
    // 책장 · 카페 카운터 · 카페 테이블
    { x: 4.1, z: -6.2, r: 0.8 },
    { x: 7.1, z: -2.5, r: 0.9 }, { x: 7.1, z: -1.35, r: 0.9 }, { x: 7.1, z: -0.2, r: 0.9 },
    { x: 5.25, z: -2.45, r: 0.7 },
    // 체크인 카운터 · 수하물 · 스탠치온
    { x: 6.4, z: 5.55, r: 1.05 }, { x: 5.2, z: 4.85, r: 0.55 }, { x: 4.0, z: 4.3, r: 0.5 },
    // 스피킹 부스 · 화분
    { x: -6.25, z: 4.85, r: 1.3 }, { x: -3.55, z: 5.95, r: 0.5 },
    // 교사 책상 · 화분
    { x: -6.95, z: -2.6, r: 0.62 }, { x: -7.3, z: -5.2, r: 0.55 },
    // 교실 유리 파티션 (z = 1.62, x -7.15 .. -2.05) — 오른쪽 끝 통로로만 드나듬
    { barrier: true, x1: -7.15, x2: -2.05, z: 1.62, pad: 0.25, portal: { x: -1.4, z: 1.62 } },
  ];
  const walkBounds = { minX: -7.4, maxX: 7.4, minZ: -5.9, maxZ: 6.0 };

  return {
    group, updaters, setExitOpen, isExitOpen: () => exitOpen,
    exitPosition: new THREE.Vector3(6.35, 0, -HD + 1.5),
    center: new THREE.Vector3(0, 0, 0),
    bounds: { W, D, H },
    spots, obstacles, walkBounds,
    update(dt, t) { updaters.forEach((fn) => fn(dt, t)); },
  };
}
