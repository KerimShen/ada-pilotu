/* Hava Kalesi: bulutların üstünde şehrimize uçan 9 dev bombardıman uçağını durdur. */
let HK = null /* w dalga, dus düşen kale, can şehir canı, bomba düşen bombalar, goz sondaki kırmızı ışık */,
  hkB = null; /* bulut tabakası */
const HKT = { hp: 800, ana: 2000, son: 9 };
const GOKR = 0x55606c;
/* burnu -Z, uzunluk 100, kanat açıklığı 136 */
const hkYap = (ana, g = ana ? 0x3a3540 : GOKR, k = ana ? 0x2a2630 : 0x3f4852) =>
  merge([
    lathe(
      [
        [0.1, -50],
        [3.4, -47],
        [6.4, -38],
        [8, -20],
        [8, 16],
        [5, 38],
        [2, 50],
        [0, 51],
      ],
      g,
    ),
    [ball(5.6, 14, 9), 0x9fd3dc, M(0, 1.8, -40, 0, 0, 0, 0.95, 0.8, 1.35)],
    [box(9, 6, 20), k, M(0, 9, -14)],
    [box(9.4, 1.8, 14), 0xffd98a, M(0, 10.4, -15)],
    [box(6, 4, 9), g, M(0, 13, -11)],
    [cyl(0.3, 0.5, 11, 5), DARK, M(0, 20, -9)],
    [box(16.4, 2, 70), 0xb3152e, M(0, -1, 0, 0, 0, 0, 1, 1, 0.75)],
    [box(9, 1, 22), 0x23262a, M(0, -7.8, 2)],
    ...[-1, 1].flatMap(s => [
      [box(64, 2.2, 17), g, M(s * 36, 2, 3, 0, -s * 0.16, s * 0.03)],
      [box(64, 2.4, 3), 0xb3152e, M(s * 36.6, 2, 9.6, 0, -s * 0.16, s * 0.03)],
      [box(2, 9, 9), k, M(s * 67, 5, 8)],
      [box(26, 1.4, 9), g, M(s * 14, 3, 42, 0, -s * 0.12)],
      [box(1.6, 17, 11), 0xb3152e, M(s * 26, 10, 44, -0.16)],
      [cyl(5, 5, 0.3, 14), 0xf1ece0, M(s * 53, 3.6, 5)],
      [cyl(3.2, 3.2, 0.4, 14), 0xb3152e, M(s * 53, 3.7, 5)],
      ...[22, 36, 50].flatMap(x => [
        [cyl(3.4, 2.6, 17, 12), k, M(s * x, 1, -3 + x * 0.13, Math.PI / 2)],
        [cyl(2.5, 2.5, 0.6, 12), 0xff9a3a, M(s * x, 1, 5.8 + x * 0.13, Math.PI / 2)],
        [cyl(7, 7, 0.16, 18), 0x8d959c, M(s * x, 1, -12 + x * 0.13, Math.PI / 2)],
        [ball(1.5, 8, 6), 0xffc53d, M(s * x, 1, -12.4 + x * 0.13)],
      ]),
    ]),
  ]);
let hkG = null; /* [normal, ana] gövde ve kırılınca iki yarısı; ilk kullanımda kurulur */
const hkGeo = ana => {
  hkG = hkG || [];
  const k = ana ? 1 : 0;
  if (!hkG[k]) {
    const g = hkYap(ana);
    hkG[k] = { g, y: kesGeo(g, 2, 4) };
  }
  return hkG[k];
};
const hkTG = merge([
  [cyl(3, 3.4, 1.6, 10), 0x2b2f36, M(0, 0)],
  [ball(2.8, 12, 7), 0x6d7a84, M(0, 0.8)],
  ...[-0.9, 0.9].map(x => [cyl(0.35, 0.4, 7, 6), DARK, M(x, 1.4, -4.6, Math.PI / 2)]),
]);
/* taretler ve motorlar: gövdeye göre yer; yon 1 üst, -1 alt, 0 kuyruk */
const HTAR = [
    [0, 9, 4, 1],
    [0, -9.4, -16, -1],
    [0, 5.4, 46, 0],
    [0, 10, 24, 1],
    [0, -8.6, 22, -1],
  ],
  HMOT = [
    [-36, 1.5, 3],
    [36, 1.5, 3],
  ];
