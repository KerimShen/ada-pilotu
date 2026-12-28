/* Sürü görevinin modelleri ve sürünün girdiği şekiller. */
const DRR = 0x3b414c,
  DRK = 0x23262d;
/* küçük dron: dört kollu, önü -Z */
const drG = merge([
  [new T.OctahedronGeometry(1.15, 0), DRR, M(0, 0, 0, 0, Math.PI / 4, 0, 1, 0.55, 1.35)],
  ...[-1, 1].flatMap(x =>
    [-1, 1].flatMap(z => [
      [box(1.9, 0.16, 0.26), DRK, M(x * 1.05, 0.1, z * 0.95, 0, x * z * 0.75)],
      [cyl(0.95, 0.95, 0.09, 7), 0x6d7684, M(x * 1.75, 0.28, z * 1.6)],
    ]),
  ),
]);
const drGoz = new T.OctahedronGeometry(0.62, 0).translate(0, 0, -1.25);
/* beyin dron: ortada parlayan çekirdek, çevresinde kafes ve antenler */
const beyG = merge([
  ...[0, 1, 2].map(q => [new T.TorusGeometry(5.2, 0.42, 5, 8), DRR, M(0, 0, 0, 0, (q * Math.PI) / 3)]),
  [new T.TorusGeometry(6.6, 0.7, 4, 6).rotateX(Math.PI / 2), KEM, M()],
  ...[0, 1, 2, 3, 4, 5].flatMap(q => {
    const a = q * 1.047;
    return [
      [
        new T.ConeGeometry(0.6, 5, 4),
        0x8f1d1d,
        M(Math.sin(a) * 8.6, 0, Math.cos(a) * 8.6, Math.PI / 2, 0, 0).premultiply(M()),
      ],
      [cyl(1.9, 1.9, 0.14, 8), 0x6d7684, M(Math.sin(a) * 7.6, 1.4, Math.cos(a) * 7.6)],
    ];
  }),
  [new T.ConeGeometry(0.4, 6, 5), KEM, M(0, 8)],
]);
const beyIsG = new T.IcosahedronGeometry(3.4, 1);
const beyMesh = () => {
  const m = new T.Mesh(beyG, matF);
  m.is = new T.Mesh(beyIsG, new T.MeshBasicMaterial({ color: 0xff5a2a }));
  m.add(m.is);
  return m;
};
/* --- Kovan: 170 m genişliğinde uçan dron fabrikası --- */
const petek = (r, h) => new T.CylinderGeometry(r, r, h, 6);
const kovG = merge([
  [petek(52, 26), 0x343a45, M()],
  [petek(56, 5), KEM, M(0, 0)],
  [petek(40, 16), 0x4b525d, M(0, 20)],
  [petek(26, 12), 0x343a45, M(0, 33)],
  [petek(40, 14), 0x23262d, M(0, -19)],
  [petek(20, 14), 0x4b525d, M(0, -31)],
  [new T.ConeGeometry(3, 40, 6), KEM, M(0, 58)],
  ...[0, 1, 2, 3, 4, 5].flatMap(q => {
    const a = (q * Math.PI) / 3,
      D = M(0, 0, 0, 0, a);
    return [
      /* altı yan petek ve bağlayan kol */
      [box(10, 9, 26), 0x4b525d, D.clone().multiply(M(0, 0, 54))],
      [petek(17, 20), q % 2 ? 0x343a45 : 0x5a2420, D.clone().multiply(M(0, 0, 72))],
      [petek(18.5, 3.5), KEM, D.clone().multiply(M(0, 6, 72))],
      [new T.ConeGeometry(4.5, 20, 6), 0x23262d, D.clone().multiply(M(0, -19, 72, Math.PI))],
      [box(4, 3, 22), 0x8f1d1d, D.clone().multiply(M(0, 5.6, 54))],
    ];
  }),
]);
/* gövdeye dizili parlak petek gözleri */
const kovIsG = merge(
  [0, 1, 2, 3, 4, 5].flatMap(q => {
    const D = M(0, 0, 0, 0, (q * Math.PI) / 3 + Math.PI / 6);
    return [
      ...[-1, 0, 1].flatMap(x => [
        [petek(4.2, 1).rotateX(Math.PI / 2), x ? 0xffa030 : 0xff6a1c, D.clone().multiply(M(x * 11, 5.6, 45.2))],
        [petek(3.4, 1).rotateX(Math.PI / 2), 0xffa030, D.clone().multiply(M(x * 8, 20, 34.8))],
      ]),
      [petek(4.2, 1).rotateX(Math.PI / 2), 0xffa030, D.clone().multiply(M(0, -6.5, 45.2))],
    ];
  }),
);
/* üretim kapısı: yan peteğin dışında dev, parlak ağız */
const kapG = merge([
    [petek(13, 5).rotateX(Math.PI / 2), 0x8f1d1d, M()],
    [new T.TorusGeometry(12, 1.6, 5, 6), KEM, M(0, 0, 2.6)],
  ]),
  kapIsG = merge([
    [
      petek(9.5, 1)
        .rotateX(Math.PI / 2)
        .translate(0, 0, 2.8),
      0xffb040,
    ],
  ]);
