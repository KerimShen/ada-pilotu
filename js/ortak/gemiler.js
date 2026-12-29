/* Gemiler: modeller, türler, batma, seyir, silahlar, torpido, güverteden kalkış. */
/* --- Modeller (pruva -Z, su hattı y=0) --- */
const hullP = (L, B) => [
  [0, L / 2],
  [B * 0.2, L * 0.4],
  [B * 0.4, L * 0.26],
  [B / 2, L * 0.08],
  [B / 2, -L * 0.4],
  [B * 0.43, -L / 2],
  [-B * 0.43, -L / 2],
  [-B / 2, -L * 0.4],
  [-B / 2, L * 0.08],
  [-B * 0.4, L * 0.26],
  [-B * 0.2, L * 0.4],
];
const flatS = (pts, h, col, y) => [slab(pts, h), col, M(0, y, 0, -Math.PI / 2)];
const hullM2 = (L, B, H, a, deck) => [
  flatS(hullP(L * 0.985, B * 0.95), 4, 0x8c2a26, -3.2),
  flatS(hullP(L, B), H - 0.7, a, 0.8),
  flatS(hullP(L * 0.97, B * 0.9), 0.3, deck, H),
];
const mast = (x, y, z, h, c) => [
  [cyl(0.25, 0.5, h, 6), c, M(x, y + h / 2, z)],
  [box(5, 0.25, 0.3), c, M(x, y + h * 0.7, z)],
  [box(3.2, 1.1, 0.3), DARK, M(x, y + h * 0.95, z, 0, 0.6)],
];
const shipG = (L, B, H, a, b, sam) =>
  merge([
    ...hullM2(L, B, H, a, 0x6a737a),
    [box(B * 0.7, 3.4, L * 0.34), b, M(0, H + 1.7, -L * 0.02)],
    [box(B * 0.62, 3, L * 0.13), b, M(0, H + 4.9, -L * 0.11)],
    [box(B * 0.64, 0.9, L * 0.132), 0x1d3543, M(0, H + 5.5, -L * 0.112)],
    [box(B * 0.45, 1.4, L * 0.09), a, M(0, H + 7, -L * 0.1)],
    ...mast(0, H + 7, -L * 0.07, L * 0.13, b),
    [cyl(1.5, 1.9, 4.6, 10), b, M(0, H + 5, L * 0.06, 0.12)],
    [cyl(1.55, 1.6, 0.9, 10), DARK, M(0, H + 7.3, L * 0.063, 0.12)],
    [box(B * 0.5, 2.4, L * 0.09), b, M(0, H + 1.2, L * 0.24)],
    [cyl(B * 0.36, B * 0.36, 0.15, 20), 0x4d565c, M(0, H + 0.4, L * 0.4)],
    [cyl(B * 0.27, B * 0.27, 0.17, 20), CREAM, M(0, H + 0.4, L * 0.4)],
    [cyl(B * 0.23, B * 0.23, 0.19, 20), 0x4d565c, M(0, H + 0.4, L * 0.4)],
    ...(sam
      ? [-1, 1].flatMap(s =>
          [0, 1, 2].map(k => [box(1.3, 0.5, 1.3), 0xb3152e, M(s * 1.3, H + 0.5, -L * 0.2 - k * 1.8)]),
        )
      : []),
    ...[-1, 1].map(s => [cyl(0.55, 0.55, B * 0.4, 8), CREAM, M(s * B * 0.26, H + 3.9, L * 0.13, Math.PI / 2, s * 0.5)]),
  ]);
const boatG = merge([
  ...hullM2(34, 7, 2.6, 0x5f6d75, 0x4d585f),
  [box(4.4, 2.6, 9), 0x73828b, M(0, 3.9, 1)],
  [box(4.5, 0.8, 4), 0x1d3543, M(0, 4.6, -1.7)],
  ...mast(0, 5, 2, 5, 0x73828b),
  ...[-1, 1].flatMap(s => [
    [cyl(0.75, 0.75, 6, 8), CREAM, M(s * 2.3, 3.8, 9, Math.PI / 2 + 0.25)],
    [cyl(0.78, 0.78, 0.5, 8), 0xb3152e, M(s * 2.3, 4.6, 6.1, Math.PI / 2 + 0.25)],
  ]),
]);
const destG = shipG(78, 11.5, 4.6, 0x66757e, 0x84939b, true),
  frigG = shipG(58, 9, 3.9, 0x74838a, 0x94a1a7, false);
