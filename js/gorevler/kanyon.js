/* Kanyon Baskını: radarın altında, dar kanyonda alçak uçuş. 4 radar, tünel, köprüler ve gizli fabrika. */
let KA = null; /* f radar doluluğu, al alarm süresi, can kalan hak, cp son geçilen nokta, enk düşen köprü parçaları */
const TAVAN = 118 /* bunun üstünü radar görür */,
  RMEN = 560 /* radar menzili */,
  KZ0 = -620,
  KZ1 = -5250,
  KDZ = 15,
  KX = 1150,
  KMAD = -2050 /* maden kampı */,
  KFAB = -4720; /* fabrika */
/* --- Arazi --- */
const knYol = z =>
    smooth(KZ0, -1150, z) *
    (1 - 0.8 * smooth(-4150, -4600, z)) *
    (150 * Math.sin(z * 0.0026 + 0.6) + 70 * Math.sin(z * 0.0057)),
  knTep = (z, m, l) => Math.exp(-(((z - m) / l) ** 2)),
  knW = z => 74 + 10 * Math.sin(z * 0.011) + 125 * knTep(z, KMAD, 190) + 215 * knTep(z, KFAB, 260);
/* bir yandaki sütunlar: [genişliğin katı, ek metre, yükseklik]. Rim dışı KT oranlarıyla kenara uzanır */
const KS = [
    [0, 0, -4],
    [0.11, 0, -4],
    [0.2, 0, 5],
    [0.4, 0, 5],
    [0.62, 0, 5],
    [0.84, 0, 5],
    [1, 0, 8],
    [1, 9, 43],
    [1, 21, 48],
    [1, 28, 92],
    [1, 43, 98],
    [1, 51, 148],
    [1, 68, 0],
  ],
  KT = [0.03, 0.09, 0.17, 0.28, 0.42, 0.58, 0.75, 0.9, 0.975, 1],
  KN1 = KS.length + KT.length,
  KC = KN1 * 2 - 1,
  KR = Math.round((KZ0 - KZ1) / KDZ) + 1;
const knKur = () => {
  const X = new Float32Array(KC * KR),
    H = new Float32Array(KC * KR);
  for (let j = 0; j < KR; j++) {
    const z = KZ0 - j * KDZ,
      c = knYol(z),
      f = smooth(0, 75, KZ0 - z) * smooth(0, 60, z - KZ1),
      e = smooth(-5010, -5085, z);
    for (const s of [-1, 1]) {
      const w = knW(z) * (1 + 0.09 * Math.sin(z * 0.023 + s) + 0.05 * Math.sin(z * 0.061 + s * 2)),
        rim = 176 + 26 * Math.sin(z * 0.006 + s * 2) + 12 * Math.sin(z * 0.021 + s);
      for (let i = 0; i < KN1; i++) {
        let x, h;
        if (i < KS.length) {
          const [a, b, y] = KS[i];
          x = c + s * (w * a + b + (i > 6 ? (rnd(i, j, s + 3) - 0.5) * 5 : 0));
          h = i === KS.length - 1 ? rim : y > 9 ? y * (0.92 + 0.16 * rnd(i, j >> 1, s + 5)) : y;
        } else {
          const t = KT[i - KS.length],
            x0 = c + s * (w + 68);
          x = lerp(x0, s * KX, t);
          const n = Math.sin(x * 0.009 + z * 0.004) * Math.sin(z * 0.0072 + s * 1.3);
          h =
            t === 1
              ? -9
              : t > 0.95
                ? 105
                : rim + 60 * smooth(0.12, 0.42, n) + 7 * Math.sin(x * 0.03) * Math.sin(z * 0.026);
        }
        h = lerp(h, Math.max(h, rim), e);
        const k = j * KC + KN1 - 1 + s * i;
        X[k] = x;
        H[k] = lerp(-9, h, f);
      }
    }
  }
  return { X, H };
};
let kan = null; /* açık kanyon: X, H, g, parts */
const knY = (x, z) => {
  if (z >= KZ0 || z <= KZ1 || x <= -KX || x >= KX) return null;
  const q = (KZ0 - z) / KDZ,
    j = Math.min(KR - 2, q | 0),
    v = q - j,
    a = j * KC,
    { X, H } = kan,
    at = i => X[a + i] + (X[a + KC + i] - X[a + i]) * v,
    s = x > at(KN1 - 1) ? 1 : -1;
  let i = KN1 - 1,
    x0 = at(i),
    x1 = at(i + s);
  while ((x - x1) * s > 0 && i + s > 0 && i + s < KC - 1) {
    i += s;
    x0 = x1;
    x1 = at(i + s);
  }
  const u = clamp((x - x0) / (x1 - x0 || 1), 0, 1),
    h = k => H[a + k] + (H[a + KC + k] - H[a + k]) * v;
  return lerp(h(i), h(i + s), u);
};
const KBANT = [0xb5532f, 0xcf7843, 0x9c4428, 0xdf9d62, 0xc0643a, 0xa84c30, 0xe3b07a];
const knRenk = (y, dik, z, x) =>
  y < 4 && !dik
    ? 0xe6c48c
    : dik
      ? KBANT[Math.floor((y + 4 * Math.sin(z * 0.02)) / 12 + 70) % 7]
      : y < 9
        ? Math.abs(x) < 0.36
          ? 0x93a356
          : 0xd8a668
        : 0xcd8a52;
/* parçaları x,z noktasında zemine koy; h verilirse o yükseklikte */
const knKoy = (l, x, z, a = 0, h = Math.max(0, knY(x, z)), k = 1) => {
  const g = M(x, h, z, 0, a, 0, k);
  return l.map(([G, c, m]) => [G, c, g.clone().multiply(m || M())]);
};
/* --- Kaya kemerler ve tünel: [z başı, z sonu, alt yükseklik, üst yükseklik] --- */
const KEMER = [
    [-1490, -1520, 78, 104],
    [-2620, -2800, 74, 128],
    [-3170, -3205, 74, 100],
  ],
  kemAlt = (k, s) => k[2] - 30 * s ** 4;