const kovKalpG = merge([
  [ball(13, 14, 10), 0xff5a20, M(0, 0, 0, 0, 0, 0, 1, 0.8, 1)],
  [new T.TorusGeometry(13.5, 1, 5, 18).rotateX(Math.PI / 2), 0xffe0a0, M()],
]);
const kovMesh = () => {
  const m = new T.Mesh(kovG, matF);
  m.add(new T.Mesh(kovIsG, parlak));
  m.kapi = [0, 1, 2, 3].map(q => {
    /* kapılar 0, 2, 3 ve 5. peteklerde: her yönden en az biri görünür */
    const a = [0, 2, 3, 5][q] * (Math.PI / 3),
      k = new T.Mesh(kapG, matF);
    k.position.set(Math.sin(a) * 88, 0, Math.cos(a) * 88);
    k.rotation.y = a;
    k.is = new T.Mesh(kapIsG, new T.MeshBasicMaterial({ color: 0xffb040 }));
    k.add(k.is);
    m.add(k);
    return k;
  });
  m.kalp = new T.Mesh(kovKalpG, parlak);
  m.kalp.position.y = -44;
  m.add(m.kalp);
  return m;
};

/* --- Rüzgâr türbini --- */
const TUKH = 112,
  TUKR = 50;
const tuG = merge([
    [cyl(1.7, 3.6, TUKH, 9), 0xdfe5ea, M(0, TUKH / 2)],
    [cyl(7, 8, 9, 9), 0xe0a020, M(0, 3)],
    [cyl(5.2, 5.2, 1.4, 9), 0x59636e, M(0, 8.4)],
    [box(4.6, 4.6, 12), 0xc4ccd4, M(0, TUKH, 1)],
  ]),
  tuK = merge([
    [new T.ConeGeometry(2.6, 5, 8), 0x8f1d1d, M(0, 0, -2, -Math.PI / 2)],
    ...[0, 1, 2].flatMap(q => {
      const D = M(0, 0, 0, 0, 0, q * 2.094);
      return [
        [box(3.6, TUKR - 10, 0.7), 0xeef2f5, D.clone().multiply(M(0, TUKR / 2 - 4, 0, 0, 0.25))],
        [box(2.2, 11, 0.6), 0xc8402e, D.clone().multiply(M(0, TUKR - 5, 0, 0, 0.25))],
      ];
    }),
  ]);