const hkModel = ana => {
  const m = new T.Mesh(hkGeo(ana).g, phong);
  HTAR.slice(0, ana ? 5 : 3).forEach(([x, y, z, k]) => {
    const u = new T.Mesh(hkTG, phong);
    u.position.set(x, y, z);
    if (k < 0) u.rotation.z = Math.PI;
    if (!k) u.rotation.y = Math.PI;
    m.add(u);
  });
  return m;
};
/* gövdedeki noktanın dünyadaki yeri */
const hkYer = (f, [x, y, z], out) => {
  const c = Math.cos(f.yaw) * f.olc,
    s = Math.sin(f.yaw) * f.olc;
  return out.set(f.p.x + x * c + z * s, f.p.y + y * f.olc, f.p.z - x * s + z * c);
};
const hkFoe = o => {
  scene.add(o.m);
  o.m.rotation.order = 'YXZ';
  const f = {
    air: true,
    vel: V(),
    yaw: Math.PI,
    pit: 0,
    bank: 0,
    v: 0,
    mh: o.hp,
    gt: Math.random() * 2,
    bn: 0,
    sm: 0,
    st: 'go',
    tm: 0,
    ...o,
  };
  foes.push(f);
  return f;
};
const sil = f => {
  f.hp = 0;
  f.gone = 1;
  scene.remove(f.m);
};
/* --- Taret ve motor --- */
const taretAi = (f, dt) => {
  const G = f.ust;
  hkYer(G, f.yr, f.p);
  f.vel.copy(G.vel);
  const d = f.p.distanceTo(S.p);
  f.shut = d > 720;
  tmp.copy(S.p).sub(f.p);
  const w = Math.atan2(-tmp.x, -tmp.z),
    e = Math.asin(clamp(tmp.y / (d || 1), -1, 1)),
    ark = f.yn > 0 ? e > -0.12 : f.yn < 0 ? e < 0.12 : Math.abs(wrap(w - G.yaw - Math.PI)) < 1.1;
  f.yaw = w;
  f.pit = ark ? e : 0;
  f.bank = f.yn < 0 ? Math.PI : 0;
  if (f.yn < 0) f.pit = -f.pit;
  if (ark && !S.dead) burstFire(f, dt, { R: 440, n: 5, rel: 2, sp: 370, spr: 0.075, dmg: 4 }, f.p.clone());
};
const taretFall = f => sil(f);
const motorAi = (f, dt) => {
  hkYer(f.ust, f.yr, f.p);
  f.vel.copy(f.ust.vel);
  f.shut = f.p.distanceTo(S.p) > 900;
  if (f.hp < f.mh * 0.6 && (f.sm -= dt) <= 0) {
    f.sm = 0.07;
    puff(f.p.x, f.p.y, f.p.z, 0x4a4448, 4, 1.4, 0, 3, 0, 5, 0, 0.6);
  }
};
const motorBitti = f => {
  const G = f.ust;
  f.gone = 1;
  if (!alive(G)) return;
  G.mot--;
  G.yan.push(f.yr);
  hit(G, G.mh * 0.24);
};
/* --- Kalenin uçuşu --- */
const kaleAi = (f, dt) => {
  const dx = f.p.x,
    dz = f.p.z - GZ,
    sehirde = Math.abs(dx) < 850 && Math.abs(dz) < 850;
  let tx = f.hx * 0.5,
    tz = GZ;
  if (sehirde) {
    /* şehrin üstünde döner, bomba bırakır */
    const a = Math.atan2(dz, dx) + 0.7;
    tx = Math.cos(a) * 430;
    tz = GZ + Math.sin(a) * 430;
    if (!f.var) {
      f.var = 1;
      say('Hava kalesi şehrin üstünde! Bombalıyor!', 2.4);
      for (let q = 0; q < 4; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
    }
    if ((f.bt -= dt) <= 0) {
      f.bt = f.ana ? 0.5 : 0.95;
      HK.bomba.push({ p: hkYer(f, [R1(6), -9, R1(20)], V()), v: f.vel.clone() });
    }
  }
  const e = wrap(Math.atan2(-(tx - f.p.x), -(tz - f.p.z)) - f.yaw);
  f.yaw += clamp(e, -0.15, 0.15) * dt;
  f.bank = lerp(f.bank, clamp(e, -0.5, 0.5) * 0.35, dt);
  f.v = lerp(f.v, (f.ana ? 21 : 24) * (0.55 + 0.225 * f.mot), dt * 0.6);
  f.vel.set(-Math.sin(f.yaw) * f.v, 0, -Math.cos(f.yaw) * f.v);
  f.p.addScaledVector(f.vel, dt);
  f.p.y = f.y0 + Math.sin(S.t * 0.5 + f.hx) * 3;
  /* vurulan motorlar yanar */
  if (f.yan.length && (f.sm -= dt) <= 0) {
    f.sm = 0.06;
    hkYer(f, f.yan[(Math.random() * f.yan.length) | 0], t3);
    puff(t3.x, t3.y, t3.z, Math.random() < 0.4 ? 0xff8a2a : 0x3a3538, 6 * f.olc, 1.8, R1(4), 4, R1(4), 7, 0, 0.75);
  }
  if (S.dead) return;
  /* gövdeye ve kanada çarpma */
  tmp.copy(S.p).sub(f.p);
  const c = Math.cos(f.yaw),
    s = Math.sin(f.yaw),
    lx = (tmp.x * c - tmp.z * s) / f.olc,
    lz = (tmp.x * s + tmp.z * c) / f.olc,
    ly = tmp.y / f.olc;
  if (gap(S.p, f) < -1 || (Math.abs(lx) < 67 && Math.abs(ly - 2) < 2.6 && lz > -7 && lz < 14)) {
    hit(f, 200);
    return crash(false, 'Hava kalesine çarptın');
  }
  if (!f.ana) return;
  const d = S.p.distanceTo(f.p);
  if (d < 800 && d > 150 && (f.mt -= dt) <= 0 && !missiles.some(m => m.tg === S)) {
    f.mt = 9;
    launch(hkYer(f, [0, 12, 10], V()), tmp.normalize().setY(tmp.y + 0.5), false, S, ED);
    noise(0.7, 700, 0.15);
  }
  if ((f.jt -= dt) <= 0) {
    f.jt = 24;
    if (foes.filter(q => alive(q) && !q.olc && !q.parca).length < 3) {
      hkJet(f.p.x, f.p.z + 40, false, f.p.y - 24);
      say('Ana kaleden jet kalktı', 1.4);
    }
  }
};
/* ölünce önce patlamalarla sarsılır, sonra ortadan ikiye kırılıp bulutlara gömülür */
const kaleFall = (f, dt) => {
  f.dt += dt;
  const Y = hkGeo(f.ana).y;
  if (!f.kir && f.dt > 1.5) {
    f.kir = new T.Mesh(Y[1], phong);
    f.m.geometry = Y[0];
    f.m.add(f.kir);
    blast(f.p, 3.4);
    boom(false, clamp(1.2 - S.p.distanceTo(f.p) / 1200, 0.2, 1));
    S.shake = Math.max(S.shake, clamp(1 - S.p.distanceTo(f.p) / 700, 0, 0.8));
  }
  if (f.kir) {
    const t = f.dt - 1.5;
    f.dus = (f.dus || 0) + 9 * dt;
    f.pit = lerp(f.pit, -0.75, dt * 0.35);
    f.bank += dt * 0.16;
    f.kir.position.set(0, -t * t * 0.5, t * 7);
    f.kir.rotation.set(t * 0.3, 0, -t * 0.22);
  } else f.bank += Math.sin(f.dt * 30) * 0.004;
  f.p.addScaledVector(f.vel, dt * 0.8);
  f.p.y -= (f.dus || 2) * dt;
  if ((f.sm -= dt) <= 0) {
    f.sm = f.kir ? 0.05 : 0.16;
    hkYer(f, [R1(f.kir ? 30 : 110), R1(8), R1(80)], t3);
    if (f.kir)
      puff(t3.x, t3.y, t3.z, Math.random() < 0.4 ? 0xff8a2a : 0x3a3538, 9 * f.olc, 2.2, R1(6), 8, R1(6), 8, 0, 0.8);
    else {
      blast(t3, 0.9 * f.olc);
      noise(0.4, 500, 0.2 * clamp(1.2 - S.p.distanceTo(f.p) / 900, 0.1, 1));
    }
  }
  if (f.p.y < ground(f.p.x, f.p.z) + 4) {
    blast(f.p, 4, height(f.p.x, f.p.z) < 0);
    boom(false, 0.5);
    sil(f);
  }
};
const kaleBitti = f => {
  HK.dus++;
  for (const q of foes) if (q.ust === f) sil(q);
  const n = HKT.son - HK.dus;
  setTimeout(
    () => HK && S.mode === 'fly' && !S.dead && say(n ? `Kale düştü! ${n} kale kaldı` : 'Son kale de düştü!', 2),
    700,
  );
};
const hkEkle = (x, z, y, ana) => {
  const olc = ana ? 1.65 : 1,
    hp = ana ? HKT.ana : HKT.hp,
    m = new T.Mesh(hkGeo(ana).g, phong);
  m.scale.setScalar(olc);
  const f = hkFoe({
    n: ana ? 'Ana kale' : 'Hava kalesi',
    m,
    p: V(x, y, z),
    olc,
    ana,
    hp,
    main: true,
    ship: true,
    L: 48 * olc,
    r: 8.6 * olc,
    pt: ana ? 2500 : 900,
    k: 3,
    hx: x,
    y0: y,
    mot: 2,
    yan: [],
    bt: 0,
    mt: 6,
    jt: 14,
    ai: kaleAi,
    fall: kaleFall,
    onDie: kaleBitti,
  });
  f.v = 24;
  HTAR.slice(0, ana ? 5 : 3).forEach(yr => {
    const u = new T.Mesh(hkTG, phong);
    u.scale.setScalar(olc);
    hkFoe({
      n: 'Taret',
      verb: ' sustu +',
      parca: 1,
      ust: f,
      yr,
      yn: yr[3],
      m: u,
      p: hkYer(f, yr, V()),
      hp: ana ? 110 : 60,
      r: 5 * olc,
      pt: 80,
      ai: taretAi,
      fall: taretFall,
    });
  });
  HMOT.forEach(yr =>
    hkFoe({
      n: 'Motor',
      verb: ' patladı +',
      parca: 1,
      ust: f,
      yr,
      m: new T.Object3D(),
      p: hkYer(f, yr, V()),
      hp: ana ? 330 : 150,
      r: 15 * olc,
      pt: 150,
      ai: motorAi,
      onDie: motorBitti,
    }),
  );
};
const hkJet = (x, z, as, y = 300) => {
  addFoe(x, z, Math.PI, as);
  foes[foes.length - 1].p.y = y;
};
/* --- Filolar: [x, z farkı, y, ana] --- */
const HD = [
  null,
  {
    say: 'Üç hava kalesi yaklaşıyor!',
    k: [
      [0, 0, 290],
      [-330, -170, 320],
      [330, -170, 270],
    ],
    j: 2,
  },
  {
    say: '2. filo: üç kale daha!',
    k: [
      [-200, 0, 270],
      [200, -60, 320],
      [560, -260, 290],
    ],
    j: 2,
    a: 1,
  },
  {
    say: 'Son filo: ANA KALE geliyor!',
    k: [
      [0, -160, 305, 1],
      [-370, 0, 280],
      [370, 0, 280],
    ],
    j: 2,
    a: 1,
  },
];
const hkNext = w => {
  const F = HD[w],
    z = w === 1 ? -4250 : Math.min(-4250, S.p.z - 1050);
  HK.t = 0;
  F.k.forEach(([x, d, y, ana]) => hkEkle(x, Math.max(z, -5600) + d, y, !!ana));
  for (let q = 0; q < F.j; q++) hkJet((q ? 1 : -1) * 180, Math.max(z, -5600) + 160, false);
  if (F.a) hkJet(0, Math.max(z, -5600) + 220, true);
  S.alert = true;
  say(F.say, 2.8);
  if (w > 1) {
    S.hp = Math.min(J.hp, S.hp + J.hp * 0.3);
    misFill();
    S.bm = bombMax();
    S.fla = 3;
    [523, 659, 784].forEach((f, i) => tone(f, 0.25, i * 0.1));
  }
  kartGoster([w === 3 && 'anakale']);
};
/* --- Bulut tabakası --- */
const tabG = merge(
  [0, 1, 2, 3].map(q => [
    new T.IcosahedronGeometry(1, 1),
    0xffffff,
    M((q - 1.5) * 26, rnd(q, 5, 2) * 5, (rnd(q, 5, 3) - 0.5) * 44, 0, q, 0, 30 - q * 2, 13 + rnd(q, 5, 4) * 6, 27),
  ]),
);
const tabM = new T.MeshLambertMaterial({ color: 0xc9bcc0, emissive: 0x6e5560, emissiveIntensity: 0.7 });
const kaleW = {
  off: (i, j) => (Math.abs(i) < 2 && j < 0 && j > -4) || j < -3,
  height: geceY,
  open: () => {
    sehirAc(true);
    const l = [];
    for (let i = 0; i < 15; i++)
      for (let j = 0; j < 14; j++) {
        const x = (i - 7) * 330 + (rnd(i, j, 91) - 0.5) * 260,
          z = -3150 - j * 270 + (rnd(i, j, 92) - 0.5) * 220,
          s = 2.5 + rnd(i, j, 93) * 1.9;
        l.push(M(x, 78 + rnd(i, j, 94) * 42, z, 0, rnd(i, j, 95) * 6, 0, s, s * 0.8, s));
      }
    hkB = new T.InstancedMesh(tabG, tabM, l.length);
    l.forEach((m, q) => hkB.setMatrixAt(q, m));
    hkB.frustumCulled = false;
    scene.add(hkB);
  },
  close: () => {
    scene.remove(hkB, gozK);
    hkB.dispose();
    hkB = null;
    geceW.close();
  },
  draw: geceW.draw,
  map: (g, K) => {
    geceW.map(g, K);
    g.fillStyle = 'rgba(255,244,232,.55)';
    g.fillRect((-2400 - S.p.x) * K, (-7000 - S.p.z) * K, 4800 * K, 3950 * K);
  },
};
/* --- Bulutların arkasından geçen kırmızı ışık --- */
let gozK = new T.Group();
const gozKur = () => {
  if (gozK.children.length) return;
  const t = tuval(128, g => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(255,235,215,1)');
      r.addColorStop(0.1, 'rgba(255,90,60,1)');
      r.addColorStop(0.32, 'rgba(255,30,15,.5)');
      r.addColorStop(1, 'rgba(255,0,0,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }),
    s = new T.Sprite(new T.SpriteMaterial({ map: t, blending: T.AdditiveBlending, depthWrite: false, fog: false })),
    k = tuval(128, g => {
      const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      r.addColorStop(0, 'rgba(38,24,32,1)');
      r.addColorStop(0.45, 'rgba(48,32,40,.75)');
      r.addColorStop(1, 'rgba(60,40,48,0)');
      g.fillStyle = r;
      g.fillRect(0, 0, 128, 128);
    }),
    g = new T.Sprite(new T.SpriteMaterial({ map: k, depthWrite: false, fog: false }));
  s.scale.setScalar(300);
  g.scale.set(640, 300, 1);
  gozK.add(g, s);
};
const gozStep = dt => {
  const t = (HK.goz += dt);
  if (t < 0) return;
  if (!gozK.parent) {
    gozKur();
    scene.add(gozK);
    HK.gy = S.yaw;
    HK.gp = S.p.clone();
    tone(46, 3.6, 0, 'sine', 0.4);
    tone(61, 3, 0.5, 'sine', 0.25);
    say('Bulutların arkasında… o da ne?', 3);
  }
  /* baktığın yönde, soldan sağa kayar */
  const a = HK.gy,
    y = (t / 4.6 - 0.5) * 760,
    g = Math.sin(clamp(t / 4.6, 0, 1) * Math.PI),
    d = 980;
  gozK.position.set(
    HK.gp.x - Math.sin(a) * d + Math.cos(a) * y,
    Math.max(165, HK.gp.y - 30),
    HK.gp.z - Math.cos(a) * d - Math.sin(a) * y,
  );
  gozK.rotation.y = a;
  gozK.children[0].material.opacity = g * 0.8;
  gozK.children[1].material.opacity = g * (0.75 + 0.25 * Math.sin(t * 13));
  for (let q = 0; q < 2; q++)
    puff(
      gozK.position.x + R1(420),
      gozK.position.y + R1(90) - 30,
      gozK.position.z + R1(80),
      0xf2d9cf,
      70,
      1.6,
      R1(20),
      4,
      0,
      20,
      0,
      0.25,
    );
  if (t > 4.6) {
    scene.remove(gozK);
    HK.goz = null;
  }
};
/* --- Kurulum ve adım --- */
const hkStart = () => {
  HK = { w: 1, dus: 0, t: 0, max: 3000, can: 3000, bomba: [], yng: [], yt: 0, goz: null };
  S.p.set(0, 260, -3000);
  S.v = (J.min + J.max) / 2;
  stream(true);
  snap = true;
  /* şehrin çatılarındaki dost uçaksavarlar */
  for (const [i, j] of AAB) {
    const x = i * GP,
      z = GZ + j * GP,
      h = geceY(x, z),
      m = new T.Mesh(kumT, matF);
    m.position.set(x, h, z);
    scene.add(m);
    const a = mkAlly({ n: 'Dost uçaksavar', m, p: V(x, h + 7, z), hp: 300, r: 9, gun: 'aa', gt: 1 });
    a.head = new T.Mesh(TY.aa.g, matF);
    a.head.position.y = 3;
    m.add(a.head);
  }
  hkNext(1);
};
/* oyuncunun ateşi şehrin binalarına değerse şehrin canı düşer; oranlar Örümcek İstilası ile aynı */
const hkBina = (p, R, d, yer, kal) => {
  const r = Math.max(2, R * 0.75),
    kat = R ? (yer ? 0.14 : 0.05) : 0.06,
    i0 = Math.round(p.x / GP),
    j0 = Math.round((p.z - GZ) / GP),
    n = Math.ceil(r / GP);
  let top = 0;
  for (let i = i0 - n; i <= i0 + n; i++)
    for (let j = j0 - n; j <= j0 + n; j++)
      for (const [x, z, a, b, h] of blokB(i, j)) {
        const u = Math.hypot(
          Math.max(0, Math.abs(p.x - x) - a),
          Math.max(0, Math.abs(p.z - z) - b),
          Math.max(0, p.y - 5 - h),
        );
        if (u <= r) top += Math.min(120, d * kat * (R ? 1 - (0.6 * u) / r : 1));
      }
  if (!top) return;
  HK.can -= Math.min(kal, top);
  if (R) {
    HK.yng.push(p.clone());
    if (HK.yng.length > 9) HK.yng.shift();
  }
};
const kalan = () => foes.filter(f => alive(f) && f.olc).length;
const hkStep = dt => {
  kuleCarp();
  HK.t += dt;
  const n = kalan();
  if (HK.w < 3 && (n === 0 ? HK.t > 3 : n === 1 && HK.t > 45)) {
    if (n || (HK.ara = (HK.ara || 0) + dt) > 3) {
      HK.ara = 0;
      HK.w++;
      hkNext(HK.w);
    }
  }
  kiyTop(dt);
  /* şehre düşen bombalar */
  for (const b of HK.bomba) {
    b.v.y -= 30 * dt;
    b.p.addScaledVector(b.v, dt);
    puff(b.p.x, b.p.y, b.p.z, 0x2b2e33, 2.2, 0.16, 0, 0, 0);
    if (b.p.y < ground(b.p.x, b.p.z) + 1) {
      b.dead = true;
      blast(b.p, 1.5);
      boom(false, 0.3 * clamp(1.3 - S.p.distanceTo(b.p) / 900, 0.1, 1));
      if (height(b.p.x, b.p.z) > 0) {
        HK.can -= 9;
        HK.yng.push(b.p.clone());
        if (HK.yng.length > 9) HK.yng.shift();
      }
    }
  }
  HK.bomba = HK.bomba.filter(b => !b.dead);
  if (HK.yng.length && (HK.yt -= dt) <= 0) {
    HK.yt = 0.12;
    const p = HK.yng[(Math.random() * HK.yng.length) | 0];
    puff(p.x + R1(8), p.y, p.z + R1(8), Math.random() < 0.4 ? 0xff8a2a : 0x3a3538, 6, 2.6, 4, 13, 0, 5, 0, 0.7);
  }
  dostBar('Şehir', HK.can / HK.max);
  if (HK.can <= 0) {
    if (!HK.lost) {
      HK.lost = 1;
      say('Şehir düştü!', 3.5);
      nuke(V(0, 8, GZ), 0.6);
    }
    return endSoon(HK, dt, 5);
  }
  const s0 = S.stars;
  starStep(dt);
  if (S.stars === 3 && s0 < 3) {
    HK.goz = -3.4;
    S.wait = 9.5;
  }
  if (HK.goz !== null) gozStep(dt);
};
MIS.kale = {
  n: 'Hava Kalesi',
  first: 260000,
  again: 100000,
  third: 260000,
  g: ['1 yıldız: 3 hava kalesi düşür', '1 yıldız: 6 hava kalesi düşür', '1 yıldız: 9 kaleyi ve bütün jetleri düşür'],
  h: 'Zor görev. Dev uçaklar bulutların üstünden şehrimize geliyor:',
  e: [
    '8 hava kalesi: her birinde 3 taret, 2 motor grubu',
    'Dev Ana Kale: 5 taret, füze, kendi jetleri',
    'Eskort jetleri ve 2 as pilot',
    'Şehre ulaşan kale bomba yağdırır, şehrin canı biterse kaybedersin',
    'Dikkat: senin yanlış atışların ve bombaların da şehre zarar verir',
    'Motorları vurursan kale yavaşlar ve çok hasar alır',
  ],
  kart: ['havakale', 'anakale', 'ucak'],
  kn: 1,
  whole: true,
  world: kaleW,
  start: hkStart,
  step: hkStep,
  savun: { q: () => HK, kim: 'Şehrimizi', max: 3000, can: () => HK.can, bina: hkBina },
  left: () => HKT.son - HK.dus + foes.filter(f => alive(f) && !f.olc && !f.parca).length,
  count: () => (HK.dus < 3 ? 0 : HK.dus < 6 ? 1 : HK.dus < 9 || enemyLeft() ? 2 : 3),
  starTxt: n => ['', '1 yıldız! Can yenilendi', '2 yıldız! Son filoyu da durdur', '3 yıldız! Gökyüzü bizim'][n],
  clear: () => {
    HK = null;
    scene.remove(gozK);
    $('boss').hidden = true;
  },
  goal: () => `Kale ${HK.dus}/9, düşman ${enemyLeft()}`,
  result: () =>
    (HK.can <= 0 ? 'Şehir düştü. ' : '') +
    `${HK.dus} hava kalesi düşürdün. ${S.kills} hava hedefi vuruldu.` +
    benYaz(HK, HK.max),
  hurt: 0.32,
  reload: 1.8,
  foeMis: true,
};
