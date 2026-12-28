/* Başkent Baskını: başkent, kaçış vadisi, kollu robot, robot ordusu ve kral. */
/* Başkent kuzeyde (-Z), kaçış yolu güneye (+Z) uzanır. */
const BAZ = -1500 /* sarayın yeri */,
  BASUR = 880 /* surların yarıçapı */,
  BAMZ = BAZ + 330 /* büyük meydan */,
  BASON = 8300 /* yolun bittiği uçurum */,
  BAKIR = 0xa3182c; /* düşman kırmızısı */
const baX = z =>
  (170 * Math.sin((z + 400) * 0.0011) + 70 * Math.sin((z + 400) * 0.0029) * (1 - adim(z, 7400, 8200))) *
  adim(z, -600, 200);
const baEg = z => (baX(z + 12) - baX(z - 12)) / 24;
/* vadinin düz tabanının yarı genişliği */
const baGen = z => lerp(lerp(lerp(232, 150, adim(z, 4100, 4500)), 262, adim(z, 6500, 7000)), 900, adim(z, 7550, 8150));
const baHam = (x, z) => {
  const v = Math.abs(x - baX(z)),
    w = baGen(z),
    bog = adim(z, 4100, 4600) * (1 - adim(z, 6500, 7000)),
    /* başkentin çevresi ve vadinin ilk yarısı yüksek dağ */
    dag = 1 - adim(z, 1700, 3000),
    sirt =
      Math.abs(Math.sin(x * 0.0071 + 2.2 * Math.sin(z * 0.0037))) * 95 +
      rnd(Math.round(x / 60), Math.round(z / 60), 161) * 52,
    t = Math.min(
      adim(v, w, w + lerp(230 + dag * 110, 120, bog)),
      z < 0 ? adim(Math.hypot(x, z - BAZ), BASUR + 24, BASUR + 330) : 1,
    ),
    h =
      78 +
      34 * Math.sin(x * 0.0061 + z * 0.0043) +
      22 * Math.sin(z * 0.0117 - x * 0.0083) +
      130 * bog +
      dag * (175 + sirt);
  return lerp(5 + t * Math.max(26, h), -14, adim(z, BASON, BASON + 90));
};
const BAAD = 60,
  BAX0 = -1620,
  BAZ0 = -5400,
  BANX = 54,
  BANZ = 233;
