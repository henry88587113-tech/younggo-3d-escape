// 영고학원 3D 영어 방탈출 — 💇 영어 레스토랑 미로 탑다운 맵 렌더러 (플레이어 미니맵 + 16:9 중계화면 공용)
import { MAZE, ZONE_BOUNDS, ZONE_IDS, ZONE_EMOJI, DOORS, DOOR_OPENING, computeWalls, st } from '../data/restaurant.js';

const WALLS = computeWalls();
const W = MAZE.COLS * MAZE.CELL, D = MAZE.ROWS * MAZE.CELL;

// world(x,z) → canvas(cx,cy) 매핑 (4:3 비율 유지 · 가운데 정렬)
function makeMapper(cw, ch, pad) {
  const availW = cw - pad * 2, availH = ch - pad * 2;
  const s = Math.min(availW / W, availH / D);
  const ox = (cw - W * s) / 2, oy = (ch - D * s) / 2;
  return {
    s,
    x: (wx) => ox + (wx + W / 2) * s,
    y: (wz) => oy + (wz + D / 2) * s,
    len: (m) => m * s,
  };
}

// 구역 색 — A 자리 안내(우드) · B 주문(오크) · C 맛·맞춤(세이지) · D 식사(테라코타) · E 계산·포장(슬레이트)
const ZONE_FILL = {
  mini: { A: '#3d2c1c', B: '#3f2a1a', C: '#1f3b2b', D: '#3b241a', E: '#26303a' },
  broadcast: { A: '#3f2d1b', B: '#472e1d', C: '#204030', D: '#3d261c', E: '#2b3540' },
};

