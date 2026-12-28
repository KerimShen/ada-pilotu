/* Örümcek İstilası'nın modelleri: robot örümcek, uçan robot askerler, Örümcek Ana ve UFO. */
const ROB = 0x2c3038 /* koyu gövde */,
  ROBA = 0x4b525d,
  KEM = 0xd8cfb8 /* kemik rengi zırh */,
  KOR = 0xff3a1c;
/* --- Robot örümcek: 8 m, önü -Z --- */
const orG = merge([
  [ball(2.5, 10, 7), ROB, M(0, 2.6, -1.4, 0, 0, 0, 1, 0.72, 1.25)],
  [ball(3.3, 10, 7), ROBA, M(0, 3.7, 4.3, 0.25, 0, 0, 1, 0.85, 1.25)],
  [box(1.1, 0.5, 5.6), 0x8f1d1d, M(0, 6.3, 4.4, 0.25)],
  [box(4.4, 0.4, 1), ROB, M(0, 5.6, 3, 0.25)],
  [box(4.2, 0.4, 1), ROB, M(0, 5.3, 5.8, 0.25)],
  ...[-1, 1].flatMap(s => [
    [new T.ConeGeometry(0.42, 2.6, 6), 0xb9bfc8, M(s * 0.95, 1.5, -5.1, -1.9, 0, s * 0.2)],
    [box(0.8, 0.7, 1.6), ROBA, M(s * 1.1, 2.1, -4.1)],
  ]),
]);
/* gece gündüz parlayan gözler ve sırt lambası */
const orIs = merge([
  ...[
    [-0.95, 3.3, 0.55],
    [0.95, 3.3, 0.55],
    [-0.4, 3.9, 0.35],
    [0.4, 3.9, 0.35],
    [-1.6, 2.8, 0.32],
    [1.6, 2.8, 0.32],
  ].map(([x, y, r]) => [ball(r, 6, 5), KOR, M(x, y, -3.9)]),
  [ball(1.1, 8, 6), 0xff6a2a, M(0, 5.6, 6.6, 0, 0, 0, 1, 0.6, 1)],
]);
/* +X yönünde bükük bacak, kökü 0 noktasında */
const orBac = merge([
  [box(4.4, 0.7, 0.8), ROBA, M(1.9, 1.35, 0, 0, 0, 0.62)],
  [ball(0.65, 7, 5), 0x8f1d1d, M(3.8, 2.65, 0)],
  [box(6.4, 0.55, 0.6), ROB, M(5.1, 0, 0, 0, 0, -1.12)],
  [new T.ConeGeometry(0.34, 1.7, 5), 0xb9bfc8, M(6.7, -3.2, 0, Math.PI, 0, 0.45)],
]);
/* sekiz bacağın kökü ve yönü */
const orKok = [-1, 1].flatMap(s =>
  [0, 1, 2, 3].map(q => ({ s, x: s * 1.7, z: -3 + q * 1.5, a: (q - 1.5) * 0.42, f: (q + (s > 0)) % 2 })),
);

const orAci = k => (k.s > 0 ? -k.a : Math.PI + k.a);

