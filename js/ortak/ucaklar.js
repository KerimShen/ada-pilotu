/* Uçak modelleri (burun -Z yönünde), JETS listesi ve oyuncunun uçağı. */
const RED = 0xd3301f,
  CREAM = 0xfff1d8,
  DARK = 0x24323a;
const lathe = (pts, col, m = M()) => [
  new T.LatheGeometry(
    pts.map(p => new T.Vector2(p[0], p[1])),
    16,
  ),
  col,
  m.clone().multiply(M(0, 0, 0, -Math.PI / 2)),
];
const slab = (pts, d) => {
  const s = new T.Shape();
  pts.forEach((p, i) => (i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])));
  return new T.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelSize: 0.05,
    bevelThickness: 0.05,
    bevelSegments: 1,
  });
};
/* yatay yüzey: [açıklık, ileri] noktaları, iki yana aynalanır */
const pair = (pts, col, y, d = 0.1, tilt = 0) =>
  [1, -1].map(s => [
    slab(
      pts.map(p => [p[0] * s, p[1]]),
      d,
    ),
    col,
    M(0, y, 0, -Math.PI / 2, s * tilt),
  ]);
const fin = (pts, col, x, y, lean = 0) => [
  slab(
    pts.map(p => [p[0], p[1]]),
    0.1,
  ),
  col,
  M(x + 0.05, y, 0, 0, -Math.PI / 2, 0).premultiply(M(x, y, 0, 0, 0, lean).multiply(M(-x, -y, 0))),
];
const canopy = (z, y, s = 1) => [
  [ball(0.6), 0x23485c, M(0, y, z, 0, 0, 0, 0.8 * s, 0.8 * s, 2.3 * s)],
  [ball(0.5), 0x8fc6d4, M(-0.1, y + 0.12, z - 0.15, 0, 0, 0, 0.6 * s, 0.72 * s, 1.9 * s)],
];
const rack = (xs, y, z, c) =>
  xs.flatMap(x =>
    [1, -1].flatMap(s => [
      [cyl(0.13, 0.13, 2.3, 8), CREAM, M(s * x, y, z, Math.PI / 2)],
      [new T.ConeGeometry(0.13, 0.5, 8), c, M(s * x, y, z - 1.4, -Math.PI / 2)],
      [box(0.6, 0.04, 0.4), DARK, M(s * x, y, z + 1)],
      [box(0.04, 0.6, 0.4), DARK, M(s * x, y, z + 1)],
    ]),
  );
const legs = [
  [0, -3],
  [1.2, 1.2],
  [-1.2, 1.2],
].flatMap(([x, z]) => [
  [cyl(0.07, 0.07, 1.1, 6), 0xd9d2c4, M(x, -0.85, z)],
  [cyl(0.3, 0.3, 0.24, 12), DARK, M(x, -1.33, z, 0, 0, Math.PI / 2)],
]);
const phong = new T.MeshPhongMaterial({ vertexColors: true, shininess: 45, specular: 0x554433, side: T.DoubleSide });
const falcon = (a, b, c) =>
  merge([
    lathe(
      [
        [0.02, -5.2],
        [0.62, -5],
        [0.78, -3],
        [0.85, 0],
        [0.7, 2.4],
        [0.38, 4.6],
        [0, 6.2],
      ],
      a,
    ),
    lathe(
      [
        [0.4, 4.5],
        [0.16, 5.7],
        [0, 6.25],
      ],
      c,
    ),
    [cyl(0.62, 0.55, 0.7, 14), DARK, M(0, 0, 5.3, Math.PI / 2)],
    [box(1.1, 0.75, 3.4), b, M(0, -0.62, -0.2)],
    [box(0.9, 0.5, 0.1), DARK, M(0, -0.62, -1.92)],
    ...canopy(-2.3, 0.62),
    ...pair(
      [
        [0.5, 1.7],
        [4.6, -1.3],
        [4.6, -2.5],
        [0.5, -2.9],
      ],
      a,
      -0.05,
    ),
    ...pair(
      [
        [3.9, -0.8],
        [4.7, -1.35],
        [4.7, -2.55],
        [3.9, -2.6],
      ],
      c,
      -0.06,
      0.13,
    ),
    ...pair(
      [
        [0.4, -3.6],
        [2.4, -4.6],
        [2.4, -5.4],
        [0.4, -5.2],
      ],
      a,
      -0.05,
    ),
    fin(
      [
        [2.2, 0],
        [5.2, 0],
        [5.5, 2.5],
        [4.6, 2.5],
      ],
      a,
      0,
      0.6,
    ),
    fin(
      [
        [4.28, 2],
        [5.48, 2],
        [5.55, 2.55],
        [4.6, 2.55],
      ],
      c,
      0,
      0.6,
    ),
    ...rack([4.7], -0.05, 1.7, c),
  ]);