const gunG = merge([
  [cyl(1.7, 2, 1.7, 8), 0x8b989f, M(0, 0.8)],
  [cyl(0.26, 0.3, 6, 8), DARK, M(0, 1.1, -3.9, Math.PI / 2)],
  [cyl(0.42, 0.42, 0.8, 8), DARK, M(0, 1.1, -6.6, Math.PI / 2)],
]);
const officer = (x, y, z, r) => {
  const R = M(x, y, z, 0, r, 0, 1.9);
  return [
    [box(0.54, 0.7, 0.32), 0xf4f1ea, M(0, 1.28)],
    [box(0.42, 0.95, 0.28), 0x1f2c44, M(0, 0.47)],
    [ball(0.18, 8, 6), 0xc98f68, M(0, 1.8)],
    [cyl(0.25, 0.22, 0.12, 10), 0xf4f1ea, M(0, 1.97)],
    [box(0.3, 0.04, 0.2), DARK, M(0, 1.92, -0.2)],
    [box(0.6, 0.08, 0.36), 0xffc53d, M(0, 1.6)],
    [box(0.16, 0.6, 0.18), 0xf4f1ea, M(0.34, 1.28, 0, 0, 0, 0.12)],
    [box(0.16, 0.6, 0.18), 0xf4f1ea, M(-0.34, 1.28, 0, 0, 0, -0.12)],
  ].map(([g, c, m]) => [g, c, R.clone().multiply(m)]);
};
const cmdG = merge([
  ...hullM2(112, 17, 6.2, 0xe4e0d6, 0x7a6a55),
  flatS(hullP(112.6, 17.4), 1, 0xb3152e, 4.2),
  [box(13, 4.4, 50), 0xf1ece0, M(0, 8.4, 2)],
  [box(13.2, 1, 46), 0x1d3543, M(0, 9.2, 2)],
  [box(11.5, 3.8, 34), 0xf1ece0, M(0, 12.4, -2)],
  [box(11.7, 1, 31), 0x1d3543, M(0, 13, -2)],
  [box(16.5, 0.5, 13), 0xd8d2c4, M(0, 14.5, -15)],
  [box(10, 3.6, 9), 0xf1ece0, M(0, 16.5, -13)],
  [box(10.3, 1.3, 9.2), 0x1d3543, M(0, 17.2, -13.1)],
  [box(9, 0.5, 9), 0xb3152e, M(0, 18.5, -13)],
  ...[
    [3, 4.2],
    [13, 3.4],
  ].flatMap(([z, r]) => [
    [cyl(r * 0.7, r * 0.8, 2, 14), 0xd8d2c4, M(0, 15, z)],
    [ball(r, 18, 12), 0xffffff, M(0, 15.6 + r * 0.8, z)],
  ]),
  ...mast(0, 18.6, -10, 15, 0xd8d2c4),
  [box(5, 2.8, 0.2), 0xb3152e, M(2.8, 32, -10)],
  [cyl(0.2, 0.3, 12, 5), DARK, M(4, 20, 8)],
  [cyl(0.2, 0.3, 12, 5), DARK, M(-4, 20, 8)],
  [new T.SphereGeometry(3.4, 14, 6, 0, 6.283, 0, 1.1), 0xf1ece0, M(0, 13.5, 24, -1)],
  [cyl(2.2, 2.6, 6, 12), 0xb3152e, M(0, 12.5, 30)],
  [cyl(2.25, 2.25, 1.4, 12), DARK, M(0, 15.4, 30)],
  [cyl(6, 6, 0.2, 22), 0x4d565c, M(0, 6.7, 43)],
  [cyl(4.6, 4.6, 0.24, 22), CREAM, M(0, 6.7, 43)],
  [cyl(4, 4, 0.28, 22), 0x4d565c, M(0, 6.7, 43)],
  ...[
    [-6.6, -18, 0.4],
    [-6.4, -13, 1.2],
    [6.6, -19, -0.3],
    [6.5, -14.5, -1],
    [-3.4, -20, 0.1],
    [2.6, -20.4, 0],
  ].flatMap(([x, z, r]) => officer(x, 14.7, z, r)),
]);
const deckP = [
  [5, 97],
  [13, 88],
  [15, 40],
  [22, 30],
  [22, -60],
  [16, -94],
  [-12, -96],
  [-18, -70],
  [-25, -30],
  [-25, 20],
  [-14, 52],
  [-12, 88],
  [-5, 97],
];
const carG = merge([
  flatS(hullP(186, 28), 4, 0x8c2a26, -3.2),
  flatS(hullP(190, 30), 9.5, 0x5d6a72, 0.8),
  flatS(deckP, 1.4, 0x3f474d, 10.6),
  [box(1, 0.12, 172), CREAM, M(-3.5, 12.2, 4, 0, 0.11)],
  ...[-7, -5, -3, -1, 1, 3, 5].map(k => [box(0.9, 0.14, 8), 0xffc53d, M(-9.5 + k * 1.25, 12.2, k * 11.5, 0, 0.11)]),
  ...[-1, 1].map(s => [box(0.7, 0.13, 68), CREAM, M(4 + s * 5, 12.2, -58)]),
  [box(16, 0.14, 1), 0xb3152e, M(0, 12.2, -90)],
  [box(26, 0.14, 1.2), 0xffc53d, M(-4, 12.2, 60)],
  [box(26, 0.14, 1.2), 0xffc53d, M(-4, 12.2, 72)],
  [box(8, 6, 24), 0x84939b, M(17.5, 15, 14)],
  [box(7, 5, 15), 0x94a1a7, M(17.5, 20.5, 12)],
  [box(7.4, 1.3, 15.4), 0x1d3543, M(17.5, 21.6, 12)],
  [box(5, 3.2, 8), 0x84939b, M(17.5, 24.5, 12)],
  [box(0.3, 4, 7), CREAM, M(13.3, 15.5, 16)],
  ...mast(17.5, 26, 12, 13, 0x84939b),
  [ball(2, 12, 8), 0xffffff, M(17.5, 24, 21)],
  [cyl(1.7, 2, 5, 10), DARK, M(18, 20, 24)],
  [box(3, 2, 10), 0x4d585f, M(-22, 9.4, -20)],
  [box(3, 2, 10), 0x4d585f, M(20, 9.4, -50)],
]);
const wakeM = new T.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.3,
    depthWrite: false,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  }),
  wakeG = (() => {
    const g = new T.BufferGeometry();
    g.setAttribute(
      'position',
      new T.Float32BufferAttribute(
        [
          0, 0, -0.52, 0.62, 0, 0.3, 0.95, 0, 1.15, 0.35, 0, 0.62, 0, 0, 1.3, -0.35, 0, 0.62, -0.95, 0, 1.15, -0.62, 0,
          0.3,
        ],
        3,
      ),
    );
    g.setIndex([0, 1, 7, 1, 2, 3, 1, 3, 7, 3, 5, 7, 3, 4, 5, 5, 6, 7]);
    return g;
  })();

