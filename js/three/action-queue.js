// 말문클릭 3D — 사람처럼 정밀한 목표물 좌표 기반 이동 + 연속 행동 체인 실행기 (0원 규칙 기반)
// · spots: 실제 3D 가구/오브젝트 좌표 { id, kind:'seat'|'stand', x, z, seatY, faceYaw, label, emoji }
// · 걷기: 장애물(테이블·카운터·화분)을 피해 돌아가고, 이동 방향으로 부드럽게 회전 + 팔다리 스윙
// · 연속 동작: stand → walk → face → sit / anim / speak / wave ... 를 순서대로 실행

export const ANGLE_EPS = 0.02;

export function angleDiff(from, to) {
  let d = ((to - from + Math.PI) % (Math.PI * 2)) - Math.PI;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function pointSegDist(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const L2 = dx * dx + dz * dz;
  if (L2 < 1e-8) return Math.hypot(px - ax, pz - az);
  let u = ((px - ax) * dx + (pz - az) * dz) / L2;
  u = Math.max(0, Math.min(1, u));
  return Math.hypot(px - (ax + dx * u), pz - (az + dz * u));
}

function segCrossesBarrier(ax, az, bx, bz, bar) {
  const z1 = az - bar.z, z2 = bz - bar.z;
  if ((z1 > 0 && z2 > 0) || (z1 < 0 && z2 < 0)) return false;
  if (Math.abs(z1 - z2) < 1e-6) return false;
  const u = z1 / (z1 - z2);
  if (u < -0.001 || u > 1.001) return false;
  const x = ax + (bx - ax) * u;
  return x > bar.x1 - (bar.pad || 0.2) && x < bar.x2 + (bar.pad || 0.2);
}

function firstBlocking(a, b, obstacles) {
  for (const o of obstacles) {
    if (o.barrier) {
      if (segCrossesBarrier(a.x, a.z, b.x, b.z, o)) return o;
      continue;
    }
    const db = Math.hypot(b.x - o.x, b.z - o.z);
    if (db < o.r + 0.12) continue;          // 목적지가 장애물 앞/안이면 막지 않음
    const da = Math.hypot(a.x - o.x, a.z - o.z);
    if (da < o.r - 0.02) continue;          // 시작점이 이미 장애물 안이면 빼내기 허용
    if (pointSegDist(o.x, o.z, a.x, a.z, b.x, b.z) < o.r + 0.26) return o;
  }
  return null;
}

function detourPoint(a, b, o) {
  const R = o.r + 0.5;
  const dx = b.x - a.x, dz = b.z - a.z;
  const L = Math.hypot(dx, dz) || 1;
  const px = -dz / L, pz = dx / L;          // 수직 방향
  const c1 = { x: o.x + px * R, z: o.z + pz * R };
  const c2 = { x: o.x - px * R, z: o.z - pz * R };
  const score = (c) => Math.hypot(c.x - a.x, c.z - a.z) + Math.hypot(b.x - c.x, b.z - c.z);
  return score(c1) <= score(c2) ? c1 : c2;
}

// from → target 까지 장애물을 피해가는 경유지 목록 (마지막 점이 목적지)
// 1) 직선이 막히지 않으면 곷바로. 2) 막히면 0.25m 격자 A*로 빙 돌아가고, 시선 단순화로 경유지를 최소화.
export function planRoute(from, target, obstacles = [], bounds = null) {
  const clampPt = (p) => bounds ? {
    x: Math.max(bounds.minX, Math.min(bounds.maxX, p.x)),
    z: Math.max(bounds.minZ, Math.min(bounds.maxZ, p.z)),
  } : p;
  const dest = clampPt({ x: target.x, z: target.z });
  const start = { x: from.x, z: from.z };
  if (Math.hypot(dest.x - start.x, dest.z - start.z) < 0.03) return [dest];
  if (!firstBlocking(start, dest, obstacles)) return [dest];
  const b = bounds ? { minX: bounds.minX, maxX: bounds.maxX, minZ: bounds.minZ, maxZ: bounds.maxZ } : {
    minX: Math.min(start.x, dest.x) - 2, maxX: Math.max(start.x, dest.x) + 2,
    minZ: Math.min(start.z, dest.z) - 2, maxZ: Math.max(start.z, dest.z) + 2,
  };
  const RES = 0.25;
  const nx = Math.max(2, Math.round((b.maxX - b.minX) / RES) + 1);
  const nz = Math.max(2, Math.round((b.maxZ - b.minZ) / RES) + 1);
  const cxi = (x) => Math.max(0, Math.min(nx - 1, Math.round((x - b.minX) / RES)));
  const czi = (z) => Math.max(0, Math.min(nz - 1, Math.round((z - b.minZ) / RES)));
  const px = (ix) => b.minX + ix * RES;
  const pz = (iz) => b.minZ + iz * RES;
  const AGENT = 0.16;
  const cellBlocked = (x, z) => {
    if (Math.hypot(x - dest.x, z - dest.z) < 0.42) return false;
    if (Math.hypot(x - start.x, z - start.z) < 0.38) return false;
    for (const o of obstacles) {
      if (o.barrier) {
        if (z > o.z - 0.15 && z < o.z + 0.15 && x > o.x1 - (o.pad ?? 0.2) && x < o.x2 + (o.pad ?? 0.2)) {
          if (o.portal && Math.abs(x - o.portal.x) < 0.45) continue;
          return true;
        }
        continue;
      }
      if (Math.hypot(x - o.x, z - o.z) < o.r + AGENT) return true;
    }
    return false;
  };
  const blocked = new Uint8Array(nx * nz);
  for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) blocked[iz * nx + ix] = cellBlocked(px(ix), pz(iz)) ? 1 : 0;
  const sI = czi(start.z) * nx + cxi(start.x);
  const gI = czi(dest.z) * nx + cxi(dest.x);
  blocked[sI] = 0; blocked[gI] = 0;
  const gX = cxi(dest.x), gZ = czi(dest.z);
  const N = nx * nz;
  const gScore = new Float32Array(N).fill(Infinity);
  const came = new Int32Array(N).fill(-1);
  const closed = new Uint8Array(N);
  const heap = []; // [f, idx]
  const push = (f, i) => {
    heap.push([f, i]);
    let k = heap.length - 1;
    while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; }
  };
  const pop = () => {
    const top = heap[0]; const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let k = 0;
      for (;;) {
        let l = k * 2 + 1, r = l + 1, m = k;
        if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
        if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
        if (m === k) break;
        [heap[m], heap[k]] = [heap[k], heap[m]]; k = m;
      }
    }
    return top;
  };
  const hfn = (ix, iz) => Math.hypot(ix - gX, iz - gZ);
  gScore[sI] = 0;
  push(hfn(sI % nx, Math.floor(sI / nx)), sI);
  let found = false;
  while (heap.length) {
    const [, cur] = pop();
    if (closed[cur]) continue;
    closed[cur] = 1;
    if (cur === gI) { found = true; break; }
    const cx0 = cur % nx, cz0 = Math.floor(cur / nx);
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dz) continue;
      const nx2 = cx0 + dx, nz2 = cz0 + dz;
      if (nx2 < 0 || nz2 < 0 || nx2 >= nx || nz2 >= nz) continue;
      const ni = nz2 * nx + nx2;
      if (blocked[ni] || closed[ni]) continue;
      if (dx && dz && (blocked[cz0 * nx + nx2] || blocked[nz2 * nx + cx0])) continue; // 모서리 끼기 방지
      const stepCost = (dx && dz) ? 1.4142 : 1;
      const ng = gScore[cur] + stepCost;
      if (ng < gScore[ni]) { gScore[ni] = ng; came[ni] = cur; push(ng + hfn(nx2, nz2), ni); }
    }
  }
  if (!found) {
    // A* 실패 시 기존 원형 우회 방식으로 폴백
    const pts = [];
    let cur = { x: start.x, z: start.z };
    let guard = 0;
    while (guard++ < 5) {
      const block = firstBlocking(cur, dest, obstacles);
      if (!block) break;
      const wp = block.barrier ? clampPt({ ...block.portal }) : clampPt(detourPoint(cur, dest, block));
      if (Math.hypot(wp.x - cur.x, wp.z - cur.z) < 0.06) break;
      pts.push({ x: wp.x, z: wp.z });
      cur = { x: wp.x, z: wp.z };
    }
    pts.push(dest);
    return pts;
  }
  // 경로 복원
  const raw = [];
  for (let i = gI; i !== -1; i = came[i]) raw.push({ x: px(i % nx), z: pz(Math.floor(i / nx)) });
  raw.reverse();
  raw[0] = { x: start.x, z: start.z };
  raw[raw.length - 1] = { x: dest.x, z: dest.z };
  // 시선 단순화 (직선 구간은 샘플로 안전 확인)
  const segClear = (a, c) => {
    const d = Math.hypot(c.x - a.x, c.z - a.z);
    const n = Math.max(2, Math.ceil(d / 0.1));
    for (let k = 1; k < n; k++) {
      const u = k / n;
      const x = a.x + (c.x - a.x) * u, z = a.z + (c.z - a.z) * u;
      if (cellBlocked(x, z)) return false;
    }
    return true;
  };
  const out = [{ x: start.x, z: start.z }];
  let i0 = 0;
  while (i0 < raw.length - 1) {
    let j = raw.length - 1;
    while (j > i0 + 1 && !segClear(raw[i0], raw[j])) j--;
    out.push(raw[j]);
    i0 = j;
  }
  out.shift();
  return out;
}

