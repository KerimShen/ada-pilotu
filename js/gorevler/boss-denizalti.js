/* BOSS: Demir Balina. 4 dalga deniz ve hava saldırısı, ardından dev denizaltı. Tek yıldız. */
let MD = null; /* w, won, brk dalga; ph dalga|film|boss|son; body, parts; dal su üstü/altı durumu */
const DD = [
  null,
  { say: '1. dalga: hücumbotlar', s: ['frig', 'boat', 'boat', 'boat', 'boat', 'frig'] },
  { say: '2. dalga: füze yağmuru!', s: ['rok', 'dest', 'dest', 'rok'], yag: 5 },
  { say: '3. dalga: gökten geliyorlar', s: ['helg', 'boat', 'boat', 'frig'], hel: 3, jet: 3 },
  { say: '4. dalga: ağır filo!', s: ['cru', 'dest', 'cru', 'rok', 'dest'], jet: 2, yag: 4 },
];
const DC = V(0, 0, -1700); /* savaş alanının merkezi */
const dalNext = w => {
  const W = DD[w];
  seaSpawn(W.s, S.p, 950, S.yaw + Math.PI);
  const x = S.p.x - Math.sin(S.yaw) * 1100,
    z = S.p.z - Math.cos(S.yaw) * 1100;
  for (let q = 0; q < (W.jet || 0); q++) addFoe(x + R1(500), z + R1(300), S.yaw + Math.PI, false);
  const hg = tgs.find(o => o.t === 'helg');
  for (let q = 0; q < (W.hel || 0); q++) if (hg) deckHeli(hg, q);
  MD.yag = W.yag || 0;
  MD.yt = 5;
  say(W.say, 2.8);
  kartGoster([...W.s, W.jet && 'ucak', W.hel && 'heli']);
};
/* ufuktan gelen güdümlü füze */
const ufukFuze = () => {
  const a = Math.random() * 6.283,
    f = V(S.p.x + Math.sin(a) * 780, 30, S.p.z + Math.cos(a) * 780);
  launch(f, tmp.copy(S.p).sub(f).normalize().setY(0.4), false, S, { ...ED, ms: 120, md: 24, l: 9 });
  noise(0.7, 600, 0.12);
};

/* --- Model: burun -Z, su çizgisi y=0 (gövde merkezi y=2), boy 300 --- */
const DBK = 0x2a3540,
  DB2 = 0x44535f;
