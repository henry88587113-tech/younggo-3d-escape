// 영고학원 3D — 🎮 공간 3D 무대 공통 엔진 (아바타 · 걷기 · 360° 시선 · 바닥 화살표 · 자리 표시)
// · zone.js(방송국·도서관·PC방·갤러리·토크)와 escape.js(방탈출)가 함께 씁니다.
// · 공통 표준: 360° 드래그(attachOrbit) · 좌하단 작은 패드(sal-pad) · 🔄 카메라 리셋 · 바닥 노란 화살표 + 자리 비콘
import { createEngine, makeTextureLoader, attachOrbit, THREE, canvasTex, labelSprite } from '../three/engine.js';
import { createAvatar } from '../three/avatar.js';
import * as sfx from './sfx.js';

const MOVE_KEYS = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
const AV_R = 0.27;
const SPEED = 3.1;
const PAD_DIRS = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };

export function createZoneStage({
  canvasWrap, stageEl, buildRoom, space, padEl, camResetEl,
  signs = [], start = null, avatarShirt = '#e2624a',
  onTick = null, onFloorTap = null,
}) {
  const engine = createEngine(canvasWrap);
  const tex = makeTextureLoader();
  const [bgc, fogNear, fogFar] = space.fog || [space.bg, 24, 54];
  engine.scene.background = new THREE.Color(space.bg || bgc);
  if (engine.scene.fog) { engine.scene.fog.color.set(bgc); engine.scene.fog.near = fogNear; engine.scene.fog.far = fogFar; }
  const world = buildRoom(engine.scene, { tex, labels: signs.reduce((o, s) => { if (s.label) o[s.id] = s.label; return o; }, {}) });
  const avatar = createAvatar({ shirt: avatarShirt });
  engine.scene.add(avatar.root);
  const S0 = start || space.start || { x: 0, z: 4, rot: Math.PI };
  avatar.root.position.set(S0.x, 0, S0.z);
  avatar.root.rotation.y = S0.rot ?? Math.PI;

  const isSmall = window.innerWidth <= 720;
  engine.camera.fov = isSmall ? 58 : 52;
  engine.camera.updateProjectionMatrix();
  const orbit = attachOrbit(engine.camera, engine.renderer.domElement, {
    target: new THREE.Vector3(S0.x, 1.0, S0.z),
    startTheta: 0.04, startPolar: isSmall ? 0.94 : 0.86,
    startDist: isSmall ? 11.2 : 9.6, minDist: 5.5, maxDist: 15, minPolar: 0.35, maxPolar: 1.25,
    onTap: (e, st) => { try { handleCanvasTap(e, st); } catch (_) {} },
  });
  const CAM_HOME = { theta: orbit.state.theta, phi: orbit.state.phi, dist: orbit.state.dist };
  camResetEl?.addEventListener('click', () => {
    orbit.state.theta = CAM_HOME.theta; orbit.state.phi = CAM_HOME.phi; orbit.state.dist = CAM_HOME.dist; orbit.apply();
    try { sfx.sfxTap(); } catch (_) {}
  });

  // ---------- 충돌 ----------
  const boxes = world.boxes || [];
  const OBST = world.obstacles || [];
  const wb = world.walkBounds;
  function resolveCollision(x, z) {
    for (let iter = 0; iter < 3; iter++) {
      let hit = false;
      for (let bi = 0; bi < boxes.length; bi++) {
        const b = boxes[bi];
        const cx = Math.max(b.x1, Math.min(x, b.x2));
        const cz = Math.max(b.z1, Math.min(z, b.z2));
        const dx = x - cx, dz = z - cz; const d2 = dx * dx + dz * dz;
        if (d2 < AV_R * AV_R) {
          hit = true;
          if (d2 > 1e-9) { const d = Math.sqrt(d2); x = cx + (dx / d) * AV_R; z = cz + (dz / d) * AV_R; }
          else {
            const pl = x - b.x1 + AV_R, pr = b.x2 - x + AV_R, pt = z - b.z1 + AV_R, pb = b.z2 - z + AV_R;
            const m = Math.min(pl, pr, pt, pb);
            if (m === pl) x = b.x1 - AV_R; else if (m === pr) x = b.x2 + AV_R; else if (m === pt) z = b.z1 - AV_R; else z = b.z2 + AV_R;
          }
        }
      }
      for (let oi = 0; oi < OBST.length; oi++) {
        const o = OBST[oi]; const dx = x - o.x, dz = z - o.z; const rr = o.r + AV_R; const d2 = dx * dx + dz * dz;
        if (d2 < rr * rr) { hit = true; const d = Math.sqrt(d2) || 0.001; x = o.x + (dx / d) * rr; z = o.z + (dz / d) * rr; }
      }
      if (!hit) break;
    }
    x = Math.max(wb.minX, Math.min(wb.maxX, x));
    z = Math.max(wb.minZ, Math.min(wb.maxZ, z));
    return { x, z };
  }

  // ---------- 이동 상태 ----------
  const move = { keys: new Set(), pad: { x: 0, y: 0, active: false }, moving: false, lastTs: 0 };
  const walker = { queue: [], type: null, onDone: null };
  let padHold = null; let cancelled = false;
  function stopWalker() { walker.queue = []; walker.type = null; walker.onDone = null; }
  function walkTo(x, z, { type = 'tap', onDone = null, pts = null } = {}) {
    if (pts && pts.length) { walker.queue = pts.map((p) => ({ x: p.x, z: p.z })); }
    else walker.queue = [{ x, z }];
    walker.type = walker.queue.length ? type : null;
    walker.onDone = onDone;
    if (!walker.queue.length && onDone) onDone();
  }
  function camBasis() {
    const cam = engine.camera, tgt = orbit.state.target;
    let fx = tgt.x - cam.position.x, fz = tgt.z - cam.position.z;
    const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    return { fx, fz, rx: -fz, rz: fx };
  }
  function stepMove(wx, wz, step, rdt) {
    const p0 = avatar.root.position; const l = Math.hypot(wx, wz) || 1;
    const nx = p0.x + (wx / l) * step, nz = p0.z + (wz / l) * step;
    const p = resolveCollision(nx, nz);
    p0.x = p.x; p0.z = p.z;
    avatar.faceDir(Math.atan2(wx, wz), rdt);
    avatar.setWalking(true);
    move.moving = true;
  }
  function updateMove(dt) {
    if (cancelled) return;
    const nowTs = performance.now();
    const rdt = move.lastTs ? Math.min(0.3, (nowTs - move.lastTs) / 1000) : dt;
    move.lastTs = nowTs;
    const k = move.keys; let ix = 0, iz = 0;
    if (k.has('KeyW') || k.has('ArrowUp')) iz += 1;
    if (k.has('KeyS') || k.has('ArrowDown')) iz -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) ix += 1;
    if (k.has('KeyA') || k.has('ArrowLeft')) ix -= 1;
    if (move.pad.active) { ix += move.pad.x; iz += move.pad.y; }
    let moved = false;
    if (ix !== 0 || iz !== 0) {
      if (walker.type) stopWalker();
      const b = camBasis(); const wx = b.rx * ix + b.fx * iz, wz = b.rz * ix + b.fz * iz;
      stepMove(wx, wz, SPEED * rdt, rdt); moved = true;
    } else if (walker.queue.length) {
      const wp = walker.queue[0]; const p0 = avatar.root.position;
      const dx = wp.x - p0.x, dz = wp.z - p0.z; const d = Math.hypot(dx, dz);
      const sp = (walker.type === 'auto' ? 3.4 : 3.2) * rdt;
      if (d <= Math.max(0.05, sp)) {
        const p = resolveCollision(wp.x, wp.z); p0.x = p.x; p0.z = p.z;
        walker.queue.shift(); moved = true;
        if (!walker.queue.length) { const cb = walker.onDone; walker.type = null; walker.onDone = null; if (cb) cb(); }
      } else { stepMove(dx / d, dz / d, sp, rdt); moved = true; }
    }
    if (!moved && move.moving) { move.moving = false; if (!avatar.moveActive) avatar.setWalking(false); }
  }
  function isTypingTarget(elm) {
    if (!elm) return false; const tag = (elm.tagName || '').toLowerCase();
    return tag === 'input' || tag === 'textarea' || tag === 'select' || elm.isContentEditable;
  }
  function onKeyDown(e) {
    if (cancelled || e.ctrlKey || e.metaKey || e.altKey) return;
    if (isTypingTarget(e.target)) return;
    if (!MOVE_KEYS.has(e.code)) return;
    move.keys.add(e.code); if (e.code.startsWith('Arrow')) e.preventDefault();
  }
  function onKeyUp(e) { move.keys.delete(e.code); }
  function releasePad() {
    move.pad.active = false; move.pad.x = 0; move.pad.y = 0;
    padEl?.querySelectorAll('.sal-padbtn.active').forEach((b) => b.classList.remove('active'));
    padHold = null;
  }
  function onBlur() { move.keys.clear(); releasePad(); }
  window.addEventListener('keydown', onKeyDown, true);
  window.addEventListener('keyup', onKeyUp, true);
  window.addEventListener('blur', onBlur);
  padEl?.querySelectorAll('.sal-padbtn').forEach((btn) => {
    const dir = btn.dataset.dir;
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault(); try { sfx.sfxTap(); } catch (_) {}
      if (dir === 'stop') { stopWalker(); releasePad(); btn.classList.add('active'); setTimeout(() => btn.classList.remove('active'), 150); move.keys.clear(); return; }
      const v = PAD_DIRS[dir]; if (!v) return;
      if (walker.type) stopWalker();
      move.pad.x = v[0]; move.pad.y = v[1]; move.pad.active = true; padHold = { dir }; btn.classList.add('active');
      try { btn.setPointerCapture && btn.setPointerCapture(e.pointerId); } catch (_) {}
    });
    const end = () => { btn.classList.remove('active'); if (!padHold || padHold.dir !== dir) return; padHold = null; move.pad.active = false; move.pad.x = 0; move.pad.y = 0; };
    btn.addEventListener('pointerup', end); btn.addEventListener('pointercancel', end); btn.addEventListener('lostpointercapture', end);
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // ---------- 바닥 탭 → 그 자리까지 직선 걷기 ----------
  const raycaster = new THREE.Raycaster();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const canvasEl = engine.renderer.domElement;
  function handleCanvasTap(e) {
    if (e.button != null && e.button !== 0) return;
    const rect = canvasEl.getBoundingClientRect(); if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(new THREE.Vector2(nx, ny), engine.camera);
    const pt = new THREE.Vector3(); if (!raycaster.ray.intersectPlane(floorPlane, pt)) return;
    const tx = Math.max(wb.minX, Math.min(wb.maxX, pt.x)), tz = Math.max(wb.minZ, Math.min(wb.maxZ, pt.z));
    if (onFloorTap) { onFloorTap(tx, tz); return; }
    walkTo(tx, tz, { type: 'tap' });
  }

  // ---------- 바닥 화살표 + 목적지 비콘 ----------
  const navArrow = (() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0.34); shape.lineTo(-0.26, 0.02); shape.lineTo(-0.1, 0.02); shape.lineTo(-0.1, -0.24); shape.lineTo(0.1, -0.24); shape.lineTo(0.1, 0.02); shape.lineTo(0.26, 0.02); shape.closePath();
    const geo = new THREE.ShapeGeometry(shape); geo.rotateX(Math.PI / 2);
    const arrows = [];
    for (let i = 0; i < 40; i++) {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ffd24a', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
      m.position.y = 0.04; m.renderOrder = 18; m.visible = false; engine.scene.add(m); arrows.push(m);
    }
    const beacon = new THREE.Group();
    const ringMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.66, 40), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.045; ring.renderOrder = 20; beacon.add(ring);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.48, 36), new THREE.MeshBasicMaterial({ color: '#ffcf3a', transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.036; disc.renderOrder = 19; beacon.add(disc);
    const pin = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(128, 128, (ctx, w) => {
      ctx.clearRect(0, 0, w, w); const cx = w / 2;
      ctx.fillStyle = '#ffcf3a'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(cx, 48, 32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 24, 70); ctx.lineTo(cx, 114); ctx.lineTo(cx + 24, 70); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a2a08'; ctx.font = '900 44px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('⬇', cx, 48);
    }), transparent: true, depthWrite: false }));
    pin.scale.set(0.62, 0.62, 1); pin.position.y = 1.75; beacon.add(pin);
    beacon.visible = false; engine.scene.add(beacon);
    return { arrows, beacon, ring, ringMat, pin, visibleCount: 0 };
  })();

  let navTarget = null; // {x,z,color}
  function setNavTarget(x, z, { visible = true, color = '#ffd24a' } = {}) {
    navTarget = visible ? { x, z, color } : null;
    if (!navTarget) { navArrow.beacon.visible = false; navArrow.arrows.forEach((a) => { a.visible = false; }); navArrow.visibleCount = 0; }
  }
  function updateNav(time) {
    if (!navTarget) return;
    const p0 = avatar.root.position;
    navArrow.beacon.visible = true;
    navArrow.beacon.position.set(navTarget.x, 0, navTarget.z);
    const pulse = 1 + Math.sin(time * 3.4) * 0.08;
    navArrow.ring.scale.setScalar(pulse);
    navArrow.ringMat.opacity = 0.72 + Math.sin(time * 3.4) * 0.18;
    navArrow.ringMat.color.set(navTarget.color || '#ffd23f');
    navArrow.pin.position.y = 1.7 + Math.abs(Math.sin(time * 2.6)) * 0.24;
    const dx = navTarget.x - p0.x, dz = navTarget.z - p0.z; const dist = Math.hypot(dx, dz);
    if (dist < 1.0) { navArrow.arrows.forEach((a) => { a.visible = false; }); navArrow.visibleCount = 0; return; }
    const ux = dx / dist, uz = dz / dist;
    let ci = 0; let at = 0.85;
    while (at < dist - 0.35 && ci < navArrow.arrows.length) {
      const ar = navArrow.arrows[ci++]; ar.visible = true;
      ar.position.set(p0.x + ux * at, 0.04, p0.z + uz * at);
      ar.rotation.y = Math.atan2(ux, uz);
      ar.material.color.set(navTarget.color || '#ffd24a');
      ar.material.opacity = 0.62 + Math.sin(time * 5 - at * 1.6) * 0.24;
      ar.scale.setScalar(0.92 + Math.sin(time * 4 - at * 1.6) * 0.08);
      at += 0.92;
    }
    for (let i = ci; i < navArrow.arrows.length; i++) navArrow.arrows[i].visible = false;
    navArrow.visibleCount = ci;
  }

  // ---------- 자리 표시 (바닥 링 + 이름 간판) ----------
  const stationMarks = new Map();
  (space.stations || []).forEach((st) => {
    const ringMat = new THREE.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.7, 36), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.set(st.x, 0.042, st.z); ring.renderOrder = 17; engine.scene.add(ring);
    const sp = labelSprite(`${st.emoji || '📍'} ${st.label || ''}`.trim(), { size: 40, bg: 'rgba(20,14,8,.82)', color: '#fff7e0', border: 'rgba(255,215,120,.85)' });
    sp.position.set(st.x, 2.5, st.z - 0.85); engine.scene.add(sp);
    stationMarks.set(st.id, { ring, ringMat, sp, st });
  });
  function setStationState(id, state) {
    const m = stationMarks.get(id); if (!m) return;
    const c = state === 'done' ? '#3cff9c' : state === 'active' ? '#ffd23f' : '#8fb8d8';
    m.ringMat.color.set(c); m.ringMat.opacity = state === 'active' ? 0.95 : state === 'done' ? 0.7 : 0.5;
    m.sp.material.opacity = state === 'done' ? 0.55 : 1;
    m.ring.scale.setScalar(state === 'active' ? 1.08 : 1.0);
  }
  function setStationVisible(id, on) { const m = stationMarks.get(id); if (!m) return; m.ring.visible = on; m.sp.visible = on; }

  // ---------- 메인 루프 ----------
  let tAcc = 0;
  engine.onUpdate((dt, time) => {
    if (cancelled) return;
    updateMove(dt);
    avatar.update(dt, time);
    world.update?.(dt, time);
    const tgt = orbit.state.target; const p0 = avatar.root.position;
    const want = new THREE.Vector3(Math.max(-6.9, Math.min(6.9, p0.x)), 1.0, Math.max(-5.0, Math.min(5.0, p0.z)));
    tgt.lerp(want, Math.min(1, dt * 2.4));
    orbit.apply();
    const cam = engine.camera;
    cam.position.x = Math.max(-7.5, Math.min(7.5, cam.position.x));
    cam.position.z = Math.max(-5.5, Math.min(5.5, cam.position.z));
    cam.position.y = Math.max(2.2, Math.min(9.2, cam.position.y));
    cam.lookAt(tgt);
    updateNav(time);
    tAcc += dt;
    if (onTick) { try { onTick(dt, time, tAcc); } catch (e) { console.warn('[zone tick]', e); } }
  });

  function dispose() {
    if (cancelled) return;
    cancelled = true; stopWalker(); move.keys.clear(); releasePad();
    window.removeEventListener('keydown', onKeyDown, true);
    window.removeEventListener('keyup', onKeyUp, true);
    window.removeEventListener('blur', onBlur);
    try { orbit.dispose(); } catch (_) {}
    try { engine.dispose(); } catch (_) {}
    try { tex.disposeAll(); } catch (_) {}
  }
  setTimeout(() => { if (!cancelled && engine.fps && engine.fps < 24) { try { engine.setLowQuality?.(true); } catch (_) {} } }, 3000);

  return {
    engine, world, avatar, orbit, tex,
    get pos() { return avatar.root.position; },
    get moving() { return walker.type !== null; },
    get walking() { return walker.type; },
    walkTo, stopWalker, setNavTarget, setStationState, setStationVisible,
    teleport(x, z) { avatar.root.position.set(x, 0, z); },
    setOverhead(on) { const cam = engine.camera; if (on) { cam.position.set(0, 13.5, 9.6); cam.lookAt(0, 0, 0); } },
    dispose,
  };
}