/* --- Uçan robot asker: 1.95 m insan ölçüsünde, sahnede büyütülür --- */
/* sag: sağ koldaki silahın parçaları */
const ucG = (z1, z2, sag) =>
  merge([
    /* gövde: V biçimli göğüs zırhı, ince bel */
    [cyl(0.36, 0.2, 0.56, 6), z1, M(0, 1.32, 0, 0, Math.PI / 6, 0, 1, 1, 0.68)],
    [box(0.62, 0.16, 0.36), z2, M(0, 1.56)],
    [box(0.1, 0.42, 0.06), KOR, M(0, 1.3, -0.23, 0.12)],
    [cyl(0.17, 0.2, 0.24, 6), 0x15171b, M(0, 0.98)],
    [box(0.42, 0.16, 0.28), z2, M(0, 0.86)],
    /* kask: yatay tek göz çizgisi, arkaya uzanan tepe */
    [cyl(0.13, 0.17, 0.34, 6), z1, M(0, 1.86, 0, 0, Math.PI / 6)],
    [box(0.3, 0.055, 0.1), KOR, M(0, 1.88, -0.13)],
    [box(0.06, 0.16, 0.42), z2, M(0, 2.05, 0.1, -0.25)],
    /* omuzlar */
    ...[-1, 1].flatMap(s => [
      [box(0.27, 0.2, 0.36), z2, M(s * 0.47, 1.6, 0, 0, 0, s * -0.28)],
      /* bacaklar geride, hafif açık */
      [box(0.17, 0.5, 0.2), z1, M(s * 0.14, 0.6, 0.06, -0.25)],
      [box(0.15, 0.5, 0.19), 0x15171b, M(s * 0.16, 0.18, 0.24, -0.5)],
      [box(0.2, 0.2, 0.26), z2, M(s * 0.15, 0.42, 0.06, -0.3)],
      [box(0.15, 0.1, 0.34), z2, M(s * 0.17, -0.07, 0.32, -0.9)],
      /* sırttaki iki kanatlı motor */
      [box(0.14, 0.95, 0.3), z2, M(s * 0.52, 1.5, 0.42, 0.5, s * -0.35, s * -0.75)],
      [cyl(0.1, 0.13, 0.5, 8), 0x3a4048, M(s * 0.2, 1.3, 0.36, 0.35)],
    ]),
    [box(0.36, 0.5, 0.2), 0x3a4048, M(0, 1.38, 0.28)],
    /* sol kol: insan eli gibi yumruk */
    [box(0.14, 0.42, 0.16), z1, M(-0.56, 1.3, -0.02, 0.25)],
    [box(0.13, 0.4, 0.14), 0x15171b, M(-0.58, 1, -0.16, 0.7)],
    [box(0.14, 0.14, 0.15), z2, M(-0.58, 0.83, -0.32)],
    /* sağ kol öne uzanır */
    [box(0.16, 0.18, 0.44), z1, M(0.56, 1.44, -0.2)],
    ...sag,
  ]);