const balinaG = merge([
  lathe(
    [
      [0, -156],
      [4, -152],
      [10, -130],
      [17, -95],
      [20, -60],
      [20, 90],
      [19, 122],
      [15, 142],
      [9, 153],
      [0, 158],
    ],
    DBK,
    M(0, 2, 0),
  ),
  [cyl(18.6, 18.6, 150, 20), 0x7d2430, M(0, -0.6, -12, Math.PI / 2, 0, 0, 1.03, 1, 0.98)],
  [box(17, 2, 205), DB2, M(0, 21, -10)],
  /* kule */
  [box(11, 18, 34), DBK, M(0, 31, 4)],
  [cyl(5.5, 5.5, 18, 14), DBK, M(0, 31, -13)],
  [box(11.6, 2, 24), ORG, M(0, 36.6, 2)],
  [box(46, 1.4, 9), DB2, M(0, 33, -2)],
  ...[-3, 1.5, 5].map((x, i) => [cyl(0.6, 0.6, 14 + i * 3, 7), 0x8d959c, M(x, 45 + i, 6 + i * 3)]),
  [box(2.6, 1.6, 2.6), ORG, M(-3, 52, 5)],
  /* balina yüzü: gözler, ağız, dişler */
  ...[-1, 1].flatMap(s => [
    [ball(4.4, 14, 10), 0x11161b, M(s * 15.4, 9, -132)],
    [ball(3, 12, 9), ORG, M(s * 17.6, 9.6, -133.6)],
    [ball(1.2, 8, 6), 0xffe08a, M(s * 19.8, 10, -135)],
    [box(2, 1.6, 40), 0x11161b, M(s * 16.6, -1.2, -134, 0, -s * 0.3)],
    ...Array.from({ length: 9 }, (_, k) => [
      new T.ConeGeometry(1.5, 5, 5),
      CREAM,
      M(s * (19.6 - Math.max(0, k - 2) * 1.25), 0.9, -118 - k * 4, Math.PI, 0, 0),
    ]),
    /* yüzgeçler */
    [box(26, 1.6, 15), DB2, M(s * 28, 3, -78, 0, s * 0.35, s * 0.1)],
    [box(24, 1.6, 13), DB2, M(s * 15, 4, 134, 0, s * 0.3)],
    [box(27, 0.8, 3), ORG, M(s * 28, 4.2, -84, 0, s * 0.35, s * 0.1)],
  ]),
  /* kuyruk */
  [box(2, 34, 17), DB2, M(0, 16, 136)],
  [box(2.3, 5, 17.4), ORG, M(0, 31, 136)],
  ...[-1, 1].map(s => [cyl(5.5, 5.5, 3, 14), 0xc9964a, M(s * 9, 0, 150, Math.PI / 2)]),
  /* perçin çizgileri */
  ...[-100, -60, -20, 40, 80].map(z => [cyl(20.5, 20.5, 1.4, 22), DB2, M(0, 2, z, Math.PI / 2)]),
]);
const dalKuleG = merge([
  [cyl(5.4, 6.4, 3, 12), DB2, M(0, 1)],
  [box(8, 5, 9), DBK, M(0, 4.4, 1)],
  [box(8.4, 1, 9.4), ORG, M(0, 6, 1)],
  ...[-1.8, 1.8].flatMap(x => [
    [cyl(0.8, 0.95, 17, 9), DARK, M(x, 4.4, -10, Math.PI / 2)],
    [cyl(1.2, 1.2, 2, 9), ORG, M(x, 4.4, -18, Math.PI / 2)],
  ]),
]);
const dalRampaG = merge([
  [box(13, 5, 15), DBK, M(0, 2)],
  [box(13.6, 1, 15.6), ORG, M(0, 4.4)],
  ...[-3.4, 3.4].flatMap(x =>
    [-4, 1, 6].flatMap(z => [
      [cyl(1.6, 1.6, 7, 10), CREAM, M(x, 6, z)],
      [new T.ConeGeometry(1.6, 3.4, 10), 0xb3152e, M(x, 11, z)],
    ]),
  ),
]);
const golgeG = new T.CircleGeometry(1, 32).rotateX(-Math.PI / 2);
const dalPos = (o, out) => onDeckOf(MD.body, o, out);
/* gövdeye bağlı nokta; dalarken burun eğimi de hesaba katılır */
const onDeckOf = (b, o, out) => {
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw),
    P = Math.sin(b.pit);
  return out.set(b.p.x + c * o.x + s * o.z, b.dy + o.y - P * o.z, b.p.z + c * o.z - s * o.x);
};
const kirik = f => {
  f.gone = false;
  f.m.visible = false;
  blast(f.p, 2.6);
  boom(false, 0.9);
  S.hp = Math.min(J.hp, S.hp + J.hp * 0.12);
  const gun = MD.parts.some(o => o.gun && alive(o)),
    rmp = MD.parts.filter(o => !o.gun && alive(o));
  if (!gun && f.gun) {
    for (const o of rmp) o.kap = false;
    misFill();
    setTimeout(() => MD && MD.ph === 'boss' && say('Topları bitti! Şimdi füze rampalarını vur', 2.6), 1300);
  }
  if (!rmp.length && !f.gun) {
    MD.body.kap = false;
    MD.rage = true;
    misFill();
    S.bm = bombMax();
    setTimeout(() => MD && MD.ph === 'boss' && say('Zırhı delindi, çok öfkeli! Gövdeyi vur', 2.8), 1300);
  }
};
const mkBalina = () => {
  const mk = (G, o) => {
    const m = new T.Mesh(G, phong);
    m.rotation.order = 'YXZ';
    scene.add(m);
    const f = {
      m,
      p: V(0, -80, DC.z),
      vel: V(),
      yaw: 0,
      pit: 0,
      v: 0,
      k: 2.4,
      bn: 0,
      sm: 0,
      burn: -1,
      gt: 1 + Math.random() * 2,
      mt: 4,
      mh: o.hp,
      shut: true,
      ...o,
    };
    tgs.push(f);
    return f;
  };
  MD.body = mk(balinaG, {
    n: 'Demir Balina',
    hp: 1900,
    r: 21,
    L: 145,
    ship: true,
    main: true,
    kap: true,
    pt: 5000,
    dy: -70,
    verb: ' parçalandı +',
    onDie: () => {
      S.god = true;
      MD.ph = 'olecek';
    },
  });
  MD.parts = [
    ...[-96, -58, 52, 92].map(z =>
      mk(dalKuleG, {
        n: 'Güverte topu',
        hp: 330,
        r: 13,
        pt: 300,
        gun: true,
        verb: ' koptu +',
        onDie: kirik,
        of: { x: 0, y: 24, z },
      }),
    ),
    ...[-30, 30].map(z =>
      mk(dalRampaG, {
        n: 'Füze rampası',
        hp: 560,
        r: 13,
        pt: 450,
        kap: true,
        verb: ' koptu +',
        onDie: kirik,
        of: { x: 0, y: 23, z },
      }),
    ),
  ];
  MD.gol = new T.Mesh(
    golgeG,
    new T.MeshBasicMaterial({ color: 0x0a2430, transparent: true, opacity: 0.45, depthWrite: false }),
  );
  MD.gol.scale.set(26, 1, 165);
  scene.add(MD.gol);
};
/* dy derinlik (0 yüzeyde), pit burun eğimi */
const dalPose = () => {
  const b = MD.body,
    yuz = b.dy > -14;
  b.p.y = b.dy + 10;
  b.m.position.set(b.p.x, b.dy, b.p.z);
  b.m.rotation.set(b.pit, b.yaw, 0);
  b.shut = !yuz || !!b.kap || MD.ph !== 'boss';
  for (const f of MD.parts) {
    dalPos(f.of, f.p);
    f.m.position.copy(f.p);
    f.p.y += 4;
    f.yaw = b.yaw;
    f.vel.copy(b.vel);
    f.shut = !yuz || !!f.kap || MD.ph !== 'boss';
    f.m.rotation.set(b.pit, f.gun && f.ry !== undefined ? f.ry : b.yaw, 0);
  }
  MD.gol.visible = b.dy < -4;
  MD.gol.position.set(b.p.x, 0.9, b.p.z);
  MD.gol.rotation.y = b.yaw;
};
const kopuk = (n, big) => {
  const b = MD.body;
  for (let q = 0; q < n; q++) {
    dalPos({ x: R1(44), y: 0, z: R1(300) }, t3);
    puff(
      t3.x,
      1,
      t3.z,
      0xffffff,
      big ? 9 : 4,
      big ? 1.8 : 1.4,
      R1(16),
      big ? 26 + R1(20) : 5,
      R1(16),
      6,
      big ? -20 : 0,
      0.7,
    );
  }
  if (big) noise(1.2, 1400, 0.4);
};
const dalStep = dt => {
  const b = MD.body;
  MD.dt -= dt;
  const alt = MD.dal === 'alt';
  /* gezinme: su altında oyuncunun önüne, su üstünde geniş çember */
  const X = alt ? clamp(S.p.x - Math.sin(S.yaw) * 240, -900, 900) : DC.x + 260 * Math.sin(MD.a),
    Z = alt ? clamp(S.p.z - Math.cos(S.yaw) * 240, DC.z - 900, DC.z + 900) : DC.z + 260 * Math.cos(MD.a);
  MD.a += dt * 0.06;
  const e = wrap(Math.atan2(-(X - b.p.x), -(Z - b.p.z)) - b.yaw);
  b.yaw += clamp(e, -0.3, 0.3) * dt * (alt ? 2.2 : 0.7);
  b.v = lerp(b.v, alt ? 46 : MD.rage ? 22 : 14, dt);
  b.vel.set(-Math.sin(b.yaw) * b.v, 0, -Math.cos(b.yaw) * b.v);
  b.p.addScaledVector(b.vel, dt);
  if (MD.dal === 'ust') {
    b.dy = lerp(b.dy, Math.sin(S.t * 0.8) * 0.6, dt * 1.5);
    b.pit = lerp(b.pit, 0, dt * 1.4);
    if (MD.dt <= 0) {
      MD.dal = 'dal';
      MD.dt = 3.4;
      say('Dalıyor! Suyu kolla', 2);
      tone(110, 1.4, 0, 'sawtooth', 0.09);
      tone(82, 1.6, 0.5, 'sawtooth', 0.09);
      kopuk(24, true);
    }
  } else if (MD.dal === 'dal') {
    b.pit = lerp(b.pit, -0.16, dt * 1.6);
    b.dy -= dt * 22;
    if (Math.random() < dt * 24) kopuk(2);
    if (MD.dt <= 0) {
      MD.dal = 'alt';
      MD.dt = MD.rage ? 7 : 9;
      MD.at = 1.5;
      MD.an = MD.rage ? 4 : 3;
    }
  } else if (alt) {
    b.pit = lerp(b.pit, 0, dt);
    b.dy = -62;
    if (Math.random() < dt * 30) kopuk(1);
    /* su altından füze */
    if (!S.dead && MD.an && (MD.at -= dt) <= 0) {
      MD.an--;
      MD.at = 1.9;
      dalPos({ x: 0, y: 64, z: -20 }, t3);
      const f = V(t3.x, 3, t3.z);
      blast(f, 0.9, true);
      launch(f, tmp.set(R1(0.3), 1, R1(0.3)), false, S, { ...ED, md: 26 });
      noise(0.8, 700, 0.2);
    }
    if (MD.dt <= 0) {
      MD.dal = 'cik';
      MD.dt = 3;
      b.v = 10;
      say('Su yüzüne çıkıyor!', 1.8);
      kopuk(30, true);
    }
  } else {
    /* çıkış: burun havada */
    b.pit = lerp(b.pit, MD.dt > 1.1 ? 0.3 : 0, dt * 2.4);
    b.dy = lerp(b.dy, 2, dt * 1.7);
    if (Math.random() < dt * 30) kopuk(3, true);
    if (MD.dt <= 0) {
      MD.dal = 'ust';
      MD.dt = MD.rage ? 21 : 25;
    }
  }
  dalPose();
  if (b.hp < b.mh * 0.6 && b.dy > -8 && (b.sm -= dt) <= 0) {
    b.sm = 0.09;
    dalPos({ x: R1(24), y: 24, z: R1(240) }, t3);
    puff(t3.x, t3.y, t3.z, Math.random() < 0.3 ? ORG : 0x3a3538, 8, 2, R1(5), 12, R1(5), 6, 0, 0.7);
  }
  if (S.dead || b.dy < -14) return;
  const st = J.stl || 1;
  for (const f of MD.parts) {
    if (!alive(f)) continue;
    const d = f.p.distanceTo(S.p);
    if (f.gun) {
      const w = Math.atan2(-(S.p.x - f.p.x), -(S.p.z - f.p.z));
      f.ry = f.ry === undefined ? w : f.ry + clamp(wrap(w - f.ry), -1.4, 1.4) * dt;
      burstFire(
        f,
        dt,
        { R: 640, n: 6, rel: 2.2, sp: 360, spr: 0.09, dmg: 5 },
        V(f.p.x - Math.sin(f.ry) * 12, f.p.y + 3, f.p.z - Math.cos(f.ry) * 12),
      );
    } else if ((f.mt -= dt) <= 0 && d < 950 * st) {
      f.mt = 9 + Math.random() * 3;
      launch(t3.copy(f.p).setY(f.p.y + 9), tmp.set(R1(0.4), 1, R1(0.4)), false, S, { ...ED, md: 32 });
      noise(0.7, 700, 0.2);
    }
  }
  /* öfkeliyken kuleden roket yağmuru */
  if (MD.rage && (MD.rk -= dt) <= 0 && b.p.distanceTo(S.p) < 750) {
    MD.rn = (MD.rn || 9) - 1;
    MD.rk = MD.rn ? 0.14 : 5;
    const from = dalPos({ x: MD.rn % 2 ? 5 : -5, y: 44, z: 2 }, V());
    lead(from, S, 155, tmp).sub(from).normalize();
    tmp.x += R1(0.24);
    tmp.y += R1(0.16);
    tmp.z += R1(0.24);
    launch(from, tmp, false, null, { sp0: 80, ms: 170, mt: 0, md: 26, blast: 8, l: 5 });
    noise(0.3, 1000, 0.1);
  }
};
/* ölüm: ortadan ikiye kırılır, uçları havaya kalkar, sonra parçalar batar */
const balinaParca = () => {
  const [alt, ust] = kesGeo(balinaG, 1, 22.4),
    [kule, kuyruk] = kesGeo(ust, 2, 60),
    [on, arka] = kesGeo(alt, 2, 5),
    [bas, on2] = kesGeo(on, 2, -78),
    [arka2, kic] = kesGeo(arka, 2, 82);
  return [bas, on2, kule, arka2, kic, kuyruk];
};
const balinaOlum = () => {
  const b = MD.body,
    y0 = b.dy;
  tgs.forEach(o => scene.remove(o.m));
  tgs = [];
  MD.gol.visible = false;
  MD.ph = 'olum';
  olumBasla({
    m: b.m,
    geo: balinaParca,
    bas: 'Demir Balina kırılıyor!',
    ad: 'DEMİR BALİNA YOK EDİLDİ',
    sure: 12,
    R: 245,
    h: 62,
    olay: [
      [2.4, 2, [14, 46, 8], 1.7, 1],
      [3.5, 5, [-12, 34, 22], 2.4, 0.8],
      [4.6, [0, 1], [0, 26, -14], 0.45, 2],
      [4.6, [3, 4], [0, 24, 14], 0.45, 1],
    ],
    govde: (g, t) => {
      g.position.y = y0 + (3 - y0) * clamp(t / 1.6, 0, 1) + Math.sin(t * 8) * 0.8;
      g.rotation.x = b.pit * Math.max(0, 1 - t);
      g.rotation.z = Math.sin(t * 6) * 0.04 * Math.min(2, t);
      if (Math.random() < 0.3)
        puff(g.position.x + R1(90), 1, g.position.z + R1(90), 0xffffff, 7, 1.6, R1(10), 12, R1(10), 7, -10, 0.7);
    },
    bit: () => (MD.ph = 'son'),
  });
};
/* --- Sinematik: su kabarır, balina fırlar, suya çarpar --- */
const dalFilm = () => {
  Object.assign(MD, { ph: 'film', t: 0, gap: 0 });
  S.film = true;
  S.scope = false;
  clearShots();
  tgs.forEach(o => scene.remove(o.m));
  tgs = [];
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  mkBalina();
  MD.body.p.set(0, 0, DC.z);
  say('Derinden bir şey geliyor…', 2.4);
};
const dalFilmStep = dt => {
  const t = (MD.t += dt),
    b = MD.body,
    e = (a, c) => {
      const k = clamp((t - a) / (c - a), 0, 1);
      return k * k * (3 - 2 * k);
    };
  nukeStep(dt);
  flash = Math.max(0, flash - dt);
  b.dy =
    t < 6
      ? -95 + 118 * e(2.8, 5.4)
      : 23 * (1 - e(6, 7.2)) - 4 * Math.exp(-(t - 7.2) * 1.5) * Math.sin(Math.max(0, t - 7.2) * 4);
  b.pit = 0.52 * e(2, 4) * (1 - e(5.8, 7.2));
  b.p.z = DC.z - 26 * Math.max(0, t - 2.8);
  dalPose();
  MD.gol.visible = t < 5;
  MD.gol.scale.set(8 + 18 * e(0, 3), 1, 30 + 135 * e(0, 3));
  S.shake = t < 3 ? 0.2 + 0.4 * e(1, 3) : Math.max(0, 0.9 - Math.abs(t - 7) * 0.5) + (t < 5.6 ? 0.5 : 0);
  if ((MD.fx = (MD.fx || 0) - dt) <= 0 && t < 9) {
    MD.fx = 0.04;
    const w = t < 2.8 ? 60 : 200,
      z = b.p.z - (t < 6 ? 90 : 0) + R1(w);
    puff(
      R1(t < 2.8 ? 60 : 46),
      1,
      z,
      0xffffff,
      t < 2.8 ? 4 + t * 2 : 11,
      1.7,
      R1(20),
      t < 2.8 ? 6 : 26 + R1(24),
      R1(20),
      7,
      -20,
      0.75,
    );
  }
  if (t > 6.9 && !MD.carp) {
    MD.carp = true;
    kopuk(60, true);
    boom(true, 1);
  }
  if (t > 2.8 && !MD.cik) {
    MD.cik = true;
    noise(2.4, 1500, 0.5);
    tone(52, 2.6, 0, 'sawtooth', 0.14);
    tone(78, 2.2, 0.6, 'sawtooth', 0.1);
  }
  if (t > 7.4 && !MD.name) {
    MD.name = true;
    say('DEMİR BALİNA', 2.4, true);
    [147, 175, 220].forEach((f, i) => tone(f, 0.9, i * 0.14, 'triangle', 0.12));
  }
  if (t > 10.4) dalStart();
};
const dalCam = () => {
  const t = MD.t,
    k = clamp((t - 2) / 7, 0, 1),
    a = 0.75 - k * 0.5,
    R = lerp(330, 270, k),
    z = MD.body.p.z - 60;
  cam.position.set(
    -Math.sin(a) * R + R1(S.shake * 3),
    lerp(70, 26, clamp((t - 1) / 3, 0, 1)) + k * 14 + R1(S.shake * 2),
    z - Math.cos(a) * R,
  );
  cam.lookAt(0, lerp(0, 34, clamp((t - 2.6) / 2, 0, 1)) - 14 * clamp((t - 6) / 1.5, 0, 1), z + 26);
};
const dalStart = () => {
  Object.assign(MD, { ph: 'boss', dal: 'ust', dt: 24, a: 0, rage: false, rk: 2, rn: 0, an: 0, at: 0 });
  const b = MD.body;
  b.p.set(0, 0, DC.z);
  Object.assign(b, { dy: 0, pit: 0, yaw: Math.PI / 2, v: 0 });
  MD.gol.scale.set(26, 1, 165);
  S.film = false;
  S.god = false;
  $('app').className = '';
  dalPose();
  place(true);
  S.p.set(0, 170, DC.z + 850);
  S.hp = J.hp;
  S.mr = S.mr2 = 0;
  misFill();
  S.bm = bombMax();
  S.fla = 3;
  snap = true;
  stream(true);
  $('boss').hidden = false;
  say('Önce dört güverte topunu vur!', 3);
  kartGoster(['balina']);
};
const dalBar = () => {
  const l = [MD.body, ...MD.parts],
    k = l.reduce((a, f) => a + Math.max(0, f.hp), 0) / l.reduce((a, f) => a + f.mh, 0),
    gun = MD.parts.filter(f => f.gun && alive(f)).length,
    rmp = MD.parts.filter(f => !f.gun && alive(f)).length;
  $('bosB').style.width = k * 100 + '%';
  $('bosN').textContent =
    'Demir Balina: ' + (MD.dal === 'alt' ? 'su altında' : gun ? gun + ' top' : rmp ? rmp + ' rampa' : 'gövde');
};
const balinaStep = dt => {
  if (MD.ph === 'dalga') {
    if (!MD.w && (MD.t -= dt) <= 0) {
      MD.w = 1;
      dalNext(1);
    }
    seaStep(dt, null);
    if (MD.yag && !S.dead && (MD.yt -= dt) <= 0) {
      MD.yag--;
      MD.yt = 3.2;
      ufukFuze();
    }
    waveStep(MD, 4, dt, enemyLeft(), dalNext);
    if (MD.won === 4 && !S.dead) {
      S.god = true;
      if ((MD.ft = (MD.ft || 0) + dt) > 2.6) dalFilm();
    }
  } else if (MD.ph === 'boss') {
    dalStep(dt);
    dalBar();
  } else if (MD.ph === 'olecek') balinaOlum();
  olumStep(dt);
  if (S.mode === 'fly' && !S.film) starStep(dt);
};
MIS.balina = {
  n: 'BOSS: Demir Balina',
  max: 1,
  pass: 1,
  first: 600000,
  again: 200000,
  third: 0,
  g: ['Yıldız: HER ŞEYİ YOK ET'],
  h: 'Açık denizde 4 dalga, sonra boss:',
  e: [
    'Gemiler, helikopterler, uçaklar ve ufuktan gelen füzeler',
    '5. dalga: derinlerden dev bir şey çıkacak',
    'Suya dalınca vuramazsın, çıkacağı yeri kolla',
    'Bossta ölürsen dövüşün başından devam edersin',
  ],
  kart: ['boat', 'frig', 'rok', 'dest', 'helg', 'heli', 'ucak', 'cru', 'balina'],
  kn: 2,
  whole: true,
  world: { off: (i, j) => Math.abs(i) < 3 && j < 0 && j > -6 },
  start: () => {
    MD = { ph: 'dalga', w: 0, won: 0, brk: 0, t: 4 };
    S.alert = true;
    say('HER ŞEYİ YOK ET', 3.2, true);
  },
  step: balinaStep,
  film: dalFilmStep,
  cam: dalCam,
  skip: () => {
    if (MD.t > 1) dalStart();
  },
  retry: () => {
    if (MD.ph !== 'boss') return false;
    tgs.forEach(o => scene.remove(o.m));
    tgs = [];
    scene.remove(MD.gol);
    clearShots();
    mkBalina();
    dalStart();
    return true;
  },
  rescue: () => {
    if (!S.god) return false;
    S.p.y = Math.max(ground(S.p.x, S.p.z), 0) + 60;
    S.pit = 0.2;
    return true;
  },
  iz: () => (MD.ph === 'boss' && (MD.dal === 'alt' || MD.dal === 'cik') ? t3.set(MD.body.p.x, 2, MD.body.p.z) : null),
  count: () => (MD.ph === 'son' ? 1 : 0),
  starTxt: () => 'HER ŞEY YOK EDİLDİ!',
  left: () => (MD.ph === 'dalga' ? shipsLeft() + troops() : 0),
  clear: () => {
    if (MD && MD.gol) scene.remove(MD.gol);
    MD = null;
    $('boss').hidden = true;
  },
  goal: () =>
    MD.ph === 'dalga'
      ? MD.w
        ? `Dalga ${MD.w}/4, düşman ${enemyLeft()}`
        : 'Hazır ol'
      : MD.ph === 'boss'
        ? '5. dalga: boss'
        : 'Deniz temizlendi',
  result: () => (S.stars ? "Demir Balina'yı batırdın." : `${S.hits} gemi, ${S.kills} hava aracı vurdun.`),
  hurt: 0.34,
  reload: 1.9,
  foeMis: true,
};
