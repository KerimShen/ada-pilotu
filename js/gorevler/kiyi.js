/* Kıyı Savunması: düşman çıkarma yapıyor, askerlerimiz ve toplarımızla kıyıyı ve üssü savun. */
let MK = null; /* w, won, brk dalga; can üs canı; pals dost askerler; q sıradaki gemiler */
const KZ = -800; /* adanın merkezi (x=0) */
const kiyD = (x, z) => Math.hypot(x / 660, z / 430) / (0.97 + 0.03 * Math.sin(4 * Math.atan2(z, x) + 1));
const kiyY = (x, z) => {
  const d = kiyD(x, z);
  return d < 0.8 ? 5 : 5 - (d - 0.8) * 46;
};
const DOSTB = 0x2c6fb0;
const kumT = merge([
  [cyl(5.6, 6.4, 3.4, 12), 0xa59c8c, M(0, 1.7)],
  [cyl(4, 4.6, 2, 12), 0x6d7a80, M(0, 4.4)],
]);
const kumG = merge([
  [box(5.6, 3.6, 6.6), DOSTB, M(0, 1.4, 0.6)],
  [cyl(0.8, 0.95, 14, 10), 0x4b5a62, M(0, 1.6, -8, Math.PI / 2)],
  [cyl(1.2, 1.2, 1.6, 10), DARK, M(0, 1.6, -14.4, Math.PI / 2)],
  [box(5.8, 0.6, 1), CREAM, M(0, 3, 2)],
]);
const bayrak = (x, z, h = 20) => [
  [cyl(0.25, 0.3, h, 6), CREAM, M(x, 5 + h / 2, z)],
  [box(7, 4, 0.2), DOSTB, M(x + 3.6, 3 + h, z)],
  [box(7, 1, 0.24), CREAM, M(x + 3.6, 3 + h, z)],
];
/* siperler, tank engelleri, kum torbaları, çadırlar, yollar, gözcü kuleleri */
const kiyiG = () => {
  const P = [];
  for (let x = -420; x <= 420; x += 7) {
    const z = -430 * Math.sqrt(1 - (x / 660) ** 2);
    if (Math.abs(x % 105) > 9)
      P.push([box(6.4, 2.4, 2.6), x % 2 ? 0xc2a878 : 0xb1986a, M(x, 6, z * 0.77, 0, (x / 660) * 0.7)]);
    if (x % 21 === 0) for (const a of [0.8, -0.8]) P.push([box(0.8, 8, 0.8), 0x4b3a34, M(x, 3.6, z * 0.9, a, x, a)]);
    if (x % 14 === 0) P.push([cyl(1.5, 1.5, 12, 6), 0x6d6458, M(x, 5.2, z * 0.83, 0, 0, Math.PI / 2, 0.45, 1, 0.45)]);
  }
  for (const s of [-1, 1]) {
    for (const x of [70, 205, 330]) {
      const z = -330 * Math.sqrt(1 - (x / 660) ** 2);
      P.push(
        [box(16, 6, 11), 0x9b9484, M(s * x, 8, z + 26)],
        [box(17, 1.6, 12), 0x837c6e, M(s * x, 11.6, z + 26)],
        [box(11, 1.2, 0.5), DARK, M(s * x, 8.6, z + 20.3)],
      );
    }
    P.push(
      ...[-3, 3].flatMap(a => [-3, 3].map(b => [box(0.8, 20, 0.8), 0x6b4a33, M(s * 260 + a, 15, -200 + b)])),
      [box(9, 5, 9), 0x8a6a48, M(s * 260, 27, -200)],
      [new T.ConeGeometry(8, 4, 4), DOSTB, M(s * 260, 31.6, -200, 0, 0.785)],
      ...bayrak(s * 40, -190),
      [box(12, 0.4, 330), 0x5d5a55, M(s * 60, 5, -70)],
    );
    for (let k = 0; k < 7; k++)
      P.push([
        cyl(1, 1, 13, 3),
        k % 2 ? 0x5b7a8a : 0x6f8a74,
        M(s * (240 + (k % 3) * 30), 8, 30 + k * 22, -Math.PI / 2, 0, 0, 8, 1, 6),
      ]);
    for (let k = 0; k < 14; k++) {
      const a = 3 + rnd(k, s, 21) * 2.4;
      P.push([
        box(a, a, a),
        [0x8a5a3c, 0x4c5243, 0x2c5f78][k % 3],
        M(s * (95 + rnd(k, s, 22) * 230), 5 + a / 2, -170 + rnd(k, s, 23) * 300, 0, k),
      ]);
    }
  }
  P.push(
    [box(660, 0.4, 12), 0x5d5a55, M(0, 5, -160)],
    [box(520, 0.4, 12), 0x5d5a55, M(0, 5, 0)],
    [box(150, 0.4, 100), 0x77736a, M(0, 5, 60)],
    [box(12, 0.4, 330), 0x5d5a55, M(0, 5, 250)],
    ...bayrak(24, 30, 30),
  );
  return merge(P);
};
const kiyiTer = () => {
  const P = [],
    C = [],
    k = new T.Color(),
    N = 22;
  for (let x = -748; x < 748; x += N)
    for (let z = -506; z < 506; z += N) {
      const a = kiyY(x, z),
        b = kiyY(x, z + N),
        c = kiyY(x + N, z + N),
        d = kiyY(x + N, z);
      if (Math.max(a, b, c, d) < -9) continue;
      const m = Math.min(a, b, c, d),
        w = kiyD(x + N / 2, z + N / 2),
        hex = m < 4.6 || (z < 0 && w > 0.74) ? (m < 0.6 ? 0xd9bd86 : 0xf0d29a) : z < -200 ? 0x93a85c : 0x84a854;
      for (const t of [
        [x, a, z, x, b, z + N, x + N, d, z],
        [x, b, z + N, x + N, c, z + N, x + N, d, z],
      ]) {
        P.push(...t);
        k.setHex(hex).multiplyScalar(0.94 + rnd(x + t[2], z, 4) * 0.1);
        for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};
let kiyW = null,
  kiyB = null;
const PALN = 26,
  palM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: 0x86c2ff }),
  paA = new T.InstancedMesh(manA, palM, PALN),
  paB = new T.InstancedMesh(manB, palM, PALN),
  paL = new T.InstancedMesh(legG, palM, PALN * 2);
