// 영고학원 3D 영어 방탈출 — 3D 아바타 (귀여운 2등신 Chibi · 영어 동작을 그대로 따라 하는 TPR 캐릭터)
import { THREE, canvasTex } from './engine.js';

const SKIN = '#f3c9a2';
const HAIR = '#2f2018';
const PANTS = '#3b5fa8';
const SHOE = '#2b2622';

// ---------- 🧸 귀여운 2등신(Chibi) 비율 상수 (2026-12-22 두올링고 업그레이드) ----------
// · 57개 모션 템플릿은 "관절 회전 + hipY"만 바꾸므로, 뼈대 고정 높이만 맞추면 100% 그대로 호환됩니다.
const HIP_Y = 0.56;            // 서 있을 때 허리(hips) 높이 — 짧은 다리 2등신 비율 (발바닥 y=0)
const SIT_DROP = 0.12;         // 앉을 때 내려앉는 높이
const SIT_HIP_OFFSET = 0.085;  // 의자 좌판 위 허리 높이(허벅지 두께)
const HEAD_Y = 0.60;           // 몸통 위 머리 높이

// 🎨 캐릭터 컬러·모자 1탭 변경 프리셋 (말문 월드 · 영고학원 3D 쌍둥이 공통)
export const AVATAR_LOOKS = [
  { id: 'coral', emoji: '🧡', shirt: '#e2624a', hood: '#c9482f', pants: '#3b5fa8', hair: '#2f2018', hat: 'none', hatColor: '#ffd34d' },
  { id: 'mint', emoji: '💚', shirt: '#3bbd8c', hood: '#2a9a70', pants: '#35507e', hair: '#3a2417', hat: 'cap', hatColor: '#f4c542' },
  { id: 'sky', emoji: '💙', shirt: '#4aa3ef', hood: '#2f83c8', pants: '#5a4a8a', hair: '#1c1815', hat: 'beanie', hatColor: '#ffe066' },
  { id: 'berry', emoji: '💜', shirt: '#a273e6', hood: '#8354c8', pants: '#35527a', hair: '#4a2c1a', hat: 'ears', hatColor: '#ffb3cf' },
];
export function lookById(id) { return AVATAR_LOOKS.find((l) => l.id === id) || AVATAR_LOOKS[0]; }

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = false;
  return m;
}
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
const mat = (color, opts = {}) => {
  const { rough, metal, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.72, metalness: metal ?? 0.02, ...rest });
};

