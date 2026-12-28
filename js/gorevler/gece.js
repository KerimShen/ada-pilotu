/* Gece Operasyonu. Karanlık düşman şehri: ışıldağa yakalanmadan elektrik santralini ve komuta binasını yok et. */
let GO = null /* görev durumu: f görülme, al alarm, can, kes santral vurulalı geçen süre, dev zırhlı devriyeler */,
  sehir = null; /* şehir sahnesi */
const GZ = -1950 /* şehir merkezi */,
  GP = 130 /* sokak aralığı */,
  GA = 985 /* adanın yarı genişliği */,
  IMEN = 480; /* ışıldak menzili */
/* --- Şehir planı: blok (i,j), i batıdan doğuya, j kuzeyden güneye, -6..6 --- */
const ISB = [
    [-4, 4],
    [0, 5],
    [4, 4],
    [-2, 2],
    [2, 2],
    [-5, 0],
    [5, 0],
    [-1, -2],
    [-1, -5],
    [1, -3, 1],
    [4, -5, 1],
    [5, -2, 1],
  ] /* ışıldaklı çatılar; 1: karargâhın jeneratörüne bağlı */,
  AAB = [
    [-3, 3],
    [1, 3],
    [3, 0],
    [-3, 0],
    [0, -4],
    [-2, -4],
  ] /* uçaksavarlı çatılar */,
  BOS = {}; /* binasız bloklar: 1 park, 2 beton alan */
for (const [i, j, t] of [
  [0, 1, 1],
  [-2, 4, 1],
  [4, 2, 1],
  [-5, 2, 1],
  [2, -6, 1],
  [-5, -5, 1],
  [-4, -3, 2],
  [-3, -3, 2],
  [-4, -2, 2],
  [-3, -2, 2],
  [2, -4, 2],
  [3, -4, 2],
  [2, -3, 2],
  [3, -3, 2],
  [0, -1, 2],
  [5, 3, 2],
])
  BOS[i + ',' + j] = t;
const SANX = -3.5 * GP,
  SANZ = GZ - 2.5 * GP,
  KOMX = 2.5 * GP,
  KOMZ = GZ - 3.5 * GP;