export function drawRestaurantMap(canvas, opts = {}) {
  const {
    doorsOpen = [], avatar = null, targetDoor = null, mode = 'mini',
    dpr = 1, showZones = false, pulse = 0, labels = true, now = 0,
  } = opts;
  if (!canvas) return;
  const cw = canvas.clientWidth || 160, ch = canvas.clientHeight || 120;
  const pxW = Math.max(1, Math.round(cw * dpr)), pxH = Math.max(1, Math.round(ch * dpr));
  if (canvas.width !== pxW || canvas.height !== pxH) { canvas.width = pxW; canvas.height = pxH; }
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  const bcast = mode === 'broadcast';
  const pad = bcast ? Math.max(14, cw * 0.03) : 5;
  const M = makeMapper(cw, ch, pad);
  const openSet = doorsOpen instanceof Set ? doorsOpen : new Set(doorsOpen || []);

  // 배경 (미로 전체 판)
  const bx0 = M.x(-W / 2), by0 = M.y(-D / 2), bw = M.len(W), bh = M.len(D);
  ctx.fillStyle = bcast ? '#120d09' : 'rgba(14,10,7,.82)';
  roundRect(ctx, bx0 - 2, by0 - 2, bw + 4, bh + 4, bcast ? 10 : 7); ctx.fill();

  // 구역 바닥
  ZONE_IDS.forEach((z) => {
    const b = ZONE_BOUNDS[z];
    ctx.fillStyle = ZONE_FILL[mode === 'broadcast' ? 'broadcast' : 'mini'][z];
    ctx.fillRect(M.x(b.x1), M.y(b.z1), M.len(b.x2 - b.x1), M.len(b.z2 - b.z1));
  });

  // 구역 이름 (중계화면 · 큰 맵)
  if (showZones && labels) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const fs = Math.max(9, Math.min(15, bw * 0.03));
    ZONE_IDS.forEach((z) => {
      const b = ZONE_BOUNDS[z];
      const cx = M.x((b.x1 + b.x2) / 2), cy = M.y((b.z1 + b.z2) / 2);
      ctx.font = `800 ${fs}px "Noto Sans KR","Apple SD Gothic Neo",system-ui,sans-serif`;
      ctx.fillStyle = 'rgba(255,233,196,.5)';
      const nm = st('zone.' + z).split(' & ')[0].split(' · ')[0];
      const txt = `${ZONE_EMOJI[z]} ${nm}`;
      ctx.fillText(txt, cx, cy + (z === 'C' ? -bh * 0.16 : z === 'E' ? bh * 0.16 : z === 'D' ? bh * 0.12 : 0));
    });
  }

  // 내부 벽
  const wallColor = bcast ? '#e2bd6f' : '#d9b25f';
  ctx.strokeStyle = wallColor; ctx.lineCap = 'round';
  ctx.lineWidth = bcast ? Math.max(3, M.len(0.16)) : Math.max(2, M.len(0.14));
  ctx.beginPath();
  WALLS.vWalls.forEach((w) => { ctx.moveTo(M.x(w.x), M.y(w.z1)); ctx.lineTo(M.x(w.x), M.y(w.z2)); });
  WALLS.hWalls.forEach((w) => { ctx.moveTo(M.x(w.x1), M.y(w.z)); ctx.lineTo(M.x(w.x2), M.y(w.z)); });
  ctx.stroke();

  // 외벽 (EXIT 문 구멍은 비움)
  const ow = bcast ? Math.max(4, M.len(0.24)) : Math.max(2.5, M.len(0.2));
  ctx.lineWidth = ow; ctx.strokeStyle = bcast ? '#f0cf85' : '#e0b96a';
  const ez1 = 3 - DOOR_OPENING / 2, ez2 = 3 + DOOR_OPENING / 2;
  ctx.beginPath();
  // 뒤
  ctx.moveTo(M.x(-W / 2), M.y(-D / 2)); ctx.lineTo(M.x(W / 2), M.y(-D / 2));
  // 왼쪽
  ctx.moveTo(M.x(-W / 2), M.y(-D / 2)); ctx.lineTo(M.x(-W / 2), M.y(D / 2));
  // 앞
  ctx.moveTo(M.x(-W / 2), M.y(D / 2)); ctx.lineTo(M.x(W / 2), M.y(D / 2));
  // 오른쪽 (위 조각 · 아래 조각)
  ctx.moveTo(M.x(W / 2), M.y(-D / 2)); ctx.lineTo(M.x(W / 2), M.y(ez1));
  ctx.moveTo(M.x(W / 2), M.y(ez2)); ctx.lineTo(M.x(W / 2), M.y(D / 2));
  ctx.stroke();

  // 문 5개
  const doorLen = M.len(DOOR_OPENING);
  DOORS.forEach((d) => {
    const open = openSet.has(d.n);
    const isTarget = targetDoor === d.n;
    const cx = M.x(d.doorX), cy = M.y(d.doorZ);
    const thick = bcast ? Math.max(6, M.len(0.34)) : Math.max(4, M.len(0.32));
    ctx.lineCap = 'round';
    // 문 바로가기 펄스 링
    if (isTarget) {
      const pulseK = 0.5 + 0.5 * Math.sin(now * 4.2);
      ctx.strokeStyle = `rgba(255,214,90,${0.5 + pulseK * 0.4})`;
      ctx.lineWidth = bcast ? 3 : 2;
      ctx.beginPath();
      const r = doorLen * (0.85 + pulseK * 0.32);
      ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,214,90,.16)'; ctx.fill();
    }
    // 문 막대 (세로 문 · EXIT 문 모두 z 축 방향 막대)
    ctx.strokeStyle = open ? '#3cff9c' : '#ff7b5c';
    ctx.lineWidth = thick;
    ctx.beginPath();
    ctx.moveTo(cx, cy - doorLen / 2); ctx.lineTo(cx, cy + doorLen / 2); ctx.stroke();
    // 번호 배지
    const badgeR = bcast ? Math.max(9, M.len(0.36)) : Math.max(6.5, M.len(0.32));
    const bxx = d.axis === 'exit' ? cx - badgeR * 1.1 : cx;
    const byy = cy;
    ctx.fillStyle = open ? '#0c7a4b' : '#8c1f15';
    ctx.beginPath(); ctx.arc(bxx, byy, badgeR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = open ? '#b8ffe0' : '#ffd0c4'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `900 ${Math.round(badgeR * 1.15)}px system-ui,sans-serif`;
    ctx.fillText(open ? '✓' : String(d.n), bxx, byy + 0.5);
  });

  // 플레이어 아바타 점 + 시선 화살표
  if (avatar && Number.isFinite(avatar.x) && Number.isFinite(avatar.z)) {
    const ax = M.x(avatar.x), ay = M.y(avatar.z);
    const rDot = bcast ? Math.max(6, M.len(0.3)) : Math.max(3.8, M.len(0.28));
    const glowR = rDot * 3.4;
    const grd = ctx.createRadialGradient(ax, ay, rDot * 0.4, ax, ay, glowR);
    grd.addColorStop(0, 'rgba(255,224,102,.85)');
    grd.addColorStop(0.5, 'rgba(255,190,60,.32)');
    grd.addColorStop(1, 'rgba(255,190,60,0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(ax, ay, glowR, 0, Math.PI * 2); ctx.fill();
    // 시선 화살표 (yaw: atan2(dx,dz) → map x=+sin, y=+cos)
    const yaw = Number(avatar.yaw) || 0;
    const fx = Math.sin(yaw), fy = Math.cos(yaw);
    const tipX = ax + fx * rDot * 2.3, tipY = ay + fy * rDot * 2.3;
    const px = -fy, py = fx;
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(ax - fx * rDot * 0.4 + px * rDot * 0.95, ay - fy * rDot * 0.4 + py * rDot * 0.95);
    ctx.lineTo(ax - fx * rDot * 0.4 - px * rDot * 0.95, ay - fy * rDot * 0.4 - py * rDot * 0.95);
    ctx.closePath(); ctx.fill();
    // 아바타 점
    ctx.fillStyle = '#fff7d6'; ctx.beginPath(); ctx.arc(ax, ay, rDot, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff9a3c'; ctx.lineWidth = bcast ? 3 : 2; ctx.stroke();
  }
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