let baIz = null;
const baKur0 = () => {
  if (baIz) return;
  baIz = new Float32Array((BANX + 1) * (BANZ + 1));
  for (let i = 0; i <= BANX; i++)
    for (let j = 0; j <= BANZ; j++) baIz[j * (BANX + 1) + i] = baHam(BAX0 + i * BAAD, BAZ0 + j * BAAD);
};
const baYer = (x, z) => {
  const a = (x - BAX0) / BAAD,
    b = (z - BAZ0) / BAAD;
  if (!baIz || a < 0 || b < 0 || a >= BANX || b >= BANZ) return -9;
  const i = a | 0,
    j = b | 0,
    u = a - i,
    v = b - j,
    k = j * (BANX + 1) + i,
    A = baIz[k],
    D = baIz[k + 1],
    E = baIz[k + BANX + 1],
    F = baIz[k + BANX + 2];
  return u + v < 1 ? A + (D - A) * u + (E - A) * v : F + (E - F) * (1 - u) + (D - F) * (1 - v);
};
/* 26 sıralık parçalar halinde arazi */
const baAraziG = j0 => {
  const P = [],
    C = [],
    k = new T.Color(),
    h = (i, j) => baIz[j * (BANX + 1) + i];
  for (let i = 0; i < BANX; i++)
    for (let j = j0; j < Math.min(BANZ, j0 + 26); j++) {
      const x = BAX0 + i * BAAD,
        z = BAZ0 + j * BAAD,
        X = x + BAAD,
        Z = z + BAAD,
        a = h(i, j),
        d = h(i + 1, j),
        e = h(i, j + 1),
        f = h(i + 1, j + 1);
      for (const [t, l] of [
        [
          [x, a, z, x, e, Z, X, d, z],
          [a, d, e],
        ],
        [
          [X, d, z, x, e, Z, X, f, Z],
          [f, d, e],
        ],
      ]) {
        P.push(...t);
        const m = (l[0] + l[1] + l[2]) / 3,
          q = Math.max(...l) - Math.min(...l),
          dag = z < 2500,
          kent = Math.hypot(x, z - BAZ) < BASUR + 30,
          bog = z > 4200 && z < 6700,
          san = z > 1700 && z < 4200;
        k.setHex(
          m < 3
            ? 0xe6d3a0
            : kent
              ? 0xb4a792
              : dag && m > 285
                ? 0xdfe6ec
                : dag && (q > 34 || m > 70)
                  ? m % 46 < 23
                    ? 0x5e656c
                    : 0x6d747a
                  : q > 40
                    ? bog
                      ? (m / 34) % 2 < 1
                        ? 0xa9623e
                        : 0xbf7a4e
                      : 0x8d8672
                    : m > 40
                      ? bog
                        ? 0xc48a58
                        : 0x7c9a58
                      : bog
                        ? 0xc79a68
                        : san
                          ? 0x9c9280
                          : dag
                            ? 0x6f7d58
                            : 0x8fa863,
        ).multiplyScalar(0.92 + rnd(x, z, t[1] | 0) * 0.12);
        for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};

/* --- Binalar --- */
const BAUS = {
  hq: [
    [-250, -40],
    [260, 60],
  ],
  hangar: [
    [-420, 330],
    [430, 330],
    [-520, -200],
  ],
  fuel: [
    [-330, 520],
    [540, -130],
  ],
  radar: [
    [-640, 120],
    [640, 170],
  ],
  aa: [
    [-190, 640],
    [200, 640],
    [-480, 90],
    [470, -330],
    [-170, -360],
    [-90, -620],
    [90, -620],
    [640, -20],
    [-700, 330],
    [330, 440],
    [-250, 260],
  ],
  kaletop: [
    [-560, 520],
    [560, 520],
    [-700, -300],
    [710, -270],
    [-160, 780],
    [160, 780],
    [-250, -640],
    [260, -640],
  ],
  kalkan: [
    [-300, 150],
    [310, 160],
    [-330, -200],
    [400, -90],
  ],
  sam: [
    [-60, 520],
    [330, -250],
    [-430, -420],
    [570, 230],
    [-560, 230],
  ],
};
let baKuO = null /* komuta kulesinin çarpışma kutusu */,
  baB = [],
  baBl = null; /* 80 m'lik karelerden binalara */
const baBinaKur = () => {
  if (baBl) return;
  baBl = new Map();
  const ek = (x, z, a, b, h, tip = 0) => {
    const o = [x, z, a, b, h, tip];
    baB.push(o);
    for (let i = Math.floor((x - a) / 80); i <= Math.floor((x + a) / 80); i++)
      for (let j = Math.floor((z - b) / 80); j <= Math.floor((z + b) / 80); j++) {
        const k = i + ',' + j;
        if (!baBl.has(k)) baBl.set(k, []);
        baBl.get(k).push(o);
      }
    return o;
  };
  /* sarayın basamakları ve gövdesi: çizimi ayrı */
  ek(0, BAZ, 120, 90, 16, 1);
  ek(0, BAZ, 86, 58, 62, 1);
  baKuO = ek(0, BAZ, 36, 34, 148, 1);
  for (const s of [-1, 1]) for (const t of [-1, 1]) ek(s * 100, BAZ + t * 66, 16, 16, 50, 1);
  const T0 = [];
  for (const t in BAUS) for (const [x, z] of BAUS[t]) T0.push([x, z]);
  for (let i = -11; i <= 11; i++)
    for (let j = -11; j <= 11; j++) {
      const x = i * 74 + (rnd(i, j, 101) - 0.5) * 10,
        z = j * 74 + (rnd(i, j, 102) - 0.5) * 10,
        d = Math.hypot(x, z);
      if (d > BASUR - 50 || d < 165 || Math.abs(x) < 52 || Math.abs(z) < 40 || rnd(i, j, 103) > 0.86) continue;
      if (Math.hypot(x, z - 330) < 175 || T0.some(q => Math.hypot(q[0] - x, q[1] - z) < 54)) continue;
      const u = 1 - d / BASUR;
      ek(
        x,
        BAZ + z,
        15 + rnd(i, j, 104) * 11,
        15 + rnd(i, j, 105) * 11,
        /* meydanın önü alçak kalır, saray görünsün */
        Math.abs(x) < 235 && z > 300 && z < 690 ? 13 : 16 + rnd(i, j, 106) * 26 + u * rnd(i, j, 107) * 95,
      );
    }
  /* surların dışından sanayiye kadar yol boyu mahalleler */
  for (let z = -300; z < 4000; z += 66)
    for (const s of [-1, 1])
      for (let q = 0; q < 2; q++) {
        const r = rnd(z, s, 110 + q),
          san = z > 1700;
        if (r > (san ? 0.5 : 0.84)) continue;
        const a = 15 + rnd(z, s, 112 + q) * 9;
        ek(
          baX(z) + s * (142 + q * 58 + r * 12),
          z + (rnd(z, s, 114 + q) - 0.5) * 14,
          a,
          14 + r * 14,
          san ? 14 + rnd(z, s, 116) * 20 : 24 + rnd(z, s, 118 + q) * (q ? 90 : 58),
        );
      }
};
const baY = (x, z) => {
  let h = baYer(x, z);
  if (h < 0 || !baBl) return h;
  const l = baBl.get(Math.floor(x / 80) + ',' + Math.floor(z / 80));
  if (l) for (const b of l) if (Math.abs(x - b[0]) < b[2] && Math.abs(z - b[1]) < b[3]) h = Math.max(h, 5 + b[4]);
  /* sur: güneyde ve kuzeyde kapı var */
  if (z < -500 && Math.abs(Math.hypot(x, z - BAZ) - BASUR) < 9 && Math.abs(x) > 62) h = Math.max(h, 41);
  return h;
};
/* saray, surlar, meydan, caddeler */
const baKentG = () => {
  const P = [],
    K = [],
    G = [];
  P.push(
    /* meydan */
    [cyl(150, 150, 0.7, 40), 0x8f8676, M(0, 5.2, BAMZ)],
    [cyl(120, 120, 0.8, 40), 0xa89d88, M(0, 5.25, BAMZ)],
    [new T.TorusGeometry(92, 3, 3, 40).rotateX(Math.PI / 2), BAKIR, M(0, 5, BAMZ)],
    [box(40, 0.5, 900), 0x5b5754, M(0, 5.05, BAZ + 480)],
    [box(1640, 0.5, 26), 0x5b5754, M(0, 5.03, BAZ)],
    [box(40, 0.5, 700), 0x5b5754, M(0, 5.05, BAZ - 440)],
  );
  const N = 64;
  for (let k = 0; k < N; k++) {
    const a = ((k + 0.5) / N) * 6.2832,
      x = Math.sin(a) * BASUR,
      z = BAZ + Math.cos(a) * BASUR;
    if (Math.abs(x) < 70) continue;
    const D = z < BAZ ? K : G;
    D.push([box(88, 36, 13), 0x7f828a, M(x, 23, z, 0, a)], [box(88, 4, 16), 0x5f636c, M(x, 42, z, 0, a)]);
    /* mazgal dişleri */
    for (const q of [-33, -11, 11, 33])
      D.push([
        box(11, 6, 5),
        0x7f828a,
        M(x + Math.cos(a) * q + Math.sin(a) * 5, 46, z - Math.sin(a) * q + Math.cos(a) * 5, 0, a),
      ]);
    if (k % 4 === 1)
      D.push(
        [box(34, 58, 34), 0x6d7078, M(x, 33, z, 0, a)],
        [box(40, 7, 40), 0x353a43, M(x, 64, z, 0, a)],
        [box(35, 3, 35), 0xff5a2a, M(x, 56, z, 0, a)],
      );
  }
  for (const z of [BAZ + BASUR, BAZ - BASUR])
    (z < BAZ ? K : G).push(
      ...[-1, 1].flatMap(s => [
        [box(28, 76, 32), 0x6d7078, M(s * 68, 43, z)],
        [box(34, 8, 38), 0x353a43, M(s * 68, 84, z)],
        [box(29, 3, 33), 0xff5a2a, M(s * 68, 70, z)],
      ]),
      [box(136, 14, 22), 0x5f636c, M(0, 72, z)],
    );
  /* heykeller ve bayraklar: cadde boyu */
  for (let q = 0; q < 9; q++)
    for (const s of [-1, 1]) {
      const z = BAZ + 500 + q * 44;
      P.push([cyl(0.5, 0.7, 26, 5), DARK, M(s * 29, 18, z)], [box(0.5, 13, 7), BAKIR, M(s * 29, 23, z + 4)]);
    }
  return [P, K, G].map(merge);
};
/* kaçış yolu: asfalt, sanayi bacaları, depolar, elektrik direkleri, kayalar */
const baYolG = () => {
  const P = [];
  for (let z = -620; z < BASON - 40; z += 60) {
    const L = 61 / Math.cos(Math.atan(baEg(z + 30)));
    P.push([box(30, 0.6, L), 0x55515a, M(baX(z + 30), 5.1, z + 30, 0, Math.atan(baEg(z + 30)))]);
    if ((z / 60) % 2 === 0)
      P.push([box(1, 0.7, 24), 0xfff1d8, M(baX(z + 30), 5.15, z + 30, 0, Math.atan(baEg(z + 30)))]);
  }
  for (let q = 0; q < 34; q++) {
    const z = 1750 + q * 70,
      s = q % 2 ? 1 : -1,
      x = baX(z) + s * (150 + rnd(q, 1, 120) * 60);
    if (q % 3 === 0)
      P.push(
        [cyl(7, 11, 120, 10), 0x9b5a46, M(x, 64, z)],
        [cyl(7.4, 7.6, 8, 10), 0xf2ead8, M(x, 108, z)],
        [cyl(7.2, 7.2, 5, 10), 0x2b2724, M(x, 124, z)],
      );
    else if (q % 3 === 1)
      P.push(
        [cyl(20, 20, 26, 14), 0xd8d0c0, M(x, 17, z)],
        [cyl(20.3, 20.3, 4, 14), BAKIR, M(x, 22, z)],
        [ball(20, 14, 6), 0xbfb6a4, M(x, 30, z, 0, 0, 0, 1, 0.3, 1)],
      );
    else
      P.push(
        [box(5, 86, 5), 0xe0a020, M(x, 46, z)],
        [box(100, 5, 5), 0xe0a020, M(x - s * 28, 90, z)],
        [box(12, 8, 8), 0x5b5754, M(x + s * 18, 86, z)],
        [box(1, 40, 1), DARK, M(x - s * 60, 68, z)],
      );
  }
  for (let q = 0; q < 46; q++) {
    const z = 4250 + q * 53,
      s = q % 2 ? 1 : -1,
      b = 9 + rnd(q, 2, 121) * 20;
    P.push([
      new T.DodecahedronGeometry(b),
      q % 3 ? 0xa9623e : 0xbf7a4e,
      M(baX(z) + s * (baGen(z) - 12 + rnd(q, 3, 121) * 40), 6, z, q, q, 0, 1, 1.3, 1),
    ]);
  }
  return merge(P);
};
/* yıkılan kule: taban y 0, boyu 260 */
const baKuleG = merge([
  [box(24, 200, 24), 0x7d8596, M(0, 100)],
  ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(q => [box(24.8, 7, 24.8), 0x33485a, M(0, 14 + q * 19)]),
  [box(17, 40, 17), 0x94897e, M(0, 218)],
  [box(19, 4, 19), BAKIR, M(0, 200)],
  [cyl(0.8, 1.4, 24, 5), DARK, M(0, 249)],
]);
/* yolu enine kesen köprü */
const baKoprG = merge([
  [box(330, 10, 16), 0x8f8676, M()],
  [box(330, 4, 19), 0x6d6558, M(0, 6)],
  ...Array.from({ length: 11 }, (_, q) => [box(4, 5, 20), BAKIR, M(-150 + q * 30, 9)]),
  ...[-1, 1].map(s => [box(15, 220, 17), 0x9d8f75, M(s * 128, -106)]),
]);
/* dev ayak: taban y 0 */
const baAyakG = merge([
  [box(46, 13, 62), 0x2c3038, M(0, 6.5, 5)],
  ...[-1, 0, 1].map(s => [new T.ConeGeometry(8, 26, 5), 0x8f8794, M(s * 15, 6, 42, Math.PI / 2)]),
  [cyl(15, 20, 40, 9), 0x3a4048, M(0, 30)],
  [ball(21, 10, 7), 0x2c3038, M(0, 56)],
  [box(30, 150, 28), 0x24272d, M(0, 134)],
  [box(34, 60, 10), 0x4b525d, M(0, 120, 14)],
  [box(8, 90, 31), 0xff3a1c, M(0, 136)],
  [cyl(19, 15, 190, 9), 0x3a4048, M(0, 300)],
]);
/* boğazdaki taş kemer */
const baKemG = merge([
  [new T.TorusGeometry(138, 24, 6, 13, Math.PI), 0xa9623e, M()],
  [new T.DodecahedronGeometry(34), 0xbf7a4e, M(-138, 0)],
  [new T.DodecahedronGeometry(34), 0xbf7a4e, M(138, 0)],
]);

/* --- Düşmanın robotları: Kızıl Göz'ün parçasından türetilmiş, yamalı, haki --- */
const baAskG = ucG(0x5b6340, BAKIR, [
  [box(0.24, 0.26, 0.6), 0x7a5a3c, M(0.56, 1.42, -0.6)],
  ...[-0.06, 0.06].map(x => [cyl(0.045, 0.045, 0.8, 6), 0x3a4048, M(0.56 + x, 1.44, -1.15, Math.PI / 2)]),
  [box(0.3, 0.3, 0.05), 0x9a6a3a, M(-0.1, 1.4, -0.27, 0.12, 0, 0.3)],
  [cyl(0.02, 0.02, 0.5, 4), 0xd8cfb8, M(0.12, 2.2, 0.1)],
]);
/* Demir Yumruk: 112 m, gövdesi kalça hizasında (y 48) */
const DYK = 0x5b6340,
  DYK2 = 0x474d33,
  DYP = 0x8a5a38; /* paslı yama */
const dyBacG = merge([
  [box(24, 26, 26), DYK2, M(0, -8)],
  [cyl(8, 8, 28, 10), 0x3a4048, M(0, -20, 0, 0, 0, Math.PI / 2)],
  [box(20, 26, 22), DYK, M(0, -32)],
  [box(21, 9, 5), DYP, M(2, -28, -11.5, 0, 0, 0.2)],
  [box(30, 10, 44), DYK2, M(0, -43, -6)],
  [box(31, 3, 45), BAKIR, M(0, -39, -6)],
]);
const dyGovG = merge([
  [box(52, 12, 34), DYK2, M(0, 4)],
  [box(64, 40, 42), DYK, M(0, 30)],
  [box(78, 14, 36), DYK2, M(0, 48)],
  /* göğüs: perçinli yamalar ve bayrak */
  [box(26, 18, 3), DYP, M(-15, 34, -21.5, 0, 0, 0.12)],
  [box(18, 14, 3), 0x9aa2ad, M(16, 24, -21.6, 0, 0, -0.2)],
  [box(16, 30, 2), BAKIR, M(18, 40, -22.4)],
  [cyl(4.4, 4.4, 1, 12), 0xf6d673, M(18, 43, -23.4, Math.PI / 2)],
  ...Array.from({ length: 10 }, (_, q) => [ball(1.4, 6, 4), 0xd8cfb8, M(-28 + q * 6.2, 14, -21.5)]),
  /* sırttaki kazan ve bacalar */
  [cyl(17, 17, 44, 14), 0x6d5a48, M(0, 32, 28, 0, 0, Math.PI / 2)],
  ...[-1, 1].flatMap(s => [
    [cyl(4, 5, 40, 8), 0x3a4048, M(s * 17, 68, 26)],
    [cyl(5, 5, 4, 8), BAKIR, M(s * 17, 87, 26)],
    [ball(13, 10, 8), DYK2, M(s * 40, 46)],
  ]),
  /* kafa: kalın miğfer, tek yatay yarık */
  [cyl(11, 15, 9, 10), 0x3a4048, M(0, 57)],
  [box(28, 20, 26), DYK, M(0, 69, -3)],
  [box(32, 7, 30), DYK2, M(0, 79, -3)],
  [box(6, 9, 32), BAKIR, M(0, 85, -3)],
  [box(22, 3.4, 2), 0xffd35a, M(0, 70, -16.6)],
  ...[-1, 1].map(s => [new T.ConeGeometry(3.4, 20, 6), 0xd8cfb8, M(s * 17, 86, -3, 0, 0, s * -0.5)]),
]);
/* sol kol: çekiç yumruk; omuzdan başlar */
const dySolG = merge([
  [box(20, 34, 22), DYK, M(-6, -14)],
  [box(17, 34, 18), DYK2, M(-9, -42, -6, 0.3)],
  [box(30, 24, 32), 0x3a4048, M(-10, -66, -14)],
  [box(32, 6, 34), BAKIR, M(-10, -60, -14)],
  ...[-1, 0, 1].map(q => [new T.ConeGeometry(4, 13, 5), 0x9aa2ad, M(-10 + q * 9, -82, -14, Math.PI)]),
]);
const dyKalpG = merge([
  [cyl(10, 10, 4, 12).rotateX(Math.PI / 2), 0x3a4048, M()],
  [cyl(7.6, 7.6, 5, 12).rotateX(Math.PI / 2), 0xff3a1c, M()],
]);
const dyKabG = merge([
  [box(15, 15, 15), 0x3a4048, M()],
  [box(16, 4, 16), 0xe0a020, M(0, 5)],
  [ball(6.4, 10, 7), 0xff5a30, M(0, 0, -6)],
  [ball(6.4, 10, 7), 0xff5a30, M(0, 0, 6)],
]);
const dyKur = () => {
  kolG2 = kolG2 || [kolGG(-1), kolGG(1)];
  const m = new T.Group(),
    gov = new T.Group(),
    bac = [-1, 1].map(s => {
      const b = new T.Mesh(dyBacG, matF);
      b.position.set(s * 19, 48, 0);
      m.add(b);
      return b;
    }),
    sol = new T.Mesh(dySolG, matF),
    kol = new T.Mesh(kolG2[1], gozM),
    kalp = new T.Mesh(dyKalpG, parlak);
  gov.position.y = 48;
  sol.position.set(-46, 46, 0);
  kol.position.set(34, 50, 4);
  kalp.position.set(-2, 20, -22);
  const kab = [
    [-34, 60, 4],
    [36, 62, 8],
    [0, 40, 44],
  ].map(p => {
    const k = new T.Mesh(dyKabG, parlak);
    k.position.set(...p);
    gov.add(k);
    return k;
  });
  gov.add(new T.Mesh(dyGovG, matF), sol, kol, kalp);
  m.add(gov);
  m.rotation.order = 'YXZ';
  return { m, gov, bac, sol, kol, kalp, kab, p: V(0, 5, BAMZ), yaw: 0, hz: 0, ad: 0 };
};
const dyPoz = (R, dt) => {
  R.ad += R.hz * dt * 0.05;
  const s = Math.sin(R.ad);
  R.bac[0].rotation.x = s * 0.4;
  R.bac[1].rotation.x = -s * 0.4;
  R.gov.position.y = 48 + Math.abs(Math.cos(R.ad)) * 2 * Math.min(1, R.hz / 8);
  R.gov.rotation.z = s * 0.03;
  R.sol.rotation.x = -s * 0.3 - (R.vur || 0) * 1.5;
  R.m.position.copy(R.p);
  R.m.rotation.y = R.yaw;
  R.m.updateMatrixWorld();
};

/* --- Robot ordusu --- */
/* koşan robot: 11 m, önü +Z */
const baKosG = merge([
  [box(4.4, 4.4, 2.8), 0x24272d, M(0, 7.2, 0, 0.3)],
  [box(5.6, 1.4, 3), 0x4b525d, M(0, 9.2, 0.6)],
  [box(2, 2, 2.2), 0x2c3038, M(0, 10.6, 1.4)],
  [box(1.7, 0.6, 0.4), 0xff3a1c, M(0, 10.8, 2.6)],
  [box(1.3, 5, 1.5), 0x15171b, M(-1.3, 2.9, 1.7, -0.6)],
  [box(1.3, 5, 1.5), 0x15171b, M(1.3, 2.9, -1.6, 0.6)],
  [box(1.1, 4.4, 1.2), 0x3a4048, M(-3.1, 6.6, 1.8, -1.1)],
  [box(1.1, 4.4, 1.2), 0x3a4048, M(3.1, 6.6, -1, 0.7)],
]);
/* yürüyen dev: 170 m, önü +Z; bacaklar ayrı */
const baDevG = merge([
  [box(70, 40, 46), 0x24272d, M(0, 104)],
  [box(96, 22, 40), 0x3a4048, M(0, 128)],
  [box(30, 24, 30), 0x2c3038, M(0, 150, 8)],
  [box(24, 4, 3), 0xff3a1c, M(0, 152, 24)],
  [box(10, 30, 4), 0xff3a1c, M(0, 112, 24)],
  ...[-1, 1].flatMap(s => [
    [new T.ConeGeometry(6, 40, 5), 0x4b525d, M(s * 18, 172, 6, 0, 0, s * -0.5)],
    [box(18, 56, 20), 0x2c3038, M(s * 56, 100, 6, -0.3)],
    [box(24, 44, 26), 0x3a4048, M(s * 58, 62, 22, -0.5)],
    [new T.ConeGeometry(9, 36, 5), 0x4b525d, M(s * 44, 156, -8, -0.3, 0, s * -0.4)],
  ]),
]);
const baDbG = merge([
  [box(24, 50, 26), 0x2c3038, M(0, -22)],
  [box(18, 44, 20), 0x24272d, M(0, -62)],
  [box(30, 10, 44), 0x3a4048, M(0, -84, 6)],
]);
/* W: g dalganın grubu, ön safı z = 0; arkası -Z */
const baOrduKur = () => {
  const g = new T.Group(),
    own = [],
    kur = (G, mat, l, r, cz) => {
      const G2 = G.clone();
      G2.boundingSphere = new T.Sphere(V(0, 30, cz), r);
      const I = new T.InstancedMesh(G2, mat, l.length);
      l.forEach((m, q) => I.setMatrixAt(q, m));
      own.push(G2, I);
      g.add(I);
      return I;
    };
  /* üç ayrı adımda koşan ön saflar */
  const kos = [0, 1, 2].map(k =>
    kur(
      baKosG,
      matF,
      Array.from({ length: 190 }, (_, q) => {
        const u = rnd(q, k, 131),
          z = -Math.pow(u, 1.5) * 560,
          s = 1 + rnd(q, k, 133) * 0.7;
        return M((rnd(q, k, 132) - 0.5) * (560 + u * 1900), 5, z, 0, (rnd(q, k, 134) - 0.5) * 0.4, 0, s);
      }),
      1100,
      -280,
    ),
  );
  /* arkadaki kalabalık: sık dişli karanlık şeritler */
  const P = [],
    C = [],
    k = new T.Color();
  for (let r = 0; r < 26; r++) {
    const z = -330 - r * r * 3.4,
      W0 = 1000 + r * 60,
      n = 170;
    for (let q = 0; q < n; q++) {
      const x = ((q + rnd(q, r, 135)) / n - 0.5) * 2 * W0,
        w = (W0 / n) * 1.5,
        h = 11 + rnd(q, r, 136) * 9 + r * 0.5;
      const y = z + (rnd(r, q, 142) - 0.5) * (60 + r * 6);
      P.push(x - w, 3, y, x + w, 3, y, x + (rnd(q, r, 137) - 0.5) * w, 5 + h, y);
      k.setHex(0x1b1a20).multiplyScalar(0.8 + rnd(q, r, 138) * 0.7);
      for (let i = 0; i < 3; i++) C.push(k.r, k.g, k.b);
    }
  }
  const sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  sg.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  const sm = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  g.add(new T.Mesh(sg, sm));
  /* gözler: yakından uzağa sıralı, sırayla yanar */
  const N = 15000,
    E = [];
  for (let q = 0; q < N; q++) {
    const u = q / N,
      z = -20 - Math.pow(u, 1.6) * 2500;
    E.push((rnd(q, 1, 139) - 0.5) * (1500 + u * 2300), 12 + rnd(q, 2, 139) * 9 + u * 20, z);
  }
  const eg = new T.BufferGeometry();
  eg.setAttribute('position', new T.Float32BufferAttribute(E, 3));
  const em = new T.PointsMaterial({ color: 0xff3018, size: 5, fog: false, transparent: true, opacity: 0.95 }),
    goz = new T.Points(eg, em);
  g.add(goz);
  own.push(sg, sm, eg, em);
  /* yürüyen devler */
  const dev = [
    [-330, -240],
    [310, -330],
    [-90, -520],
    [520, -640],
    [-560, -700],
    [170, -900],
    [-300, -1150],
    [640, -1250],
    [-760, -1350],
  ].map(([x, z], q) => {
    const d = new T.Group();
    d.add(new T.Mesh(baDevG, matF));
    d.b = [-1, 1].map(s => {
      const b = new T.Mesh(baDbG, matF);
      b.position.set(s * 22, 90, 0);
      d.add(b);
      return b;
    });
    d.x = x;
    d.f = q * 1.9;
    d.position.set(x, 5, z);
    d.scale.setScalar(0.85 + (q % 3) * 0.2);
    g.add(d);
    return d;
  });
  g.visible = false;
  scene.add(g);
  return { g, own, kos, goz, dev, sg, N, k: 0, z: 0, hz: 0 };
};
const baOrduPoz = (W, z) => {
  W.z = z;
  W.g.position.set(baX(z), 0, z);
  const a = S.t * 11;
  W.kos.forEach((I, q) => {
    I.position.y = W.hz ? Math.abs(Math.sin(a + q * 1.05)) * 3.2 : 0;
    I.position.z = W.hz ? Math.sin(a * 0.5 + q * 2) * 9 : 0;
  });
  for (const d of W.dev) {
    const s = Math.sin(S.t * 3 + d.f) * (W.hz ? 1 : 0.05);
    d.b[0].rotation.x = s * 0.55;
    d.b[1].rotation.x = -s * 0.55;
    d.rotation.z = s * 0.05;
    /* vadide iki yana sıkışır */
    d.position.x = Math.sign(d.x) * Math.min(Math.abs(d.x), baGen(z + d.position.z) + 40);
    d.position.y = Math.max(0, baYer(d.position.x + baX(z), z + d.position.z)) + Math.abs(s) * 5;
  }
};
/* ordu tepelere de tırmanır: herkesi bulunduğu yerin yüksekliğine koyar */
const baOrduYer = W => {
  const x0 = baX(W.z);
  for (const G of [W.goz.geometry, W.sg]) {
    const p = G.attributes.position,
      a = p.array;
    W.y0 = W.y0 || new Map();
    if (!W.y0.has(G)) W.y0.set(G, a.slice());
    const o = W.y0.get(G);
    for (let q = 0; q < a.length; q += 3) {
      const h = baYer(a[q] + x0, a[q + 2] + W.z);
      a[q + 1] = h < 1 ? -60 : o[q + 1] + h - 5;
    }
    p.needsUpdate = true;
  }
  for (const I of W.kos) {
    for (let q = 0; q < I.count; q++) {
      const a = I.instanceMatrix.array,
        h = baYer(a[q * 16 + 12] + x0, a[q * 16 + 14] + W.z);
      a[q * 16 + 13] = h < 1 ? -60 : h;
    }
    I.instanceMatrix.needsUpdate = true;
  }
};
const baOrduSil = W => {
  scene.remove(W.g);
  W.own.forEach(o => o.dispose());
};

/* --- Kral: 100 birim boyunda, sahnede büyütülür; önü +Z --- */
const KRS = 0x15151b,
  KRG = 0xb98a2e,
  KRTAS = [0xff3322, 0x3a8cff, 0xa040ff, 0x35e06a, 0xffd040];
const krG = merge([
  /* uzun zırh etek: iç içe levhalar */
  ...Array.from({ length: 9 }, (_, q) => {
    const a = (q / 9) * 6.283;
    return [
      box(9, 50, 2),
      q % 2 ? KRS : 0x20202a,
      M(Math.sin(a) * 9.5, 25, Math.cos(a) * 9.5, Math.cos(a) * -0.13, a, Math.sin(a) * 0.13),
    ];
  }),
  ...Array.from({ length: 9 }, (_, q) => {
    const a = (q / 9) * 6.283;
    return [box(9.4, 1.6, 2.6), KRG, M(Math.sin(a) * 12.8, 2, Math.cos(a) * 12.8, 0, a)];
  }),
  [cyl(8, 6, 8, 10), KRG, M(0, 50)],
  [cyl(13, 7, 24, 8), KRS, M(0, 65, 0, 0, Math.PI / 8, 0, 1, 1, 0.62)],
  [new T.TorusGeometry(9, 0.9, 5, 16, Math.PI), KRG, M(0, 67, 8, 0, 0, Math.PI)],
  /* omuzlar */
  ...[-1, 1].flatMap(s => [
    [ball(6, 10, 7), KRS, M(s * 15, 76)],
    [new T.ConeGeometry(4, 20, 5), KRG, M(s * 20, 84, -1, 0, 0, s * -0.7)],
    [new T.ConeGeometry(2.6, 14, 5), KRG, M(s * 15, 86, -1, 0, 0, s * -0.35)],
  ]),
  /* sol kol yanda, yumruk */
  [box(4.6, 20, 5), KRS, M(-17, 63, 0, 0, 0, -0.1)],
  [box(4, 18, 4.4), 0x20202a, M(-18, 46, 2, -0.2)],
  [box(5, 5, 5), KRG, M(-18, 36, 4)],
  /* baş: ince uzun, ağzı yok */
  [cyl(2.6, 3.4, 5, 8), KRS, M(0, 79)],
  [ball(5.4, 12, 9), 0x20202a, M(0, 87, 0, 0, 0, 0, 0.82, 1.3, 0.95)],
  [box(1, 8, 1.4), KRG, M(0, 90, 4.6, -0.2)],
  ...[-1, 1].map(s => [box(1.6, 9, 3), KRG, M(s * 4.4, 86, 1, 0, 0, s * 0.08)]),
  /* yırtık pelerin */
  ...Array.from({ length: 9 }, (_, q) => {
    const h = 62 + rnd(q, 1, 141) * 16;
    return [
      box(4.6, h, 0.7),
      q % 3 ? 0x5a0f18 : 0x45101a,
      M((q - 4) * 4.4, 78 - h / 2, -9 - Math.abs(q - 4) * -0.5, 0.13 + (q % 2) * 0.03, 0, (q - 4) * 0.035),
    ];
  }),
]);
const krGozG = merge([-1, 1].map(s => [box(2.6, 0.7, 0.6), 0xffe0a0, M(s * 2, 88, 4.9, 0, 0, s * 0.28)]));
const krTasG = merge(
  KRTAS.map((c, q) => {
    const a = Math.PI + ((q + 0.5) / 5) * Math.PI;
    return [new T.OctahedronGeometry(1.9), c, M(Math.cos(a) * 9, 67 + Math.sin(a) * 9, 8.6)];
  }),
);
const krTacG = merge([
  [new T.TorusGeometry(6.4, 0.6, 5, 20, 5.2).rotateX(Math.PI / 2), KRG, M()],
  ...[0, 1, 2, 3, 4, 5, 6].map(q => [
    new T.ConeGeometry(0.9, q % 3 ? 6 : 10, 4),
    KRG,
    M(Math.cos(q * 0.8) * 6.4, q % 3 ? 3 : 5, -Math.sin(q * 0.8) * 6.4),
  ]),
]);
/* asayı tutan sağ kol: omuzdan başlar, +Z'ye uzanınca işaret eder */
const krKolG = merge([
  [box(4.8, 20, 5), KRS, M(0, -9)],
  [box(4.2, 19, 4.6), 0x20202a, M(0, -27)],
  [box(5.4, 5.4, 5.4), KRG, M(0, -38)],
  [cyl(0.9, 0.9, 96, 7), KRG, M(0, -44, 0)],
  [new T.TorusGeometry(6.4, 1, 6, 16, 4.5), KRG, M(0, -98, 0, 0, 0, -2.25 - Math.PI / 2 + Math.PI)],
  [new T.ConeGeometry(1.6, 9, 5), KRG, M(0, 7, 0)],
]);
const krAsG = new T.OctahedronGeometry(4);
const kralKur = () => {
  const g = new T.Group(),
    kol = new T.Group(),
    tac = new T.Mesh(krTacG, matF),
    as = new T.Mesh(krAsG, new T.MeshBasicMaterial({ color: 0xfff0b0, fog: false }));
  /* taşlar ve gözler sisin içinden de seçilir */
  const pm = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  tac.position.y = 97;
  kol.position.set(17, 74, 0);
  as.position.y = -98;
  kol.add(new T.Mesh(krKolG, matF), as);
  g.add(new T.Mesh(krG, matF), new T.Mesh(krGozG, pm), new T.Mesh(krTasG, pm), tac, kol);
  g.visible = false;
  scene.add(g);
  return { g, kol, tac, as, pm };
};