for (const i of [paA, paB, paL]) {
  i.frustumCulled = false;
  i.count = 0;
}
/* dostları ve düşen bombaları tutan görev (bu ya da çöl görevi) */
const savunan = () => MK || CF;
const kiyiDunya = {
  off: (i, j) => Math.abs(i) < 2 && j < 0 && j > -5,
  height: (x, z) =>
    Math.abs(x) > 750 || Math.abs(z - KZ) > 508 ? null : kiyD(x, z - KZ) > 1.04 ? null : Math.max(-9, kiyY(x, z - KZ)),
  open: () => {
    kiyB = kiyB || kiyiG();
    kiyW = new T.Group();
    const sh = new T.Mesh(new T.CircleGeometry(1, 48).rotateX(-Math.PI / 2), shoalM);
    sh.scale.set(730, 1, 490);
    sh.position.y = 0.6;
    kiyW.add(new T.Mesh(kiyiTer(), matF), new T.Mesh(kiyB, matF), sh);
    const A = [],
      B = [];
    for (let q = 0; q < 700 && A.length + B.length < 190; q++) {
      const x = (rnd(q, 1, 61) - 0.5) * 1240,
        z = (rnd(q, 2, 61) - 0.5) * 800,
        d = kiyD(x, z);
      if (d > 0.84 || (Math.abs(x) < 380 && z < 140) || z < -190 || Math.abs(x) < 40) continue;
      (d > 0.7 ? B : A).push(M(x, kiyY(x, z) - 0.4, z, 0, q, 0, 1.1 + rnd(q, 3, 61)));
    }
    for (const [l, G] of [
      [A, treeG],
      [B, palmG],
    ]) {
      const I = new T.InstancedMesh(G, matF, l.length);
      l.forEach((m, q) => I.setMatrixAt(q, m));
      I.frustumCulled = false;
      kiyW.add(I);
    }
    kiyW.position.z = KZ;
    scene.add(kiyW, paA, paB, paL);
  },
  close: () => {
    scene.remove(kiyW, paA, paB, paL);
    kiyW.children.forEach(m => {
      if (m.isInstancedMesh) m.dispose();
      else if (m.geometry !== kiyB) m.geometry.dispose();
    });
    kiyW = null;
  },
  draw: () => menInto(MK ? MK.pals : [], paA, paB, paL),
  map: (g, K) => {
    g.fillStyle = '#b8cf86';
    g.beginPath();
    g.ellipse(-S.p.x * K, (KZ - S.p.z) * K, 620 * K, 400 * K, 0, 0, 7);
    g.fill();
  },
};
Object.assign(TY, {
  ctank: {
    n: 'Çıkarma tankı',
    hp: 170,
    r: 8.5,
    pt: 150,
    k: 1.3,
    y: 8.5,
    g: tankG,
    tg: tankT,
    ty: 3,
    onDie: o => sdWreck(o),
  },
});
/* dört motorlu bombardıman uçağı, burnu -Z */
const bombaciG = merge([
  [cyl(2.1, 1.3, 26, 12), 0x4b5058, M(0, 0, 1, Math.PI / 2)],
  [ball(2.1, 12, 9), 0x4b5058, M(0, 0, -12, 0, 0, 0, 1, 1, 1.6)],
  [ball(1.5, 10, 8), 0x9fd3dc, M(0, 0.7, -13)],
  [box(42, 0.5, 5), 0x5a606a, M(0, 0.8, -1.5)],
  [box(42.2, 0.54, 1), 0xb3152e, M(0, 0.8, 0.6)],
  [box(14, 0.4, 3.2), 0x5a606a, M(0, 0.8, 12.6)],
  [box(0.5, 6, 4), 0xb3152e, M(0, 3.4, 12.6)],
  ...[-14, -7, 7, 14].flatMap(x => [
    [cyl(1, 0.8, 5.4, 10), 0x33373d, M(x, 0.8, -4, Math.PI / 2)],
    [cyl(2.9, 2.9, 0.12, 16), 0x8d959c, M(x, 0.8, -6.9, Math.PI / 2)],
  ]),
]);
/* üssün üstünden geçip bomba bırakır, döner, tekrar gelir */
const bombaciAi = (f, dt) => {
  const A = f.prey && alive(f.prey) ? f.prey : (f.prey = kiyHedef());
  if (!A) return;
  const x = A.p.x - f.p.x,
    z = A.p.z - f.p.z,
    d = Math.hypot(x, z);
  if (f.st === 'go' && d < 60) {
    f.st = 'away';
    f.tm = 9;
    f.bn = 5;
  }
  f.tm -= dt;
  if (f.st === 'away' && f.tm < 0) {
    f.st = 'go';
    f.prey = kiyHedef();
  }
  const e = f.st === 'go' ? wrap(Math.atan2(-x, -z) - f.yaw) : f.tm < 5 ? 0.6 : 0;
  f.bank = lerp(f.bank, clamp(e * 2, -0.6, 0.6), dt * 2);
  f.yaw += clamp(e, -0.45, 0.45) * dt;
  f.v = 46;
  f.vel.set(-Math.sin(f.yaw) * f.v, 0, -Math.cos(f.yaw) * f.v);
  f.p.addScaledVector(f.vel, dt);
  f.p.y = lerp(f.p.y, 135, dt * 0.4);
  if (f.bn && (f.gt -= dt) <= 0) {
    f.gt = 0.28;
    f.bn--;
    const p = f.p.clone();
    /* bomba düşüşü: iz ve patlama */
    savunan().bomba.push({ p, v: f.vel.clone().multiplyScalar(0.55), A });
  }
  if (S.p.distanceTo(f.p) < 380 && !S.dead)
    burstFire(f, dt * 0.6, { R: 380, n: 4, rel: 2.5, sp: 340, spr: 0.12, dmg: 3 }, f.p.clone());
  if (f.hp < f.mh * 0.5 && (f.sm -= dt) <= 0) {
    f.sm = 0.08;
    puff(f.p.x, f.p.y, f.p.z, 0x5a5054, 3, 1.3, 0, 3, 0, 4, 0, 0.6);
  }
  if (S.p.distanceTo(f.p) < 13) {
    hit(f, 999);
    hurtMe(60);
  }
};
const addBombaci = (x, z) => {
  const m = new T.Mesh(bombaciG, phong);
  m.scale.setScalar(1.15);
  scene.add(m);
  foes.push({
    air: true,
    n: 'Bombardıman uçağı',
    m,
    p: V(x, 150, z),
    vel: V(),
    yaw: Math.PI,
    pit: 0,
    bank: 0,
    v: 46,
    hp: 190,
    mh: 190,
    r: 12,
    pt: 300,
    k: 1.6,
    st: 'go',
    tm: 0,
    gt: 0,
    bn: 0,
    sm: 0,
    ai: bombaciAi,
  });
};
const kiyHedef = () => {
  const l = allies.filter(alive);
  return l[Math.floor(Math.random() * l.length)] || null;
};
/* --- Dalgalar: kıyıya cik/lst asker indirir, diğerleri açıktan bombalar --- */
const KD = [
  null,
  { say: '1. dalga: çıkarma botları geliyor!', s: ['cik', 'cik', 'cik', 'cik'], a: ['boat', 'boat'] },
  { say: '2. dalga: gemiler kıyıyı bombalıyor', s: ['cik', 'cik', 'cik', 'cik'], a: ['frig', 'boat', 'frig'], jet: 2 },
  { say: '3. dalga: hava saldırısı!', s: ['cik', 'cik', 'cik'], a: ['helg', 'rok'], hel: 3, bom: 2 },
  {
    say: '4. dalga: tanklar kıyıya çıkıyor',
    s: ['lst', 'cik', 'cik', 'cik'],
    a: ['dest', 'rok', 'dest'],
    bom: 1,
    jet: 1,
  },
  {
    say: 'Son dalga: bütün filo saldırıyor!',
    s: ['lst', 'cik', 'cik', 'lst', 'cik'],
    a: ['carrier', 'cru', 'dest', 'frig'],
    hel: 1,
    bom: 2,
    jet: 1,
  },
];
const kiyNext = w => {
  const W = KD[w];
  W.a.forEach((t, i) => {
    const o = mkShip(
      t,
      (i - (W.a.length - 1) / 2) * 260 + R1(60),
      -2350 - (i % 2) * 90 - (t === 'carrier' ? 260 : 0),
      Math.PI,
    );
    o.hold = t === 'carrier' ? -2050 : t === 'helg' ? -1850 : t === 'cru' ? -1730 : -1600 - R1(60);
  });
  W.s.forEach((t, i) => {
    const o = mkShip(t, (i - (W.s.length - 1) / 2) * 150 + R1(50), -2120 - i * 45 - w * 15, Math.PI);
    o.crew = t === 'lst' ? 12 : 7;
    o.tank = t === 'lst' ? 2 : 0;
    o.st = 'in';
  });
  for (let q = 0; q < (W.jet || 0); q++) {
    addFoe(R1(700), -2700 - q * 120, Math.PI, false);
  }
  for (let q = 0; q < (W.bom || 0); q++) addBombaci(q ? 260 : -200, -2700 - q * 260);
  const hg = tgs.find(o => o.t === 'helg' && alive(o));
  for (let q = 0; q < (W.hel || 0); q++) {
    if (hg) deckHeli(hg, q);
    else {
      addHeli(R1(800), -2300, q);
      Object.assign(foes[foes.length - 1], { st: 'go' }).p.y = 80;
    }
    const f = foes[foes.length - 1];
    if (q !== 1) f.prey = kiyHedef();
  }
  /* takviye asker */
  for (let q = MK.pals.filter(m => m.st !== 'dead').length; q < 20; q++) addPal(q);
  S.alert = true;
  say(W.say, 2.8);
  kartGoster([...W.s, ...W.a, W.jet && 'ucak', W.bom && 'bombaci', W.hel && 'heli', W.s.includes('lst') && 'ctank']);
};
const addPal = q => {
  const x = -360 + ((q * 97) % 720) + R1(20),
    z = KZ - 430 * 0.755 * Math.sqrt(1 - (x / 660) ** 2);
  MK.pals.push({
    x: x + R1(20),
    y: 5.2,
    z: z + 60,
    tx: x,
    tz: z + 3,
    st: 'run',
    yaw: 0,
    t: Math.random() * 9,
    gt: 1 + Math.random() * 2,
    bn: 0,
    sp: 15,
    rk: q % 7 === 0,
    dt: 0,
  });
};
/* gemi hareketi: çıkarma gemileri kıyıya, diğerleri bekleme hattına */
const kiySail = (o, dt) => {
  const back = o.st === 'back',
    land = o.st === 'in',
    ahead = ground(o.p.x - Math.sin(o.yaw) * (o.L + 5), o.p.z - Math.cos(o.yaw) * (o.L + 5));
  if (land && height(o.p.x - Math.sin(o.yaw) * (o.L + 4), o.p.z - Math.cos(o.yaw) * (o.L + 4)) > -0.4) {
    o.st = 'out';
    o.ct = 0.6;
  }
  const want = back ? 1 : o.st === 'out' ? 0 : land ? 1 : o.p.z < o.hold ? 1 : 0.12,
    dir = back ? -0.7 : 1;
  o.v = lerp(o.v, SPD[o.t] * want * (land ? 1.15 : 1), Math.min(1, dt * (o.st === 'out' ? 4 : 0.7)));
  if (!land && !back && o.st !== 'out' && o.p.z >= o.hold)
    o.yaw += clamp(wrap((Math.PI / 2) * o.side - o.yaw), -0.12, 0.12) * dt;
  if (!land && !back && Math.abs(o.p.x) > 620 && o.p.x * -Math.sin(o.yaw) > 0) o.side = -o.side;
  o.vel.set(-Math.sin(o.yaw) * o.v * dir, 0, -Math.cos(o.yaw) * o.v * dir);
  o.p.addScaledVector(o.vel, dt);
  shipPose(o);
  if (o.st === 'out' && (o.ct -= dt) <= 0) {
    onDeck(o, o.L + 5, 0, t3);
    if (o.tank) {
      o.tank--;
      o.ct = 1.6;
      const u = sdUnit('ctank', t3.x + (o.tank ? 7 : -7), t3.z);
      u.hold = KZ - 190 + R1(60);
    } else if (o.crew) {
      o.crew--;
      o.ct = 0.32;
      addMan(t3.x + R1(5), t3.z, 0, o.crew % 4 === 1);
      const m = men[men.length - 1];
      if (m && men.length < MN) {
        m.y = ground(m.x, m.z);
        m.tx = m.x + R1(60);
        m.tz = m.z + 25 + Math.random() * 25;
        m.at = 1 + Math.random() * 2;
      }
    } else {
      o.st = 'back';
      o.bt = 15;
    }
  }
  if (back && (o.bt -= dt) <= 0) o.gone = true;
};
/* düşman uçağından düşen bombalar */
const bombaStep = (Q, dt) => {
  for (const b of Q.bomba) {
    b.v.y -= 32 * dt;
    b.p.addScaledVector(b.v, dt);
    puff(b.p.x, b.p.y, b.p.z, 0x2b2e33, 1.8, 0.16, 0, 0, 0);
    if (b.p.y < 7) {
      b.dead = true;
      blast(b.p, 1.5);
      boom(false, 0.35);
      for (const a of allies) if (alive(a) && a.p.distanceTo(b.p) < a.r + 26) hurtAlly(a, 26);
      for (const m of Q.pals) if (m.st !== 'dead' && Math.hypot(m.x - b.p.x, m.z - b.p.z) < 16) palDie(m, b.p);
    }
  }
  Q.bomba = Q.bomba.filter(b => !b.dead);
};
const kiyStep = dt => {
  /* bitişte dostlar artık hasar almaz */
  if (!MK.w && (MK.t -= dt) <= 0) {
    MK.w = 1;
    kiyNext(1);
  }
  seaStep(dt, null, kiySail);
  /* açıktaki gemiler üssü bombalar */
  for (const o of tgs) {
    if (!alive(o)) continue;
    if (o.ship && o.st !== 'back' && ADM[o.t] && o.p.z > -1900 && (o.ag -= dt) <= 0) {
      if (!o.an) {
        o.an = 4;
        o.hed = kiyHedef();
      }
      o.an--;
      o.ag = o.an ? 0.2 : 3.4 + Math.random() * 2.5;
      if (o.hed) shootAt(onDeck(o, R1(o.L * 0.6), o.p.y + 7, V()), o.hed, ADM[o.t] * 1.2, 0.022);
    }
    if (o.t === 'rok' && (o.rt = (o.rt || 5) - dt) <= 0) {
      o.rt = 9;
      const A = kiyHedef();
      if (A)
        for (let q = 0; q < 3; q++)
          launch(
            onDeck(o, q * 5, 14, V()),
            tmp
              .copy(A.p)
              .sub(o.p)
              .normalize()
              .setY(0.6 + q * 0.15),
            false,
            A,
            { sp0: 60, ms: 130, mt: 1.4, md: 30, blast: 9, l: 10 },
          );
    }
    if (o.t === 'ctank') {
      const go = o.p.z < o.hold ? 9 : 0;
      sdMove(o, o.p.x, o.p.z + go * dt, Math.PI, dt);
      o.p.y = ground(o.p.x, o.p.z) + 3.5;
      o.m.position.y = o.p.y - 3.5;
      const A = o.A && alive(o.A) ? o.A : (o.A = kiyHedef()),
        P = S.p.distanceTo(o.p) < 330 || !A ? S : A;
      tmp.copy(P.p).sub(o.p);
      o.tur.rotation.y = Math.atan2(-tmp.x, -tmp.z) - o.yaw;
      if (P === S) burstFire(o, dt, { R: 330, n: 3, rel: 2.4, sp: 350, spr: 0.1, dmg: 4 }, o.p.clone().setY(o.p.y + 3));
      else if ((o.ag = (o.ag || 2) - dt) <= 0) {
        o.ag = 4;
        shootAt(o.p.clone().setY(o.p.y + 4), A, 18, 0.02);
        noise(0.3, 500, 0.1);
      }
    }
  }
  /* uçak ve helikopter gemileri takviye gönderir */
  if (foes.filter(alive).length < 4 && (MK.at -= dt) <= 0) {
    const c = tgs.find(o => (o.t === 'carrier' || o.t === 'helg') && alive(o));
    MK.at = 24;
    if (c) {
      if (c.t === 'carrier') launchJet(c);
      else deckHeli(c, 1).prey = kiyHedef();
      say('Düşman gemisinden takviye kalkıyor', 1.6);
    }
  }
  bombaStep(MK, dt);
  kiyMen(dt);
  kiyTop(dt);
  dostBar('Üs', MK.can / MK.max);
  if (MK.can <= 0) {
    if (!MK.lost) {
      MK.lost = true;
      say('Üs düştü!', 3.5);
      nuke(V(0, 8, KZ + 60), 0.6);
    }
    return endSoon(MK, dt, 5);
  }
  const w0 = MK.won;
  waveStep(MK, 5, dt, enemyLeft(), kiyNext);
  if (MK.won > w0) MK.can = Math.min(MK.max, MK.can + MK.max * 0.08);
  if (MK.won === 5) {
    mission.over = true;
    if (mission.count() < 3) endSoon(MK, dt, 7);
  }
  starStep(dt);
};
const palDie = (m, from) => {
  const a = Math.atan2(m.x - from.x, m.z - from.z);
  Object.assign(m, { st: 'dead', dt: 0, vx: Math.sin(a) * 10, vz: Math.cos(a) * 10, vy: 11 });
};
/* kıyıdaki çatışma: iki taraf askerleri birbirine ateş eder */
const NOAT = { p: V(0, -999, 0), r: 0, hp: 0 };
const kiyMen = (dt, Q = savunan()) => {
  for (const m of Q.pals) {
    m.t += dt;
    if (m.st === 'dead') {
      m.dt += dt;
      if (m.y > 5.2 || m.vy > 0) {
        m.vy -= 34 * dt;
        m.x += m.vx * dt;
        m.z += m.vz * dt;
        m.y = Math.max(5.2, m.y + m.vy * dt);
      }
      continue;
    }
    if (m.st === 'run') {
      const x = m.tx - m.x,
        z = m.tz - m.z,
        d = Math.hypot(x, z);
      if (d < 2) m.st = 'aim';
      else {
        m.yaw = Math.atan2(-x, -z);
        m.x += (x / d) * m.sp * dt;
        m.z += (z / d) * m.sp * dt;
      }
      continue;
    }
    if ((m.gt -= dt) > 0) continue;
    let b = null,
      bd = 130;
    for (const q of men) {
      if (q.st === 'dead') continue;
      const d = Math.hypot(q.x - m.x, q.z - m.z);
      if (d < bd) {
        bd = d;
        b = q;
      }
    }
    if (!b) {
      m.gt = 0.7;
      m.yaw = 0;
      continue;
    }
    m.yaw = Math.atan2(-(b.x - m.x), -(b.z - m.z));
    if (!m.bn) m.bn = 3;
    m.bn--;
    m.gt = m.bn ? 0.13 : 4 + Math.random() * 4;
    tmp.set(b.x - m.x + R1(bd * 0.1), b.y + 1.5 - m.y - 3 + R1(4), b.z - m.z + R1(bd * 0.1));
    const n = shots.length;
    shoot(t3.set(m.x, m.y + 3.2, m.z), tmp, 300, true, 0, bd / 300);
    if (shots.length > n) shots[n].at = NOAT;
    if (Math.random() < 0.07) killMan(b, m);
  }
  Q.pals = Q.pals.filter(m => m.st !== 'dead' || m.dt < 4);
  for (const m of men) {
    if (m.st !== 'aim' || (m.at = (m.at === undefined ? 2 : m.at) - dt) > 0) continue;
    m.at = 1.3 + Math.random() * 1.8;
    let b = null,
      bd = 130;
    for (const q of Q.pals) {
      if (q.st === 'dead') continue;
      const d = Math.hypot(q.x - m.x, q.z - m.z);
      if (d < bd) {
        bd = d;
        b = q;
      }
    }
    const from = V(m.x, m.y + 3.2, m.z);
    if (b) {
      const n = shots.length;
      shoot(from, tmp.set(b.x - m.x, b.y + 2 - m.y - 3, b.z - m.z), 300, false, 0, bd / 300);
      if (shots.length > n) shots[n].at = NOAT;
      if (Math.random() < 0.13) palDie(b, m);
    } else {
      const A = allies.filter(a => alive(a) && Math.hypot(a.p.x - m.x, a.p.z - m.z) < 250)[0];
      if (A) {
        if (m.rk) launch(from, tmp.copy(A.p).sub(from), false, A, { sp0: 60, ms: 120, mt: 1, md: 16, blast: 7, l: 4 });
        else shootAt(from, A, 3, 0.05);
        m.at += 1.4;
      }
    }
  }
};
/* dost kıyı topları gemilere, uçaksavarlar uçaklara ateş eder */
const kiyTop = dt => {
  for (const a of allies) {
    if (!a.gun || a.gun === 'tank' || !alive(a)) continue;
    let b = null,
      bd = a.gun === 'top' ? 520 : 380;
    for (const o of a.gun === 'top' ? tgs : foes) {
      if (!alive(o) || o.st === 'back') continue;
      const d = o.p.distanceTo(a.p);
      if (d < bd) {
        bd = d;
        b = o;
      }
    }
    if (!b) continue;
    tmp.copy(b.p).sub(a.p);
    a.head.rotation.y = Math.atan2(-tmp.x, -tmp.z) + (a.gun === 'top' ? 0 : Math.PI);
    if ((a.gt -= dt) > 0) continue;
    if (a.gun === 'top') {
      a.gt = 7 + Math.random() * 3;
      const from = a.p.clone().setY(a.p.y + 3);
      lead(from, b, 340, tmp).sub(from).normalize();
      tmp.x += R1(0.11);
      shoot(from.addScaledVector(tmp, 14), tmp, 340, true, 18, 3);
      puff(from.x, from.y, from.z, 0xffe08a, 7, 0.25, 0, 3, 0, 8);
      if (S.p.distanceTo(a.p) < 500) noise(0.4, 420, 0.16);
    } else {
      if (!a.bn) a.bn = 6;
      a.bn--;
      a.gt = a.bn ? 0.12 : 2.4;
      const from = a.p.clone().setY(a.p.y + 6);
      lead(from, b, 360, tmp).sub(from).normalize();
      tmp.x += R1(0.06);
      tmp.y += R1(0.06);
      tmp.z += R1(0.06);
      shoot(from, tmp, 360, true, 4, 1.4);
    }
  }
};
const kiyKur = () => {
  const put = (n, G, x, z, hp, r, o = {}) => {
    const m = new T.Mesh(G, matF);
    m.position.set(x, 5, KZ + z);
    scene.add(m);
    return mkAlly({
      n,
      m,
      p: V(x, 12, KZ + z),
      hp,
      r,
      onDie: a => {
        a.m.geometry = ruinG;
        a.m.clear();
        a.m.rotation.y = 0;
      },
      ...o,
    });
  };
  put('Karargâh', TY.hq.g, 0, 60, 900, 17, { big: true, top: 30 });
  put('Kışla', TY.bar.g, -120, 40, 450, 14);
  put('Kışla', TY.bar.g, 120, 40, 450, 14);
  put('Hangar', TY.hangar.g, -190, -50, 450, 15);
  put('Radar', TY.radar.g, 170, -40, 350, 11);
  for (const x of [-330, -140, 140, 330]) {
    const a = put('Kıyı topu', kumT, x, -285 * Math.sqrt(1 - (x / 660) ** 2), 380, 9, {
      gun: 'top',
      gt: 2 + Math.random() * 3,
    });
    a.head = new T.Mesh(kumG, matF);
    a.head.position.y = 5.4;
    a.head.scale.setScalar(1.15);
    a.m.add(a.head);
  }
  for (const x of [-230, 230]) {
    const a = put('Dost uçaksavar', kumT, x, -110, 260, 9, { gun: 'aa', gt: 1 });
    a.head = new T.Mesh(TY.aa.g, matF);
    a.head.position.y = 3;
    a.m.add(a.head);
  }
  for (let q = 0; q < 20; q++) addPal(q);
};
MIS.kiyi = {
  n: 'Kıyı Savunması',
  first: 200000,
  again: 70000,
  third: 200000,
  g: ['1. yıldız: 3 dalgaya dayan', '2. yıldız: 5 dalganın hepsini püskürt', '3. yıldız: üssü en az %50 canla koru'],
  h: 'Uzun görev. Düşman kıyımıza çıkarma yapıyor:',
  e: [
    'Çıkarma botları ve gemileri: asker, roketli ve tank',
    'Savaş gemileri, uçak ve helikopter gemileri',
    'Savaş uçakları, bombardıman uçakları, helikopterler',
    'Yanında: 20 asker, 4 kıyı topu, 2 uçaksavar',
    'Dikkat: senin yanlış atışların ve bombaların da üsse zarar verir',
  ],
  kart: [
    'top',
    'dostasker',
    'cik',
    'boat',
    'asker',
    'roketci',
    'frig',
    'ucak',
    'heli',
    'bombaci',
    'helg',
    'rok',
    'lst',
    'ctank',
    'dest',
    'carrier',
    'cru',
  ],
  kn: 4,
  whole: true,
  world: kiyiDunya,
  start: () => {
    mission.over = false;
    MK = { w: 0, won: 0, brk: 0, t: 4, at: 20, max: 3200, can: 3200, pals: [], bomba: [] };
    kiyKur();
    say('Düşman gemileri ufukta! Kıyıyı savun', 3.2);
  },
  step: kiyStep,
  savun: { q: () => MK, kim: 'Üssümüzü', max: 3200, can: () => MK.can, pals: () => MK.pals },
  onAlly: (a, d) => (MK.can -= d),
  left: () =>
    tgs.reduce((n, o) => n + (alive(o) && o.st !== 'back' ? 1 + (o.crew || 0) + (o.tank || 0) : 0), 0) + troops(),
  count: () => (MK.won >= 5 ? (MK.can >= MK.max * 0.5 ? 3 : 2) : MK.won >= 3 ? 1 : 0),
  starTxt: n => ['', '1 yıldız! İki dalga kaldı', '2 yıldız! Kıyı bizim', '3 yıldız! Kusursuz savunma'][n],
  manTurn: m => {
    const l = MK.pals.some(q => q.st !== 'dead' && Math.hypot(q.x - m.x, q.z - m.z) < 95);
    m.tx = clamp(m.x + R1(50), -430, 430);
    m.tz = Math.min(KZ - 30, m.z + (l ? R1(10) + 3 : 26 + Math.random() * 22));
  },
  clear: () => {
    MK = null;
    $('boss').hidden = true;
  },
  goal: () => (MK.w ? `Dalga ${MK.w}/5, düşman ${enemyLeft()}` : 'Kıyıya uç'),
  result: () =>
    (MK.can <= 0 ? 'Üs düştü. ' : MK.won === 5 ? 'Üs ayakta kaldı. ' : `${MK.won} dalga püskürttün. `) +
    `${S.men} asker, ${S.hits} hedef, ${S.kills} hava aracı vuruldu.` +
    benYaz(MK, MK.max),
  hurt: 0.26,
  reload: 1.9,
  rough: true,
  foeMis: true,
  huntMen: true,
};