export function createActionRunner({ avatar, engine, spots = [], obstacles = [], bounds = { minX: -7, maxX: 7, minZ: -5.5, maxZ: 5.5 }, onBubble = () => {}, onSpeak = () => {}, onStep = () => {}, speed = 2.05 }) {
  const byId = new Map(spots.map((s) => [s.id, s]));
  const st = {
    token: 0, busy: false, stepIndex: -1, total: 0, current: null, lastSteps: [],
    walk: null, rotate: null, glide: null, timer: null, lastRoute: null,
    lastSeat: null, lastSeatId: null, completed: 0,
    holdResolve: null,
  };

  const clamp = (x, z) => ({
    x: Math.max(bounds.minX, Math.min(bounds.maxX, x)),
    z: Math.max(bounds.minZ, Math.min(bounds.maxZ, z)),
  });

  function getSpot(id) { return byId.get(id) || null; }
  function spotsOfKind(kind) { return spots.filter((s) => s.kind === kind); }

  function approachPoint(seat) {
    const f = seat.faceYaw ?? 0;
    const d = seat.approachDist ?? 0.42;
    return clamp(seat.x - Math.sin(f) * d, seat.z - Math.cos(f) * d);
  }

  // 가장 가까운 의자 (near: 특정 좌표/스팟 id 근처에서 고르기 — 'window'면 창가 좌석 우선)
  function nearestSeat(from = null, near = null) {
    const seats = spotsOfKind('seat');
    if (!seats.length) return null;
    const p = from || avatar.root.position;
    if (near) {
      const c = typeof near === 'string' ? byId.get(near) : near;
      if (c) {
        let pool = seats;
        if (near === 'window') {
          const tagged = seats.filter((s) => s.tag === 'window');
          if (tagged.length) pool = tagged;
        }
        return [...pool].sort((a, b) => Math.hypot(a.x - c.x, a.z - c.z) - Math.hypot(b.x - c.x, b.z - c.z))[0];
      }
    }
    return [...seats].sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
  }

  // ---------- 걷기 ----------
  function walkToPoint(x, z, my) {
    return new Promise((resolve) => {
      avatar.cancelMove();
      const route = planRoute(avatar.root.position, { x, z }, obstacles, bounds);
      st.lastRoute = route;
      st.walk = { pts: route, i: 0, resolve, my };
    });
  }

  function advanceWalk(rdt) {
    const w = st.walk;
    if (!w) return;
    let step = speed * rdt;
    const pos = avatar.root.position;
    while (step > 0 && w.i < w.pts.length) {
      const p = w.pts[w.i];
      const dx = p.x - pos.x, dz = p.z - pos.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.002) { w.i++; continue; }
      const move = Math.min(d, step);
      const c = clamp(pos.x + (dx / d) * move, pos.z + (dz / d) * move);
      pos.x = c.x; pos.z = c.z; pos.y = 0;
      avatar.faceDir(Math.atan2(dx, dz), Math.min(0.3, rdt));
      avatar.setWalking(true);
      step -= move;
      if (move >= d - 0.002) w.i++;
    }
    if (w.i >= w.pts.length) {
      st.walk = null;
      avatar.setWalking(false);
      w.resolve && w.resolve(true);
    }
  }

  // ---------- 회전 ----------
  function rotateTo(yaw, my, dur = 0.42) {
    return new Promise((resolve) => {
      avatar.clearFace && avatar.clearFace();
      st.rotate = { from: avatar.root.rotation.y, to: yaw, t: 0, dur, resolve, my };
    });
  }
  function advanceRotate(rdt) {
    const r = st.rotate;
    if (!r) return;
    r.t += rdt;
    const k = Math.min(1, r.t / r.dur);
    const e = k * k * (3 - 2 * k);
    const v = r.from + angleDiff(r.from, r.to) * e;
    avatar.root.rotation.y = Math.atan2(Math.sin(v), Math.cos(v));
    if (k >= 1) { st.rotate = null; r.resolve && r.resolve(true); }
  }

  // ---------- 제자리 미끄러지듯 한 걸음 (의자 좌판으로 앉기 / 일어나서 물러나기) ----------
  function glideTo(x, z, my, dur = 0.36, opt = {}) {
    return new Promise((resolve) => {
      avatar.cancelMove();
      avatar.clearFace && avatar.clearFace();
      st.glide = {
        from: { x: avatar.root.position.x, z: avatar.root.position.z },
        to: clamp(x, z), t: 0, dur, resolve, my,
        faceYaw: opt.faceYaw ?? null, walkAnim: !!opt.walkAnim,
      };
      if (opt.walkAnim) avatar.setWalking(true);
    });
  }
  function advanceGlide(rdt) {
    const g = st.glide;
    if (!g) return;
    g.t += rdt;
    const k = Math.min(1, g.t / g.dur);
    const e = k * k * (3 - 2 * k);
    avatar.root.position.x = g.from.x + (g.to.x - g.from.x) * e;
    avatar.root.position.z = g.from.z + (g.to.z - g.from.z) * e;
    if (g.faceYaw != null) avatar.root.rotation.y = g.faceYaw;
    if (k >= 1) {
      st.glide = null;
      if (g.walkAnim) avatar.setWalking(false);
      g.resolve && g.resolve(true);
    }
  }

  // ---------- 애니메이션 / 대기 ----------
  function playAnim(name, { dur = null } = {}) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        if (st.timer) { clearTimeout(st.timer); st.timer = null; }
        resolve(true);
      };
      avatar.play(name, { onEnd: finish });
      const d = dur ?? (avatar.animDur || 1.6);
      const ms = (d > 0 ? d * 1000 : 1500) + 220;
      st.timer = setTimeout(finish, ms);
    });
  }
  function wait(ms) {
    return new Promise((resolve) => {
      st.timer = setTimeout(() => { st.timer = null; resolve(true); }, ms);
    });
  }
  function sitPose(seatY) {
    return new Promise((resolve) => {
      st.holdResolve = resolve;
      avatar.sit(seatY, {
        onEnd: () => {
          const r = st.holdResolve; st.holdResolve = null;
          r && r(true);
        },
      });
      st.timer = setTimeout(() => {
        const r = st.holdResolve; st.holdResolve = null;
        r && r(true);
      }, 2600);
    });
  }

  // ---------- 개별 스텝 실행 ----------
  async function execStep(step, my) {
    if (!step || my !== st.token) return;
    const type = step.type;
    if (type === 'walk') {
      if (avatar.seated) await doStand(my);
      if (my !== st.token) return;
      const tgt = step.spot ? byId.get(step.spot) : step;
      if (!tgt) return;
      if (step.bubble) onBubble(step.bubble);
      await walkToPoint(tgt.x, tgt.z, my);
      if (my !== st.token) return;
      if (step.face != null) {
        const yaw = typeof step.face === 'number' ? step.face : (byId.get(step.face)?.faceYaw ?? Math.atan2((byId.get(step.face)?.x ?? tgt.x) - avatar.root.position.x, (byId.get(step.face)?.z ?? tgt.z) - avatar.root.position.z));
        await rotateTo(yaw, my);
      }
      return;
    }
    if (type === 'face') {
      let yaw = step.yaw;
      if (step.spot) {
        const sp = byId.get(step.spot);
        if (sp) {
          if (step.useFaceYaw && sp.faceYaw != null) yaw = sp.faceYaw;
          else yaw = Math.atan2(sp.x - avatar.root.position.x, sp.z - avatar.root.position.z);
        }
      }
      if (yaw == null) return;
      if (step.bubble) onBubble(step.bubble);
      await rotateTo(yaw, my, step.dur ?? 0.42);
      return;
    }
    if (type === 'faceCamera') {
      const cam = engine.camera.position;
      await rotateTo(Math.atan2(cam.x - avatar.root.position.x, cam.z - avatar.root.position.z), my, 0.4);
      return;
    }
    if (type === 'sit') {
      const seat = (step.spot && byId.get(step.spot)) || step.seat || nearestSeat(null, step.near || null);
      if (!seat) return;
      if (avatar.seated && st.lastSeatId === seat.id) {
        if (step.bubble) onBubble(step.bubble);
        return;
      }
      if (avatar.seated) { await doStand(my); if (my !== st.token) return; }
      if (step.bubble) onBubble(step.bubble);
      // 1) 의자 뒤(approach)까지 정밀하게 걸어가기
      const appr = approachPoint(seat);
      await walkToPoint(appr.x, appr.z, my);
      if (my !== st.token) return;
      // 2) 테이블/정면 방향으로 회전
      await rotateTo(seat.faceYaw ?? 0, my);
      if (my !== st.token) return;
      // 3) 좌판 중앙으로 한 걸음
      await glideTo(seat.x, seat.z, my, 0.34);
      if (my !== st.token) return;
      avatar.root.rotation.y = seat.faceYaw ?? 0;
      st.lastSeat = seat; st.lastSeatId = seat.id;
      // 4) 정확한 좌판 높이로 앉기 (바닥 무릎 꿇기 없음!)
      await sitPose(seat.seatY ?? 0.485);
      return;
    }
    if (type === 'stand') {
      await doStand(my);
      return;
    }
    if (type === 'anim') {
      if (avatar.seated && step.name !== 'sitHold') { await doStand(my); if (my !== st.token) return; }
      if (step.bubble) onBubble(step.bubble);
      if (step.say) onSpeak(step.say);
      if (step.faceCamera) {
        const cam = engine.camera.position;
        await rotateTo(Math.atan2(cam.x - avatar.root.position.x, cam.z - avatar.root.position.z), my, 0.3);
        if (my !== st.token) return;
      }
      await playAnim(step.name, { dur: step.dur ?? null });
      return;
    }
    if (type === 'speak') {
      if (step.bubble) onBubble(step.bubble);
      if (step.text) onSpeak(step.text);
      await wait(step.ms ?? 650);
      return;
    }
    if (type === 'bubble') {
      onBubble(step.text);
      if (step.ms) await wait(step.ms);
      return;
    }
    if (type === 'wait') { await wait(step.ms ?? 400); return; }
    if (type === 'walkDir') {
      // 카메라 기준 상대 방향으로 걷기: vec=[오른쪽, 앞쪽]
      const cam = engine.camera;
      const tgt = engineTarget || { x: 0, z: 0 };
      let fx = tgt.x - cam.position.x, fz = tgt.z - cam.position.z;
      const len = Math.hypot(fx, fz) || 1; fx /= len; fz /= len;
      const rx = -fz, rz = fx;
      const vx = rx * (step.vec?.[0] ?? 0) + fx * (step.vec?.[1] ?? 0);
      const vz = rz * (step.vec?.[0] ?? 0) + fz * (step.vec?.[1] ?? 0);
      const l = Math.hypot(vx, vz) || 1;
      const dist = step.dist ?? 2.2;
      const dest = clamp(avatar.root.position.x + (vx / l) * dist, avatar.root.position.z + (vz / l) * dist);
      if (avatar.seated) await doStand(my);
      if (my !== st.token) return;
      if (step.bubble) onBubble(step.bubble);
      await walkToPoint(dest.x, dest.z, my);
      return;
    }
    if (type === 'call') {
      if (typeof step.fn === 'function') step.fn();
      return;
    }
  }

  let engineTarget = null;
  // 카메라가 바라보는 지점(orbit target) — walkDir 상대 방향 계산용
  function setCameraTarget(v) { engineTarget = v; }

  async function doStand(my) {
    if (avatar.seated) {
      if (st.holdResolve) { const r = st.holdResolve; st.holdResolve = null; r(true); }
      await new Promise((resolve) => {
        avatar.standUp({ onEnd: resolve });
        st.timer = setTimeout(resolve, 1700);
      });
      if (my !== st.token) return;
      const seat = st.lastSeat;
      st.lastSeat = null; st.lastSeatId = null;
      if (seat) {
        const appr = approachPoint(seat);
        if (Math.hypot(appr.x - avatar.root.position.x, appr.z - avatar.root.position.z) > 0.06) {
          await glideTo(appr.x, appr.z, my, 0.4, { faceYaw: seat.faceYaw ?? 0 });
        }
      }
    } else {
      await playAnim('stand', { dur: 1.0 });
    }
  }

  function cancel() {
    st.token++;
    st.busy = false; st.stepIndex = -1; st.current = null;
    for (const key of ['walk', 'rotate', 'glide']) {
      const cur = st[key]; st[key] = null;
      if (cur && cur.resolve) cur.resolve(false);
    }
    if (st.holdResolve) { const r = st.holdResolve; st.holdResolve = null; r(false); }
    if (st.timer) { clearTimeout(st.timer); st.timer = null; }
    avatar.setWalking(false);
  }

  async function run(steps, { onDone = null } = {}) {
    if (!steps || !steps.length) return false;
    cancel();
    const my = ++st.token;
    st.busy = true; st.total = steps.length; st.stepIndex = 0;
    st.lastSteps = steps.map((s) => s.type + (s.spot ? ':' + s.spot : '') + (s.name ? ':' + s.name : '') + (s.place ? ':' + s.place : ''));
    avatar.cancelMove();
    avatar.clearFace && avatar.clearFace();
    try {
      for (let i = 0; i < steps.length; i++) {
        if (my !== st.token) return false;
        st.stepIndex = i; st.current = steps[i];
        try { onStep(steps[i], i, steps.length); } catch (_) {}
        await execStep(steps[i], my);
      }
    } finally {
      if (my === st.token) {
        st.busy = false; st.stepIndex = -1; st.current = null;
        avatar.setWalking(false);
        st.completed++;
        if (onDone) onDone();
        return true;
      }
    }
    return false;
  }

  // ---------- 프레임 업데이트 (실제 경과 시간 기준 → 느린 기기에서도 같은 속도) ----------
  let lastTs = 0;
  function update() {
    const now = performance.now();
    const rdt = lastTs ? Math.min(0.35, (now - lastTs) / 1000) : 0.016;
    lastTs = now;
    if (st.walk) advanceWalk(rdt);
    if (st.rotate) advanceRotate(rdt);
    if (st.glide) advanceGlide(rdt);
  }
  const off = engine.onUpdate(update);

  return {
    run, cancel, update,
    get busy() { return st.busy; },
    get spot() { return st.lastSeatId ? byId.get(st.lastSeatId) : null; },
    get seated() { return !!avatar.seated; },
    get state() { return st; },
    getSpot, spotsOfKind, nearestSeat, approachPoint, planRoute: (t) => planRoute(avatar.root.position, t, obstacles, bounds),
    setCameraTarget,
    describeStep(step) {
      if (!step) return '';
      if (step.spot) { const sp = byId.get(step.spot); if (sp) return `${step.type}:${sp.id}`; }
      return step.type + (step.name ? ':' + step.name : '');
    },
    dispose() { cancel(); if (typeof off === 'function') off(); },
  };
}
