// 영고학원 3D 영어 방탈출 — 3D 아바타 (말한 영어 행동을 그대로 따라 하는 TPR 캐릭터)
import { THREE } from './engine.js';

const SKIN = '#f3c9a2';
const HAIR = '#2a1d15';
const PANTS = '#27364f';
const SHOE = '#1d1a18';

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = false;
  return m;
}
const mat = (color, opts = {}) => {
  const { rough, metal, ...rest } = opts;
  return new THREE.MeshStandardMaterial({ color, roughness: rough ?? 0.72, metalness: metal ?? 0.02, ...rest });
};
function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

export function createAvatar(opts = {}) {
  const skin = opts.skin || SKIN;
  const shirt = opts.shirt || '#2b6be6';
  const hairColor = opts.hair || HAIR;

  const mSkin = mat(skin, { rough: 0.85 });
  const mHair = mat(hairColor, { rough: 0.75 });
  const mShirt = mat(shirt, { rough: 0.8 });
  const mPants = mat(PANTS, { rough: 0.85 });
  const mShoe = mat(SHOE, { rough: 0.75 });
  const mDark = mat('#241c16', { rough: 0.6 });
  const mWhite = mat('#ffffff', { rough: 0.5 });
  const mCup = mat('#ffffff', { rough: 0.35 });
  const mCoffee = mat('#6b3f21', { rough: 0.5 });
  const mPaper = mat('#f6efe2', { rough: 0.9 });
  const mGold = mat('#f5c542', { rough: 0.35, metal: 0.45 });
  const mNavy = mat('#17325e', { rough: 0.55 });
  const mBook = mat('#1d4ed8', { rough: 0.6 });
  const mSuit = mat('#0ea5a4', { rough: 0.55, metal: 0.1 });

  const root = new THREE.Group();
  const bob = new THREE.Group();       // 전체 상하 흔들림
  root.add(bob);
  const hips = new THREE.Group();
  hips.position.y = 0.88;
  bob.add(hips);

  // 몸통
  const torso = new THREE.Group();
  hips.add(torso);
  torso.add(mesh(new THREE.CapsuleGeometry(0.21, 0.34, 6, 12), mShirt, 0, 0.30, 0));
  torso.add(mesh(new THREE.CapsuleGeometry(0.215, 0.1, 4, 12), mShirt, 0, 0.1, 0));
  // 목
  torso.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.09, 10), mSkin, 0, 0.56, 0));
  // 옷깃
  torso.add(mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.06, 14), mWhite, 0, 0.5, 0));
  // 가슴 영고학원 배지 (노란 원형)
  const badge = mesh(new THREE.CircleGeometry(0.035, 14), mGold, 0.105, 0.33, 0.208);
  torso.add(badge);

  // 머리
  const head = new THREE.Group();
  head.position.set(0, 0.66, 0);
  torso.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.185, 22, 18), mSkin, 0, 0.02, 0);
  skull.scale.set(1, 1.05, 0.98);
  head.add(skull);
  // 머리카락
  const hairCap = mesh(new THREE.SphereGeometry(0.194, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), mHair, 0, 0.04, -0.012);
  hairCap.scale.set(1, 1.02, 1.02);
  head.add(hairCap);
  head.add(mesh(new THREE.SphereGeometry(0.075, 12, 10), mHair, 0, 0.06, -0.165));
  // 앞머리
  const bangs = mesh(new THREE.SphereGeometry(0.12, 14, 10), mHair, 0, 0.135, 0.09);
  bangs.scale.set(1.05, 0.42, 0.75);
  head.add(bangs);
  // 코
  head.add(mesh(new THREE.ConeGeometry(0.022, 0.05, 8), mSkin, 0, -0.005, 0.185)).rotation.x = Math.PI / 2;
  // 눈
  head.add(mesh(new THREE.SphereGeometry(0.028, 10, 8), mDark, -0.068, 0.03, 0.168));
  head.add(mesh(new THREE.SphereGeometry(0.028, 10, 8), mDark, 0.068, 0.03, 0.168));
  // 볼
  const blushL = mesh(new THREE.SphereGeometry(0.032, 8, 6), mat('#f0998f', { rough: 1 }), -0.12, -0.03, 0.14);
  const blushR = mesh(new THREE.SphereGeometry(0.032, 8, 6), mat('#f0998f', { rough: 1 }), 0.12, -0.03, 0.14);
  blushL.scale.set(1, 0.7, 0.4); blushR.scale.set(1, 0.7, 0.4);
  head.add(blushL, blushR);
  // 입
  const mouth = mesh(new THREE.SphereGeometry(0.026, 8, 6), mat('#a4402f', { rough: 1 }), 0, -0.055, 0.172);
  mouth.scale.set(1.5, 0.7, 0.5);
  head.add(mouth);

  // 팔 (어깨 → 팔꿈치)
  function makeArm(side) {
    const sh = new THREE.Group();
    sh.position.set(0.245 * side, 0.47, 0);
    torso.add(sh);
    sh.add(mesh(new THREE.CapsuleGeometry(0.062, 0.2, 5, 10), mShirt, 0, -0.12, 0));
    const el = new THREE.Group();
    el.position.set(0, -0.25, 0);
    sh.add(el);
    el.add(mesh(new THREE.CapsuleGeometry(0.052, 0.19, 5, 10), mSkin, 0, -0.11, 0));
    const hand = new THREE.Group();
    hand.position.set(0, -0.24, 0);
    el.add(hand);
    hand.add(mesh(new THREE.SphereGeometry(0.062, 12, 10), mSkin, 0, 0, 0));
    return { sh, el, hand };
  }
  const armR = makeArm(1);
  const armL = makeArm(-1);

  // 다리
  function makeLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(0.095 * side, -0.02, 0);
    hips.add(hip);
    hip.add(mesh(new THREE.CapsuleGeometry(0.075, 0.2, 5, 10), mPants, 0, -0.14, 0));
    const knee = new THREE.Group();
    knee.position.set(0, -0.3, 0);
    hip.add(knee);
    knee.add(mesh(new THREE.CapsuleGeometry(0.062, 0.2, 5, 10), mPants, 0, -0.13, 0));
    const foot = mesh(new THREE.BoxGeometry(0.11, 0.07, 0.2), mShoe, 0, -0.27, 0.035);
    knee.add(foot);
    return { hip, knee };
  }
  const legR = makeLeg(1);
  const legL = makeLeg(-1);

  // ---------- 소품 ----------
  const propR = new THREE.Group();
  armR.hand.add(propR);
  const propL = new THREE.Group();
  armL.hand.add(propL);

  // 컵 (물 마시기 · 아이스 라떼)
  const cup = new THREE.Group();
  cup.add(mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.11, 14), mCup, 0, 0.05, 0));
  cup.add(mesh(new THREE.CylinderGeometry(0.043, 0.043, 0.008, 14), mCoffee, 0, 0.106, 0));
  cup.position.set(0, -0.02, 0.03);
  cup.visible = false;
  propR.add(cup);

  const iceCup = cup.clone();
  iceCup.visible = false;
  propR.add(iceCup);

  // 영수증
  const receipt = new THREE.Group();
  const rc = mesh(new THREE.PlaneGeometry(0.11, 0.19), mPaper, 0, 0, 0);
  rc.material.side = THREE.DoubleSide;
  receipt.add(rc);
  receipt.position.set(0, -0.02, 0.06);
  receipt.rotation.x = -0.1;
  receipt.visible = false;
  propR.add(receipt);

  // 휴대폰 (와이파이 물어보기)
  const phone = new THREE.Group();
  phone.add(mesh(new THREE.BoxGeometry(0.075, 0.145, 0.012), mat('#1f2430', { rough: 0.35 }), 0, 0, 0));
  const screen = mesh(new THREE.PlaneGeometry(0.062, 0.125), mat('#8fd4ff', { emissive: '#3aa0e0', emissiveIntensity: 0.7, rough: 0.3 }), 0, 0, 0.008);
  phone.add(screen);
  phone.position.set(0, 0.02, 0.05);
  phone.rotation.x = -0.5;
  phone.visible = false;
  propL.add(phone);

  // 펼친 책 (Open your book)
  const book = new THREE.Group();
  [-1, 1].forEach((s) => {
    const cover = mesh(new THREE.BoxGeometry(0.18, 0.014, 0.25), mBook, s * 0.088, -0.01, 0);
    cover.rotation.z = s * 0.16;
    book.add(cover);
    const page = mesh(new THREE.BoxGeometry(0.16, 0.02, 0.23), mPaper, s * 0.086, 0.006, 0);
    page.rotation.z = s * 0.16;
    book.add(page);
  });
  book.position.set(-0.02, -0.04, 0.12);
  book.rotation.set(-0.95, 0, 0);
  book.visible = false;
  propR.add(book);

  // 여권 (Show your passport)
  const passport = new THREE.Group();
  passport.add(mesh(new THREE.BoxGeometry(0.12, 0.16, 0.016), mNavy, 0, 0, 0));
  passport.add(mesh(new THREE.CircleGeometry(0.026, 16), mGold, 0, 0.03, 0.0095));
  passport.add(mesh(new THREE.BoxGeometry(0.07, 0.012, 0.004), mGold, 0, -0.04, 0.0095));
  passport.position.set(0, 0.02, 0.07);
  passport.rotation.x = -0.1;
  passport.visible = false;
  propR.add(passport);

  // 펜 (Borrow a pen) — 왼손에 들고 건네는 소품
  const pen = new THREE.Group();
  pen.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.19, 8), mat('#1d4ed8', { rough: 0.4 }), 0, 0, 0));
  pen.add(mesh(new THREE.ConeGeometry(0.014, 0.03, 8), mGold, 0, 0.105, 0));
  pen.rotation.x = Math.PI / 2.1;
  pen.position.set(0, 0.0, 0.08);
  pen.visible = false;
  propL.add(pen);

  // 여행 가방 (Check in your bag) — 손에 들면 아래로 늘어짐
  const suitcase = new THREE.Group();
  suitcase.add(mesh(new THREE.BoxGeometry(0.27, 0.36, 0.16), mSuit, 0, 0, 0));
  suitcase.add(mesh(new THREE.BoxGeometry(0.28, 0.03, 0.17), mat('#0b7f80', { rough: 0.5 }), 0, 0.15, 0));
  suitcase.add(mesh(new THREE.BoxGeometry(0.11, 0.035, 0.03), mDark, 0, 0.2, 0));
  [-0.09, 0.09].forEach((dx) => {
    const w = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 10), mDark, dx, -0.19, 0.03);
    w.rotation.z = Math.PI / 2; suitcase.add(w);
  });
  suitcase.add(mesh(new THREE.BoxGeometry(0.14, 0.03, 0.005), mGold, 0, 0.02, 0.081));
  suitcase.position.set(0, -0.43, 0.02);
  suitcase.visible = false;
  propR.add(suitcase);

  const props = { cup, iceCup, receipt, phone, book, passport, pen, suitcase };

  // ---------- 🎬 영어 동사 액션 챌린지용 소품 (재사용 모션 템플릿 + 소품 교체) ----------
  // verbs.json 의 prop 이름과 1:1 대응. 소품만 바꾸면 같은 몸짓으로 eat/drink/brush 를 구분합니다.
  const bowl = new THREE.Group(); // 🍚 밥그릇 + 숟가락
  bowl.add(mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.07, 16), mat('#fffaf0', { rough: 0.4 }), 0, 0.035, 0));
  bowl.add(mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.012, 16), mat('#ffffff', { rough: 0.5 }), 0, 0.073, 0));
  const rice = mesh(new THREE.SphereGeometry(0.05, 12, 8), mat('#fffdf5', { rough: 0.9 }), 0, 0.085, 0);
  rice.scale.set(1, 0.55, 1); bowl.add(rice);
  const spoon = mesh(new THREE.BoxGeometry(0.018, 0.15, 0.008), mat('#cfd8e3', { rough: 0.25, metal: 0.7 }), 0.05, 0.09, 0.02);
  spoon.rotation.z = -0.35; bowl.add(spoon);
  bowl.position.set(0, 0.04, -0.10); bowl.visible = false; propR.add(bowl);

  const toothbrush = new THREE.Group(); // 🪥 칫솔
  toothbrush.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.19, 8), mat('#58c4ff', { rough: 0.5 }), 0, 0.05, 0));
  toothbrush.add(mesh(new THREE.BoxGeometry(0.04, 0.024, 0.016), mat('#ffffff', { rough: 0.6 }), 0, 0.15, 0));
  toothbrush.add(mesh(new THREE.BoxGeometry(0.04, 0.01, 0.02), mat('#5ee2a0', { rough: 0.8 }), 0, 0.162, 0));
  toothbrush.position.set(0, 0.04, -0.10); toothbrush.visible = false; propR.add(toothbrush);

  const towel = new THREE.Group(); // 🧼 수건
  towel.add(mesh(new THREE.BoxGeometry(0.16, 0.11, 0.035), mat('#ffe08a', { rough: 0.95 }), 0, 0.02, 0));
  towel.add(mesh(new THREE.BoxGeometry(0.165, 0.028, 0.04), mat('#7ad0ff', { rough: 0.95 }), 0, 0.06, 0));
  towel.position.set(0, -0.02, 0.06); towel.visible = false; propR.add(towel);

  const pillow = new THREE.Group(); // 🛏️ 베개
  pillow.add(mesh(new THREE.BoxGeometry(0.34, 0.12, 0.24), mat('#fff7f0', { rough: 0.95 }), 0, 0, 0));
  pillow.add(mesh(new THREE.BoxGeometry(0.3, 0.02, 0.2), mat('#ffd1e0', { rough: 0.95 }), 0, 0.065, 0));
  pillow.position.set(0, -0.02, 0.05); pillow.visible = false; propR.add(pillow);

  const studyBook = new THREE.Group(); // 📖 동사 챌린지 '읽기·공부' 전용 펼친 책 (기존 openBook 미션 소품은 그대로)
  const sbL = mesh(new THREE.BoxGeometry(0.24, 0.016, 0.17), mat('#fffdf6', { rough: 0.9 }), -0.11, 0, 0);
  const sbR = mesh(new THREE.BoxGeometry(0.24, 0.016, 0.17), mat('#fffdf6', { rough: 0.9 }), 0.11, 0, 0);
  sbL.rotation.z = 0.16; sbR.rotation.z = -0.16; studyBook.add(sbL, sbR);
  studyBook.add(mesh(new THREE.BoxGeometry(0.026, 0.02, 0.19), mat('#e2624a', { rough: 0.8 }), 0, 0, 0));
  studyBook.position.set(0, -0.02, 0.1); studyBook.rotation.x = -0.35; studyBook.visible = false; propL.add(studyBook);

  Object.assign(props, { bowl, toothbrush, towel, pillow, studyBook });

  // 🪑 의자 — 앉아요(SIT_DOWN) 때 아바타 뒤에 놓이는 바닥 소품
  const chairProp = new THREE.Group();
  chairProp.add(mesh(new THREE.BoxGeometry(0.44, 0.05, 0.38), mat('#c98b52', { rough: 0.75 }), 0, 0.42, -0.06));
  [[-0.18, -0.2], [0.18, -0.2], [-0.18, 0.08], [0.18, 0.08]].forEach(([x, z]) => {
    chairProp.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 8), mat('#8a5428', { rough: 0.8 }), x, 0.21, z));
  });
  chairProp.add(mesh(new THREE.BoxGeometry(0.44, 0.34, 0.05), mat('#c98b52', { rough: 0.75 }), 0, 0.66, -0.27));
  chairProp.visible = false;
  root.add(chairProp);

  // ---------- 포즈 정의 ----------
  const IDLE = {
    hipY: 0.88, torsoX: 0.02, torsoY: 0, headX: 0, headY: 0, headZ: 0,
    shRX: 0.06, shRZ: 0.12, shLX: 0.06, shLZ: -0.12, elRX: -0.22, elLX: -0.22,
    thighRX: 0.02, thighLX: -0.02, kneeRX: 0.05, kneeLX: 0.05, rootY: 0, rootRotY: 0,
  };
  let pose = { ...IDLE };
  let target = { ...IDLE };
  let anim = { name: 'idle', t: 0, dur: 0, onEnd: null };
  let sitLift = 0;      // 좌판 높이 보정 (의자 좌판 y - 0.46)
  let seated = false;   // 의자에 앉아 있는 상태 (sitHold 유지)

  function setProps(visibleList) {
    Object.entries(props).forEach(([k, p]) => { p.visible = visibleList.includes(k); });
  }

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
      p.hipY = 0.88 - 0.34 * k + sitLift * k;
      p.thighRX = 1.45 * k; p.thighLX = 1.45 * k;
      p.kneeRX = -1.45 * k; p.kneeLX = -1.45 * k;
      p.torsoX = 0.06 + 0.04 * k;
      p.shRX = 0.5 * k; p.shLX = 0.5 * k;
      p.elRX = -0.7 * k; p.elLX = -0.7 * k;
      p.shRZ = 0.22; p.shLZ = -0.22;
    },
    sitHold: (p, ph, t) => {
      p.hipY = 0.88 - 0.34 + sitLift;
      p.thighRX = 1.45; p.thighLX = 1.45; p.kneeRX = -1.45; p.kneeLX = -1.45;
      p.torsoX = 0.10 + Math.sin(t * 1.25) * 0.012;
      p.shRX = 0.5; p.shLX = 0.5; p.elRX = -0.7; p.elLX = -0.7;
      p.shRZ = 0.22; p.shLZ = -0.22;
      p.headY = Math.sin(t * 0.7) * 0.12;
      p.headX = Math.sin(t * 1.1) * 0.025;
    },
    stand: (p, ph) => {
      const k = 1 - Math.min(1, ph * 2.2);
      p.hipY = 0.88 - 0.34 * k + sitLift * k;
      p.thighRX = 1.45 * k; p.thighLX = 1.45 * k;
      p.kneeRX = -1.45 * k; p.kneeLX = -1.45 * k;
      p.torsoX = 0.04 + 0.06 * k;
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
      p.hipY = 0.88 - 0.04 * bow;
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
    openBook: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const breathe = Math.sin(ph * Math.PI * 4) * 0.02;
      p.shRX = -1.15 * k; p.shLX = -1.15 * k;
      p.shRZ = 0.36; p.shLZ = -0.36;
      p.elRX = -1.25 * k; p.elLX = -1.25 * k;
      p.headX = 0.25 * k + breathe; p.torsoX = 0.05 * k;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 2)) * 0.015;
    },
    drinkWater: (p, ph) => {
      const k = Math.min(1, ph * 3);
      const lift = Math.max(0, Math.sin(ph * Math.PI));
      p.shRX = -1.0 * k - lift * 0.5; p.shRZ = 0.3; p.elRX = -2.2 * k - lift * 0.4;
      p.headX = -0.28 * lift; p.torsoX = -0.02;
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
    jump: (p, ph) => {
      const e = Math.max(0, Math.min(1, (ph - 0.15) / 0.7));
      const up = Math.sin(e * Math.PI);
      const crouch = Math.max(0, 1 - ph / 0.15) + Math.max(0, (ph - 0.85) / 0.15);
      const c = Math.min(1, crouch);
      p.rootY = up * 0.48;
      p.hipY = 0.88 - 0.2 * c;
      p.thighRX = 0.7 * c + 0.35 * up; p.thighLX = 0.7 * c + 0.35 * up;
      p.kneeRX = -0.9 * c - 0.7 * up; p.kneeLX = -0.9 * c - 0.7 * up;
      p.shRX = -2.7 * up - 0.4 * c; p.shLX = -2.7 * up - 0.4 * c;
      p.shRZ = 0.4; p.shLZ = -0.4;
      p.elRX = -0.2; p.elLX = -0.2;
      p.headX = -0.1 * up; p.torsoX = 0.12 * c - 0.04 * up;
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
      p.shLX = 0.35; p.elLX = -0.7;
    },
    showPassport: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.75 * k; p.shRZ = 0.16; p.elRX = -0.95 * k;
      p.headX = 0.08; p.torsoX = 0.02;
      p.headY = Math.sin(ph * Math.PI * 3) * 0.08;
      p.shLX = 0.2; p.elLX = -0.5;
    },
    askReceipt: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shRX = -1.2 * k; p.shRZ = 0.18; p.elRX = -0.8;
      p.headX = 0.16; p.torsoX = 0.05;
      p.shLX = 0.35; p.elLX = -0.65;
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
      p.hipY = 0.88 - 0.34 * k;
      p.thighRX = 1.45 * k; p.thighLX = 1.45 * k;
      p.kneeRX = -1.45 * k; p.kneeLX = -1.45 * k;
      p.torsoX = 0.06 + 0.03 * k;
      p.shRX = -1.4 * k; p.shRZ = 0.42; p.elRX = -0.35;
      p.shLX = 0.35; p.shLZ = -0.2; p.elLX = -0.6;
      p.headY = 0.35 * k;
    },
    askWifi: (p, ph) => {
      const k = Math.min(1, ph * 3);
      p.shLX = -1.25 * k; p.shLZ = -0.2; p.elLX = -1.5 * k;
      p.shRX = 0.2; p.elRX = -0.5;
      p.headX = 0.34 * k; p.headZ = -0.05; p.torsoX = 0.06;
      p.headY = Math.sin(ph * Math.PI * 3) * 0.1;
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
  };

  // 애니메이션별 소품·지속시간
  const ANIM_META = {
    idle: { props: [], dur: 0, loop: true },
    walk: { props: [], dur: 0, loop: true },
    listen: { props: [], dur: 0, loop: true },
    sitHold: { props: [], dur: 0, loop: true },
    point: { props: [], dur: 2.0 },
    look: { props: [], dur: 2.2 },
    bow: { props: [], dur: 2.2 },
    sit: { props: [], dur: 1.4 },
    stand: { props: [], dur: 1.2 },
    greet: { props: [], dur: 2.0 },
    order: { props: [], dur: 2.0 },
    openBook: { props: ['book'], dur: 2.4 },
    drinkWater: { props: ['cup'], dur: 2.4 },
    clap: { props: [], dur: 2.2 },
    raiseHand: { props: [], dur: 2.0 },
    turnAround: { props: [], dur: 1.5 },
    jump: { props: [], dur: 1.6 },
    thank: { props: [], dur: 2.2 },
    orderIced: { props: ['iceCup'], dur: 2.2 },
    showPassport: { props: ['passport'], dur: 2.2 },
    askReceipt: { props: ['receipt'], dur: 2.2 },
    checkinBag: { props: ['suitcase'], dur: 2.4 },
    findRestroom: { props: [], dur: 2.4 },
    takeSeat: { props: [], dur: 2.2 },
    askWifi: { props: ['phone'], dur: 2.6 },
    borrowPen: { props: ['pen'], dur: 2.2 },
    present: { props: [], dur: 2.8 },
    bye: { props: [], dur: 2.2 },
    celebrate: { props: [], dur: 0, loop: true },
  };

  function play(name, { onEnd = null } = {}) {
    const meta = ANIM_META[name] || ANIM_META.idle;
    if (name !== 'sit' && name !== 'sitHold') seated = false;
    if (chairProp) chairProp.visible = false;
    if (cup) cup.position.set(0, -0.02, 0.03); // 동사 챌린지 HOLD_TO_MOUTH가 옮겨 둔 컵 위치 복원 (drinkWater 미션용)
    if (name === 'turnAround' && faceTargetY == null) faceTargetY = root.rotation.y;
    anim = { name: ANIMS[name] ? name : 'idle', t: 0, dur: meta.dur, onEnd, loop: !!meta.loop, startT: null, spin: name === 'turnAround' };
    setProps(meta.props || []);
    if (name === 'celebrate') { setProps([]); }
  }

  // ---------- 🎬 제자리 동사 액션 챌린지 — 재사용 모션 템플릿 ----------
  // verbs.json 의 motionTemplate 이름으로 재생하고, prop 으로 소품만 바꿔 끼웁니다.
  // 새 동사가 생기면 아래 템플릿 중 하나를 고르고 소품만 바꾸면 됩니다 (애니메이션 하드코딩 0).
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
      p.hipY = 0.88 - 0.3 * k;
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
      p.hipY = 0.88 - 0.34 * down;
      p.thighRX = 1.45 * down; p.thighLX = 1.45 * down; p.kneeRX = -1.45 * down; p.kneeLX = -1.45 * down;
      p.torsoX = 0.06 + 0.05 * down;
      p.shRX = 0.45 * down; p.shLX = 0.45 * down; p.elRX = -0.65 * down; p.elLX = -0.65 * down;
      p.shRZ = 0.2; p.shLZ = -0.2;
      p.headY = Math.sin(t * 1.5) * 0.12;
    },
    STAND_WAVE: (p, ph) => {
      const rise = Math.min(1, ph * 2.6);
      p.hipY = 0.88 - 0.26 * (1 - rise);
      p.thighRX = 0.9 * (1 - rise); p.thighLX = 0.9 * (1 - rise);
      p.kneeRX = -0.9 * (1 - rise); p.kneeLX = -0.9 * (1 - rise);
      const w = Math.sin(ph * Math.PI * 5);
      const armUp = Math.min(1, Math.max(0, (ph - 0.18) / 0.28));
      p.shRX = -2.5 * armUp; p.shLX = -1.0 * armUp;
      p.shRZ = 0.35 + w * 0.35 * armUp; p.elRX = -0.4 + w * 0.15;
      p.headX = -0.1 * armUp; p.torsoX = -0.02;
      p.rootY = Math.abs(Math.sin(ph * Math.PI * 4)) * 0.015 * rise;
    },
    STAND_TALL: (p, ph, t) => {
      // 쭈그려 앉았다가 곧게 일어서기 — stand
      const k = Math.min(1, Math.max(0, (ph - 0.05) / 0.35));
      const rise = 1 - k;
      p.hipY = 0.88 - 0.24 * rise;
      p.thighRX = 0.85 * rise; p.thighLX = 0.85 * rise;
      p.kneeRX = -0.85 * rise; p.kneeLX = -0.85 * rise;
      p.torsoX = 0.12 * rise;
      p.shRX = 0.06 + 0.35 * rise; p.shLX = 0.06 + 0.35 * rise;
      p.elRX = -0.22 - 0.5 * rise; p.elLX = -0.22 - 0.5 * rise;
      p.shRZ = 0.12 + 0.1 * rise; p.shLZ = -0.12 - 0.1 * rise;
      p.headX = -0.05 * k + 0.06 * rise;
      p.rootY = Math.max(0, Math.sin(ph * Math.PI)) * 0.02;
      p.headY = Math.sin(t * 1.2) * 0.04;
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
      p.elRX = -1.55; p.elLX = -1.55; p.hipY = 0.88 - 0.03 * (1 - j);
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
    WAIT_PATIENT: (p, ph, t) => {
      // 팔짱 끼고 발을 까닥이며 좌우를 살피기 — wait
      const k = Math.min(1, ph * 4);
      const tap = Math.max(0, Math.sin(ph * Math.PI * 12));
      p.shRX = -0.35 * k; p.shRZ = -0.75 * k; p.elRX = -1.55 * k;
      p.shLX = -0.35 * k; p.shLZ = 0.75 * k; p.elLX = -1.55 * k;
      p.headY = Math.sin(ph * Math.PI * 3) * 0.3;
      p.headX = 0.04;
      p.torsoY = Math.sin(ph * Math.PI * 3) * 0.08;
      p.headZ = Math.sin(ph * Math.PI * 3) * 0.05;
      p.thighRX = 0.12 * k; p.kneeRX = 0.1 * k + 0.22 * tap;
      p.rootY = Math.sin(t * 2.2) * 0.01;
    },
  };
  Object.entries(TPL_ANIMS).forEach(([name, fn]) => { ANIMS['tpl_' + name] = fn; });
  const TPL_META = {
    HOLD_TO_MOUTH: { dur: 2.6, prop: null }, SLEEP_REST: { dur: 2.8, prop: 'pillow' },
    RUN_IN_PLACE: { dur: 2.4, prop: null }, WALK_IN_PLACE: { dur: 2.4, prop: null },
    SIT_DOWN: { dur: 2.4, prop: null }, STAND_WAVE: { dur: 2.4, prop: null },
    STAND_TALL: { dur: 2.2, prop: null },
    CALL_PHONE: { dur: 2.6, prop: 'phone' }, ANSWER_PHONE: { dur: 2.4, prop: 'phone' },
    STUDY_READ: { dur: 2.6, prop: 'book' }, HAPPY_LAUGH: { dur: 2.2, prop: null },
    SPLASH_WASH: { dur: 2.6, prop: 'towel' }, DRESS_UP: { dur: 2.4, prop: 'shirt' },
    PAY_BUY: { dur: 2.4, prop: 'bag' }, WAVE_HELLO: { dur: 2.4, prop: null },
    TALK_SPEAK: { dur: 2.4, prop: null }, TALK_ASK: { dur: 2.4, prop: 'question' },
    WAIT_PATIENT: { dur: 2.8, prop: null },
  };
  /** 재사용 모션 템플릿 재생: playTemplate('HOLD_TO_MOUTH', 'bowl') */
  function playTemplate(template, prop = 'none', { onEnd = null, speed = 1 } = {}) {
    const name = 'tpl_' + template;
    const meta = TPL_META[template];
    if (!meta || !ANIMS[name]) { play('idle', { onEnd }); return; }
    seated = false;
    activeProp = prop || 'none';
    // 컵은 drinkWater 미션과 같이 쓰므로 기본 자리로 되돌린 뒤, 먹기/마시기 템플릿에서만 손 앞으로 올린다
    cup.position.set(0, -0.02, 0.03);
    let shown = [];
    if (template === 'HOLD_TO_MOUTH') {
      shown = (activeProp !== 'none' && props[activeProp]) ? [activeProp] : [];
      if (activeProp === 'cup') cup.position.set(0, 0.04, -0.10);
    } else if (template === 'STUDY_READ' && props.studyBook) shown = ['studyBook']; // 책은 양손 앞에 펼쳐 든 전용 소품
    else if (meta.prop && props[meta.prop]) shown = [meta.prop];
    setProps(shown);
    if (chairProp) chairProp.visible = (template === 'SIT_DOWN');
    anim = { name, t: 0, dur: meta.dur / Math.max(0.5, Number(speed) || 1), onEnd, loop: false, startT: null };
  }
  // 의자 좌판 높이(seatY)에 맞춰 정확히 앉기 → 앉은 자세 유지 (sitHold)
  function sit(seatY = 0.485, { onEnd = null } = {}) {
    sitLift = Math.max(-0.04, Math.min(0.42, (Number(seatY) || 0.485) - 0.46));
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
  function standUp({ onEnd = null } = {}) {
    seated = false;
    faceTargetY = null;
    play('stand', { onEnd: () => { sitLift = 0; onEnd && onEnd(); } });
  }
  function standInstant() {
    seated = false; sitLift = 0; faceTargetY = null;
    anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    setProps([]);
  }
  function stop(propsClear = true) {
    if (seated) {
      anim = { name: 'sitHold', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    } else {
      anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
    }
    if (chairProp) chairProp.visible = false;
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
  // 제자리 걷기 애니메이션 on/off (키·방향패드·정밀 이동에서 사용). 행동 애니메이션(유한 길이)은 방해하지 않음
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
  let faceTargetY = null;
  function faceDir(angle, dt = 0.16) {
    faceTargetY = null;
    root.rotation.y = lerpAngle(root.rotation.y, angle, Math.min(1, dt * 10));
  }
  function faceAngle(yaw, smooth = true) {
    if (!smooth) { root.rotation.y = yaw; faceTargetY = yaw; return; }
    faceTargetY = yaw;
  }
  function clearFace() { faceTargetY = null; }
  function faceTo(x, z, smooth = true) {
    const a = Math.atan2(x - root.position.x, z - root.position.z);
    if (!smooth) { root.rotation.y = a; faceTargetY = a; return; }
    target.rootRotY = a;
    anim = { ...anim, faceTarget: a };
    faceTargetY = a;
  }

  function update(dt, t) {
    // 이동 (실제 경과 시간 기준 → 느린 기기에서도 같은 속도)
    if (move.active) {
      if (move.startT == null) move.startT = t;
      const k = Math.min(1, (t - move.startT) / move.dur);
      root.position.lerpVectors(move.from, move.to, k);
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
    bob.position.y = pose.rootY;
    if (faceTargetY != null && !move.active) {
      root.rotation.y = lerpAngle(root.rotation.y, faceTargetY, Math.min(1, dt * 6));
    }
    // Turn around: 제자리에서 한 바퀴 360° 회전
    if (anim.name === 'turnAround' && anim.dur) {
      const u = Math.min(1, at / anim.dur);
      root.rotation.y = (faceTargetY ?? root.rotation.y) + easeInOutCubic(u) * Math.PI * 2;
    }

    // 애니메이션 종료
    if (anim.dur && at >= anim.dur) {
      if (anim.name === 'turnAround' && faceTargetY != null) root.rotation.y = faceTargetY;
      const cb = anim.onEnd;
      anim = { name: 'idle', t: 0, dur: 0, onEnd: null, loop: true, startT: null };
      if (chairProp) chairProp.visible = false;
      setProps([]);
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

  return { root, play, playTemplate, stop, walkTo, faceTo, faceAngle, clearFace, faceDir, cancelMove, setWalking, sit, standUp, standInstant, update, props, get animName() { return anim.name; }, get animT() { return anim.t; }, get animDur() { return anim.dur; }, get moveActive() { return move.active; }, get seated() { return seated; }, get sitLift() { return sitLift; }, get hipsY() { return hips.position.y; }, setShirtColor(c) { mShirt.color.set(c); } };
}