const eagle = (a, b, c) =>
  merge([
    lathe(
      [
        [0.02, -4],
        [0.7, -3.5],
        [0.85, -1],
        [0.8, 1.8],
        [0.42, 4.8],
        [0, 6.8],
      ],
      a,
    ),
    lathe(
      [
        [0.42, 4.8],
        [0.18, 6.2],
        [0, 6.85],
      ],
      b,
    ),
    ...[1, -1].flatMap(s => [
      [box(1.05, 1.05, 6.4), a, M(s * 0.95, -0.18, 1.5)],
      [box(0.85, 0.8, 0.1), DARK, M(s * 0.95, -0.18, -1.74)],
      [cyl(0.5, 0.44, 0.8, 12), DARK, M(s * 0.75, -0.15, 5, Math.PI / 2)],
    ]),
    ...canopy(-2.6, 0.68, 1.05),
    ...pair(
      [
        [1, 1.8],
        [5.4, -2.3],
        [5.4, -3.2],
        [1, -3.9],
      ],
      a,
      -0.1,
      0.12,
    ),
    ...pair(
      [
        [4.5, -1.35],
        [5.5, -2.3],
        [5.5, -3.25],
        [4.5, -3.35],
      ],
      c,
      -0.11,
      0.15,
    ),
    ...pair(
      [
        [0.7, 3.4],
        [2.3, 2.3],
        [2.3, 1.8],
        [0.7, 2.1],
      ],
      b,
      0.15,
      0.08,
    ),
    ...[1, -1].flatMap(s => [
      fin(
        [
          [2.4, 0],
          [5.2, 0],
          [5.6, 2.3],
          [4.8, 2.3],
        ],
        a,
        s * 1.3,
        0.3,
        -s * 0.25,
      ),
      fin(
        [
          [4.4, 1.75],
          [5.52, 1.75],
          [5.65, 2.35],
          [4.8, 2.35],
        ],
        c,
        s * 1.3,
        0.3,
        -s * 0.25,
      ),
    ]),
    ...rack([2.4, 3.7], -0.35, 1.2, c),
  ]);
const storm = (a, b, c) =>
  merge([
    lathe(
      [
        [0.02, -5.2],
        [0.35, -4.8],
        [0.78, -1.5],
        [0.9, 1.5],
        [0.75, 3.6],
        [0.3, 4.7],
        [0, 4.8],
      ],
      a,
    ),
    lathe(
      [
        [0.5, 4.3],
        [0.28, 4.75],
        [0, 4.85],
      ],
      DARK,
    ),
    [cyl(0.13, 0.13, 1.6, 8), DARK, M(0, -0.35, -5, Math.PI / 2)],
    ...canopy(-2.7, 0.6),
    ...pair(
      [
        [0.5, 1.2],
        [5.6, 0.7],
        [5.6, -0.5],
        [0.5, -1.2],
      ],
      a,
      -0.35,
      0.16,
      -0.05,
    ),
    ...pair(
      [
        [4.8, 0.8],
        [5.7, 0.72],
        [5.7, -0.52],
        [4.8, -0.65],
      ],
      c,
      -0.36,
      0.2,
      -0.05,
    ),
    ...pair(
      [
        [0, -4],
        [2.4, -4.1],
        [2.4, -5.1],
        [0, -5.1],
      ],
      b,
      0.1,
    ),
    ...[1, -1].flatMap(s => [
      [cyl(0.62, 0.5, 2.4, 14), b, M(s * 1.15, 0.95, 2.5, -Math.PI / 2)],
      [cyl(0.5, 0.5, 0.1, 14), DARK, M(s * 1.15, 0.95, 1.28, Math.PI / 2)],
      [cyl(0.4, 0.34, 0.3, 12), DARK, M(s * 1.15, 0.95, 3.8, Math.PI / 2)],
      fin(
        [
          [3.9, -0.4],
          [5.1, -0.4],
          [5.2, 1.7],
          [4.4, 1.7],
        ],
        a,
        s * 2.4,
        0.15,
      ),
    ]),
    ...rack([1.7, 2.7, 3.7], -0.75, 0, c),
  ]);
