/* BOSS: Her Şeyi Yok Et. Dev üs yıkılınca ortadan yarılır, içinden Kara Akrep çıkar. Tek yıldız. */
let MB = null; /* ph us|film|boss|son, t süre, gap yarığın yarı genişliği, body gövde, parts parçalar */
const FZ = -2150,
  FR = 520,
  GAP = 85; /* adanın merkezi (x=0), yarıçapı, yarık */
const fortD = (x, z) => Math.hypot(x, z) / (FR * (1 + 0.04 * Math.sin(5 * Math.atan2(z, x))));
const fortY = (x, z) => {
  const d = fortD(x, z);
  return d < 0.9 ? 5 : 5 - (d - 0.9) * 70;
};
const fortM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
/* adanın bir yarısı: zemin, yarık duvarı, surlar ve kuleler. s -1 sol, 1 sağ */
const fortHalf = s => {
  const P = [],
    C = [],
    k = new T.Color(),
    N = 20,
    E = 600,
    tri = (a, hex, f = 1) => {
      P.push(...a);
      k.setHex(hex).multiplyScalar(f);
      for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
    };
  for (let i = 0; i < E / N; i++)
    for (let j = 0; j < (2 * E) / N; j++) {
      const x = s > 0 ? i * N : -(i + 1) * N,
        z = -E + j * N,
        a = fortY(x, z),
        b = fortY(x, z + N),
        c = fortY(x + N, z + N),
        d = fortY(x + N, z),
        m = Math.min(a, b, c, d);
      if (Math.max(a, b, c, d) < -8) continue;
      const cx = Math.abs(x + N / 2),
        cz = Math.abs(z + N / 2);
      let hex = 0x737a58;
      if (m < 4) hex = 0xd9c08a;
      else if (cx < 20) hex = j % 2 ? 0xe0a21b : 0x2b2e33;
      else if (cx < 40) hex = 0x3c4147;
      else if (cz % 200 < 20 || cx % 180 < 20) hex = 0x5a5c5e;
      else if ((i + j) % 7 < 3) hex = 0x8a867c;
      const f = 0.94 + rnd(i, j, s + 3) * 0.1;
      tri([x, a, z, x, b, z + N, x + N, d, z], hex, f);
      tri([x, b, z + N, x + N, c, z + N, x + N, d, z], hex, f);
    }
  for (let j = 0; j < (2 * E) / N; j++) {
    const z = -E + j * N,
      a = fortY(0, z),
      b = fortY(0, z + N);
    if (Math.max(a, b) < -8) continue;
    for (const [t, u, hex] of [
      [0, 3, 0x5a5c5e],
      [3, 7, 0x7a4a34],
      [7, 16, 0x4a322a],
    ]) {
      tri([0, a - t, z, 0, a - u, z, 0, b - t, z + N], hex, j % 2 ? 1 : 0.88);
      tri([0, b - t, z + N, 0, a - u, z, 0, b - u, z + N], hex, j % 2 ? 1 : 0.88);
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  geo.computeVertexNormals();
  const parts = [];
  for (let q = 0; q < 17; q++) {
    const a = ((q + 0.5) / 17) * Math.PI - Math.PI / 2,
      x = Math.cos(a) * 452 * s,
      z = Math.sin(a) * 452;
    if (Math.abs(x) < 50) continue;
    parts.push([box(80, 12, 5), 0x8a867c, M(x, 10, z, 0, s > 0 ? -a + Math.PI / 2 : a - Math.PI / 2)]);
    if (q % 4 === 0)
      parts.push(
        [box(12, 26, 12), 0x6f6b62, M(x, 17, z)],
        [box(16, 6, 16), 0x4c5243, M(x, 32, z)],
        [box(16.4, 2, 16.4), 0xffe08a, M(x, 32, z)],
        [new T.ConeGeometry(12, 6, 4), 0xb3152e, M(x, 38, z, 0, 0.78)],
      );
  }
  for (const [x, z] of [
    [150, -60],
    [290, 30],
    [160, 330],
    [130, -380],
  ])
    parts.push(
      [cyl(17, 17, 0.4, 24), 0x3c4147, M(x * s, 5.2, z)],
      [cyl(14, 14, 0.44, 24), CREAM, M(x * s, 5.2, z)],
      [cyl(12, 12, 0.48, 24), 0x3c4147, M(x * s, 5.2, z)],
      [box(10, 0.6, 2.4), CREAM, M(x * s, 5.2, z)],
    );
  for (let q = 0; q < 10; q++)
    parts.push([
      box(6, 6, 14),
      [0xb3152e, 0x4c5243, 0x2c5f78][q % 3],
      M(s * (70 + rnd(q, s, 1) * 280), 8, (rnd(q, s, 2) - 0.5) * 700, 0, q),
    ]);
  const g = new T.Group();
  g.add(new T.Mesh(geo, fortM), new T.Mesh(merge(parts), matF));
  return g;
};
const pitG = merge([
  [box(2, 0.2, 1000), 0x1c1110, M()],
  [box(1, 0.3, 960), 0x5d1d10, M()],
  [box(0.4, 0.4, 900), 0xff7a22, M()],
]);
let fortG = null; /* {l, r, pit} */
const setGap = g => {
  const d = g - MB.gap;
  MB.gap = g;
  fortG.l.position.x = -g;
  fortG.r.position.x = g;
  fortG.pit.visible = g > 0.5;
  fortG.pit.scale.x = Math.max(0.01, g);
  for (const o of tgs) {
    o.p.x += d * o.half;
    o.m.position.x += d * o.half;
  }
};
const fortress = {
  off: (i, j) => Math.abs(i) < 2 && (j === -2 || j === -3),
  height: (x, z) => {
    const g = MB ? MB.gap : 0;
    if (Math.abs(z - FZ) > 640 || Math.abs(x) > 640 + g) return null;
    if (g) {
      if (Math.abs(x) < g) return -9;
      x -= Math.sign(x) * g;
    }
    return Math.max(-9, fortY(x, z - FZ));
  },
  open: () => {
    fortG = { l: fortHalf(-1), r: fortHalf(1), pit: new T.Mesh(pitG, new T.MeshBasicMaterial({ vertexColors: true })) };
    for (const o of [fortG.l, fortG.r, fortG.pit]) {
      o.position.z = FZ;
      scene.add(o);
    }
    fortG.pit.position.y = 0.9;
    fortG.pit.visible = false;
  },
  close: () => {
    for (const o of [fortG.l, fortG.r]) {
      scene.remove(o);
      o.children.forEach(m => m.geometry.dispose());
    }
    scene.remove(fortG.pit);
    fortG = null;
  },
  map: (g, K) => {
    g.fillStyle = '#8d8a72';
    for (const s of [-1, 1]) {
      g.beginPath();
      g.arc((s * MB.gap - S.p.x) * K, (FZ - S.p.z) * K, FR * 0.95 * K, s < 0 ? 1.571 : -1.571, s < 0 ? 4.713 : 1.571);
      g.fill();
    }
  },
};
const FORT = {
  hangar: [
    [-330, -120],
    [-330, 60],
    [330, -60],
    [330, 120],
    [-180, -330],
  ],
  fuel: [
    [-120, -150],
    [130, -190],
    [-140, 230],
    [210, 260],
    [65, -330],
    [-65, 370],
  ],
  radar: [
    [-250, 220],
    [260, -250],
  ],
  hq: [
    [110, 30],
    [-110, 40],
  ],
  bar: [
    [-220, -40],
    [220, 10],
    [-90, -260],
    [100, 180],
  ],
  aa: [
    [-80, 425],
    [90, 425],
    [-390, 180],
    [390, 210],
    [-390, -200],
    [390, -180],
    [70, -420],
    [-70, -420],
  ],
  sam: [
    [-260, 330],
    [290, 330],
    [75, -240],
  ],
};

/* --- Kara Akrep: gövde burnu -Z, yaklaşık 100 birim, oyunda BK katı --- */
const BK = 1.75 /* boy çarpanı */,
  BLK = 0x34363f,
  BL2 = 0x4d505c,
  BRD = 0x8c1d2f,
  ORG = 0xff7a1a;
const akrepG = merge([
  [ball(11, 18, 12), BLK, M(0, 0, -4, 0, 0, 0, 1, 0.85, 2.3)],
  [ball(8, 16, 12), BL2, M(0, -1, -29, 0, 0, 0, 1, 0.8, 1.35)],
  [ball(4.5, 14, 10), 0x23485c, M(0, 3.4, -31, 0, 0, 0, 1, 0.75, 1.5)],
  ...[-1, 1].flatMap(s => [
    [ball(1.7), ORG, M(s * 4.4, 0.6, -38)],
    [ball(1.1), ORG, M(s * 6, 2.6, -35)],
    [box(1.6, 1.6, 9), ORG, M(s * 2.4, -5.4, -37, 0.25, s * 0.2)],
    /* kıskaç kolları ve kanatlar */
    [box(4, 4, 18), BL2, M(s * 12, -4, -27, 0, s * 0.55)],
    [box(24, 2.6, 10), BLK, M(s * 17, 4, 0, 0, 0, s * 0.12)],
    [box(24, 0.8, 3), BRD, M(s * 17, 5.6, -3, 0, 0, s * 0.12)],
    [box(14, 2, 7), BL2, M(s * 13, -5, 12, 0, 0, -s * 0.2)],
    ...[-14, 0, 14].map(z => [box(1.6, 1.6, 15), BL2, M(s * 10, -9, z, 0, s * 0.9, s * 0.5)]),
  ]),
  /* zırh plakaları */
  ...[0, 1, 2, 3, 4].map(k => [box(15 - k * 1.2, 2, 7.4), k % 2 ? BRD : BL2, M(0, 8.8 - k * 0.5, -17 + k * 8.6, 0.05)]),
  /* yukarı kıvrılan kuyruk ve iğne */
  ...[
    [2, 24, 6.4],
    [5, 33, 5.8],
    [10, 41, 5.2],
    [17, 47, 4.6],
    [25, 50, 4.1],
    [33, 49, 3.8],
  ].flatMap(([y, z, r], k) => [
    [ball(r, 12, 9), k % 2 ? BRD : BLK, M(0, y, z)],
    [box(r * 0.8, r * 0.8, r * 1.4), BL2, M(0, y + r * 0.8, z)],
  ]),
  [new T.ConeGeometry(3.4, 13, 10), ORG, M(0, 38, 41, -1.95)],
  [cyl(2, 3, 9, 10), DARK, M(0, 12, -4)],
]);
const blades = (n, L) =>
  merge([
    ...Array.from({ length: n }, (_, k) => [
      box(L, 0.4, 2.6),
      k % 2 ? 0x3d3f47 : DARK,
      new T.Matrix4().makeRotationY((k * 6.2832) / n).multiply(M(L / 2)),
    ]),
    [cyl(1.6, 1.6, 1.4, 10), BRD],
  ]);
const bigRot = blades(6, 38),
  engRot = blades(4, 17);
const akGunG = merge([
  [ball(4.4, 12, 9), BRD, M(0, 0, 2)],
  [box(5, 4, 9), BL2, M(0, 0, -1)],
  ...[-1.3, 1.3].flatMap(x => [
    [cyl(0.7, 0.7, 13, 8), DARK, M(x, -0.4, -10, Math.PI / 2)],
    [cyl(1, 1, 1.6, 8), ORG, M(x, -0.4, -16.4, Math.PI / 2)],
  ]),
  ...[-1, 1].map(s => [box(1.6, 3.4, 9), BLK, M(s * 4, 0, -7, 0, s * 0.25)]),
]);
const akEngG = merge([
  [cyl(5, 4.2, 17, 14), BL2, M(0, 0, 0, Math.PI / 2)],
  [cyl(5.2, 5.2, 2, 14), BRD, M(0, 0, -7, Math.PI / 2)],
  [cyl(3.6, 3.6, 0.6, 14), ORG, M(0, 0, 8.6, Math.PI / 2)],
  [cyl(1.4, 2, 6, 8), DARK, M(0, 6)],
]);
const mkRotor = (m, G, y, z = 0) => {
  const r = new T.Mesh(G, matV);
  r.position.set(0, y, z);
  m.add(r);
  return r;
};
/* gövdeye göre konum */
const onBody = (o, out) => {
  const b = MB.body,
    c = Math.cos(b.yaw),
    s = Math.sin(b.yaw);
  return out.set(b.p.x + (c * o.x + s * o.z) * BK, b.p.y + o.y * BK, b.p.z + (c * o.z - s * o.x) * BK);
};
const partAi = (f, dt) => {
  onBody(f.of, f.p);
  f.vel.copy(MB.body.vel);
  f.yaw = MB.body.yaw;
  f.pit = MB.body.pit;
  f.bank = MB.body.bank;
  if (f.rot) f.rot.rotation.y += dt * 22 * f.dir;
  if (MB.ph === 'boss' && f.gun && !S.dead)
    burstFire(f, dt, { R: 580, n: 6, rel: 2, sp: 360, spr: 0.085, dmg: 5 }, f.p);
  if (f.hp < f.mh * 0.5 && (f.sm -= dt) <= 0) {
    f.sm = 0.09;
    puff(f.p.x, f.p.y, f.p.z, 0x5a5054, 4, 1.2, 0, 5, 0, 4, 0, 0.6);
  }
};
const partDie = f => {
  f.v = 14;
  blast(f.p, 2);
  boom(false, 0.8);
  S.hp = Math.min(J.hp, S.hp + J.hp * 0.12);
  const guns = MB.parts.some(o => o.gun && alive(o)),
    eng = MB.parts.filter(o => !o.gun && alive(o));
  if (!guns && f.gun) {
    for (const o of eng) o.shut = false;
    misFill();
    setTimeout(() => MB && MB.ph === 'boss' && say('Silahları bitti! Şimdi iki motorunu vur', 2.6), 1300);
  }
  if (!eng.length && !f.gun) {
    MB.body.shut = false;
    MB.rage = true;
    misFill();
    S.bm = bombMax();
    setTimeout(() => MB && MB.ph === 'boss' && say('Zırhı açıldı, çok öfkeli! Gövdesini vur', 2.8), 1300);
  }
};
const bodyAi = (f, dt) => {
  f.rot.rotation.y += dt * 17;
  if (MB.ph !== 'boss') return;
  const x0 = f.p.x,
    z0 = f.p.z;
  MB.a += dt * (MB.rage ? 0.17 : 0.1);
  f.p.x = lerp(f.p.x, 200 * Math.sin(MB.a), Math.min(1, dt));
  f.p.z = lerp(f.p.z, FZ + 200 * Math.cos(MB.a), Math.min(1, dt));
  f.p.y = lerp(f.p.y, 135 + 14 * Math.sin(S.t * 0.7), Math.min(1, dt));
  f.vel.set((f.p.x - x0) / dt, 0, (f.p.z - z0) / dt);
  tmp.copy(S.p).sub(f.p);
  const d = tmp.length(),
    e = wrap(Math.atan2(-tmp.x, -tmp.z) - f.yaw);
  f.yaw += clamp(e, -0.55, 0.55) * dt * (MB.rage ? 1.6 : 1);
  f.bank = lerp(f.bank, clamp(e, -1, 1) * 0.16, Math.min(1, dt));
  f.pit = lerp(f.pit, -0.06, Math.min(1, dt));
  if (f.hp < f.mh * 0.6 && (f.sm -= dt) <= 0) {
    f.sm = 0.07;
    puff(
      f.p.x + R1(16),
      f.p.y + 6,
      f.p.z + R1(16),
      Math.random() < 0.3 ? ORG : 0x3a3538,
      6,
      1.8,
      R1(5),
      9,
      R1(5),
      5,
      0,
      0.7,
    );
  }
  if (S.dead) return;
  MB.hit -= dt;
  if (d < 40 && MB.hit <= 0) {
    MB.hit = 1.2;
    hurtMe(45, "Kara Akrep'e çarptın");
  }
  /* kuyruk iğnesinden güdümlü füze */
  if ((f.mt -= dt) <= 0 && d < 900 * (J.stl || 1) && !missiles.some(m => m.tg === S)) {
    f.mt = MB.rage ? 5 : 8;
    launch(onBody({ x: 0, y: 40, z: 38 }, t3), tmp.setY(tmp.y + 60).normalize(), false, S, { ...ED, md: 42 });
    noise(0.7, 700, 0.2);
  }
  /* öfkeliyken güdümsüz roket yağmuru */
  if (MB.rage && (MB.rk -= dt) <= 0 && d < 650) {
    MB.rn = (MB.rn || 8) - 1;
    MB.rk = MB.rn ? 0.13 : 5.5;
    const from = onBody({ x: MB.rn % 2 ? 24 : -24, y: 0, z: -6 }, t3).clone();
    lead(from, S, 150, tmp).sub(from).normalize();
    tmp.x += R1(0.24);
    tmp.y += R1(0.16);
    tmp.z += R1(0.24);
    launch(from, tmp, false, null, { sp0: 80, ms: 165, mt: 0, md: 30, blast: 8, l: 5 });
    noise(0.3, 1000, 0.1);
  }
};
/* ölüm: kuyruk, kanatlar ve pervane kopar, gövde ortadan ayrılır */
const akrepParca = () => {
  const [on, kuyruk] = kesGeo(akrepG, 2, 18),
    [burun, orta] = kesGeo(on, 2, -19),
    [sol, r] = kesGeo(orta, 0, -9),
    [govde, sag] = kesGeo(r, 0, 9);
  return [kuyruk, burun, sol, sag, govde];
};
const akrepOlum = () => {
  const b = MB.body,
    y0 = b.p.y;
  let hiz = 0;
  foes.forEach(f => scene.remove(f.m));
  foes = [];
  MB.ph = 'olum';
  olumBasla({
    m: b.m,
    geo: akrepParca,
    ek: [b.rot],
    bas: 'Kara Akrep dağılıyor!',
    cakil: 4,
    /* yarığın dibi su değil, kor */
    zemin: (x, z) => (Math.abs(x) < MB.gap + 2 && Math.abs(z - FZ) < 470 ? 1 : height(x, z)),
    ad: 'KARA AKREP YOK EDİLDİ',
    sure: 11.5,
    R: 205,
    h: 100,
    olay: [
      [2.2, 0, [8, 22, 34], 1.6, 1],
      [3.4, 2, [-38, 14, 4], 2, 1],
      [4.3, 3, [38, 14, -4], 2, 1],
      [5.2, 5, [10, 62, 14], 5, 0.7],
      [6.2, [1, 4], [0, 12, -16], 0.9, 2],
    ],
    govde: (g, t, dt) => {
      b.rot.rotation.y += dt * Math.max(3, 17 - t * 2.5);
      hiz = Math.min(3, Math.max(0, t - 2.2) * 0.9);
      g.rotation.y += hiz * dt;
      g.rotation.z = Math.sin(t * 9) * 0.05 + Math.max(0, t - 3.4) * 0.09;
      g.rotation.x = -0.06 + Math.max(0, t - 2.2) * 0.05;
      g.position.y = y0 + Math.sin(t * 7) * 1.5 - Math.max(0, t - 3) ** 2 * 3;
    },
    bit: () => (MB.ph = 'son'),
  });
};
const mkBoss = () => {
  const mk = (G, o) => {
    const m = new T.Mesh(G, phong);
    m.rotation.order = 'YXZ';
    m.scale.setScalar(BK);
    scene.add(m);
    const f = {
      air: true,
      m,
      p: V(0, -110, FZ),
      vel: V(),
      yaw: 0,
      pit: 0,
      bank: 0,
      v: 0,
      k: 2,
      gt: 1 + Math.random() * 2,
    };
    Object.assign(f, { bn: 0, sm: 0, mh: o.hp, mt: 6, ...o });
    foes.push(f);
    return f;
  };
  MB.body = mk(akrepG, {
    n: 'Kara Akrep',
    hp: 1500,
    r: 34,
    pt: 3000,
    main: true,
    shut: true,
    ai: bodyAi,
    fall: () => {},
    onDie: () => {
      S.god = true;
      MB.ph = 'olecek';
    },
  });
  MB.body.rot = mkRotor(MB.body.m, bigRot, 17, -4);
  MB.parts = [
    ...[
      [-19, -5, -34],
      [19, -5, -34],
      [-21, -8, 10],
      [21, -8, 10],
    ].map(([x, y, z]) =>
      mk(akGunG, { n: 'Akrep silahı', hp: 260, r: 14, pt: 250, gun: true, verb: ' koptu +', of: { x, y, z } }),
    ),
    ...[-1, 1].map(s =>
      mk(akEngG, {
        n: 'Akrep motoru',
        hp: 480,
        r: 18,
        pt: 400,
        shut: true,
        verb: ' koptu +',
        of: { x: s * 31, y: 7, z: 0 },
      }),
    ),
  ];
  for (const f of MB.parts) {
    Object.assign(f, { ai: partAi, onDie: partDie, dir: f.of.x < 0 ? -1 : 1 });
    if (!f.gun) f.rot = mkRotor(f.m, engRot, 9.4);
  }
};
const bossPose = (y, dt) => {
  const b = MB.body;
  b.p.set(0, y, FZ);
  b.rot.rotation.y += dt * 17;
  for (const f of MB.parts) partAi(f, dt);
  for (const f of foes) {
    f.m.position.copy(f.p);
    f.m.rotation.set(f.pit, f.yaw, f.bank);
  }
};
const clearShots = () => {
  missiles.forEach(m => scene.remove(m.m));
  bombs.forEach(b => scene.remove(b.m));
  missiles = [];
  bombs = [];
  shots = [];
  flares = [];
  stuns = [];
  S.salvo = S.tg = null;
  lazSil();
  $('warn').hidden = true;
};
/* --- Sinematik --- */
const filmStart = () => {
  Object.assign(MB, { ph: 'film', t: 0 });
  S.film = true;
  S.scope = false;
  clearShots();
  men = [];
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  mkBoss();
  say('Yer sarsılıyor…', 2.4);
};
const film = dt => {
  const t = (MB.t += dt),
    e = (a, b) => {
      const k = clamp((t - a) / (b - a), 0, 1);
      return k * k * (3 - 2 * k);
    };
  nukeStep(dt);
  flash = Math.max(0, flash - dt);
  setGap(GAP * e(1.6, 5));
  bossPose(-110 + 245 * e(4, 8.6), dt);
  S.shake = t < 6 ? 0.35 + 0.8 * e(0, 2) : Math.max(0, 1 - (t - 6) * 0.5);
  if ((MB.fx = (MB.fx || 0) - dt) <= 0 && t < 8.5) {
    MB.fx = 0.035;
    const z = FZ + R1(960),
      s = Math.random() < 0.5 ? -1 : 1,
      hot = Math.random() < 0.3;
    puff(s * MB.gap + R1(14), 5, z, hot ? 0xff8a2a : 0x8d7a66, hot ? 6 : 11, 2, s * 8, 18 + R1(10), R1(8), 9, 0, 0.6);
    /* pervane rüzgârı */
    if (t > 4.5) {
      const a = Math.random() * 6.283;
      puff(
        Math.cos(a) * 50,
        8,
        FZ + Math.sin(a) * 50,
        0xcbbba6,
        8,
        1.2,
        Math.cos(a) * 60,
        5,
        Math.sin(a) * 60,
        10,
        0,
        0.45,
      );
    }
  }
  const beat = Math.floor(t * 1.25);
  if (beat !== MB.beat) {
    MB.beat = beat;
    if (t < 6) boom(false, 0.45);
    tone(beat % 2 ? 98 : 117, 0.6, 0, 'triangle', 0.12);
  }
  if (t > 7.4 && !MB.name) {
    MB.name = true;
    say('KARA AKREP', 2.4, true);
    [196, 233, 294].forEach((f, i) => tone(f, 0.9, i * 0.14, 'sawtooth', 0.08));
  }
  if (t > 10.2) bossStart();
};
const filmCam = () => {
  const t = MB.t,
    k = clamp((t - 4.2) / 3.6, 0, 1),
    u = k * k * (3 - 2 * k),
    a = 0.35 - t * 0.035;
  cam.position.set(lerp(Math.sin(a) * 640, 78, u), lerp(230, 58, u), FZ + lerp(Math.cos(a) * 640, -165, u));
  cam.position.x += R1(S.shake * 3);
  cam.position.y += R1(S.shake * 3);
  cam.lookAt(0, lerp(5, Math.max(20, MB.body.p.y + 8), u), FZ);
};
/* dövüşün başı; ölünce de buradan devam edilir */
const bossStart = () => {
  Object.assign(MB, { ph: 'boss', a: 0, rage: false, rk: 2, rn: 0, hit: 0 });
  S.film = false;
  S.god = false;
  $('app').className = '';
  setGap(GAP);
  bossPose(135, 0);
  place(true);
  S.p.set(0, 190, FZ + 820);
  S.hp = J.hp;
  S.mr = S.mr2 = 0;
  misFill();
  S.bm = bombMax();
  S.fla = 3;
  snap = true;
  stream(true);
  $('boss').hidden = false;
  say('Önce dört silahını kopar!', 3);
  kartGoster(['akrep']);
};
const bossBar = () => {
  const l = [MB.body, ...MB.parts],
    k = l.reduce((a, f) => a + Math.max(0, f.hp), 0) / l.reduce((a, f) => a + f.mh, 0);
  $('bosB').style.width = k * 100 + '%';
  const guns = MB.parts.filter(f => f.gun && alive(f)).length,
    eng = MB.parts.filter(f => !f.gun && alive(f)).length;
  $('bosN').textContent = 'Kara Akrep: ' + (guns ? guns + ' silah' : eng ? eng + ' motor' : 'gövde');
};
const akrepStep = dt => {
  if (MB.ph === 'us') {
    if (!S.alert && Math.hypot(S.p.x, S.p.z - FZ) < 1050) {
      S.alert = true;
      say('Alarm! Bütün üs ayakta', 2);
      for (let q = 0; q < 6; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
    }
    if (S.alert)
      tgs
        .filter(o => o.t === 'bar')
        .forEach((o, i) => {
          if (!alive(o) || !MB.crew[i] || (MB.ct[i] -= dt) > 0) return;
          MB.crew[i]--;
          MB.ct[i] = 0.6;
          addMan(o.p.x + R1(3), o.p.z + 14, i % 2 ? 20 : -20, MB.crew[i] === 3);
        });
    if (!enemyLeft() && !S.dead) {
      S.god = true;
      if ((MB.t += dt) > 1.6) filmStart();
    }
  } else if (MB.ph === 'boss') bossBar();
  else if (MB.ph === 'olecek') akrepOlum();
  olumStep(dt);
  if (S.mode === 'fly' && !S.film) starStep(dt);
};
MIS.akrep = {
  n: 'BOSS: Her Şeyi Yok Et',
  max: 1,
  pass: 1,
  first: 300000,
  again: 100000,
  third: 0,
  g: ['Yıldız: HER ŞEYİ YOK ET'],
  h: 'Devasa düşman üssü:',
  e: [
    '30 bina ve silah, 32 asker',
    '8 uçaksavar ve 3 füze rampası',
    'Üs yıkılınca… bir şey uyanacak',
    'Bossta ölürsen dövüşün başından devam edersin',
  ],
  world: fortress,
  kart: ['aa', 'sam', 'asker', 'roketci', 'akrep'],
  start: () => {
    MB = { ph: 'us', t: 0, gap: 0, crew: [8, 8, 8, 8], ct: [0, 0.2, 0.4, 0.6] };
    for (const t in FORT) for (const [x, z] of FORT[t]) addTg(t, x, FZ + z).half = Math.sign(x);
    say('HER ŞEYİ YOK ET', 3.4, true);
  },
  step: akrepStep,
  film,
  cam: filmCam,
  skip: () => {
    if (MB.t > 1) bossStart();
  },
  retry: () => {
    if (MB.ph !== 'boss') return false;
    foes.forEach(f => scene.remove(f.m));
    foes = [];
    clearShots();
    mkBoss();
    bossStart();
    return true;
  },
  /* üs bittikten sonra ve boss düşerken çarpışma öldürmez */
  rescue: () => {
    if (!S.god) return false;
    S.p.y = Math.max(ground(S.p.x, S.p.z), 0) + 60;
    S.pit = 0.2;
    return true;
  },
  count: () => (MB.ph === 'son' ? 1 : 0),
  starTxt: () => 'HER ŞEY YOK EDİLDİ!',
  left: () =>
    troops() +
    tgs.filter(alive).length +
    tgs.filter(o => o.t === 'bar').reduce((a, o, i) => a + (alive(o) ? MB.crew[i] : 0), 0),
  clear: () => {
    MB = null;
    $('boss').hidden = true;
  },
  goal: () => (MB.ph === 'us' ? `Kalan ${enemyLeft()}` : MB.ph === 'boss' ? 'Kara Akrep' : 'Üs yok edildi'),
  result: () => (S.stars ? "Kara Akrep'i düşürdün." : `${S.hits} hedef, ${S.men} asker vurdun.`),
  hurt: 0.38,
  reload: 1.8,
  aaDmg: 2.2,
  huntMen: true,
};