const kiyiO = (x, z) => {
  const a = Math.abs(x) / GA,
    b = Math.abs(z - GZ) / GA,
    q = Math.atan2(z - GZ, x);
  return Math.pow(a ** 5 + b ** 5, 0.2) / (1 + 0.02 * Math.sin(q * 5) + 0.012 * Math.sin(q * 11));
};
/* bloktaki binalar: x, z, yarı en, yarı boy, yükseklik */
const gBlok = new Map();
const blokB = (i, j) => {
  const key = i + ',' + j;
  let l = gBlok.get(key);
  if (l) return l;
  l = [];
  gBlok.set(key, l);
  if (Math.abs(i) > 6 || Math.abs(j) > 6 || BOS[key]) return l;
  const x = i * GP,
    z = GZ + j * GP;
  if (kiyiO(x + Math.sign(i) * 50, z + Math.sign(j) * 50) > 0.92) return l;
  const cati = ISB.concat(AAB).some(q => q[0] === i && q[1] === j);
  if (cati) {
    l.push([x, z, 27, 27, 26 + rnd(i, j, 31) * 12]);
    return l;
  }
  /* merkezde gökdelen, kenarda alçak ev */
  const m = Math.max(0, 1 - Math.hypot(i - 0.5, j + 0.5) / 5.5),
    boy = k => 16 + rnd(i, j, k) * 16 + m * (24 + rnd(i, j, k + 9) * 74);
  if (rnd(i, j, 21) < 0.28) {
    const h = boy(1) + m * 25;
    l.push([x, z, 34, 34, h * 0.45], [x + 4, z - 3, 20, 20, h]);
    return l;
  }
  for (let q = 0; q < 4; q++) {
    if (rnd(i, j, q + 40) < 0.1) continue;
    const sx = q % 2 ? 1 : -1,
      sz = q > 1 ? 1 : -1;
    l.push([x + sx * 25, z + sz * 25, 15 + rnd(i, j, q + 50) * 6, 15 + rnd(i, j, q + 60) * 6, boy(q + 2)]);
  }
  return l;
};
const gZemin = (x, z) => {
  const d = kiyiO(x, z);
  return d < 0.95 ? 5 : d > 1.15 ? -9 : 5 - (d - 0.95) * 90;
};
const geceY = (x, z) => {
  if (Math.abs(x) > GA * 1.2 || Math.abs(z - GZ) > GA * 1.2) return null;
  const i = Math.round(x / GP),
    j = Math.round((z - GZ) / GP);
  let h = gZemin(x, z);
  if (h === 5)
    for (const b of blokB(i, j)) if (Math.abs(x - b[0]) < b[2] && Math.abs(z - b[1]) < b[3]) h = Math.max(h, 5 + b[4]);
  return h;
};
/* --- Dokular --- */
const tuval = (w, f) => {
  const c = document.createElement('canvas');
  c.width = c.height = w;
  f(c.getContext('2d'));
  const t = new T.CanvasTexture(c);
  t.anisotropy = 4;
  return t;
};
/* gun: gündüz duvarı, koyu camlar */
const pencereD = gun => {
  const t = tuval(256, g => {
    g.fillStyle = gun ? '#fff' : '#000';
    g.fillRect(0, 0, 256, 256);
    const R = ['#ffd98a', '#ffc766', '#fff0cc', '#a9d4ff', '#ffb04d'];
    for (let i = 0; i < 16; i++)
      for (let j = 0; j < 16; j++) {
        if (gun) {
          g.fillStyle = ['#3d5c74', '#4f7690', '#2f4a60'][(rnd(i, j, 73) * 3) | 0];
          g.fillRect(i * 16 + 4, j * 16 + 4, 8, 9);
          continue;
        }
        if (rnd(i, j, 71) > 0.46) continue;
        g.globalAlpha = 0.55 + rnd(i, j, 72) * 0.45;
        g.fillStyle = R[(rnd(i, j, 73) * 5) | 0];
        g.fillRect(i * 16 + 4, j * 16 + 4, 8, 9);
      }
  });
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};
const TG = 1.15 * GA; /* yer dokusunun kapladığı yarı genişlik */
const yerD = isik =>
  tuval(1024, g => {
    const X = x => ((x + TG) / (2 * TG)) * 1024,
      Z = z => ((z - GZ + TG) / (2 * TG)) * 1024,
      K = 1024 / (2 * TG);
    g.fillStyle = isik ? '#000' : '#8d8f94';
    g.fillRect(0, 0, 1024, 1024);
    const yol = [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map(k => (k + 0.5) * GP);
    if (!isik) {
      for (let i = -7; i <= 7; i++)
        for (let j = -7; j <= 7; j++) {
          const t = BOS[i + ',' + j];
          if (!t) continue;
          g.fillStyle = t === 1 ? '#5d8a55' : '#a9a295';
          g.fillRect(X(i * GP) - 65 * K, Z(GZ + j * GP) - 65 * K, 130 * K, 130 * K);
        }
      g.fillStyle = '#4a4e58';
      for (const y of yol) {
        g.fillRect(X(y) - 12 * K, X(-900), 24 * K, 1800 * K);
        g.fillRect(X(-900), X(y) - 12 * K, 1800 * K, 24 * K);
      }
      g.fillStyle = '#e9e2cf';
      for (const y of yol)
        for (let a = -890; a < 890; a += 22) {
          g.fillRect(X(y) - 0.5, X(a), 1.2, 9 * K);
          g.fillRect(X(a), X(y) - 0.5, 9 * K, 1.2);
        }
      return;
    }
    /* sokak lambalarının ışığı */
    const l = document.createElement('canvas');
    l.width = l.height = 40;
    const c = l.getContext('2d'),
      r = c.createRadialGradient(20, 20, 0, 20, 20, 20);
    r.addColorStop(0, 'rgba(255,214,140,1)');
    r.addColorStop(0.25, 'rgba(255,170,80,.55)');
    r.addColorStop(1, 'rgba(255,140,50,0)');
    c.fillStyle = r;
    c.fillRect(0, 0, 40, 40);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.75;
    for (const y of yol)
      for (let a = -845; a < 860; a += GP / 2) {
        g.drawImage(l, X(y) - 17, X(a) - 17, 34, 34);
        g.drawImage(l, X(a) - 17, X(y) - 17, 34, 34);
      }
  });
/* bina kabuğu: pencereler 5 m aralıkla, çatı karanlık */
const binaG = L => {
  const P = [],
    N = [],
    U = [],
    C = [],
    c = new T.Color(),
    yuz = (a, b, d, e, n, w, h, u, v) => {
      for (const q of [a, b, d, a, d, e]) P.push(...q);
      for (let q = 0; q < 6; q++) {
        N.push(...n);
        C.push(c.r, c.g, c.b);
      }
      if (!w) for (let q = 0; q < 6; q++) U.push(0.004, 0.004);
      else {
        const s = u + Math.round(w / 5) / 16,
          t = v + Math.round(h / 5) / 16;
        U.push(u, v, s, v, s, t, u, v, s, t, u, t);
      }
    };
  L.forEach(([x, z, a, b, h], q) => {
    const y = 5 + h,
      u = ((q * 5) % 16) / 16,
      v = ((q * 3) % 16) / 16,
      A = [x - a, x + a],
      B = [z - b, z + b];
    c.setHex([0x7d8596, 0x8b8076, 0x6d7480, 0x94897e, 0x5f6a7d][q % 5]);
    yuz([A[0], 4, B[1]], [A[1], 4, B[1]], [A[1], y, B[1]], [A[0], y, B[1]], [0, 0, 1], a * 2, h, u, v);
    yuz([A[1], 4, B[0]], [A[0], 4, B[0]], [A[0], y, B[0]], [A[1], y, B[0]], [0, 0, -1], a * 2, h, v, u);
    yuz([A[1], 4, B[1]], [A[1], 4, B[0]], [A[1], y, B[0]], [A[1], y, B[1]], [1, 0, 0], b * 2, h, u + 0.25, v);
    yuz([A[0], 4, B[0]], [A[0], 4, B[1]], [A[0], y, B[1]], [A[0], y, B[0]], [-1, 0, 0], b * 2, h, v, u + 0.5);
    c.multiplyScalar(0.62);
    yuz([A[0], y, B[1]], [A[1], y, B[1]], [A[1], y, B[0]], [A[0], y, B[0]], [0, 1, 0], 0);
  });
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(U, 2));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return g;
};
const parlak = new T.MeshBasicMaterial({ vertexColors: true });
const arabaG = merge([
  [box(3.6, 2.2, 7.4), 0x2a3040, M(0, 1.6)],
  [box(3.2, 0.7, 0.4), 0xfff4cf, M(0, 1.5, -3.8)],
  [box(3.2, 0.6, 0.4), 0xff3020, M(0, 1.6, 3.8)],
  [new T.PlaneGeometry(6, 15).rotateX(-Math.PI / 2), 0x8d8058, M(0, 0.35, -11.5)],
]);
const vincG = merge([
  ...[-9, 9].flatMap(x => [-7, 7].map(z => [box(1.6, 40, 1.6), 0xc4502e, M(x, 20, z)])),
  [box(22, 3, 18), 0xc4502e, M(0, 40)],
  [box(5, 3.4, 78), 0xd9682e, M(0, 44, 16)],
  [box(8, 6, 8), 0x3a4454, M(0, 45, -14)],
  [cyl(0.4, 0.4, 24, 4), DARK, M(0, 31, 42)],
]);
const depoG = merge([
  [box(44, 13, 26), 0x6f7786, M(0, 6.5)],
  [cyl(13, 13, 44, 3), 0x4d5566, M(0, 15, 0, 0, 0, Math.PI / 2, 0.5, 1, 1)],
  [box(8, 8, 0.5), 0x2a2f3a, M(-10, 4, 13.1)],
  [box(8, 8, 0.5), 0x2a2f3a, M(10, 4, 13.1)],
]);
const kuleG = merge([
  [cyl(3, 9, 90, 8), 0x9aa2b2, M(0, 45)],
  [cyl(11, 7, 9, 12), 0x6d7480, M(0, 92)],
  [cyl(5, 11, 5, 12), 0x9aa2b2, M(0, 99)],
  [cyl(0.7, 1.6, 48, 6), 0xc4402e, M(0, 124)],
]);
const KULE = [0, GZ - GP]; /* yayın kulesi, merkez meydanda */
/* --- Sahneyi kur --- */
const sehirAc = gun => {
  geceYap(!gun);
  const g = new T.Group(),
    L = [];
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) L.push(...blokB(i, j));
  const bm = new T.MeshLambertMaterial(
      gun
        ? { vertexColors: true, map: pencereD(true) }
        : { vertexColors: true, map: pencereD(true), emissive: 0xffffff, emissiveMap: pencereD() },
    ),
    ym = new T.MeshLambertMaterial(
      gun ? { map: yerD(false) } : { map: yerD(false), emissive: 0xffffff, emissiveMap: yerD(true) },
    );
  /* geceleyin camlar hep görünür: elektrik kesilince de binalar düz kutuya dönmez */
  if (gun) bm.color.setRGB(1.55, 1.5, 1.4);
  else bm.color.setRGB(1.2, 1.2, 1.25);
  /* zemin */
  const zg = new T.PlaneGeometry(2 * TG, 2 * TG, 46, 46).rotateX(-Math.PI / 2),
    p = zg.attributes.position;
  for (let q = 0; q < p.count; q++) p.setY(q, gZemin(p.getX(q), p.getZ(q) + GZ));
  zg.computeVertexNormals();
  const zm = new T.Mesh(zg, ym);
  zm.position.z = GZ;
  g.add(zm, new T.Mesh(binaG(L), bm));
  const cok = (G, mat, l) => {
    const I = new T.InstancedMesh(G, mat, l.length);
    l.forEach((m, q) => I.setMatrixAt(q, m));
    I.frustumCulled = false;
    g.add(I);
    return I;
  };
  /* park ağaçları */
  const A = [];
  for (const k in BOS)
    if (BOS[k] === 1) {
      const [i, j] = k.split(',').map(Number);
      for (let q = 0; q < 16; q++)
        A.push(
          M(
            i * GP + (rnd(q, i, j) - 0.5) * 92,
            5,
            GZ + j * GP + (rnd(q, j, i + 3) - 0.5) * 92,
            0,
            q,
            0,
            1 + rnd(q, i, 9) * 0.7,
          ),
        );
    }
  cok(treeG, matF, A);
  /* liman: güney kıyısında vinçler ve depolar */
  cok(
    vincG,
    matF,
    [-430, -250, 210, 400].map(x => M(x, 5, GZ + GA * 0.9)),
  );
  cok(
    depoG,
    matF,
    [-560, -340, -150, 120, 310, 520].map(x => M(x, 5, GZ + GA * 0.855)),
  );
  const ku = new T.Mesh(kuleG, matF);
  ku.position.set(KULE[0], 5, KULE[1]);
  g.add(ku);
  /* yüksek çatılarda yanıp sönen kırmızı lamba */
  const lg = new T.SphereGeometry(1.7, 6, 5),
    lm = new T.MeshBasicMaterial({ color: 0xff3524 }),
    lamba = cok(lg, lm, [
      ...L.filter(b => b[4] > 62).map(b => M(b[0], b[4] + 7, b[1])),
      M(KULE[0], 154, KULE[1]),
      ...[-430, -250, 210, 400].map(x => M(x, 53, GZ + GA * 0.9 + 16)),
    ]);
  /* trafik */
  const araba = [...Array(56)].map((_, q) => ({
      y: (Math.floor(rnd(q, 1, 81) * 12) - 5.5) * GP,
      a: (rnd(q, 2, 82) - 0.5) * 1640,
      v: (q % 2 ? 1 : -1) * (13 + rnd(q, 3, 83) * 12),
      d: q % 4 < 2,
    })),
    aI = cok(
      arabaG,
      parlak,
      araba.map(() => M()),
    );
  scene.add(g);
  sehir = { g, bm, ym, lamba, araba, aI, son: 0, gun };
};
const geceW = {
  off: (i, j) => Math.abs(i) < 2 && j < 0 && j > -4,
  height: geceY,
  open: () => sehirAc(false),
  close: () => {
    geceYap(false);
    scene.remove(sehir.g);
    for (const o of sehir.g.children) {
      if (o.isInstancedMesh) o.dispose();
      if (![treeG, vincG, depoG, kuleG, arabaG].includes(o.geometry)) o.geometry.dispose();
    }
    for (const m of [sehir.bm, sehir.ym]) {
      if (m.map) m.map.dispose();
      if (m.emissiveMap) m.emissiveMap.dispose();
      m.dispose();
    }
    sehir.lamba.material.dispose();
    sehir = null;
  },
  draw: () => {
    const H = sehir,
      dt = clamp(S.t - H.son, 0, 0.1);
    H.son = S.t;
    /* santral vurulunca ışıklar titreyip söner */
    const k =
      GO && GO.kes >= 0 ? (GO.kes < 1.7 ? (Math.sin(GO.kes * 41) * Math.sin(GO.kes * 17) > 0 ? 0.9 : 0.15) : 0) : 1;
    H.bm.emissiveIntensity = H.ym.emissiveIntensity = k;
    H.lamba.visible = k > 0 && S.t % 1.6 < 0.9;
    H.araba.forEach((c, q) => {
      c.a += c.v * dt;
      if (Math.abs(c.a) > 840) c.a = -Math.sign(c.v) * 840;
      const s = c.v > 0 ? 1 : -1,
        o = c.y + (c.d ? -s : s) * 5.5;
      if (c.d) mA.makeRotationY(s > 0 ? Math.PI : 0).setPosition(o, 5, GZ + c.a);
      else mA.makeRotationY((-s * Math.PI) / 2).setPosition(c.a, 5, GZ + o);
      H.aI.setMatrixAt(q, mA);
    });
    H.aI.instanceMatrix.needsUpdate = true;
  },
  map: (g, K) => {
    const X = x => (x - S.p.x) * K,
      Z = z => (z - S.p.z) * K;
    g.fillStyle = sehir.gun ? '#b9b2a2' : '#454f69';
    g.fillRect(X(-GA), Z(GZ - GA), 2 * GA * K, 2 * GA * K);
    g.fillStyle = sehir.gun ? '#6b6f78' : GO && GO.kes > 1.7 ? '#5b647c' : '#c79a55';
    for (let k = -6; k < 6; k++) {
      g.fillRect(X((k + 0.5) * GP) - 0.6, Z(GZ - GA * 0.92), 1.2, 1.84 * GA * K);
      g.fillRect(X(-GA * 0.92), Z(GZ + (k + 0.5) * GP) - 0.6, 1.84 * GA * K, 1.2);
    }
  },
};
/* --- Hedefler --- */
const IBOY = 430,
  huzmeG = (() => {
    const g = new T.CylinderGeometry(33, 2, IBOY, 18, 1, true).translate(0, IBOY / 2, 0).rotateX(-Math.PI / 2),
      p = g.attributes.position,
      c = [];
    for (let i = 0; i < p.count; i++) {
      const u = 1 + p.getZ(i) / IBOY,
        k = u * 0.3 + 0.015;
      c.push(k, k * 0.95, k * 0.78);
    }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
    return g;
  })(),
  huzmeM = new T.MeshBasicMaterial({
    vertexColors: true,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    fog: false,
  }),
  huzmeK = huzmeM.clone();
