/* Çöl Fırtınası: tank ordusu 6 dalga halinde çöl üssümüze yürüyor, kum fırtınası görüşü kapatıyor. */
let CF = null /* w, won, brk dalga; can üs canı; pals dost askerler; bomba düşen bombalar; fir fırtına şiddeti */,
  colS = null; /* çöl sahnesi */
const CZ = -1000 /* üssün merkezi */,
  CX1 = 1520,
  CZ0 = -470,
  CZ1 = -4250,
  CAD = 40 /* arazi ızgarası */,
  CSIP = CZ - 215; /* siper hattı */
const PIRA = [
    [-640, -2240, 175, 120],
    [-890, -2560, 125, 88],
    [-470, -2520, 80, 58],
  ] /* piramitler: x, z, yarı taban, yükseklik */,
  VAHA = [620, -1800, 105]; /* vaha gölü */
const colH = (x, z) => {
  const duz = T.MathUtils.smoothstep(Math.hypot(x / 620, (z - CZ) / 330), 0.95, 1.6),
    kum =
      9 * Math.sin(x * 0.0105 + z * 0.0062) +
      7 * Math.sin(z * 0.0135 - x * 0.0052) +
      3.4 * Math.sin(x * 0.031 + z * 0.017) +
      9;
  let h = 5 + duz * Math.max(-1, kum) * (Math.abs(x) < 420 ? 0.6 : 1);
  /* kenarda kayalık dağlar */
  const e = Math.max((Math.abs(x) - 1060 + 70 * Math.sin(z * 0.006)) / 330, (-3560 - z) / 330);
  if (e > 0)
    h +=
      Math.min(1, e) *
      (95 + 55 * Math.sin(x * 0.012 + z * 0.009) + 30 * Math.sin(z * 0.026)) *
      (0.75 + 0.25 * Math.sin(x * 0.04) * Math.cos(z * 0.037));
  for (const [a, b, r] of PIRA)
    h = lerp(5, h, T.MathUtils.smoothstep(Math.max(Math.abs(x - a), Math.abs(z - b)) / r, 1, 1.7));
  h = lerp(1.2, h, T.MathUtils.smoothstep(Math.hypot(x - VAHA[0], (z - VAHA[1]) * 1.3) / VAHA[2], 0.75, 1.5));
  /* güneyde kıyı */
  return lerp(-9, h, T.MathUtils.smoothstep(CZ0 - 20 - z, 0, 130));
};
/* yükseklik çizilen üçgenlerle aynı olsun diye ızgaradan okunur */
const CNX = Math.round((2 * CX1) / CAD),
  CNZ = Math.round((CZ0 - CZ1) / CAD);
