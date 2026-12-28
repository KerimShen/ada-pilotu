/* Çöl Solucanı görevi: çöl, düşman üssü ve dev robot solucanın dış modeli. */
const SOZ = -1500 /* üssün merkezi */,
  SOX = 1720,
  SOZ0 = 260,
  SOZ1 = -3400,
  SOAD = 45;
/* kaya kemerleri: x, z, iç yarıçap, kalınlık, dönüş */
const SOKEM = [
  [-430, -640, 82, 24, 0.3],
  [560, -860, 74, 21, -0.5],
  [-820, -1420, 95, 28, 1.2],
  [860, -1760, 88, 26, 0.9],
  [-380, -2280, 100, 30, -0.2],
  [420, -2520, 78, 22, 0.5],
];
const SOMASA = [
  [-1180, -760, 190, 150],
  [1240, -1180, 210, 190],
  [-1260, -2050, 230, 210],
  [1080, -2560, 190, 160],
  [40, -3120, 260, 170],
  [980, -260, 150, 110],
  [-640, -2960, 150, 120],
];
const soHam = (x, z) => {
  const d = Math.hypot(x / 1.25, z - SOZ),
    duz = adim(d, 300, 520);
  let h =
    5 +
    duz *
      Math.max(
        -2,
        11 * Math.sin(x * 0.0092 + z * 0.0055) +
          8 * Math.sin(z * 0.0128 - x * 0.0047) +
          3 * Math.sin(x * 0.029 + z * 0.019) +
          11,
      );
  for (const [a, b, r, y] of SOMASA) {
    const an = Math.atan2(z - b, x - a),
      k = Math.hypot(x - a, z - b) / (r * (1 + 0.14 * Math.sin(an * 3 + a) + 0.08 * Math.sin(an * 7)));
    h = Math.max(h, 4 + y * (1 - adim(k, 0.55, 1)) + (k < 0.9 ? 6 * Math.sin(x * 0.05) : 0));
  }
  const e = Math.max(Math.abs(x) - SOX + 260, z - SOZ0 + 260, SOZ1 + 260 - z) / 250;
  return lerp(h, 3, clamp(e, 0, 1));
};
const SONX = Math.round((2 * SOX) / SOAD),
  SONZ = Math.round((SOZ0 - SOZ1) / SOAD);