/* deniz üstü trafo platformu */
const plaG = merge([
  ...[-1, 1].flatMap(x => [-1, 0, 1].map(z => [cyl(1.8, 1.8, 30, 7), 0xe0a020, M(x * 22, 5, z * 30)])),
  [box(56, 4, 76), 0x59636e, M(0, 21)],
  [box(26, 13, 34), 0x8d98a4, M(-10, 29, 12)],
  [box(20, 8, 20), 0xc4ccd4, M(12, 27, -16)],
  [cyl(11, 11, 1, 14), 0x3c6e57, M(8, 24, -28)],
  [box(2, 40, 2), 0xe0a020, M(20, 42, 24)],
  [box(2, 2, 44), 0xe0a020, M(20, 60, 8, 0.12)],
  ...[-6, 2, 10].map(x => [cyl(2.2, 2.2, 7, 8), 0xb9bfc8, M(x - 10, 38, 12)]),
]);
const denKayaG = merge([
  [new T.IcosahedronGeometry(26, 1), 0x565d63, M(0, 2, 0, 0.3, 0.4, 0, 1.2, 0.95, 1)],
  [new T.IcosahedronGeometry(17, 1), 0x6a7278, M(18, 1, 12, 0.8, 0, 0.3, 1, 1, 1.2)],
  [new T.IcosahedronGeometry(13, 0), 0x4a5157, M(-22, 0, -10)],
]);

/* --- Sürünün şekilleri: x sağ, y yukarı, -z ileri. Hepsi ortak listeden, sıra dronların sırasıdır --- */
/* dördüncü sayı renk tonu (bkz. DRT) */
const sekYumruk = (() => {
  const l = [],
    k = (x, y, z, t = 0) => l.push([x * 1.35, y * 1.35, z * 1.35, t]);
  /* dört parmak: aralarında boşluk, boğumlar öne çıkık ve açık renk */
  for (const [q, f] of [-30, -10, 10, 30].entries()) {
    const b = q === 0 || q === 3 ? -3 : 0;
    for (const [y, z, t] of [
      [20 + b, -14, 1],
      [13 + b, -24, 1],
      [4 + b, -27, 1],
      [-5 + b, -25, 1],
      [-13 + b, -19, 1],
    ])
      for (const d of [-3, 3]) k(f + d, y, z, t);
    for (const z of [-4, 6, 16]) k(f, 22 + b, z);
  }
  /* başparmak: parmakların altından çapraz geçer */
  for (let q = 0; q < 8; q++) for (const d of [0, 7]) k(-33 + q * 6, -20 + q * 1.1 + d * 0.9, -30 + Math.abs(q - 4), 2);
  /* parmak aralarında görünen koyu avuç, elin yanları ve altı */
  for (const x of [-20, 0, 20]) for (const y of [-6, 4, 14]) k(x, y, -8);
  for (const s of [-1, 1]) for (const z of [-6, 10]) for (const y of [-12, 0, 12]) k(s * 34, y, z);
  for (const x of [-20, 0, 20]) for (const z of [0, 12]) k(x, -20, z);
  /* bilek */
  for (const z of [27, 37, 47])
    for (let q = 0; q < 8; q++) k(Math.cos(q * 0.785) * 18, Math.sin(q * 0.785) * 15, z, z > 40 ? 2 : 0);
  return l;
})();
/* yay ve gerilmiş ok; yüzü oyuncuya dönük, ok yukarı bakar */
const sekYay = (() => {
  const l = [];
  for (let q = 0; q < 34; q++) {
    const a = -1.25 + (q / 33) * 2.5;
    for (const r of [60, 65]) l.push([Math.sin(a) * r, Math.cos(a) * r - 26, 0]);
  }
  const ux = Math.sin(1.25) * 62,
    uy = Math.cos(1.25) * 62 - 26;
  for (let q = 1; q < 13; q++) for (const s of [-1, 1]) l.push([s * ux * (1 - q / 12.5), lerp(uy, -48, q / 12.5), 0]);
  for (let q = 0; q < 24; q++) l.push([0, -48 + q * 4.6, 0, 2]);
  for (let q = 1; q < 7; q++) for (const s of [-1, 1]) l.push([s * q * 2.5, 66 - q * 4, 0, 1]);
  for (let q = 1; q < 4; q++) for (const s of [-1, 1]) l.push([s * q * 3, -48 - q * 3, 0, 2]);
  return l;
})();
const sekDuvar = (() => {
  const l = [];
  for (let i = -7; i <= 7; i++) for (let j = -4; j <= 4; j++) l.push([i * 8.5 + (j % 2 ? 4.2 : 0), j * 8.5, 0]);
  return l;
})();