huzmeK.color.setHex(0xff5a3c);
/* gece de parlayan parçalar */
const esanI = merge([
    ...[-24, -8, 8, 24].map(x => [box(9, 7, 0.4), 0xffc45a, M(x, 9, 25.3)]),
    ...[-26, 0, 26].map(x => [cyl(5.75, 5.95, 2.2, 14), 0xff3b22, M(x, 60, -14)]),
    ...[-34, -20, 20, 34].map(x => [box(1.6, 1.6, 1.6), 0x7fd8ff, M(x, 13, 42)]),
  ]),
  kombI = merge([
    ...[0, 1, 2, 3, 4, 5].flatMap(k => [
      [box(29, 2.4, 0.5), k % 2 ? 0xffd98a : 0xffb552, M(0, 14 + k * 8, 14.2)],
      [box(29, 2.4, 0.5), 0xffd98a, M(0, 14 + k * 8, -14.2)],
      [box(0.5, 2.4, 25), k % 2 ? 0xffb552 : 0xffd98a, M(17.2, 14 + k * 8)],
      [box(0.5, 2.4, 25), 0xffd98a, M(-17.2, 14 + k * 8)],
    ]),
    [box(20, 5, 0.6), 0xff3b22, M(0, 64, 13)],
    [ball(1.4, 6, 5), 0xff3b22, M(0, 97)],
  ]);