let soIz = null;
const soY = (x, z) => {
  const a = (x + SOX) / SOAD,
    b = (z - SOZ1) / SOAD;
  if (!soIz || a < 0 || b < 0 || a >= SONX || b >= SONZ) return 3;
  const i = a | 0,
    j = b | 0,
    u = a - i,
    v = b - j,
    k = j * (SONX + 1) + i,
    A = soIz[k],
    D = soIz[k + 1],
    E = soIz[k + SONX + 1],
    F = soIz[k + SONX + 2];
  return u + v < 1 ? A + (D - A) * u + (E - A) * v : F + (E - F) * (1 - u) + (D - F) * (1 - v);
};
const soAraziG = () => {
  soIz = new Float32Array((SONX + 1) * (SONZ + 1));
  for (let i = 0; i <= SONX; i++)
    for (let j = 0; j <= SONZ; j++) soIz[j * (SONX + 1) + i] = soHam(-SOX + i * SOAD, SOZ1 + j * SOAD);
  const P = [],
    C = [],
    k = new T.Color(),
    h = (i, j) => soIz[j * (SONX + 1) + i];
  for (let i = 0; i < SONX; i++)
    for (let j = 0; j < SONZ; j++) {
      const x = -SOX + i * SOAD,
        z = SOZ1 + j * SOAD,
        a = h(i, j),
        d = h(i + 1, j),
        e = h(i, j + 1),
        f = h(i + 1, j + 1),
        X = x + SOAD,
        Z = z + SOAD;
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
          q = Math.max(...l) - Math.min(...l);
        k.setHex(
          q > 26 ? (((m / 26) | 0) % 2 ? 0xa85a36 : 0xbd6e42) : m > 60 ? 0xc98352 : m > 18 ? 0xe9bf82 : 0xe0ad6c,
        );
        k.multiplyScalar(0.94 + rnd(x, z, t[1] | 0) * 0.09);
        for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};
/* kemere değiyor mu: pay uçağın yarı kalınlığı */
const soKemer = (x, y, z, pay) => {
  for (const [a, b, r, k, w] of SOKEM) {
    const dx = x - a,
      dz = z - b;
    if (Math.abs(dx) > 150 || Math.abs(dz) > 150) continue;
    const u = dx * Math.cos(w) - dz * Math.sin(w),
      v = dx * Math.sin(w) + dz * Math.cos(w),
      R = r + k * 0.5;
    if (Math.hypot(Math.hypot(u, (y - 5) / 1.15) - R, v) < k * 0.85 + pay) return true;
  }
  return false;
};
/* kemerler, gömülü gemi iskeletleri, yıkık şehir, dev kemikler */
const soSusG = () => {
  const P = [];
  for (const [x, z, r, k, w] of SOKEM) {
    P.push([new T.TorusGeometry(r + k * 0.5, k * 0.85, 7, 14, Math.PI), 0xb5663c, M(x, 5, z, 0, w, 0, 1, 1.15, 1)]);
    for (const s of [-1, 1]) {
      const c = Math.cos(w) * s * (r + k * 0.5),
        e = -Math.sin(w) * s * (r + k * 0.5);
      P.push([new T.DodecahedronGeometry(k * 1.4), 0xa85a36, M(x + c, 6, z + e, 1, s, 0, 1, 0.8, 1)]);
    }
  }
  /* kuma gömülü gemi iskeletleri */
  for (const [x, z, w, s] of [
    [-640, -960, 0.8, 1],
    [330, -520, -0.4, 0.8],
    [690, -2180, 2.1, 1.15],
  ]) {
    const D = M(x, soY(x, z) - 2, z, 0.1, w, 0.16, s);
    for (let q = -5; q <= 5; q++) {
      const R = 24 - Math.abs(q) * 1.9;
      P.push([
        new T.TorusGeometry(R, 1.3, 4, 10, Math.PI),
        q % 2 ? 0x7a4a34 : 0x5f3a2a,
        D.clone().multiply(M(0, R * 0.8, q * 14, 0, 0, Math.PI, 0.8, 1, 1)),
      ]);
    }
    P.push(
      [box(5, 4, 150), 0x5f3a2a, D.clone().multiply(M(0, -1))],
      [box(1.6, 5, 110), 0x7a4a34, D.clone().multiply(M(-17, 15))],
      [box(1.6, 5, 70), 0x7a4a34, D.clone().multiply(M(17, 15, 20))],
      [box(20, 12, 22), 0x8c5a40, D.clone().multiply(M(0, 14, 48))],
      [cyl(3, 3.6, 22, 8), 0x8c3a2a, D.clone().multiply(M(0, 28, 50, 0.2))],
    );
  }
  /* eski şehir */
  for (let q = 0; q < 46; q++) {
    const b = q % 2,
      x = (b ? -900 : 620) + rnd(q, 1, 81) * 330,
      z = (b ? -2560 : -1380) + rnd(q, 2, 81) * 300,
      g = soY(x, z);
    if (g > 45) continue;
    if (q % 3) {
      const h = 10 + rnd(q, 3, 81) * 26;
      P.push([cyl(2.6, 3.1, h, 8), 0xdcbb86, M(x, g + h / 2 - 1, z, (q % 5) * 0.03, 0, 0)]);
      if (h > 24) P.push([box(24, 3, 6), 0xc9a56c, M(x + 9, g + h, z)]);
    } else {
      const w = 16 + rnd(q, 4, 81) * 16,
        h = 9 + rnd(q, 5, 81) * 14;
      P.push(
        [box(w, h, 3), 0xc99560, M(x, g + h / 2 - 1, z, 0, q)],
        [box(3, h * 0.7, w), 0xb8824e, M(x, g + h / 3, z, 0, q)],
      );
    }
  }
  /* daha önce yutulanların kemikleri: solucanın habercisi */
  for (const [x, z, w] of [
    [-240, -960, 0.6],
    [250, -2060, -0.9],
  ]) {
    const D = M(x, soY(x, z), z, 0, w);
    for (let q = 0; q < 9; q++)
      P.push([
        new T.TorusGeometry(19 - Math.abs(q - 4) * 2, 1.2, 4, 9, Math.PI),
        0xf0e6d0,
        D.clone().multiply(M(0, -3, q * 11)),
      ]);
    P.push(
      [box(2.4, 2.4, 100), 0xe2d6bc, D.clone().multiply(M(0, 15, 44))],
      [ball(9, 9, 6), 0xf0e6d0, D.clone().multiply(M(0, 5, -14))],
    );
  }
  return merge(P);
};
/* üssün binaları: hepsi birlikte yutulur */
const soUsG = () => {
  const P = [
    [box(620, 0.5, 34), 0x5a5550, M(0, 5, 170)],
    [box(16, 0.5, 420), 0x7a6a56, M(0, 5, -30)],
    [box(520, 0.5, 14), 0x7a6a56, M(0, 5, -40)],
    ...Array.from({ length: 13 }, (_, k) => [box(20, 0.56, 1.4), 0xfff1d8, M(-270 + k * 45, 5.05, 170)]),
  ];
  for (let k = 0; k < 40; k++) {
    const a = (k / 40) * 6.283,
      x = Math.sin(a) * 335,
      z = Math.cos(a) * 262;
    if (k % 10 === 0) continue;
    P.push([box(47, 9, 5), 0x8c6a4a, M(x, 8, z, 0, Math.atan2(Math.cos(a) * 335, -Math.sin(a) * 262) + Math.PI / 2)]);
    if (k % 5 === 2)
      P.push(
        [box(11, 26, 11), 0x6d5640, M(x, 16, z)],
        [box(15, 6, 15), 0x8c1d2f, M(x, 31, z)],
        [cyl(0.5, 0.5, 14, 5), DARK, M(x, 40, z)],
      );
  }
  for (let k = 0; k < 24; k++) {
    const x = (k % 2 ? 1 : -1) * (30 + rnd(k, 1, 82) * 220),
      z = -200 + rnd(k, 2, 82) * 330,
      a = 5 + rnd(k, 3, 82) * 5;
    P.push([box(a * 2, a, a), [0x8a5a3c, 0x6d7a5a, 0x8c3a2a][k % 3], M(x, 5 + a / 2, z, 0, k)]);
  }
  for (const s of [-1, 1])
    for (let k = 0; k < 5; k++)
      P.push([
        cyl(1, 1, 16, 3),
        k % 2 ? 0xb08a58 : 0x9a7848,
        M(s * (120 + k * 34), 8, 105, -Math.PI / 2, 0, 0, 8, 1, 6),
      ]);
  /* ortada sondaj kulesi: solucanı uyandıran da bu */
  for (const a of [-1, 1])
    for (const b of [-1, 1]) P.push([box(2, 96, 2), 0x5a4a44, M(a * 9, 50, -40 + b * 9, b * -0.13, 0, a * 0.13)]);
  P.push(
    ...[12, 28, 44, 60, 76].map(h => [box(26 - h * 0.24, 1.6, 26 - h * 0.24), 0xe0a020, M(0, 5 + h, -40)]),
    [cyl(2.4, 2.4, 90, 8), DARK, M(0, 45, -40)],
    [box(14, 9, 14), 0x8c1d2f, M(0, 100, -40)],
  );
  return merge(P);
};
const soCukurG = merge([
  [new T.TorusGeometry(150, 26, 6, 26).rotateX(Math.PI / 2), 0xb98350, M(0, 4, 0, 0, 0, 0, 1, 0.7, 1)],
  [new T.CircleGeometry(150, 26).rotateX(-Math.PI / 2), 0x2a1a12, M(0, 7)],
  [new T.TorusGeometry(112, 16, 5, 22).rotateX(Math.PI / 2), 0x6e4a30, M(0, 4, 0, 0, 0, 0, 1, 0.6, 1)],
]);

/* --- Solucan: gövde yarıçapı 50 m, boyu 2,5 km --- */
const SOLR = 50,
  SOLN = 21 /* halka sayısı */,
  SOLB = 2.9 /* dünyadaki büyüklüğü */,
  SOLA = 42 * SOLB /* halka aralığı */,
  SOLK = 0x4a4038 /* zırh */,
  SOLA2 = 0x6b5442,
  SOLD = 0x211d1b;
/* halka: önü -Z, yarıçapı SOLR */
const solHalG = merge([
  [cyl(SOLR, SOLR * 0.86, 30, 14).rotateX(Math.PI / 2), SOLK, M(0, 0, 2)],
  [cyl(SOLR * 0.82, SOLR * 0.82, 50, 12).rotateX(Math.PI / 2), SOLD, M()],
  [new T.TorusGeometry(SOLR * 0.99, 3, 4, 14), SOLA2, M(0, 0, -12)],
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap(q => {
    const D = M(0, 0, 0, 0, 0, (q * Math.PI) / 4);
    return [
      [box(20, 7, 27), q % 2 ? SOLA2 : 0x7a5a40, D.clone().multiply(M(0, SOLR * 0.98, 2, 0.13))],
      [new T.ConeGeometry(4.4, 21, 4), 0x2b2523, D.clone().multiply(M(0, SOLR + 7, 11, 0.95))],
    ];
  }),
]);
const solHalIsG = merge(
  [0, 1, 2, 3, 4, 5, 6, 7].map(q => [
    box(15, 2.4, 3.4),
    0xff7a24,
    M(0, 0, 0, 0, 0, (q + 0.5) * (Math.PI / 4)).multiply(M(0, SOLR * 0.94, -12)),
  ]),
);
/* kafa: merkezi çenelerin menteşe hizası */
const solKafaG = merge([
  [cyl(57, 50, 44, 14).rotateX(Math.PI / 2), SOLK, M(0, 0, 24)],
  [cyl(50, 60, 16, 14, 1).rotateX(Math.PI / 2), SOLA2, M(0, 0, -2)],
  [new T.TorusGeometry(50, 7, 6, 16), SOLD, M(0, 0, -9)],
  /* gırtlak: içi karanlık, diş halkaları */
  [new T.CircleGeometry(48, 16).rotateY(Math.PI), 0x140b08, M(0, 0, -10.4)],
  ...[0, 1].flatMap(h =>
    Array.from({ length: 12 - h * 3 }, (_, q) => {
      const a = (q / (12 - h * 3)) * 6.283 + h * 0.2,
        r = 45 - h * 14;
      return [
        new T.ConeGeometry(3.6, 19, 4),
        0xe8dcc4,
        M(Math.cos(a) * r, Math.sin(a) * r, -13, 0, 0, a + Math.PI / 2).multiply(M(0, 6, -4, -0.75)),
      ];
    }),
  ),
  /* boynuzlar */
  ...[0, 1, 2, 3].flatMap(q => {
    const D = M(0, 0, 0, 0, 0, (q * Math.PI) / 2);
    return [
      [new T.ConeGeometry(8, 58, 5), SOLD, D.clone().multiply(M(0, 74, 34, 1.05))],
      [box(26, 10, 40), 0x7a5a40, D.clone().multiply(M(0, 55, 22, 0.1))],
    ];
  }),
]);
/* iki yanda üçer göz, hepsi öne bakar */
const solGozG = merge(
  [-1, 1].flatMap(s =>
    [
      [0, 9],
      [0.27, 6.5],
      [-0.27, 6.5],
    ].map(([a, r]) => [ball(r, 10, 7), 0xff2a12, M(0, 0, 0, 0, 0, s * (Math.PI / 4) + a).multiply(M(0, 59, -7))]),
  ),
);
const solGirG = new T.CircleGeometry(27, 16).rotateY(Math.PI).translate(0, 0, -11);
/* çene yaprağı: menteşede, ucu -Z'de */
const solCenG = merge([
  [cyl(14, 38, 84, 5, 1).rotateX(-Math.PI / 2), SOLK, M(0, 2, -44, 0, 0, 0, 1, 0.3, 1)],
  [box(16, 6, 78), 0x7a5a40, M(0, 12, -42, -0.06)],
  [new T.ConeGeometry(10, 38, 5), SOLD, M(0, 2, -100, -Math.PI / 2, 0, 0, 1, 1, 0.6)],
  ...[-1, 1].flatMap(s =>
    [12, 28, 44, 60, 76].map(z => [
      new T.ConeGeometry(3.6, 20 - z * 0.09, 4),
      0xe8dcc4,
      M(s * (31 - z * 0.25), -12, -z, Math.PI, 0, s * 0.35),
    ]),
  ),
]);
const solKafa = () => {
  const m = new T.Mesh(solKafaG, matF);
  m.goz = new T.Mesh(solGozG, parlak);
  m.gir = new T.Mesh(solGirG, new T.MeshBasicMaterial({ color: 0xff5a1c }));
  m.add(m.goz, m.gir);
  m.cen = [0, 1, 2, 3].map(q => {
    const g = new T.Group(),
      c = new T.Mesh(solCenG, matF);
    g.rotation.z = (q * Math.PI) / 2;
    c.position.set(0, 50, -8);
    g.add(c);
    m.add(g);
    return c;
  });
  m.agiz = 0.2;
  return m;
};
/* k 0 kapalı, 1 ardına kadar açık */
const solAgiz = (m, k) => {
  m.agiz = k;
  for (const c of m.cen) c.rotation.x = lerp(-0.47, 0.95, k);
  m.gir.scale.setScalar(0.5 + k * 0.9);
};

/* W: g grup, kafa, hal halkalar (tek çizim), P yol noktaları, N yolun yanı, L yol boyu */
const solKur = () => {
  const g = new T.Group(),
    kafa = solKafa(),
    hal = new T.InstancedMesh(solHalG, matF, SOLN),
    is = new T.InstancedMesh(solHalIsG, parlak, SOLN);
  hal.frustumCulled = is.frustumCulled = false;
  kafa.scale.setScalar(SOLB);
  g.add(kafa, hal, is);
  scene.add(g);
  return { g, kafa, hal, is, P: [], N: V(1, 0, 0), L: 0, D: 0, s: Array.from({ length: SOLN }, () => V(0, -500, 0)) };
};
const solSil = W => {
  scene.remove(W.g);
  W.hal.dispose();
  W.is.dispose();
  W.kafa.gir.material.dispose();
};
const solYol = (W, P, u) => {
  W.P = P;
  W.N.set(-u.z, 0, u.x);
  W.C = [0];
  for (let i = 1; i < P.length; i++) W.C.push(W.C[i - 1] + P[i].distanceTo(P[i - 1]));
  W.L = W.C[P.length - 1];
};
const soTan = V(),
  soYk = V(),
  soGz = V(),
  soMx = new T.Matrix4(),
  soQ = new T.Quaternion(),
  soSc = V();
/* yol üstünde d kadar ilerideki yer ve yön; yolun dışı düz uzar */
const solNokta = (W, d, out) => {
  const { P, C } = W;
  let i = 1;
  while (i < P.length - 1 && C[i] < d) i++;
  soTan
    .copy(P[i])
    .sub(P[i - 1])
    .normalize();
  return out.copy(P[i - 1]).addScaledVector(soTan, d - C[i - 1]);
};
const solTaban = W => {
  soGz.copy(soTan).negate();
  soYk.crossVectors(soGz, W.N);
  return soMx.makeBasis(W.N, soYk, soGz);
};
const solInce = k => (k < 14 ? 1 : 1 - (k - 13) * 0.1);
/* başı yolun D noktasına koyar, halkalar arkasından gelir */
const solPoz = (W, D) => {
  W.D = D;
  solNokta(W, D, W.kafa.position);
  W.kafa.quaternion.setFromRotationMatrix(solTaban(W));
  for (let k = 0; k < SOLN; k++) {
    solNokta(W, D - 62 * SOLB - k * SOLA, W.s[k]);
    soQ.setFromRotationMatrix(solTaban(W));
    const r = solInce(k) * SOLB;
    soMx.compose(W.s[k], soQ, soSc.set(r, r, SOLB));
    W.hal.setMatrixAt(k, soMx);
    W.is.setMatrixAt(k, soMx);
  }
  W.hal.instanceMatrix.needsUpdate = W.is.instanceMatrix.needsUpdate = true;
  W.g.updateMatrixWorld(true);
};
/* kobra duruşu: b yerden çıktığı nokta, u baktığı yön, H boyu, hed baktığı yer */
const solDik = (W, b, u, H, hed) => {
  const n = [
    V(b.x, -1400, b.z),
    V(b.x, -240, b.z),
    V(b.x, 60, b.z),
    V(b.x - u.x * 95, H * 0.6, b.z - u.z * 95),
    V(b.x - u.x * 15, H * 0.92, b.z - u.z * 15),
  ];
  const e = V(b.x + u.x * 120, H, b.z + u.z * 120),
    y = clamp((hed.y - H) / Math.max(120, Math.hypot(hed.x - e.x, hed.z - e.z)), -0.9, 0.7);
  n.push(e, e.clone().add(V(u.x, y, u.z).normalize().multiplyScalar(150)));
  solYol(W, new T.CatmullRomCurve3(n, false, 'centripetal').getPoints(54), u);
};
/* sıçrayış kemeri: c tepe noktası, u yön, H tepe yüksekliği, G yarı genişlik */
const solKemer = (W, c, u, H, G) => {
  const P = [];
  for (let i = 0; i <= 50; i++) {
    const k = (i / 50) * 2 - 1;
    P.push(V(c.x + u.x * k * G, H - (H + 480) * k * k, c.z + u.z * k * G));
  }
  solYol(W, P, u);
};
/* p noktası gövdeye r kadar yakın mı; oyuncu ve mermiler için */
const solDeg = (W, a, b, r) => {
  if (segD(a, b, W.kafa.position) < 56 * SOLB + r) return true;
  for (let k = 0; k < SOLN; k++) if (W.s[k].y > -140 && segD(a, b, W.s[k]) < SOLR * SOLB * solInce(k) + r) return true;
  return false;
};

/* --- Dış sahne --- */
let soS = null; /* dis, ic gruplar; us binalar, cukur, tum kum tümseği, own */
const soKum = new T.Color(0xe9b46f),
  soKiz = new T.Color(0x3a120c);
const soDisKur = () => {
  const g = new T.Group(),
    own = [soAraziG(), soSusG(), soUsG(), new T.PlaneGeometry(9000, 9000).rotateX(-Math.PI / 2)];
  const cok = (G, mat, l) => {
    const I = new T.InstancedMesh(G, mat, l.length);
    l.forEach((m, q) => I.setMatrixAt(q, m));
    I.frustumCulled = false;
    g.add(I);
    own.push(I);
  };
  const kum = new T.Mesh(own[3], new T.MeshLambertMaterial({ color: 0xe0ad6c }));
  kum.position.set(0, 2, SOZ);
  own.push(kum.material);
  const us = new T.Mesh(own[2], matF),
    cukur = new T.Mesh(soCukurG, matF),
    tum = new T.Mesh(colKayG, new T.MeshLambertMaterial({ color: 0xe9bf82, flatShading: true }));
  us.position.z = SOZ;
  cukur.position.set(0, 0, SOZ);
  cukur.scale.set(1.75, 1.3, 1.75);
  cukur.visible = tum.visible = false;
  own.push(tum.material);
  g.add(new T.Mesh(own[0], matF), new T.Mesh(own[1], matF), kum, us, cukur, tum);
  const K = [],
    R = [];
  for (let q = 0; q < 900 && (K.length < 170 || R.length < 110); q++) {
    const x = (rnd(q, 1, 83) - 0.5) * 3200,
      z = SOZ1 + 150 + rnd(q, 2, 83) * 3300,
      h = soY(x, z);
    if (h > 42 || Math.hypot(x, z - SOZ) < 420) continue;
    if (q % 5 < 3 && K.length < 170) K.push(M(x, h - 0.4, z, 0, q, 0, 1.1 + rnd(q, 3, 83) * 0.9));
    else if (R.length < 110) {
      const s = 3 + rnd(q, 4, 83) * 15;
      R.push(M(x, h + s * 0.15, z, q, q * 2, 0, s * 1.3, s * 0.9, s));
    }
  }
  cok(colKakG, matF, K);
  cok(colKayG, colK, R);
  return { g, own, us, cukur, tum };
};