/* --- Yeni sınıflar --- */
const cruG = merge([
  ...hullM2(116, 16, 5.6, 0x4c5a66, 0x5b646b),
  [box(11, 4, 40), 0x71808b, M(0, 7.6, 3)],
  [box(9, 4, 20), 0x7f8e98, M(0, 11.6, -4)],
  [box(9.3, 1.2, 20.3), 0x1d3543, M(0, 12.4, -4)],
  [box(6, 4, 9), 0x71808b, M(0, 15.6, -7)],
  [box(6.3, 1.1, 9.3), 0x1d3543, M(0, 16.4, -7)],
  ...mast(0, 17.5, -4, 14, 0x7f8e98),
  ...[6, 15].flatMap(z => [
    [cyl(2, 2.5, 7, 12), 0x71808b, M(0, 12.6, z, 0.1)],
    [cyl(2.1, 2.1, 1.6, 12), 0xb3152e, M(0, 15.2, z + 0.3, 0.1)],
  ]),
  ...[-1, 1].flatMap(s => [-12, 0, 12].map(z => [box(2.4, 1.8, 5), 0x4c5a66, M(s * 7, 7.2, z)])),
  [box(8, 0.2, 10), 0xb3152e, M(0, 5.9, 47)],
]);
const rokG = merge([
  ...hullM2(72, 13, 4.2, 0x5c6655, 0x4b5346),
  [box(9, 5, 13), 0x77826c, M(0, 6.6, 20)],
  [box(9.3, 1.2, 9), 0x1d3543, M(0, 7.8, 17.5)],
  ...mast(0, 9, 22, 8, 0x77826c),
  ...[-20, -6].flatMap(z => [
    [box(8.5, 1.4, 10), DARK, M(0, 5, z)],
    [box(8, 4, 10), 0x8f9a80, M(0, 7.6, z, 0.42)],
    ...[-2.8, -0.9, 0.9, 2.8].flatMap(x =>
      [-1, 1].map(k => [cyl(0.72, 0.72, 10.6, 8), 0xb3152e, M(x, 7.6 + k * 0.95, z - k * 0.4, Math.PI / 2 + 0.42)]),
    ),
  ]),
]);
const torpG = merge([
  ...hullM2(40, 7.6, 2.8, 0x37474f, 0x2b363c),
  [box(4.6, 2.6, 10), 0x56666e, M(0, 4.1, 2)],
  [box(4.8, 0.9, 4), 0x9fd3dc, M(0, 4.8, -1.4)],
  ...mast(0, 5.2, 4, 5, 0x56666e),
  ...[-1, 1].flatMap(s => [
    [cyl(0.8, 0.8, 11, 10), 0xffc53d, M(s * 2.7, 3.7, -5, Math.PI / 2, 0, s * 0.12)],
    [ball(0.8, 8, 6), 0xb3152e, M(s * 2.9, 3.7, -10.6)],
  ]),
]);
const kamiG = merge([
  ...hullM2(23, 5.6, 1.9, 0xb3152e, 0x2b2e33),
  [box(3, 1.8, 4), 0x2b2e33, M(0, 2.8, 4)],
  ...[-5, -2, 1].flatMap(z =>
    [-1, 1].map(s => [cyl(0.9, 0.9, 2.4, 9), z === -2 ? 0xffc53d : 0xd98a2b, M(s * 1.1, 3, z)]),
  ),
  [new T.ConeGeometry(1.3, 3.4, 9), 0xffe08a, M(0, 2.4, -9.6, -Math.PI / 2)],
]);
const helG = merge([
  ...hullM2(128, 21, 7.6, 0x53626b, 0x434c52),
  [box(20, 0.6, 104), 0x434c52, M(0, 8, 8)],
  ...[-30, 4, 38].flatMap(z => [
    [cyl(7, 7, 0.3, 24), CREAM, M(-2, 8.4, z)],
    [cyl(6, 6, 0.34, 24), 0x434c52, M(-2, 8.4, z)],
    [box(1.1, 0.4, 5), CREAM, M(-3.6, 8.5, z)],
    [box(1.1, 0.4, 5), CREAM, M(-0.4, 8.5, z)],
    [box(3, 0.4, 1), CREAM, M(-2, 8.5, z)],
  ]),
  [box(5.6, 8, 26), 0x7f8e98, M(8, 12, 20)],
  [box(6, 1.3, 20), 0x1d3543, M(8, 14, 18)],
  [box(5, 4, 10), 0x8f9da6, M(8, 18, 16)],
  ...mast(8, 20, 16, 11, 0x8f9da6),
]);
const cikG = merge([
  flatS(
    [
      [-3.6, 9],
      [3.6, 9],
      [3.6, -9],
      [-3.6, -9],
    ],
    1.8,
    0x5b6147,
    0.3,
  ),
  ...[-1, 1].map(s => [box(0.7, 3.4, 18), 0x6d7455, M(s * 3.4, 3.2)]),
  [box(6.4, 0.3, 16), 0x3b3f34, M(0, 2.2)],
  [box(6.2, 4.4, 0.6), 0x8a8f70, M(0, 3.4, -9.2, 0.25)],
  [box(3.6, 3.4, 3.6), 0x757c5c, M(1.2, 4.6, 6.6)],
  [box(3.8, 0.9, 2), 0x1d3543, M(1.2, 5.4, 5)],
  ...[-5, -2, 1].flatMap(z =>
    [-1.7, 0, 1.7].flatMap(x => [
      [box(0.9, 1.6, 0.7), 0x5a5238, M(x, 3.1, z)],
      [ball(0.5, 6, 5), 0x4c5243, M(x, 4.2, z)],
    ]),
  ),
]);
const lstG = merge([
  ...hullM2(92, 17, 6, 0x5b6147, 0x474c3a),
  [box(12, 5, 5), 0x8a8f70, M(0, 4.4, -44.6, 0.2)],
  [box(12, 6, 18), 0x757c5c, M(0, 9, 30)],
  [box(12.4, 1.2, 12), 0x1d3543, M(0, 10.6, 27)],
  [box(8, 4, 9), 0x757c5c, M(0, 14, 29)],
  ...mast(0, 16, 29, 10, 0x757c5c),
  ...[-24, -8, 8].flatMap((z, k) => [
    [box(6, 2.4, 11), k % 2 ? 0x6d6a45 : 0x575c3c, M(0, 7.6, z)],
    [box(4, 1.6, 5), 0x7b774f, M(0, 9.6, z)],
    [cyl(0.35, 0.35, 7, 6), DARK, M(0, 9.6, z - 5, Math.PI / 2)],
  ]),
]);
/* dost yolcu gemisi */
const lineG = merge([
  flatS(hullP(206, 27), 4, 0x1f5f78, -3.2),
  flatS(hullP(208, 28), 9, 0xf7f3e8, 0.8),
  flatS(hullP(208.6, 28.4), 0.9, 0x2a8fb0, 7.4),
  ...[0, 1, 2, 3].flatMap(k => [
    [box(23 - k * 1.6, 3.6, 142 - k * 15), 0xfffaf0, M(0, 11.8 + k * 3.8, 8 + k * 3)],
    [box(23.3 - k * 1.6, 1.4, 136 - k * 15), 0x2b5f78, M(0, 12.1 + k * 3.8, 8 + k * 3)],
    [box(24 - k * 1.6, 0.4, 144 - k * 15), 0xe9dfc8, M(0, 13.7 + k * 3.8, 8 + k * 3)],
  ]),
  [box(24, 4, 12), 0xfffaf0, M(0, 27, -40)],
  [box(24.4, 1.6, 12.4), 0x1d3543, M(0, 27.6, -40.2)],
  ...[24, 48].flatMap(z => [
    [cyl(4, 5, 12, 16), 0xff7a1a, M(0, 32, z, 0.14)],
    [cyl(4.1, 4.2, 2.6, 16), 0x1f5f78, M(0, 37, z + 0.7, 0.14)],
  ]),
  [box(10, 0.5, 18), 0x49c5d8, M(0, 25.6, -8)],
  [box(12, 0.4, 20), 0xfffaf0, M(0, 25.4, -8)],
  [box(7, 0.5, 10), 0x49c5d8, M(0, 10.2, 88)],
  ...[-1, 1].flatMap(s =>
    [-42, -28, -14, 0, 14, 28, 42, 56].map(z => [ball(1.5, 8, 6), 0xff7a1a, M(s * 13, 11.6, z, 0, 0, 0, 1, 0.8, 2.6)]),
  ),
  ...[-20, -14, 4, 10].flatMap(z =>
    [-1, 1].map(s => [new T.ConeGeometry(1.8, 1.2, 8), s > 0 ? 0xffc53d : 0xd3301f, M(s * 8, 28.4, z)]),
  ),
  ...mast(0, 29, -38, 9, 0xe9dfc8),
]);
const torpilG = merge([
  [cyl(0.9, 0.9, 7, 10), 0xffc53d, M(0, 0, 0, Math.PI / 2)],
  [ball(0.9, 8, 6), 0xb3152e, M(0, 0, -3.6)],
  [box(3, 0.2, 1.2), DARK, M(0, 0, 3.2)],
]);