const bomber = (a, b, c) =>
  merge([
    lathe(
      [
        [0.02, -7.6],
        [0.7, -7.1],
        [1.1, -5.6],
        [1.15, 3],
        [0.7, 6.4],
        [0.15, 8.4],
        [0, 8.4],
      ],
      a,
    ),
    lathe(
      [
        [1.17, -2],
        [1.17, -1.3],
      ],
      c,
    ),
    [box(1.5, 0.35, 0.7), 0x23485c, M(0, 0.72, -6.3, 0.35)],
    ...[1, -1].map(s => [box(0.1, 0.35, 1.1), 0x23485c, M(s * 0.93, 0.5, -5.9)]),
    [ball(0.55), 0x8fc6d4, M(0, -0.55, -6.9)],
    ...pair(
      [
        [0.6, 3.2],
        [9.3, -2.4],
        [9.3, -3.6],
        [0.6, -1.8],
      ],
      a,
      0.35,
      0.18,
      0.05,
    ),
    ...pair(
      [
        [8.1, -1.7],
        [9.4, -2.45],
        [9.4, -3.65],
        [8.1, -3.35],
      ],
      c,
      0.35,
      0.22,
      0.05,
    ),
    ...pair(
      [
        [0.2, -5.3],
        [3.6, -7.2],
        [3.6, -8],
        [0.2, -7.6],
      ],
      b,
      0.35,
    ),
    fin(
      [
        [4.8, 0],
        [7.9, 0],
        [8.6, 3.3],
        [7.4, 3.3],
      ],
      a,
      0,
      0.6,
    ),
    fin(
      [
        [7.15, 2.65],
        [8.45, 2.65],
        [8.65, 3.35],
        [7.4, 3.35],
      ],
      c,
      0,
      0.6,
    ),
    ...[1, -1].flatMap(s =>
      [3.2, 6].flatMap((x, i) => [
        [cyl(0.62, 0.5, 3.2, 14), b, M(s * x, -0.75, 0.9 + i * 1.5, -Math.PI / 2)],
        [cyl(0.52, 0.52, 0.1, 14), DARK, M(s * x, -0.75, -0.72 + i * 1.5, Math.PI / 2)],
        [cyl(0.4, 0.34, 0.3, 12), DARK, M(s * x, -0.75, 2.6 + i * 1.5, Math.PI / 2)],
        [box(0.14, 0.8, 1.6), a, M(s * x, -0.1, 0.8 + i * 1.5)],
      ]),
    ),
    [box(1.2, 0.1, 5), b, M(0, -1.12, -0.5)],
  ]);
const ghost = (a, b, c) =>
  merge([
    ...pair(
      [
        [0, 5.4],
        [9.4, -2.2],
        [8.7, -3.5],
        [5.4, -1.3],
        [3.1, -3.3],
        [1.3, -2],
        [0, -3],
      ],
      a,
      -0.25,
      0.42,
    ),
    ...pair(
      [
        [8.3, -1.35],
        [9.5, -2.2],
        [8.75, -3.55],
        [7.9, -2.98],
      ],
      c,
      -0.24,
      0.46,
    ),
    [ball(1, 16, 10), a, M(0, 0.22, -1.4, 0, 0, 0, 1.5, 0.75, 3.7)],
    ...canopy(-2.9, 0.62, 0.95),
    ...[1, -1].flatMap(s => [
      [ball(1, 12, 8), b, M(s * 1.7, 0.22, -0.2, 0, 0, 0, 0.75, 0.5, 2.5)],
      [box(1, 0.35, 0.1), DARK, M(s * 1.7, 0.42, -2.1, -0.4)],
      [box(1.1, 0.2, 0.5), DARK, M(s * 1.6, 0.28, 2.2)],
    ]),
    [box(1.4, 0.1, 4), b, M(0, -0.34, -0.4)],
  ]);