const taraG = ucG(0x24272d, KEM, [
  [box(0.2, 0.24, 0.5), 0x3a4048, M(0.56, 1.42, -0.6)],
  ...[0, 1, 2, 3, 4].map(q => [
    cyl(0.028, 0.028, 0.75, 5),
    0x9aa2ad,
    M(0.56 + Math.cos(q * 1.257) * 0.075, 1.42 + Math.sin(q * 1.257) * 0.075, -1.1, Math.PI / 2),
  ]),
  [cyl(0.11, 0.11, 0.07, 10), KOR, M(0.56, 1.42, -1.34, Math.PI / 2)],
  [cyl(0.14, 0.14, 0.2, 10), 0x8f1d1d, M(0.56, 1.24, -0.55)],
]);
const roktG = ucG(0x5a2420, 0x2f3339, [
  [cyl(0.17, 0.17, 1.15, 10), 0x3a4048, M(0.58, 1.48, -0.75, Math.PI / 2)],
  [cyl(0.22, 0.18, 0.2, 10), KEM, M(0.58, 1.48, -1.32, -Math.PI / 2)],
  [new T.ConeGeometry(0.13, 0.36, 8), KOR, M(0.58, 1.48, -1.48, -Math.PI / 2)],
  [box(0.16, 0.24, 0.3), KEM, M(0.58, 1.72, -0.45)],
  /* sırtta yedek roketler */
  ...[-0.22, 0, 0.22].map(x => [cyl(0.07, 0.07, 0.62, 6), KEM, M(x, 1.78, 0.42, 0.2)]),
]);
const ucAlev = new T.ConeGeometry(0.15, 1.5, 7).rotateX(Math.PI).translate(0, -0.85, 0),
  ucAlevM = new T.MeshBasicMaterial({
    color: 0xff9a4a,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
/* sırt alevleriyle tam model */
const ucMesh = G => {
  const m = new T.Mesh(G, matF);
  for (const s of [-1, 1]) {
    const a = new T.Mesh(ucAlev, ucAlevM);
    a.position.set(s * 0.2, 1.08, 0.44);
    a.rotation.x = -0.35;
    m.add(a);
  }
  return m;
};

/* --- Örümcek Ana: gövde yaklaşık 90 m, bacak açıklığı 130 m --- */
const anaG = merge([
  [ball(15, 14, 9), ROB, M(0, 0, -12, 0, 0, 0, 1.05, 0.62, 1.15)],
  [box(16, 3, 22), 0x8f1d1d, M(0, 8.4, -12, 0.06)],
  [box(22, 5, 9), ROBA, M(0, 1, -24)],
  [cyl(6, 8, 9, 10), ROBA, M(0, 1, 5, Math.PI / 2)],
  [ball(21, 16, 11), ROBA, M(0, 6, 28, 0.12, 0, 0, 1, 0.78, 1.2)],
  ...[14, 24, 34, 43].map((z, q) => [
    new T.TorusGeometry([18.5, 21, 19.5, 14][q], 1.4, 5, 18, Math.PI),
    ROB,
    M(0, 6, z, 0, 0, 0, 1, 0.8, 1),
  ]),
  ...[18, 28, 38].map((z, q) => [new T.ConeGeometry(2.2, 11 - q * 2, 6), KEM, M(0, 27 - q * 2.4, z, 0.35)]),
  ...[-1, 1].flatMap(s => [
    [new T.ConeGeometry(2.6, 17, 7), KEM, M(s * 6.5, -6, -34, -2.1, 0, s * 0.25)],
    [box(5, 5, 9), ROB, M(s * 6.5, -2, -27, 0.3)],
    [cyl(1.4, 1.4, 13, 8), 0x3a4048, M(s * 11, 6, -29, Math.PI / 2)],
    [box(4, 4, 8), 0x8f1d1d, M(s * 11, 6, -21)],
  ]),
]);
const anaIs = merge([
  ...[
    [-4, 3.4, 2],
    [4, 3.4, 2],
    [-8, 1.4, 1.3],
    [8, 1.4, 1.3],
    [-2, 6, 1],
    [2, 6, 1],
  ].map(([x, y, r]) => [ball(r, 9, 7), KOR, M(x, y, -28.6)]),
  [ball(6, 12, 9), 0xff5a20, M(0, -7.5, -10, 0, 0, 0, 1, 0.5, 1)],
]);
const anaUst = merge([
  [box(4.6, 5.4, 45), ROBA, M(0, 0, 22)],
  [box(5.6, 2, 34), 0x8f1d1d, M(0, 3, 22)],
  [ball(4.4, 10, 7), ROB, M(0, 0, 45)],
  [ball(4.2, 10, 7), ROB, M()],
]);
const anaAlt = merge([
  [cyl(1.2, 3, 60, 7), ROB, M(0, 0, 30, Math.PI / 2)],
  [box(4.4, 1.6, 26), KEM, M(0, 2, 17)],
  [new T.ConeGeometry(1.5, 9, 6), 0xb9bfc8, M(0, 0, 61, Math.PI / 2)],
]);
/* kor renkli yumurta kesesi */
const keseG = merge([
  [ball(5.4, 12, 9), 0xff7a2a, M(0, 0, 0, 0, 0, 0, 1, 1.1, 1)],
  ...[0, 1, 2].map(q => [
    new T.TorusGeometry(5.5, 0.5, 5, 14),
    0x3a1512,
    M(0, 0, 0, 0, (q * Math.PI) / 3, 0, 1, 1.1, 1),
  ]),
]);

/* --- UFO: insansız makine, çapı 70 m. Kırık halka ve orak bıçaklar, ortada zırh plakalarının arkasında çekirdek --- */
const UFK = 0x3a4150,
  ufoG = merge([
    /* çekirdek yuvası */
    [ball(9, 12, 8), ROB, M(0, 0, 0, 0, 0, 0, 1, 0.8, 1)],
    /* üç parçalı kalın halka, araları boş */
    ...[0, 1, 2].flatMap(q => {
      const a = q * 2.094,
        D = M(0, 0, 0, 0, a);
      return [
        [
          new T.TorusGeometry(24, 2.6, 5, 12, 1.65).rotateX(Math.PI / 2),
          UFK,
          D.clone().multiply(M(0, 0, 0, 0, 0, 0, 1, 1.1, 1)),
        ],
        [
          new T.TorusGeometry(25.4, 1.7, 4, 12, 1.35).rotateX(Math.PI / 2),
          KEM,
          D.clone().multiply(M(0, 2.4, 0, 0, -0.15)),
        ],
        /* halkayı tutan kol */
        [box(17, 2.2, 3.4), ROBA, D.clone().multiply(M(Math.cos(0.82) * 16, 0, Math.sin(0.82) * 16, 0, -0.82))],
        [box(12, 1, 1.4), 0x8f1d1d, D.clone().multiply(M(Math.cos(0.82) * 17, 1.7, Math.sin(0.82) * 17, 0, -0.82))],
        /* halkanın ucundan geriye kıvrılan orak bıçak */
        ...[0, 1, 2, 3].map(k => {
          const b = 1.6 + k * 0.17,
            r = 26 + k * 1.9;
          return [
            box(7.4, 1.7 - k * 0.3, 5.4 - k * 1.25),
            k === 3 ? 0xb9bfc8 : k % 2 ? ROBA : ROB,
            D.clone().multiply(M(Math.cos(b) * r, -k * 0.5, Math.sin(b) * r, 0, -b - Math.PI / 2 + 0.35)),
          ];
        }),
      ];
    }),
    /* alttaki ışın namlusu */
    [cyl(3.4, 5.4, 5, 8), ROBA, M(0, -7.6)],
    [cyl(2.6, 2.6, 5, 8), 0x15171b, M(0, -11)],
    ...[0, 1, 2, 3].map(q => [
      box(1, 7, 1.8),
      KEM,
      M(Math.sin(q * 1.571) * 3.6, -11, Math.cos(q * 1.571) * 3.6, 0, q * 1.571),
    ]),
  ]);
/* çekirdeğin çevresinde dolaşan gözler ve namlu ağzı */
const ufoIs = merge([
  [new T.TorusGeometry(9.1, 0.8, 5, 26).rotateX(Math.PI / 2), KOR, M()],
  ...[0, 1, 2].map(q => [ball(2.3, 9, 7), 0xffb08a, M(Math.sin(q * 2.094) * 8.6, 0, Math.cos(q * 2.094) * 8.6)]),
  [cyl(2.1, 2.1, 0.6, 10), KOR, M(0, -13.7)],
]);
/* kapalıyken çekirdeği saran altı zırh plakası */
const ufoPlG = [0, 1].map(alt => {
  const g = new T.SphereGeometry(13.5, 2, 2, 0.05, 1.99, alt ? 1.66 : 0.3, alt ? 0.85 : 1.18);
  return merge([
    [g, alt ? UFK : 0x4a5160, M(0, 0, 0, 0, 0, 0, 1, 0.6, 1)],
    /* plakanın sırtındaki bıçak kaburga */
    [
      box(9, 1.6, 1.4),
      alt ? ROB : KEM,
      M(Math.cos(2.1) * 8.2, alt ? -6.4 : 5.9, Math.sin(2.1) * 8.2, 0, -2.1, alt ? 0.5 : -0.5),
    ],
    [new T.TorusGeometry(12.6, 0.55, 4, 9, 1.9).rotateX(Math.PI / 2), 0xff6a2a, M(0, alt ? -1.1 : 1.1, 0, 0, -1.65, 0)],
  ]);
});
/* gövde alttan bakınca da seçilsin diye biraz kendi ışığı var */
const ufoM = matF.clone();
ufoM.side = T.DoubleSide;
ufoM.emissive = new T.Color(0x14161c);
/* ac: 0 plakalar kapalı, 1 açık */
const ufoPlaka = (m, ac) =>
  m.plaka.forEach((p, q) => {
    const alt = q > 2,
      a = (q % 3) * 2.094 + (alt ? 1.047 : 0);
    p.rotation.set(0, a, 0);
    /* parça kendi ortasının baktığı yöne kayar */
    const w = -a + Math.PI - 1.045;
    p.position.set(Math.cos(w) * ac * 9, (alt ? -4 : 5) * ac, Math.sin(w) * ac * 9);
  });
const ufoMesh = () => {
  const m = new T.Mesh(ufoG, ufoM);
  m.add(new T.Mesh(ufoIs, parlak));
  m.plaka = [0, 0, 0, 1, 1, 1].map(k => new T.Mesh(ufoPlG[k], ufoM));
  m.add(...m.plaka);
  ufoPlaka(m, 0);
  return m;
};
/* --- kart resimleri --- */
const orKart = () => {
  const g = new T.Group();
  g.add(new T.Mesh(orG, matF), new T.Mesh(orIs, parlak));
  for (const k of orKok) {
    const b = new T.Mesh(orBac, matF);
    b.position.set(k.x, 2.6, k.z);
    b.rotation.y = orAci(k);
    g.add(b);
  }
  return g;
};