Object.assign(TY, {
  carrier: { n: 'Uçak gemisi', hp: 1300, r: 20, pt: 1000, k: 2.4, y: 5, L: 95, W: 44, main: true, g: carG, rate: 1.5 },
  cmd: {
    n: 'Kontrol gemisi',
    hp: 850,
    r: 13,
    pt: 800,
    k: 2.2,
    y: 8,
    L: 56,
    W: 17,
    main: true,
    g: cmdG,
    rate: 1.7,
    sam: 1,
  },
  dest: {
    n: 'Muhrip',
    hp: 300,
    r: 9.5,
    pt: 200,
    k: 1.8,
    y: 6,
    L: 39,
    W: 12,
    g: destG,
    tz: -27,
    ty: 4.8,
    rate: 2.2,
    sam: 1,
  },
  frig: { n: 'Firkateyn', hp: 200, r: 8.5, pt: 150, k: 1.5, y: 5, L: 29, W: 9, g: frigG, tz: -20, ty: 4, rate: 2.6 },
  boat: { n: 'Hücumbot', hp: 90, r: 7, pt: 80, k: 1.2, y: 3.5, L: 17, W: 7, g: boatG, tz: -9.5, ty: 2.8, rate: 3 },
  /* spd hız, rng dosta saldırı menzili, ad dosta mermi hasarı, tur ek kule yerleri [y, z], arka mı */
  cru: {
    n: 'Kruvazör',
    hp: 560,
    r: 11,
    pt: 400,
    k: 2,
    y: 7,
    L: 58,
    W: 16,
    g: cruG,
    tz: -36,
    ty: 5.8,
    tz2: 32,
    rate: 1.6,
    sam: 1,
  },
  rok: { n: 'Roket gemisi', hp: 260, r: 10, pt: 250, k: 1.8, y: 5.5, L: 36, W: 13, g: rokG, rate: 3.4, salvo: 1 },
  torp: {
    n: 'Torpidobot',
    hp: 100,
    r: 7.5,
    pt: 120,
    k: 1.3,
    y: 3.5,
    L: 20,
    W: 7.6,
    g: torpG,
    tz: 14,
    ty: 3,
    rate: 3.2,
    torp: 1,
  },
  kami: { n: 'Bombalı bot', hp: 55, r: 7, pt: 100, k: 1.8, y: 3, L: 11.5, W: 5.6, g: kamiG, rate: 99, kami: 1 },
  helg: { n: 'Helikopter gemisi', hp: 620, r: 13, pt: 450, k: 2.1, y: 7, L: 64, W: 21, g: helG, rate: 2.2 },
  cik: { n: 'Çıkarma botu', hp: 120, r: 7, pt: 80, k: 1.2, y: 3.5, L: 9, W: 7, g: cikG, rate: 99 },
  lst: { n: 'Çıkarma gemisi', hp: 420, r: 11, pt: 350, k: 2, y: 7, L: 46, W: 17, g: lstG, rate: 2.6 },
});
const SPD = {
    carrier: 9,
    cmd: 11,
    dest: 17,
    frig: 19,
    boat: 28,
    cru: 13,
    rok: 13,
    torp: 27,
    kami: 33,
    helg: 10,
    cik: 24,
    lst: 14,
  },
  RNG = { carrier: 620, cmd: 480, dest: 430, frig: 380, boat: 260, cru: 520, rok: 560, torp: 400, kami: 0, helg: 600 },
  ADM = { dest: 6, frig: 5, boat: 3, cru: 9, torp: 2, lst: 5, carrier: 4, cmd: 5, helg: 3, rok: 3 };