Object.assign(TY, {
  isil: {
    n: 'Işıldak',
    hp: 60,
    r: 9,
    pt: 120,
    k: 1,
    y: 6,
    g: merge([
      [cyl(5, 6, 2, 10), 0x5a6274, M(0, 1)],
      [box(1, 7, 2.4), 0x3a4252, M(-4, 5)],
      [box(1, 7, 2.4), 0x3a4252, M(4, 5)],
    ]),
    tg: merge([
      [cyl(3.2, 2.6, 5, 12), 0x4a5264, M(0, 0, 0, -Math.PI / 2)],
      [cyl(2.9, 2.9, 0.5, 12), 0xfff6d8, M(0, 0, -2.6, Math.PI / 2)],
    ]),
    ty: 7,
  },
  esan: {
    n: 'Elektrik santrali',
    hp: 620,
    r: 32,
    pt: 900,
    k: 2.6,
    y: 18,
    main: true,
    g: merge([
      [box(112, 0.6, 104), 0x7b7f88, M(0, 0.3)],
      [box(72, 24, 34), 0x9a9088, M(0, 12, 8)],
      [box(74, 2, 36), 0x5a5f6c, M(0, 24.6, 8)],
      ...[-26, 0, 26].flatMap(x => [
        [cyl(5.4, 7.5, 62, 14), 0xb9b2a8, M(x, 31, -14)],
        [cyl(5.7, 5.9, 4, 14), 0xb3152e, M(x, 54, -14)],
      ]),
      ...[-34, -20, 20, 34].flatMap(x => [
        [box(8, 7, 7), 0x55606e, M(x, 3.8, 42)],
        [cyl(0.7, 0.9, 5, 6), 0xd8d0c0, M(x, 9.5, 42)],
      ]),
      ...[-46, 46].flatMap(x => [
        [cyl(8, 8, 14, 14), 0xa8a197, M(x, 7, -22)],
        [ball(8, 14, 5), 0x8a847b, M(x, 14, -22, 0, 0, 0, 1, 0.3, 1)],
      ]),
      ...[-48, 48].map(x => [box(1.6, 30, 1.6), 0x3a4252, M(x, 15, 42)]),
      [box(98, 1, 1), 0x3a4252, M(0, 27, 42)],
    ]),
    is: esanI,
  },
  komb: {
    n: 'Komuta binası',
    hp: 900,
    r: 25,
    pt: 1200,
    k: 2.8,
    y: 34,
    main: true,
    g: merge([
      [box(60, 8, 48), 0x5a6274, M(0, 4)],
      [box(34, 60, 28), 0x747c8c, M(0, 30)],
      ...[-17, 17].flatMap(x => [-14, 14].map(z => [box(3.4, 64, 3.4), 0x4a5264, M(x, 32, z)])),
      [box(38, 3, 32), 0x8c1d2f, M(0, 61)],
      [box(24, 9, 24), 0x5a6274, M(0, 66)],
      [cyl(0.5, 1, 26, 6), 0x9aa2b2, M(0, 84)],
      [new T.SphereGeometry(6, 14, 6, 0, 6.283, 0, 1.1), 0xd8dce4, M(11, 68, 10, 1.9)],
      [box(12, 6, 10), 0x747c8c, M(-22, 11, 12)],
    ]),
    is: kombI,
  },
});
const gKal = o => {
  o.m.clear();
  o.m.geometry = ruinG;
};
const gTg = (t, x, z, h = 5) => {
  const o = addTg(t, x, z),
    D = TY[t];
  o.yer = h;
  o.p.y = h + (D.y || 6);
  o.m.position.y = h;
  if (D.is) o.m.add((o.isik = new T.Mesh(D.is, parlak)));
  if (D.tg) {
    o.tur = new T.Mesh(D.tg, matF);
    o.tur.position.y = D.ty;
    o.tur.rotation.order = 'YXZ';
    o.m.add(o.tur);
  }
  if (!D.main) o.onDie = gKal;
  return o;
};
/* --- Kurulum --- */
const gAsker = (n, x, z, R) => {
  for (let q = 0; q < n; q++) {
    const a = x + R1(R * 2),
      b = z + R1(R * 2);
    addMan(a, b, 0, q % 5 === 0);
    const m = men[men.length - 1];
    m.ev = [x, z, R];
    m.tx = x + R1(R * 2);
    m.tz = z + R1(R * 2);
  }
};
const geceStart = () => {
  GO = { f: 0, al: 0, an: 0, sus: 0, can: 3, kes: -1, hs: 0, bp: 0 };
  S.alert = false;
  ISB.forEach(([i, j, gen], q) => {
    const o = gTg('isil', i * GP, GZ + j * GP, geceY(i * GP, GZ + j * GP));
    Object.assign(o, { gen, on: 1, yw: Math.atan2(-i, 6 - j) * 0.3 + Math.PI, egm: 0.4, fz: q * 1.7 });
    o.hz = new T.Mesh(huzmeG, huzmeM);
    o.tur.add(o.hz);
  });
  for (const [i, j] of AAB) gTg('aa', i * GP, GZ + j * GP, geceY(i * GP, GZ + j * GP));
  gTg('esan', SANX, SANZ);
  gTg('komb', KOMX, KOMZ);
  for (const [t, x, z] of [
    ['aa', SANX + 82, SANZ + 70],
    ['sam', SANX - 84, SANZ + 60],
    ['aa', KOMX - 84, KOMZ + 60],
    ['sam', KOMX + 84, KOMZ - 50],
    ['aa', 5 * GP, GZ + 3 * GP],
    ['fuel', SANX - 80, SANZ - 60],
    ['radar', KOMX - 82, KOMZ - 60],
  ])
    gTg(t, x, z);
  /* sokak devriyeleri */
  for (const [y, d, a] of [
    [-1.5, 1, 300],
    [1.5, 1, -200],
    [-3.5, 0, -400],
    [0.5, 0, 200],
    [3.5, 0, 0],
  ]) {
    const o = gTg('zirhli', 0, 0);
    Object.assign(o, { veh: 1, yo: y * GP, dk: d, a, sv: 1 });
  }
  gAsker(9, SANX, SANZ + 85, 30);
  gAsker(11, KOMX, KOMZ + 75, 32);
  gAsker(5, 5 * GP, GZ + 3 * GP + 20, 24);
  for (const s of [0, 1]) addHeli(KOMX + 50 + s * 34, KOMZ + 62 - s * 40, s);
  say('Işıldaklara yakalanma, karanlıkta kimse seni göremez', 4);
};
/* --- Her adım --- */
const alarmGece = (son = 9) => {
  if (GO.al <= 0) {
    GO.an++;
    say('ALARM! Işıldağa yakalandın!', 2.2);
    for (let q = 0; q < 4; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
    if (GO.an < 4) for (const s of [-1, 1]) addFoe(clamp(S.p.x + s * 280, -900, 900), S.p.z - 850, Math.PI, false);
  }
  S.alert = true;
  GO.al = Math.max(GO.al, son);
};
const isilStep = dt => {
  const st = J.stl || 1;
  let gor = 0;
  for (const o of tgs) {
    if (o.t !== 'isil' || !alive(o)) continue;
    /* elektrik kesilince söner; karargâhınkiler jeneratörle geri gelir */
    o.on = GO.kes < 1 || (o.gen && GO.kes > 13 && tgs.some(q => q.t === 'komb' && alive(q)));
    o.hz.visible = !!o.on;
    if (!o.on) continue;
    tmp.copy(S.p).sub(o.p);
    const d = tmp.length(),
      w = Math.atan2(-tmp.x, -tmp.z),
      e = Math.asin(clamp(tmp.y / d, -1, 1)),
      r = o.tur.rotation,
      ara = Math.hypot(wrap(w - r.y) * Math.cos(e), e - r.x),
      ac = d < IMEN && !S.dead && gorur(o),
      isa = ac && ara < 0.105;
    if (isa) gor++;
    /* gördüğünü yavaşça izler, yoksa göğü tarar */
    const iz = ac && (isa || (GO.al > 0 && ara < 0.8)),
      y = iz ? w : o.yw + Math.sin(S.t * 0.42 + o.fz) * 1.25,
      x = iz ? e : o.egm + Math.sin(S.t * 0.31 + o.fz * 2) * 0.22,
      h = (iz ? 0.34 : 0.75) * dt;
    r.y += clamp(wrap(y - r.y), -h, h);
    r.x = clamp(r.x + clamp(x - r.x, -h, h), 0.02, 1.4);
    o.hz.material = isa ? huzmeK : huzmeM;
  }
  if (GO.al > 0) {
    GO.al -= dt;
    if (gor) GO.al = Math.max(GO.al, 6);
    GO.f = clamp(GO.al / 9, 0, 1);
  } else {
    GO.f = clamp(GO.f + dt * (gor ? 0.62 * st : -0.35), 0, 1);
    if (gor && (GO.bp -= dt) <= 0) {
      GO.bp = 0.6 - GO.f * 0.35;
      tone(720 + GO.f * 300, 0.07, 0, 'sine', 0.06);
    }
    if (GO.f >= 1) alarmGece();
  }
  const v = GO.f > 0.02;
  $('boss').hidden = !v;
  if (v) {
    $('boss').className = 'radar';
    $('bosN').textContent =
      GO.al > 0
        ? gor
          ? 'ALARM! Işıktan çık'
          : 'ALARM! Seni arıyorlar'
        : gor
          ? 'Işıldak seni gördü, kaç!'
          : 'İzini kaybediyorlar';
    $('bosB').style.width = GO.f * 100 + '%';
  }
};
const devriye = (o, dt) => {
  if (!o.stp) o.a += o.sv * 11 * dt;
  if (Math.abs(o.a) > 700) o.sv = -Math.sign(o.a);
  const x = o.dk ? o.yo : o.a,
    z = GZ + (o.dk ? o.a : o.yo);
  o.m.position.set(x, 5, z);
  o.p.set(x, 8.5, z);
  o.m.rotation.y = o.dk ? (o.sv > 0 ? Math.PI : 0) : (-o.sv * Math.PI) / 2;
  tmp.copy(S.p).sub(o.p);
  o.tur.rotation.y = wrap(Math.atan2(-tmp.x, -tmp.z) - o.m.rotation.y);
  if (!S.dead) burstFire(o, dt, { R: 380, n: 5, rel: 2.2, sp: 330, spr: 0.09, dmg: 4 }, o.p.clone().setY(11.5));
};
const kuleCarp = () => {
  if (!S.dead && S.p.y > 4) {
    if (
      Math.hypot(S.p.x - KULE[0], S.p.z - KULE[1]) < (S.p.y > 91 && S.p.y < 107 ? 12 : S.p.y < 91 ? 7 : 2) &&
      S.p.y < 152
    )
      crash(false, 'Yayın kulesine çarptın');
  }
};
const geceStep = dt => {
  kuleCarp();
  if (GO.kes >= 0) {
    const e = GO.kes;
    GO.kes += dt;
    if (e < 3 && GO.kes >= 3) say('Şehir karanlığa gömüldü! Işıldaklar söndü', 3);
    if (e < 13 && GO.kes >= 13 && tgs.some(o => o.t === 'komb' && alive(o)))
      say('Karargâhın jeneratörü çalıştı, 3 ışıldak geri geldi', 3);
  }
  /* bir şey vurunca çevredekiler kısa süre seni fark eder */
  if (S.hits + S.men > GO.hs) {
    GO.hs = S.hits + S.men;
    GO.sus = 3.5;
  }
  GO.sus -= dt;
  isilStep(dt);
  for (const o of tgs) {
    if (!alive(o)) continue;
    if (o.t === 'zirhli') devriye(o, dt);
    else if (o.t === 'esan' && (o.st = (o.st || 0) - dt) <= 0 && o.p.distanceTo(S.p) < 1500) {
      o.st = 0.3;
      puff(o.p.x + ((Math.random() * 3) | 0) * 26 - 26, 70, o.p.z - 14, 0x59607a, 8, 3.4, 4, 9, R1(3), 5, 0, 0.45);
    }
  }
  starStep(dt);
};
const gSantral = o => {
  gKal(o);
  o.m.scale.set(3.4, 1.8, 3);
  o.burn = 60;
  nuke(o.p, 0.6);
  GO.kes = 0;
  S.alert = true;
  for (let q = 0; q < 5; q++) tone(260 - q * 45, 0.3, 0.3 + q * 0.28, 'sawtooth', 0.04);
  say('Santral patladı!', 2.4);
};
const gKomuta = o => {
  gKal(o);
  o.m.scale.set(2.6, 2.4, 2.4);
  o.burn = 60;
  nuke(o.p, 0.6);
  S.alert = true;
  say('Komuta binası çöktü! Uzaklaş', 2.4);
  setTimeout(
    () => GO && S.mode === 'fly' && !S.dead && say('Ele geçen belge: "Çelik Dev sisli dağlara gönderildi…"', 4),
    5600,
  );
};
TY.esan.onDie = gSantral;
TY.komb.onDie = gKomuta;
MIS.gece = {
  n: 'Gece Operasyonu',
  first: 200000,
  again: 80000,
  third: 200000,
  g: [
    '1 yıldız: elektrik santralini vur, şehri karanlığa göm',
    '1 yıldız: komuta binasını yok et',
    '1 yıldız: bütün düşmanları ve savunmayı yok et',
  ],
  h: 'Karanlık düşman şehri:',
  e: [
    '12 ışıldak. Yakalanırsan alarm çalar, jetler gelir',
    '9 uçaksavar, 2 füze rampası, 5 zırhlı devriye, 2 helikopter',
    'Karanlıkta uzaktakiler seni göremez, binaların arkasına saklan',
    '3 canın var, vurduğun her şey vurulmuş kalır',
  ],
  kart: ['isil', 'esan', 'komb', 'zirhli', 'sam', 'heli', 'ucak', 'aa'],
  kn: 3,
  world: geceW,
  start: geceStart,
  step: geceStep,
  count: () => tgs.filter(o => o.main && !alive(o)).length + (enemyLeft() ? 0 : 1),
  starTxt: n =>
    [
      '',
      '1 yıldız! Can yenilendi',
      '2 yıldız! 3. için ' +
        (tgs.some(o => o.main && alive(o)) ? 'kalan ana hedefi vur' : 'şehirdeki bütün düşmanları yok et'),
      '3 yıldız! Şehir sustu',
    ][n],
  left: () => troops() + tgs.filter(alive).length,
  retry: () => {
    if (--GO.can < 1) return false;
    clearShots();
    S.dead = 0;
    S.hp = J.hp;
    S.ground = false;
    S.air = 7;
    S.v = (J.min + J.max) / 2;
    S.gas = 0.5;
    S.pit = S.bank = S.yaw = 0;
    S.p.set(0, 150, -620);
    S.fla = 3;
    GO.f = GO.al = 0;
    plane.visible = true;
    snap = true;
    stream(true);
    say(GO.can > 1 ? `${GO.can} canın kaldı` : 'Son canın, dikkat!', 2.2);
    return true;
  },
  clear: () => {
    GO = null;
    $('boss').hidden = true;
    $('boss').className = '';
  },
  goal: () => `Hedef ${tgs.filter(o => o.main && alive(o)).length}, düşman ${enemyLeft()}, can ${GO.can}`,
  result: () => `${S.hits} hedef, ${S.men} asker, ${S.kills} hava aracı vurdun.`,
  /* askerler kendi meydanında kalır */
  manTurn: m => {
    m.tx = clamp(m.tx, m.ev[0] - m.ev[2], m.ev[0] + m.ev[2]);
    m.tz = clamp(m.tz, m.ev[1] - m.ev[2], m.ev[1] + m.ev[2]);
  },
  /* karanlık: alarm yoksa, vuruş yapmadıysan ve uzaktaysan kimse görmez */
  kor: o => {
    if (GO.al > 0) return false;
    const d =
      (o.p || o).x === undefined ? 0 : Math.hypot((o.p || o).x - S.p.x, (o.p || o).z - S.p.z, S.p.y - (o.p || o).y);
    return d > (GO.sus > 0 ? 420 : 170);
  },
  hurt: 0.4,
  reload: 1.8,
  aaDmg: 3,
};
