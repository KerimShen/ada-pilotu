/* Son Durak: terk edilmiş tren garında üç dalga. Kolay-orta, bol çatışma. */
let MS = null; /* c gar, w dalga, q çıkacak asker, t sayaç, brk dalga arası, cars tren, s lokomotifin yeri */
const SD = { men: [0, 25, 30, 0], crew: 9, tunnel: -222, stop: 95 };
/* gar zemini: raylar, peronlar, bina, su kulesi ve tünel */
const garG = merge([
  [box(15, 0.4, 500), 0x6f675a, M(0, 5, 20)],
  ...Array.from({ length: 62 }, (_, k) => [box(9, 0.5, 1.6), 0x4a3526, M(0, 5.15, -225 + k * 8)]),
  ...[-2.6, 2.6].map(x => [box(0.5, 0.7, 500), 0x9aa1a5, M(x, 5.4, 20)]),
  [box(12, 0.4, 230), 0x6f675a, M(-26, 5, 40)],
  ...[-28.6, -23.4].map(x => [box(0.5, 0.7, 230), 0x7a4a34, M(x, 5.3, 40)]),
  /* peron ve gar binası */
  [box(17, 2.2, 190), 0xa59c8c, M(19, 5.6, 30)],
  [box(1, 0.3, 190), 0xffc53d, M(11.2, 6.8, 30)],
  ...[-50, -20, 10, 40, 70, 100].flatMap(z => [
    [box(0.7, 9, 0.7), 0x3d4a45, M(18, 11, z)],
    [box(13, 0.6, 26), z % 40 ? 0x7d3a2c : 0x8a4635, M(18, 15.6, z, 0, 0, 0.08)],
  ]),
  [box(24, 14, 74), 0xb08a63, M(44, 12, 30)],
  [box(26, 1.2, 76), 0x6b4a33, M(44, 19.4, 30)],
  [box(18, 7, 60), 0x7d3a2c, M(44, 21, 30, 0, 0, 0.78, 0.8)],
  ...[-24, -8, 8, 24].flatMap(z => [
    [box(0.4, 5, 5), 0x2c3a40, M(31.8, 12, 30 + z)],
    [box(0.5, 0.6, 6), 0xe8ddc4, M(31.6, 15, 30 + z)],
  ]),
  [box(9, 26, 9), 0xa67f59, M(44, 18, -14)],
  [new T.ConeGeometry(7.5, 8, 4), 0x7d3a2c, M(44, 35, -14, 0, 0.78)],
  [cyl(3, 3, 9.4, 20), CREAM, M(44, 26, -14, 0, 0, Math.PI / 2)],
  [box(9.8, 2.4, 0.4), DARK, M(44, 26.8, -14, 0, 0, 0.4, 0.5)],
  /* tabela */
  [box(0.6, 4, 24), 0x1f4d5a, M(31.2, 21.5, 30)],
  [box(0.7, 0.5, 20), CREAM, M(31, 21.5, 30)],
  /* su kulesi */
  ...[
    [-5, -5],
    [5, -5],
    [-5, 5],
    [5, 5],
  ].map(([x, z]) => [box(0.8, 16, 0.8), 0x4a3526, M(-62 + x, 13, -90 + z)]),
  [cyl(8, 8, 9, 14), 0x8a5a3c, M(-62, 25, -90)],
  [new T.ConeGeometry(8.6, 5, 14), 0x5d4a3a, M(-62, 32, -90)],
  /* paslı vagonlar */
  ...[-10, 60].flatMap((z, i) => [
    [box(7, 7, 22), i ? 0x7a4a34 : 0x55624f, M(-26, 10, z)],
    [box(7.4, 0.8, 22.6), 0x4a3526, M(-26, 13.8, z)],
    ...[-7, 7].map(k => [cyl(1.3, 1.3, 6.4, 10), DARK, M(-26, 6.6, z + k, 0, 0, Math.PI / 2)]),
  ]),
  /* tünel */
  [new T.IcosahedronGeometry(40, 1), 0x6f7a55, M(0, 2, -258, 0, 0.4, 0, 1.3, 0.95, 0.95)],
  [new T.IcosahedronGeometry(24, 1), 0x7d7466, M(-34, 2, -244, 0.4, 0.2)],
  [new T.IcosahedronGeometry(22, 1), 0x7d7466, M(36, 0, -246, 0.1, 1)],
  [box(24, 21, 8), 0x9a8f7c, M(0, 14, -221)],
  [box(14, 15, 0.6), 0x14181a, M(0, 12.4, -216.8)],
  [box(26, 2, 9), 0x7d7466, M(0, 25, -221)],
]);
/* --- Ada: gar çevresinde kasaba (doğu), fabrika ve yük sahası (batı), dağ (kuzey), köy ve iskele (güney) --- */
const GAR_Z = -2000,
  GAR_R = 590; /* adanın merkezi (x=0) ve yarıçapı */