/* Hayalet: köşeli gövdeli, çift eğik kuyruklu görünmez avcı */
const raptor = (a, b, c) =>
  merge([
    [new T.ConeGeometry(1.25, 5.4, 4), a, M(0, 0.05, -4.4, -Math.PI / 2, Math.PI / 4, 0, 1, 1, 0.55)],
    [box(1.8, 0.95, 6), a, M(0, 0.05, 0.6)],
    ...[1, -1].flatMap(s => [
      [box(1.3, 0.95, 7), b, M(s * 1.35, -0.12, 1.6)],
      [box(1.1, 0.75, 0.12), DARK, M(s * 1.4, -0.12, -1.95, 0, s * 0.35)],
      [box(1.05, 0.5, 0.7), DARK, M(s * 1.05, 0, 5.2)],
      [box(0.7, 0.28, 0.16), 0xffa53d, M(s * 1.05, 0, 5.5)],
    ]),
    ...canopy(-2.1, 0.6, 1),
    ...pair(
      [
        [0.8, 3.4],
        [1.9, 1.7],
        [5.7, -2.3],
        [5.5, -3],
        [3.4, -3.3],
        [1.4, -4],
      ],
      a,
      0,
      0.14,
      -0.02,
    ),
    ...pair(
      [
        [4.6, -1.25],
        [5.8, -2.35],
        [5.55, -3.05],
        [4.5, -3.2],
      ],
      c,
      -0.02,
      0.18,
      -0.02,
    ),
    ...pair(
      [
        [1.1, -3.7],
        [3.4, -5],
        [3.1, -5.9],
        [1.2, -5.5],
      ],
      b,
      0,
      0.12,
    ),
    ...[1, -1].flatMap(s => [
      fin(
        [
          [2.3, 0],
          [4.9, 0],
          [5.5, 2.3],
          [4.4, 2.3],
        ],
        a,
        s * 1.6,
        0.2,
        -s * 0.5,
      ),
      fin(
        [
          [4.02, 1.75],
          [5.38, 1.75],
          [5.54, 2.35],
          [4.4, 2.35],
        ],
        c,
        s * 1.6,
        0.2,
        -s * 0.5,
      ),
    ]),
  ]);
