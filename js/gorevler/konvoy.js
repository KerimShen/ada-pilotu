/* Konvoy pususu. Dağ vadisi, 2 nükleer tır, 15 zırhlı araç, 4 tank, 45 asker, 2 ağır helikopter. */
/* --- Modeller --- */
/* konvoy araçları (burun -Z) */
const tankG = merge([
  [box(6.4, 1.5, 11.5), 0x575c3c, M(0, 2.3)],
  [box(6.2, 1.2, 2.4), 0x656a47, M(0, 2.5, -5.6, 0.55)],
  ...[-1, 1].flatMap(s => [
    [box(1.5, 2.1, 11.8), 0x2b2e2a, M(s * 3, 1.3)],
    [box(1.7, 0.35, 12), 0x656a47, M(s * 3, 2.75)],
    ...[-4.2, -1.4, 1.4, 4.2].map(z => [cyl(0.95, 0.95, 1.6, 10), 0x4b4f43, M(s * 3.05, 1.2, z, 0, 0, Math.PI / 2)]),
  ]),
  [box(4.4, 0.5, 2.6), DARK, M(0, 3.1, 4.3)],
]);
const tankT = merge([
  [cyl(2.3, 2.8, 1.8, 8), 0x656a47, M(0, 0.9, 0.3)],
  [box(3.6, 1.5, 2.6), 0x656a47, M(0, 0.9, 2.2)],
  [cyl(0.38, 0.42, 8.4, 8), 0x4b4f43, M(0, 1, -5.8, Math.PI / 2)],
  [cyl(0.58, 0.58, 1.1, 8), DARK, M(0, 1, -9.8, Math.PI / 2)],
  [cyl(0.8, 0.8, 0.5, 8), 0x4b4f43, M(-0.9, 2, 0.6)],
  [cyl(0.06, 0.06, 4, 4), DARK, M(1.5, 3.4, 2.6)],
]);
const truckG = merge([
  [box(5.2, 4.4, 4.2), 0x7d7f86, M(0, 4.2, -9)],
  [box(5.3, 1.3, 3.6), 0x9b2230, M(0, 2.3, -9.2)],
  [box(4.7, 1.7, 0.2), 0x23485c, M(0, 5.2, -11.15)],
  [box(0.2, 1.5, 2), 0x23485c, M(2.65, 5.2, -9.4)],
  [box(0.2, 1.5, 2), 0x23485c, M(-2.65, 5.2, -9.4)],
  [box(5, 0.8, 0.4), DARK, M(0, 1.7, -11.3)],
  [box(5, 0.8, 20), 0x3b3f45, M(0, 2.7, 3.5)],
  ...[-2, 4, 10].map(z => [box(5, 2, 0.8), 0x575c3c, M(0, 3.6, z)]),
  [cyl(2, 2, 13, 18), 0xf1ece0, M(0, 5.4, 4, Math.PI / 2)],
  [
    lathe(
      [
        [0, -4.6],
        [0.7, -3.2],
        [1.6, -1.2],
        [2, 0],
      ],
      0xd3301f,
    )[0],
    0xd3301f,
    M(0, 5.4, -2.5, -Math.PI / 2),
  ],
  [cyl(2.05, 2.05, 1.4, 18), 0xffc53d, M(0, 5.4, 0.5, Math.PI / 2)],
  [cyl(2.07, 2.07, 0.35, 18), 0x1d1d1f, M(0, 5.4, 0.5, Math.PI / 2)],
  [cyl(2.05, 2.05, 0.8, 18), 0xffc53d, M(0, 5.4, 8.4, Math.PI / 2)],
  [box(0.2, 3, 2.4), DARK, M(2, 6, 10)],
  [box(0.2, 3, 2.4), DARK, M(-2, 6, 10)],
  ...whl([-2.2, 2.2], [-10, -6.8, 3, 6, 9.5, 12.3], 1.2, 1),
]);
const gunshipG = (() => {
  const g = heliG.clone(),
    c = g.attributes.color,
    o = new T.Color(0x4a5240),
    n = new T.Color(0x2b2a33),
    o2 = new T.Color(0x3a4133),
    n2 = new T.Color(0x8c1d2f);
  const near = (i, k) => Math.abs(c.getX(i) - k.r) + Math.abs(c.getY(i) - k.g) + Math.abs(c.getZ(i) - k.b) < 0.01;
  for (let i = 0; i < c.count; i++) {
    if (near(i, o)) c.setXYZ(i, n.r, n.g, n.b);
    else if (near(i, o2)) c.setXYZ(i, n2.r, n2.g, n2.b);
  }
  return g;
})();

