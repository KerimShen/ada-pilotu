/* Sisin İçindeki: robot fabrikası. Dışı parçalanınca çatısı çöker, içindeki üretim ortaya çıkar; Çelik Dev kapıyı kırarak girer. */
let FB = null; /* g ağlar, ic içerisi, bina ezilebilenler, dus devrilenler, uc uçan parçalar, cati, kapi */
const FZB = SZ - 90 /* fabrikanın ortası */,
  FA = 190 /* yarı genişlik */,
  FD = 130 /* yarı derinlik */,
  FH = 62;
const KARR = 0xf0f5fa,
  DUV = 0x4d5661,
  DUVK = 0x353c45,
  TUR = 0xffa63a;
/* --- Fabrikanın hedefleri --- */
/* makine kolu: yük taşıyan montaj robotu */
const kolRG = merge([
  [cyl(7, 8, 5, 12), DUVK, M(0, 2.5)],
  [box(6, 22, 6), 0xffb52a, M(0, 14, 0, 0.18)],
  [ball(4.4, 10, 7), DUVK, M(0, 25, 2)],
  [box(5, 5, 26), 0xffb52a, M(0, 26, -10, -0.2)],
  [ball(3.6, 10, 7), DUVK, M(0, 23.4, -23)],
  [box(3, 10, 3), 0x8a949f, M(-3, 17, -24, 0, 0, 0.2)],
  [box(3, 10, 3), 0x8a949f, M(3, 17, -24, 0, 0, -0.2)],
]);
let yavG = null;
/* gövde ve bacak geometrilerinden küçük yürüyen dev */
const yavGeo = () => {
  if (yavG) return yavG;
  const D = devKur(0, 0, 0);
  D.yer0 = 0;
  for (const l of D.l) devEv(D, l, l.f);
  devPoz(D, 0);
  D.R.scale.setScalar(0.24);
  yavG = topla(D.R);
  return yavG;
};
/* bir ağacın görünen ağlarını tek geometride toplar; ters verilirse o uzaya çevirir */
const topla = (R, ters) => {
  const P = [],
    N = [],
    C = [];
  R.updateMatrixWorld(true);
  R.traverse(o => {
    if (!o.isMesh || !o.visible) return;
    const m = ters ? new T.Matrix4().multiplyMatrices(ters, o.matrixWorld) : o.matrixWorld,
      g = o.geometry.clone().applyMatrix4(m),
      a = g.attributes;
    for (const [l, k] of [
      [P, 'position'],
      [N, 'normal'],
      [C, 'color'],
    ])
      for (const v of a[k].array) l.push(v);
    g.dispose();
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return g;
};
/* hazır geometriyi (rengiyle) birleştirme listesine sokar */
const katla = (l, G, m) => l.push([G, m]);
const birles = l => {
  const R = new T.Group();
  for (const [G, m] of l) {
    const q = new T.Mesh(G, matF);
    q.matrixAutoUpdate = false;
    q.matrix.copy(m);
    R.add(q);
  }
  return topla(R);
};
Object.assign(TY, {
  fduv: {
    n: 'Fabrika duvarı',
    hp: 170,
    r: 31,
    pt: 250,
    k: 2,
    y: 34,
    main: true,
    g: merge([
      [box(94, FH, 7), DUV, M(0, FH / 2)],
      [box(95, 7, 8), 0xb3152e, M(0, FH - 12)],
      [box(95, 3, 10), KARR, M(0, FH + 1)],
      ...[-36, 0, 36].map(x => [box(5, FH, 10), DUVK, M(x + 5, FH / 2)]),
      [box(94, 5, 8.6), 0x2a3038, M(0, 2.5)],
    ]),
    is: merge([
      ...[-26, 12, 40].flatMap(x => [24, 36].map(y => [box(18, 6, 0.6), TUR, M(x - 4, y, 3.8)])),
      [box(84, 1.4, 0.6), 0xff4a2a, M(0, FH - 5, 4)],
    ]),
  },
  fbaca: {
    n: 'Fabrika bacası',
    hp: 190,
    r: 21,
    pt: 250,
    k: 2,
    y: 60,
    main: true,
    g: merge([
      [cyl(7, 12, 132, 14), 0x6d5a52, M(0, 66)],
      ...[44, 84, 118].map((y, q) => [cyl(9.6 - q * 1.1, 10 - q * 1.1, 7, 14), 0xb3152e, M(0, y)]),
      [cyl(8.4, 7.6, 5, 14), DUVK, M(0, 132)],
      [cyl(16, 18, 9, 10), DUVK, M(0, 4.5)],
      [cyl(18.4, 18.4, 1.5, 10), KARR, M(0, 9.4)],
    ]),
  },
  fgen: {
    n: 'Jeneratör',
    hp: 180,
    r: 17,
    pt: 200,
    k: 2.2,
    y: 11,
    main: true,
    g: merge([
      [box(26, 14, 34), DUV, M(0, 7)],
      [box(27, 2, 35), KARR, M(0, 15)],
      ...[-9, 0, 9].map(z => [cyl(5, 5, 8, 12), 0x8a949f, M(0, 18, z)]),
      ...[-9, 0, 9].map(z => [cyl(3.4, 3.4, 9, 12), 0xffc53d, M(0, 18.4, z)]),
      [box(3, 26, 3), 0x3a4252, M(-11, 13, -15)],
      [box(3, 26, 3), 0x3a4252, M(11, 13, -15)],
    ]),
  },
  fkol: { n: 'Montaj robotu', hp: 100, r: 14, pt: 150, k: 1.3, y: 17, g: kolRG },
  ffir: {
    n: 'Eritme fırını',
    hp: 260,
    r: 23,
    pt: 350,
    k: 2.8,
    y: 22,
    main: true,
    g: merge([
      [cyl(19, 23, 34, 12), 0x5a4640, M(0, 17)],
      [cyl(20, 20, 4, 12), DUVK, M(0, 32)],
      [cyl(6, 8, 22, 10), DUVK, M(0, 44)],
      [box(16, 5, 34), DUVK, M(0, 4, 26)],
    ]),
    is: merge([
      [box(15, 12, 2), 0xffd35a, M(0, 12, 21.6)],
      [box(11, 1, 32), 0xff7a1a, M(0, 7, 27)],
      [cyl(21, 21, 1.6, 12), 0xff6a1a, M(0, 27)],
    ]),
  },
  fcek: {
    n: 'Güç çekirdeği',
    hp: 420,
    r: 24,
    pt: 700,
    k: 3.4,
    y: 30,
    main: true,
    g: merge([
      [cyl(22, 26, 9, 14), DUVK, M(0, 4.5)],
      [cyl(20, 20, 7, 14), DUVK, M(0, 58)],
      ...[0, 1, 2, 3, 4, 5].map(q => [
        box(4, 50, 4),
        0x8a949f,
        M(Math.cos(q * 1.047) * 18, 32, Math.sin(q * 1.047) * 18),
      ]),
    ]),
    is: merge([
      [cyl(11, 11, 46, 14), 0xff3a1c, M(0, 32)],
      [ball(15, 14, 10), 0xffb04a, M(0, 32)],
      ...[16, 48].map(y => [new T.TorusGeometry(17, 1.6, 6, 18), 0xff8a4a, M(0, y, 0, Math.PI / 2)]),
    ]),
  },
  fyar: {
    n: 'Yarım Çelik Dev',
    hp: 230,
    r: 25,
    pt: 350,
    k: 2.4,
    y: 42,
    main: true,
  },
  yavru: { n: 'Yavru Dev', hp: 80, r: 11, pt: 180, k: 1.2, y: 17 },
});
/* bu türlerin geometrisi Çelik Dev'inkinden türer, ilk gerektiğinde kurulur */
for (const [t, f] of [
  ['yavru', yavGeo],
  [
    'fyar',
    () => {
      const l = [];
      katla(l, devGG, M(0, 40, 0, 0, 0, 0, 0.62));
      katla(l, uylG, M(-19, 38, -13, 0.9, -1.2, 0, 0.62));
      katla(
        l,
        merge([
          ...[-1, 1].flatMap(s => [-1, 1].map(b => [box(3, 62, 3), 0xffb52a, M(s * 32, 31, b * 24)])),
          ...[-1, 1].map(b => [box(70, 3, 4), 0xffb52a, M(0, 62, b * 24)]),
          [box(5, 4, 54), 0xffb52a, M(0, 65)],
          [cyl(0.8, 0.8, 14, 5), DARK, M(-8, 58)],
          [cyl(0.8, 0.8, 14, 5), DARK, M(8, 58)],
          [box(44, 26, 34), DUVK, M(0, 13)],
          [box(46, 2, 36), 0xffd35a, M(0, 26)],
        ]),
        M(),
      );
      return birles(l);
    },
  ],
]) {
  let g = null;
  Object.defineProperty(TY[t], 'g', { get: () => (g = g || f()) });
}
/* --- Kabuk: yıkılabilen her şey ayrı ağ --- */
const evGeo = (a, b, h, c) =>
  merge([
    [box(a, h, b), c, M(0, h / 2)],
    [box(a + 2, 2, b + 2), KARR, M(0, h + 1)],
    [box(a * 0.7, 2.4, 0.4), 0xffd98a, M(0, h * 0.55, b / 2 + 0.2)],
    [box(8, 8, 0.6), DUVK, M(a * 0.3, 4, b / 2 + 0.2)],
    [cyl(1.6, 1.6, 7, 6), DUVK, M(-a * 0.3, h + 4, 0)],
  ]);
let fbG = null;
const fbGeo = () => {
  if (fbG) return fbG;
  const L = [];
  /* sahadaki dev parçaları: bacaklar, gövdeler, pençeler */
  const saha = [];
  for (const s of [-1, 1]) {
    for (let q = 0; q < 5; q++) {
      katla(saha, uylG, M(s * (268 + q * 17), 8, -150, 0, 0, Math.PI / 2, 0.8));
      katla(saha, balG, M(s * (268 + q * 17), 8, -205, 0, 0, Math.PI / 2, 0.8));
    }
    katla(saha, devGG, M(s * 292, 21, -18, 0, s * 0.5, 0, 0.8));
  }
  L.saha = birles(saha);
  L.ev = [evGeo(54, 26, 14, 0x6b7480), evGeo(40, 40, 22, 0x5b6570), evGeo(60, 30, 13, 0x707a86)];
  L.hangar = merge([
    [cyl(24, 24, 70, 14), 0x7d8792, M(0, 0, 0, Math.PI / 2)],
    [cyl(24.6, 24.6, 64, 14), KARR, M(0, 1.6, 0, Math.PI / 2)],
    [box(30, 18, 1), DUVK, M(0, 9, 35.4)],
  ]);
  L.kule = merge([
    [box(3, 60, 3), 0x4a525d, M(0, 30)],
    [box(12, 7, 12), 0x5b6570, M(0, 61)],
    [box(14, 2, 14), KARR, M(0, 65.5)],
    [box(12.4, 2, 12.4), 0xffd98a, M(0, 61)],
  ]);
  L.kont = merge(
    [0, 1, 2, 3, 4, 5].map(q => [
      box(22, 9, 9),
      [0xb0483a, 0x3f6a86, 0x8a7a3a][q % 3],
      M((q % 3) * 3 - 3, 4.5 + (q > 2 ? 9 : 0), (q % 3) * 11 - 11),
    ]),
  );
  /* yan ve arka duvar parçası */
  L.yan = merge([
    [box(7, FH, 86), DUV, M(0, FH / 2)],
    [box(8, 7, 86.6), 0xb3152e, M(0, FH - 12)],
    [box(10, 3, 87), KARR, M(0, FH + 1)],
    ...[-30, 0, 30].map(z => [box(10, FH, 5), DUVK, M(0, FH / 2, z)]),
    ...[-15, 15].map(z => [box(7.6, 6, 16), 0xffc06a, M(0, 32, z)]),
  ]);
  L.arka = merge([
    [box(96, FH, 7), DUV, M(0, FH / 2)],
    [box(97, 7, 8), 0xb3152e, M(0, FH - 12)],
    [box(97, 3, 10), KARR, M(0, FH + 1)],
    ...[-32, 0, 32].map(x => [box(5, FH, 10), DUVK, M(x, FH / 2)]),
  ]);
  /* çatı: testere dişli paneller */
  L.cati = merge([
    [box(93, 3, 85), DUVK, M(0, 0)],
    ...[-28, 0, 28].flatMap(z => [
      [box(93, 2, 26), KARR, M(0, 7, z, 0.5)],
      [box(92, 12, 1.4), 0xffc06a, M(0, 6.6, z + 12.5)],
      [box(93, 1.6, 2.4), DUVK, M(0, 13, z + 12)],
    ]),
  ]);
  /* dev kapı: iki ayak, üç kiriş parçası */
  L.ayak = merge([
    [box(22, 104, 24), DUVK, M(0, 0)],
    [box(6, 70, 1), 0xb3152e, M(0, 0, 12.4)],
    [box(6, 70, 1), 0xb3152e, M(0, 0, -12.4)],
    [box(26, 6, 28), 0xffd35a, M(0, -40)],
    [box(25, 4, 27), KARR, M(0, 54)],
  ]);
  L.kiris = merge([
    [box(60, 17, 26), DUV, M(0, 0)],
    [box(61, 3, 29), KARR, M(0, 10)],
    [box(58, 4, 27), 0xffd35a, M(0, -6)],
  ]);
  /* kapının önündeki kanatlar */
  L.kanat = merge([
    [box(76, 92, 5), 0x5a6470, M(0, 0)],
    ...[-24, 0, 24].map(x => [box(4, 92, 7), DUVK, M(x, 0)]),
    ...[-28, 4, 34].map(y => [box(76, 4, 7), DUVK, M(0, y)]),
    [box(76, 6, 6), 0xffd35a, M(0, -38)],
  ]);
  /* fabrikanın içi: zemin çizgileri, yürüyen bantlar, vinç rayları */
  const ic = [
    [box(FA * 2 - 8, 0.8, FD * 2 - 8), 0x565e68, M(0, 0.3)],
    ...[-1, 1].flatMap(s => [
      [box(330, 5, 15), DUVK, M(0, 3, s * 52)],
      [box(330, 0.8, 12), 0x23282e, M(0, 5.8, s * 52)],
      [box(330, 1, 1.4), 0xffd35a, M(0, 6, s * 52 + 7)],
      [box(330, 1, 1.4), 0xffd35a, M(0, 6, s * 52 - 7)],
      [box(3, 1, FD * 2 - 12), 0xffd35a, M(s * 62, 0.6, 0)],
      ...[0, 1, 2, 3].map(q => [
        box(14, 14, 14),
        q % 2 ? 0x8a6a3a : 0x6b5a48,
        M(s * 174, 7 + (q > 1) * 14, -34 + (q % 2) * 16),
      ]),
    ]),
  ];
  /* tavan vinci rayı ve kolonları: çatı çökünce ve dev gelince devrilir */
  L.ray = merge([
    [box(FA * 2 - 20, 4, 5), 0xffb52a, M(0, FH - 6)],
    ...[-95, 95].map(x => [cyl(3.4, 3.4, FH, 8), 0x6a7581, M(x, FH / 2)]),
  ]);
  L.rayI = merge([-140, -84, -28, 28, 84, 140].map(x => [box(20, 1.2, 2.4), 0xfff0c0, M(x, FH - 9)]));
  const l = [];
  katla(l, merge(ic), M());
  for (const s of [-1, 1])
    for (let q = -4; q <= 4; q++) {
      if (Math.abs(q) < 1) continue;
      const x = q * 36 + s * 9;
      katla(l, q % 2 ? balG : uylG, M(x - 14, 12, s * 52, 0, Math.PI / 2, 0, 0.55));
    }
  L.ic = birles(l);
  L.isik = merge([
    ...[-1, 1].flatMap(s => [-120, -40, 40, 120].map(x => [box(7, 0.6, 7), 0xff5a2a, M(x, 6.3, s * 52)])),
  ]);
  return (fbG = L);
};
const fbHedef = (t, x, z, yaw = 0) => {
  const o = addTg(t, x, z),
    D = TY[t];
  o.p.y = 5 + (D.y || 8);
  o.yaw = 0;
  o.m.rotation.y = yaw;
  if (D.is) o.m.add((o.isik = new T.Mesh(D.is, parlak)));
  return o;
};
const fbKur = () => {
  const G = fbGeo(),
    g = new T.Group(),
    bina = [],
    ekle = (geo, x, z, r, y = 5, yaw = 0, tip = 'ev') => {
      const m = new T.Mesh(geo, matF);
      m.position.set(x, y, SZ + z);
      m.rotation.y = yaw;
      m.rotation.order = 'YXZ';
      g.add(m);
      if (r) bina.push({ m, r, tip });
      return m;
    };
  for (const s of [-1, 1]) {
    ekle(G.ev[0], s * 118, 112, 30);
    ekle(G.ev[0], s * 118, 158, 30);
    ekle(G.ev[1], s * 262, 66, 26);
    ekle(G.ev[2], s * 205, 185, 32);
    ekle(G.ev[1], s * 318, 118, 26);
    ekle(G.hangar, s * 300, -92, 34);
    ekle(G.kule, s * 366, 40, 8);
    ekle(G.kont, s * 200, 118, 18, 5, s * 0.2);
    ekle(G.kont, s * 60, 245, 18, 5, s * 1.2);
    for (const z of [-176, -90, -4]) ekle(G.yan, s * FA, z, 22, 5, 0, s > 0 ? 'dog' : 'bat');
    ekle(G.arka, s * 144, -90 - FD, 34, 5, 0, 'kuz');
  }
  ekle(G.saha, 0, 0, 0);
  /* çatı */
  const cati = [];
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) cati.push(ekle(G.cati, (i - 1.5) * 95, -90 + (j - 1) * 87, 0, 5 + FH + 2));
  /* dev kapı */
  const kapi = [
    ...[-1, 1].map(s => ekle(G.ayak, s * 86, -90 - FD, 0, 57)),
    ...[-1, 0, 1].map(q => ekle(G.kiris, q * 60, -90 - FD, 0, 116)),
    ...[-1, 1].map(s => ekle(G.kanat, s * 38, -90 - FD, 0, 51)),
  ];
  /* içerisi baştan doludur, duvarlar yıkıldıkça görünür */
  const ic = new T.Group();
  ic.position.set(0, 5, FZB);
  ic.add(new T.Mesh(G.ic, matF), new T.Mesh(G.isik, parlak));
  const ray = [-88, 88].map(z => {
    const m = new T.Mesh(G.ray, matF);
    m.position.z = z;
    m.add(new T.Mesh(G.rayI, parlak));
    ic.add(m);
    return m;
  });
  g.add(ic);
  scene.add(g);
  FB = { on: [], g, bina, cati, kapi, ic, ray, dus: [], uc: [], son: 0, yavru: [], sm: 0 };
};
const fbSil = () => {
  if (!FB) return;
  scene.remove(FB.g);
  FB = null;
};
/* çatı durdukça üstüne düşen bomba orada patlar (mission.dam) */
const fbCati = (x, z) => (FB && SB && SB.ph === 'us' && Math.abs(x) < FA && Math.abs(z - FZB) < FD ? 5 + FH + 13 : 0);
/* ön duvarın ayakta kalan parçası bu noktada mı */
const onDuvar = (x, z, k) => Math.abs(z - FZB - FD) < k && FB.on.some(o => alive(o) && Math.abs(x - o.p.x) < 47.5);
/* sağlam çatı ve duvarlar mermiyi, füzeyi, lazeri ve görüşü keser; yıkılan ön duvarın boşluğundan içeri ateş edilir */
const fbEngel = (x, y, z) => {
  if (!FB || !SB || SB.ph !== 'us' || y > 5 + FH + 13) return false;
  const a = Math.abs(x),
    d = Math.abs(z - FZB);
  if (a > FA + 5 || d > FD + 5) return false;
  if (y > 5 + FH - 1) return a < FA && d < FD;
  return a > FA - 5 || z < FZB - FD + 5 || onDuvar(x, z, 5);
};
const fbCarp = () => {
  const p = S.p;
  if (S.dead || S.god || p.y > 125) return;
  /* dışarıdan fabrikanın önüne dalarken uyar */
  const on = p.z - FZB - FD;
  if (
    SB.ph === 'us' &&
    on > 0 &&
    on < 230 &&
    p.y < 88 &&
    Math.abs(p.x) < FA &&
    Math.cos(S.yaw) > 0.5 &&
    fwd.y < 0.12 &&
    S.t > (FB.uy || 0)
  ) {
    FB.uy = S.t + 2.5;
    say('ÇATI! YUKARI ÇEK', 1.1);
    tone(880, 0.12, 0, 'square', 0.05);
    tone(880, 0.12, 0.18, 'square', 0.05);
  }
  /* arka duvara ve kapıya az kala uyar */
  const uz = FZB - FD - p.z;
  if (uz < 0 && uz > -190 && p.y < 122 && Math.abs(p.x) < FA && Math.cos(S.yaw) > 0.5 && !FB.kr && S.t > (FB.uy || 0)) {
    FB.uy = S.t + 4;
    say('DUVAR! YUKARI ÇEK', 1.2);
    tone(880, 0.12, 0, 'square', 0.05);
    tone(880, 0.12, 0.18, 'square', 0.05);
  }
  if (!FB.kr && Math.abs(p.x) < 98 && Math.abs(p.z - FZB + FD) < 15) return crash(false, 'Dev kapıya çarptın');
  if (SB.ph === 'us' && p.y > 5 + FH - 3 && p.y < 5 + FH + 13 && Math.abs(p.x) < FA && Math.abs(p.z - FZB) < FD)
    return crash(false, 'Fabrikanın çatısına çarptın');
  if (p.y > 5 + FH + 3) return;
  if (onDuvar(p.x, p.z, 7)) return crash(false, 'Fabrika duvarına çarptın');
  for (const b of FB.bina) {
    if (b.tip === 'ev' || b.dv) continue;
    const q = b.m.position,
      k = b.tip === 'kuz';
    if (Math.abs(p.x - q.x) < (k ? 48 : 6) && Math.abs(p.z - q.z) < (k ? 6 : 43))
      return crash(false, 'Fabrika duvarına çarptın');
  }
};
/* --- Yıkım --- */
/* tabanından devrilir: ax dönme ekseni ('x' ya da 'z'), yon yönü */
const devir = (m, ax, yon, sure = 1.5) => FB.dus.push({ m, ax, yon, sure, t: 0, b: m.rotation[ax] });
/* fırlayan parça; bat: yere değince toza karışıp yok olur */
const firlat = (m, v, w, bat) => FB.uc.push({ m, v, w, bat, t: 0 });
const tozla = (p, r, n) => {
  for (let q = 0; q < n; q++)
    puff(
      p.x + R1(r),
      p.y + 2 + Math.random() * 8,
      p.z + R1(r),
      q % 3 ? 0xd9e0e8 : 0x6a7078,
      9,
      2.2,
      R1(24),
      9,
      R1(24),
      10,
      -3,
      0.7,
    );
};
const yakin = p => clamp(1.15 - (S.film ? 200 : S.p.distanceTo(p)) / 900, 0.1, 1);
const fbAdim = dt => {
  if (!FB || !dt) return;
  for (const d of FB.dus) {
    const e = d.t;
    d.t = Math.min(1, d.t + (dt / d.sure) * (0.35 + d.t * 1.6));
    d.m.rotation[d.ax] = d.b + d.yon * 1.5 * d.t * d.t;
    if (e < 1 && d.t >= 1) {
      tozla(d.m.position, 45, 22);
      boom(false, 0.5 * yakin(d.m.position));
      S.shake = Math.max(S.shake, 0.5 * yakin(d.m.position));
    }
  }
  FB.dus = FB.dus.filter(d => d.t < 1);
  for (const u of FB.uc) {
    u.t += dt;
    u.v.y -= 34 * dt;
    u.m.position.addScaledVector(u.v, dt);
    u.m.rotation.x += u.w.x * dt;
    u.m.rotation.y += u.w.y * dt;
    u.m.rotation.z += u.w.z * dt;
    const p = u.m.position,
      y = Math.max(0, ground(p.x, p.z)) + 9;
    if (p.y < y && u.v.y < 0) {
      if (!u.c) {
        u.c = 1;
        tozla(p, 26, 12);
        noise(0.7, 300, 0.4 * yakin(p));
        S.shake = Math.max(S.shake, 0.4 * yakin(p));
      }
      if (u.bat) {
        u.bit = 1;
        u.m.visible = false;
      } else if (u.v.y > -15) {
        p.y = y - 2;
        u.bit = 1;
      } else {
        p.y = y;
        u.v.set(u.v.x * 0.45, -u.v.y * 0.25, u.v.z * 0.45);
        u.w.multiplyScalar(0.4);
      }
    }
  }
  FB.uc = FB.uc.filter(u => !u.bit);
  /* çöken binalar */
  for (const b of FB.bina) {
    if (b.t === undefined || b.t >= 1) continue;
    b.t = Math.min(1, b.t + dt / 1.1);
    b.m.position.y = b.y0 - b.t * b.t * b.r * 1.1;
    b.m.rotation.z = b.t * 0.16 * b.d;
    if (Math.random() < 0.5) tozla(b.m.position, b.r, 2);
    if (b.t >= 1) {
      b.m.geometry = ruinG;
      b.m.rotation.set(0, b.r, 0);
      b.m.scale.setScalar(b.r / 14);
      b.m.position.y = 5;
    }
  }
  /* bacalar tüter */
  if ((FB.sm -= dt) <= 0) {
    FB.sm = 0.22;
    for (const o of tgs) if (o.t === 'fbaca' && alive(o)) puff(o.p.x, 140, o.p.z, 0x59555c, 9, 5, 5, 13, 3, 9, 0, 0.55);
  }
};
/* Çelik Dev'in değdiği her şey yıkılır */
const fbEz = D => {
  for (const b of FB.bina) {
    if (b.t !== undefined || b.dv) continue;
    const p = b.m.position,
      dx = p.x - D.p.x,
      dz = p.z - D.p.z;
    if (Math.hypot(dx, dz) > b.r + 48) continue;
    noise(0.8, 350, 0.45 * yakin(p));
    S.shake = Math.max(S.shake, 0.45 * yakin(p));
    tozla(p, b.r, 14);
    if (b.tip === 'ev') Object.assign(b, { t: 0, y0: p.y, d: Math.sign(dx) || 1 });
    else {
      b.dv = 1;
      if (b.tip === 'kuz') devir(b.m, 'x', Math.sign(dz) || 1);
      else devir(b.m, 'z', -Math.sign(dx) || 1);
    }
  }
};
/* dev ölürken ayakta kalan duvarlar da yıkılır */
const duvarYik = () => {
  for (const b of FB.bina) {
    if (b.tip === 'ev' || b.dv) continue;
    b.dv = 1;
    if (b.tip === 'kuz') devir(b.m, 'x', -1);
    else devir(b.m, 'z', b.tip === 'dog' ? -1 : 1);
  }
};
/* kapı: dev çarpınca kirişler ve kanatlar fırlar, ayaklar yana devrilir; hemen: sinematik geçilirse enkaz hazır durur */
const kapiKir = hemen => {
  if (FB.kr) return;
  FB.kr = 1;
  const [a, b, k1, k2, k3, n1, n2] = FB.kapi;
  if (hemen) {
    FB.ray[0].visible = false;
    for (const [m, x, y, z, r] of [
      [a, -128, 14, -205, 1.5],
      [b, 126, 14, -238, -1.5],
      [k1, -70, 11, -150, 0.3],
      [k2, 30, 12, -120, -0.4],
      [k3, 96, 11, -160, 0.2],
    ]) {
      m.position.set(x, y, SZ + z);
      m.rotation.set(0.1, r * 0.5, r);
    }
    n1.position.set(-60, 9, SZ - 160);
    n1.rotation.set(1.5, 0.3, 0);
    n2.position.set(70, 9, SZ - 110);
    n2.rotation.set(1.5, -0.4, 0);
    return;
  }
  devir(FB.ray[0], 'x', 1, 1.2);
  firlat(k1, V(-34, 26, 58), V(0.9, 0.5, 1.1));
  firlat(k2, V(6, 40, 76), V(2.2, 0.3, 0.4));
  firlat(k3, V(36, 24, 52), V(1.1, -0.6, -1));
  firlat(n1, V(-26, 12, 66), V(1.5, 0.4, 0.3));
  firlat(n2, V(28, 14, 74), V(1.7, -0.3, -0.4));
  firlat(a, V(-30, 8, 14), V(0.1, 0, 0.75));
  firlat(b, V(30, 8, 12), V(0.1, 0, -0.75));
  const p = V(0, 90, SZ - 90 - FD);
  for (const x of [-70, 0, 70]) blast(t3.set(x, 95 - Math.abs(x) * 0.5, p.z), 2.6);
  tozla(p, 80, 34);
  for (let q = 0; q < 40; q++)
    puff(
      R1(170),
      40 + Math.random() * 80,
      p.z,
      q % 2 ? 0x59636e : 0xffb347,
      3.4,
      2,
      R1(60),
      20 + R1(50),
      30 + Math.random() * 90,
      0,
      -46,
    );
  boom(false, 1);
  noise(1.6, 380, 0.8);
  S.shake = 1.3;
};
/* --- 1. bölüm: fabrikanın dışı --- */
const icAc = () => {
  if (FB.acik) return;
  FB.acik = 1;
  for (const o of tgs) if (o.ic) o.shut = false;
};
const disKalan = () => tgs.filter(o => alive(o) && !o.ic).length;
const fbDis = () => {
  for (let q = 0; q < 4; q++) {
    const d = fbHedef('fduv', (q - 1.5) * 95, FZB + FD);
    FB.on.push(d);
    d.onDie = o => {
      if (!FB.acik) say('Duvar açıldı! İçeriye ateş et', 2.4);
      icAc();
      o.m.remove(o.isik);
      o.yer = 5;
      devir(o.m, 'x', q % 2 ? 1 : -1, 1.3);
      tozla(o.p, 40, 18);
    };
  }
  for (const [x, z] of [
    [-216, -165],
    [-216, -70],
    [216, -115],
  ])
    fbHedef('fbaca', x, SZ + z).onDie = o => {
      /* fabrikanın üstüne devrilir */
      devir(o.m, 'z', x < 0 ? -1 : 1, 2.4);
      tozla(o.p, 20, 14);
    };
  for (const s of [-1, 1]) fbHedef('fgen', s * 216, SZ + 24);
  for (const [t, x, z] of [
    ['aa', -165, 225],
    ['aa', 165, 225],
    ['aa', -345, -20],
    ['aa', 345, -20],
    ['aa', -52, 84],
    ['aa', 52, 84],
    ['sam', -250, 135],
    ['sam', 250, 135],
    ['radar', 0, 130],
    ['fuel', -345, 85],
    ['fuel', 345, 85],
  ])
    addTg(t, x, SZ + z);
  for (let q = 0; q < 16; q++) addMan((q % 2 ? 1 : -1) * (14 + (q % 4) * 8), SZ + 64 + (q >> 1) * 13, 20, q % 5 === 0);
};
/* --- Çatı çöker (sinematik) --- */
const catiFilm = () => {
  filmAc('film0');
  SB.uzak = 900;
  say('Fabrika çöküyor!', 2);
  boom(false, 1);
};
const catiUcur = (q, bat) => {
  const m = FB.cati[q];
  if (!m || m.kop) return;
  m.kop = 1;
  const x = m.position.x,
    z = m.position.z - FZB;
  firlat(m, V(x * 0.5 + R1(14), bat ? 6 : 52 + Math.random() * 22, z * 0.3 + R1(20)), V(R1(2.4), R1(1), R1(2.4)), true);
  blast(t3.copy(m.position), 2.2);
  boom(false, 0.6);
  S.shake = Math.max(S.shake, 0.8);
};
const catiAc = () => {
  FB.ray[1].visible = false;
  FB.cati.forEach(m => {
    if (!m.kop) m.visible = false;
    m.kop = 1;
  });
};
const catiFilmStep = t => {
  /* çatı ortadan kenarlara doğru patlar */
  const sira = [5, 6, 4, 7, 1, 10, 2, 9, 0, 11, 3, 8];
  if (t > 2.2 && !SB.ry) {
    SB.ry = 1;
    devir(FB.ray[1], 'x', 1);
  }
  sira.forEach((q, i) => t > 1.3 + i * 0.2 && catiUcur(q, i % 3 === 1));
  if ((SB.fx = (SB.fx || 0) - SB.dt) <= 0 && t < 4) {
    SB.fx = 0.16;
    blast(t3.set(R1(330), 60 + R1(16), FZB + R1(220)), 1);
    noise(0.3, 450, 0.2);
  }
  if (t > 4.6 && !SB.a0) {
    SB.a0 = 1;
    say(disKalan() < tgs.filter(alive).length ? 'FABRİKANIN İÇİ' : 'FABRİKA YIKILDI', 2.8, true);
    [147, 185, 220].forEach((f, i) => tone(f, 0.8, i * 0.14, 'triangle', 0.1));
  }
  if (t > 8.4) icBasla();
};
/* --- 2. bölüm: fabrikanın içi --- */
/* içerideki her şeyin yeri: tür, x, z (fabrikanın ortasına göre), dönüş */
const ICYER = [
  ['fyar', -118, 8, 0.3],
  ['fyar', 0, 8, 0],
  ['fyar', 118, 8, -0.3],
  ['ffir', -140, -92, 0],
  ['ffir', 140, -92, 0],
  ['fkol', -66, 74, 0],
  ['fkol', 66, 74, 0],
  ['fkol', -66, -74, Math.PI],
  ['fkol', 66, -74, Math.PI],
  ['fcek', 0, -88, 0],
  ['yavru', -90, 40, Math.PI],
  ['yavru', 90, 40, Math.PI],
  ['yavru', -30, 96, Math.PI],
  ['yavru', 30, 96, Math.PI],
  ['yavru', -140, 120, Math.PI],
  ['yavru', 140, 120, Math.PI],
];
/* baştan yerlerindedirler; ön duvarlardan biri yıkılana kadar kapalı (shut) kalırlar */
const icHedef = () => {
  if (FB.hz) return;
  FB.hz = 1;
  for (const [t, x, z, yaw] of ICYER) {
    const o = fbHedef(t, x, FZB + z, yaw);
    o.ic = o.shut = true;
    if (t === 'yavru') {
      const q = FB.yavru.length;
      FB.yavru.push(Object.assign(o, { gt: 2 + q * 0.5, fz: q, yn: yaw, sp: 7 + (q % 3) * 2 }));
    } else if (t !== 'fkol') o.onDie = icBitti;
  }
};
const icBitti = o => {
  o.m.clear();
  o.m.geometry = ruinG;
  o.m.scale.setScalar(2);
  if (o.t !== 'fcek') return;
  nuke(o.p, 0.42);
};
/* küçük devler oyuncuya doğru yürür ve ateş eder */
const yavruStep = dt => {
  for (const o of FB.yavru) {
    if (!alive(o) || o.shut) continue;
    const e = wrap(Math.atan2(-(S.p.x - o.p.x), -(S.p.z - o.p.z)) - o.yn);
    o.yn += clamp(e, -1, 1) * dt * 0.9;
    /* çatı dururken yerinden ateş eder, çatı uçunca yürür */
    const v = SB.ph === 'us' ? 0 : o.sp,
      nx = clamp(o.p.x - Math.sin(o.yn) * v * dt, -165, 165),
      nz = clamp(o.p.z - Math.cos(o.yn) * v * dt, FZB - 40, SZ + 235);
    o.p.x = nx;
    o.p.z = nz;
    const h = Math.abs(Math.sin(S.t * 5 + o.fz));
    o.m.position.set(nx, 5 + h * 1.3, nz);
    o.m.rotation.set(0, o.yn, Math.sin(S.t * 5 + o.fz) * 0.05);
    if (!S.dead) burstFire(o, dt, { R: 540, n: 5, rel: 2.2, sp: 360, spr: 0.075, dmg: 5 }, o.p.clone());
  }
};
/* duvar açıldıktan sonra ölen, yıktıkları yıkık kalarak dışarıdan devam eder */
const disDevam = () => {
  if (!FB.acik) return false;
  clearShots();
  place(true);
  S.p.set(0, 170, SZ + 640);
  Object.assign(S, { god: false, alert: true });
  S.hp = J.hp;
  misFill();
  S.bm = bombMax();
  S.fla = 3;
  snap = true;
  SB.bek = 0;
  say('Kaldığın yerden devam', 2);
  return true;
};
const icBasla = () => {
  catiAc();
  icAc();
  filmKapa();
  place(true);
  S.p.set(0, 170, SZ + 600);
  Object.assign(S, { god: false, alert: true });
  S.hp = Math.min(J.hp, S.hp + J.hp * 0.4);
  misFill();
  S.bm = bombMax();
  S.fla = 3;
  snap = true;
  Object.assign(SB, { ph: 'ic', uzak: 1000, bek: 0 });
  $('boss').hidden = true;
  if (tgs.some(alive)) say('Üretimi durdur! İçeride ne varsa vur', 3);
  kartGoster(['yavru', 'fcek']);
};