const wingP = (a, b) => [
  [a, 1],
  [b - 0.5, 0.62],
  [b, 0.2],
  [b, -0.35],
  [b - 0.4, -0.62],
  [a, -0.85],
];
const propG = merge([
  lathe(
    [
      [0.05, -4.6],
      [0.24, -4.2],
      [0.5, -2.4],
      [0.82, -0.4],
      [0.92, 0.8],
    ],
    RED,
  ),
  lathe(
    [
      [0.92, 0.8],
      [0.93, 1.25],
    ],
    CREAM,
  ),
  lathe(
    [
      [0.93, 1.25],
      [0.9, 2.3],
      [0.72, 2.75],
      [0.3, 2.9],
      [0, 2.9],
    ],
    RED,
  ),
  [ball(0.32), CREAM, M(0, 0, -3, 0, 0, 0, 1, 1, 1.5)],
  ...canopy(-0.1, 0.72, 0.9),
  ...pair(wingP(0.5, 4), CREAM, -0.32, 0.14, -0.07),
  ...pair(wingP(4, 5.3), RED, -0.32, 0.14, -0.07),
  ...pair(
    [
      [0.1, -3.2],
      [1.9, -3.5],
      [1.9, -4.2],
      [0.1, -4.5],
    ],
    RED,
    0.12,
  ),
  fin(
    [
      [2.95, 0],
      [4.5, 0],
      [4.65, 1.7],
      [4.1, 1.85],
    ],
    CREAM,
    0,
    0.18,
  ),
  ...rack([1.9, 2.9], -0.6, -0.3, RED),
]);
const JETS = [
  {
    id: 'sahin',
    cost: 0,
    n: 'Şahin',
    d: 'Çevik avcı',
    gun: '20 mm seri top',
    mis: 'ısı güdümlü füze',
    min: 36,
    max: 100,
    turn: 1.22,
    hp: 100,
    rate: 0.07,
    dmg: 7,
    spr: 0.007,
    mc: 4,
    rel: 5,
    md: 80,
    ms: 200,
    mt: 2.6,
    blast: 14,
    range: 620,
    lock: 0.7,
    g: falcon(0x8fa3ad, 0x6f8591, RED),
    fl: [[0, 0, 5.6]],
    st: [0.8, 1, 0.6],
  },
  {
    id: 'kartal',
    cost: 90000,
    n: 'Kartal',
    d: 'Hızlı önleyici',
    gun: '27 mm top',
    mis: 'uzun menzilli radar füzesi',
    min: 38,
    max: 116,
    turn: 1,
    hp: 120,
    rate: 0.1,
    dmg: 10,
    spr: 0.008,
    mc: 6,
    rel: 6,
    md: 75,
    ms: 240,
    mt: 2.1,
    blast: 14,
    range: 1000,
    lock: 1.1,
    g: eagle(0x2f5573, 0x23425b, 0xffc53d),
    fl: [
      [0.75, -0.15, 5.4],
      [-0.75, -0.15, 5.4],
    ],
    st: [1, 0.75, 0.75],
  },
  {
    id: 'firtina',
    cost: 75000,
    n: 'Fırtına',
    d: 'Ağır taarruz',
    gun: '30 mm ağır top',
    mis: 'üs delici füze',
    min: 32,
    max: 84,
    turn: 0.95,
    hp: 190,
    rate: 0.15,
    dmg: 24,
    spr: 0.011,
    mc: 6,
    rel: 5,
    md: 150,
    ms: 170,
    mt: 1.7,
    blast: 42,
    range: 800,
    lock: 0.8,
    g: storm(0x74805c, 0x5a6549, 0xff7a1a),
    fl: [
      [1.15, 0.95, 4],
      [-1.15, 0.95, 4],
    ],
    st: [0.55, 0.65, 0.8],
  },
  {
    id: 'akbaba',
    cost: 250000,
    n: 'Akbaba',
    d: 'Ağır bombacı',
    gun: '20 mm burun topu',
    mis: 'savunma füzesi',
    min: 33,
    max: 80,
    turn: 0.78,
    hp: 320,
    rate: 0.09,
    dmg: 8,
    spr: 0.01,
    mc: 2,
    rel: 8,
    md: 75,
    ms: 200,
    mt: 2.2,
    blast: 14,
    range: 620,
    lock: 0.8,
    g: bomber(0x66757d, 0x4d5a62, RED),
    big: 1.55,
    bomb: 1.4,
    fl: [
      [3.2, -0.75, 3],
      [-3.2, -0.75, 3],
    ],
    st: [0.5, 0.45, 1],
  },
  {
    id: 'golge',
    cost: 800000,
    n: 'Gölge',
    d: 'Hayalet bombacı',
    gun: '25 mm top',
    mis: 'radar füzesi',
    min: 36,
    max: 102,
    turn: 0.95,
    hp: 220,
    rate: 0.09,
    dmg: 9,
    spr: 0.008,
    mc: 4,
    rel: 6,
    md: 80,
    ms: 230,
    mt: 2.2,
    blast: 14,
    range: 850,
    lock: 0.8,
    g: ghost(0x343b43, 0x22282e, 0xb3152e),
    big: 1.45,
    bomb: 1,
    stl: 0.6,
    fl: [
      [1.6, 0.3, 2.6],
      [-1.6, 0.3, 2.6],
    ],
    st: [0.85, 0.7, 0.85],
  },
  {
    id: 'hayalet',
    cost: 2000000,
    n: 'Hayalet',
    d: 'Görünmez avcı',
    gun: '20 mm sessiz top',
    mis: 'gizli füze',
    min: 34,
    max: 112,
    turn: 1.18,
    hp: 140,
    rate: 0.07,
    dmg: 9,
    spr: 0.006,
    mc: 6,
    rel: 5,
    md: 90,
    ms: 230,
    mt: 2.7,
    blast: 16,
    range: 850,
    lock: 0.6,
    g: raptor(0x59656f, 0x424d57, 0x7b61c9),
    stl: 0.45,
    fl: [
      [1.05, 0, 5.6],
      [-1.05, 0, 5.6],
    ],
    st: [0.95, 0.95, 0.65],
  },
  /* herkeste var, eski günlerin hatırası */
  {
    id: 'kirmizi',
    cost: 0,
    n: 'Kırmızı',
    d: 'Pervaneli klasik',
    gun: 'çift makineli tüfek',
    mis: 'güdümsüz roket',
    min: 27,
    max: 70,
    turn: 1.05,
    hp: 110,
    rate: 0.08,
    dmg: 6,
    spr: 0.012,
    mc: 10,
    rel: 2.2,
    md: 60,
    ms: 230,
    mt: 0,
    blast: 20,
    range: 450,
    lock: 0.5,
    g: propG,
    prop: true,
    fl: [],
    st: [0.4, 0.85, 0.5],
  },
  {
    /* satılmaz: son görevi bitirenin ödülü */
    id: 'altin',
    odul: true,
    cost: Infinity,
    n: 'Altın Efsane',
    d: 'Final ödülü',
    gun: '30 mm altın top',
    mis: 'efsane füze',
    min: 34,
    max: 124,
    turn: 1.3,
    hp: 340,
    rate: 0.06,
    dmg: 15,
    spr: 0.005,
    mc: 10,
    rel: 3,
    md: 150,
    ms: 260,
    mt: 3,
    blast: 42,
    range: 1100,
    lock: 0.35,
    g: raptor(0xf6c445, 0xc48a17, 0xfff6dc),
    bomb: 1.4,
    stl: 0.45,
    fl: [
      [1.05, 0, 5.6],
      [-1.05, 0, 5.6],
    ],
    st: [1, 1, 1],
  },
];
let J = JETS[0],
  ji = 0;