let colI = null;
const colKur = () => {
  colI = new Float32Array((CNX + 1) * (CNZ + 1));
  for (let i = 0; i <= CNX; i++)
    for (let j = 0; j <= CNZ; j++) colI[j * (CNX + 1) + i] = colH(-CX1 + i * CAD, CZ1 + j * CAD);
};
const colY = (x, z) => {
  const a = (x + CX1) / CAD,
    b = (z - CZ1) / CAD;
  if (a < 0 || b < 0 || a >= CNX || b >= CNZ) return null;
  const i = a | 0,
    j = b | 0,
    u = a - i,
    v = b - j,
    k = j * (CNX + 1) + i,
    A = colI[k],
    D = colI[k + 1],
    E = colI[k + CNX + 1],
    F = colI[k + CNX + 2];
  let h = u + v < 1 ? A + (D - A) * u + (E - A) * v : F + (E - F) * (1 - u) + (D - F) * (1 - v);
  for (const [c, d, r, y] of PIRA) {
    const m = Math.max(Math.abs(x - c), Math.abs(z - d)) / r;
    if (m < 1) h = Math.max(h, 5 + y * (1 - m));
  }
  return h;
};
const colArazi = () => {
  const P = [],
    C = [],
    k = new T.Color(),
    h = (i, j) => colI[j * (CNX + 1) + i];
  for (let i = 0; i < CNX; i++)
    for (let j = 0; j < CNZ; j++) {
      const x = -CX1 + i * CAD,
        z = CZ1 + j * CAD,
        a = h(i, j),
        d = h(i + 1, j),
        e = h(i, j + 1),
        f = h(i + 1, j + 1);
      if (Math.max(a, d, e, f) < -8.5) continue;
      for (const [t, m, q] of [
        [[x, a, z, x, e, z + CAD, x + CAD, d, z], (a + d + e) / 3, Math.max(a, d, e) - Math.min(a, d, e)],
        [[x + CAD, d, z, x, e, z + CAD, x + CAD, f, z + CAD], (f + d + e) / 3, Math.max(f, d, e) - Math.min(f, d, e)],
      ]) {
        P.push(...t);
        const vaha = Math.hypot(x - VAHA[0], (z - VAHA[1]) * 1.3) / VAHA[2];
        k.setHex(
          m > 60
            ? 0xb06a44
            : q > 18 || m > 34
              ? 0xc98352
              : vaha < 1.6 && vaha > 0.7
                ? 0x9caf5c
                : m < 3.5
                  ? 0xf0d29a
                  : 0xe6b878,
        ).multiplyScalar(0.93 + rnd(x, z, t[1] | 0) * 0.1);
        for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};
/* --- Üs, piramitler, köy, petrol sahası --- */
const colG = () => {
  const P = [],
    y = (x, z) => colY(x, z);
  /* siper hattı, tank engelleri, dikenli tel */
  for (let x = -440; x <= 440; x += 7) {
    const z = CSIP - 7 + (x / 440) ** 2 * 60;
    if (Math.abs(x % 110) > 11)
      P.push([box(6.5, 2.6, 2.8), x % 2 ? 0xc9a56c : 0xb89259, M(x, 6.1, z, 0, (-x / 440) * 0.27)]);
    if (x % 28 === 0) for (const a of [0.8, -0.8]) P.push([box(0.9, 9, 0.9), 0x5a4238, M(x, 8, z - 46, a, x, a)]);
  }
  /* pist ve yollar */
  P.push(
    [box(560, 0.4, 32), 0x5a5550, M(0, 5, CZ + 155)],
    ...Array.from({ length: 12 }, (_, k) => [box(20, 0.44, 1.4), 0xfff1d8, M(-248 + k * 45, 5.02, CZ + 155)]),
    [box(14, 0.4, 330), 0x8a7a62, M(0, 5, CZ - 15)],
    [box(620, 0.4, 14), 0x8a7a62, M(0, 5, CZ - 60)],
    [box(150, 0.4, 90), 0x9a8a72, M(0, 5, CZ + 30)],
  );
  for (const s of [-1, 1]) {
    P.push(
      ...[-3, 3].flatMap(a => [-3, 3].map(b => [box(0.8, 22, 0.8), 0x6b4a33, M(s * 330 + a, 16, CZ - 130 + b)])),
      [box(9, 5, 9), 0xa8804e, M(s * 330, 29, CZ - 130)],
      [new T.ConeGeometry(8, 4, 4), DOSTB, M(s * 330, 33.6, CZ - 130, 0, 0.785)],
      ...bayrak(s * 50, CZ - 120),
      ...bayrak(s * 230, CZ + 90, 26),
    );
    /* çadırlar, sandıklar, park halinde uçaklar */
    for (let k = 0; k < 10; k++)
      P.push([
        cyl(1, 1, 14, 3),
        k % 2 ? 0xc9b07c : 0xb79a68,
        M(s * (250 + (k % 5) * 34), 8, CZ + 20 + ((k / 5) | 0) * 40, -Math.PI / 2, 0, 0, 8, 1, 6),
      ]);
    for (let k = 0; k < 16; k++) {
      const a = 3 + rnd(k, s, 21) * 2.4;
      P.push([
        box(a, a, a),
        [0x8a5a3c, 0x6d7a5a, 0x2c5f78][k % 3],
        M(s * (100 + rnd(k, s, 22) * 260), 5 + a / 2, CZ - 160 + rnd(k, s, 23) * 80, 0, k),
      ]);
    }
    for (let k = 0; k < 3; k++) {
      const x = s * (110 + k * 48),
        z = CZ + 190;
      P.push(
        [cyl(1.6, 0.9, 18, 8), 0x8fa3ad, M(x, 8, z, Math.PI / 2)],
        [box(16, 0.5, 5), DOSTB, M(x, 8, z + 1)],
        [box(0.4, 4.4, 3.4), DOSTB, M(x, 10.4, z + 7)],
        [box(4, 1.8, 1.8), DARK, M(x, 6.2, z)],
      );
    }
  }
  P.push(...bayrak(26, CZ + 30, 34));
  /* piramitler: basamaklı kenar yerine düz yüz, ucu altın */
  PIRA.forEach(([x, z, r, h]) => {
    P.push(
      [new T.ConeGeometry(r * Math.SQRT2, h, 4), 0xd6a865, M(x, 5 + h / 2, z, 0, 0.7854)],
      [new T.ConeGeometry(r * Math.SQRT2 * 0.14, h * 0.14, 4), 0xffd257, M(x, 5.6 + h * 0.93, z, 0, 0.7854)],
    );
  });
  /* tapınak kalıntısı */
  for (let k = 0; k < 14; k++) {
    const x = -590 + (k % 7) * 24,
      z = -1880 - ((k / 7) | 0) * 54,
      h = 12 + rnd(k, 4, 4) * 16,
      g = y(x, z);
    P.push([cyl(2.6, 3, h, 8), 0xdcbb86, M(x, g + h / 2, z)], [box(7.4, 2, 7.4), 0xc9a56c, M(x, g + 1, z)]);
    if (h > 21) P.push([box(24, 2.6, 6), 0xc9a56c, M(x + 9, g + h + 1, z)]);
  }
  /* kerpiç köy */
  for (let k = 0; k < 26; k++) {
    const x = 430 + rnd(k, 1, 33) * 380,
      z = -1960 - rnd(k, 2, 33) * 300,
      w = 14 + rnd(k, 3, 33) * 14,
      h = 8 + rnd(k, 5, 33) * 9,
      g = y(x, z) - 2;
    P.push(
      [box(w, h, w * 0.9), k % 2 ? 0xd9a870 : 0xc99560, M(x, g + h / 2, z)],
      [box(w + 1.4, 1.4, w * 0.9 + 1.4), 0xb8824e, M(x, g + h, z)],
      [box(3, 5, 0.5), 0x4a3426, M(x, g + 4, z + w * 0.45)],
    );
    if (k % 6 === 0) P.push([ball(w * 0.36, 12, 6), 0xf0dcb0, M(x, g + h, z)]);
  }
  /* petrol kuleleri */
  PETRO.forEach(([x, z]) => {
    const g = y(x, z) - 1;
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        P.push([box(1.1, 46, 1.1), 0x5a4a44, M(x + a * 5, g + 22, z + b * 5, b * -0.16, 0, a * 0.16)]);
    P.push(
      ...[8, 18, 28, 38].map(h => [box(13 - h * 0.24, 0.8, 13 - h * 0.24), 0x7a4a34, M(x, g + h, z)]),
      [cyl(7, 7, 8, 12), 0x8c3a2a, M(x + 22, g + 4, z + 6)],
      [cyl(0.7, 0.7, 30, 6), 0x5a4a44, M(x + 14, g + 1.4, z, 0, 0, Math.PI / 2)],
    );
  });
  /* yol boyunca eski enkazlar */
  for (let k = 0; k < 11; k++) {
    const x = (rnd(k, 1, 44) - 0.5) * 760,
      z = -1420 - rnd(k, 2, 44) * 1300;
    P.push(
      [box(6.4, 2.4, 11), 0x4a3c34, M(x, y(x, z) + 0.8, z, 0.12, k, 0.16)],
      [cyl(2.2, 2.6, 1.8, 7), 0x3a302a, M(x + 4, y(x, z) + 1, z + 5, 0.5, k, 0.3)],
    );
  }
  return merge(P);
};
const PETRO = [
  [760, -1420],
  [850, -1500],
  [-760, -1480],
  [-850, -1580],
  [-700, -1640],
];
const colKayG = new T.DodecahedronGeometry(1),
  colKakG = merge([
    [cyl(0.8, 0.9, 9, 7), 0x4f8a4a, M(0, 4.5)],
    [ball(0.8, 7, 4), 0x4f8a4a, M(0, 9)],
    ...[-1, 1].flatMap(s => [
      [cyl(0.5, 0.5, 2.6, 6), 0x5a9a52, M(s * 1.6, 4.4 + s * 0.8, 0, 0, 0, Math.PI / 2)],
      [cyl(0.5, 0.5, 3.6, 6), 0x5a9a52, M(s * 2.7, 5.9 + s * 0.8)],
    ]),
  ]);
const openCol = () => {
  colKur();
  const g = new T.Group(),
    own = [colArazi(), colG()];
  g.add(new T.Mesh(own[0], matF), new T.Mesh(own[1], matF));
  const cok = (G, mat, l) => {
    const I = new T.InstancedMesh(G, mat, l.length);
    l.forEach((m, q) => I.setMatrixAt(q, m));
    I.frustumCulled = false;
    g.add(I);
  };
  const A = [],
    K = [],
    H = [];
  for (let q = 0; q < 1500 && (A.length < 170 || K.length < 90); q++) {
    const x = (rnd(q, 1, 51) - 0.5) * 2500,
      z = -640 - rnd(q, 2, 51) * 2900,
      h = colY(x, z);
    if (h === null || h < 4 || h > 60 || (Math.abs(x) < 480 && z > -1330)) continue;
    if (PIRA.some(p => Math.max(Math.abs(x - p[0]), Math.abs(z - p[1])) < p[2] + 12)) continue;
    if (q % 3) {
      if (A.length < 170) A.push(M(x, h - 0.4, z, 0, q, 0, 1 + rnd(q, 3, 51) * 0.8));
    } else if (K.length < 90) {
      const s = 3 + rnd(q, 4, 51) * (Math.abs(x) < 450 ? 4 : 13);
      K.push(M(x, h + s * 0.2, z, q, q * 2, 0, s * 1.3, s * 0.9, s));
    }
  }
  for (let q = 0; q < 60; q++) {
    const a = rnd(q, 5, 51) * 6.283,
      r = VAHA[2] * (0.95 + rnd(q, 6, 51) * 0.6),
      x = VAHA[0] + Math.cos(a) * r,
      z = VAHA[1] + (Math.sin(a) * r) / 1.3;
    H.push(M(x, colY(x, z) - 0.4, z, 0, q, 0, 1.2 + rnd(q, 7, 51)));
  }
  for (let q = 0; q < 24; q++)
    H.push(M((q % 2 ? 1 : -1) * (150 + rnd(q, 8, 51) * 300), 4.8, CZ + 60 + rnd(q, 9, 51) * 70, 0, q, 0, 1.3));
  cok(colKakG, matF, A);
  cok(colKayG, colK, K);
  cok(palmG, matF, H);
  const su = new T.CircleGeometry(1, 30).rotateX(-Math.PI / 2),
    sm = new T.Mesh(su, colSu);
  own.push(su);
  sm.position.set(VAHA[0], 3, VAHA[1]);
  sm.scale.set(VAHA[2] * 1.05, 1, (VAHA[2] * 1.05) / 1.3);
  g.add(sm);
  scene.add(g, paA, paB, paL);
  colS = { g, own, fir: 0, son: 0 };
};
const colK = new T.MeshLambertMaterial({ color: 0xb5704a, flatShading: true }),
  colSu = new T.MeshPhongMaterial({ color: 0x1f9aa0, shininess: 80, specular: 0xffe0b0 });
const colW = {
  off: (i, j) => Math.abs(i) < 3 && j < 0 && j > -6,
  height: colY,
  open: openCol,
  close: () => {
    kumYap(0);
    scene.remove(colS.g, paA, paB, paL);
    colS.g.children.forEach(o => o.isInstancedMesh && o.dispose());
    colS.own.forEach(o => o.dispose());
    colS = null;
  },
  draw: () => {
    const dt = clamp(S.t - colS.son, 0, 0.1);
    colS.son = S.t;
    colS.fir += clamp((CF ? CF.fir : 0) - colS.fir, -dt * 0.16, dt * 0.16);
    kumYap(colS.fir);
    /* rüzgârla uçuşan kum */
    if (colS.fir > 0.15 && dt && (colS.pt = (colS.pt || 0) - dt) <= 0) {
      colS.pt = 0.035;
      const c = cam.position,
        d = cam.getWorldDirection(tmp),
        r = 25 + Math.random() * 90;
      puff(
        c.x + d.x * r + R1(90) - 35,
        c.y + R1(50),
        c.z + d.z * r + R1(90),
        0xe9c48c,
        5,
        0.9,
        85,
        R1(8),
        22,
        9,
        0,
        0.3 * colS.fir,
      );
    }
    menInto(CF ? CF.pals : [], paA, paB, paL);
  },
  map: (g, K) => {
    const X = x => (x - S.p.x) * K,
      Z = z => (z - S.p.z) * K;
    g.fillStyle = '#a8704a';
    g.fillRect(X(-CX1), Z(CZ1), 2 * CX1 * K, (CZ0 - 60 - CZ1) * K);
    g.fillStyle = '#e3b878';
    g.fillRect(X(-1080), Z(-3560), 2160 * K, (3560 + CZ0 - 60) * K);
    g.fillStyle = '#2aa0a4';
    g.beginPath();
    g.arc(X(VAHA[0]), Z(VAHA[1]), 90 * K, 0, 7);
    g.fill();
    g.fillStyle = '#c08c4c';
    for (const [x, z, r] of PIRA) g.fillRect(X(x - r), Z(z - r), 2 * r * K, 2 * r * K);
    g.fillStyle = '#7fa8c4';
    g.fillRect(X(-300), Z(CZ - 210), 600 * K, 400 * K);
  },
};
/* --- Düşman araçları --- */
const pasM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: 0xffa27a });
const colEnkaz = o => {
  sdWreck(o);
  o.m.material = matF;
  o.yer = o.p.y - 4;
};
const agirT = merge([
  [cyl(2.9, 3.4, 2.1, 8), 0x656a47, M(0, 1, 0.3)],
  [box(4.6, 1.8, 3), 0x656a47, M(0, 1, 2.6)],
  ...[-1, 1].flatMap(x => [
    [cyl(0.42, 0.48, 9.4, 8), 0x4b4f43, M(x, 1.1, -6.2, Math.PI / 2)],
    [cyl(0.68, 0.68, 1.3, 8), DARK, M(x, 1.1, -10.7, Math.PI / 2)],
  ]),
  [cyl(0.9, 0.9, 0.6, 8), 0xb3152e, M(-1, 2.3, 0.8)],
]);
const katG = merge([
  [box(4.6, 1, 13), 0x4b4f43, M(0, 2.2)],
  [box(4.6, 3.4, 3.4), 0x656a47, M(0, 4, -4.6)],
  [box(4.2, 1.3, 0.2), 0x23485c, M(0, 4.7, -6.4)],
  [box(5.2, 1, 6), 0x3b3f36, M(0, 4.4, 2.6, 0.5)],
  ...[-1.8, -0.6, 0.6, 1.8].flatMap(x =>
    [0, 1.2].map(h => [cyl(0.5, 0.5, 7.6, 7), h ? 0x8c3a2a : 0x7d8a62, M(x, 5.6 + h, 2.2, Math.PI / 2 + 0.5)]),
  ),
  ...whl([-2.2, 2.2], [-4.6, 0.8, 4.4], 1.2, 0.9),
]);
/* paletli kale, burnu -Z */
const kaleG = merge([
  [box(30, 9, 62), 0x5a5148, M(0, 11)],
  [box(28, 7, 12), 0x6d6256, M(0, 11, -33, 0.5)],
  [box(22, 8, 40), 0x6d6256, M(0, 19, 5)],
  [box(14, 12, 14), 0x4a423c, M(0, 28, 14)],
  [box(14.6, 2, 14.6), 0xffb03a, M(0, 30, 14)],
  [cyl(0.5, 0.8, 18, 6), DARK, M(3, 42, 16)],
  [box(6, 4, 0.4), 0xb3152e, M(6.2, 48, 16)],
  ...[-6, 6].map(x => [cyl(1.6, 2, 14, 8), 0x3a3430, M(x, 27, 27, 0.15)]),
  ...[-1, 1].flatMap(s => [
    [box(8, 9, 68), 0x2b2724, M(s * 17, 5.4)],
    [box(9, 1.6, 70), 0x7a4a34, M(s * 17, 10.4)],
    ...[-27, -13.5, 0, 13.5, 27].map(z => [cyl(4, 4, 8.6, 12), 0x4b443e, M(s * 17.2, 4.6, z, 0, 0, Math.PI / 2)]),
    ...[-18, 0, 18].map(z => [box(0.6, 5, 9), 0x8c1d2f, M(s * 15.3, 13.5, z)]),
  ]),
]);
const KALK = [
  [0, 15.4, -20, 2.7],
  [-9, 23, -2, 1.5],
  [9, 23, -2, 1.5],
];
const kaleM = o => {
  const m = o ? o.m : new T.Mesh(kaleG, matF),
    k = KALK.map(([x, y, z, s]) => {
      const u = new T.Mesh(s > 2 ? agirT : tankT, matF);
      u.position.set(x, y, z);
      u.scale.setScalar(s);
      u.rotation.order = 'YXZ';
      m.add(u);
      return u;
    });
  if (o) o.kul = k;
  return m;
};
Object.assign(TY, {
  dtank: { n: 'Çöl tankı', hp: 170, r: 8.5, pt: 150, k: 1.3, y: 4, g: tankG, tg: tankT, ty: 3, onDie: colEnkaz },
  tasiyici: { n: 'Asker taşıyıcı', hp: 90, r: 8, pt: 90, k: 1, y: 4, g: apcG, tg: apcT, ty: 5.2, onDie: colEnkaz },
  katyusa: { n: 'Roket kamyonu', hp: 80, r: 8, pt: 160, k: 1.7, y: 4.5, g: katG, onDie: colEnkaz },
  agir: { n: 'Ağır tank', hp: 460, r: 11, pt: 350, k: 1.8, y: 5.5, g: tankG, tg: agirT, ty: 3, onDie: colEnkaz },
  kale: {
    n: 'Paletli kale',
    hp: 2600,
    r: 27,
    pt: 2500,
    k: 3,
    y: 17,
    g: kaleG,
    onDie: o => {
      o.kul = [];
      colEnkaz(o);
      o.m.scale.set(3, 2.4, 4);
      o.burn = 60;
      nuke(o.p, 0.55);
      say('PALETLİ KALE YIKILDI! +' + o.pt, 3);
    },
  },
});
/* --- Dalgalar --- */
const CD = [
  null,
  { say: '1. dalga: tanklar geliyor!', a: ['dtank', 'dtank', 'dtank', 'dtank', 'dtank'], t: 2, fir: 0 },
  {
    say: '2. dalga: arkada roket kamyonları var',
    a: ['dtank', 'dtank', 'dtank', 'dtank', 'dtank'],
    t: 2,
    kat: 2,
    jet: 2,
    fir: 0.12,
  },
  {
    say: '3. dalga: kum fırtınası başlıyor!',
    a: ['dtank', 'dtank', 'dtank', 'dtank', 'dtank', 'dtank'],
    t: 3,
    hel: 2,
    fir: 0.62,
  },
  { say: '4. dalga: ağır tanklar!', a: ['dtank', 'agir', 'dtank', 'agir', 'dtank'], t: 2, kat: 2, bom: 2, fir: 0.45 },
  {
    say: '5. dalga: fırtına en şiddetli halinde!',
    a: ['dtank', 'agir', 'dtank', 'dtank', 'agir', 'dtank', 'dtank'],
    t: 3,
    hel: 2,
    jet: 1,
    fir: 0.86,
  },
  {
    say: 'Son dalga: PALETLİ KALE geliyor!',
    a: ['dtank', 'dtank', 'agir', 'agir', 'dtank', 'dtank'],
    t: 2,
    kat: 2,
    bom: 2,
    jet: 1,
    kale: 1,
    fir: 0.3,
  },
];
const colArac = (t, x, z, hold) => {
  const o = sdUnit(t, x, z);
  o.m.material = pasM;
  if (o.tur) o.tur.material = pasM;
  if (t === 'agir') o.m.scale.setScalar(1.4);
  if (t === 'tasiyici') o.crew = 6;
  if (t === 'kale') kaleM(o);
  Object.assign(o, { hold, fx: rnd(x, z, 9) * 6, yaw: Math.PI, ag: 3 + Math.random() * 3 });
  colSur(o, 0, 1 / 30);
  return o;
};
const colNext = w => {
  const W = CD[w],
    n = W.a.length,
    dz = w === 1 ? 180 : 0;
  CF.fir = W.fir;
  W.a.forEach((t, i) =>
    colArac(
      t,
      (i - (n - 1) / 2) * 118 + R1(30),
      -2420 - (i % 2) * 70 + dz,
      CSIP - 190 - (t === 'agir' ? 50 : 0) - R1(70),
    ),
  );
  for (let q = 0; q < (W.t || 0); q++)
    colArac('tasiyici', (q - (W.t - 1) / 2) * 240 + R1(40), -2540 + dz, CSIP - 120 - R1(30));
  for (let q = 0; q < (W.kat || 0); q++) colArac('katyusa', q ? 300 : -300, -2640, -1830 - R1(60));
  if (W.kale) colArac('kale', 0, -2780, CSIP - 400);
  for (let q = 0; q < (W.jet || 0); q++) addFoe(R1(700), -2900 - q * 120, Math.PI, false);
  for (let q = 0; q < (W.bom || 0); q++) addBombaci(q ? 260 : -200, -3000 - q * 260);
  for (let q = 0; q < (W.hel || 0); q++) {
    addHeli((q ? 1 : -1) * 420, -2500, q);
    const f = Object.assign(foes[foes.length - 1], { st: 'go' });
    f.p.y = 90;
    if (q) f.prey = kiyHedef();
  }
  /* takviye */
  if (w > 1) colTank();
  for (let q = CF.pals.filter(m => m.st !== 'dead').length; q < 18; q++) colPal(q);
  S.alert = true;
  say(W.say, 2.8);
  kartGoster([
    ...W.a,
    'tasiyici',
    W.kat && 'katyusa',
    W.jet && 'ucak',
    W.bom && 'bombaci',
    W.hel && 'heli',
    W.kale && 'kale',
  ]);
};
/* --- Dostlar --- */
const colPal = q => {
  const x = -400 + ((q * 97) % 800) + R1(20),
    z = CSIP + (x / 440) ** 2 * 60;
  CF.pals.push({
    x: x + R1(20),
    y: 5.2,
    z: z + 60,
    tx: x,
    tz: z,
    st: 'run',
    yaw: 0,
    t: Math.random() * 9,
    gt: 1 + Math.random() * 2,
    bn: 0,
    sp: 15,
    rk: q % 6 === 0,
    dt: 0,
  });
};
/* boş yerlere mavi tank getir, yaralıları onar */
const colTank = () => {
  CTY.forEach((x, i) => {
    const e = CF.tank[i];
    if (alive(e)) {
      e.hp = e.mh;
      return;
    }
    if (e) {
      scene.remove(e.m);
      allies = allies.filter(a => a !== e);
    }
    const m = new T.Mesh(tankG, palM),
      z = CSIP - 74 - (i % 2) * 22;
    m.position.set(x, 5, CZ - 90);
    scene.add(m);
    CF.tank[i] = mkAlly({
      n: 'Dost tank',
      m,
      p: V(x, 9, CZ - 90),
      hz: z,
      hp: 420,
      r: 9,
      gun: 'tank',
      gt: 2 + Math.random() * 2,
      onDie: a => {
        a.m.geometry = ruinG;
        a.m.material = matF;
        a.m.clear();
        a.m.scale.setScalar(0.65);
      },
    });
    CF.tank[i].tur = new T.Mesh(tankT, palM);
    CF.tank[i].tur.position.y = 3;
    m.add(CF.tank[i].tur);
  });
};
const CTY = [-300, -180, -60, 60, 180, 300];
const colKurUs = () => {
  const put = (n, G, x, z, hp, r, o = {}) => {
    const m = new T.Mesh(G, matF);
    m.position.set(x, 5, CZ + z);
    scene.add(m);
    return mkAlly({
      n,
      m,
      p: V(x, 12, CZ + z),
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
  put('Karargâh', TY.hq.g, 0, 40, 900, 17, { big: true, top: 30 });
  put('Kışla', TY.bar.g, -130, 20, 450, 14);
  put('Kışla', TY.bar.g, 130, 20, 450, 14);
  put('Hangar', TY.hangar.g, -210, 105, 450, 15);
  put('Hangar', TY.hangar.g, 210, 105, 450, 15);
  put('Radar', TY.radar.g, 175, -90, 350, 11);
  for (const x of [-370, -120, 120, 370]) {
    const a = put('Savunma topu', kumT, x, -168, 380, 9, { gun: 'top', gt: 2 + Math.random() * 3 });
    a.head = new T.Mesh(kumG, matF);
    a.head.position.y = 5.4;
    a.m.add(a.head);
  }
  for (const x of [-250, 250]) {
    const a = put('Dost uçaksavar', kumT, x, -100, 260, 9, { gun: 'aa', gt: 1 });
    a.head = new T.Mesh(TY.aa.g, matF);
    a.head.position.y = 3;
    a.m.add(a.head);
  }
  colTank();
  for (let q = 0; q < 18; q++) colPal(q);
};
/* mavi tanklar: hatta gider, menzildeki en yakın aracı vurur */
const colDost = dt => {
  for (const a of CF.tank) {
    if (!alive(a)) continue;
    if (a.p.z > a.hz) {
      a.p.z -= 14 * dt;
      a.p.y = ground(a.p.x, a.p.z) + 4;
      a.m.position.set(a.p.x, a.p.y - 4, a.p.z);
      continue;
    }
    let b = null,
      bd = 390;
    for (const o of tgs) {
      if (!alive(o)) continue;
      const d = o.p.distanceTo(a.p) - (o.t === 'kale' ? 100 : 0);
      if (d < bd) {
        bd = d;
        b = o;
      }
    }
    if (!b) continue;
    a.tur.rotation.y = Math.atan2(a.p.x - b.p.x, a.p.z - b.p.z);
    if ((a.gt -= dt) > 0) continue;
    a.gt = 4.5 + Math.random() * 2.5;
    const f = V(a.p.x, a.p.y + 1, a.p.z);
    lead(f, b, 330, tmp).sub(f).normalize();
    tmp.x += R1(0.05);
    shoot(f.addScaledVector(tmp, 11), tmp, 330, true, 24, 2);
    puff(f.x, f.y, f.z, 0xffe08a, 6, 0.25, 0, 3, 0, 8);
    if (S.p.distanceTo(a.p) < 500) noise(0.35, 460, 0.13);
  }
};
/* --- Her adım --- */
const SURAT = { dtank: 21, tasiyici: 26, katyusa: 22, agir: 16, kale: 13 };
/* öne sür, araziye yatır */
const colSur = (o, v, dt) => {
  const y = Math.PI + (v ? Math.sin(o.p.z * 0.012 + o.fx) * 0.22 : 0),
    x = o.p.x + Math.sin(o.p.z * 0.012 + o.fx) * -0.22 * v * dt,
    z = o.p.z + v * dt,
    L = o.t === 'kale' ? 26 : 7,
    a = ground(x, z - L),
    b = ground(x, z + L);
  sdMove(o, x, z, y, dt);
  const h = o.t === 'kale' ? Math.max(a, b, ground(x, z)) - 1 : (a + b) / 2;
  o.m.position.y = h;
  o.m.rotation.x = Math.atan2(b - a, 2 * L);
  o.p.y = h + TY[o.t].y;
};
const colHedef = (o, R) => {
  let b = null,
    bd = R;
  for (const a of allies) {
    if (!alive(a)) continue;
    const d = Math.hypot(a.p.x - o.p.x, a.p.z - o.p.z) * (a.gun === 'tank' ? 0.7 : 1);
    if (d < bd) {
      bd = d;
      b = a;
    }
  }
  return b;
};
const topAt = (from, A, d, spr) => {
  shootAt(from, A, d, spr);
  puff(from.x, from.y, from.z, 0xffd27a, 7, 0.25, 0, 3, 0, 8);
  if (S.p.distanceTo(from) < 600) noise(0.35, 420, 0.13);
};
const colArac1 = (o, dt) => {
  const git = o.p.z < o.hold;
  colSur(o, git ? SURAT[o.t] : 0, dt);
  /* tekerlek ve palet tozu */
  if (git && (o.sm -= dt) <= 0 && o.p.distanceTo(S.p) < 1100) {
    o.sm = o.t === 'kale' ? 0.1 : 0.4;
    puff(o.p.x + R1(o.r), o.p.y - 2, o.p.z - o.r, 0xe0b57c, 5, 1.5, R1(4), 4, -5, 6, 0, 0.45);
  }
  const bana = S.p.distanceTo(o.p) < 300 && !S.dead;
  if (o.t === 'tasiyici') {
    if (o.crew && !git && (o.ct = (o.ct || 0.5) - dt) <= 0) {
      o.crew--;
      o.ct = 0.35;
      addMan(o.p.x + R1(6), o.p.z - 8, 0, o.crew % 4 === 1);
      const m = men[men.length - 1];
      if (m) {
        m.y = ground(m.x, m.z);
        m.tx = m.x + R1(60);
        m.tz = m.z + 25 + Math.random() * 25;
        m.at = 1 + Math.random() * 2;
      }
    }
    tmp.copy(S.p).sub(o.p);
    o.tur.rotation.y = wrap(Math.atan2(-tmp.x, -tmp.z) - o.yaw);
    burstFire(o, dt, { R: 330, n: 5, rel: 2.4, sp: 340, spr: 0.1, dmg: 4 }, o.p.clone().setY(o.p.y + 3));
  } else if (o.t === 'katyusa') {
    if (git || (o.ag -= dt) > 0) return;
    if (!o.an) {
      o.an = 6;
      o.A = kiyHedef();
    }
    o.an--;
    o.ag = o.an ? 0.25 : 11 + Math.random() * 3;
    if (o.A)
      launch(
        o.p.clone().setY(o.p.y + 5),
        tmp
          .copy(o.A.p)
          .sub(o.p)
          .normalize()
          .setY(0.75 + R1(0.2)),
        false,
        o.A,
        {
          sp0: 60,
          ms: 150,
          mt: 1.5,
          md: 24,
          blast: 9,
          l: 10,
        },
      );
    if (S.p.distanceTo(o.p) < 700) noise(0.5, 900, 0.12);
  } else if (o.t === 'kale') {
    const A = colHedef(o, 900);
    o.kul.forEach((u, q) => {
      const P = q && bana ? S : A;
      if (!P) return;
      tmp.copy(P.p).sub(o.p);
      u.rotation.y = wrap(Math.atan2(-tmp.x, -tmp.z) - o.yaw);
    });
    if (A && (o.ag -= dt) <= 0) {
      o.ag = 3.4;
      for (const s of [-1, 1]) topAt(o.p.clone().add(tmp.set(s * 3, 5, 45)), A, 48, 0.015);
    }
    if (S.p.distanceTo(o.p) < 520)
      burstFire(o, dt, { R: 520, n: 7, rel: 1.7, sp: 360, spr: 0.08, dmg: 4 }, o.p.clone().setY(o.p.y + 14));
    if (!S.dead && S.p.distanceTo(o.p) < 700 && gordu(o) && (o.mt -= dt) <= 0 && !missiles.some(m => m.tg === S)) {
      o.mt = 9;
      launch(o.p.clone().setY(o.p.y + 22), tmp.copy(S.p).sub(o.p).normalize().setY(0.8), false, S, ED);
      noise(0.7, 700, 0.15);
    }
  } else {
    const A = colHedef(o, git ? 330 : 520),
      P = bana && (o.fx < 3 || !A) ? S : A;
    if (!P) return;
    tmp.copy(P.p).sub(o.p);
    o.tur.rotation.y = wrap(Math.atan2(-tmp.x, -tmp.z) - o.yaw);
    if (P === S) burstFire(o, dt, { R: 300, n: 3, rel: 2.4, sp: 350, spr: 0.1, dmg: 4 }, o.p.clone().setY(o.p.y + 4));
    else if ((o.ag -= dt) <= 0) {
      o.ag = 4 + Math.random() * 1.6;
      topAt(o.p.clone().setY(o.p.y + 3), A, o.t === 'agir' ? 34 : 16, 0.025);
    }
  }
};
const colStep = dt => {
  if (!CF.w && (CF.t -= dt) <= 0) {
    CF.w = 1;
    colNext(1);
  }
  for (const o of tgs) if (alive(o)) colArac1(o, dt);
  colDost(dt);
  bombaStep(CF, dt);
  kiyMen(dt, CF);
  kiyTop(dt);
  /* petrol kuyuları tüter */
  if ((CF.pt -= dt) <= 0) {
    CF.pt = 0.25;
    const q = PETRO[(Math.random() * PETRO.length) | 0];
    if (Math.hypot(q[0] - S.p.x, q[1] - S.p.z) < 1300)
      puff(q[0], colY(q[0], q[1]) + 48, q[1], 0x3a3235, 7, 3.6, 7, 9, 2, 5, 0, 0.6);
  }
  dostBar('Üs', CF.can / CF.max);
  if (CF.can <= 0) {
    if (!CF.lost) {
      CF.lost = true;
      say('Üs düştü!', 3.5);
      nuke(V(0, 8, CZ + 40), 0.6);
    }
    return endSoon(CF, dt, 5);
  }
  const w0 = CF.won;
  waveStep(CF, 6, dt, enemyLeft(), colNext);
  if (CF.won > w0) {
    CF.can = Math.min(CF.max, CF.can + CF.max * 0.1);
    if (CF.won === 6) {
      CF.fir = 0;
      mission.over = true;
    }
  }
  starStep(dt);
};
MIS.col = {
  n: 'Çöl Fırtınası',
  first: 230000,
  again: 90000,
  third: 230000,
  g: ['1 yıldız: 2 dalgayı durdur', '1 yıldız: 4 dalgayı durdur', '1 yıldız: 6 dalganın hepsini durdur'],
  h: 'Uzun görev. Tank ordusu çöl üssümüze yürüyor:',
  e: [
    'Çöl tankları, ağır tanklar, asker taşıyıcılar',
    'Uzaktan vuran roket kamyonları',
    'Jetler, helikopterler, bombardıman uçakları',
    '3. dalgada kum fırtınası çıkar: sen de onlar da az görür',
    'Son dalgada dev Paletli Kale',
    'Yanında: 6 mavi tank, 4 top, 2 uçaksavar, 18 asker',
    'Dikkat: senin yanlış atışların ve bombaların da üsse zarar verir',
  ],
  kart: [
    'dosttank',
    'dtank',
    'tasiyici',
    'katyusa',
    'agir',
    'kale',
    'dostasker',
    'heli',
    'ucak',
    'bombaci',
    'asker',
    'roketci',
  ],
  kn: 3,
  whole: true,
  world: colW,
  start: () => {
    mission.over = false;
    CF = { w: 0, won: 0, brk: 0, t: 4, max: 3400, can: 3400, pals: [], bomba: [], tank: [], fir: 0, pt: 0 };
    colKurUs();
    say('Ufukta toz bulutu var! Üssü savun', 3.2);
  },
  step: colStep,
  savun: { q: () => CF, kim: 'Üssümüzü', max: 3400, can: () => CF.can, pals: () => CF.pals },
  onAlly: (a, d) => (CF.can -= a.gun === 'tank' ? d * 0.25 : d),
  left: () => tgs.reduce((n, o) => n + (alive(o) ? 1 + (o.crew || 0) : 0), 0) + troops(),
  count: () => Math.floor(CF.won / 2),
  starTxt: n => ['', '1 yıldız! Fırtına yaklaşıyor', '2 yıldız! İki dalga kaldı', '3 yıldız! Çöl bizim'][n],
  manTurn: m => {
    const l = CF.pals.some(q => q.st !== 'dead' && Math.hypot(q.x - m.x, q.z - m.z) < 95);
    m.tx = clamp(m.x + R1(50), -430, 430);
    m.tz = Math.min(CZ - 40, m.z + (l ? R1(10) + 3 : 26 + Math.random() * 22));
  },
  /* fırtınada düşman da uzağı göremez */
  kor: o => {
    const p = o.p || o;
    return colS.fir > 0.4 && Math.hypot(p.x - S.p.x, p.y - S.p.y, p.z - S.p.z) > 520 - 300 * colS.fir;
  },
  clear: () => {
    CF = null;
    $('boss').hidden = true;
  },
  goal: () => (CF.w ? `Dalga ${CF.w}/6, düşman ${enemyLeft()}` : 'Çöl üssüne uç'),
  result: () =>
    (CF.can <= 0 ? 'Üs düştü. ' : CF.won === 6 ? 'Üs ayakta kaldı. ' : `${CF.won} dalga durdurdun. `) +
    `${S.men} asker, ${S.hits} hedef, ${S.kills} hava aracı vuruldu.` +
    benYaz(CF, CF.max),
  hurt: 0.28,
  reload: 1.9,
  rough: true,
  foeMis: true,
  huntMen: true,
};