Object.assign(TY, {
  apc: { n: 'Zırhlı araç', hp: 60, r: 8, pt: 60, k: 0.9, y: 3.5, g: apcG, tg: apcT, ty: 5.2 },
  tank: { n: 'Tank', hp: 210, r: 8.5, pt: 150, k: 1.3, y: 3.5, g: tankG, tg: tankT, ty: 3 },
  truck: { n: 'Nükleer tır', hp: 300, r: 11, pt: 600, k: 2, y: 5, main: true, g: truckG },
});

/* --- Vadi: dağların arasındaki arazi --- */
let land = null;
const LX0 = -867,
  LZ0 = -4420,
  LZ1 = -580,
  LG = 17,
  LNX = 102,
  LNZ = Math.round((LZ1 - LZ0) / LG);
const road = z => 170 * Math.sin(z * 0.0021) + 80 * Math.sin(z * 0.0049 + 1),
  smooth = (a, b, v) => {
    const t = clamp((v - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  };
const landRaw = (x, z) => {
  const u = Math.abs(x) / 790,
    w = Math.abs(z + 2500) / 1800,
    d =
      Math.pow(u * u * u * u + w * w * w * w, 0.25) +
      0.035 * Math.sin(x * 0.012 + z * 0.004) +
      0.03 * Math.sin(z * 0.017);
  if (d >= 1.05) return -9;
  const k = clamp((1.02 - d) / 0.3, 0, 1),
    r = Math.abs(x - road(z)),
    mt = smooth(38, 300, r) * smooth(0, 0.8, k),
    n =
      0.5 +
      0.22 * Math.sin(x * 0.011 + z * 0.006) +
      0.18 * Math.sin(z * 0.0135 - x * 0.005 + 2) +
      0.14 * Math.sin(x * 0.031 + 1) * Math.cos(z * 0.027);
  const bump =
    (6 * Math.sin(x * 0.052 + z * 0.021) * Math.sin(z * 0.047) + 3 * Math.sin(x * 0.11 + z * 0.09)) * smooth(14, 60, r);
  return -9 + 18 * Math.min(1, k * 5) + (7 * Math.sin(z * 0.0062) + bump + (60 + 185 * n) * mt) * smooth(0.05, 0.4, k);
};
const landAt = (x, z) => {
  const fx = (x - LX0) / LG,
    fz = (z - LZ0) / LG,
    i = Math.min(LNX - 1, fx | 0),
    j = Math.min(LNZ - 1, fz | 0),
    u = fx - i,
    v = fz - j,
    H = land.H,
    W1 = LNX + 1,
    a = H[j * W1 + i],
    b = H[(j + 1) * W1 + i],
    c = H[(j + 1) * W1 + i + 1],
    d = H[j * W1 + i + 1];
  return u + v < 1 ? a + (d - a) * u + (b - a) * v : c + (b - c) * (1 - u) + (d - c) * (1 - v);
};
const rockG = merge([
  [new T.DodecahedronGeometry(3.4), 0x8d8478, M(0, 1, 0, 0.3, 0.5, 0.2, 1, 0.75, 1)],
  [new T.DodecahedronGeometry(2), 0x7a7166, M(3.2, 0.5, 1.4, 1, 0.2, 0.4)],
]);
const closeLand = () => {
  scene.remove(land.g);
  land.g.traverse(o => {
    if (o.isInstancedMesh) o.dispose();
    else if (o.geometry && o.own) o.geometry.dispose();
  });
  land = null;
};
const openLand = () => {
  const W1 = LNX + 1,
    Hh = new Float32Array(W1 * (LNZ + 1)),
    g = new T.Group();
  for (let j = 0; j <= LNZ; j++) for (let i = 0; i <= LNX; i++) Hh[j * W1 + i] = landRaw(LX0 + i * LG, LZ0 + j * LG);
  land = { H: Hh, g, trees: [], parts: [] };
  const k = new T.Color(),
    NC = 9;
  for (let q = 0; q < NC; q++) {
    const P = [],
      C = [],
      j0 = Math.floor((LNZ * q) / NC),
      j1 = Math.floor((LNZ * (q + 1)) / NC),
      part = new T.Group();
    for (let j = j0; j < j1; j++)
      for (let i = 0; i < LNX; i++) {
        const x = LX0 + i * LG,
          z = LZ0 + j * LG,
          a = Hh[j * W1 + i],
          b = Hh[(j + 1) * W1 + i],
          c = Hh[(j + 1) * W1 + i + 1],
          d = Hh[j * W1 + i + 1];
        if (Math.max(a, b, c, d) < -6) continue;
        for (const t of [
          [x, a, z, x, b, z + LG, x + LG, d, z],
          [x, b, z + LG, x + LG, c, z + LG, x + LG, d, z],
        ]) {
          P.push(...t);
          const m = (t[1] + t[4] + t[7]) / 3,
            st = Math.max(t[1], t[4], t[7]) - Math.min(t[1], t[4], t[7]);
          k.setHex(
            m < 3
              ? 0xf0d29a
              : m > 175
                ? 0xefe6da
                : m > 128
                  ? 0x9a8b78
                  : st > 17
                    ? 0x8a7a62
                    : m > 70
                      ? 0x6b8a4e
                      : m > 30
                        ? 0x6c9a50
                        : 0x86a856,
          ).multiplyScalar(0.93 + rnd(i, j, t[4]) * 0.12);
          for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
        }
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    geo.computeVertexNormals();
    const me = new T.Mesh(geo, matF);
    me.own = 1;
    part.add(me);
    const za = LZ0 + j0 * LG,
      zb = LZ0 + j1 * LG,
      tl = [],
      rl = [];
    for (let n = 0; n < 330; n++) {
      const z = za + rnd(n, q, 11) * (zb - za),
        near = n % 3,
        s = rnd(n, q, 12) < 0.5 ? -1 : 1,
        r = near ? 24 + Math.pow(rnd(n, q, 13), 1.4) * 170 : rnd(n, q, 14) * 600,
        x = road(z) + s * r;
      if (Math.abs(x) > 840) continue;
      const h = landAt(x, z);
      if (h < 5 || h > 120) continue;
      if (n % 14 === 0) rl.push(M(x, h, z, 0, n, 0, 0.7 + rnd(n, q, 15) * 1.3));
      else {
        const sc = 1 + rnd(n, q, 16) * 0.9;
        tl.push(M(x, h - 0.6, z, 0, n, 0, sc));
        land.trees.push({ x, y: h, z, r });
      }
    }
    for (const [l, G] of [
      [tl, treeG],
      [rl, rockG],
    ])
      if (l.length) {
        const I = new T.InstancedMesh(G, matF, l.length);
        l.forEach((mm, n) => I.setMatrixAt(n, mm));
        I.frustumCulled = false;
        I.far = 1;
        part.add(I);
      }
    part.zm = (za + zb) / 2;
    land.parts.push(part);
    g.add(part);
  }
  const P = [],
    ix = [];
  let n = 0;
  for (let z = -820; z > -4080; z -= 6) {
    for (const o of [-9, -3, 3, 9]) P.push(road(z) + o, landAt(road(z) + o, z) + 0.7, z);
    if (n)
      for (let c = 0; c < 3; c++) {
        const a = (n - 1) * 4 + c,
          b = n * 4 + c;
        ix.push(a, a + 1, b, a + 1, b + 1, b);
      }
    n++;
  }
  const rg = new T.BufferGeometry();
  rg.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  rg.setIndex(ix);
  rg.computeVertexNormals();
  const rm = new T.Mesh(
    rg,
    new T.MeshLambertMaterial({
      color: 0xb89a6e,
      side: T.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
    }),
  );
  rm.own = 1;
  g.add(rm);
  scene.add(g);
};

const valley = {
  off: (i, j) => Math.abs(i) < 2 && j < 0 && j > -6,
  height: (x, z) => (x > LX0 && x < -LX0 && z > LZ0 && z < LZ1 ? landAt(x, z) : null),
  open: openLand,
  close: closeLand,
  draw: () => {
    for (const q of land.parts) {
      const d = Math.abs(q.zm - cam.position.z);
      q.visible = d < 2450;
      for (const c of q.children) if (c.far) c.visible = d < 1500;
    }
  },
  map: (g, K) => {
    const X = x => (x - S.p.x) * K,
      Z = z => (z - S.p.z) * K;
    g.fillStyle = '#7f9a5c';
    g.beginPath();
    for (let q = 0; q < 28; q++) {
      const a = (q / 28) * 6.283,
        c = Math.cos(a),
        s = Math.sin(a);
      g.lineTo(X(Math.sign(c) * Math.sqrt(Math.abs(c)) * 770), Z(-2500 + Math.sign(s) * Math.sqrt(Math.abs(s)) * 1750));
    }
    g.fill();
    g.strokeStyle = '#e6cf9c';
    g.lineWidth = 5;
    g.beginPath();
    for (let z = -820; z > -4080; z -= 90) g.lineTo(X(road(z)), Z(z));
    g.stroke();
  },
};

/* --- Konvoy --- */
let M2 = null; /* v: araçlar */
const vehDie = o => {
  o.m.geometry = ruinG;
  S.hp = Math.min(J.hp, S.hp + J.hp * 0.05);
  o.m.clear();
  o.m.scale.setScalar(o.main ? 0.9 : 0.5);
  o.vel.set(0, 0, 0);
  o.burn = 25;
  for (const q of men)
    if (q.st !== 'dead' && Math.hypot(q.x - o.p.x, q.z - o.p.z) < (o.t === 'tank' ? 24 : 19)) killMan(q, o.p);
  if (o.main) nukeMain(o, 0.75, 'Nükleer tır', 'tır');
};
/* alarm verilene kadar helikopterler tırlara eşlik eder */
const escortFly = (f, dt) => {
  const l = M2.v.filter(o => alive(o) && o.main)[f.off < 0 ? 0 : 1] || M2.v[0],
    z = l.p.z - 40 * f.off,
    x = road(z) + f.off * 45;
  f.p.x = lerp(f.p.x, x, dt);
  f.p.z = lerp(f.p.z, z, dt);
  f.p.y = lerp(f.p.y, ground(f.p.x, f.p.z) + 58, dt);
  f.yaw += wrap(0 - f.yaw) * dt;
  f.pit = -0.1;
};
const ORDER = 'TAAAXAAATAATAAAXAAAAT',
  VT = { T: 'tank', A: 'apc', X: 'truck' };
const missionTwo = () => {
  S.alert = false;
  let na = 0;
  const v = [...ORDER].map((ch, i) => {
    const t = VT[ch],
      D = TY[t],
      m = new T.Mesh(D.g, matF);
    m.rotation.order = 'YXZ';
    scene.add(m);
    let tur = null;
    if (D.tg) {
      tur = new T.Mesh(D.tg, matF);
      tur.position.y = D.ty;
      tur.rotation.order = 'YXZ';
      m.add(tur);
    }
    const o = {
      t,
      veh: true,
      onDie: vehDie,
      n: D.n,
      m,
      tur,
      main: D.main,
      r: D.r,
      hp: D.hp,
      mh: D.hp,
      pt: D.pt,
      k: D.k,
      p: V(),
      vel: V(),
      yaw: 0,
      pit: 0,
      rol: 0,
      v: 0,
      s: -1650 + i * 27,
      st: 'road',
      dl: Math.random() * 3.5,
      gt: 1 + Math.random() * 3,
      bn: 0,
      sm: 0,
      crew: t === 'apc' ? 3 : 0,
      rk: t === 'apc' && na % 3 === 0,
      mv: 12 + Math.random() * 14,
    };
    if (t === 'apc') na++;
    tgs.push(o);
    return o;
  });
  M2 = { v };
  v.forEach(o => vehPose(o, 1));
  for (const s of [-1, 1]) {
    addHeli(road(-1450) + s * 60, -1450 + s * 110, s < 0 ? 0 : 1);
    const f = foes[foes.length - 1];
    Object.assign(f, {
      n: 'Ağır savaş helikopteri',
      hp: 340,
      mh: 340,
      pt: 400,
      st: 'esc',
      strong: true,
      escort: escortFly,
      top: 210,
      h: 70 + s * 14,
      off: s,
      rs: 26,
      r: 9,
    });
    f.m.geometry = gunshipG;
    f.m.scale.setScalar(2.1);
    f.p.y = ground(f.p.x, f.p.z) + 60;
  }
  say('Hedef: vadideki nükleer başlık tırları', 3.4);
};
const vehPose = (o, k) => {
  const g = ground(o.p.x, o.p.z);
  if (o.st === 'road') {
    o.p.x = road(o.s);
    o.p.z = o.s;
  }
  o.p.y = ground(o.p.x, o.p.z) + TY[o.t].y;
  const L = o.t === 'truck' ? 9 : 5,
    sx = -Math.sin(o.yaw),
    sz = -Math.cos(o.yaw),
    f = (a, b) => ground(o.p.x + a, o.p.z + b);
  o.pit = lerp(o.pit, Math.atan2(f(sx * L, sz * L) - f(-sx * L, -sz * L), 2 * L), k);
  o.rol = lerp(o.rol, Math.atan2(f(-sz * 3, sx * 3) - f(sz * 3, -sx * 3), 6), k);
  o.m.position.set(o.p.x, Math.max(o.p.y - TY[o.t].y, (f(sx * L, sz * L) + f(-sx * L, -sz * L)) / 2) + 0.5, o.p.z);
  o.m.rotation.set(o.pit, o.yaw, o.rol);
};
/* saklanacak ağaç bul */
const cover = (o, far) => {
  let b = null;
  for (let q = 0; q < 40; q++) {
    const t = land.trees[(Math.random() * land.trees.length) | 0],
      d = Math.hypot(t.x - o.p.x, t.z - o.p.z);
    if (d < 25 || d > far || t.y > 62 || t.r < 20) continue;
    const s = d + Math.random() * 60;
    if (!b || s < b.s) b = { s, x: t.x + R1(12), z: t.z + R1(12) };
  }
  if (!b) b = { x: road(o.p.z) + (Math.random() < 0.5 ? -1 : 1) * 45, z: o.p.z + R1(50) };
  o.tx = b.x;
  o.tz = b.z;
  o.st = 'off';
  o.hide = false;
  o.go = 14;
};
const convoyStep = dt => {
  const st = J.stl || 1;
  if (!S.alert && M2.v.some(o => alive(o) && (o.p.distanceTo(S.p) < 720 || o.hp < o.mh))) {
    S.alert = true;
    say('Konvoy seni gördü! Ağaçlara kaçıyorlar', 2.4);
    for (let q = 0; q < 4; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
  }
  for (const o of M2.v) {
    if (!alive(o)) continue;
    const x0 = o.p.x,
      z0 = o.p.z;
    if (o.st === 'road') {
      const sp = S.alert ? (o.main ? 16 : 9) : 10;
      o.v = lerp(o.v, sp, dt);
      o.s -= o.v * dt;
      const w = Math.atan2(-(road(o.s - 4) - road(o.s)), 4);
      o.yaw += wrap(w - o.yaw) * Math.min(1, dt * 4);
      if (S.alert && !o.main && (o.dl -= dt) <= 0) cover(o, o.t === 'tank' ? 110 : 190);
      if (o.main && o.s < -3950) cover(o, 260);
    } else if (o.st === 'off') {
      const x = o.tx - o.p.x,
        z = o.tz - o.p.z,
        d = Math.hypot(x, z),
        e = wrap(Math.atan2(-x, -z) - o.yaw);
      o.yaw += clamp(e * 3, -1.8, 1.8) * dt;
      o.v = lerp(o.v, Math.abs(e) > 1 ? 5 : 15, dt * 2);
      o.p.x -= Math.sin(o.yaw) * o.v * dt;
      o.p.z -= Math.cos(o.yaw) * o.v * dt;
      if (d < 7 || (o.go -= dt) < 0) {
        o.st = 'hide';
        o.hide = true;
        o.v = 0;
        o.dt = 0.6;
      }
    } else {
      if (o.crew && (o.dt -= dt) <= 0) {
        o.dt = 0.45;
        const rk = o.rk && o.crew === 3;
        o.crew--;
        if (men.length < MN) {
          const a = o.yaw + Math.PI + R1(1.6),
            x = o.p.x - Math.sin(a) * 6,
            z = o.p.z - Math.cos(a) * 6;
          men.push({
            x,
            y: ground(x, z),
            z,
            tx: x + R1(34),
            tz: z + R1(34),
            rk,
            st: 'run',
            yaw: 0,
            t: Math.random() * 9,
            gt: 1 + Math.random() * 2,
            bn: 0,
            sp: 13 + Math.random() * 4,
          });
        }
      }
      if (!o.crew && !o.main && (o.mv -= dt) < 0) {
        o.mv = 16 + Math.random() * 16;
        cover(o, 120);
      }
    }
    vehPose(o, Math.min(1, dt * 5));
    o.vel.set((o.p.x - x0) / dt, 0, (o.p.z - z0) / dt);
    if (o.v > 6 && (o.du = (o.du || 0) - dt) <= 0 && o.p.distanceTo(S.p) < 900) {
      o.du = 0.35;
      puff(
        o.p.x + Math.sin(o.yaw) * 6,
        o.p.y - 1.5,
        o.p.z + Math.cos(o.yaw) * 6,
        0xd9c39a,
        3,
        1.1,
        R1(3),
        2,
        R1(3),
        4,
        0,
        0.4,
      );
    }
    if (!o.tur) continue;
    tmp.copy(S.p).sub(o.p);
    const d = tmp.length(),
      w = wrap(Math.atan2(-tmp.x, -tmp.z) - o.yaw);
    if (S.alert) {
      o.tur.rotation.y += wrap(w - o.tur.rotation.y) * Math.min(1, dt * 4);
      o.tur.rotation.x = clamp(Math.asin(clamp(tmp.y / d, -1, 1)), -0.1, o.t === 'tank' ? 0.45 : 1.1);
    }
    if (!S.alert || S.dead || (o.gt -= dt) > 0) continue;
    const from = t3.copy(o.p).clone();
    from.y += 4;
    if (o.t === 'apc') {
      if (d < 430 * st && gorur(o)) {
        if (!o.bn) o.bn = 5;
        o.bn--;
        o.gt = o.bn ? 0.12 : (2.2 + Math.random() * 2) * Z.rel;
        lead(from, S, 350, tmp).sub(from).normalize();
        const q = 0.13 * Z.spr;
        tmp.x += R1(q);
        tmp.y += R1(q);
        tmp.z += R1(q);
        shoot(from.addScaledVector(tmp, 5), tmp, 350, false, 2.5, 1.4);
        if (d < 300) noise(0.05, 900, 0.05);
      } else o.gt = 0.5;
    } else if (d < 520 * st && d > 60 && gorur(o)) {
      o.gt = (5 + Math.random() * 4) * Z.rel;
      lead(from, S, 200, tmp).sub(from).normalize();
      tmp.x += R1(0.09);
      tmp.y += R1(0.09);
      tmp.z += R1(0.09);
      from.addScaledVector(tmp, 9);
      puff(from.x, from.y, from.z, 0xffc06a, 6, 0.25);
      launch(from, tmp, false, null, { sp0: 190, ms: 205, mt: 0, md: 14, blast: 7, l: 3 });
      noise(0.5, 500, 0.2);
    } else o.gt = 0.8;
  }
  starStep(dt);
};
const convoyLeft = () => troops() + M2.v.reduce((a, o) => a + (alive(o) && !o.main ? 1 + o.crew : 0), 0);
MIS.m2 = {
  n: 'Konvoy pususu',
  first: 80000,
  again: 30000,
  third: 80000,
  g: [
    '1. yıldız: nükleer başlık taşıyan bir tırı patlat',
    '2. yıldız: diğer tırı da patlat',
    '3. yıldız: konvoydaki herkesi ve helikopterleri yen',
  ],
  h: 'Dağların arasındaki konvoy:',
  e: [
    '15 zırhlı araç ve 4 tank',
    "Araçlardan inen 45 asker, 5'i roketli",
    '2 ağır savaş helikopteri',
    'Seni görünce ağaçların arasına saklanırlar',
  ],
  kart: ['tir', 'tank', 'zirhheli', 'zirhli', 'roketci', 'asker'],
  start: missionTwo,
  step: convoyStep,
  /* düşen bombanın altındaki araçlar başka ağaca kaçar */
  bombaKac: (x, z, R) => {
    for (const o of M2.v)
      if (alive(o) && !o.main && Math.hypot(o.p.x - x, o.p.z - z) < R + 8 && Math.random() < (ZO > 1 ? 0.9 : 0.5)) {
        cover(o, 110);
        o.v = Math.max(o.v, 10);
      }
  },
  left: convoyLeft,
  clear: () => {
    M2 = null;
  },
  goal: () => mainGoal('Tır'),
  result: troopResult,
  mainAcc: 'tırı',
  hurt: 0.45,
  reload: 1.7,
  minBlast: 26,
  rough: true,
  world: valley,
};