const garD = (x, z) => Math.hypot(x, z) / (GAR_R * (0.96 + 0.04 * Math.sin(3 * Math.atan2(z, x) + 1)));
const garY = (x, z) => {
  const d = garD(x, z);
  if (d > 0.9) return 5 - (d - 0.9) * 90;
  const k = clamp((-z - 236) / 120, 0, 1) * clamp((0.9 - d) / 0.22, 0, 1);
  return 5 + 105 * k * (0.62 + 0.24 * Math.sin(x * 0.021 + 1) + 0.14 * Math.sin(x * 0.05 + z * 0.04));
};
const HOUSE = [0xe8d3ae, 0xd9b48a, 0xc98f6b, 0xb9c4b4, 0xe3c1a4, 0xcfc6b2],
  ROOF = [0xa8452f, 0x8a3a2c, 0x6f4a3a, 0x4d5b63, 0xb85a38];
/* parçaları x,z noktasına a açısıyla koy */
const putAt = (l, x, z, a = 0) => {
  const g = M(x, 5, z, 0, a);
  return l.map(([G, c, m]) => [G, c, g.clone().multiply(m || M())]);
};
const roofP = (w, h, L, y, col) => [cyl(1, 1, L, 3), col, M(0, y + h / 3, 0, -Math.PI / 2, 0, 0, w / 1.73, 1, h / 1.5)];
const house = (q, x, z, a) => {
  const w = 13 + rnd(q, 1, 71) * 6,
    L = 15 + rnd(q, 2, 71) * 8,
    h = rnd(q, 3, 71) < 0.35 ? 15 : 8.5,
    wall = HOUSE[Math.floor(rnd(q, 4, 71) * HOUSE.length)],
    P = [
      [box(w, h, L), wall, M(0, h / 2)],
      roofP(w + 2.4, 6, L + 2.4, h, ROOF[Math.floor(rnd(q, 5, 71) * ROOF.length)]),
      [box(1.8, 5, 1.8), 0x7a5a4a, M(w * 0.25, h + 5, L * 0.22)],
      [box(w + 0.3, 4.4, 2.6), 0x5a3b2a, M(0, 2.2, L * 0.28)],
    ];
  for (let y = 5.6; y < h; y += 6)
    for (const k of [-0.28, 0.02])
      P.push([box(w + 0.35, 2.6, 2.8), rnd(q, y, k * 9) < 0.25 ? 0xffd98a : 0x2c3f4a, M(0, y, L * k)]);
  return putAt(P, x, z, a);
};
const vagonP = (x, z, col, a = 0) =>
  putAt(
    [
      [box(6.6, 6.6, 20), col, M(0, 5.6)],
      [box(7, 0.8, 20.6), 0x4a3526, M(0, 9.2)],
      [box(6.8, 5, 4), 0x3a2c24, M(0, 5.4)],
      [box(5.6, 1.6, 17), DARK, M(0, 1.6)],
    ],
    x,
    z,
    a,
  );