const kemerG = k => {
  const P = [],
    C = [],
    n = Math.max(2, Math.round((k[0] - k[1]) / 15)),
    U = 16,
    kc = new T.Color(),
    pt = (j, i, ust) => {
      const z = lerp(k[0], k[1], j / n) + (rnd(i, j, 21) - 0.5) * 5 * (j % n ? 0 : 1),
        s = (i / U) * 2 - 1;
      return [
        knYol(z) + s * (knW(z) * 1.1 + 36),
        ust ? k[3] - 14 * s * s + rnd(i, j, 22) * 9 : kemAlt(k, s) + (rnd(i, j, 23) - 0.5) * 3,
        z,
      ];
    },
    quad = (a, b, c, d) => {
      for (const t of [
        [a, b, c],
        [a, c, d],
      ]) {
        t.forEach(p => P.push(...p));
        kc.setHex(KBANT[Math.floor((t[0][1] + t[1][1] + t[2][1]) / 36 + 70) % 7]).multiplyScalar(
          0.95 + rnd(P.length, 1, 24) * 0.1,
        );
        for (let r = 0; r < 3; r++) C.push(kc.r, kc.g, kc.b);
      }
    };
  for (let i = 0; i < U; i++) {
    for (let j = 0; j < n; j++) {
      quad(pt(j, i, 1), pt(j, i + 1, 1), pt(j + 1, i + 1, 1), pt(j + 1, i, 1));
      quad(pt(j, i, 0), pt(j + 1, i, 0), pt(j + 1, i + 1, 0), pt(j, i + 1, 0));
    }
    quad(pt(0, i, 0), pt(0, i + 1, 0), pt(0, i + 1, 1), pt(0, i, 1));
    quad(pt(n, i, 1), pt(n, i + 1, 1), pt(n, i + 1, 0), pt(n, i, 0));
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};
/* --- Süsler --- */
const kaktusG = merge([
    [cyl(0.8, 0.9, 8, 7), 0x4f7f4a, M(0, 4)],
    [ball(0.8, 7, 4), 0x4f7f4a, M(0, 8)],
    [cyl(0.5, 0.5, 2.4, 6), 0x5c8d52, M(1.5, 4, 0, 0, 0, Math.PI / 2)],
    [cyl(0.5, 0.5, 3, 6), 0x5c8d52, M(2.6, 5.3)],
    [cyl(0.5, 0.5, 2, 6), 0x5c8d52, M(-1.3, 5.2, 0, 0, 0, Math.PI / 2)],
    [cyl(0.5, 0.5, 2.4, 6), 0x5c8d52, M(-2.2, 6.2)],
  ]),
  caliG = merge([
    [new T.IcosahedronGeometry(1.7, 0), 0x8a9a4a, M(0, 0.9)],
    [new T.IcosahedronGeometry(1.2, 0), 0x76883f, M(1.6, 0.6, 0.7)],
  ]),
  kayaG = merge([
    [new T.DodecahedronGeometry(3.4), 0xb8623a, M(0, 1, 0, 0.3, 0.5, 0.2, 1, 0.75, 1)],
    [new T.DodecahedronGeometry(2), 0x9c4a2c, M(3.2, 0.5, 1.4, 1, 0.2, 0.4)],
  ]);
/* kanyonun içinde duran kaya sütunları: [z, genişliğe göre x, yarıçap, boy]. Çarpılır */
const SUTUN = [
  [-1350, 0.62, 9, 84],
  [-1700, -0.5, 10, 70],
  [-1905, 0.45, 12, 96],
  [-2230, -0.55, 13, 88],
  [-2440, 0.6, 9, 74],
  [-3010, 0.6, 9, 92],
  [-3620, 0.58, 10, 80],
  [-3800, -0.6, 9, 98],
  [-4180, 0.5, 11, 86],
  [-4420, -0.62, 14, 104],
];
const sutX = q => knYol(q[0]) + q[1] * knW(q[0]);
const sutunP = ([, , r, h]) => [
  ...[0, 1, 2, 3, 4].map(k => [
    cyl(r * [0.62, 0.55, 0.66, 0.8, 1.05][k], r * [0.55, 0.66, 0.8, 1.05, 1.5][k], h / 5 + 0.4, 8),
    KBANT[(k * 2 + 1) % 7],
    M(0, h * (0.9 - k * 0.2), 0, 0, k),
  ]),
  [new T.DodecahedronGeometry(r * 0.95), KBANT[3], M(0, h + r * 0.3, 0, 0.3, 1, 0, 1, 0.6, 1)],
];
/* kayaya oyulmuş evler */
const kayaEv = q => {
  const P = [];
  for (let k = 0; k < 7; k++) {
    const w = 8 + rnd(q, k, 31) * 6,
      h = 8 + rnd(q, k, 32) * 14,
      x = (k - 3) * 12;
    P.push([box(w, h, 9), k % 2 ? 0xe0b07c : 0xd09a66, M(x, h / 2)], [box(w + 0.8, 0.8, 9.8), 0x8a5a3c, M(x, h)]);
    for (let y = 4; y < h - 2; y += 6)
      P.push(
        [box(1.8, 2.6, 0.4), 0x3a2418, M(x - w * 0.2, y, 4.6)],
        [box(1.8, 2.6, 0.4), y > 9 ? 0xffd98a : 0x3a2418, M(x + w * 0.22, y, 4.6)],
      );
    if (k % 3 === 1) P.push([box(0.4, h + 3, 0.3), 0x6b4430, M(x + w * 0.5 + 0.8, h / 2 + 1, 5, -0.12)]);
  }
  return P;
};
const cadirP = [
    [cyl(4.6, 4.6, 12, 3), 0x8a8a5c, M(0, 2.3, 0, -Math.PI / 2, 0, 0, 1, 1, 0.9)],
    [box(5, 3.4, 0.3), 0x3d4230, M(0, 1.7, 6)],
  ],
  barakaP = [
    [box(13, 7, 20), 0xa8794f, M(0, 3.5)],
    [box(15, 0.8, 22), 0x6b4a33, M(0, 7.4, 0, 0, 0, 0.09)],
    [box(3, 4.6, 0.4), 0x3a2418, M(0, 2.3, 10.1)],
    [box(0.4, 2.4, 3), 0x2c3f4a, M(6.6, 4, 3)],
    [box(0.4, 2.4, 3), 0x2c3f4a, M(-6.6, 4, 3)],
  ],
  kuleP = [
    ...[
      [-3, -3],
      [3, -3],
      [-3, 3],
      [3, 3],
    ].map(([x, z]) => [box(0.8, 26, 0.8), 0x6b4430, M(x, 13, z)]),
    [box(9, 0.8, 9), 0x8a5a3c, M(0, 24)],
    [box(8, 4, 8), 0xa8794f, M(0, 27)],
    [box(8.3, 1.4, 8.3), 0x2c3f4a, M(0, 27.6)],
    [new T.ConeGeometry(7.4, 4, 4), 0x9b2230, M(0, 31, 0, 0, 0.785)],
  ],
  vincP = [
    [box(4, 46, 4), 0xe0a21b, M(0, 23)],
    [box(46, 3, 3), 0xe0a21b, M(12, 45)],
    [box(6, 5, 5), DARK, M(-9, 43)],
    [cyl(0.2, 0.2, 18, 5), DARK, M(28, 35)],
    [box(6, 5, 6), 0x7a4a34, M(28, 24)],
    [box(10, 2, 10), 0x5a5a55, M(0, 1)],
  ],
  kamyonP = [
    [box(4, 3.4, 3.4), 0xe0a21b, M(0, 3, -4.6)],
    [box(3.6, 1.4, 0.2), 0x23485c, M(0, 3.6, -6.4)],
    [box(5, 3, 8), 0x7a5a3a, M(0, 3.4, 1.6, 0.06)],
    [box(4.4, 1.4, 7), 0xc98f5c, M(0, 5, 1.6)],
    ...whl([-2, 2], [-4.2, 0, 3.8], 1.2, 1),
  ];
/* dev bacak: 15. görevdeki robotun parçası, burada ne olduğu söylenmez */
const bacakP = [
  [cyl(5, 6, 5, 12), 0x3d444c, M(0, 58, 0, 0, 0, Math.PI / 2, 1, 2.2, 1)],
  [box(9, 26, 9), 0x6d7780, M(0, 44, 2, 0.16)],
  [box(10, 5, 10), 0x9b2230, M(0, 50, 1, 0.16)],
  [cyl(4.4, 4.4, 13, 12), 0x3d444c, M(0, 30, 4, 0, 0, Math.PI / 2)],
  [box(7.4, 24, 7.4), 0x59636c, M(0, 17, 0.5, -0.26)],
  ...[-1, 1].map(s => [cyl(1.1, 1.1, 26, 8), 0xc9ccd0, M(s * 4.4, 22, 6.4, -0.1)]),
  [box(15, 5, 18), 0x3d444c, M(0, 2.6, -3)],
  ...[-5, 0, 5].map(x => [box(3.6, 3.4, 9), 0x6d7780, M(x, 1.8, -14, 0.12)]),
];
const knSus = () => {
  const L = []; /* [z, parçalar] */
  const e = (z, p) => L.push([z, p]),
    yer = (z, a) => knYol(z) + a * knW(z);
  for (const q of SUTUN) e(q[0], knKoy(sutunP(q), sutX(q), q[0], 0, 3));
  /* ağızdaki gözcü kuleleri */
  for (const s of [-1, 1]) e(-800, knKoy(kuleP, yer(-800, s * 0.66), -800));
  /* kaya evler */
  [-1270, -1610, -2380, -2920, -3290, -3340, -3400, -3560, -3890, -4060].forEach((z, i) => {
    for (const s of i % 3 ? [i % 2 ? 1 : -1] : [-1, 1])
      e(z, knKoy(kayaEv(i * 2 + s), yer(z, s * 0.93), z, (-s * Math.PI) / 2, 5));
  });
  /* maden kampı */
  for (const [a, dz, p, r] of [
    [-0.72, 60, barakaP, 0.3],
    [-0.82, 20, barakaP, 0],
    [-0.8, -30, barakaP, 0.1],
    [0.74, 75, barakaP, -0.4],
    [0.62, -88, barakaP, 0.9],
    [0.42, 40, vincP, 0.4],
    [-0.36, -70, vincP, 2.4],
    [0.3, 85, kamyonP, 0.6],
    [0.36, 8, kamyonP, 1.8],
    [-0.3, 20, kamyonP, 3],
    [-0.52, 92, kamyonP, 2.2],
    [0.62, 22, cadirP, 0.2],
    [0.7, 2, cadirP, 0.5],
    [0.8, -20, cadirP, 1],
    [-0.6, -62, cadirP, 0.7],
    [-0.44, 66, cadirP, 0.1],
    [-0.88, 84, kuleP, 0],
    [0.88, -56, kuleP, 0],
  ])
    e(KMAD, knKoy(p, yer(KMAD + dz, a), KMAD + dz, r));
  /* maden ağızları: ahşap çerçeve */
  for (const [z, s] of [
    [-1980, -1],
    [-2110, 1],
    [-1560, 1],
    [-2500, -1],
    [-3700, 1],
  ])
    e(
      z,
      knKoy(
        [
          [box(12, 13, 5), 0x1a1210, M(0, 6)],
          ...[-6.5, 6.5].map(x => [box(1.6, 14, 6.5), 0x7a4f30, M(x, 7)]),
          [box(16, 1.8, 7), 0x8a5a3c, M(0, 14)],
          ...[-1.4, 1.4].map(x => [box(0.4, 0.4, 30), 0x9aa1a5, M(x, 0.4, 15)]),
          [box(4, 3, 5), 0x5a5a55, M(0, 2.2, 18)],
          [box(3.4, 1, 4.4), 0xe0a21b, M(0, 3.9, 18)],
        ],
        yer(z, s * 0.98),
        z,
        (-s * Math.PI) / 2,
        5,
      ),
    );
  /* tünel lambaları */
  for (let z = -2630; z > -2795; z -= 27)
    for (const s of [-1, 1])
      e(
        z,
        knKoy(
          [
            [box(1.4, 3, 5), 0xfff0b0],
            [box(0.8, 4, 6), DARK, M(s, 0)],
          ],
          yer(z, s * 0.86),
          z,
          0,
          40,
        ),
      );
  /* fabrika avlusu */
  const f = (x, dz, p, r = 0, k = 1) => e(KFAB, knKoy(p, yer(KFAB, 0) + x, KFAB + dz, r, undefined, k));
  f(112, 72, bacakP, -0.5);
  f(148, 72, vincP, Math.PI, 1.75);
  f(-128, -100, barakaP, 0.4);
  f(-150, -60, barakaP, 0.1);
  f(-165, 10, barakaP, 0);
  f(150, -110, barakaP, -0.5);
  f(90, 145, kamyonP, 0.4);
  f(74, 132, kamyonP, 0.2);
  f(-92, 120, kamyonP, 2);
  f(-190, 70, kuleP);
  f(200, 20, kuleP);
  f(
    -100,
    30,
    [0, 1, 2].flatMap(k => [
      [cyl(1.6, 1.6, 74, 8), 0x9aa1a5, M(30, 9 + k * 4.4, k * 5 - 5, 0, 0, Math.PI / 2)],
      [cyl(6, 6, 15, 12), k % 2 ? 0xb8a890 : 0xa8987f, M(-10, 7.5, k * 15 - 15)],
      [cyl(6.2, 6.2, 1.6, 12), 0xe0a21b, M(-10, 12, k * 15 - 15)],
    ]),
  );
  return L;
};
const openKan = () => {
  const { X, H } = (kan = { ...knKur(), g: new T.Group(), parts: [] }),
    NC = 11,
    k = new T.Color(),
    sus = knSus();
  for (let q = 0; q < NC; q++) {
    const P = [],
      C = [],
      j0 = Math.floor(((KR - 1) * q) / NC),
      j1 = Math.floor(((KR - 1) * (q + 1)) / NC),
      part = new T.Group(),
      za = KZ0 - j0 * KDZ,
      zb = KZ0 - j1 * KDZ;
    for (let j = j0; j < j1; j++)
      for (let i = 0; i < KC - 1; i++) {
        const p = (jj, ii) => [X[jj * KC + ii], H[jj * KC + ii], KZ0 - jj * KDZ],
          a = p(j, i),
          b = p(j, i + 1),
          c = p(j + 1, i + 1),
          d = p(j + 1, i);
        if (Math.max(a[1], b[1], c[1], d[1]) < -7) continue;
        for (const t of [
          [a, b, d],
          [b, c, d],
        ]) {
          t.forEach(v => P.push(...v));
          const y = (t[0][1] + t[1][1] + t[2][1]) / 3,
            hi = Math.max(t[0][1], t[1][1], t[2][1]) - Math.min(t[0][1], t[1][1], t[2][1]),
            u = (t[0][0] - knYol(t[0][2])) / knW(t[0][2]);
          k.setHex(knRenk(y, hi > 13, t[0][2], u)).multiplyScalar(0.94 + rnd(i, j, t[2][0]) * 0.11);
          for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
        }
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    geo.computeVertexNormals();
    const ekle = G => {
      const m = new T.Mesh(G, matF);
      m.own = 1;
      part.add(m);
    };
    ekle(geo);
    const sp = sus.filter(([z]) => z <= za && z > zb).flatMap(s => s[1]);
    if (sp.length) ekle(merge(sp));
    for (const t of KEMER) if (t[0] <= za && t[0] > zb) ekle(kemerG(t));
    const l = [[], [], [], []];
    for (let n = 0; n < 330; n++) {
      const z = lerp(za, zb, rnd(n, q, 41)),
        s = rnd(n, q, 42) < 0.5 ? -1 : 1,
        r = rnd(n, q, 43),
        w = knW(z),
        ust = n % 5 === 0,
        x = knYol(z) + s * (ust ? w + 75 + r * 520 : w * (0.24 + r * 0.72));
      if (Math.abs(x) > KX - 60 || z > KZ0 - 90) continue;
      const h = knY(x, z);
      if (h < 4) continue;
      if (!ust && ((z < KFAB + 190 && r < 0.85) || (Math.abs(z - KMAD) < 110 && r > 0.1))) continue;
      const t = !ust && r < 0.2 ? 3 : n % 7 === 0 ? 2 : n % 3 ? 1 : 0;
      l[t].push(M(x, h - 0.3, z, 0, n, 0, (t === 2 ? 0.8 : 1) + rnd(n, q, 44) * (t === 2 ? 1.6 : 0.8)));
    }
    [kaktusG, caliG, kayaG, palmG].forEach((G, n) => {
      if (!l[n].length) return;
      const I = new T.InstancedMesh(G, matF, l[n].length);
      l[n].forEach((m, w) => I.setMatrixAt(w, m));
      I.frustumCulled = false;
      I.far = 1;
      part.add(I);
    });
    part.zm = (za + zb) / 2;
    kan.parts.push(part);
    kan.g.add(part);
  }
  scene.add(kan.g);
};
const kanyonW = {
  off: (i, j) => Math.abs(i) < 2 && j < 0 && j > -7,
  height: knY,
  open: openKan,
  close: () => {
    scene.remove(kan.g);
    kan.g.traverse(o => {
      if (o.isInstancedMesh) o.dispose();
      else if (o.geometry && o.own) o.geometry.dispose();
    });
    kan = null;
  },
  draw: () => {
    for (const q of kan.parts) {
      const d = Math.abs(q.zm - cam.position.z);
      q.visible = d < 2550;
      for (const c of q.children) if (c.far) c.visible = d < 900;
    }
  },
  map: (g, K) => {
    const X = x => (x - S.p.x) * K,
      Z = z => (z - S.p.z) * K;
    g.fillStyle = '#b9683e';
    g.fillRect(X(-KX), Z(KZ1), 2 * KX * K, (KZ0 - KZ1) * K);
    g.fillStyle = '#e8bb7c';
    g.beginPath();
    for (let z = KZ0; z > -5050; z -= 70) g.lineTo(X(knYol(z) - knW(z)), Z(z));
    for (let z = -5050; z < KZ0; z += 70) g.lineTo(X(knYol(z) + knW(z)), Z(z));
    g.fill();
  },
};

/* --- Hedefler --- */
const kopruG = L =>
  merge([
    [box(L * 2, 1.4, 11), 0x6b5a4a, M(0, 0)],
    ...[-5, 5].flatMap(z => [
      [box(L * 2, 1, 1), 0x8c3a2a, M(0, 8, z)],
      ...Array.from({ length: Math.round(L / 5) }, (_, k, n = Math.round(L / 5)) => [
        box(0.8, 11.6, 0.8),
        0x8c3a2a,
        M(-L + ((k + 0.5) * 2 * L) / n, 4, z, 0, 0, k % 2 ? 0.75 : -0.75),
      ]),
    ]),
    ...[-0.55, 0.55].flatMap(s => [
      [box(3, 66, 9), 0x7a4a34, M(s * L, -33)],
      [box(5, 3, 12), 0x5a3a2a, M(s * L, -2)],
    ]),
    [box(4, 3.4, 9), 0x59636c, M(-9, 2.6)],
    [box(4, 3.4, 9), 0x9b2230, M(6, 2.6)],
  ]);
const fabG = merge([
    [box(104, 34, 62), 0x8f8578, M(0, 17)],
    [box(106, 3, 64), 0x5a5049, M(0, 34)],
    ...[-40, -20, 0, 20, 40].flatMap(x => [
      [cyl(1, 1, 62, 3), 0x6f7a80, M(x, 39, 0, -Math.PI / 2, 0, 0, 11, 1, 8)],
      [box(8, 4, 60), 0xffd98a, M(x + 4, 38, 0, 0, 0, -0.7, 0.4)],
    ]),
    [box(40, 24, 1.2), 0x2a2522, M(0, 12, 31.4)],
    ...[-15, -5, 5, 15].map(x => [box(1.2, 24, 1.8), 0xe0a21b, M(x, 12, 31.6)]),
    [box(18, 11, 1.4), 0xff8a2a, M(-38, 8, 31.4)],
    [box(18, 11, 1.4), 0xff8a2a, M(38, 8, 31.4)],
    ...[-1, 1].flatMap(s => [-20, 0, 20].map(z => [box(1.2, 8, 12), 0x2c3f4a, M(s * 52.4, 20, z)])),
    ...[-34, 0, 34].flatMap(x => [
      [cyl(4.4, 6.4, 62, 12), 0xa8604a, M(x, 48, -40)],
      [cyl(4.9, 5, 5, 12), CREAM, M(x, 74, -40)],
      [cyl(5.4, 5.6, 5, 12), 0x9b2230, M(x, 62, -40)],
    ]),
    [box(30, 14, 22), 0x7b7468, M(66, 7, -14)],
    [box(24, 20, 20), 0x7b7468, M(-64, 10, 10)],
  ]),
  fabE = merge([
    [box(110, 1.4, 70), 0x2b2724, M(0, 0.8)],
    ...Array.from({ length: 15 }, (_, k) => [
      box(9 + rnd(k, 1, 51) * 12, 5 + rnd(k, 2, 51) * 12, 8),
      k % 3 ? 0x453c36 : 0x5a5049,
      M((rnd(k, 3, 51) - 0.5) * 96, 3, (rnd(k, 4, 51) - 0.5) * 56, rnd(k, 5, 51) - 0.5, k, 0.4),
    ]),
    ...[-50, -30, -10, 32, 50].map((x, k) => [
      box(2, 24 + (k % 3) * 8, 2),
      0x3a3430,
      M(x, 14, 29, 0, 0, (k % 3) * 0.12 - 0.1),
    ]),
    [cyl(5, 6.4, 24, 12), 0x7a4634, M(-34, 12, -40)],
    ...knBacakYat(),
  ]);
function knBacakYat() {
  const g = M(12, 9, 6, 0, 0.7, 1.32, 1.05);
  return bacakP.map(([G, c, m]) => [G, c, g.clone().multiply(m)]);
}
Object.assign(TY, {
  krad: {
    n: 'Gözcü radarı',
    hp: 120,
    r: 13,
    pt: 200,
    k: 1.6,
    y: 14,
    g: merge([
      [box(14, 7, 14), 0x8a7a66, M(0, 3.5)],
      [box(14.6, 1.2, 14.6), 0x9b2230, M(0, 7)],
      [cyl(1.4, 2, 9, 8), DARK, M(0, 11)],
    ]),
    tg: merge([
      [new T.SphereGeometry(10, 18, 6, 0, 6.283, 0, 1), 0xe6dfd0, M(0, 0, 9, -1.75)],
      [box(3, 5, 6), 0x4c5243, M(0, 0, 0)],
      [cyl(8.2, 8.2, 0.4, 18), 0xb3a994, M(0, -0.9, 3.9, -1.75)],
      [cyl(0.4, 0.4, 7, 5), 0xb3152e, M(0, -0.2, 7, 1.4)],
      [ball(1.1, 8, 6), 0xb3152e, M(0, 0.4, 10.4)],
    ]),
    ty: 17,
  },
  ksam: {
    n: 'Tepe rampası',
    hp: 90,
    r: 11,
    pt: 140,
    k: 1.5,
    y: 7,
    g: merge([
      [cyl(9, 10, 2, 10), 0x9b8b66, M(0, 1)],
      [box(5, 4, 8), 0x4c5243, M(0, 4)],
      ...[-3.4, 3.4].flatMap(x =>
        [0, 2.6].flatMap(y => [
          [cyl(1.1, 1.1, 11, 8), 0x7d8a62, M(x, 6.4 + y, -1, Math.PI / 2 + 0.35)],
          [new T.ConeGeometry(0.9, 2, 8), 0xb3152e, M(x, 8.6 + y, -7, -Math.PI / 2 + 0.35)],
        ]),
      ),
    ]),
  },
  mag: {
    n: 'Mağara topu',
    hp: 110,
    r: 11,
    pt: 160,
    k: 1.3,
    y: 8,
    g: merge([
      [new T.DodecahedronGeometry(12), 0x9c4a2c, M(0, 6, 9, 0.2, 0.4, 0, 1.25, 1, 0.8)],
      [box(15, 12, 3), 0x140e0c, M(0, 7, -0.4)],
      [box(18, 2.4, 6), 0xb8623a, M(0, 14, -1)],
      ...[-8.4, 8.4].map(x => [box(3, 14, 6), 0xb8623a, M(x, 7, -1, 0, 0, x * 0.01)]),
      [box(16, 3, 6), 0x8a7a66, M(0, 1.5, -3)],
    ]),
    tg: merge([
      [box(4.4, 3.6, 5), 0x4c5243, M(0, 0)],
      ...[-1, 1].flatMap(x => [
        [cyl(0.55, 0.6, 11, 8), DARK, M(x, 0.2, -7, Math.PI / 2)],
        [cyl(0.8, 0.8, 1.4, 8), 0x23262a, M(x, 0.2, -12.4, Math.PI / 2)],
      ]),
    ]),
    ty: 7,
  },
  kop: { n: 'Köprü', hp: 160, r: 14, pt: 150, k: 1.6, y: 0 },
  fab: { n: 'Gizli fabrika', hp: 950, r: 40, pt: 1500, k: 3, y: 20, main: true, g: fabG },
});
/* zemine göre hedef; tg varsa dönen üst parça */
const knTg = (t, x, z, yaw = 0, h = Math.max(0, knY(x, z))) => {
  const o = addTg(t, x, z),
    D = TY[t];
  o.yer = h;
  if (t === 'krad') o.goz = 9;
  o.p.y = h + (D.y === undefined ? 6 : D.y);
  o.m.position.y = h;
  o.m.rotation.y = o.yaw = yaw;
  if (D.tg) {
    o.tur = new T.Mesh(D.tg, matF);
    o.tur.position.y = D.ty;
    o.tur.rotation.order = 'YXZ';
    o.m.add(o.tur);
    o.onDie = q => {
      q.m.clear();
      q.m.geometry = ruinG;
      if (t === 'krad') radarBitti();
    };
  }
  return o;
};
const radarN = () => tgs.filter(o => o.t === 'krad' && alive(o)).length;
const radarBitti = () => {
  const n = radarN();
  KA.f = 0;
  S.hp = Math.min(J.hp, S.hp + J.hp * 0.2);
  setTimeout(
    () => KA && say(n ? `Radar sustu, ${n} radar kaldı` : 'Bütün radarlar sustu! Artık yüksekten uçabilirsin', 2.6),
    900,
  );
};
/* köprü: yola dik durur, vurulunca ikiye ayrılıp düşer */
const KOPY = 68;
const kopru = z => {
  const L = knW(z) + 26,
    yaw = Math.atan2(knYol(z - 5) - knYol(z + 5), 10),
    G = kopruG(L),
    o = knTg('kop', knYol(z), z, -yaw * 0.6, 0);
  o.m.geometry = G;
  o.m.position.y = o.p.y = KOPY;
  o.L2 = L;
  o.onDie = () => {
    o.m.visible = false;
    o.burn = -1;
    for (const s of [-1, 1]) {
      const m = new T.Mesh(kopYari(G, 0, 0, s), matF);
      m.position.copy(o.m.position);
      m.rotation.y = o.m.rotation.y;
      scene.add(m);
      KA.enk.push({ m, s, t: 0, v: 0 });
      blast(tmp.set(o.p.x + s * L * 0.5, KOPY - 10, z), 1.4);
    }
  };
  KA.geo.push(G);
};
/* geometrinin s yanında kalan üçgenleri */
function kopYari(g, ax, v, s) {
  const p = g.attributes.position.array,
    A = { position: [], normal: [], color: [] };
  for (let i = 0; i < p.length; i += 9)
    if ((p[i + ax] + p[i + 3 + ax] + p[i + 6 + ax]) / 3 > v === s > 0)
      for (const k in A) for (let q = 0; q < 9; q++) A[k].push(g.attributes[k].array[i + q]);
  const r = new T.BufferGeometry();
  for (const k in A) r.setAttribute(k, new T.Float32BufferAttribute(A[k], 3));
  KA.geo.push(r);
  return r;
}
/* --- Kurulum --- */
const KCP = [-640, -1880, -2990, -4230]; /* ölünce başlanan noktalar */
const knAsker = (n, z, a, R) => {
  for (let q = 0; q < n; q++) {
    const zz = z + R1(R),
      u = (a || (q % 2 ? 0.55 : -0.55)) + R1(0.5),
      x = knYol(zz) + u * knW(zz);
    men.push({
      x,
      y: ground(x, zz),
      z: zz,
      tx: x + R1(30),
      tz: zz + R1(30),
      rk: q % 5 === 0,
      st: 'run',
      yaw: 0,
      t: Math.random() * 9,
      gt: 1 + Math.random() * 2,
      bn: 0,
      sp: 13 + Math.random() * 4,
    });
  }
};
const kanyonStart = () => {
  KA = { f: 0, al: 0, an: 0, mt: 0, can: 3, cp: 0, enk: [], geo: [], heli: 2, dm: 0 };
  const yan = (t, z, s, b, yaw = (s * Math.PI) / 2) => knTg(t, knYol(z) + s * (knW(z) + b), z, yaw);
  /* radarlar ve tepe rampaları kanyonun iki kıyısında */
  for (const [z, s] of [
    [-1400, -1],
    [-2300, 1],
    [-3130, -1],
    [-4080, 1],
  ])
    yan('krad', z, s, 36);
  for (const [z, s] of [
    [-1760, 1],
    [-2480, -1],
    [-3480, 1],
    [-4500, -1],
  ])
    yan('ksam', z, s, 90);
  for (const [z, s] of [
    [-1080, 1],
    [-1620, -1],
    [-2560, 1],
    [-2870, -1],
    [-3420, -1],
    [-3950, 1],
  ])
    yan('mag', z, s, -6);
  for (const [z, s] of [
    [-1240, -1],
    [-1900, 1],
    [-2170, -1],
    [-3060, 1],
    [-3660, -1],
    [-4330, 1],
    [-4560, 1],
    [-4850, -1],
  ])
    yan('aa', z, s, 15);
  for (const z of [-1150, -1820, -3300, -3760]) kopru(z);
  /* maden kampı ve fabrika */
  const kc = (t, z, a, yaw = 0) => knTg(t, knYol(z) + a * knW(z), z, yaw);
  kc('fuel', KMAD - 35, 0.4);
  kc('hangar', KMAD + 30, -0.55, 0.3);
  const fx = knYol(KFAB);
  knTg('fab', fx, KFAB - 45);
  knTg('fuel', fx - 150, KFAB + 105);
  knTg('fuel', fx + 165, KFAB - 40);
  knTg('hangar', fx + 40, KFAB + 95, 0.5);
  knTg('aa', fx - 60, KFAB + 60);
  knTg('aa', fx + 70, KFAB - 120);
  knAsker(9, KMAD, 0.4, 130);
  knAsker(7, KMAD, -0.4, 130);
  knAsker(5, -3480, 0.5, 60);
  knAsker(14, KFAB + 80, 0, 90);
  for (const s of [-1, 1]) addHeli(knYol(KMAD) + s * 70, KMAD - 75 * s, s < 0 ? 0 : 1);
  say('Kanyona gir, alçaktan uç. Yükselirsen radar görür', 4);
};
/* --- Her adım --- */
const knEngel = (x, y, z) => {
  for (const k of KEMER)
    if (z < k[0] && z > k[1]) {
      const s = (x - knYol(z)) / (knW(z) * 1.1 + 36);
      if (Math.abs(s) < 1 && y > kemAlt(k, s) && y < k[3] - 14 * s * s) return true;
    }
  for (const q of SUTUN)
    if (Math.abs(z - q[0]) < q[2] && y < q[3] && Math.hypot(x - sutX(q), z - q[0]) < q[2] * 0.75) return true;
  return false;
};
const knCarp = () => {
  const { x, y, z } = S.p;
  for (const q of SUTUN) {
    const d = Math.hypot(x - sutX(q), z - q[0]);
    if (y < q[3] + 4 && d < q[2] * (y > q[3] * 0.4 ? 0.8 : 1.2) + 2) return 'Kaya sütununa çarptın';
  }
  for (const k of KEMER)
    if (z < k[0] && z > k[1]) {
      const s = (x - knYol(z)) / (knW(z) * 1.1 + 36);
      if (Math.abs(s) >= 1 || y < kemAlt(k, s) - 2 || y > k[3] - 14 * s * s + 2) continue;
      if (y > kemAlt(k, s) + 9) return 'Kaya kemere çarptın';
      /* tavana alttan sürtünce ölmez, aşağı itilir */
      S.p.y = kemAlt(k, s) - 2.5;
      S.pit = Math.min(S.pit, -0.12);
      if (S.t > (KA.sur || 0)) {
        KA.sur = S.t + 0.6;
        hurtMe(20);
        burst(S.p, 10, [0xffc53d, 0xffffff], 40);
        noise(0.3, 700, 0.3);
        say('Tavana sürttün, alçal', 1);
      }
    }
  for (const o of tgs)
    if (o.t === 'kop' && alive(o) && Math.abs(z - o.p.z) < 60) {
      const c = Math.cos(o.m.rotation.y),
        s = Math.sin(o.m.rotation.y),
        dx = x - o.p.x,
        dz = z - o.p.z,
        a = dx * c - dz * s,
        b = dx * s + dz * c;
      if (Math.abs(b) < 7 && Math.abs(a) < o.L2 && y > KOPY - 3 && y < KOPY + 10) return 'Köprüye çarptın';
      if (Math.abs(b) < 5.5 && y < KOPY && Math.abs(Math.abs(a) - o.L2 * 0.55) < 3) return 'Köprü ayağına çarptın';
    }
  return '';
};
const radarStep = dt => {
  let d = 1e9;
  for (const o of tgs)
    if (o.t === 'krad' && alive(o)) {
      const u = Math.hypot(o.p.x - S.p.x, o.p.z - S.p.z);
      /* arada kaya varsa radar göremez */
      if (u < Math.min(d, RMEN) && S.p.y > TAVAN && gorur(o)) d = u;
    }
  const gor = d < RMEN && S.p.y > TAVAN && !S.dead,
    st = J.stl || 1;
  KA.f = clamp(KA.f + dt * (gor ? 0.34 * st * st : -0.4), 0, 1);
  if (gor && KA.al <= 0 && (KA.bp = (KA.bp || 0) - dt) <= 0) {
    KA.bp = 0.75 - KA.f * 0.45;
    tone(720 + KA.f * 300, 0.07, 0, 'sine', 0.06);
  }
  if (KA.f >= 1 && KA.al <= 0) {
    KA.al = 7;
    KA.mt = 0.6;
    KA.an++;
    say('Radara yakalandın! Alçal!', 2.2);
    for (let q = 0; q < 4; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
    if (KA.an % 2 && KA.an < 4)
      for (const s of [-1, 1]) addFoe(clamp(S.p.x + s * 260, -900, 900), S.p.z - 700, Math.PI, false);
  }
  if (KA.al > 0) {
    KA.al -= dt;
    KA.f = Math.max(0, KA.al / 7);
    /* alarmda yakın radarın çevresinden güdümlü füze gelir */
    if (gor && (KA.mt -= dt) <= 0 && missiles.filter(m => m.tg === S).length < 2) {
      KA.mt = 2.2;
      const o = tgs
        .filter(q => (q.t === 'krad' || q.t === 'ksam') && alive(q) && gorur(q))
        .sort((a, b) => a.p.distanceTo(S.p) - b.p.distanceTo(S.p))[0];
      tmp.copy(S.p).sub(o.p).normalize();
      tmp.y += 0.6;
      launch(t3.copy(o.p).setY(o.p.y + 10), tmp, false, S, ED);
      noise(0.7, 700, 0.15);
    }
  }
  const v = KA.f > 0.02;
  $('boss').hidden = !v;
  if (v) {
    $('boss').className = 'radar';
    $('bosN').textContent =
      KA.al > 0 ? 'YAKALANDIN! ALÇAL' : gor ? 'Radar seni arıyor, alçal' : 'Radar seni kaybediyor';
    $('bosB').style.width = KA.f * 100 + '%';
  }
};
const kanyonStep = dt => {
  for (const c of KCP)
    if (S.p.z < c && c < KA.cp && !S.dead) {
      /* yeni bölüme girince biraz can */
      if (KA.cp) S.hp = Math.min(J.hp, S.hp + J.hp * 0.25);
      KA.cp = c;
    }
  if (!S.alert && S.p.z < KMAD + 620 && S.p.z > KZ1) S.alert = true;
  if (KA.heli && S.p.z < KFAB + 700 && !S.dead) {
    const fx = knYol(KFAB);
    for (const s of [-1, 1]) addHeli(fx + s * 105, KFAB + 40 - s * 70, s < 0 ? 0 : 1);
    KA.heli = 0;
    say('Gizli fabrika tam karşında!', 2.4);
  }
  if (!S.dead) {
    const c = knCarp();
    if (c) crash(false, c);
  }
  radarStep(dt);
  for (const o of tgs) {
    if (!alive(o)) continue;
    if (o.t === 'krad') o.tur.rotation.y += dt * 1.1;
    else if (o.t === 'mag') {
      tmp.copy(S.p).sub(o.p);
      const d = tmp.length(),
        w = clamp(wrap(Math.atan2(-tmp.x, -tmp.z) - o.yaw), -1.1, 1.1);
      o.tur.rotation.y = lerp(o.tur.rotation.y, w, Math.min(1, dt * 3));
      o.tur.rotation.x = clamp(Math.asin(clamp(tmp.y / d, -1, 1)), -0.15, 0.8);
      if (!S.dead && Math.abs(wrap(Math.atan2(-tmp.x, -tmp.z) - o.yaw)) < 1.25)
        burstFire(o, dt, { R: 430, n: 4, rel: 2.4, sp: 300, spr: 0.1, dmg: 5 }, t3.copy(o.p).clone());
    } else if (o.t === 'ksam') {
      const d = o.p.distanceTo(S.p);
      o.m.rotation.y = Math.atan2(o.p.x - S.p.x, o.p.z - S.p.z);
      if (
        S.p.y > TAVAN &&
        d < 620 * (J.stl || 1) &&
        gorur(o) &&
        !S.dead &&
        (o.mt -= dt) <= 0 &&
        !missiles.some(m => m.tg === S)
      ) {
        o.mt = 11;
        tmp.copy(S.p).sub(o.p).normalize();
        tmp.y += 0.4;
        launch(t3.copy(o.p).setY(o.p.y + 6), tmp, false, S, ED);
        noise(0.7, 700, 0.15);
      }
    } else if (o.t === 'fab' && (KA.dm -= dt) <= 0 && o.p.distanceTo(S.p) < 1500) {
      KA.dm = 0.22;
      const k = (Math.random() * 3) | 0;
      puff(o.p.x + (k - 1) * 34, 84, o.p.z - 40, 0x6a5f5a, 7, 4, R1(3) + 4, 9, R1(3), 5, 0, 0.55);
    }
  }
  for (const e of KA.enk) {
    e.t += dt;
    if (e.m.position.y < -4) continue;
    e.v += 26 * dt;
    e.m.position.y -= e.v * dt;
    e.m.rotation.z += e.s * dt * 0.32;
    if (e.m.position.y < 14 && !e.b) {
      e.b = 1;
      boom(false, 0.3);
    }
    if (e.m.position.y <= -4) e.m.visible = e.t < 60;
  }
  starStep(dt);
};
const fabBitti = o => {
  o.m.geometry = fabE;
  o.burn = 60;
  nuke(o.p, 0.85);
  say('Fabrika havaya uçtu! Uzaklaş', 2.6);
  setTimeout(
    () => KA && S.mode === 'fly' && !S.dead && say('Enkazda dev bir metal bacak var… Bunu neye yapıyorlardı?', 4),
    5200,
  );
};
TY.fab.onDie = fabBitti;
MIS.kanyon = {
  n: 'Kanyon Baskını',
  first: 180000,
  again: 70000,
  third: 180000,
  g: [
    '1 yıldız: dört gözcü radarını yok et',
    '1 yıldız: gizli fabrikayı havaya uçur',
    '1 yıldız: kanyondaki herkesi ve her şeyi yok et',
  ],
  h: 'Dar kanyonda alçak uçuş:',
  e: [
    '350 metrenin üstünde radar seni görür, füze ve uçak yollar. Kayaların arkasına saklan',
    'Mağara topları, tepe rampaları, uçaksavarlar',
    'Tünel, kaya kemerleri ve 4 köprü: altından geç',
    '3 canın var, çarpınca son geçtiğin yerden devam edersin',
  ],
  kart: ['krad', 'mag', 'ksam', 'fab', 'heli', 'asker', 'roketci', 'aa'],
  kn: 4,
  world: kanyonW,
  start: kanyonStart,
  step: kanyonStep,
  count: () => (radarN() ? 0 : 1) + (tgs.some(o => o.main && alive(o)) ? 0 : 1) + (enemyLeft() ? 0 : 1),
  starTxt: n =>
    ['', '1 yıldız! Can yenilendi', '2 yıldız! 3. için kanyondaki herkesi yok et', '3 yıldız! Kanyon temizlendi'][n],
  left: () => troops() + KA.heli + tgs.filter(alive).length,
  retry: () => {
    if (--KA.can < 1) return false;
    clearShots();
    const z = KA.cp || -300;
    S.dead = 0;
    S.hp = J.hp;
    S.ground = false;
    S.air = 7;
    S.v = (J.min + J.max) / 2;
    S.gas = 0.4;
    S.pit = S.bank = 0;
    S.p.set(KA.cp ? knYol(z) : 0, KA.cp ? 62 : 110, z);
    S.yaw = Math.atan2(knYol(z) - knYol(z - 60), 60);
    S.fla = 3;
    KA.f = KA.al = 0;
    plane.visible = true;
    snap = true;
    stream(true);
    say(KA.can > 1 ? `${KA.can} canın kaldı` : 'Son canın, dikkat!', 2.2);
    return true;
  },
  clear: () => {
    for (const e of KA.enk) scene.remove(e.m);
    for (const g of KA.geo) g.dispose();
    KA = null;
    $('boss').hidden = true;
    $('boss').className = '';
  },
  goal: () => `Radar ${radarN()}, düşman ${enemyLeft()}, can ${KA.can}`,
  result: () => `${S.hits} hedef, ${S.men} asker, ${S.kills} hava aracı vurdun.`,
  manTurn: m => {
    const c = knYol(m.tz),
      w = knW(m.tz) * 0.85;
    m.tx = clamp(m.tx, c - w, c + w);
  },
  engel: knEngel,
  hurt: 0.34,
  reload: 1.8,
  aaDmg: 3,
  rough: true,
};