export function createAvatar(opts = {}) {
  const look0 = lookById(opts.look || 'coral');
  const skin = opts.skin || SKIN;
  const shirt = opts.shirt || look0.shirt;
  const hairColor = opts.hair || look0.hair;

  const mSkin = mat(skin, { rough: 0.85 });
  const mHair = mat(hairColor, { rough: 0.75 });
  const mShirt = mat(shirt, { rough: 0.8 });
  const mHood = mat(look0.hood || '#c9482f', { rough: 0.85 });
  const mPants = mat(look0.pants || PANTS, { rough: 0.85, side: THREE.DoubleSide });   // 멜빵 스트랩 곡면 껍질(한쪽 면)도 안쪽에서 보이게
  const mShoe = mat(SHOE, { rough: 0.7 });
  const mSole = mat('#fffaf0', { rough: 0.6 });
  const mGold = mat('#ffd34d', { rough: 0.4, metal: 0.35 });
  const mHat = mat(look0.hatColor || '#ffd34d', { rough: 0.8 });
  const mBlush = mat('#ff9fb2', { rough: 1, emissive: '#ff7d9a', emissiveIntensity: 0.22 });
  const mDark = mat('#241c16', { rough: 0.6 });
  const mWhite = mat('#ffffff', { rough: 0.5 });
  const mCup = mat('#ffffff', { rough: 0.35 });
  const mCoffee = mat('#6b3f21', { rough: 0.5 });
  const mPaper = mat('#f6efe2', { rough: 0.9 });
  const mCard = mat('#ffd76a', { rough: 0.35, metal: 0.25 });
  const mCake = mat('#ffd9a8', { rough: 0.8 });
  const mStraw = mat('#ff5f8f', { rough: 0.5 });
  const mTray = mat('#c8c2b6', { rough: 0.45, metal: 0.3 });

  const root = new THREE.Group();
  const bob = new THREE.Group();       // 전체 상하 흔들림
  root.add(bob);
  const hips = new THREE.Group();
  hips.position.y = HIP_Y;
  bob.add(hips);

  // ---------- 몸통: 둥근 후드티 + 멜빵바지 (2등신 실루엣) ----------
  const torso = new THREE.Group();
  hips.add(torso);
  // 후드티 몸통 (배가 살짝 나온 둥근 실루엣)
  const body = mesh(new THREE.CapsuleGeometry(0.238, 0.13, 8, 20), mShirt, 0, 0.235, 0);
  body.scale.set(1.05, 1, 0.95);
  torso.add(body);
  // 멜빵바지 배 부분 — 후드티 몸통 표면보다 반경을 +0.010 바깥으로 띄워 경계 톱니(z-fighting) 0
  //   몸통 X 0.238*1.05=0.2499 · Z 0.238*0.95=0.2261 → 멜빵 X 0.248*1.05=0.2604(+0.0105) · Z 0.248*0.95=0.2356(+0.0095)
  const belly = mesh(new THREE.CylinderGeometry(0.248, 0.243, 0.15, 30), mPants, 0, 0.105, 0);
  belly.scale.set(1.05, 1, 0.95);
  torso.add(belly);
  // 세로 멜빵 스트랩 2개 — 몸통 곡면을 따라 붙는 곡면 띠(몸통보다 반경 +0.013~0.015 앞) + 노란 단추 2개
  //   (예전 가슴판 상자는 몸통 곡면과 깊이가 거의 같아 톱니처럼 깨져 보였음 → 곡면 껍질로 교체 · 2026-12-22 겹침 수리)
  [1, -1].forEach((side) => {
    const a0 = 0.2897, a1 = 0.4963;                       // x = ±0.075 ~ ±0.125 (멜빵 X반경 0.2625 기준 각도)
    // ① 가슴 아래 → 겨드랑이(몸통 원통 끝 y=0.30)까지: 몸통 원통을 따라가는 곡면 띠
    const strap = mesh(
      new THREE.CylinderGeometry(0.250, 0.252, 0.135, 8, 1, true, side > 0 ? a0 : -a1, a1 - a0),
      mPants, 0, 0.2325, 0
    );
    strap.scale.set(1.05, 1, 0.95);                       // X 0.2625(+0.0126) · Z 0.2375(+0.0114) — 몸통보다 +0.011~0.015 앞
    torso.add(strap);
    // ② 어깨 곡면(몸통 위 반구, 중심 y=0.30)을 따라 목 뒤로 넘어가는 부분 — 반경 +0.012 여유, 앞머리·머리에 가려 안 보임
    const ph0 = side > 0 ? 1.8605 : 1.0750, dph = 0.2063;  // +x: 106.6°~118.4° · -x: 61.6°~73.4°
    const shoulder = mesh(
      new THREE.SphereGeometry(0.250, 6, 6, ph0, dph, Math.PI * (35 / 180), Math.PI * (55 / 180)),
      mPants, 0, 0.30, 0
    );
    shoulder.scale.set(1.05, 1, 0.95);
    torso.add(shoulder);
    const btn = mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.022, 16), mGold, 0.1 * side, 0.318, 0.2295);
    btn.rotation.x = Math.PI / 2;
    torso.add(btn);
  });
  // 후드 (목 뒤 주머니)
  const hood = mesh(new THREE.SphereGeometry(0.165, 16, 12), mHood, 0, 0.43, -0.135);
  hood.scale.set(1.28, 0.8, 0.82);
  torso.add(hood);
  // 목
  torso.add(mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 12), mSkin, 0, 0.52, 0));

  // ---------- 머리: 큰 2등신 머리 ----------
  const head = new THREE.Group();
  head.position.set(0, HEAD_Y, 0);
  torso.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.315, 28, 22), mSkin, 0, 0.055, 0);
  skull.scale.set(1, 0.96, 0.94);
  head.add(skull);
  // 귀
  const earL = mesh(new THREE.SphereGeometry(0.078, 14, 10), mSkin, -0.30, 0.035, 0);
  earL.scale.set(0.5, 1, 0.72);
  const earR = mesh(new THREE.SphereGeometry(0.078, 14, 10), mSkin, 0.30, 0.035, 0);
  earR.scale.set(0.5, 1, 0.72);
  head.add(earL, earR);

  // 머리카락: 뒤통수 · 윗덮개 · 볼륨 앞머리(5갈래)
  const backHair = mesh(new THREE.SphereGeometry(0.326, 24, 16), mHair, 0, 0.10, -0.05);
  backHair.scale.set(1.02, 0.86, 0.9);
  head.add(backHair);
  // 앞머리 경계(앞머리선)를 살짝 올려(0.56π→0.48π) 눈·^ ^ 눈웃음·눈썹이 가리지 않게 (2026-12-22 겹침 수리)
  const hairCap = mesh(new THREE.SphereGeometry(0.336, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.48), mHair, 0, 0.06, -0.012);
  hairCap.scale.set(1, 1, 0.99);
  hairCap.rotation.x = -0.1;
  head.add(hairCap);
  const bangGeo = new THREE.SphereGeometry(0.115, 16, 12);
  [[-0.145, 0.195, 0.205, 0.95, 0.8, 0.72], [0.0, 0.228, 0.245, 1.0, 0.84, 0.72], [0.145, 0.195, 0.205, 0.95, 0.8, 0.72],
    [-0.255, 0.09, 0.115, 0.7, 0.95, 0.78], [0.255, 0.09, 0.115, 0.7, 0.95, 0.78]].forEach(([x, y, z, sx, sy, sz]) => {
    const b = mesh(bangGeo, mHair, x, y, z);
    b.scale.set(sx, sy, sz);
    head.add(b);
  });
  // 코
  const nose = mesh(new THREE.ConeGeometry(0.022, 0.05, 10), mSkin, 0, -0.025, 0.292);
  nose.rotation.x = Math.PI / 2;
  head.add(nose);

  // 볼터치 (분홍)
  const blushL = mesh(new THREE.SphereGeometry(0.06, 12, 8), mBlush, -0.19, -0.06, 0.205);
  const blushR = mesh(new THREE.SphereGeometry(0.06, 12, 8), mBlush, 0.19, -0.06, 0.205);
  blushL.scale.set(1, 0.62, 0.3); blushR.scale.set(1, 0.62, 0.3);
  head.add(blushL, blushR);

  // 눈 — ① 평소(반짝 하이라이트) ② 정답 ^ ^ ③ 오답 • •
  const hiMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  function makeNormalEye(side) {
    const g = new THREE.Group();
    g.position.set(0.113 * side, 0.02, 0.252);
    const ball = mesh(new THREE.SphereGeometry(0.056, 16, 12), mDark, 0, 0, 0);
    ball.scale.set(0.92, 1.16, 0.55);
    g.add(ball);
    const hi1 = new THREE.Mesh(new THREE.SphereGeometry(0.019, 10, 8), hiMat);
    hi1.position.set(-0.018, 0.03, 0.024);
    const hi2 = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), hiMat);
    hi2.position.set(0.014, -0.026, 0.028);
    g.add(hi1, hi2);
    head.add(g);
    return g;
  }
  const eyeNormL = makeNormalEye(-1);
  const eyeNormR = makeNormalEye(1);
  // 얼굴 곡면(skull 타원체) 위의 점 + 표면 법선 — 눈썹·눈웃음 호를 얼굴에 딱 붙여 묻히지 않게 (2026-12-22)
  const FACE_R = { ax: 0.315, by: 0.315 * 0.96, cz: 0.315 * 0.94, cy: 0.055 };
  function faceAnchor(x, y, lift) {
    const { ax, by, cz, cy } = FACE_R;
    const ux = x / ax, uy = (y - cy) / by;
    const pz = cz * Math.sqrt(Math.max(0.05, 1 - ux * ux - uy * uy));
    const gx = x / (ax * ax), gy = (y - cy) / (by * by), gz = pz / (cz * cz);
    const gl = Math.hypot(gx, gy, gz) || 1;
    const nx = gx / gl, ny = gy / gl, nz = gz / gl;
    return { x: x + nx * lift, y: y + ny * lift, z: pz + nz * lift, yaw: Math.atan2(nx, nz), pitch: -Math.asin(ny) };
  }
  // 정답: ^ ^ 눈웃음 (위로 볼록한 둥근 호) — 얼굴 곡면을 따라 법선 방향으로 띄워 얼굴·앞머리에 묻히지 않게
  function makeHappyEye(side) {
    const a = faceAnchor(0.113 * side, 0.03, 0.011);
    const geo = new THREE.TorusGeometry(0.05, 0.014, 8, 18, Math.PI);
    geo.translate(0, -0.025, 0);                              // 호의 무게중심을 원점으로 (눈 중앙 정렬)
    const arc = mesh(geo, mDark, a.x, a.y, a.z);
    arc.rotation.order = 'YXZ';
    arc.rotation.set(a.pitch, a.yaw, 0);                      // 얼굴 곡면 법선과 나란히
    arc.scale.set(1, 0.95, 1);
    arc.visible = false;
    head.add(arc);
    return arc;
  }
  const eyeHappyL = makeHappyEye(-1), eyeHappyR = makeHappyEye(1);
  // 오답: • • 어리둥절 (점눈 + 올라간 눈썹) — 눈썹도 얼굴 곡면 법선 방향으로 띄움
  function makeOopsEye(side) {
    const g = new THREE.Group();
    g.position.set(0.113 * side, 0.02, 0.262);
    const dot = mesh(new THREE.SphereGeometry(0.026, 12, 8), mDark, 0, 0, 0);
    dot.scale.set(1, 1, 0.6);
    g.add(dot);
    const a = faceAnchor(0.113 * side, 0.074, 0.008);
    const brow = mesh(new THREE.BoxGeometry(0.085, 0.016, 0.016), mDark, a.x - 0.113 * side, a.y - 0.02, a.z - 0.262);
    brow.rotation.order = 'YXZ';
    brow.rotation.set(a.pitch, a.yaw, -0.35 * side);
    g.add(brow);
    g.visible = false;
    head.add(g);
    return g;
  }
  const eyeOopsL = makeOopsEye(-1), eyeOopsR = makeOopsEye(1);

  // 입 — 평소(미소) / 정답(활짝) / 오답(동그란 입)
  const mouthNormal = mesh(new THREE.TorusGeometry(0.042, 0.011, 8, 18, Math.PI), mat('#a4402f', { rough: 1 }), 0, -0.062, 0.272);
  mouthNormal.rotation.z = Math.PI;
  mouthNormal.scale.set(1, 0.9, 1);
  head.add(mouthNormal);
  const mouthHappy = mesh(new THREE.SphereGeometry(0.052, 16, 12), mat('#b4463a', { rough: 1 }), 0, -0.095, 0.262);
  mouthHappy.scale.set(1.15, 0.9, 0.42);
  mouthHappy.visible = false;
  head.add(mouthHappy);
  const mouthOops = mesh(new THREE.SphereGeometry(0.03, 12, 10), mat('#a4402f', { rough: 1 }), 0, -0.1, 0.272);
  mouthOops.scale.set(0.95, 1, 0.45);
  mouthOops.visible = false;
  head.add(mouthOops);

  // ---------- 모자 3종 (캐릭터 컬러 1탭 변경) ----------
  const hatCap = new THREE.Group();
  // 🎩 모자 테두리를 눈썹선 위(y≈0.12)로 올려 앞머리·눈웃음(^ ^)·눈썹을 가리지 않게 (2026-12-22 twin)
  hatCap.add(mesh(new THREE.SphereGeometry(0.342, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.46), mHat, 0, 0.078, 0));
  const capBrim = mesh(new THREE.SphereGeometry(0.2, 18, 10), mHat, 0, 0.185, 0.24);
  capBrim.scale.set(1.05, 0.14, 0.78);
  hatCap.add(capBrim);
  hatCap.add(mesh(new THREE.SphereGeometry(0.028, 10, 8), mHood, 0, 0.42, 0));
  hatCap.visible = false;
  head.add(hatCap);

  const hatBeanie = new THREE.Group();
  // 🧢 비니 끝단이 눈 위까지 내려오지 않게 0.48π · y 0.112 유지.
  // 🧹 2026-12-22 scread2: 노란 비니 위로 앞머리 3점이 비치던 현상 — 반경 0.345→0.360(+0.015) · 높이 0.112→0.116(+0.004) · z 1.05 여유
  const beanieDome = mesh(new THREE.SphereGeometry(0.36, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.48), mHat, 0, 0.116, 0);
  beanieDome.scale.set(1, 1, 1.05);
  hatBeanie.add(beanieDome);
  const beanieBand = mesh(new THREE.TorusGeometry(0.342, 0.045, 10, 30), mHood, 0, 0.146, 0);
  beanieBand.rotation.x = Math.PI / 2;
  beanieBand.scale.set(1, 1.05, 1);
  hatBeanie.add(beanieBand);
  hatBeanie.add(mesh(new THREE.SphereGeometry(0.07, 14, 10), mWhite, 0, 0.495, 0));
  hatBeanie.visible = false;
  head.add(hatBeanie);

  const hatEars = new THREE.Group();
  [-0.215, 0.215].forEach((x) => {
    const ear = mesh(new THREE.SphereGeometry(0.105, 16, 12), mHat, x, 0.3, 0.01);
    ear.scale.set(1, 1, 0.62);
    hatEars.add(ear);
    const inner = mesh(new THREE.SphereGeometry(0.062, 14, 10), mat('#ffd6e4', { rough: 0.9 }), x, 0.3, 0.055);
    inner.scale.set(1, 1, 0.4);
    hatEars.add(inner);
  });
  hatEars.visible = false;
  head.add(hatEars);
  const HATS = { cap: hatCap, beanie: hatBeanie, ears: hatEars };

  // 팔 (짧고 통통한 소매 + 손) — 어깨 → 팔꿈치
  function makeArm(side) {
    const sh = new THREE.Group();
    sh.position.set(0.245 * side, 0.4, 0);
    torso.add(sh);
    sh.add(mesh(new THREE.CapsuleGeometry(0.078, 0.12, 6, 12), mShirt, 0, -0.095, 0));
    const el = new THREE.Group();
    el.position.set(0, -0.2, 0);
    sh.add(el);
    el.add(mesh(new THREE.CapsuleGeometry(0.068, 0.08, 6, 12), mShirt, 0, -0.07, 0));
    const hand = new THREE.Group();
    hand.position.set(0, -0.17, 0);
    el.add(hand);
    hand.add(mesh(new THREE.SphereGeometry(0.078, 14, 12), mSkin, 0, 0, 0));
    return { sh, el, hand };
  }
  const armR = makeArm(1);
  const armL = makeArm(-1);

  // 다리 (짧고 통통 + 라운드 스니커즈) — 발바닥이 바닥(y=0)에 딱 닿습니다
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(0.105 * side, -0.02, 0);
    hips.add(hip);
    hip.add(mesh(new THREE.CapsuleGeometry(0.092, 0.1, 6, 12), mPants, 0, -0.125, 0));
    const knee = new THREE.Group();
    knee.position.set(0, -0.25, 0);
    hip.add(knee);
    knee.add(mesh(new THREE.CapsuleGeometry(0.082, 0.02, 6, 12), mPants, 0, -0.085, 0));
    const foot = new THREE.Group();
    foot.position.set(0, -0.205, 0);
    knee.add(foot);
    const upper = mesh(new THREE.CapsuleGeometry(0.074, 0.085, 8, 14), mShoe, 0, 0.012, 0.035);
    upper.rotation.x = Math.PI / 2;
    upper.scale.set(1.05, 1, 1);
    foot.add(upper);
    const toe = mesh(new THREE.SphereGeometry(0.075, 14, 10), mWhite, 0, 0.006, 0.105);
    toe.scale.set(1.05, 0.78, 0.82);
    foot.add(toe);
    foot.add(mesh(new THREE.BoxGeometry(0.158, 0.04, 0.255), mSole, 0, -0.062, 0.035));
    return { hip, knee };
  }
  const legR = makeLeg(1);
  const legL = makeLeg(-1);

  // ---------- 소품 ----------
  const propR = new THREE.Group();
  armR.hand.add(propR);
  const propL = new THREE.Group();
  armL.hand.add(propL);

  const cup = new THREE.Group();
  cup.add(mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.11, 14), mCup, 0, 0.05, 0));
  cup.add(mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.008, 14), mCoffee, 0, 0.106, 0));
  cup.position.set(0, -0.02, 0.03);
  cup.visible = false;
  propR.add(cup);

  const iceCup = cup.clone();
  iceCup.visible = false;
  propR.add(iceCup);

  const cake = new THREE.Group();
  cake.add(mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 16), mCake, 0, 0.03, 0));
  cake.add(mesh(new THREE.CylinderGeometry(0.078, 0.078, 0.018, 16), mat('#ff9ab5', { rough: 0.9 }), 0, 0.068, 0));
  cake.add(mesh(new THREE.SphereGeometry(0.018, 8, 6), mat('#d43a3a', { rough: 0.7 }), 0, 0.088, 0));
  cake.position.set(0, -0.01, 0.06);
  cake.visible = false;
  propR.add(cake);

  const receipt = new THREE.Group();
  const rc = mesh(new THREE.PlaneGeometry(0.11, 0.19), mPaper, 0, 0, 0);
  rc.material.side = THREE.DoubleSide;
  receipt.add(rc);
  receipt.position.set(0, -0.02, 0.06);
  receipt.rotation.x = -0.1;
  receipt.visible = false;
  propR.add(receipt);

  const card = mesh(new THREE.BoxGeometry(0.12, 0.008, 0.075), mCard, 0, -0.01, 0.07);
  card.visible = false;
  propR.add(card);

  const phone = new THREE.Group();
  phone.add(mesh(new THREE.BoxGeometry(0.075, 0.145, 0.012), mat('#1f2430', { rough: 0.35 }), 0, 0, 0));
  const screen = mesh(new THREE.PlaneGeometry(0.062, 0.125), mat('#8fd4ff', { emissive: '#3aa0e0', emissiveIntensity: 0.7, rough: 0.3 }), 0, 0, 0.008);
  phone.add(screen);
  phone.position.set(0, 0.02, 0.05);
  phone.rotation.x = -0.5;
  phone.visible = false;
  propL.add(phone);

  const bag = new THREE.Group();
  bag.add(mesh(new THREE.BoxGeometry(0.16, 0.2, 0.11), mPaper, 0, 0, 0));
  bag.add(mesh(new THREE.BoxGeometry(0.15, 0.03, 0.02), mat('#c9a06a', { rough: 0.9 }), 0, 0.11, 0));
  bag.position.set(0, -0.14, 0.07);
  bag.visible = false;
  propR.add(bag);

  const sugar = mesh(new THREE.BoxGeometry(0.05, 0.014, 0.07), mat('#fffbe8', { rough: 0.8 }), 0, -0.03, 0.07);
  sugar.visible = false;
  propR.add(sugar);

  const straw = mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), mStraw, 0, 0, 0.06);
  straw.rotation.x = Math.PI / 2.4;
  straw.visible = false;
  propR.add(straw);

  const buzzer = new THREE.Group();
  buzzer.add(mesh(new THREE.BoxGeometry(0.1, 0.04, 0.075), mat('#222833', { rough: 0.5 }), 0, 0, 0));
  const led = mesh(new THREE.SphereGeometry(0.017, 8, 6), mat('#ff4d4d', { emissive: '#ff2d2d', emissiveIntensity: 1, rough: 0.3 }), 0.03, 0.028, 0);
  buzzer.add(led);
  buzzer.position.set(0, -0.01, 0.07);
  buzzer.visible = false;
  propR.add(buzzer);

  const tray = new THREE.Group();
  tray.add(mesh(new THREE.BoxGeometry(0.3, 0.016, 0.22), mTray, 0, 0, 0));
  tray.add(mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.09, 12), mCup, -0.07, 0.05, 0));
  tray.add(mesh(new THREE.CylinderGeometry(0.045, 0.038, 0.09, 12), mCup, 0.07, 0.05, 0.02));
  tray.position.set(0, 0.02, 0.16);
  tray.visible = false;
  propL.add(tray);

  const props = { cup, iceCup, cake, receipt, card, phone, bag, sugar, straw, buzzer, tray, led,
    snack: (() => {
      // 🍙 삼각김밥 (편의점 pickUp)
      const sn = new THREE.Group();
      const tri = mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.055, 3), mat('#f6f2e6', { rough: 0.8 }), 0, 0.06, 0);
      tri.rotation.x = Math.PI / 2; sn.add(tri);
      sn.add(mesh(new THREE.BoxGeometry(0.075, 0.065, 0.06), mat('#233a2c', { rough: 0.8 }), 0, 0.025, 0));
      sn.position.set(0, -0.02, 0.06); sn.visible = false; propR.add(sn); return sn;
    })(),
    syringe: (() => {
      // 💉 주사기 (병원 inject)
      const sy = new THREE.Group();
      const barrel = mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.13, 8), mat('#e8f4ff', { rough: 0.3 }), 0, 0, 0);
      barrel.rotation.z = Math.PI / 2; sy.add(barrel);
      const needle = mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.09, 5), mat('#cfd8e3', { rough: 0.2, metal: 0.7 }), 0.11, 0, 0);
      needle.rotation.z = Math.PI / 2; sy.add(needle);
      sy.position.set(0, -0.02, 0.07); sy.visible = false; propR.add(sy); return sy;
    })(),
    pill: (() => {
      // 💊 알약 (병원 takeMedicine)
      const pl = mesh(new THREE.CapsuleGeometry(0.022, 0.03, 4, 8), mat('#ffffff', { rough: 0.4 }), 0, -0.02, 0.06);
      pl.rotation.z = Math.PI / 2; pl.visible = false; propR.add(pl); return pl;
    })(),
  };

  // ---------- 🎬 동사 액션 챌린지용 소품 (재사용 모션 템플릿 + 소품 교체) ----------
  // verbs.json 의 prop 이름과 1:1 대응. 소품만 바꾸면 같은 몸짓으로 먹어요/마셔요/이를 닦아요를 구분합니다.
  const bowl = new THREE.Group(); // 🍚 밥그릇 + 숟가락
  bowl.add(mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.07, 16), mat('#fffaf0', { rough: 0.4 }), 0, 0.035, 0));
  bowl.add(mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.012, 16), mat('#ffffff', { rough: 0.5 }), 0, 0.073, 0));
  const rice = mesh(new THREE.SphereGeometry(0.05, 12, 8), mat('#fffdf5', { rough: 0.9 }), 0, 0.085, 0);
  rice.scale.set(1, 0.55, 1); bowl.add(rice);
  const spoon = mesh(new THREE.BoxGeometry(0.018, 0.15, 0.008), mat('#cfd8e3', { rough: 0.25, metal: 0.7 }), 0.05, 0.09, 0.02);
  spoon.rotation.z = -0.35; bowl.add(spoon);
  bowl.position.set(0, -0.02, 0.06); bowl.visible = false; propR.add(bowl);

  const toothbrush = new THREE.Group(); // 🪥 칫솔
  toothbrush.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.19, 8), mat('#58c4ff', { rough: 0.5 }), 0, 0.05, 0));
  toothbrush.add(mesh(new THREE.BoxGeometry(0.04, 0.024, 0.016), mat('#ffffff', { rough: 0.6 }), 0, 0.15, 0));
  toothbrush.add(mesh(new THREE.BoxGeometry(0.04, 0.01, 0.02), mat('#5ee2a0', { rough: 0.8 }), 0, 0.162, 0));
  toothbrush.position.set(0, -0.02, 0.06); toothbrush.visible = false; propR.add(toothbrush);

  const towel = new THREE.Group(); // 🧼 수건
  towel.add(mesh(new THREE.BoxGeometry(0.16, 0.11, 0.035), mat('#ffe08a', { rough: 0.95 }), 0, 0.02, 0));
  towel.add(mesh(new THREE.BoxGeometry(0.165, 0.028, 0.04), mat('#7ad0ff', { rough: 0.95 }), 0, 0.06, 0));
  towel.position.set(0, -0.02, 0.06); towel.visible = false; propR.add(towel);

  const shirtProp = new THREE.Group(); // 👕 옷
  shirtProp.add(mesh(new THREE.BoxGeometry(0.26, 0.22, 0.06), mat('#7aa7ff', { rough: 0.85 }), 0, 0, 0));
  shirtProp.add(mesh(new THREE.BoxGeometry(0.07, 0.1, 0.055), mat('#7aa7ff', { rough: 0.85 }), -0.16, 0.05, 0));
  shirtProp.add(mesh(new THREE.BoxGeometry(0.07, 0.1, 0.055), mat('#7aa7ff', { rough: 0.85 }), 0.16, 0.05, 0));
  shirtProp.add(mesh(new THREE.BoxGeometry(0.08, 0.02, 0.065), mat('#ffffff', { rough: 0.7 }), 0, 0.09, 0));
  shirtProp.position.set(0, -0.12, 0.1); shirtProp.visible = false; propR.add(shirtProp);

  const pillow = new THREE.Group(); // 🛏️ 베개
  pillow.add(mesh(new THREE.BoxGeometry(0.34, 0.12, 0.24), mat('#fff7f0', { rough: 0.95 }), 0, 0, 0));
  pillow.add(mesh(new THREE.BoxGeometry(0.3, 0.02, 0.2), mat('#ffd1e0', { rough: 0.95 }), 0, 0.065, 0));
  pillow.position.set(0, -0.02, 0.05); pillow.visible = false; propR.add(pillow);

  const book = new THREE.Group(); // 📖 펼친 책
  const pageL = mesh(new THREE.BoxGeometry(0.24, 0.016, 0.17), mat('#fffdf6', { rough: 0.9 }), -0.11, 0, 0);
  const pageR = mesh(new THREE.BoxGeometry(0.24, 0.016, 0.17), mat('#fffdf6', { rough: 0.9 }), 0.11, 0, 0);
  pageL.rotation.z = 0.16; pageR.rotation.z = -0.16; book.add(pageL, pageR);
  book.add(mesh(new THREE.BoxGeometry(0.026, 0.02, 0.19), mat('#e2624a', { rough: 0.8 }), 0, 0, 0));
  book.position.set(0, -0.02, 0.1); book.rotation.x = -0.35; book.visible = false; propL.add(book);

  const qTex = canvasTex(128, 128, (ctx, w, h) => { // ❓ 물음표 동그라미
    ctx.fillStyle = '#ffcf5a'; ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5a3418'; ctx.font = '900 88px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('?', 64, 70);
  });
  const question = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ map: qTex, transparent: true, side: THREE.DoubleSide }));
  question.position.set(0.02, 0.2, 0.08); question.visible = false; propR.add(question);

  // ---------- 🎬 4~10팩(요리·쇼핑·공부·집안일·감정·취미·교통)용 가벼운 소품 ----------
  // · 하나의 템플릿 + 소품 교체로 60동사를 눈으로 구분합니다. (모두 낮은 폴리 · 텍스처 0)
  const pot = new THREE.Group(); // 🍲 냄비 (왼손)
  pot.add(mesh(new THREE.CylinderGeometry(0.105, 0.09, 0.13, 18), mat('#60738a', { rough: 0.4, metal: 0.45 }), 0, 0.065, 0));
  pot.add(mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.014, 18), mat('#ffb347', { rough: 0.5 }), 0, 0.126, 0));
  pot.add(mesh(new THREE.BoxGeometry(0.045, 0.022, 0.03), mat('#3e4c5e', { rough: 0.5, metal: 0.3 }), -0.105, 0.08, 0));
  pot.add(mesh(new THREE.BoxGeometry(0.045, 0.022, 0.03), mat('#3e4c5e', { rough: 0.5, metal: 0.3 }), 0.105, 0.08, 0));
  pot.position.set(0, 0.0, 0.11); pot.visible = false; propL.add(pot);

  const steam = new THREE.Group(); // ♨️ 냄비에서 올라오는 김 (왼손 · 냄비 위)
  const mSteam = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6 });
  [[0, 0.2, 0.01, 0.04], [0.025, 0.29, -0.01, 0.05], [-0.02, 0.37, 0.01, 0.045]].forEach(([x, y, z, r]) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), mSteam);
    puff.position.set(x, y, z + 0.11);
    steam.add(puff);
  });
  steam.visible = false; propL.add(steam);

  const ladle = new THREE.Group(); // 🥄 국자 (오른손)
  ladle.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 8), mat('#cbd5e1', { rough: 0.3, metal: 0.6 }), 0, -0.05, 0));
  ladle.add(mesh(new THREE.SphereGeometry(0.038, 12, 8), mat('#cbd5e1', { rough: 0.3, metal: 0.6 }), 0, -0.16, 0.014));
  ladle.position.set(0, -0.02, 0.07); ladle.visible = false; propR.add(ladle);

  const pan = new THREE.Group(); // 🍳 프라이팬 + 계란 (오른손 · 손잡이는 손에, 팬은 앞으로)
  pan.add(mesh(new THREE.BoxGeometry(0.028, 0.02, 0.16), mat('#2c2f36', { rough: 0.5 }), 0, 0, 0.03));
  pan.add(mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.026, 20), mat('#3a3f48', { rough: 0.45, metal: 0.35 }), 0, 0.015, 0.17));
  pan.add(mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.008, 16), mat('#ffffff', { rough: 0.6 }), -0.025, 0.032, 0.16));
  pan.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), mat('#ffc21a', { rough: 0.5 }), -0.025, 0.04, 0.16));
  pan.position.set(0, -0.02, 0.08); pan.visible = false; propR.add(pan);

  const knife = new THREE.Group(); // 🔪 칼 (오른손)
  knife.add(mesh(new THREE.BoxGeometry(0.032, 0.03, 0.09), mat('#6b4226', { rough: 0.8 }), 0, 0, 0.02));
  knife.add(mesh(new THREE.BoxGeometry(0.02, 0.09, 0.006), mat('#d7dee8', { rough: 0.25, metal: 0.7 }), 0, 0, 0.16));
  knife.position.set(0, -0.02, 0.06); knife.rotation.x = 0.95; knife.visible = false; propR.add(knife);

  const carrot = new THREE.Group(); // 🥕 당근 (왼손)
  const carrotBody = mesh(new THREE.ConeGeometry(0.028, 0.2, 10), mat('#ff8a2a', { rough: 0.7 }), 0, 0, 0);
  carrotBody.rotation.z = Math.PI / 2; carrotBody.position.set(0.03, 0, 0); carrot.add(carrotBody);
  [[-0.09, 0, 0.012], [-0.08, 0.022, 0.01], [-0.085, -0.02, 0.01]].forEach(([x, y, z]) => {
    const leaf = mesh(new THREE.ConeGeometry(0.016, 0.07, 6), mat('#3fbf5f', { rough: 0.8 }), x, y, z);
    leaf.rotation.z = -Math.PI / 2; carrot.add(leaf);
  });
  carrot.position.set(0, -0.02, 0.09); carrot.visible = false; propL.add(carrot);

  const menu = new THREE.Group(); // 📋 메뉴판 (왼손)
  menu.add(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.012), mat('#fffdf5', { rough: 0.8 }), 0, 0, 0));
  menu.add(mesh(new THREE.BoxGeometry(0.2, 0.05, 0.016), mat('#f0691a', { rough: 0.7 }), 0, 0.09, 0));
  menu.add(mesh(new THREE.BoxGeometry(0.14, 0.016, 0.014), mat('#c9b79a', { rough: 0.9 }), 0, 0.01, 0.002));
  menu.add(mesh(new THREE.BoxGeometry(0.11, 0.016, 0.014), mat('#c9b79a', { rough: 0.9 }), -0.015, -0.05, 0.002));
  menu.position.set(0, -0.02, 0.1); menu.rotation.x = -0.5; menu.visible = false; propL.add(menu);

  const shoe = new THREE.Group(); // 👟 운동화 (오른손 · 발 쪽으로)
  shoe.add(mesh(new THREE.BoxGeometry(0.1, 0.026, 0.23), mat('#ffffff', { rough: 0.7 }), 0, 0.01, 0.02));
  shoe.add(mesh(new THREE.BoxGeometry(0.092, 0.07, 0.13), mat('#3b82f6', { rough: 0.75 }), 0, 0.056, -0.02));
  shoe.add(mesh(new THREE.BoxGeometry(0.086, 0.045, 0.07), mat('#60a5fa', { rough: 0.75 }), 0, 0.04, 0.075));
  shoe.position.set(0, -0.04, 0.1); shoe.visible = false; propR.add(shoe);

  const box = new THREE.Group(); // 📦 종이 상자 (왼손)
  box.add(mesh(new THREE.BoxGeometry(0.24, 0.17, 0.18), mat('#d9a066', { rough: 0.9 }), 0, 0, 0));
  box.add(mesh(new THREE.BoxGeometry(0.05, 0.174, 0.184), mat('#f2d59b', { rough: 0.9 }), 0, 0.002, 0));
  box.position.set(0, -0.08, 0.13); box.visible = false; propL.add(box);

  const money = new THREE.Group(); // 💵 지폐 + 동전 (오른손)
  money.add(mesh(new THREE.BoxGeometry(0.15, 0.072, 0.006), mat('#7ddc8a', { rough: 0.7 }), 0, 0.03, 0));
  money.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.007, 14), mat('#ffd76a', { rough: 0.35, metal: 0.3 }), 0.055, 0.065, 0.006));
  money.position.set(0, -0.02, 0.06); money.rotation.x = -0.35; money.visible = false; propR.add(money);

  const paper = new THREE.Group(); // 📄 종이 (왼손)
  paper.add(mesh(new THREE.BoxGeometry(0.2, 0.26, 0.008), mat('#fffdf5', { rough: 0.9 }), 0, 0, 0));
  [0.07, 0.03, -0.01, -0.05].forEach((y) => paper.add(mesh(new THREE.BoxGeometry(0.14, 0.012, 0.01), mat('#c9b79a', { rough: 0.9 }), 0, y, 0.004)));
  paper.position.set(0, -0.02, 0.1); paper.rotation.x = -0.6; paper.visible = false; propL.add(paper);

  const pencil = new THREE.Group(); // ✏️ 연필 (오른손)
  pencil.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.15, 8), mat('#ffcf4a', { rough: 0.6 }), 0, 0.03, 0));
  pencil.add(mesh(new THREE.ConeGeometry(0.01, 0.032, 8), mat('#3a2b20', { rough: 0.7 }), 0, 0.12, 0));
  pencil.add(mesh(new THREE.SphereGeometry(0.012, 8, 6), mat('#ff8fa8', { rough: 0.8 }), 0, -0.05, 0));
  pencil.position.set(0, -0.02, 0.05); pencil.rotation.x = -0.6; pencil.visible = false; propR.add(pencil);

  const brush = new THREE.Group(); // 🖌️ 붓 (오른손)
  brush.add(mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.17, 8), mat('#a9713b', { rough: 0.8 }), 0, 0.02, 0));
  brush.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.03, 8), mat('#cbd5e1', { rough: 0.3, metal: 0.5 }), 0, 0.115, 0));
  const bristle = mesh(new THREE.ConeGeometry(0.032, 0.09, 10), mat('#ff6f91', { rough: 0.85 }), 0, 0.17, 0);
  brush.add(bristle);
  brush.position.set(0, -0.02, 0.05); brush.rotation.x = -0.7; brush.visible = false; propR.add(brush);

  const broom = new THREE.Group(); // 🧹 빗자루 (오른손 · 손에서 아래로)
  broom.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.72, 8), mat('#b07a45', { rough: 0.85 }), 0, -0.32, 0));
  broom.add(mesh(new THREE.BoxGeometry(0.18, 0.055, 0.09), mat('#e2c26b', { rough: 0.95 }), 0, -0.69, 0));
  broom.add(mesh(new THREE.BoxGeometry(0.19, 0.03, 0.1), mat('#c9a24a', { rough: 0.95 }), 0, -0.73, 0));
  broom.position.set(0, -0.02, 0.1); broom.rotation.x = 0.35; broom.visible = false; propR.add(broom);

  const sponge = new THREE.Group(); // 🧽 수세미 (오른손)
  sponge.add(mesh(new THREE.BoxGeometry(0.11, 0.045, 0.075), mat('#7fe08f', { rough: 0.95 }), 0, 0, 0));
  sponge.add(mesh(new THREE.BoxGeometry(0.114, 0.02, 0.08), mat('#ffd76a', { rough: 0.95 }), 0, 0.03, 0));
  sponge.add(mesh(new THREE.SphereGeometry(0.018, 8, 6), mat('#ffffff', { rough: 0.4 }), 0.04, 0.05, 0.02));
  sponge.position.set(0, -0.02, 0.06); sponge.visible = false; propR.add(sponge);

  const plate = new THREE.Group(); // 🍽️ 접시 (왼손)
  plate.add(mesh(new THREE.CylinderGeometry(0.115, 0.1, 0.016, 20), mat('#ffffff', { rough: 0.35 }), 0, 0, 0));
  plate.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.008, 18), mat('#e8f1ff', { rough: 0.3 }), 0, 0.011, 0));
  plate.position.set(0, -0.01, 0.1); plate.rotation.x = -0.95; plate.visible = false; propL.add(plate);

  const trash = new THREE.Group(); // 🗞️ 구겨진 휴지 (오른손)
  trash.add(mesh(new THREE.SphereGeometry(0.05, 10, 8), mat('#ece6d6', { rough: 1 }), 0, 0, 0));
  trash.add(mesh(new THREE.SphereGeometry(0.032, 8, 6), mat('#ddd5c2', { rough: 1 }), 0.032, 0.03, 0.015));
  trash.add(mesh(new THREE.SphereGeometry(0.028, 8, 6), mat('#f5f0e4', { rough: 1 }), -0.03, 0.02, -0.02));
  trash.position.set(0, -0.02, 0.05); trash.visible = false; propR.add(trash);

  const mic = new THREE.Group(); // 🎤 마이크 (오른손)
  mic.add(mesh(new THREE.CylinderGeometry(0.019, 0.015, 0.13, 10), mat('#2a2f3a', { rough: 0.5 }), 0, 0.01, 0));
  mic.add(mesh(new THREE.SphereGeometry(0.048, 14, 10), mat('#cbd5e1', { rough: 0.3, metal: 0.5 }), 0, 0.105, 0));
  mic.position.set(0, -0.02, 0.05); mic.rotation.x = -0.5; mic.visible = false; propR.add(mic);

  const camera = new THREE.Group(); // 📷 카메라 (오른손)
  camera.add(mesh(new THREE.BoxGeometry(0.15, 0.09, 0.05), mat('#2b303c', { rough: 0.5 }), 0, 0, 0));
  const lens = mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.05, 14), mat('#9fb3c8', { rough: 0.25, metal: 0.5 }), 0, 0, 0.045);
  lens.rotation.x = Math.PI / 2; camera.add(lens);
  camera.add(mesh(new THREE.BoxGeometry(0.05, 0.022, 0.022), mat('#fff3b0', { rough: 0.4 }), -0.04, 0.055, 0.01));
  camera.position.set(0, -0.02, 0.08); camera.visible = false; propR.add(camera);

  const ball = new THREE.Group(); // ⚽ 공 (오른손)
  ball.add(mesh(new THREE.SphereGeometry(0.07, 16, 12), mat('#ff7a3c', { rough: 0.7 }), 0, 0, 0));
  ball.add(mesh(new THREE.CylinderGeometry(0.071, 0.071, 0.02, 16), mat('#ffffff', { rough: 0.7 }), 0, 0, 0));
  ball.position.set(0, -0.02, 0.06); ball.visible = false; propR.add(ball);

  const cupL = cup.clone(); // 🥛 컵 (왼손 · 약 먹을 때)
  cupL.position.set(0, -0.02, 0.05); cupL.visible = false; propL.add(cupL);


  // ---------- 🏫 영고학원 3D TPR 미션 전용 소품 (여권 · 펜 · 여행 가방) ----------
  const passport = new THREE.Group(); // 🛂 여권 (Show your passport)
  passport.add(mesh(new THREE.BoxGeometry(0.12, 0.16, 0.016), mat('#17325e', { rough: 0.55 }), 0, 0, 0));
  passport.add(mesh(new THREE.CircleGeometry(0.026, 16), mGold, 0, 0.03, 0.0095));
  passport.add(mesh(new THREE.BoxGeometry(0.07, 0.012, 0.004), mGold, 0, -0.04, 0.0095));
  passport.position.set(0, -0.02, 0.08);
  passport.rotation.x = -0.1;
  passport.visible = false;
  propR.add(passport);

  const pen = new THREE.Group(); // 🖊️ 펜 (Borrow a pen) — 왼손에 들고 건네는 소품
  pen.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.19, 8), mat('#1d4ed8', { rough: 0.4 }), 0, 0, 0));
  pen.add(mesh(new THREE.ConeGeometry(0.014, 0.03, 8), mGold, 0, 0.105, 0));
  pen.rotation.x = Math.PI / 2.1;
  pen.position.set(0, 0, 0.08);
  pen.visible = false;
  propL.add(pen);

  const suitcase = new THREE.Group(); // 🧳 여행 가방 (Check in your bag)
  suitcase.add(mesh(new THREE.BoxGeometry(0.27, 0.36, 0.16), mat('#0ea5a4', { rough: 0.55, metal: 0.1 }), 0, 0, 0));
  suitcase.add(mesh(new THREE.BoxGeometry(0.28, 0.03, 0.17), mat('#0b7f80', { rough: 0.5 }), 0, 0.15, 0));
  suitcase.add(mesh(new THREE.BoxGeometry(0.11, 0.035, 0.03), mDark, 0, 0.2, 0));
  [-0.09, 0.09].forEach((dx) => {
    const w = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), mDark, dx, -0.19, 0.03);
    w.rotation.z = Math.PI / 2; suitcase.add(w);
  });
  suitcase.add(mesh(new THREE.BoxGeometry(0.14, 0.03, 0.005), mGold, 0, 0.02, 0.081));
  suitcase.position.set(0, -0.34, 0.03);
  suitcase.scale.setScalar(0.8);
  suitcase.visible = false;
  propR.add(suitcase);

  Object.assign(props, { bowl, toothbrush, towel, shirt: shirtProp, pillow, book, question, passport, pen, suitcase,
    pot, steam, ladle, pan, knife, carrot, menu, shoe, box, money, paper, pencil, brush, broom, sponge, plate, trash, mic, camera, ball, cupL });

  // 🪑 의자 — 앉아요(SIT_DOWN) 때 아바타 뒤에 놓이는 바닥 소품
  const chairProp = new THREE.Group();
  chairProp.add(mesh(new THREE.BoxGeometry(0.44, 0.05, 0.38), mat('#c98b52', { rough: 0.75 }), 0, 0.335, -0.06));
  [[-0.18, -0.2], [0.18, -0.2], [-0.18, 0.08], [0.18, 0.08]].forEach(([x, z]) => {
    chairProp.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.335, 8), mat('#8a5428', { rough: 0.8 }), x, 0.1675, z));
  });
  chairProp.add(mesh(new THREE.BoxGeometry(0.44, 0.30, 0.05), mat('#c98b52', { rough: 0.75 }), 0, 0.51, -0.27));
  chairProp.visible = false;
  root.add(chairProp);

  // ---------- 포즈 정의 ----------
  const IDLE = {
    hipY: HIP_Y, torsoX: 0.02, torsoY: 0, headX: 0, headY: 0, headZ: 0,
    shRX: 0.06, shRZ: 0.12, shLX: 0.06, shLZ: -0.12, elRX: -0.22, elLX: -0.22,
    thighRX: 0.02, thighLX: -0.02, kneeRX: 0.05, kneeLX: 0.05, rootY: 0, rootRotY: 0,
  };
  let pose = { ...IDLE };
  let target = { ...IDLE };
  let anim = { name: 'idle', t: 0, dur: 0, onEnd: null };
  let sitLift = 0;      // 좌판 높이 보정 (의자 좌판 y - 0.46)
  let seated = false;   // 의자에 앉아 있는 상태 (sitHold 유지)

  function setProps(visibleList) {
    Object.entries(props).forEach(([k, p]) => { if (k !== 'led') p.visible = visibleList.includes(k); });
  }

  // 각 행동: (p, phase) => p 를 채움
  const ANIMS = {
    idle: (p, ph, t) => {
      p.torsoX = 0.02 + Math.sin(t * 1.6) * 0.012;
      p.headY = Math.sin(t * 0.8) * 0.08;
      p.headX = Math.sin(t * 1.2) * 0.02;
      p.shRZ = 0.12 + Math.sin(t * 1.5) * 0.02;
      p.shLZ = -0.12 - Math.sin(t * 1.5) * 0.02;
    },
    walk: (p, ph) => {
      const s = Math.sin(ph * Math.PI * 2);
      p.thighRX = s * 0.5; p.thighLX = -s * 0.5;
      p.kneeRX = Math.max(0, -s) * 0.7 + 0.1; p.kneeLX = Math.max(0, s) * 0.7 + 0.1;
      p.shRX = -s * 0.45; p.shLX = s * 0.45;
      p.elRX = -0.3; p.elLX = -0.3;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 2)) * 0.035;
    },
    sit: (p, ph) => {
      const k = Math.min(1, ph * 2.4);
      p.hipY = HIP_Y - SIT_DROP * k + sitLift * k;
      p.thighRX = 1.45 * k; p.thighLX = 1.45 * k;
      p.kneeRX = -1.45 * k; p.kneeLX = -1.45 * k;
      p.torsoX = 0.06 + 0.04 * k;
      p.shRX = 0.5 * k; p.shLX = 0.5 * k;
      p.elRX = -0.7 * k; p.elLX = -0.7 * k;
      p.shRZ = 0.22; p.shLZ = -0.22;
    },
    sitHold: (p, ph, t) => {
      p.hipY = HIP_Y - SIT_DROP + sitLift;
      p.thighRX = 1.45; p.thighLX = 1.45; p.kneeRX = -1.45; p.kneeLX = -1.45;
      p.torsoX = 0.10 + Math.sin(t * 1.25) * 0.012;
      p.shRX = 0.5; p.shLX = 0.5; p.elRX = -0.7; p.elLX = -0.7;
      p.shRZ = 0.22; p.shLZ = -0.22;
      p.headY = Math.sin(t * 0.7) * 0.12;
      p.headX = Math.sin(t * 1.1) * 0.025;
    },
    stand: (p, ph) => {
      const k = 1 - Math.min(1, ph * 2.2);
      p.hipY = HIP_Y - SIT_DROP * k + sitLift * k;
      p.thighRX = 1.45 * k; p.thighLX = 1.45 * k;
      p.kneeRX = -1.45 * k; p.kneeLX = -1.45 * k;
      p.torsoX = 0.04 + 0.06 * k;
    },
    jump: (p, ph) => {
      const e = Math.max(0, Math.min(1, (ph - 0.15) / 0.7));
      const up = Math.sin(e * Math.PI);
      const crouch = Math.min(1, Math.max(0, 1 - ph / 0.15) + Math.max(0, (ph - 0.85) / 0.15));
      p.rootY = up * 0.46;
      p.hipY = HIP_Y - 0.12 * crouch;
      p.thighRX = 0.7 * crouch + 0.35 * up; p.thighLX = 0.7 * crouch + 0.35 * up;
      p.kneeRX = -0.9 * crouch - 0.7 * up; p.kneeLX = -0.9 * crouch - 0.7 * up;
      p.shRX = -2.7 * up - 0.4 * crouch; p.shLX = -2.7 * up - 0.4 * crouch;
      p.shRZ = 0.4; p.shLZ = -0.4;
      p.elRX = -0.2; p.elLX = -0.2;
      p.headX = -0.1 * up; p.torsoX = 0.12 * crouch - 0.04 * up;
    },
    clap: (p, ph) => {
      const k = Math.min(1, ph * 4);
      const c = Math.max(0, Math.sin(ph * Math.PI * 14));
      p.shRX = -1.15 * k; p.shLX = -1.15 * k;
      p.shRZ = 0.2 - 0.42 * c; p.shLZ = -0.2 + 0.42 * c;
      p.elRX = -1.35 * k; p.elLX = -1.35 * k;
      p.headX = 0.06 + 0.04 * c; p.torsoX = 0.03;
      p.rootY = 0.015 * c;
    },
    point: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.55 * k; p.shRZ = 0.1; p.elRX = -0.05;
      p.shLX = 0.1; p.elLX = -0.3;
      p.headY = 0.08; p.torsoX = 0.03;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 2)) * 0.012;
    },
    look: (p, ph, t) => {
      p.headY = Math.sin(t * 2.2) * 0.55;
      p.headX = 0.05 + Math.sin(t * 1.1) * 0.05;
      p.torsoY = Math.sin(t * 2.2) * 0.18;
      p.shRX = 0.06; p.shLX = 0.06;
    },
    bow: (p, ph) => {
      const bow = Math.max(0, Math.sin(Math.min(1, ph * 1.12) * Math.PI));
      p.torsoX = 0.05 + 0.72 * bow;
      p.headX = 0.12 + 0.35 * bow;
      p.hipY = HIP_Y - 0.025 * bow;
      p.shRX = 0.25 * bow; p.shLX = 0.25 * bow; p.elRX = -0.3; p.elLX = -0.3;
      p.thighRX = -0.12 * bow; p.thighLX = -0.12 * bow;
    },
    greet: (p, ph) => {
      const w = Math.sin(ph * Math.PI * 6);
      p.shRX = -2.3; p.shRZ = 0.55 + w * 0.45; p.elRX = -0.5 + w * 0.2;
      p.headZ = w * 0.06; p.torsoX = -0.03;
    },
    order: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.5 * k; p.shRZ = 0.32; p.elRX = -0.75;
      p.torsoX = -0.05; p.headX = -0.12; p.headY = 0.14 * Math.sin(ph * Math.PI * 2);
      p.shLX = 0.35; p.elLX = -0.7;
    },
    liftCup: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.15 * k; p.shRZ = 0.28; p.elRX = -1.9 * k;
      p.headX = 0.06; p.torsoX = 0.03;
      p.shLX = 0.2;
    },
    drinkWater: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const lift = Math.max(0, Math.sin(ph * Math.PI));
      p.shRX = -1.0 * k - lift * 0.5; p.shRZ = 0.3; p.elRX = -2.2 * k - lift * 0.4;
      p.headX = -0.28 * lift; p.torsoX = -0.02;
    },
    eatCake: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const bite = Math.max(0, Math.sin(ph * Math.PI * 3));
      p.shRX = -1.15 * k; p.shRZ = 0.3; p.elRX = -2.1 * k - bite * 0.25;
      p.headX = -0.2 * bite; p.headZ = 0.04 * bite;
    },
    wait: (p, ph, t) => {
      p.shRX = -1.05; p.shRZ = 0.3; p.elRX = -1.5;
      p.headX = 0.14; p.torsoX = 0.05;
      p.rootY = Math.abs(Math.sin(t * 2.4)) * 0.02;
      p.headY = Math.sin(t * 1.1) * 0.25;
      p.hipY = HIP_Y + Math.sin(t * 2.4) * 0.008;
    },
    pay: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.25 * k; p.shRZ = 0.22; p.elRX = -0.55;
      p.headX = 0.1; p.torsoX = 0.06 * k;
    },
    thank: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const bow = Math.max(0, Math.sin(ph * Math.PI * 2)) * 0.4;
      p.shRX = -0.85 * k; p.shLX = -0.85 * k; p.shRZ = 0.42; p.shLZ = -0.42;
      p.elRX = -1.5 * k; p.elLX = -1.5 * k;
      p.torsoX = 0.08 + bow * 0.5; p.headX = 0.1 + bow * 0.3;
    },
    orderIced: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.55 * k; p.shRZ = 0.42; p.elRX = -0.8;
      p.headX = -0.1; p.headY = 0.12 * Math.sin(ph * Math.PI * 2);
    },
    askReceipt: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.2 * k; p.shRZ = 0.18; p.elRX = -0.8;
      p.headX = 0.16; p.torsoX = 0.05;
    },
    moveSeat: (p, ph) => {
      const s = Math.sin(ph * Math.PI * 3);
      p.shRX = -0.9; p.shLX = -0.5;
      p.torsoY = 0.25 * s; p.headY = 0.3 * s;
      p.rootY = Math.abs(s) * 0.03;
      p.thighRX = s * 0.3; p.thighLX = -s * 0.3;
    },
    askWifi: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shLX = -1.25 * k; p.shLZ = -0.2; p.elLX = -1.5 * k;
      p.headX = 0.34 * k; p.headZ = -0.05; p.torsoX = 0.06;
    },
    takeout: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -0.55 * k; p.shRZ = 0.3; p.elRX = -0.55;
      p.headX = 0.12; p.torsoX = 0.06;
    },
    addSugar: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const shake = Math.sin(ph * Math.PI * 8) * 0.1;
      p.shRX = -1.5 * k; p.shRZ = 0.35 + shake; p.elRX = -1.45;
      p.headX = 0.2; p.torsoX = 0.03;
    },
    bringStraw: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.35 * k; p.shRZ = 0.12; p.elRX = -0.45;
      p.headX = 0.14;
    },
    waitBuzzer: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.1 * k; p.shRZ = 0.28; p.elRX = -1.15;
      p.headX = 0.3;
      p.hipY = HIP_Y + Math.abs(Math.sin(ph * Math.PI * 4)) * 0.018;
    },
    tidyTray: (p, ph) => {
      const k = Math.min(1, ph * 2.6);
      const bow = Math.max(0, Math.sin(ph * Math.PI * 2));
      p.torsoX = 0.08 + 0.55 * bow * k;
      p.hipY = HIP_Y - 0.05 * bow * k;
      p.shLX = -0.9 * k; p.shRX = -0.9 * k; p.elLX = -0.9; p.elRX = -0.9;
      p.thighRX = 0.28 * bow; p.kneeRX = -0.35 * bow;
    },
    bye: (p, ph) => {
      const w = Math.sin(ph * Math.PI * 8);
      p.shRX = -2.35; p.shRZ = 0.6 + w * 0.4; p.elRX = -0.3 + w * 0.15;
      p.headZ = w * 0.05; p.torsoX = -0.04;
    },
    celebrate: (p, ph, t) => {
      const j = Math.abs(Math.sin(t * 7));
      p.rootY = j * 0.16;
      p.shRX = -2.7; p.shLX = -2.7; p.shRZ = 0.35; p.shLZ = -0.35;
      p.elRX = -0.3; p.elLX = -0.3;
      p.headX = -0.08;
    },
    listen: (p, ph, t) => {
      p.headZ = 0.16 + Math.sin(t * 2) * 0.03;
      p.headX = 0.08;
      p.torsoY = 0.06;
    },
    // 🏪 편의점 · 🏥 병원 · 🚇 지하철 테마용 동작
    pickUp: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const lift = Math.max(0, Math.sin(ph * Math.PI));
      p.shRX = -1.15 * k - lift * 0.55; p.shRZ = 0.28; p.elRX = -0.9 * k - lift * 0.7;
      p.headX = 0.14 - lift * 0.2; p.torsoX = 0.05 + 0.22 * (1 - Math.min(1, ph * 2));
      p.shLX = 0.15; p.elLX = -0.4;
    },
    heat: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const press = Math.abs(Math.sin(ph * Math.PI * 6));
      p.shRX = -1.5 * k - press * 0.15; p.shRZ = 0.18; p.elRX = -0.5 - press * 0.55;
      p.shLX = -0.25 * k; p.elLX = -0.5;
      p.headX = 0.1; p.torsoX = 0.04;
    },
    chargeCard: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const tap = Math.max(0, Math.sin(ph * Math.PI * 4));
      p.shRX = -1.25 * k; p.shRZ = 0.2; p.elRX = -0.5 - tap * 0.45;
      p.headX = 0.18; p.torsoX = 0.06;
    },
    inject: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const poke = Math.max(0, Math.sin(ph * Math.PI * 3));
      p.shLX = -0.85 * k; p.shLZ = -0.5; p.elLX = -1.1 * k;
      p.shRX = -0.9 * k - poke * 0.25; p.shRZ = 0.32; p.elRX = -1.25 * k;
      p.headX = 0.22; p.headZ = -0.12 * k; p.torsoX = 0.04;
    },
    takeMedicine: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const sip = Math.max(0, Math.sin(ph * Math.PI * 3));
      p.shRX = -1.05 * k - sip * 0.5; p.shRZ = 0.3; p.elRX = -2.0 * k - sip * 0.35;
      p.headX = -0.22 * sip + 0.05; p.torsoX = 0.04;
    },
  };

  // 애니메이션별 소품·지속시간
  const ANIM_META = {
    idle: { props: [], dur: 0, loop: true },
    walk: { props: [], dur: 0, loop: true },
    listen: { props: [], dur: 0, loop: true },
    sitHold: { props: [], dur: 0, loop: true },
    look: { props: [], dur: 2.2 },
    jump: { props: [], dur: 1.5 },
    clap: { props: [], dur: 2.2 },
    point: { props: [], dur: 2.0 },
    bow: { props: [], dur: 2.2 },
    sit: { props: [], dur: 1.4 },
    stand: { props: [], dur: 1.2 },
    greet: { props: [], dur: 2.0 },
    order: { props: [], dur: 2.0 },
    liftCup: { props: ['cup'], dur: 2.2 },
    drinkWater: { props: ['cup'], dur: 2.4 },
    eatCake: { props: ['cake'], dur: 2.6 },
    wait: { props: [], dur: 2.2 },
    pay: { props: ['card'], dur: 2.2 },
    thank: { props: [], dur: 2.2 },
    orderIced: { props: ['iceCup'], dur: 2.2 },
    askReceipt: { props: ['receipt'], dur: 2.2 },
    moveSeat: { props: [], dur: 2.0 },
    askWifi: { props: ['phone'], dur: 2.6 },
    takeout: { props: ['bag'], dur: 2.2 },
    addSugar: { props: ['sugar'], dur: 2.4 },
    bringStraw: { props: ['straw'], dur: 2.0 },
    waitBuzzer: { props: ['buzzer'], dur: 2.6 },
    tidyTray: { props: ['tray'], dur: 2.6 },
    bye: { props: [], dur: 2.2 },
    pickUp: { props: ['snack'], dur: 2.2 },
    heat: { props: [], dur: 2.4 },
    chargeCard: { props: ['card'], dur: 2.2 },
    inject: { props: ['syringe'], dur: 2.6 },
    takeMedicine: { props: ['pill'], dur: 2.6 },
    openBook: { props: ['book'], dur: 2.4 },
    raiseHand: { props: [], dur: 2.0 },
    turnAround: { props: [], dur: 1.5 },
    showPassport: { props: ['passport'], dur: 2.2 },
    checkinBag: { props: ['suitcase'], dur: 2.4 },
    findRestroom: { props: [], dur: 2.4 },
    takeSeat: { props: [], dur: 2.2 },
    borrowPen: { props: ['pen'], dur: 2.2 },
    present: { props: [], dur: 2.8 },
    celebrate: { props: [], dur: 0, loop: true },
  };

  let spinBase = null;
  function play(name, { onEnd = null } = {}) {
    const meta = ANIM_META[name] || ANIM_META.idle;
    if (name !== 'sit' && name !== 'sitHold') seated = false;
    if (chairProp) chairProp.visible = false;
    if (name === 'turnAround') spinBase = (faceTargetY != null) ? faceTargetY : root.rotation.y;
    anim = { name: ANIMS[name] ? name : 'idle', t: 0, dur: meta.dur, onEnd, loop: !!meta.loop, startT: null };
    setProps(meta.props || []);
    if (name === 'celebrate') { setProps([]); }
  }

  // ---------- 🎬 제자리 동사 액션 챌린지 — 재사용 모션 템플릿 ----------
  // verbs.json 의 motionTemplate 이름으로 재생하고, prop 으로 소품만 바꿔 끼웁니다.
  // 새 동사가 생기면 여기 16개 템플릿 중 하나를 고르고 소품만 바꾸면 됩니다 (애니메이션 하드코딩 0).
  let activeProp = 'none';
  const TPL_ANIMS = {
    HOLD_TO_MOUTH: (p, ph) => {
      const k = Math.min(1, ph * 3.2);
      const bite = 0.5 + 0.5 * Math.sin(Math.max(0, (ph - 0.12) * Math.PI * 4));
      const brush = activeProp === 'toothbrush' ? Math.sin(ph * Math.PI * 14) * 0.16 : 0;
      p.shRX = -1.16 * k; p.shRZ = 0.3 + brush; p.elRX = -1.98 * k - bite * 0.22 * k;
      p.headX = -0.17 * bite * k + 0.05 * (1 - k); p.headZ = 0.05 * bite * k;
      p.torsoX = 0.03; p.shLX = 0.1; p.elLX = -0.4;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 2)) * 0.012;
    },
    SLEEP_REST: (p, ph, t) => {
      const k = Math.min(1, ph * 2.4);
      p.hipY = HIP_Y - 0.17 * k;
      p.thighRX = 1.35 * k; p.thighLX = 1.35 * k; p.kneeRX = -1.35 * k; p.kneeLX = -1.35 * k;
      p.torsoX = 0.16 * k; p.headX = 0.26 * k; p.headZ = 0.38 * k;
      p.shRX = -1.25 * k; p.shRZ = 0.55; p.elRX = -1.9 * k;
      p.shLX = -1.25 * k; p.shLZ = -0.55; p.elLX = -1.9 * k;
      p.rootY = Math.sin(t * 2) * 0.012;
    },
    RUN_IN_PLACE: (p, ph) => {
      const s = Math.sin(ph * Math.PI * 10);
      p.thighRX = s * 0.85; p.thighLX = -s * 0.85;
      p.kneeRX = Math.max(0, -s) * 1.1 + 0.15; p.kneeLX = Math.max(0, s) * 1.1 + 0.15;
      p.shRX = -s * 0.75 - 0.25; p.shLX = s * 0.75 - 0.25;
      p.elRX = -1.2; p.elLX = -1.2; p.torsoX = 0.14; p.headX = -0.06;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 10)) * 0.05;
    },
    WALK_IN_PLACE: (p, ph) => {
      const s = Math.sin(ph * Math.PI * 6);
      p.thighRX = s * 0.5; p.thighLX = -s * 0.5;
      p.kneeRX = Math.max(0, -s) * 0.7 + 0.1; p.kneeLX = Math.max(0, s) * 0.7 + 0.1;
      p.shRX = -s * 0.4; p.shLX = s * 0.4; p.elRX = -0.4; p.elLX = -0.4;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 6)) * 0.025;
    },
    SIT_DOWN: (p, ph, t) => {
      const down = Math.min(1, ph * 3);
      p.hipY = HIP_Y - SIT_DROP * down;
      p.thighRX = 1.45 * down; p.thighLX = 1.45 * down; p.kneeRX = -1.45 * down; p.kneeLX = -1.45 * down;
      p.torsoX = 0.06 + 0.05 * down;
      p.shRX = 0.45 * down; p.shLX = 0.45 * down; p.elRX = -0.65 * down; p.elLX = -0.65 * down;
      p.shRZ = 0.2; p.shLZ = -0.2;
      p.headY = Math.sin(t * 1.5) * 0.12;
    },
    STAND_WAVE: (p, ph) => {
      const rise = Math.min(1, ph * 2.6);
      p.hipY = HIP_Y - 0.15 * (1 - rise);
      p.thighRX = 0.9 * (1 - rise); p.thighLX = 0.9 * (1 - rise);
      p.kneeRX = -0.9 * (1 - rise); p.kneeLX = -0.9 * (1 - rise);
      const w = Math.sin(ph * Math.PI * 5);
      const armUp = Math.min(1, Math.max(0, (ph - 0.18) / 0.28));
      p.shRX = -2.5 * armUp; p.shLX = -1.0 * armUp;
      p.shRZ = 0.35 + w * 0.35 * armUp; p.elRX = -0.4 + w * 0.15;
      p.headX = -0.1 * armUp; p.torsoX = -0.02;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 4)) * 0.015 * rise;
    },
    CALL_PHONE: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shLX = -1.35 * k; p.shLZ = -0.62 * k; p.elLX = -2.15 * k;
      p.headZ = 0.1 * k; p.headX = 0.04;
      const talk = Math.sin(ph * Math.PI * 6);
      p.shRX = -0.55 * k; p.elRX = -0.9; p.shRZ = 0.25 + talk * 0.08;
      p.torsoY = Math.sin(ph * Math.PI * 2) * 0.1;
      p.headY = Math.sin(ph * Math.PI * 3) * 0.1;
    },
    ANSWER_PHONE: (p, ph) => {
      const k = Math.min(1, ph * 4);
      const buzz = Math.sin(ph * Math.PI * 10) * (1 - k);
      p.shLX = -1.35 * k; p.shLZ = -0.62 * k + buzz * 0.15; p.elLX = -2.1 * k;
      p.headZ = 0.12 * k; p.headY = 0.05 * k;
      p.shRX = -0.75 * k; p.elRX = -0.5; p.shRZ = 0.2;
      p.headX = 0.05 + Math.sin(ph * Math.PI * 5) * 0.06 * k;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 5)) * 0.02 * k;
    },
    STUDY_READ: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.25 * k; p.shLX = -1.25 * k; p.shRZ = 0.28; p.shLZ = -0.28;
      p.elRX = -1.45 * k; p.elLX = -1.45 * k;
      p.headX = 0.18 + Math.sin(ph * Math.PI * 4) * 0.05; p.torsoX = 0.04;
      p.headY = Math.sin(ph * Math.PI * 1.5) * 0.12;
    },
    HAPPY_LAUGH: (p, ph) => {
      const j = Math.abs(Math.sin(ph * Math.PI * 5));
      p.rootY = j * 0.07; p.torsoX = 0.08 - j * 0.12; p.headX = -0.15 * j;
      p.shRX = -0.9; p.shLX = -0.9; p.shRZ = 0.55 + j * 0.15; p.shLZ = -0.55 - j * 0.15;
      p.elRX = -1.55; p.elLX = -1.55; p.hipY = HIP_Y - 0.018 * (1 - j);
    },
    SPLASH_WASH: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const rub = Math.sin(ph * Math.PI * 10);
      p.shRX = -1.5 * k; p.shRZ = 0.34 + rub * 0.14; p.elRX = -2.0 * k;
      p.shLX = -1.5 * k; p.shLZ = -0.34 + rub * 0.14; p.elLX = -2.0 * k;
      p.headX = 0.1 + Math.sin(ph * Math.PI * 6) * 0.08; p.headZ = Math.sin(ph * Math.PI * 5) * 0.12;
      p.torsoX = 0.05;
    },
    DRESS_UP: (p, ph) => {
      const k = Math.min(1, ph * 2.4);
      const pull = Math.max(0, Math.sin(ph * Math.PI));
      p.shRX = -2.7 * k + pull * 0.9; p.shLX = -2.7 * k + pull * 0.9;
      p.shRZ = 0.25; p.shLZ = -0.25;
      p.elRX = -0.5 - pull * 0.8; p.elLX = -0.5 - pull * 0.8;
      p.headX = -0.15 * k + pull * 0.25;
      p.torsoX = Math.sin(ph * Math.PI * 4) * 0.06;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 3)) * 0.02;
    },
    PAY_BUY: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const nod = Math.max(0, Math.sin(ph * Math.PI * 2));
      p.shRX = -1.5 * k; p.shRZ = 0.18; p.elRX = -0.45 * k;
      p.headX = 0.08 + nod * 0.18; p.torsoX = 0.04 + nod * 0.1;
      p.shLX = -0.7 * k; p.elLX = -0.8;
      p.rootY = Math.abs(nod) * 0.02;
    },
    WAVE_HELLO: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const w = Math.sin(ph * Math.PI * 8);
      p.shRX = -2.25 * k; p.shRZ = 0.55 + w * 0.4; p.elRX = -0.45 + w * 0.18;
      p.shLX = -1.6 * k; p.shLZ = -0.5 - w * 0.3; p.elLX = -0.5;
      p.headZ = w * 0.06; p.torsoX = -0.03 + Math.max(0, Math.sin(ph * Math.PI * 2)) * 0.25;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 4)) * 0.025;
    },
    TALK_SPEAK: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const g = Math.sin(ph * Math.PI * 5);
      p.shRX = -1.15 * k - g * 0.2; p.shRZ = 0.35 + g * 0.15; p.elRX = -0.85;
      p.shLX = -1.05 * k + g * 0.2; p.shLZ = -0.35 - g * 0.15; p.elLX = -0.85;
      p.headX = -0.02 + Math.sin(ph * Math.PI * 6) * 0.06; p.headY = Math.sin(ph * Math.PI * 2) * 0.16;
      p.torsoX = -0.02; p.rootY = Math.abs(g) * 0.018;
    },
    TALK_ASK: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const lean = Math.max(0, Math.sin(ph * Math.PI * 2));
      p.shRX = -1.65 * k; p.shRZ = 0.22; p.elRX = -0.85 * k;
      p.headX = -0.08 + lean * 0.22; p.headY = 0.08 * Math.sin(ph * Math.PI * 2);
      p.torsoX = 0.02 + lean * 0.12;
      p.shLX = -0.55 * k; p.elLX = -0.7; p.rootY = lean * 0.02;
    },
    // ---------- 4~10팩 (42동사) 신규 템플릿 — 소품 + 몸짓으로 60동사를 눈으로 구분 ----------
    COOK_STIR: (p, ph) => { // 🍳 요리해요 — 냄비(왼손) + 국자(오른손) 젓기
      const k = Math.min(1, ph * 3);
      const st = Math.sin(ph * Math.PI * 10);
      p.shLX = -0.95 * k; p.shLZ = -0.25; p.elLX = -1.25 * k;
      p.shRX = -0.9 * k; p.shRZ = 0.3 + st * 0.12; p.elRX = -1.3 * k + st * 0.12;
      p.headX = 0.18 * k; p.torsoX = 0.08 * k;
      p.rootY = Math.abs(st) * 0.012;
    },
    CHOP_CUT: (p, ph) => { // 🔪 잘라요 — 당근(왼손) + 칼(오른손) 도마질
      const k = Math.min(1, ph * 3);
      const chop = Math.pow(Math.abs(Math.sin(ph * Math.PI * 10)), 2);
      p.shLX = -0.95 * k; p.shLZ = -0.3; p.elLX = -1.35 * k;
      p.shRX = -0.95 * k - chop * 0.2; p.shRZ = 0.36; p.elRX = -1.25 * k - chop * 0.5;
      p.headX = 0.24 * k; p.torsoX = 0.1 * k;
      p.rootY = chop * 0.008;
    },
    PAN_FLIP: (p, ph) => { // 🥘 볶아요 — 프라이팬(오른손)을 위아래로 toss
      const k = Math.min(1, ph * 3);
      const flick = Math.max(0, Math.sin(ph * Math.PI * 4));
      p.shRX = -1.15 * k - flick * 0.35; p.shRZ = 0.18; p.elRX = -0.85 * k + flick * 0.5;
      p.shLX = -0.75 * k; p.shLZ = -0.28; p.elLX = -1.1 * k;
      p.headX = 0.14 * k; p.torsoX = 0.05 * k;
      p.rootY = flick * 0.025;
      p.kneeRX = flick * 0.15; p.kneeLX = flick * 0.15;
    },
    BOIL_POT: (p, ph, t) => { // ♨️ 끓여요 — 냄비(왼손)에서 김 모락모락 + 오른손 부채질
      const k = Math.min(1, ph * 3);
      const fan = Math.sin(ph * Math.PI * 8);
      p.shLX = -1.0 * k; p.shLZ = -0.24; p.elLX = -1.25 * k;
      p.shRX = -1.05 * k; p.shRZ = 0.42 + fan * 0.22; p.elRX = -1.35 * k + fan * 0.15;
      p.headX = 0.2 * k; p.torsoX = 0.08 * k;
      p.headY = Math.sin(t * 2.2) * 0.08;
      p.rootY = Math.abs(fan) * 0.012;
    },
    ORDER_CALL: (p, ph) => { // 📋 주문해요 — 메뉴판 들고 손 번쩍 들어 주문
      const k = Math.min(1, ph * 3);
      const call = Math.sin(ph * Math.PI * 4);
      p.shLX = -1.1 * k; p.shLZ = -0.28; p.elLX = -1.0 * k;
      p.shRX = -2.2 * k; p.shRZ = 0.45 + call * 0.35; p.elRX = -0.35 + call * 0.2;
      p.headX = -0.08 * k + Math.max(0, Math.sin(ph * Math.PI * 2)) * 0.25;
      p.torsoX = -0.02;
      p.rootY = Math.abs(call) * 0.015 * k;
    },
    POINT_PICK: (p, ph) => { // 🛒 골라요 — 좌우를 살피며 손가락으로 콕
      const k = Math.min(1, ph * 3);
      const scan = Math.sin(ph * Math.PI * 3);
      p.shRX = -1.45 * k; p.shRZ = 0.05 + scan * 0.25; p.elRX = -0.1;
      p.shLX = 0.25; p.elLX = -0.5;
      p.headY = scan * 0.35; p.torsoY = scan * 0.1;
      p.headX = 0.05 + Math.max(0, Math.sin(ph * Math.PI * 4)) * 0.12;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 3)) * 0.012;
    },
    TRY_ON: (p, ph) => { // 🧥 입어 봐요 — 옷을 몸 앞에 대고 좌우로 비춰 보기
      const k = Math.min(1, ph * 3);
      const look = Math.sin(ph * Math.PI * 4);
      p.shRX = -1.15 * k; p.shRZ = 0.38; p.elRX = -1.45 * k;
      p.shLX = -1.05 * k; p.shLZ = -0.38; p.elLX = -1.35 * k;
      p.headZ = look * 0.16; p.headX = 0.1 * k; p.headY = look * 0.14;
      p.torsoY = look * 0.22;
      p.rootY = Math.abs(look) * 0.012;
    },
    TRY_SHOE: (p, ph) => { // 👟 신어 봐요 — 몸을 굽혀 발에 신발을 끼워 보고 흔들어 보기
      const k = Math.min(1, ph * 3);
      const wig = Math.sin(ph * Math.PI * 8);
      p.hipY = HIP_Y - 0.17 * k;
      p.torsoX = 0.62 * k; p.headX = 0.22 * k;
      p.thighRX = 1.05 * k; p.kneeRX = -1.15 * k - wig * 0.08;
      p.shRX = -0.55 * k + wig * 0.05; p.shRZ = 0.15; p.elRX = -0.55 * k;
      p.shLX = 0.25 * k; p.elLX = -0.35 * k;
      p.rootY = 0;
    },
    SELL_GIVE: (p, ph) => { // 💰 팔아요 — 상자(왼손) 내밀고 오른손으로 돈 받기
      const k = Math.min(1, ph * 3);
      const give = Math.max(0, Math.sin(ph * Math.PI * 2));
      p.shLX = -1.3 * k - give * 0.3; p.shLZ = -0.22; p.elLX = -0.55 * k;
      p.shRX = -1.2 * k; p.shRZ = 0.25; p.elRX = -0.65 * k;
      p.headX = 0.08 + give * 0.16; p.torsoX = 0.04 + give * 0.1;
      p.rootY = give * 0.012;
    },
    SWAP_GIVE: (p, ph) => { // 🔁 교환해요 — 가방(오른손)↔상자(왼손) 번갈아 내밀기
      const k = Math.min(1, ph * 3);
      const sw = Math.sin(ph * Math.PI * 4);
      p.shRX = -1.25 * k; p.shRZ = 0.2 + Math.max(0, sw) * 0.2; p.elRX = -0.7 * k;
      p.shLX = -1.1 * k; p.shLZ = -0.2 - Math.max(0, -sw) * 0.2; p.elLX = -0.75 * k;
      p.headY = sw * 0.2; p.headX = 0.06;
      p.torsoY = sw * 0.12;
      p.rootY = Math.abs(sw) * 0.012;
    },
    PACK_BAG: (p, ph) => { // 🎁 포장해요 — 봉투(오른손)에 물건을 넣고 싸기
      const k = Math.min(1, ph * 3);
      const put = Math.max(0, Math.sin(ph * Math.PI * 3));
      p.shRX = -0.95 * k - put * 0.2; p.shRZ = 0.32; p.elRX = -1.15 * k - put * 0.3;
      p.shLX = -0.95 * k; p.shLZ = -0.32; p.elLX = -1.25 * k;
      p.headX = 0.22 * k; p.torsoX = 0.1 * k;
      p.kneeRX = put * 0.12; p.kneeLX = put * 0.12;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 4)) * 0.008;
    },
    STUDY_DESK: (p, ph) => { // 📚 공부해요 — 의자에 앉아 책(왼손) 보며 연필(오른손)로 쓰기
      const k = Math.min(1, ph * 3);
      const write = Math.sin(ph * Math.PI * 12);
      p.hipY = HIP_Y - 0.17 * k;
      p.thighRX = 1.35 * k; p.thighLX = 1.35 * k; p.kneeRX = -1.35 * k; p.kneeLX = -1.35 * k;
      p.torsoX = 0.16 * k; p.headX = 0.24 * k;
      p.shLX = -0.95 * k; p.shLZ = -0.3; p.elLX = -1.25 * k;
      p.shRX = -0.95 * k; p.shRZ = 0.32 + write * 0.08; p.elRX = -1.3 * k + write * 0.1;
      p.rootY = 0;
    },
    WRITE_BOARD: (p, ph) => { // ✍️ 써요 — 칠판에 연필(오른손)로 크게 쓰기
      const k = Math.min(1, ph * 3);
      const strokes = Math.sin(ph * Math.PI * 8);
      p.shRX = -1.95 * k; p.shRZ = 0.1 + strokes * 0.22; p.elRX = -0.25;
      p.shLX = 0.2; p.elLX = -0.4;
      p.headX = -0.05; p.headY = strokes * 0.14;
      p.torsoX = -0.02; p.rootY = Math.abs(strokes) * 0.01;
    },
    RAISE_ANSWER: (p, ph) => { // 🙋 대답해요 — 손 번쩍 들고 "저요!"
      const k = Math.min(1, Math.max(0, ph * 5));
      const wave = Math.sin(ph * Math.PI * 10);
      p.shRX = -2.75 * k; p.shRZ = 0.15 + wave * 0.25; p.elRX = -0.1;
      p.shLX = 0.1; p.elLX = -0.5;
      p.headX = -0.06 - Math.max(0, Math.sin((ph - 0.35) * Math.PI * 3)) * 0.1;
      p.torsoX = -0.03;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 5)) * 0.04 * k;
      p.hipY = HIP_Y + Math.abs(wave) * 0.02 * k;
    },
    MEMORIZE_TAP: (p, ph, t) => { // 🧠 외워요 — 관자놀이를 톡톡 두드리며 좌우로 흔들어 외우기
      const k = Math.min(1, ph * 3);
      const tap = Math.sin(t * 8);
      const sway = Math.sin(ph * Math.PI * 3);
      p.shRX = -2.45 * k; p.shRZ = 0.75; p.elRX = -2.05 * k + tap * 0.08;
      p.shLX = 0.2; p.elLX = -0.5;
      p.headZ = 0.22 * k; p.headX = -0.04 * k; p.headY = sway * 0.08;
      p.torsoY = sway * 0.18;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 6)) * 0.012;
    },
    PRESENT_TALK: (p, ph) => { // 📢 발표해요 — 종이(왼손) 들고 자신 있게 손짓하며 발표
      const k = Math.min(1, ph * 3);
      const speak = Math.sin(ph * Math.PI * 6);
      p.shLX = -1.15 * k; p.shLZ = -0.25; p.elLX = -1.3 * k;
      p.shRX = -1.3 * k - speak * 0.25; p.shRZ = 0.3 + speak * 0.18; p.elRX = -0.8;
      p.headX = -0.08; p.headY = speak * 0.16; p.torsoX = -0.04;
      p.rootY = Math.abs(speak) * 0.015;
    },
    LEARN_NOD: (p, ph) => { // 🎓 배워요 — 귀에 손을 대고 듣다가 고개 끄덕 "아하!"
      const k = Math.min(1, ph * 3);
      const nod = Math.max(0, Math.sin(ph * Math.PI * 4));
      const aha = Math.max(0, Math.sin((ph - 0.72) * Math.PI * 4));
      p.shRX = -1.05 * k; p.shRZ = 0.4; p.elRX = -1.9 * k;
      p.shLX = 0.35 * k; p.elLX = -0.7 * k;
      p.headX = 0.1 + nod * 0.22;
      p.headZ = 0.08;
      p.torsoX = 0.04 + nod * 0.06;
      p.rootY = Math.abs(nod) * 0.012;
      if (aha > 0.01) { p.shLX = -1.5 - aha * 0.7; p.elLX = -0.3; }
    },
    SWEEP_BROOM: (p, ph) => { // 🧹 청소해요 — 빗자루(오른손) 좌우로 쓸기
      const k = Math.min(1, ph * 3);
      const sw = Math.sin(ph * Math.PI * 6);
      p.shRX = -1.05 * k; p.shRZ = 0.15 + sw * 0.25; p.elRX = -0.7 * k;
      p.shLX = -0.95 * k; p.shLZ = -0.05 + sw * 0.2; p.elLX = -0.85 * k;
      p.torsoY = sw * 0.28; p.torsoX = 0.14 * k;
      p.headX = 0.16 * k; p.headY = sw * 0.15;
      p.rootY = Math.abs(sw) * 0.01;
      p.thighRX = sw * 0.12; p.thighLX = -sw * 0.12;
    },
    WIPE_CLOTH: (p, ph) => { // 🧻 닦아요 — 수건(오른손)으로 책상 닦기
      const k = Math.min(1, ph * 3);
      const rub = Math.sin(ph * Math.PI * 12);
      const rub2 = Math.cos(ph * Math.PI * 12);
      p.shRX = -1.25 * k; p.shRZ = 0.22 + rub * 0.16; p.elRX = -0.75 * k + rub2 * 0.12;
      p.shLX = 0.3; p.elLX = -0.5;
      p.torsoX = 0.22 * k; p.headX = 0.22 * k; p.headY = rub * 0.1;
      p.kneeRX = 0.18 * k; p.kneeLX = 0.18 * k; p.hipY = HIP_Y - 0.05 * k;
      p.rootY = Math.abs(rub) * 0.01;
    },
    WASH_DISH: (p, ph) => { // 🍽️ 설거지해요 — 접시(왼손) + 수세미(오른손)로 문지르기
      const k = Math.min(1, ph * 3);
      const scrub = Math.sin(ph * Math.PI * 14);
      p.shLX = -1.05 * k; p.shLZ = -0.3; p.elLX = -1.35 * k;
      p.shRX = -1.05 * k; p.shRZ = 0.32 + scrub * 0.12; p.elRX = -1.3 * k + scrub * 0.12;
      p.headX = 0.2 * k; p.torsoX = 0.1 * k;
      p.rootY = Math.abs(scrub) * 0.008;
    },
    HANG_LAUNDRY: (p, ph) => { // 🧺 빨래해요 — 옷(오른손)을 높이 들고 널기
      const k = Math.min(1, ph * 3);
      const reach = Math.max(0, Math.sin(ph * Math.PI * 3));
      const shake = Math.sin(ph * Math.PI * 8);
      p.shRX = -2.1 * k - reach * 0.55; p.shRZ = 0.3 + shake * 0.15; p.elRX = -0.5 - reach * 0.3;
      p.shLX = -1.7 * k - reach * 0.4; p.shLZ = -0.32; p.elLX = -0.7;
      p.headX = -0.18 * k; p.torsoX = -0.05 * k;
      p.rootY = reach * 0.06;
      p.thighRX = -0.05; p.thighLX = -0.05;
    },
    THROW_TRASH: (p, ph) => { // 🗑️ 버려요 — 휴지(오른손)를 움켜쥐고 휙 던지기
      const k = Math.min(1, ph * 3);
      const up = Math.min(1, Math.max(0, (ph - 0.15) / 0.25));
      const toss = Math.max(0, Math.sin((ph - 0.4) * Math.PI * 2.5));
      p.hipY = HIP_Y - 0.09 * Math.min(1, ph * 4);
      p.torsoX = 0.3 + 0.12 * Math.min(1, ph * 3);
      p.shRX = -0.55 - up * 1.2 + toss * 0.7; p.shRZ = 0.2; p.elRX = -0.5 - up * 0.9 + toss * 0.6;
      p.shLX = 0.2; p.elLX = -0.4;
      p.headX = 0.2;
      p.rootY = toss * 0.02;
    },
    TIDY_BOX: (p, ph) => { // 📦 정리해요 — 상자(왼손)에 물건을 차곡차곡 담기
      const k = Math.min(1, ph * 3);
      const bend = Math.max(0, Math.sin(ph * Math.PI * 4));
      p.shLX = -1.0 * k; p.shLZ = -0.25; p.elLX = -1.15 * k;
      p.shRX = -1.05 * k - bend * 0.3; p.shRZ = 0.3; p.elRX = -1.2 * k - bend * 0.2;
      p.torsoX = 0.12 * k + bend * 0.26;
      p.headX = 0.14 * k + bend * 0.16;
      p.hipY = HIP_Y - bend * 0.06;
      p.rootY = Math.abs(bend) * 0.008;
    },
    CRY_SOB: (p, ph, t) => { // 😢 울어요 — 두 주먹으로 눈을 비비며 오열
      const k = Math.min(1, ph * 3);
      const sob = Math.sin(t * 11);
      p.shRX = -1.75 * k; p.shRZ = 0.52 + sob * 0.05; p.elRX = -2.05 * k;
      p.shLX = -1.75 * k; p.shLZ = -0.52 - sob * 0.05; p.elLX = -2.05 * k;
      p.headX = 0.2 * k + sob * 0.05; p.torsoX = 0.08 * k;
      p.rootY = Math.abs(sob) * 0.012 * k;
      p.hipY = HIP_Y - 0.012 * Math.abs(sob) * k;
    },
    ANGRY_STOMP: (p, ph) => { // 😠 화나요 — 주먹 쥐고 발 구르며 고개 흔들기
      const k = Math.min(1, ph * 3);
      const stomp = Math.abs(Math.sin(ph * Math.PI * 4));
      const alt = Math.sin(ph * Math.PI * 4);
      p.shRX = -0.95 * k; p.shRZ = 0.75; p.elRX = -1.7 * k;
      p.shLX = -0.95 * k; p.shLZ = -0.75; p.elLX = -1.7 * k;
      p.headX = 0.05; p.headY = Math.sin(ph * Math.PI * 8) * 0.18; p.headZ = 0.06;
      p.torsoX = -0.04 + stomp * 0.05;
      p.thighRX = Math.max(0, alt) * 0.5; p.kneeRX = -Math.max(0, alt) * 0.6;
      p.rootY = stomp * 0.03;
      p.hipY = HIP_Y - stomp * 0.018;
    },
    HURT_HOLD: (p, ph, t) => { // 🤒 아파요 — 배를 두 손으로 감싸고 앓기
      const k = Math.min(1, ph * 3);
      const ow = Math.sin(t * 5);
      p.shRX = -0.8 * k; p.shRZ = 0.62; p.elRX = -1.75 * k;
      p.shLX = -0.8 * k; p.shLZ = -0.62; p.elLX = -1.75 * k;
      p.headX = 0.24 * k; p.torsoX = 0.2 * k; p.headZ = ow * 0.1; p.torsoY = ow * 0.08;
      p.kneeRX = 0.2 * k; p.kneeLX = 0.2 * k; p.hipY = HIP_Y - 0.06 * k;
    },
    REST_FAN: (p, ph) => { // 😌 쉬어요 — 의자에 앉아 수건(오른손)으로 땀 닦고 부채질
      const k = Math.min(1, ph * 3);
      const fan = Math.sin(ph * Math.PI * 8);
      p.hipY = HIP_Y - 0.17 * k;
      p.thighRX = 1.35 * k; p.thighLX = 1.35 * k; p.kneeRX = -1.35 * k; p.kneeLX = -1.35 * k;
      p.torsoX = 0.1 * k;
      p.shRX = -1.2 * k; p.shRZ = 0.35 + fan * 0.18; p.elRX = -1.5 * k + fan * 0.2;
      p.shLX = 0.3 * k; p.elLX = -0.6 * k;
      p.headX = 0.06 + Math.max(0, Math.sin(ph * Math.PI * 2)) * 0.06; p.headZ = fan * 0.05;
      p.rootY = 0;
    },
    TAKE_MED: (p, ph) => { // 💊 약 먹어요 — 알약(오른손)을 입에 넣고 컵(왼손)으로 물 마시기
      const k = Math.min(1, ph * 3);
      const take = Math.min(1, Math.max(0, (ph - 0.05) / 0.3));
      const drink = Math.min(1, Math.max(0, (ph - 0.42) / 0.3));
      p.shRX = -1.2 * k - take * 0.35; p.shRZ = 0.38; p.elRX = -1.9 * k - take * 0.45;
      p.shLX = -1.1 * k - drink * 0.4; p.shLZ = -0.38; p.elLX = -1.9 * k - drink * 0.45;
      p.headX = 0.06 - drink * 0.3; p.headZ = 0.05 * take;
      p.torsoX = 0.02 - drink * 0.04;
      p.rootY = 0;
    },
    COUGH_COVER: (p, ph) => { // 😷 기침해요 — 팔꿈치로 입을 가리고 콜록콜록
      const k = Math.min(1, ph * 3);
      const cough = Math.pow(Math.max(0, Math.sin(ph * Math.PI * 6)), 2);
      p.shRX = -1.35 * k; p.shRZ = 0.55; p.elRX = -2.15 * k;
      p.shLX = -0.35 * k; p.shLZ = -0.2; p.elLX = -1.2 * k;
      p.headX = 0.16 * k + cough * 0.16;
      p.torsoX = 0.12 * k + cough * 0.14;
      p.rootY = 0;
      p.hipY = HIP_Y - cough * 0.018;
    },
    SING_MIC: (p, ph) => { // 🎤 노래해요 — 마이크(오른손) 잡고 한 손 뻗어 노래
      const k = Math.min(1, ph * 3);
      const sway = Math.sin(ph * Math.PI * 4);
      p.shRX = -1.45 * k; p.shRZ = 0.52; p.elRX = -2.15 * k;
      p.shLX = -1.1 * k - sway * 0.3; p.shLZ = -0.5 - sway * 0.15; p.elLX = -0.5;
      p.headX = -0.05 + Math.sin(ph * Math.PI * 8) * 0.04; p.headZ = sway * 0.08;
      p.torsoY = sway * 0.2; p.torsoX = -0.03;
      p.rootY = Math.abs(sway) * 0.025;
      p.thighRX = sway * 0.1; p.thighLX = -sway * 0.1;
    },
    DANCE_GROOVE: (p, ph) => { // 💃 춤춰요 — 양팔 번갈아 들고 엉덩이·무릎 리듬 타기
      const k = Math.min(1, ph * 3);
      const sw = Math.sin(ph * Math.PI * 6);
      const b = Math.abs(Math.sin(ph * Math.PI * 6));
      p.hipY = HIP_Y - 0.05 * b * k;
      p.torsoY = sw * 0.35; p.torsoX = 0.04;
      p.shRX = -2.2 * k + sw * 0.7; p.shRZ = 0.35 + sw * 0.3; p.elRX = -0.7;
      p.shLX = -2.2 * k - sw * 0.7; p.shLZ = -0.35 + sw * 0.3; p.elLX = -0.7;
      p.headY = -sw * 0.2; p.headZ = sw * 0.1;
      p.rootY = b * 0.05;
      p.thighRX = Math.max(0, sw) * 0.3; p.kneeRX = -Math.max(0, sw) * 0.4;
      p.thighLX = Math.max(0, -sw) * 0.3; p.kneeLX = -Math.max(0, -sw) * 0.4;
    },
    TAKE_PHOTO: (p, ph) => { // 📷 찍어요 — 카메라(오른손)를 눈에 대고 양손으로 찰칵
      const k = Math.min(1, ph * 4);
      const snap = Math.max(0, Math.sin((ph - 0.55) * Math.PI * 4));
      p.shRX = -1.75 * k; p.shRZ = 0.42; p.elRX = -1.85 * k;
      p.shLX = -1.75 * k; p.shLZ = -0.42; p.elLX = -1.85 * k;
      p.headX = 0.04 + snap * 0.06; p.headZ = 0.08;
      p.torsoX = -0.02 - snap * 0.05;
      p.rootY = 0;
      p.kneeRX = snap * 0.12; p.kneeLX = snap * 0.12;
    },
    DRAW_BRUSH: (p, ph) => { // 🎨 그려요 — 종이(왼손)에 붓(오른손)으로 큼직한 곡선 긋기
      const k = Math.min(1, ph * 3);
      const arc = Math.sin(ph * Math.PI * 4);
      const arc2 = Math.cos(ph * Math.PI * 4);
      p.shLX = -1.0 * k; p.shLZ = -0.28; p.elLX = -1.25 * k;
      p.shRX = -1.55 * k; p.shRZ = 0.25 + arc * 0.35; p.elRX = -0.55 * k + arc2 * 0.3;
      p.headX = 0.02; p.headY = arc * 0.18; p.headZ = arc * 0.06;
      p.torsoY = arc * 0.14; p.torsoX = 0.02;
      p.rootY = Math.abs(arc) * 0.012;
    },
    SWIM_STROKE: (p, ph) => { // 🏊 수영해요 — 앞으로 숙여 팔을 번갈아 크게 돌리기
      const k = Math.min(1, ph * 3);
      const c = ph * Math.PI * 4;
      p.torsoX = 0.55 * k; p.headX = -0.42 * k;
      p.shRX = -1.3 + Math.sin(c) * 1.35 * k; p.shRZ = 0.25; p.elRX = -0.25;
      p.shLX = -1.3 - Math.sin(c) * 1.35 * k; p.shLZ = -0.25; p.elLX = -0.25;
      p.torsoY = Math.sin(c) * 0.15;
      p.headY = Math.cos(c) * 0.35;
      p.rootY = Math.abs(Math.sin(c)) * 0.03;
      p.thighRX = 0.15; p.thighLX = -0.15; p.kneeRX = 0.1; p.kneeLX = 0.1;
    },
    PLAY_BALL: (p, ph) => { // ⚽ 놀아요 — 공(오른손)을 양손으로 던졌다 받으며 점프
      const k = Math.min(1, ph * 3);
      const toss = Math.max(0, Math.sin(ph * Math.PI * 3));
      const bounce = Math.abs(Math.sin(ph * Math.PI * 6));
      p.shRX = -1.1 * k - toss * 1.2; p.shRZ = 0.3; p.elRX = -0.8 * k - toss * 0.3;
      p.shLX = -0.95 * k - toss * 0.9; p.shLZ = -0.35; p.elLX = -0.9 * k;
      p.headX = -0.18 * toss; p.torsoX = -0.04 * toss;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 3)) * 0.16;
      p.kneeRX = bounce * 0.25; p.kneeLX = bounce * 0.25;
      p.hipY = HIP_Y - bounce * 0.035;
    },
    BOARD_RIDE: (p, ph) => { // 🚌 타요 — 손잡이를 잡고 발을 올려 탄 뒤 좌우로 흔들
      const k = Math.min(1, ph * 3);
      const sway = Math.sin(ph * Math.PI * 3);
      const lift = Math.max(0, 1.0 - ph * 1.6);
      p.shRX = -2.65 * k; p.shRZ = 0.28; p.elRX = -0.35 * k;
      p.shLX = 0.2; p.elLX = -0.6;
      p.thighRX = lift * 0.7; p.kneeRX = -lift * 0.9;
      p.torsoY = sway * 0.1; p.torsoX = 0.02;
      p.headY = sway * 0.08;
      p.rootY = Math.abs(sway) * 0.02;
    },
    STEP_DOWN: (p, ph) => { // 🚏 내려요 — 발을 내딛고 균형 잡으며 내려오기
      const k = Math.min(1, ph * 3);
      const down = Math.max(0, Math.sin(ph * Math.PI * 2));
      p.hipY = HIP_Y - 0.085 * down * k;
      p.thighRX = 0.45 * k; p.kneeRX = -0.5 * k;
      p.shRX = -1.3 * k + down * 0.4; p.shRZ = 0.6; p.elRX = -0.4;
      p.shLX = 0.25; p.elLX = -0.5;
      p.torsoX = 0.2 * k + down * 0.08;
      p.headX = 0.18 * k;
      p.rootY = 0;
    },
    WAIT_PATIENT: (p, ph) => { // ⏳ 기다려요 — 손을 이마에 대고 좌우를 살피며 발 구르기
      const k = Math.min(1, ph * 3);
      const scan = Math.sin(ph * Math.PI * 3);
      const tap = Math.abs(Math.sin(ph * Math.PI * 10));
      p.shRX = -1.85 * k; p.shRZ = 0.4; p.elRX = -1.35 * k;
      p.shLX = 0.2; p.elLX = -0.5;
      p.headY = scan * 0.5; p.headX = -0.02;
      p.torsoY = scan * 0.12;
      p.thighLX = tap * 0.12; p.kneeLX = -tap * 0.16;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 5)) * 0.008;
      p.hipY = HIP_Y + tap * 0.006;
    },
    HURRY_RUN: (p, ph) => { // ⏰ 늦어요 — 전화(왼손)를 귀에 대고 허겁지겁 뛰기
      const k = Math.min(1, ph * 3);
      const s = Math.sin(ph * Math.PI * 12);
      const look = Math.sin(ph * Math.PI * 4);
      p.thighRX = s * 0.8; p.thighLX = -s * 0.8;
      p.kneeRX = Math.max(0, -s) * 1.05 + 0.15; p.kneeLX = Math.max(0, s) * 1.05 + 0.15;
      p.shRX = s * 0.8 - 0.3; p.elRX = -1.1;
      p.shLX = -1.3 * k; p.shLZ = -0.55; p.elLX = -2.0 * k;
      p.torsoX = 0.2; p.headX = -0.04; p.headY = look * 0.3;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 12)) * 0.06;
    },
    ARRIVE_PHEW: (p, ph) => { // 📍 도착해요 — 뛰어오다 멈춰 수건(오른손)으로 이마 닦고 후우
      const k = Math.min(1, ph * 3);
      const jog = Math.max(0, 1 - ph * 3);
      const s = Math.sin(ph * Math.PI * 10);
      const phew = Math.max(0, Math.sin((ph - 0.35) * Math.PI * 2));
      p.thighRX = s * 0.5 * jog; p.thighLX = -s * 0.5 * jog;
      p.shRX = -1.5 * k; p.shRZ = 0.5; p.elRX = -1.7 * k + phew * 0.3;
      p.shLX = 0.2; p.elLX = -0.4;
      p.headX = 0.08 + Math.sin(ph * Math.PI * 6) * 0.04;
      p.torsoX = 0.14 * k - phew * 0.1;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 5)) * 0.02 * jog;
      p.hipY = HIP_Y - phew * 0.024;
    },
    DEPART_SIGNAL: (p, ph) => { // 🚦 출발해요 — 손을 앞으로 뻗어 "출발!" 하고 발 내딛기
      const k = Math.min(1, ph * 3);
      const go = Math.max(0, Math.sin(ph * Math.PI * 2));
      p.shRX = -1.55 * k - go * 0.35; p.shRZ = 0.1; p.elRX = -0.1;
      p.shLX = 0.25; p.elLX = -0.5;
      p.torsoX = -0.02 + go * 0.08;
      p.headX = -0.04;
      p.thighRX = go * 0.3; p.kneeRX = -go * 0.25;
      p.rootY = go * 0.02;
    },
  };

  // ---------- 🏫 영고학원 3D TPR 미션 전용 애니메이션 9종 (2등신 비율 HIP_Y 기준) ----------
  Object.assign(ANIMS, {
    openBook: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const breathe = Math.sin(ph * Math.PI * 4) * 0.02;
      p.shRX = -1.15 * k; p.shLX = -1.15 * k;
      p.shRZ = 0.36; p.shLZ = -0.36;
      p.elRX = -1.25 * k; p.elLX = -1.25 * k;
      p.headX = 0.25 * k + breathe; p.torsoX = 0.05 * k;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 2)) * 0.015;
    },
    raiseHand: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const w = Math.sin(ph * Math.PI * 10) * 0.06;
      p.shRX = -2.9 * k; p.shRZ = 0.18 + w; p.elRX = -0.05;
      p.shLX = 0.08; p.elLX = -0.2;
      p.headX = -0.08; p.torsoY = 0.05 + w * 2;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 4)) * 0.03 * k;
    },
    turnAround: (p, ph) => {
      const up = Math.sin(Math.min(1, ph) * Math.PI);
      p.rootY = up * 0.1;
      p.shRZ = 0.5; p.shLZ = -0.5;
      p.shRX = -0.25; p.shLX = -0.25;
      p.elRX = -0.3; p.elLX = -0.3;
      p.kneeRX = 0.12 * up; p.kneeLX = 0.12 * up;
    },
    showPassport: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.75 * k; p.shRZ = 0.16; p.elRX = -0.95 * k;
      p.headX = 0.08; p.torsoX = 0.02;
      p.headY = Math.sin(ph * Math.PI * 3) * 0.08;
      p.shLX = 0.2; p.elLX = -0.5;
    },
    checkinBag: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const bounce = Math.sin(ph * Math.PI * 4) * 0.02;
      p.shRX = -0.55 * k; p.shRZ = 0.25; p.elRX = -0.15;
      p.shLX = -1.35 * k; p.shLZ = -0.12; p.elLX = -0.25;
      p.headX = 0.12; p.torsoX = 0.05 * k;
      p.rootY = Math.abs(bounce);
    },
    findRestroom: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const look = Math.sin(ph * Math.PI * 4) * 0.5;
      p.headY = look; p.torsoY = look * 0.3;
      p.shRX = -2.35 * k; p.shRZ = 0.34; p.elRX = -1.85 * k;
      p.shLX = 0.08; p.elLX = -0.25;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 4)) * 0.015;
    },
    takeSeat: (p, ph) => {
      const k = Math.min(1, ph * 2.4);
      p.hipY = HIP_Y - SIT_DROP * k + sitLift * k;
      p.thighRX = 1.45 * k; p.thighLX = 1.45 * k;
      p.kneeRX = -1.45 * k; p.kneeLX = -1.45 * k;
      p.torsoX = 0.06 + 0.03 * k;
      p.shRX = -1.4 * k; p.shRZ = 0.42; p.elRX = -0.35;
      p.shLX = 0.35; p.shLZ = -0.2; p.elLX = -0.6;
      p.headY = 0.35 * k;
    },
    borrowPen: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const bob = Math.sin(ph * Math.PI * 4) * 0.08;
      p.shLX = -1.35 * k; p.shLZ = 0.32 - bob; p.elLX = -1.1 * k;
      p.shRX = -1.25 * k; p.shRZ = -0.25 + bob; p.elRX = -0.9 * k;
      p.headX = 0.14; p.torsoX = 0.04;
    },
    present: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const g = Math.sin(ph * Math.PI * 4) * 0.18;
      p.shRX = -1.45 * k; p.shRZ = 0.55 + g; p.elRX = -0.35;
      p.shLX = -0.75 * k; p.shLZ = -0.3; p.elLX = -1.25 * k;
      p.torsoX = -0.04; p.headY = Math.sin(ph * Math.PI * 2) * 0.25; p.headX = -0.05;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 4)) * 0.015;
    },
  });
  Object.entries(TPL_ANIMS).forEach(([name, fn]) => { ANIMS['tpl_' + name] = fn; });
  const TPL_META = {
    HOLD_TO_MOUTH: { dur: 2.6, prop: null }, SLEEP_REST: { dur: 2.8, prop: 'pillow' },
    RUN_IN_PLACE: { dur: 2.4, prop: null }, WALK_IN_PLACE: { dur: 2.4, prop: null },
    SIT_DOWN: { dur: 2.4, prop: null }, STAND_WAVE: { dur: 2.4, prop: null },
    CALL_PHONE: { dur: 2.6, prop: 'phone' }, ANSWER_PHONE: { dur: 2.4, prop: 'phone' },
    STUDY_READ: { dur: 2.6, prop: 'book' }, HAPPY_LAUGH: { dur: 2.2, prop: null },
    SPLASH_WASH: { dur: 2.6, prop: 'towel' }, DRESS_UP: { dur: 2.4, prop: 'shirt' },
    PAY_BUY: { dur: 2.4, prop: 'bag' }, WAVE_HELLO: { dur: 2.4, prop: null },
    TALK_SPEAK: { dur: 2.4, prop: null }, TALK_ASK: { dur: 2.4, prop: 'question' },
    // ---------- 4~10팩 신규 41종 ----------
    COOK_STIR: { dur: 2.8, props: ['pot', 'ladle'] }, CHOP_CUT: { dur: 2.6, props: ['carrot', 'knife'] },
    PAN_FLIP: { dur: 2.4, props: ['pan'] }, BOIL_POT: { dur: 2.8, props: ['pot', 'steam'] },
    ORDER_CALL: { dur: 2.4, props: ['menu'] }, POINT_PICK: { dur: 2.4, props: [] },
    TRY_ON: { dur: 2.8, props: ['shirt'] }, TRY_SHOE: { dur: 2.8, props: ['shoe'] },
    SELL_GIVE: { dur: 2.6, props: ['box', 'money'] }, SWAP_GIVE: { dur: 2.8, props: ['bag', 'box'] },
    PACK_BAG: { dur: 2.6, props: ['bag'] }, STUDY_DESK: { dur: 2.8, props: ['book', 'pencil'], chair: true },
    WRITE_BOARD: { dur: 2.4, props: ['pencil'] }, RAISE_ANSWER: { dur: 2.4, props: [] },
    MEMORIZE_TAP: { dur: 2.6, props: [] }, PRESENT_TALK: { dur: 2.6, props: ['paper'] },
    LEARN_NOD: { dur: 2.6, props: [] }, SWEEP_BROOM: { dur: 2.8, props: ['broom'] },
    WIPE_CLOTH: { dur: 2.8, props: ['towel'] }, WASH_DISH: { dur: 2.8, props: ['plate', 'sponge'] },
    HANG_LAUNDRY: { dur: 2.8, props: ['shirt'] }, THROW_TRASH: { dur: 2.6, props: ['trash'] },
    TIDY_BOX: { dur: 2.8, props: ['box'] }, CRY_SOB: { dur: 2.8, props: [] },
    ANGRY_STOMP: { dur: 2.4, props: [] }, HURT_HOLD: { dur: 2.6, props: [] },
    REST_FAN: { dur: 2.8, props: ['towel'], chair: true }, TAKE_MED: { dur: 2.8, props: ['pill', 'cupL'] },
    COUGH_COVER: { dur: 2.4, props: [] }, SING_MIC: { dur: 2.8, props: ['mic'] },
    DANCE_GROOVE: { dur: 2.8, props: [] }, TAKE_PHOTO: { dur: 2.6, props: ['camera'] },
    DRAW_BRUSH: { dur: 2.8, props: ['paper', 'brush'] }, SWIM_STROKE: { dur: 2.8, props: [] },
    PLAY_BALL: { dur: 2.6, props: ['ball'] }, BOARD_RIDE: { dur: 2.8, props: [] },
    STEP_DOWN: { dur: 2.6, props: [] }, WAIT_PATIENT: { dur: 2.8, props: [] },
    HURRY_RUN: { dur: 2.8, props: ['phone'] }, ARRIVE_PHEW: { dur: 2.8, props: ['towel'] },
    DEPART_SIGNAL: { dur: 2.4, props: [] },
  };
  /** 재사용 모션 템플릿 재생: playTemplate('HOLD_TO_MOUTH', 'bowl') */
  function playTemplate(template, prop = 'none', { onEnd = null, speed = 1 } = {}) {
    const name = 'tpl_' + template;
    const meta = TPL_META[template];
    if (!meta || !ANIMS[name]) { play('idle', { onEnd }); return; }
    seated = false;
    activeProp = prop || 'none';
    let shown = [];
    if (Array.isArray(meta.props)) {
      shown = meta.props.slice();
      if (activeProp !== 'none' && props[activeProp] && !shown.includes(activeProp)) shown.push(activeProp);
    } else if (template === 'HOLD_TO_MOUTH') {
      shown = (activeProp !== 'none' && props[activeProp]) ? [activeProp] : [];
    } else if (activeProp !== 'none' && props[activeProp]) {
      shown = [activeProp];
    } else if (meta.prop && props[meta.prop]) {
      shown = [meta.prop];
    }
    setProps(shown);
    if (chairProp) chairProp.visible = (template === 'SIT_DOWN' || !!meta.chair);
    anim = { name, t: 0, dur: meta.dur / Math.max(0.5, Number(speed) || 1), onEnd, loop: false, startT: null };
  }
  // 의자 좌판 높이(seatY)에 맞춰 정확히 앉기 → 앉은 자세 유지 (sitHold)
  function sit(seatY = 0.485, { onEnd = null } = {}) {
    const sy = Number(seatY);
    const baseSeat = Number.isFinite(sy) ? sy : 0.485;
    // 앉은 허리 높이 = 좌판 높이 + 허벅지 두께(SIT_HIP_OFFSET)
    sitLift = Math.max(-0.3, Math.min(0.55, (baseSeat + SIT_HIP_OFFSET) - (HIP_Y - SIT_DROP)));
    seated = true;
    anim = {
      name: 'sit', t: 0, dur: ANIM_META.sit.dur, loop: false, startT: null,
      onEnd: () => {
        if (!seated) { onEnd && onEnd(); return; }
        anim = { name: 'sitHold', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
        setProps([]);
        onEnd && onEnd();
      },
    };
    setProps([]);
  }
  // 의자에서 일어서기 (좌판 높이 보정이 자연스럽게 풀림)
  function standUp({ onEnd = null } = {}) {
    seated = false;
    play('stand', { onEnd: () => { sitLift = 0; onEnd && onEnd(); } });
  }
  // 자유 이동(WASD·패드)으로 바로 일어나 걷기 시작할 때
  function standInstant() {
    seated = false; sitLift = 0;
    anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    setProps([]);
  }
  function stop(propsClear = true) {
    if (seated) {
      anim = { name: 'sitHold', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    } else {
      anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    }
    if (propsClear) setProps([]);
  }

  // 이동 상태
  const move = { active: false, from: new THREE.Vector3(), to: new THREE.Vector3(), t: 0, dur: 1, onArrive: null, startT: null };

  function walkTo(x, z, { onArrive = null, speed = 1.9 } = {}) {
    const from = root.position.clone();
    const dist = Math.hypot(x - from.x, z - from.z);
    if (dist < 0.05) { onArrive && onArrive(); return; }
    move.active = true; move.from.copy(from); move.to.set(x, from.y, z);
    move.t = 0; move.startT = null; move.dur = Math.max(0.35, dist / speed); move.onArrive = onArrive;
    faceTargetY = null;
    anim = { name: 'walk', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    setProps([]);
  }
  // 자유 이동 시작 시 자동 이동(walkTo)을 즉시 취소
  function cancelMove() {
    move.active = false; move.onArrive = null;
    if (anim.name === 'walk' && !anim.dur) {
      anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    }
  }
  // 제자리 걷기 애니메이션 on/off (키·방향패드·음성 이동에서 사용). 행동 애니메이션(유한 길이)은 방해하지 않음
  function setWalking(on) {
    if (on) {
      if (anim.name !== 'walk' && !anim.dur) {
        anim = { name: 'walk', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
        setProps([]);
      }
    } else if (anim.name === 'walk' && !move.active) {
      anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    }
  }
  // 이동 방향으로 부드럽게 회전 (자유 이동용)
  function faceDir(angle, dt = 0.16) {
    faceTargetY = null;
    root.rotation.y = lerpAngle(root.rotation.y, angle, Math.min(1, dt * 10));
  }
  function faceTo(x, z, smooth = true) {
    const a = Math.atan2(x - root.position.x, z - root.position.z);
    if (!smooth) { faceTargetY = null; root.rotation.y = a; return; }
    target.rootRotY = a;
    anim = { ...anim, faceTarget: a };
    faceTargetY = a;
  }
  function faceAngle(yaw, smooth = true) {
    if (!smooth) { root.rotation.y = yaw; faceTargetY = yaw; return; }
    faceTargetY = yaw;
  }
  function clearFace() { faceTargetY = null; }
  let faceTargetY = null;

  // ---------- 🎭 표정 상태 (idle | happy | oops) · 🎨 컬러/모자 1탭 변경 ----------
  let mood = 'idle';
  let moodAt = 0;
  let clockT = 0;
  let nextBlinkAt = 0;
  let blinkUntil = 0;
  let currentLookId = look0.id;
  function applyMood() {
    const happy = mood === 'happy';
    const oops = mood === 'oops';
    eyeNormL.visible = !happy && !oops;
    eyeNormR.visible = !happy && !oops;
    eyeHappyL.visible = happy;
    eyeHappyR.visible = happy;
    eyeOopsL.visible = oops;
    eyeOopsR.visible = oops;
    mouthNormal.visible = !happy && !oops;
    mouthHappy.visible = happy;
    mouthOops.visible = oops;
    try { mBlush.emissiveIntensity = happy ? 0.65 : (oops ? 0.1 : 0.22); } catch (_) {}
  }
  function setMood(m) {
    mood = (m === 'happy' || m === 'oops') ? m : 'idle';
    moodAt = clockT;
    applyMood();
    return mood;
  }
  function setLook(idOrLook) {
    const lk = typeof idOrLook === 'string' ? lookById(idOrLook) : (idOrLook || lookById(currentLookId));
    if (!lk || !lk.id) return currentLookId;
    currentLookId = lk.id;
    try { mShirt.color.set(lk.shirt); } catch (_) {}
    try { mHood.color.set(lk.hood || lk.shirt); } catch (_) {}
    try { mPants.color.set(lk.pants); } catch (_) {}
    try { mHair.color.set(lk.hair); } catch (_) {}
    try { mHat.color.set(lk.hatColor || '#ffd34d'); } catch (_) {}
    Object.entries(HATS).forEach(([k, g]) => { g.visible = (lk.hat === k); });
    return currentLookId;
  }
  applyMood();
  Object.entries(HATS).forEach(([k, g]) => { g.visible = (look0.hat === k); });

  function update(dt, t) {
    clockT = t;
    // 이동 (실제 경과 시간 기준 → 느린 기기에서도 같은 속도)
    if (move.active) {
      if (move.startT == null) move.startT = t;
      const k = Math.min(1, (t - move.startT) / move.dur);
      root.position.lerpVectors(move.from, move.to, k);
      // 이동 방향 바라보기
      const dx = move.to.x - move.from.x, dz = move.to.z - move.from.z;
      if (Math.hypot(dx, dz) > 0.01) {
        const a = Math.atan2(dx, dz);
        root.rotation.y = lerpAngle(root.rotation.y, a, Math.min(1, dt * 8));
      }
      if (k >= 1) {
        move.active = false;
        const cb = move.onArrive; move.onArrive = null;
        if (anim.name === 'walk') anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
        if (cb) cb();
      }
    }
    // 목표 포즈 계산
    if (anim.startT == null) anim.startT = t;
    const at = Math.max(0, t - anim.startT);
    const p = { ...IDLE };
    const fn = ANIMS[anim.name] || ANIMS.idle;
    const ph = anim.dur ? Math.min(1, at / anim.dur) : (anim.name === 'walk' ? (at * 1.85) % 1 : (at * 0.5) % 1);
    fn(p, ph, t);
    // 부드럽게 보간
    const s = Math.min(1, dt * (anim.name === 'walk' ? 14 : 10));
    Object.keys(p).forEach((k) => {
      if (k === 'rootRotY') return;
      pose[k] = pose[k] == null ? p[k] : pose[k] + (p[k] - pose[k]) * s;
    });

    hips.position.y = pose.hipY;
    torso.rotation.x = pose.torsoX;
    torso.rotation.y = pose.torsoY;
    head.rotation.x = pose.headX;
    head.rotation.y = pose.headY;
    head.rotation.z = pose.headZ;
    armR.sh.rotation.x = pose.shRX; armR.sh.rotation.z = pose.shRZ;
    armL.sh.rotation.x = pose.shLX; armL.sh.rotation.z = pose.shLZ;
    armR.el.rotation.x = pose.elRX;
    armL.el.rotation.x = pose.elLX;
    legR.hip.rotation.x = pose.thighRX; legL.hip.rotation.x = pose.thighLX;
    legR.knee.rotation.x = pose.kneeRX; legL.knee.rotation.x = pose.kneeLX;
    // 🌬️ 숨쉬기 + 😉 눈 깜빡임 + 🎭 표정 (idle | happy | oops)
    const br = Math.sin(t * 2.1);
    torso.scale.set(1 - br * 0.008, 1 + br * 0.014, 1 - br * 0.008);
    torso.position.y = br * 0.004;
    head.position.y = HEAD_Y + br * 0.006;
    if (t > nextBlinkAt) { nextBlinkAt = t + 2.4 + Math.random() * 2.6; blinkUntil = t + 0.13; }
    const blinkK = (t < blinkUntil) ? 0.12 : 1;
    eyeNormL.scale.y = blinkK; eyeNormR.scale.y = blinkK;
    let extraJump = 0, moodTilt = 0;
    if (mood !== 'idle') {
      const u = Math.max(0, t - moodAt);
      const dur = mood === 'happy' ? 1.5 : 1.9;
      if (u > dur) { mood = 'idle'; applyMood(); }
      else if (mood === 'happy') {
        if (u < 0.62) extraJump = Math.sin((u / 0.62) * Math.PI) * 0.17; // 폴짝 점프
        moodTilt = Math.sin(u * 8) * 0.045;
      } else if (mood === 'oops') {
        moodTilt = 0.24 * Math.min(1, u * 7);                            // 고개 갸웃
      }
    }
    bob.position.y = pose.rootY + extraJump;
    head.rotation.z = pose.headZ + moodTilt;
    if (faceTargetY != null && !move.active) {
      root.rotation.y = lerpAngle(root.rotation.y, faceTargetY, Math.min(1, dt * 6));
    }
    // Turn around: 제자리에서 한 바퀴 360° 회전 (영고 기존 동작)
    if (anim.name === 'turnAround' && anim.dur) {
      const u = Math.min(1, at / anim.dur);
      const base = spinBase != null ? spinBase : root.rotation.y;
      root.rotation.y = base + easeInOutCubic(u) * Math.PI * 2;
    }
    // 대기 중 자동 시선 흔들림은 idle 애니가 담당

    // 애니메이션 종료
    if (anim.dur && at >= anim.dur) {
      if (anim.name === 'turnAround' && faceTargetY != null) root.rotation.y = faceTargetY;
      spinBase = null;
      const cb = anim.onEnd;
      anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
      setProps([]);
      if (chairProp) chairProp.visible = false;
      if (cb) cb();
    }
    anim.t = at;
  }

  function lerpAngle(a, b, k) {
    let d = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (d < -Math.PI) d += Math.PI * 2;
    return a + d * k;
  }

  root.position.set(0, 0, 0);
  root.traverse((o) => { if (o.isMesh) o.castShadow = true; });

  return {
    root, play, playTemplate, stop, walkTo, faceTo, faceAngle, clearFace, faceDir, cancelMove, setWalking, sit, standUp, standInstant, update, props,
    setMood, setLook, looks: AVATAR_LOOKS,
    get mood() { return mood; }, get look() { return currentLookId; },
    get animName() { return anim.name; }, get activeProp() { return activeProp; }, get animT() { return anim.t; }, get animDur() { return anim.dur; }, get moveActive() { return move.active; },
    get seated() { return seated; }, get sitLift() { return sitLift; }, get hipsY() { return hips.position.y; },
    setShirtColor(c) { mShirt.color.set(c); },
  };
}