const street = (x, z, w, l) => [
  [box(w, 0.4, l), 0x5d5a55, M(x, 5, z)],
  [w < l ? box(0.7, 0.44, l * 0.96) : box(w * 0.96, 0.44, 0.7), 0xd8cfae, M(x, 5, z)],
];
const kasabaG = () => {
  const P = [],
    CR = [-150, -20, 110, 240];
  let q = 0;
  /* kasaba sokakları ve evleri */
  for (const x of [145, 245, 345]) P.push(...street(x, x > 300 ? 40 : 50, 13, x > 300 ? 480 : 600));
  for (const z of CR) P.push(...street(z === 240 ? 255 : 265, z, z === 240 ? 330 : 350, 13));
  for (const x of [170, 220, 270, 320, 370, 418])
    for (let z = -215; z < 370; z += 31) {
      q++;
      if (CR.some(c => Math.abs(z - c) < 18) || garD(x, z) > 0.83 || rnd(q, 9, 71) < 0.08) continue;
      if (x < 300 && x > 240 && z > 0 && z < 100) continue; /* meydan */
      P.push(
        ...house(q, x + (rnd(q, 6, 71) - 0.5) * 5, z, (x % 100 === 70 ? 0 : Math.PI) + (rnd(q, 7, 71) - 0.5) * 0.12),
      );
    }
  /* meydan: saat kulesi, havuz, pazar tezgâhları */
  P.push(
    [box(74, 0.5, 74), 0xb5a88f, M(290, 5, 45)],
    [box(10, 40, 10), 0xc9a67c, M(290, 25, 45)],
    [box(12, 2, 12), 0x8a3a2c, M(290, 45, 45)],
    [new T.ConeGeometry(8.5, 13, 4), ROOF[1], M(290, 52, 45, 0, 0.785)],
    [cyl(3.4, 3.4, 10.6, 18), CREAM, M(290, 39, 45, 0, 0, Math.PI / 2)],
    [cyl(3.4, 3.4, 10.6, 18), CREAM, M(290, 39, 45, Math.PI / 2)],
    [cyl(9, 10, 2, 18), 0x9c9486, M(268, 6, 24)],
    [cyl(8, 8, 2.2, 18), 0x4fb0c0, M(268, 6, 24)],
    ...[0, 1, 2, 3, 4, 5].flatMap(k => [
      [box(8, 0.6, 7), [RED, 0xffc53d, 0x2c8c7a][k % 3], M(262 + k * 11, 11, 71, 0.2)],
      [box(7, 3, 4), 0x8a5a3c, M(262 + k * 11, 6.5, 71)],
    ]),
  );
  /* zırhlıların döndüğü çevre yolu */
  for (let k = 0; k < 44; k++) {
    const a = ((k + 0.5) / 44) * 6.2832,
      x = 95 * Math.cos(a) - 10,
      z = 20 + 170 * Math.sin(a);
    P.push([box(13, 0.5, 23), 0x67625a, M(x, 5, z, 0, Math.atan2(95 * Math.sin(a), -170 * Math.cos(a)))]);
  }
  /* helikopter alanları */
  for (const [x, z] of [
    [-110, 80],
    [120, 130],
    [-120, -40],
  ])
    P.push(
      [cyl(14, 14, 0.8, 24), 0x3c4147, M(x, 5, z)],
      [cyl(11.5, 11.5, 0.84, 24), CREAM, M(x, 5, z)],
      [cyl(10, 10, 0.88, 24), 0x3c4147, M(x, 5, z)],
      [box(8, 0.94, 2), CREAM, M(x, 5, z)],
    );
  /* gar çevresi: güneye uzayan ray, yan hat, terk edilmiş vagonlar, sandıklar, lambalar, üst geçit */
  P.push(
    [box(15, 0.4, 230), 0x6f675a, M(0, 5, 380)],
    ...[-2.6, 2.6].map(x => [box(0.5, 0.7, 230), 0x9aa1a5, M(x, 5.4, 380)]),
    ...[-44, -60].flatMap(x => [
      [box(11, 0.4, 380), 0x6f675a, M(x, 5, 20)],
      [box(0.5, 0.7, 380), 0x7a4a34, M(x - 2.6, 5.3, 20)],
      [box(0.5, 0.7, 380), 0x7a4a34, M(x + 2.6, 5.3, 20)],
    ]),
  );
  for (const [x, z] of [
    [-44, -150],
    [-44, -128],
    [-44, -106],
    [-60, -140],
    [-44, 150],
    [-44, 172],
    [-60, 128],
    [-60, 160],
    [-60, 182],
  ])
    P.push(...vagonP(x, z, [0x7a4a34, 0x55624f, 0x8a5a3c, 0x4f5f6b][q++ % 4]));
  P.push(...vagonP(-74, 60, 0x7a4a34, 1.1));
  for (let k = 0; k < 46; k++) {
    const x = -90 + rnd(k, 1, 33) * 200,
      z = -130 + rnd(k, 2, 33) * 300,
      s = 2.4 + rnd(k, 3, 33) * 2.6;
    if (Math.abs(x) < 10 || (x > 10 && x < 60 && z > -70 && z < 130)) continue;
    P.push([box(s, s, s), [0x8a5a3c, 0xa67f59, 0x4c5243][k % 3], M(x, 5 + s / 2, z, 0, k)]);
    if (k % 3 === 0) P.push([cyl(1.4, 1.4, 3.6, 9), [RED, 0x2c5f78][k % 2], M(x + 4, 6.8, z + 2)]);
  }
  for (let z = -130; z < 200; z += 30)
    P.push(
      [box(0.6, 13, 0.6), 0x3d4a45, M(-12, 11.5, z)],
      [box(6, 0.5, 0.8), 0x3d4a45, M(-10, 18, z)],
      [ball(1, 6, 5), 0xffe08a, M(-7.4, 17.4, z)],
    );
  P.push(
    [box(180, 1.6, 13), 0x8a8578, M(0, 25, 222)],
    ...[-6, 6].map(k => [box(180, 2.4, 0.8), 0xb3152e, M(0, 27, 222 + k)]),
    ...[-86, -45, 14, 45, 86].map(x => [box(4, 20, 11), 0x9a9384, M(x, 15, 222)]),
    ...[-1, 1].map(s => [box(72, 1.6, 13), 0x8a8578, M(s * 123, 15, 222, 0, 0, -s * 0.29)]),
  );
  /* fabrika: testere çatılı hangar, bacalar, silolar, borular */
  P.push(...street(-150, 30, 13, 520), ...street(-290, 110, 290, 13), ...street(-290, -150, 260, 13), [
    box(150, 0.4, 210),
    0x7b766b,
    M(-262, 5, -20),
  ]);
  P.push(
    [box(90, 20, 76), 0xa06a50, M(-255, 15, -50)],
    ...[-30, -10, 10, 30].flatMap(k => [
      [box(88, 9, 1.4), 0x9fc3cc, M(-255, 28, -50 + k - 7, 0.15)],
      [box(90, 1.2, 20), 0x5b5550, M(-255, 28, -50 + k + 1, 0.42)],
    ]),
  );
  for (const [x, z, h] of [
    [-205, -100, 62],
    [-222, -112, 74],
    [-305, -100, 56],
  ])
    P.push(
      [cyl(3.4, 5, h, 12), 0xa8563f, M(x, 5 + h / 2, z)],
      [cyl(3.7, 3.7, 4, 12), CREAM, M(x, h - 2, z)],
      [cyl(3.5, 3.5, 2, 12), DARK, M(x, 5 + h, z)],
    );
  for (let k = 0; k < 6; k++)
    P.push(
      [cyl(9, 9, 30, 16), k % 2 ? 0xd9d2c4 : 0xc3beb2, M(-330 + (k % 2) * 21, 20, 6 + (k >> 1) * 22)],
      [ball(9, 16, 8), 0x8f9a9c, M(-330 + (k % 2) * 21, 35, 6 + (k >> 1) * 22, 0, 0, 0, 1, 0.45, 1)],
    );
  P.push(
    [cyl(1.4, 1.4, 70, 8), 0xffc53d, M(-272, 23, 26, 0, 0, Math.PI / 2)],
    [cyl(1.4, 1.4, 60, 8), 0xffc53d, M(-240, 23, 10, Math.PI / 2)],
  );
  for (const [x, z, r] of [
    [-190, 60, 15],
    [-216, 74, 11],
    [-188, 88, 12],
  ])
    P.push([new T.ConeGeometry(r, r * 0.8, 10), 0x2e2b2c, M(x, 5 + r * 0.4, z)]);
  /* konteyner sahası ve köprü vinç */
  P.push([box(170, 0.4, 150), 0x77736a, M(-270, 5, 195)]);
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 5; j++)
      for (let k = 0; k < 1 + Math.floor(rnd(i, j, 55) * 3.2); k++)
        P.push([
          box(14, 6, 6.4),
          [0xb3152e, 0x2c5f78, 0xd98a2b, 0x4f7a55, 0x8a8f91][Math.floor(rnd(i, j, 56 + k) * 5)],
          M(-340 + i * 17, 8.2 + k * 6, 140 + j * 24),
        ]);
  P.push(
    ...[-1, 1].flatMap(s => [-1, 1].map(t => [box(3, 46, 3), 0xffc53d, M(-270 + s * 84, 28, 190 + t * 14)])),
    ...[-14, 14].map(t => [box(176, 4, 3), 0xffc53d, M(-270, 52, 190 + t)]),
    [box(10, 6, 34), 0x4d5b63, M(-250, 56, 190)],
    [box(0.6, 18, 0.6), DARK, M(-250, 43, 190)],
    [box(14, 6, 6.4), 0xb3152e, M(-250, 32, 190)],
  );
  /* işçi evleri */
  for (let k = 0; k < 9; k++) P.push(...house(300 + k, -165 - k * 27, -172, Math.PI / 2));
  for (let k = 0; k < 5; k++) P.push(...house(320 + k, -400 - (k % 2) * 28, -90 + k * 40, 0));
  /* güney köyü */
  for (const z of [300, 345]) P.push(...street(0, z - 16, z > 320 ? 420 : 500, 10));
  for (const z of [305, 350, 392])
    for (let x = -250; x <= 260; x += 29) {
      q++;
      if (Math.abs(x) < 20 || garD(x, z) > 0.84 || (x > 130 && z < 310) || rnd(q, 9, 72) < 0.1) continue;
      P.push(...house(400 + q, x, z, Math.PI / 2 + (rnd(q, 8, 72) - 0.5) * 0.2));
    }
  /* iskeleler, tekneler ve deniz feneri */
  for (const x of [-120, -60, 70, 130]) {
    P.push(
      [box(7, 0.8, 120), 0x7a5a3f, M(x, 3.6, 590)],
      ...[0, 1, 2, 3].map(k => [cyl(0.7, 0.7, 9, 6), 0x4a3526, M(x + 3.4, 1.5, 550 + k * 30)]),
    );
    for (const s of [-1, 1])
      P.push(
        [ball(4, 10, 6), s > 0 ? 0xf1ece0 : 0x2c5f78, M(x + s * 9, 1.6, 610 + s * 9, 0, 0, 0, 1, 0.6, 2.6)],
        [box(4.4, 3.4, 5), s > 0 ? RED : CREAM, M(x + s * 9, 4.6, 612 + s * 9)],
      );
  }
  P.push(
    [cyl(5, 8, 44, 14), CREAM, M(235, 26, 455)],
    ...[0, 1, 2].map(k => [cyl(6.6 - k * 0.7, 7.1 - k * 0.7, 6, 14), RED, M(235, 12 + k * 13, 455)]),
    [cyl(5, 5, 6, 12), 0xffe08a, M(235, 51, 455)],
    [new T.ConeGeometry(6.5, 6, 12), RED, M(235, 57, 455)],
  );
  return merge(P);
};
const garTer = () => {
  const P = [],
    C = [],
    k = new T.Color(),
    N = 21,
    E = 651;
  for (let x = -E; x < E; x += N)
    for (let z = -E; z < E; z += N) {
      const a = garY(x, z),
        b = garY(x, z + N),
        c = garY(x + N, z + N),
        d = garY(x + N, z);
      if (Math.max(a, b, c, d) < -8) continue;
      const m = (a + b + c + d) / 4,
        u = x + N / 2,
        v = z + N / 2;
      let hex = 0x84a854;
      if (m < 4.2) hex = 0xf0d29a;
      else if (m > 74) hex = 0x9a8468;
      else if (m > 9) hex = 0x5c8f50;
      else if (u > -100 && u < 85 && v > -200 && v < 215) hex = rnd(x, z, 8) < 0.45 ? 0x9c8f6c : 0x8b9a5c;
      else if (u > 385 || v > 400) hex = rnd(x, z, 8) < 0.5 ? 0xc9b560 : 0x9db257;
      for (const t of [
        [x, a, z, x, b, z + N, x + N, d, z],
        [x, b, z + N, x + N, c, z + N, x + N, d, z],
      ]) {
        P.push(...t);
        k.setHex(hex).multiplyScalar(0.93 + rnd(x + t[2], z, 4) * 0.12);
        for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};
let garW = null,
  garB = null; /* sahnedeki ada; kasaba bir kez kurulur */
const garAda = {
  off: (i, j) => Math.abs(i) < 2 && (j === -2 || j === -3),
  height: (x, z) => (Math.abs(x) > 660 || Math.abs(z - GAR_Z) > 660 ? null : Math.max(-9, garY(x, z - GAR_Z))),
  open: () => {
    garW = new T.Group();
    garB = garB || kasabaG();
    const sh = new T.Mesh(new T.CircleGeometry(GAR_R * 1.12, 48).rotateX(-Math.PI / 2), shoalM);
    sh.position.y = 0.6;
    garW.add(new T.Mesh(garTer(), matF), new T.Mesh(garG, matF), new T.Mesh(garB, matF), sh);
    /* ağaçlar: dağda çam, boş yerlerde karışık, kıyıda palmiye */
    const A = [],
      B = [];
    for (let q = 0; q < 900 && A.length + B.length < 330; q++) {
      const a = rnd(q, 5, 91) * 6.283,
        r = Math.sqrt(rnd(q, 6, 91)) * GAR_R * 0.95,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r,
        h = garY(x, z),
        d = garD(x, z);
      if (h < 2 || h > 85 || (Math.abs(x) < 30 && z > -300)) continue;
      if (h < 7 && d < 0.84 && !(x < -100 && x > -140 && z > 0) && !(z > 235 && z < 292 && x < 0 && x > -160)) continue;
      (d > 0.84 ? B : A).push(M(x, h - 0.4, z, 0, a * 7, 0, 1.1 + rnd(q, 2, 91)));
    }
    for (const [l, G] of [
      [A, treeG],
      [B, palmG],
    ]) {
      const I = new T.InstancedMesh(G, matF, l.length);
      l.forEach((m, q) => I.setMatrixAt(q, m));
      I.frustumCulled = false;
      garW.add(I);
    }
    garW.position.z = GAR_Z;
    scene.add(garW);
  },
  close: () => {
    scene.remove(garW);
    garW.children.forEach(m => {
      if (m.isInstancedMesh) m.dispose();
      else if (m.geometry !== garG && m.geometry !== garB) m.geometry.dispose();
    });
    garW = null;
  },
  map: (g, K) => {
    g.fillStyle = '#a9b36a';
    g.beginPath();
    g.arc(-S.p.x * K, (GAR_Z - S.p.z) * K, GAR_R * 0.95 * K, 0, 7);
    g.fill();
  },
};
const wheels = [-8, -4, 4, 8].flatMap(z => [
  [cyl(1.4, 1.4, 6.6, 10), 0x23262a, M(0, 1.6, z, 0, 0, Math.PI / 2)],
  [cyl(0.6, 0.6, 7, 8), 0x8a8a7a, M(0, 1.6, z, 0, 0, Math.PI / 2)],
]);
/* tren parçaları, burun -Z */
const lokoG = merge([
  [box(7, 2, 23), 0x2c3035, M(0, 3)],
  [box(6.4, 5.5, 15), 0x4a525a, M(0, 6.6, -2.5)],
  [box(7.2, 8, 7), 0x3c434a, M(0, 7.8, 8)],
  [box(6.6, 2, 0.3), 0xffc53d, M(0, 9.8, 4.4)],
  [new T.ConeGeometry(4.6, 6, 4), 0xb3152e, M(0, 3.8, -13.5, -Math.PI / 2, 0.78)],
  [cyl(1.2, 1, 3.4, 10), DARK, M(0, 11, -7)],
  [ball(0.9), 0xffe08a, M(0, 7.6, -10.2)],
  [box(7.3, 1, 15.4), 0xb3152e, M(0, 5, -2.5)],
  ...wheels,
]);
const vagonG = merge([
  [box(7, 1.6, 23), 0x2c3035, M(0, 3)],
  [box(7, 7, 22), 0x5b6147, M(0, 7.2)],
  [box(7.5, 0.9, 22.6), 0x454a36, M(0, 11)],
  ...[-6, 0, 6].flatMap(z => [
    [box(7.2, 1.3, 2.6), 0x14181a, M(0, 8.8, z)],
    [box(7.3, 0.5, 4), 0x757c5c, M(0, 6, z)],
  ]),
  ...wheels,
]);
const topVagonG = merge([
  [box(7, 1.6, 23), 0x2c3035, M(0, 3)],
  [box(7, 4, 22), 0x4c5243, M(0, 5.6)],
  [box(7.2, 0.8, 22.4), 0xb3152e, M(0, 4.4)],
  [cyl(3.2, 3.6, 1.6, 12), 0x5b6147, M(0, 8.2)],
  ...wheels,
]);
const sdWreck = o => {
  o.m.geometry = ruinG;
  o.m.clear();
  o.m.scale.setScalar(0.65);
  o.vel.set(0, 0, 0);
  o.burn = 25;
  o.crew = 0;
  for (const q of men) if (q.st !== 'dead' && Math.hypot(q.x - o.p.x, q.z - o.p.z) < 18) killMan(q, o.p);
};
Object.assign(TY, {
  zirhli: { n: 'Zırhlı araç', hp: 80, r: 8, pt: 80, k: 1, y: 8.5, g: apcG, tg: apcT, ty: 5.2, onDie: sdWreck },
  loko: { n: 'Lokomotif', hp: 260, r: 11, pt: 300, k: 1.7, y: 12, g: lokoG, main: true, onDie: sdWreck },
  vagon: { n: 'Asker vagonu', hp: 150, r: 11, pt: 150, k: 1.4, y: 12, g: vagonG, onDie: sdWreck },
  topvagon: { n: 'Top vagonu', hp: 190, r: 11, pt: 200, k: 1.4, y: 12, g: topVagonG, tg: apcT, ty: 9, onDie: sdWreck },
});
const TRAIN = ['loko', 'topvagon', 'vagon', 'vagon', 'topvagon', 'vagon'];
/* hareketli hedef: tekerlekli, isteğe bağlı kuleli */
const sdUnit = (t, x, z) => {
  const o = addTg(t, x, z),
    D = TY[t];
  o.veh = true;
  o.vel = V();
  o.m.rotation.order = 'YXZ';
  if (D.tg) {
    o.tur = new T.Mesh(D.tg, matF);
    o.tur.position.y = D.ty;
    o.tur.rotation.order = 'YXZ';
    if (t === 'topvagon') o.tur.scale.setScalar(1.7);
    o.m.add(o.tur);
  }
  return o;
};
const sdMove = (o, x, z, yaw, dt) => {
  o.vel.set((x - o.p.x) / dt, 0, (z - o.p.z) / dt);
  o.p.x = o.m.position.x = x;
  o.p.z = o.m.position.z = z;
  o.yaw = o.m.rotation.y = yaw;
};
const sdWave = w => {
  const c = MS.c;
  Object.assign(MS, { w, q: SD.men[w], t: 0, brk: 0 });
  S.alert = true;
  if (w === 1) for (const s of [0, 1]) sdUnit('zirhli', c.x + 110, c.z).a = s * Math.PI;
  if (w > 1)
    [
      [-110, 80],
      [120, 130],
      [-120, -40],
    ].forEach(([x, z], i) => addHeli(c.x + x, c.z + z, i));
  if (w === 3) {
    MS.s = SD.tunnel - 6;
    MS.cars = TRAIN.map(t => ({ t, o: null }));
  }
  say(['', 'Dalga 1: garı askerler tutuyor', 'Dalga 2: helikopterler geliyor', 'Dalga 3: zırhlı tren!'][w], 2.6);
  for (let q = 0; q < 4; q++) tone(q % 2 ? 520 : 700, 0.3, q * 0.3, 'square', 0.05);
};
const sdStep = dt => {
  const c = MS.c;
  if (!MS.w) {
    if (Math.hypot(S.p.x - c.x, S.p.z - c.z) < 950) sdWave(1);
    return starStep(dt);
  }
  if (MS.q && (MS.t -= dt) <= 0) {
    MS.t = 0.32;
    MS.q--;
    /* gar kapılarından çıkarlar, 2. dalgada 5'i roketli */
    addMan(c.x + 28, c.z + [0, 30, 60][MS.q % 3], [-90, 20, -50, 70][MS.q % 4], MS.w > 1 && MS.q % 6 === 0);
  }
  for (const o of tgs) {
    if (!alive(o) || !o.vel) continue;
    if (o.t === 'zirhli') {
      o.a += dt * 0.09;
      const x = c.x + 95 * Math.cos(o.a) - 10,
        z = c.z + 20 + 170 * Math.sin(o.a);
      sdMove(o, x, z, Math.atan2(95 * Math.sin(o.a), -170 * Math.cos(o.a)), dt);
    }
    if (o.tur && !S.dead && !S.ground) {
      tmp.copy(S.p).sub(o.p);
      const d = tmp.length();
      o.tur.rotation.y = Math.atan2(-tmp.x, -tmp.z) - o.yaw;
      o.tur.rotation.x = clamp(Math.asin(clamp(tmp.y / d, -1, 1)), 0, 1.1);
      const big = o.t === 'topvagon';
      burstFire(
        o,
        dt,
        { R: big ? 520 : 430, n: big ? 7 : 5, rel: 2, sp: 355, spr: 0.11, dmg: 2.6 },
        t2.copy(o.p).clone(),
      );
    }
  }
  if (MS.cars) {
    const go = clamp((SD.stop - MS.s) * 0.5, 0, 26);
    MS.s += go * dt;
    MS.cars.forEach((k, i) => {
      const z = MS.s - i * 26;
      if (!k.o) {
        if (z < SD.tunnel) return;
        k.o = sdUnit(k.t, c.x, c.z + z);
        k.o.crew = k.t === 'vagon' ? SD.crew : 0;
      }
      const o = k.o;
      if (!alive(o)) return;
      sdMove(o, c.x, c.z + z, Math.PI, dt);
      if (!i && go > 2 && (MS.pf = (MS.pf || 0) - dt) <= 0) {
        MS.pf = 0.12;
        puff(o.p.x, 19, o.p.z + 7, 0x4a4548, 5, 2.4, R1(3), 9, -8, 6, 0, 0.6);
      }
      /* tren yavaşlayınca askerler iner */
      if (o.crew && go < 8 && (o.ct = (o.ct || 0) - dt) <= 0) {
        o.ct = 0.45;
        o.crew--;
        addMan(o.p.x + (o.crew % 2 ? 7 : -7), o.p.z, o.crew % 2 ? 45 : -45, o.crew === 4);
      }
    });
  }
  if (!enemyLeft() && !MS.brk) {
    MS.won = MS.w;
    MS.brk = MS.w < 3 ? 5 : 1e9;
  } else if (MS.brk && MS.w < 3 && (MS.brk -= dt) <= 0) sdWave(MS.w + 1);
  starStep(dt);
};
MIS.durak = {
  n: 'Son Durak',
  first: 60000,
  again: 20000,
  third: 60000,
  g: ['1. yıldız: 1. dalgayı temizle', '2. yıldız: 2. dalgayı temizle', '3. yıldız: zırhlı treni durdur, herkesi yen'],
  h: 'Terk edilmiş tren garında bol çatışma:',
  e: [
    '1. dalga: 25 asker, 2 zırhlı araç',
    "2. dalga: 30 asker, 5'i roketli, 3 helikopter",
    '3. dalga: asker dolu zırhlı tren, 3 helikopter',
  ],
  whole: true,
  world: garAda,
  kart: ['zirhli', 'heli', 'asker', 'roketci'],
  start: () => {
    MS = { c: { x: 0, z: GAR_Z }, w: 0, won: 0 };
    say('Hedef: adadaki eski tren garı', 3);
  },
  step: sdStep,
  count: () => MS.won,
  starTxt: n =>
    ['', '1 yıldız! Yeni dalga geliyor', '2 yıldız! Tünelden bir ses geliyor', '3 yıldız! Son durak temizlendi'][n],
  left: () =>
    troops() +
    (MS.q || 0) +
    tgs.reduce((a, o) => a + (alive(o) ? 1 + (o.crew || 0) : 0), 0) +
    (MS.cars ? MS.cars.reduce((a, k) => a + (k.o ? 0 : k.t === 'vagon' ? 1 + SD.crew : 1), 0) : 0),
  clear: () => {
    MS = null;
  },
  goal: () => (MS.w ? `Dalga ${MS.w}/3, düşman ${enemyLeft()}` : 'Gara uç'),
  result: troopResult,
  hurt: 0.26,
  reload: 1.7,
  huntMen: true,
};