/* --- Gemi kurma, batma ve davranış --- */
const shipMesh = t => {
  const D = TY[t],
    m = new T.Mesh(D.g, matF),
    tur = [D.tz, D.tz2]
      .filter(z => z !== undefined)
      .map(z => {
        const u = new T.Mesh(gunG, matF);
        u.position.set(0, D.ty, z);
        u.rotation.order = 'YXZ';
        if (t === 'cru') u.scale.setScalar(1.7);
        m.add(u);
        return u;
      });
  m.rotation.order = 'YXZ';
  return { m, tur };
};
const mkShip = (t, x, z, yaw = 0) => {
  const D = TY[t],
    { m, tur } = shipMesh(t);
  scene.add(m);
  const wk = new T.Mesh(wakeG, wakeM);
  wk.scale.set(D.W * 0.95, 1, D.L * 2);
  wk.position.y = 0.45;
  m.add(wk);
  const o = {
    t,
    ship: true,
    onDie: sinkShip,
    verb: ' battı +',
    msgT: D.main ? 2.4 : 1.4,
    n: D.n,
    m,
    tur,
    wk,
    L: D.L,
    r: D.r,
    hp: D.hp,
    mh: D.hp,
    pt: D.pt,
    k: D.k,
    p: V(x, D.y, z),
    vel: V(),
    v: 0,
    yaw,
    pit: 0,
    ph: tgs.length * 1.7,
    gt: 1 + Math.random() * 3,
    ag: 2 + Math.random() * 3,
    bn: 0,
    an: 0,
    mt: 5 + tgs.length * 1.1,
    lt: 6 + Math.random() * 6,
    sm: 0,
    burn: -1,
    side: Math.random() < 0.5 ? 1 : -1,
  };
  if (t === 'carrier')
    o.park = [
      [13, -2],
      [14, -18],
      [13, -34],
      [-15, -12],
      [-15, 4],
      [-13, 20],
      [8, 82],
      [-7, 84],
    ].map(([x, z], q) => {
      const c = new T.Mesh(foeG, phong);
      c.scale.setScalar(1.2);
      c.position.set(x, 13.7, z);
      c.rotation.y = q < 3 ? 0.7 : q < 6 ? -0.7 : 0;
      m.add(c);
      return c;
    });
  tgs.push(o);
  return o;
};
const shipPose = o => {
  o.m.position.set(o.p.x, Math.sin(S.t * 0.9 + o.ph) * 0.35, o.p.z);
  o.m.rotation.set(Math.sin(S.t * 0.7 + o.ph) * 0.012, o.yaw, Math.sin(S.t * 0.55 + o.ph) * 0.03 * (20 / o.L));
};
const onDeck = (o, q, y, out) => out.set(o.p.x - Math.sin(o.yaw) * q, y, o.p.z - Math.cos(o.yaw) * q);
const sinkShip = o => {
  o.sink = 0;
  o.vel.set(0, 0, 0);
  o.v = 0;
  o.wk.visible = false;
  o.tl = Math.random() < 0.5 ? 1 : -1;
  S.hp = Math.min(J.hp, S.hp + J.hp * 0.06);
  if (o.main) nuke(V(o.p.x, 6, o.p.z), 0.55);
  const M = mission;
  for (let q = 0; q < (o.L > 50 ? 6 : 3); q++) {
    const t = R1(o.L * 1.5);
    setTimeout(
      () => {
        if (mission !== M || !M || paused) return;
        blast(onDeck(o, t, o.p.y + 4, V()), o.k * 0.7);
        boom(false, 0.3);
      },
      250 + q * 420,
    );
  }
};
/* batan geminin duruşu ve dumanı; bitince o.gone */
const sinkStep = (o, dt, d) => {
  if (o.sink > 22) {
    o.m.visible = false;
    o.gone = true;
    return;
  }
  o.sink += dt;
  const t = o.sink;
  o.m.position.y = -t * t * 0.055 * (o.L > 60 ? 1.25 : 0.8);
  o.m.rotation.z = o.tl * Math.min(0.6, t * 0.035);
  o.m.rotation.x = o.tl * Math.min(0.32, t * 0.02);
  if ((o.sm -= dt) > 0 || d > 1900 || t > 17) return;
  o.sm = 0.13;
  onDeck(o, R1(o.L * 1.5), Math.max(2, 9 - t * 0.5), t3);
  puff(
    t3.x,
    t3.y,
    t3.z,
    t < 11 && Math.random() < 0.4 ? 0xff8a2a : t > 12 ? 0xe8f4f4 : 0x3a3538,
    o.L > 60 ? 9 : 6,
    2.4,
    3 + R1(4),
    t > 12 ? 6 : 13,
    R1(4),
    5,
    0,
    0.7,
  );
};
/* A hedefine yaklaş, menzilde çevresinde dolan; diğer gemilerden uzak dur */
const shipSail = (o, dt, A, near) => {
  const x = A.x - o.p.x,
    z = A.z - o.p.z,
    d = Math.hypot(x, z) || 1,
    w = d > near ? 1 : d < near * 0.6 ? -0.7 : 0.05;
  let dx = (x / d) * w - (z / d) * o.side * 0.75,
    dz = (z / d) * w + (x / d) * o.side * 0.75;
  if (!TY[o.t].kami)
    for (const q of tgs.concat(allies)) {
      if (q === o || !q.ship || q.hp <= 0) continue;
      const a = o.p.x - q.p.x,
        b = o.p.z - q.p.z,
        g = Math.hypot(a, b) || 1,
        R = (o.L + q.L) * 1.15 + 20;
      if (g < R) {
        dx += (a / g) * 2.4 * (1 - g / R);
        dz += (b / g) * 2.4 * (1 - g / R);
      }
    }
  const e = wrap(Math.atan2(-dx, -dz) - o.yaw),
    turn = clamp(16 / o.L, 0.14, 0.9);
  o.yaw += clamp(e, -turn, turn) * dt;
  o.v = lerp(o.v, SPD[o.t] * (Math.abs(e) > 1.3 ? 0.55 : 1), Math.min(1, dt * 0.6));
  o.vel.set(-Math.sin(o.yaw) * o.v, 0, -Math.cos(o.yaw) * o.v);
  o.p.addScaledVector(o.vel, dt);
  shipPose(o);
};
/* geminin silahları: oyuncuya ve verilirse A dostuna */
const shipGuns = (o, dt, A) => {
  const D = TY[o.t],
    st = J.stl || 1,
    d = o.p.distanceTo(S.p);
  if (o.hp < o.mh * 0.55 && d < 1500 && (o.sm -= dt) <= 0) {
    o.sm = 0.25;
    onDeck(o, R1(o.L), o.p.y + 7, t3);
    puff(t3.x, t3.y, t3.z, Math.random() < 0.2 ? 0xff8a2a : 0x4a4548, 6, 2.4, 3, 10, R1(3), 5, 0, 0.55);
  }
  const ad = A ? gap(o.p, A) : 1e9,
    P = A && ad < (RNG[o.t] || 0) * 1.3 && d > 420 ? A : S;
  tmp.copy(P.p).sub(o.p);
  if (d < 1000 || P === A)
    for (const u of o.tur) {
      const w = wrap(Math.atan2(-tmp.x, -tmp.z) - o.yaw);
      u.rotation.y += wrap(w - u.rotation.y) * Math.min(1, dt * 3);
      u.rotation.x = P === A ? 0.12 : clamp(Math.asin(clamp(tmp.y / d, -1, 1)), 0, 1.1);
    }
  /* dosta top atışı */
  if (A && ADM[o.t] && ad < RNG[o.t] * 1.3 && (o.ag -= dt) <= 0) {
    if (!o.an) o.an = 4;
    o.an--;
    o.ag = o.an ? 0.16 : 2.6 + Math.random() * 2;
    shootAt(onDeck(o, R1(o.L * 0.6), o.p.y + 6, V()), A, ADM[o.t], 0.05);
  }
  if (A && D.torp && ad < 420 && (o.lt -= dt) <= 0) {
    o.lt = 13 + Math.random() * 5;
    mkTorp(o, A);
  }
  if (D.salvo && (A ? ad < 700 : d < 760) && (o.lt -= dt) <= 0) {
    o.sn = (o.sn || 8) - 1;
    o.lt = o.sn ? 0.22 : 11 + Math.random() * 4;
    const f = onDeck(o, 10 + o.sn, 13, V());
    if (A && (d > 420 || Math.random() < 0.5)) {
      launch(f, tmp.copy(A.p).sub(f).normalize().setY(0.55), false, A, {
        sp0: 60,
        ms: 125,
        mt: 1.3,
        md: 26,
        blast: 9,
        l: 9,
      });
    } else if (!S.dead && !S.ground) {
      lead(f, S, 170, tmp).sub(f).normalize();
      tmp.x += R1(0.2);
      tmp.y += R1(0.14);
      tmp.z += R1(0.2);
      launch(f, tmp, false, null, { sp0: 90, ms: 175, mt: 0, md: 16, blast: 8, l: 5 });
    }
    noise(0.4, 900, 0.1);
  }
  if (S.dead || S.ground) return;
  if (d < 500 * st + o.L && (o.gt -= dt) <= 0) {
    if (!o.bn) o.bn = o.main ? 7 : 5;
    o.bn--;
    o.gt = o.bn ? 0.11 : (D.rate + Math.random() * 2) * Z.rel;
    const from = onDeck(o, R1(o.L * (o.main ? 1.3 : 0.4)), o.p.y + 8, V());
    lead(from, S, 380, tmp).sub(from).normalize();
    const q = 0.12 * Z.spr;
    tmp.x += R1(q);
    tmp.y += R1(q);
    tmp.z += R1(q);
    shoot(from.addScaledVector(tmp, 8), tmp, 380, false, 3, 1.5);
    if (d < 330) noise(0.06, 800, 0.06);
  }
  if (D.sam && d < 880 * st && (o.mt -= dt) <= 0 && fuzeBos()) {
    o.mt = (17 + Math.random() * 8) * Z.rel;
    tmp.copy(S.p).sub(o.p).normalize();
    tmp.y += 0.8;
    launch(t3.copy(o.p).setY(o.p.y + 12), tmp, false, S, { ...ED, md: 26 });
    noise(0.7, 700, 0.15);
  }
};
/* torpido: vurulabilir, dosta değince patlar */
const mkTorp = (o, A) => {
  const m = new T.Mesh(torpilG, matF);
  scene.add(m);
  tgs.push({
    t: 'torpil',
    n: 'Torpido',
    m,
    A,
    p: onDeck(o, 14, 1.2, V()),
    vel: V(),
    v: 0,
    yaw: o.yaw,
    pit: 0,
    r: 6,
    hp: 14,
    mh: 14,
    pt: 60,
    k: 0.9,
    sm: 0,
    burn: -1,
    l: 26,
    onDie: q => {
      q.gone = true;
    },
  });
  say('Torpido suda! Dosta varmadan vur', 1.6);
  noise(0.5, 1800, 0.12);
};
const torpStep = (o, dt) => {
  const w = Math.atan2(-(o.A.p.x - o.p.x), -(o.A.p.z - o.p.z));
  o.yaw += clamp(wrap(w - o.yaw), -0.8, 0.8) * dt;
  o.v = lerp(o.v, 44, dt);
  o.vel.set(-Math.sin(o.yaw) * o.v, 0, -Math.cos(o.yaw) * o.v);
  o.p.addScaledVector(o.vel, dt);
  o.m.position.copy(o.p);
  o.m.rotation.y = o.yaw;
  if ((o.sm -= dt) <= 0) {
    o.sm = 0.06;
    puff(o.p.x, 0.8, o.p.z, 0xffffff, 2.2, 1.6, R1(2), 1, R1(2), 2, 0, 0.6);
  }
  if (gap(o.p, o.A) < 1) allyBoom(o, 110);
  else if ((o.l -= dt) <= 0) o.gone = true;
};
/* dosta çarparak patlayan düşman: puan vermez */
const allyBoom = (o, dmg) => {
  o.hp = 0;
  o.gone = true;
  blast(V(o.p.x, 6, o.p.z), 2.2, true);
  boom(false, 0.7);
  if (o.A) hurtAlly(o.A, dmg);
};
const launchJet = o => {
  onDeck(o, 70, 17, t3);
  addFoe(t3.x, t3.z, o.yaw, false);
  const f = foes[foes.length - 1];
  f.p.y = 17;
  f.n = 'Filo savaş uçağı';
  f.st = 'away';
  f.hd = o.yaw;
  f.tm = 2.4;
  f.v = 66;
  f.pit = 0.1;
  const c = o.park && o.park.find(c => c.visible);
  o.jn = (o.jn || 0) + 1;
  if (c && o.jn < 8) c.visible = false;
  for (let q = 0; q < 8; q++) {
    onDeck(o, q * 9, 13, t3);
    puff(t3.x, t3.y, t3.z, 0xffffff, 4, 1.2, R1(6), 3, R1(6), 4, 0, 0.5);
  }
  return f;
};
/* helikopter gemisinden kalkış: q güvertedeki yer */
const deckHeli = (o, q = 0) => {
  onDeck(o, -4 - (q % 3) * 34 + 34, 12, t3);
  addHeli(t3.x, t3.z, q);
  const f = foes[foes.length - 1];
  f.p.y = 12;
  f.st = 'up';
  f.rs = 20;
  return f;
};
/* bütün gemi ve torpidoların adımı. A korunan dost (yoksa oyuncunun çevresinde dolaşırlar) */
const seaStep = (dt, A, sail = shipSail) => {
  for (const o of tgs) {
    if (o.t === 'torpil') {
      if (alive(o)) torpStep(o, dt);
      continue;
    }
    if (!o.ship || !o.wk) continue;
    if (!alive(o)) {
      sinkStep(o, dt, o.p.distanceTo(S.p));
      continue;
    }
    const D = TY[o.t],
      P = A || S;
    if (D.kami && A) {
      shipSail(o, dt, A.p, 0);
      o.A = A;
      if (gap(o.p, A) < 4) {
        allyBoom(o, 190);
        continue;
      }
    } else sail(o, dt, P.p, RNG[o.t] || 300, A);
    shipGuns(o, dt, A);
  }
  if (tgs.some(o => o.gone)) {
    tgs.forEach(o => o.gone && scene.remove(o.m));
    tgs = tgs.filter(o => !o.gone);
  }
};
const shipsLeft = () => tgs.filter(o => o.ship && alive(o)).length;
/* açık denizde C merkezinin çevresinden, a açısından gelen gemiler */
const seaSpawn = (list, C, R, a0) =>
  list.map((t, i) => {
    const a = a0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.24,
      r = R + (i % 3) * 60;
    return mkShip(t, C.x + Math.sin(a) * r, C.z + Math.cos(a) * r, a);
  });