const flameM = new T.MeshBasicMaterial({ color: 0xffa53d, transparent: true, opacity: 0.85, depthWrite: false }),
  flameG = new T.ConeGeometry(0.36, 3.2, 10, 1, true).translate(0, 1.6, 0).rotateX(Math.PI / 2);
const hullM = phong.clone(),
  plane = new T.Group(),
  hull = new T.Mesh(J.g, hullM),
  gear = new T.Mesh(merge(legs), matV),
  prop = new T.Group(),
  flames = [0, 1].map(() => new T.Mesh(flameG, flameM));
prop.position.z = -3.25;
prop.add(
  new T.Mesh(
    merge([
      [box(0.24, 3.1, 0.07), DARK],
      [box(0.25, 0.4, 0.08), 0xffc53d, M(0, 1.4)],
      [box(0.25, 0.4, 0.08), 0xffc53d, M(0, -1.4)],
    ]),
    matV,
  ),
);
const disc = new T.Mesh(
  new T.CircleGeometry(1.6, 24),
  new T.MeshBasicMaterial({ color: 0xfff1d8, transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }),
);
prop.add(disc);
plane.add(hull, gear, prop, ...flames);
plane.rotation.order = 'YXZ';
scene.add(plane);
const setJet = i => {
  ji = (i + JETS.length) % JETS.length;
  J = sevUcak(JETS[ji]);
  hull.geometry = J.g;
  prop.visible = !!J.prop;
  flames.forEach((f, q) => {
    const p = J.fl[q];
    f.visible = !!p;
    if (p) f.position.set(...p);
  });
};
const foeG = falcon(0x3d3540, 0x2a242d, 0xb3152e),
  aceG = eagle(0x241f29, 0x3d3540, 0xe0a21b);
const shadow = new T.Mesh(
  new T.CircleGeometry(4, 20),
  new T.MeshBasicMaterial({
    color: 0x0b2430,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -8,
  }),
);
shadow.rotation.x = -Math.PI / 2;
scene.add(shadow);
