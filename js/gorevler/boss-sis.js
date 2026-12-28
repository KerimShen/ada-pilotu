/* BOSS: Sisin İçindeki. Karlı dağlarda üs, ardından Çelik Dev; onu parçalayan Kızıl Göz sisin içinden çıkar ve yenilince kaçar. */
let SB = null /* ph evre, t süre, D Çelik Dev, K Kızıl Göz, isin dev lazer, uzak görüş */,
  sisS = null; /* dağ sahnesi */
const SZ = -1700 /* vadinin ortası */,
  SX = 1520,
  SZ0 = -440,
  SZ1 = -3200,
  SAD = 40,
  SNX = (2 * SX) / SAD,
  SNZ = (SZ0 - SZ1) / SAD,
  SIV = [
    [-470, -1330, 150, 120],
    [500, -1480, 165, 135],
    [-530, -1960, 170, 150],
    [430, -2110, 160, 125],
  ]; /* siper olacak sivri kayalar: x, z, yarıçap, yükseklik */
const DEVC = { bacak: 300, cek: 1000 },
  GOZC = { goz: 1800, silah: 200 };
const sisRenk = new T.Color(0xb4c0cc);
const adim = (x, a, b) => T.MathUtils.smoothstep(x, a, b);
/* --- Arazi --- */
const sisH = (x, z) => {
  const r = Math.hypot(x, z - SZ),
    a = Math.atan2(x, z - SZ);
  let h = 5 + adim(r, 330, 640) * Math.max(0, 7 + 7 * Math.sin(x * 0.013 + z * 0.008) + 5 * Math.sin(z * 0.021));
  let e = clamp((r - 720 - 60 * Math.sin(a * 5)) / 420, 0, 1);
  if (z > SZ) e *= adim(Math.abs(x), 170, 430); /* güneyde vadinin ağzı */
  h +=
    e *
    (165 + 75 * Math.sin(x * 0.011 + z * 0.007) + 48 * Math.sin(z * 0.023 - x * 0.015)) *
    (0.8 + 0.3 * Math.sin(x * 0.043) * Math.cos(z * 0.039));
  for (const [i, j, q, y] of SIV) h += y * Math.max(0, 1 - Math.hypot(x - i, z - j) / q) ** 1.25;
  return lerp(-9, h, adim(SZ0 - 20 - z, 0, 130));
};
let sisI = null;
const sisKur = () => {
  if (sisI) return;
  sisI = new Float32Array((SNX + 1) * (SNZ + 1));
  for (let i = 0; i <= SNX; i++)
    for (let j = 0; j <= SNZ; j++) sisI[j * (SNX + 1) + i] = sisH(-SX + i * SAD, SZ1 + j * SAD);
};
const sisY = (x, z) => {
  const a = (x + SX) / SAD,
    b = (z - SZ1) / SAD;
  if (a < 0 || b < 0 || a >= SNX || b >= SNZ) return null;
  const i = a | 0,
    j = b | 0,
    u = a - i,
    v = b - j,
    k = j * (SNX + 1) + i,
    A = sisI[k],
    D = sisI[k + 1],
    E = sisI[k + SNX + 1],
    Q = sisI[k + SNX + 2];
  return u + v < 1 ? A + (D - A) * u + (E - A) * v : Q + (E - Q) * (1 - u) + (D - Q) * (1 - v);
};
const sisArazi = () => {
  const P = [],
    C = [],
    k = new T.Color(),
    h = (i, j) => sisI[j * (SNX + 1) + i];
  for (let i = 0; i < SNX; i++)
    for (let j = 0; j < SNZ; j++) {
      const x = -SX + i * SAD,
        z = SZ1 + j * SAD,
        a = h(i, j),
        d = h(i + 1, j),
        e = h(i, j + 1),
        f = h(i + 1, j + 1);
      if (Math.max(a, d, e, f) < -8.5) continue;
      for (const [t, l] of [
        [
          [x, a, z, x, e, z + SAD, x + SAD, d, z],
          [a, d, e],
        ],
        [
          [x + SAD, d, z, x, e, z + SAD, x + SAD, f, z + SAD],
          [f, d, e],
        ],
      ]) {
        P.push(...t);
        const q = Math.max(...l) - Math.min(...l);
        k.setHex(q > 42 ? 0x5d6672 : q > 27 ? 0x8f9aa8 : Math.min(...l) < 0 ? 0x9aa6ae : 0xeef3f8).multiplyScalar(
          0.92 + rnd(x, z, t[1] | 0) * 0.08,
        );
        for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};
const camG = merge([
  [cyl(0.7, 1, 4, 5), 0x4d3a30, M(0, 2)],
  [new T.ConeGeometry(4.6, 8, 7), 0x2c4a45, M(0, 7)],
  [new T.ConeGeometry(4, 3.4, 7), 0xe9f1f7, M(0, 9.6)],
  [new T.ConeGeometry(3.3, 7, 7), 0x35574f, M(0, 11.4)],
  [new T.ConeGeometry(2.6, 4.4, 7), 0xf2f7fb, M(0, 14.2)],
]);
/* fabrikanın çevresi: yollar, pist, çit; yıkılabilen yapılar sis-fabrika.js'te */
const sisUs = () => {
  const P = [
    [box(15, 0.5, 300), 0x9aa5b0, M(0, 5, SZ + 190)],
    [box(700, 0.5, 13), 0x9aa5b0, M(0, 5.02, SZ + 62)],
    [box(60, 0.5, 120), 0x9aa5b0, M(0, 5, SZ - 285)],
    [cyl(38, 38, 0.8, 26), 0x565f6a, M(0, 5.2, SZ + 200)],
    [cyl(30, 30, 0.9, 26), 0x757f8a, M(0, 5.24, SZ + 200)],
    [box(5, 1, 28), 0xffd35a, M(-9, 5.4, SZ + 200)],
    [box(5, 1, 28), 0xffd35a, M(9, 5.4, SZ + 200)],
    [box(18, 1, 5), 0xffd35a, M(0, 5.4, SZ + 200)],
    [cyl(1, 2, 85, 6), 0xb0483a, M(-250, 47, SZ + 215)],
  ];
  for (let a = 0; a < 6.28; a += 0.052) {
    const x = Math.sin(a) * 420,
      z = Math.cos(a) * 330;
    if (Math.abs(x) < (z < 0 ? 130 : 34)) continue;
    P.push([box(1.2, 11, 1.2), 0x3c444e, M(x, 10, SZ + z)]);
    P.push([box(22, 1, 0.5), 0x59636e, M(x, 13, SZ + z, 0, a)]);
  }
  /* yol boyunca lambalar */
  for (let q = -8; q <= 8; q++)
    if (Math.abs(q) > 1)
      P.push([box(1, 15, 1), 0x3c444e, M(q * 40, 12, SZ + 72)], [box(5, 1.4, 2), 0xffe6b0, M(q * 40, 19.6, SZ + 71)]);
  return merge(P);
};
const KARN = 620;
const sisW = {
  off: () => true,
  height: sisY,
  open: () => {
    sisKur();
    const g = new T.Group(),
      own = [sisArazi(), sisUs()],
      A = [];
    g.add(new T.Mesh(own[0], matF), new T.Mesh(own[1], matF));
    for (let q = 0; q < 2600 && A.length < 520; q++) {
      const x = (rnd(q, 1, 61) - 0.5) * 2300,
        z = -640 - rnd(q, 2, 61) * 2200,
        h = sisY(x, z);
      if (h === null || h < 4 || h > 125 || (x / 440) ** 2 + ((z - SZ) / 350) ** 2 < 1) continue;
      if (Math.abs(sisY(x + 12, z) - h) + Math.abs(sisY(x, z + 12) - h) > 15) continue;
      A.push(M(x, h - 0.6, z, 0, q, 0, 1.1 + rnd(q, 3, 61) * 1.3));
    }
    const I = new T.InstancedMesh(camG, matF, A.length);
    A.forEach((m, q) => I.setMatrixAt(q, m));
    I.frustumCulled = false;
    /* kar taneleri kameranın çevresinde döner durur */
    const kg = new T.BufferGeometry(),
      kp = new Float32Array(KARN * 3);
    for (let q = 0; q < kp.length; q++) kp[q] = Math.random() * 200;
    kg.setAttribute('position', new T.BufferAttribute(new Float32Array(KARN * 3), 3));
    const kar = new T.Points(
      kg,
      new T.PointsMaterial({ color: 0xffffff, size: 1.1, transparent: true, opacity: 0.85, fog: false }),
    );
    kar.frustumCulled = false;
    g.add(I, kar);
    own.push(kg, kar.material);
    scene.add(g);
    hemiL.groundColor.setHex(0x8494a8);
    sisS = { g, own, I, kar, kp, son: 0, uz: 1250 };
    kumYap(1, sisRenk, 130, 1250);
    sunL.intensity = 0.62;
    cloudM.color.setHex(0xb9c4d0);
    cloudM.emissive.setHex(0x3a444f);
  },
  close: () => {
    kumYap(0);
    hemiL.groundColor.setHex(0x9a6b4c);
    cloudM.color.setHex(0xffffff);
    cloudM.emissive.setHex(0x7a5548);
    scene.remove(sisS.g);
    sisS.I.dispose();
    sisS.own.forEach(o => o.dispose());
    sisS = null;
  },
  draw: () => {
    const s = sisS,
      dt = clamp(S.t - s.son, 0, 0.1);
    s.son = S.t;
    s.uz += clamp((SB ? SB.uzak : 1250) - s.uz, -dt * 420, dt * 420);
    scene.fog.near = s.uz * 0.05;
    scene.fog.far = s.uz;
    const a = s.kar.geometry.attributes.position,
      c = cam.position,
      k = s.kp,
      w = v => ((v % 200) + 200) % 200;
    for (let q = 0; q < k.length; q += 3) {
      k[q] += dt * (14 + (q % 7));
      k[q + 1] -= dt * (22 + (q % 11));
      a.array[q] = c.x - 100 + w(k[q] - c.x);
      a.array[q + 1] = c.y - 100 + w(k[q + 1] - c.y);
      a.array[q + 2] = c.z - 100 + w(k[q + 2] - c.z);
      /* burnun dibindeki tane dev kare gibi görünmesin */
      if (Math.hypot(a.array[q] - c.x, a.array[q + 1] - c.y, a.array[q + 2] - c.z) < 22) a.array[q + 1] = -500;
    }
    a.needsUpdate = true;
  },
  map: (g, K) => {
    const X = x => (x - S.p.x) * K,
      Z = z => (z - S.p.z) * K;
    g.fillStyle = '#8b98a8';
    g.fillRect(X(-SX), Z(SZ1), 2 * SX * K, (SZ0 - 60 - SZ1) * K);
    g.fillStyle = '#e4ebf2';
    g.beginPath();
    g.arc(X(0), Z(SZ), 760 * K, 0, 7);
    g.fill();
    g.fillRect(X(-190), Z(SZ), 380 * K, (SZ0 - 60 - SZ) * K);
    g.fillStyle = '#8b98a8';
    for (const [x, z, r] of SIV) {
      g.beginPath();
      g.arc(X(x), Z(z), r * 0.7 * K, 0, 7);
      g.fill();
    }
    g.fillStyle = '#6b7684';
    g.fillRect(X(-300), Z(SZ - 200), 600 * K, 360 * K);
  },
};
/* --- Kızıl ışın: dev lazer ve göz lazeri --- */
const isinYap = r => {
  const g = new T.Group();
  [
    [r * 2.2, 0xff1500, 0.2, 5],
    [r, 0xff3a1c, 0.75, 6],
    [r * 0.42, 0xfff0e0, 1, 7],
  ].forEach(([q, c, o, n]) => {
    const m = new T.Mesh(
      new T.CylinderGeometry(q, q, 1, 12, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      new T.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: o,
        depthWrite: false,
        fog: false,
        side: T.DoubleSide,
      }),
    );
    m.renderOrder = n;
    m.frustumCulled = false;
    g.add(m);
  });
  return g;
};
const isinKoy = (g, a, b, k = 1) => {
  g.visible = true;
  g.position.copy(a);
  g.lookAt(b);
  const f = k * (0.88 + 0.12 * Math.sin(S.t * 67));
  g.scale.set(f, f, a.distanceTo(b));
};
let isinK = null; /* kalın ışın, nişan çizgisi, kızıl parıltı; bir kez kurulur */
const isinlar = () => {
  if (isinK) return isinK;
  gozKur();
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: gozK.children[1].material.map,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      fog: false,
    }),
  );
  return (isinK = {
    g: isinYap(5),
    n: new T.Mesh(
      new T.CylinderGeometry(0.45, 0.45, 1, 5, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
      new T.MeshBasicMaterial({ color: 0xff2a14, transparent: true, opacity: 0.8, fog: false }),
    ),
    s,
  });
};
/* --- Çelik Dev --- */
const CEL = 0x59636e,
  CELK = 0x363d46;
const devGG = merge([
  [box(50, 26, 62), CEL, M(0, 0, 0)],
  [box(40, 12, 50), 0x6a7581, M(0, 18, 4)],
  [box(56, 8, 40), CELK, M(0, -10, 2)],
  [box(34, 20, 16), 0x6a7581, M(0, 2, -36, 0.16)],
  [box(22, 13, 22), CELK, M(0, 27, -20)],
  [box(23, 4.4, 14), 0xffd98a, M(0, 29, -25)],
  [box(24, 2.4, 24), 0xb3152e, M(0, 35, -20)],
  ...[-1, 1].flatMap(s => [
    [box(12, 16, 34), 0xb3152e, M(s * 31, 6, -6)],
    [cyl(5, 5, 26, 10), CELK, M(s * 31, 12, -30, Math.PI / 2)],
    [cyl(2.6, 2.6, 34, 8), DARK, M(s * 31, 12, -48, Math.PI / 2)],
    [box(16, 14, 24), CELK, M(s * 17, 30, 14, -0.3)],
    ...[-4, 4].flatMap(a => [-3, 3].map(b => [cyl(2.2, 2.2, 3, 8), 0xffb23a, M(s * 17 + a, 31 + b, 1.4, 1.27)])),
    [cyl(3, 3.6, 22, 8), DARK, M(s * 14, 26, 32, 0.3)],
    [ball(10, 12, 8), CELK, M(s * 26, -6, 22)],
    [ball(10, 12, 8), CELK, M(s * 26, -6, -22)],
  ]),
  [box(6, 30, 1), 0xffd35a, M(0, 6, 31.6)],
]);
const devCG = merge([
    [cyl(8.6, 8.6, 5, 16), 0xff7a1a, M(0, 0, 0, Math.PI / 2)],
    [cyl(4.4, 4.4, 5.6, 16), 0xfff0b0, M(0, 0, 0, Math.PI / 2)],
  ]),
  devKG = merge([
    [box(20, 20, 4), 0x7a8591, M(0, 0, 0)],
    [box(22, 3, 5), 0xb3152e, M(0, 6, 0)],
    [box(22, 3, 5), 0xb3152e, M(0, -6, 0)],
  ]),
  BU = 47,
  uylG = merge([
    [box(13, 15, BU), CEL, M(0, 0, BU / 2)],
    [box(15, 6, BU * 0.7), 0xb3152e, M(0, 6, BU / 2)],
    [ball(9.5, 12, 8), CELK, M(0, 0, BU)],
  ]),
  sisBalG = merge([
    [box(11, 12, BU * 0.55), 0x6a7581, M(0, 0, BU * 0.3)],
    [box(8, 8, BU * 0.5), CELK, M(0, 0, BU * 0.74)],
    [cyl(1.8, 1.8, BU * 0.8, 6), 0xffd35a, M(0, 7, BU * 0.45, Math.PI / 2)],
  ]),
  tabG2 = merge([
    [cyl(9, 14, 6, 8), CEL, M(0, 3)],
    [cyl(14, 14.6, 2.4, 8), CELK, M(0, 1.2)],
  ]);
const devKur = (x, z, yaw) => {
  const R = new T.Group(),
    m = new T.Group(),
    c = new T.Mesh(devCG, parlak),
    kap = new T.Mesh(devKG, phong);
  m.rotation.order = 'YXZ';
  m.add(new T.Mesh(devGG, phong), c, kap);
  c.position.set(0, -1, -44);
  kap.position.set(0, -1, -47);
  R.add(m);
  const D = { R, m, c, kap, p: V(x, 83, z), yaw, pit: 0, bank: 0, hiz: V(), y: 78, l: [] };
  for (const [i, j] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ]) {
    const l = {
      h: V(i * 26, -6, j * 22),
      e: [i * 60, j * 50],
      f: V(),
      a: V(),
      b: V(),
      t: 1,
      kr: false,
      u: new T.Mesh(uylG, phong),
      s: new T.Mesh(sisBalG, phong),
      tb: new T.Mesh(tabG2, phong),
    };
    R.add(l.u, l.s, l.tb);
    D.l.push(l);
    devEv(D, l, l.f);
  }
  return D;
};
/* ayağın basması gereken yer */
const devEv = (D, l, out, ileri = 0) => {
  const c = Math.cos(D.yaw),
    s = Math.sin(D.yaw),
    [x, z] = l.e;
  out.set(D.p.x + x * c + z * s + D.hiz.x * ileri, 0, D.p.z - x * s + z * c + D.hiz.z * ileri);
  out.y = D.yer0 !== undefined ? D.yer0 : Math.max(0, ground(out.x, out.z));
  return out;
};
const dK = V(),
  dH = V(),
  dY = V();
const devPoz = (D, dt) => {
  const kr = D.l.filter(l => l.kr);
  let tp = 0,
    tb = 0;
  for (const l of kr) {
    tp += l.e[1] > 0 ? 0.09 : -0.09;
    tb += l.e[0] > 0 ? -0.09 : 0.09;
  }
  const zem = D.yer0 !== undefined ? D.yer0 : Math.max(0, ground(D.p.x, D.p.z)),
    yk = D.diz ? 26 : 78 - kr.length * 8,
    k = Math.min(1, dt * 1.6);
  D.y = lerp(D.y, yk, k);
  D.pit = lerp(D.pit, D.diz ? -0.16 : tp, k);
  D.bank = lerp(D.bank, tb, k);
  D.p.y = zem + D.y + Math.sin(S.t * 2.4) * 0.8;
  D.m.position.copy(D.p);
  D.m.rotation.set(D.pit, D.yaw, D.bank);
  D.m.updateMatrixWorld();
  D.l.forEach((l, q) => {
    dH.copy(l.h).applyMatrix4(D.m.matrixWorld);
    if (l.kr) {
      /* kırık bacak: yalnız üst parça sarkar */
      l.s.visible = l.tb.visible = false;
      dY.set(l.e[0], -38, l.e[1]).applyMatrix4(D.m.matrixWorld);
      dY.y = Math.max(dY.y, zem + 5);
      l.u.position.copy(dH);
      l.u.lookAt(dY);
      l.kn = l.kn || V();
      l.kn.copy(dY);
      return;
    }
    /* adım: çapraz ayaklar birlikte kalkar */
    if (l.t >= 1) {
      devEv(D, l, dY, 0.7);
      const diger = D.l[(q + 1) % 4].t < 1 || D.l[(q + 3) % 4].t < 1;
      if (dt && !diger && Math.hypot(dY.x - l.f.x, dY.z - l.f.z) > 17) {
        l.t = 0;
        l.a.copy(l.f);
        l.b.copy(dY);
      }
    } else {
      l.t = Math.min(1, l.t + dt / 0.75);
      l.f.lerpVectors(l.a, l.b, l.t);
      l.f.y += Math.sin(l.t * Math.PI) * 17;
      if (l.t >= 1) devBas(l.f);
    }
    /* iki parçalı bacak: diz dışa ve yukarı bükülür */
    dK.copy(l.f)
      .setY(l.f.y + 5)
      .sub(dH);
    const d = Math.min(dK.length(), BU * 1.98),
      h = Math.sqrt(BU * BU - (d * d) / 4);
    dK.normalize();
    dY.set(l.f.x - D.p.x, 0, l.f.z - D.p.z)
      .normalize()
      .multiplyScalar(0.8)
      .setY(1);
    dY.addScaledVector(dK, -dY.dot(dK)).normalize();
    l.kn = l.kn || V();
    l.kn
      .copy(dH)
      .addScaledVector(dK, d / 2)
      .addScaledVector(dY, h);
    l.u.position.copy(dH);
    l.u.lookAt(l.kn);
    l.s.position.copy(l.kn);
    l.s.lookAt(dY.copy(l.f).setY(l.f.y + 4));
    l.tb.position.copy(l.f);
  });
};
const devBas = p => {
  const k = clamp(1.15 - (S.film ? 250 : S.p.distanceTo(p)) / 800, 0.05, 1);
  noise(0.5, 170, 0.5 * k);
  tone(42, 0.35, 0, 'sine', 0.35 * k);
  S.shake = Math.max(S.shake, 0.35 * k);
  for (let q = 0; q < 7; q++)
    puff(p.x + R1(18), p.y + 2, p.z + R1(18), 0xe8eff5, 6, 1.3, R1(26), 9, R1(26), 9, -6, 0.7);
};
const devKart = () => {
  const D = devKur(0, 0, Math.PI);
  D.yer0 = 0;
  D.yaw = 0;
  for (const l of D.l) devEv(D, l, l.f);
  devPoz(D, 0);
  /* kart gövdeyi ortalar */
  const G = new T.Group();
  D.R.position.y = -62;
  G.add(D.R);
  return G;
};
const sisFoe = o => {
  const f = {
    air: true,
    vel: V(),
    p: V(),
    m: new T.Object3D(),
    yaw: 0,
    pit: 0,
    bank: 0,
    v: 0,
    k: 2,
    gt: 1 + Math.random() * 2,
    bn: 0,
    sm: 0,
    mh: o.hp,
    fall: () => {},
    ...o,
  };
  foes.push(f);
  return f;
};
const dumanla = (f, r, dt = SB.dt) => {
  if ((f.sm -= dt) > 0) return;
  f.sm = 0.08;
  puff(
    f.p.x + R1(r),
    f.p.y + R1(r),
    f.p.z + R1(r),
    Math.random() < 0.35 ? 0xff8a2a : 0x3a3538,
    6,
    1.7,
    R1(5),
    9,
    R1(5),
    6,
    0,
    0.7,
  );
};
const bacakAi = f => {
  f.p.copy(f.l.kn);
  if (f.hp < f.mh * 0.5) dumanla(f, 6);
};
const bacakBitti = f => {
  f.l.kr = true;
  const p = f.l.f;
  for (let q = 0; q < 26; q++)
    puff(
      f.p.x + R1(10),
      f.p.y - 10,
      f.p.z + R1(10),
      q % 3 ? 0x59636e : 0xffb347,
      3,
      1.8,
      R1(70),
      20 + R1(50),
      R1(70),
      0,
      -50,
    );
  blast(p, 1.5);
  const n = SB.D.l.filter(l => !l.kr).length;
  if (!n) SB.D.diz = true;
  setTimeout(() => {
    if (!SB || SB.ph !== 'dev' || S.dead) return;
    say(n ? `Bacak koptu! ${n} bacak kaldı` : 'Diz çöktü! Göğsündeki çekirdeği vur!', 2.4);
  }, 500);
};
const devAi = (f, dt) => {
  const D = SB.D,
    n = D.l.filter(l => !l.kr).length;
  tmp.copy(S.p).sub(D.p);
  const d = tmp.length(),
    e = wrap(Math.atan2(-tmp.x, -tmp.z) - D.yaw);
  D.yaw += clamp(e, -1, 1) * dt * (0.1 + n * 0.055);
  /* oyuncuya yürür, vadinin ortasından uzaklaşmaz */
  const v = n * 3.6 * (Math.abs(e) < 1.2 ? 1 : 0.4);
  D.hiz.set(-Math.sin(D.yaw) * v, 0, -Math.cos(D.yaw) * v);
  const nx = D.p.x + D.hiz.x * dt,
    nz = D.p.z + D.hiz.z * dt;
  if (Math.hypot(nx, nz - SZ) < 330 || Math.hypot(nx, nz - SZ) < Math.hypot(D.p.x, D.p.z - SZ)) {
    D.p.x = nx;
    D.p.z = nz;
  } else D.hiz.set(0, 0, 0);
  devPoz(D, dt);
  if (n) fbEz(D);
  D.c.getWorldPosition(f.p);
  f.shut = n > 0;
  D.kap.visible = f.shut;
  D.c.scale.setScalar(1 + Math.sin(S.t * 8) * 0.06);
  if (!f.shut) dumanla(f, 18);
  if (S.dead) return;
  SB.vur -= dt;
  if (S.p.distanceTo(D.p) < 38 && SB.vur <= 0) {
    SB.vur = 1.2;
    hurtMe(50, "Çelik Dev'e çarptın");
  }
  /* omuz topları */
  const yan = (f.bn % 2 ? 1 : -1) * 31;
  t2.set(yan, 12, -64).applyMatrix4(D.m.matrixWorld);
  if (Math.abs(e) < 1.3)
    burstFire(f, dt, { R: 640, n: 10, rel: n ? 1.8 : 1.3, sp: 380, spr: 0.06, dmg: 5.5 }, t2.clone());
  if ((f.mt -= dt) <= 0 && d < 950 * (J.stl || 1) && missiles.filter(m => m.tg === S).length < 2) {
    f.mt = n ? 7 : 5;
    for (const s of [-1, 1])
      launch(V(s * 17, 42, 6).applyMatrix4(D.m.matrixWorld), V(s * 0.3, 1, 0).normalize(), false, S, { ...ED, md: 26 });
    noise(0.7, 700, 0.2);
  }
};
const sisTemizle = () => {
  foes.forEach(f => scene.remove(f.m));
  foes = [];
  const I = isinlar();
  scene.remove(I.g, I.n, I.s);
  I.s.material.opacity = 1;
};
const devSil = () => {
  if (SB.D) scene.remove(SB.D.R);
  SB.D = null;
};
const devFoe = () => {
  const D = SB.D;
  sisFoe({
    n: 'Çelik Dev',
    hp: DEVC.cek,
    r: 15,
    pt: 3000,
    main: true,
    shut: true,
    mt: 5,
    ai: devAi,
    onDie: () => {
      S.god = true;
      SB.ph = 'olecek';
    },
  });
  D.l.forEach(l =>
    sisFoe({
      n: 'Bacak',
      verb: ' koptu +',
      hp: DEVC.bacak,
      r: 14,
      pt: 250,
      l,
      ai: bacakAi,
      onDie: bacakBitti,
      main: true,
    }),
  );
};
/* gövde ve bacakların o anki duruşunu tek geometride toplar, ışının kestiği dört parçaya ayırır */
const devParca = () => {
  const D = SB.D;
  D.R.updateMatrixWorld(true);
  const g = topla(D.R, new T.Matrix4().copy(D.m.matrixWorld).invert());
  const [alt, ust] = kesGeo(g, 1, 5);
  return [...kesGeo(alt, 0, -4), ...kesGeo(ust, 0, 6)];
};
const devOlum = () => {
  duvarYik();
  const D = SB.D,
    I = isinlar(),
    c = Math.cos(D.yaw),
    s = Math.sin(D.yaw);
  SB.ph = 'olum';
  SB.uzak = 900;
  sisTemizle();
  scene.remove(D.R);
  const y0 = D.m.position.y,
    /* ışın dağların arkasından, devin sırtından gelir */
    uz = V(D.p.x + s * 900 - c * 260, 260, D.p.z + c * 900 + s * 260);
  olumBasla({
    m: D.m,
    geo: devParca,
    bas: 'Çelik Dev çöküyor!',
    ad: 'ONU KİM VURDU?',
    sus: true,
    sure: 11,
    R: 215,
    h: 78,
    olay: [
      [5.3, 2, [-26, 30, -6], 1.4, 1.2],
      [5.9, 3, [30, 38, -8], 1.6, 2],
      [6.5, [0, 1], [0, 9, -10], 0.8, 1],
    ],
    govde: (g, t) => {
      g.position.y = y0 - Math.min(t, 3) * 1.6 + Math.sin(t * 23) * 0.25;
      g.rotation.x = D.pit - Math.min(t, 3) * 0.05;
      if (t > 2.9 && !SB.m1) {
        SB.m1 = 1;
        say('Sisin içinde bir ışık var…', 2);
        tone(52, 2.4, 0, 'sine', 0.35);
      }
      if (t > 2.8 && t < 8) {
        scene.add(I.s);
        I.s.position.copy(uz);
        I.s.scale.setScalar(120 + adim(t, 2.8, 4.9) * 420);
        I.s.material.opacity = t < 7 ? 1 : 8 - t;
      } else scene.remove(I.s);
      if (t > 4.9 && t < 7) {
        if (!SB.m2) {
          SB.m2 = 1;
          noise(2.4, 1300, 0.45);
          tone(74, 2.2, 0, 'sawtooth', 0.12);
          S.shake = 1;
        }
        scene.add(I.g);
        const k = (t - 4.9) / 2.1,
          x = lerp(-62, 62, k);
        t2.set(g.position.x + x * c, g.position.y + 6 - k * 6, g.position.z - x * s);
        dY.copy(t2).sub(uz).normalize();
        isinKoy(I.g, uz, t3.copy(t2).addScaledVector(dY, 260), Math.min(1, k * 8, (1 - k) * 8) * 1.7);
        S.shake = Math.max(S.shake, 0.5);
        for (let q = 0; q < 3; q++)
          puff(
            t2.x + R1(8),
            t2.y + R1(8),
            t2.z + R1(8),
            q ? 0xffa040 : 0xffffff,
            5,
            0.7,
            R1(60),
            20 + R1(40),
            R1(60),
            2,
            -30,
          );
      } else scene.remove(I.g);
    },
    bit: gelFilm,
  });
};
/* --- Kızıl Göz --- */
const KAR1 = 0x24212a,
  KAR2 = 0x3a3440;
const gozGG = merge([
  [ball(1, 18, 12), KAR1, M(0, 0, 0, 0, 0, 0, 46, 37, 52)],
  [box(66, 15, 44), KAR2, M(0, 26, -8, 0.12)],
  /* çatık kaşlar, göz çukuru */
  ...[-1, 1].flatMap(s => [
    [box(44, 13, 20), 0x4a4350, M(s * 19, 25, -42, 0.25, s * -0.12, s * 0.42)],
    [box(12, 34, 26), KAR2, M(s * 38, -4, -34, 0, s * 0.5)],
    [new T.ConeGeometry(7, 58, 6), 0x4a4350, M(s * 34, 52, 4, 0.7, 0, s * -0.5)],
    [new T.ConeGeometry(5, 40, 6), 0x4a4350, M(s * 16, 50, 14, 0.9, 0, s * -0.2)],
    [new T.ConeGeometry(6, 46, 6), KAR2, M(s * 50, -22, 30, 2.1, 0, s * -0.8)],
    [ball(17, 12, 8), KAR2, M(s * 58, 6, 6)],
    [box(24, 16, 38), KAR1, M(s * 58, 25, 8, -0.2)],
    ...[-6, 6].flatMap(a => [-4, 4].map(b => [cyl(3, 3, 4, 8), 0xff3a1c, M(s * 58 + a, 28 + b, -11.4, 1.37)])),
    [cyl(9, 12, 26, 10), DARK, M(s * 24, -22, 44, 1.9)],
    [cyl(8.4, 8.4, 1, 10), 0xff6a2a, M(s * 24, -26.4, 56, 1.9)],
    [box(3, 3, 60), 0xff2a1a, M(s * 40, 14, 8, 0.1, s * -0.12)],
  ]),
  [new T.TorusGeometry(25, 6, 8, 22), 0x15131a, M(0, 0, -42)],
  /* çene ve dişler */
  [box(54, 11, 34), KAR2, M(0, -33, -30, -0.16)],
  ...[-3, -2, -1, 0, 1, 2, 3].map(q => [new T.ConeGeometry(3.6, 15, 5), 0xb9b2a8, M(q * 7.6, -21 - Math.abs(q), -46)]),
  /* arkaya uzanan omurga */
  ...[0, 1, 2, 3, 4, 5, 6].flatMap(q => [
    [box(34 - q * 4, 24 - q * 2.8, 20), q % 2 ? KAR1 : KAR2, M(0, 6 + q * 1.5, 56 + q * 19, -0.07 * q)],
    [new T.ConeGeometry(4, 24 - q * 2, 4), 0x4a4350, M(0, 24 + q, 58 + q * 19, 0.5)],
    [box(35 - q * 4, 2, 3), 0xff2a1a, M(0, 6 + q * 1.5, 66 + q * 19)],
  ]),
]);
/* kol omuzdan başlar; s sağ ve sol */
const kolGG = s =>
  merge([
    [box(20, 18, 46), KAR2, M(s * 18, -8, -8, 0.5, s * -0.8)],
    [ball(13, 10, 8), KAR1, M(s * 36, -19, -22)],
    [box(18, 18, 58), KAR1, M(s * 40, -22, -50, -0.06, s * 0.12)],
    [box(20, 5, 40), 0x4a4350, M(s * 41, -12, -48, -0.06, s * 0.12)],
    [cyl(6, 6, 30, 10), DARK, M(s * 41, -36, -56, Math.PI / 2)],
    [cyl(4, 4, 2, 10), 0xff3a1c, M(s * 41, -36, -71.6, Math.PI / 2)],
    [ball(11, 10, 8), KAR2, M(s * 36, -24, -82)],
    ...[-1, 0, 1].map(q => [
      new T.ConeGeometry(5, 40, 5),
      0x8f8794,
      M(s * 36 + q * 11, -26, -102, -Math.PI / 2, 0, q * 0.24),
    ]),
  ]);
const catG = merge([
  [box(1.6, 19, 1), 0x1a0504, M(3, 4, -21, 0, 0, 0.5)],
  [box(1.4, 15, 1), 0x1a0504, M(-5, -5, -20.6, 0, 0.1, -0.7)],
  [box(1.2, 12, 1), 0x1a0504, M(8, -6, -19.6, 0, -0.3, 1.1)],
  [box(1, 9, 1), 0x1a0504, M(-9, 7, -19, 0, 0.3, 0.9)],
]);
const gozM = new T.MeshPhongMaterial({ vertexColors: true, shininess: 25, specular: 0x1c1c22, side: T.DoubleSide });
let kolG2 = null;
const gozYap = () => {
  kolG2 = kolG2 || [kolGG(-1), kolGG(1)];
  const m = new T.Group(),
    e = new T.Group(),
    b = new T.Mesh(ball(20, 20, 14), new T.MeshBasicMaterial({ color: 0xe01508 })),
    ir = new T.Mesh(cyl(9.5, 12, 3, 20), new T.MeshBasicMaterial({ color: 0xff7a2a })),
    gb = new T.Mesh(box(4, 17, 3), new T.MeshBasicMaterial({ color: 0x100202 })),
    ct = new T.Mesh(catG, parlak);
  m.rotation.order = 'YXZ';
  ir.rotation.x = Math.PI / 2;
  ir.position.z = -18.4;
  gb.position.z = -19.6;
  ct.visible = false;
  e.add(b, ir, gb, ct);
  const kapakG = new T.SphereGeometry(21.8, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    km = new T.MeshPhongMaterial({ color: 0x2e2934, shininess: 30, side: T.DoubleSide }),
    kp = [1, -1].map(s => {
      const g = new T.Group(),
        q = new T.Mesh(kapakG, km);
      if (s < 0) q.rotation.x = Math.PI;
      g.add(q);
      return g;
    });
  e.add(...kp);
  e.position.set(0, 0, -38);
  m.add(new T.Mesh(gozGG, gozM), e);
  const kol = [0, 1].map(q => {
    const k = new T.Mesh(kolG2[q], gozM);
    k.position.set((q ? 1 : -1) * 60, 2, 2);
    m.add(k);
    return k;
  });
  return {
    m,
    e,
    ct,
    kp,
    kol,
    own: [b.geometry, ir.geometry, gb.geometry, kapakG],
    p: V(),
    yaw: 0,
    pit: 0,
    bank: 0,
    ac: 0,
    acH: 0,
    hiz: V(),
    sal: 0,
  };
};
const gozKart = () => {
  const K = gozYap();
  K.ac = K.acH = 1;
  gozPoz(K, 0);
  return K.m;
};
/* göz kapakları, kollar, süzülme */
const gozPoz = (K, dt) => {
  K.ac = lerp(K.ac, K.acH, Math.min(1, dt * 4));
  const a = K.ac * 1.02;
  K.kp[0].rotation.x = a;
  K.kp[1].rotation.x = -a;
  K.kol.forEach((k, q) => {
    if (k.parent !== K.m) return;
    k.rotation.set(
      Math.sin(S.t * 1.1 + q * 2) * 0.1 - K.sal * 0.5,
      (q ? 1 : -1) * K.sal * 0.35,
      (q ? 1 : -1) * Math.sin(S.t * 0.9 + q) * 0.07,
    );
  });
  K.m.position.copy(K.p).setY(K.p.y + Math.sin(S.t * 1.3) * 4);
  K.m.rotation.set(K.pit, K.yaw, K.bank + Math.sin(S.t * 0.8) * 0.03);
  K.m.updateMatrixWorld();
};
const gozSil = () => {
  if (!SB.K) return;
  scene.remove(SB.K.m, ...SB.K.kol);
  SB.K.own.forEach(g => g.dispose());
  SB.K = null;
};
const kukre = (k = 1) => {
  tone(58, 1.9, 0, 'sawtooth', 0.2 * k);
  tone(41, 2.3, 0.05, 'sawtooth', 0.2 * k);
  tone(87, 1.2, 0.2, 'square', 0.06 * k);
  noise(2, 420, 0.5 * k);
  S.shake = Math.max(S.shake, 0.9 * k);
};
const gozSpr = (K, r, o) => {
  const I = isinlar();
  if (!I.s.parent) scene.add(I.s);
  K.e.getWorldPosition(I.s.position);
  t3.set(0, 0, -30).applyMatrix4(K.m.matrixWorld).sub(K.p).setY(0).normalize();
  I.s.position.addScaledVector(t3, 26);
  I.s.scale.setScalar(r * (0.94 + 0.06 * Math.sin(S.t * 9)));
  I.s.material.opacity = o;
};
/* --- Dövüş: bekle, nisan, ates, acik, dal, don --- */
const gozGec = (st, t) => Object.assign(SB.g, { st, t, t0: t });
const gozAi = (f, dt) => {
  const K = SB.K,
    G = SB.g,
    I = isinlar();
  G.t -= dt;
  tmp.copy(S.p).sub(K.p);
  const d = tmp.length(),
    hy = Math.atan2(-tmp.x, -tmp.z),
    hp = clamp(Math.asin(clamp(tmp.y / (d || 1), -1, 1)), -0.5, 0.5),
    kiz = f.hp < f.mh * 0.5,
    silah = SB.sil.filter(alive).length;
  let don = 0.9,
    hz = 0,
    yon = hy;
  if (kiz && !SB.kiz) {
    SB.kiz = 1;
    K.ct.visible = true;
    SB.uzak = 780;
    kukre(0.7);
    S.hp = Math.min(J.hp, S.hp + J.hp * 0.4);
    misFill();
    say('Gözü çatladı! Daha da kızdı. Canın yenilendi', 2.4);
  }
  K.sal = lerp(K.sal, 0, dt);
  if (G.st === 'bekle') {
    K.acH = 0;
    hz = d > 420 ? 34 : 8;
    if (G.t <= 0) {
      gozGec('nisan', kiz ? 1.7 : 2.2);
      G.yon.copy(tmp).normalize();
      say('Nişan alıyor! Yana kır!', 1.5);
      for (let q = 0; q < 5; q++) tone(520 + q * 90, 0.12, q * 0.28, 'square', 0.05);
    }
  } else if (G.st === 'nisan') {
    K.acH = 1;
    if (G.t > 0.4) G.yon.lerp(t2.copy(S.p).sub(f.p).normalize(), Math.min(1, dt * 5)).normalize();
    scene.add(I.n);
    dY.copy(f.p).addScaledVector(G.yon, 1400);
    I.n.position.copy(f.p);
    I.n.lookAt(dY);
    I.n.scale.set(1, 1, 1400);
    I.n.visible = G.t > 0.4 || S.t % 0.12 < 0.06;
    if (G.t <= 0) {
      scene.remove(I.n);
      gozGec('ates', 2.9);
      noise(2.9, 1200, 0.3);
      tone(82, 2.8, 0, 'sawtooth', 0.09);
    }
  } else if (G.st === 'ates') {
    don = 0.2;
    /* ışın oyuncuyu yavaşça kovalar */
    t2.copy(S.p).sub(f.p).normalize();
    const a = Math.acos(clamp(t2.dot(G.yon), -1, 1)),
      w = (kiz ? 0.15 : 0.115) * dt;
    if (a > 0.001) G.yon.lerp(t2, Math.min(1, w / a)).normalize();
    let L = 1500,
      yer = false;
    for (let u = 20; u < L; u += 20) {
      dY.copy(f.p).addScaledVector(G.yon, u);
      if (dY.y < ground(dY.x, dY.z)) {
        L = u;
        yer = true;
      }
    }
    dY.copy(f.p).addScaledVector(G.yon, L);
    scene.add(I.g);
    /* kamera ışının içindeyken ekranı kapatmasın */
    isinKoy(I.g, f.p, dY, Math.min(1, (G.t0 - G.t) * 6, G.t * 5) * clamp(segD(f.p, dY, cam.position) / 26, 0.3, 1));
    if (yer && (G.fx = (G.fx || 0) - dt) <= 0) {
      G.fx = 0.12;
      blast(dY, 1.3);
    }
    if (!S.dead && segD(f.p, dY, S.p) < 8.5) {
      hurtMe(70 * dt, 'Kızıl Göz seni yaktı');
      S.shake = Math.max(S.shake, 0.5);
    }
    if (G.t <= 0) {
      scene.remove(I.g);
      gozGec('acik', kiz ? 4 : 5);
      if (!SB.ip || SB.ip < 3) {
        SB.ip = (SB.ip || 0) + 1;
        say('Gözü açık kaldı, şimdi vur!', 1.8);
      }
    }
  } else if (G.st === 'acik') {
    K.acH = 1;
    don = 0.35;
    dumanla(f, 16);
    if (G.t <= 0) {
      G.n = (G.n || 0) + 1;
      if (G.n % 2 === 0) {
        gozGec('dal', 4.6);
        kukre(0.4);
        say('Sise dalıyor!', 1.5);
      } else gozGec('bekle', silah ? 3.6 : 2);
    }
  } else if (G.st === 'dal') {
    /* geri çekilip siste kaybolur */
    K.acH = G.t > 3.6 ? 1 : 0;
    yon = K.yaw;
    K.hiz.lerp(t2.set(Math.sin(K.yaw), 0.12, Math.cos(K.yaw)).multiplyScalar(270), Math.min(1, dt * 1.4));
    if (G.t <= 0) {
      /* oyuncunun baktığı yönün biraz yanından, uzaktan döner */
      const a = S.yaw + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.5),
        x = clamp(S.p.x - Math.sin(a) * 1100, -900, 900),
        z = clamp(S.p.z - Math.cos(a) * 1100, SZ - 900, SZ + 850);
      K.p.set(x, Math.max(ground(x, z) + 90, 190), z);
      K.yaw = Math.atan2(-(S.p.x - x), -(S.p.z - z));
      K.hiz.set(0, 0, 0);
      gozGec('don', 7);
      K.sal = 1;
      say('Sisin içinden geliyor!', 1.6);
    }
  } else if (G.st === 'don') {
    K.acH = 1;
    K.sal = 1;
    hz = 120;
    if (d < 330 || G.t <= 0) {
      gozGec('bekle', 1.6);
      kukre(0.5);
    }
  }
  if (G.st !== 'dal') {
    K.yaw += clamp(wrap(yon - K.yaw), -1, 1) * don * dt;
    K.hiz.lerp(t2.set(-Math.sin(K.yaw) * hz, 0, -Math.cos(K.yaw) * hz), Math.min(1, dt * 1.5));
  }
  K.pit = lerp(K.pit, G.st === 'dal' ? 0.25 : hp, dt * 1.2);
  K.bank = lerp(K.bank, clamp(wrap(yon - K.yaw), -0.3, 0.3), dt);
  K.p.addScaledVector(K.hiz, dt);
  const y = Math.max(ground(K.p.x, K.p.z) + 75, clamp(S.p.y, 130, 260));
  K.p.y += clamp(y - K.p.y, -1, 1) * dt * 16;
  gozPoz(K, dt);
  K.e.getWorldPosition(f.p);
  f.p.addScaledVector(t2.set(-Math.sin(K.yaw), 0, -Math.cos(K.yaw)), 14);
  f.vel.copy(K.hiz);
  f.shut = K.ac < 0.45 || G.st === 'dal';
  gozSpr(K, G.st === 'nisan' ? 120 + (G.t0 - G.t) * 60 : G.st === 'ates' ? 280 : 125, Math.max(0.12, K.ac * 0.9));
  if (S.dead) return;
  SB.vur -= dt;
  if (d < 62 && SB.vur <= 0) {
    SB.vur = 1.4;
    hurtMe(55, "Kızıl Göz'e çarptın");
  }
};
const silahAi = (f, dt) => {
  const K = SB.K;
  f.p.set(...f.yr);
  if (f.kol !== undefined) f.p.applyMatrix4(K.kol[f.kol].matrixWorld);
  else f.p.applyMatrix4(K.m.matrixWorld);
  f.vel.copy(K.hiz);
  const st = SB.g.st;
  f.shut = st === 'dal' || (st === 'don' && f.p.distanceTo(S.p) > 700);
  if (f.hp < f.mh * 0.5) dumanla(f, 8);
  if (S.dead || f.shut) return;
  if (f.kol !== undefined) burstFire(f, dt, { R: 620, n: 8, rel: 2, sp: 360, spr: 0.07, dmg: 6 }, f.p.clone());
  else if ((f.mt -= dt) <= 0 && st !== 'ates' && missiles.filter(m => m.tg === S).length < 2) {
    f.mt = 9 + Math.random() * 3;
    launch(f.p.clone(), V(R1(0.6), 1, 0).normalize(), false, S, { ...ED, md: 28 });
    noise(0.7, 700, 0.18);
  }
};
const gozFoe = () => {
  SB.goz = sisFoe({
    n: 'Kızıl Göz',
    verb: ' çatladı +',
    hp: GOZC.goz,
    r: 21,
    pt: 6000,
    main: true,
    shut: true,
    ai: gozAi,
    onDie: () => {
      S.god = true;
      SB.ph = 'kacacak';
    },
  });
  SB.sil = [
    { n: 'Pençe topu', kol: 0, yr: [-41, -36, -60] },
    { n: 'Pençe topu', kol: 1, yr: [41, -36, -60] },
    { n: 'Omuz füzeliği', yr: [-58, 28, -4] },
    { n: 'Omuz füzeliği', yr: [58, 28, -4] },
  ].map((o, q) =>
    sisFoe({
      ...o,
      verb: ' koptu +',
      hp: GOZC.silah,
      r: 15,
      pt: 300,
      mt: 4 + q * 2,
      ai: silahAi,
      fall: f => dumanla(f, 8),
    }),
  );
  /* kopan silahın dumanı gövdeyle gider */
  for (const f of SB.sil)
    f.fall = () => {
      if (!SB || !SB.K) return;
      f.p.set(...f.yr).applyMatrix4(f.kol !== undefined ? SB.K.kol[f.kol].matrixWorld : SB.K.m.matrixWorld);
      dumanla(f, 7);
    };
};
/* --- Sinematikler --- */
const filmAc = ad => {
  Object.assign(SB, { ph: ad, t: 0 });
  Object.assign(S, { film: true, scope: false, god: true, dead: 0 });
  clearShots();
  men = [];
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
};
const filmKapa = () => {
  S.film = false;
  $('app').className = '';
  plane.visible = true;
  S.shake = 0;
  S.ground = false;
  snap = true;
  sisTemizle();
};
/* 1: Çelik Dev sisin içinden yürüyerek gelir */
const devFilm = () => {
  sisTemizle();
  filmAc('film1');
  SB.uzak = sisS.uz = 520;
  SB.D = devKur(0, SZ - 600, Math.PI);
  scene.add(SB.D.R);
  say('Yer sarsılıyor…', 2.2);
};
/* 2: Kızıl Göz'ün gözü siste açılır */
const gelFilm = () => {
  devSil();
  sisTemizle();
  filmAc('film2');
  SB.uzak = sisS.uz = 430;
  gozSil();
  const K = (SB.K = gozYap());
  K.p.set(0, 150, SZ - 640);
  K.yaw = Math.PI;
  scene.add(K.m);
};
const kacFilm = () => {
  const g = SB.goz.p.clone();
  sisTemizle();
  filmAc('film3');
  SB.uzak = 760;
  const K = SB.K;
  K.acH = 1;
  K.hiz.set(0, 0, 0);
  K.p.y = Math.max(K.p.y, ground(K.p.x, K.p.z) + 120);
  /* kamera gözün önünde durur; vadinin ortasına bakan yüzü tercih eder */
  SB.b = K.p.clone();
  SB.a = K.yaw;
  say('Kızıl Göz sarsılıyor!', 2);
  blast(g, 3);
  boom(false, 1);
  kukre();
};
const sisFilm = dt => {
  const t = (SB.t += dt),
    ph = SB.ph;
  SB.dt = dt;
  nukeStep(dt);
  flash = Math.max(0, flash - dt);
  olumStep(dt);
  fbAdim(dt);
  if (ph === 'film0') catiFilmStep(t);
  else if (ph === 'film1') {
    const D = SB.D;
    D.hiz.set(0, 0, 34);
    /* kapıya kadar yürür, çarpınca bir an durup yüklenir */
    const kapi = SZ - 90 - FD - 46;
    if (D.p.z >= kapi && !FB.kr) {
      kapiKir();
      SB.dur = t + 0.7;
      kukre(0.5);
    }
    if (t < (SB.dur || 0) || D.p.z >= SZ - 150) D.hiz.z = 0;
    else D.p.z += 52 * dt;
    if (FB.kr) fbEz(D);
    devPoz(D, dt);
    if (t > 7.6 && !SB.ad1) {
      SB.ad1 = 1;
      say('ÇELİK DEV', 2.6, true);
      [147, 175, 220].forEach((f, i) => tone(f, 0.9, i * 0.14, 'sawtooth', 0.08));
    }
    if (t > 11) devBasla();
  } else if (ph === 'film2') {
    const K = SB.K;
    if (t > 1.6 && !SB.a1) {
      SB.a1 = 1;
      say('…', 1.4);
      tone(46, 4, 0, 'sine', 0.4);
    }
    K.acH = t > 2 ? 1 : 0;
    const u = adim(t, 3.6, 7.6);
    K.p.set(0, lerp(150, 165, u), lerp(SZ - 640, SZ - 150, u));
    K.sal = t > 6.8 && t < 9.4 ? 1 : 0;
    gozPoz(K, dt);
    gozSpr(K, 90 + K.ac * 260 - u * 130, K.ac);
    if (t > 7 && !SB.a2) {
      SB.a2 = 1;
      kukre();
      say('KIZIL GÖZ', 2.8, true);
    }
    if (t > 10) gozBasla();
  } else if (ph === 'film3') {
    const K = SB.K,
      kol = K.kol[1];
    if ((SB.fx = (SB.fx || 0) - dt) <= 0 && t < 5) {
      SB.fx = 0.13;
      t3.set(R1(90), R1(50), -46 + R1(30)).applyMatrix4(K.m.matrixWorld);
      blast(t3, 0.8);
      noise(0.3, 500, 0.15);
      K.e.getWorldPosition(t3);
      burst(t3, 5, [0xff2a14, 0xffc08a], 90);
    }
    if (t > 2.4 && kol.parent === K.m) {
      kol.getWorldPosition(t3);
      blast(t3, 3);
      boom(false, 1);
      S.shake = 1;
      scene.attach(kol);
      SB.kv = V(Math.cos(SB.a) * 26, 14, -Math.sin(SB.a) * 26);
      say('Kolu koptu!', 1.8);
      kukre();
    }
    if (SB.kv) {
      SB.kv.y -= 26 * dt;
      kol.position.addScaledVector(SB.kv, dt);
      kol.rotation.x += dt * 1.1;
      kol.rotation.z += dt * 0.8;
      const y = ground(kol.position.x, kol.position.z) + 12;
      if (kol.position.y < y) {
        if (SB.kv.y < -14) {
          blast(t3.copy(kol.position), 2.4);
          boom(false, 0.6);
          SB.kv.set(SB.kv.x * 0.3, -SB.kv.y * 0.2, SB.kv.z * 0.3);
          kol.position.y = y;
        } else SB.kv = null;
      }
    }
    /* sise geri kaçar */
    if (t > 4.6) {
      K.acH = 0.42;
      K.hiz.lerp(t2.set(Math.sin(SB.a) * 230, 14, Math.cos(SB.a) * 230), Math.min(1, dt * 0.8));
      K.p.addScaledVector(K.hiz, dt);
      const y = ground(K.p.x, K.p.z) + 80;
      if (K.p.y < y) K.p.y = lerp(K.p.y, y, Math.min(1, dt * 3));
      K.pit = lerp(K.pit, 0.3, dt);
    } else K.bank = Math.sin(t * 11) * 0.09 * Math.max(0, 1 - t / 4);
    if ((SB.dm = (SB.dm || 0) - dt) <= 0 && t < 9) {
      SB.dm = 0.05;
      t3.set(60, 0, 0).applyMatrix4(K.m.matrixWorld);
      puff(
        t3.x + R1(8),
        t3.y,
        t3.z + R1(8),
        Math.random() < 0.35 ? 0xff8a2a : 0x2e2a30,
        8,
        2,
        R1(5),
        8,
        R1(5),
        8,
        0,
        0.8,
      );
    }
    gozPoz(K, dt);
    gozSpr(K, 230, clamp(1 - (t - 7) / 2.4, 0, 1) * (Math.sin(t * 31) * Math.sin(t * 13) > -0.3 ? 0.9 : 0.25));
    K.m.visible = t < 9.4;
    if (t > 7.8 && !SB.a3) {
      SB.a3 = 1;
      say('KIZIL GÖZ KAÇTI', 3.4, true);
      [262, 330, 392, 523].forEach((f, i) => tone(f, 0.7, i * 0.14, 'triangle', 0.1));
    }
    if (t > 11.2) kacBitti();
  }
};
const sisCam = () => {
  const t = SB.t,
    c = cam.position;
  if (SB.ph === 'film0') {
    const u = adim(t, 3.4, 8);
    c.set(lerp(230, 96, u), lerp(165, 128, u), SZ + lerp(330, 175, u));
    t3.set(0, lerp(55, 18, u), FZB);
  } else if (SB.ph === 'film1') {
    const u = adim(t, 1, 8.5);
    c.set(lerp(40, 118, u), lerp(34, 44, u), SZ + lerp(70, 118, u));
    t3.copy(SB.D.p).setY(lerp(66, 70, u));
  } else if (SB.ph === 'film2') {
    const u = adim(t, 3, 8);
    c.set(lerp(-26, -40, u), lerp(70, 92, u), SZ + lerp(120, 175, u));
    t3.copy(SB.K.p);
  } else {
    /* 3: gözün önünden, biraz yandan */
    const a = SB.a - 0.42 + Math.min(t, 5) * 0.05,
      R = 250;
    c.set(SB.b.x - Math.sin(a) * R, SB.b.y - 4, SB.b.z - Math.cos(a) * R);
    t3.copy(SB.K.p);
    if (t > 4.6) t3.lerp(SB.b, 0.25);
  }
  c.y = Math.max(c.y, ground(c.x, c.z) + 12);
  c.x += R1(S.shake * 3);
  c.y += R1(S.shake * 3);
  cam.lookAt(t3);
};
/* --- Dövüş başları; ölünce de buradan devam edilir --- */
const sisHazir = (y, z) => {
  filmKapa();
  S.god = false;
  place(true);
  S.p.set(0, y, z);
  S.hp = J.hp;
  S.mr = S.mr2 = 0;
  misFill();
  S.bm = bombMax();
  S.fla = 3;
  SB.vur = 0;
  $('boss').hidden = false;
};
const devBasla = () => {
  catiAc();
  kapiKir(true);
  sisHazir(150, SZ + 640);
  devSil();
  SB.D = devKur(0, SZ - 150, Math.PI);
  scene.add(SB.D.R);
  Object.assign(SB, { ph: 'dev', uzak: 980, m1: 0, m2: 0 });
  devPoz(SB.D, 0);
  devFoe();
  say('Önce dört bacağını kır!', 3);
  kartGoster(['celikdev']);
};
const gozBasla = () => {
  catiAc();
  kapiKir(true);
  duvarYik();
  olumSil();
  sisHazir(210, SZ + 640);
  gozSil();
  const K = (SB.K = gozYap());
  K.p.set(0, 180, SZ - 150);
  K.yaw = Math.PI;
  scene.add(K.m);
  Object.assign(SB, { ph: 'goz', uzak: 950, kiz: 0, ip: 0, kv: null });
  SB.g = { st: 'bekle', t: 3.4, t0: 3.4, yon: V(0, 0, 1), n: 0 };
  gozPoz(K, 0);
  gozFoe();
  say('Can ve füzeler yenilendi. Gözü açılınca vur!', 3.2);
  kartGoster(['kizilgoz']);
};
const kacBitti = () => {
  filmKapa();
  gozSil();
  place(true);
  S.p.set(0, 200, SZ + 500);
  S.yaw = Math.PI;
  SB.ph = 'son';
  SB.uzak = 1250;
};
/* --- Görev akışı --- */
const sisBar = () => {
  const l = foes.filter(f => f.mh),
    top = SB.ph === 'dev' ? DEVC.bacak * 4 + DEVC.cek : GOZC.goz + GOZC.silah * 4;
  $('bosB').style.width = (l.reduce((a, f) => a + Math.max(0, f.hp), 0) / top) * 100 + '%';
  if (SB.ph === 'dev') {
    const n = SB.D.l.filter(q => !q.kr).length;
    $('bosN').textContent = 'Çelik Dev: ' + (n ? n + ' bacak' : 'çekirdek');
  } else {
    const n = SB.sil.filter(alive).length;
    $('bosN').textContent = 'Kızıl Göz: ' + (SB.goz.shut ? (n ? n + ' silah' : 'gözü kapalı') : 'GÖZÜ AÇIK');
  }
};
const sisStep = dt => {
  SB.dt = dt;
  if (!S.film) {
    fbAdim(dt);
    if (SB.ph === 'us' || SB.ph === 'ic' || SB.ph === 'dev') fbCarp();
  }
  if (SB.ph === 'us') {
    SB.t += dt;
    if (!S.alert && Math.hypot(S.p.x, S.p.z - SZ) < 780) {
      S.alert = true;
      say('Alarm! Fabrika uyandı', 1.6);
    }
    /* uzakta bir gölge: siste yanıp sönen kızıl ışık ve ayak sesleri */
    const I = isinlar(),
      u = SB.t % 13;
    if (u > 7 && u < 10.5 && SB.t < 60) {
      if (!I.s.parent) {
        scene.add(I.s);
        SB.gx = S.p.x - Math.sin(S.yaw - 0.25) * 1000;
        SB.gz = S.p.z - Math.cos(S.yaw - 0.25) * 1000;
        tone(44, 2.6, 0, 'sine', 0.3);
        if (!SB.gor) say('Sisin içinde bir şey var…', 2.4);
        SB.gor = 1;
      }
      I.s.position.set(SB.gx + (u - 8.7) * 40, Math.max(ground(SB.gx, SB.gz) + 90, 210), SB.gz);
      I.s.scale.setScalar(190);
      I.s.material.opacity = Math.sin(((u - 7) / 3.5) * Math.PI) * 0.8;
    } else if (I.s.parent) scene.remove(I.s);
    yavruStep(dt);
    if (!disKalan() && !S.dead) {
      S.god = true;
      if ((SB.bek = (SB.bek || 0) + dt) > 1.6) catiFilm();
    }
  } else if (SB.ph === 'ic') {
    yavruStep(dt);
    if (!tgs.some(alive) && !S.dead) {
      S.god = true;
      if ((SB.bek += dt) > 2.4) devFilm();
    }
  } else if (SB.ph === 'dev' || SB.ph === 'goz') sisBar();
  else if (SB.ph === 'olecek') devOlum();
  else if (SB.ph === 'kacacak') kacFilm();
  olumStep(dt);
  if (S.mode === 'fly' && !S.film) starStep(dt);
};
MIS.sis = {
  n: 'BOSS: Sisin İçindeki',
  max: 1,
  pass: 1,
  first: 450000,
  again: 150000,
  third: 0,
  g: ['Yıldız: SİSİN İÇİNDEKİNİ YEN'],
  h: 'Karlı dağlarda gizli bir robot fabrikası:',
  e: [
    'Önce fabrikayı dışarıdan parçala: duvarlar, bacalar, jeneratörler',
    'Duvarı yıkınca içeriye de ateş edebilirsin: Yavru Devler, fırınlar, çekirdek',
    'Çelik Dev: dört ayaklı dev makine',
    'Ve sisin içinde… başka bir şey',
    'İlk duvarı yıktıktan sonra ölürsen kaldığın yerden devam edersin',
  ],
  world: sisW,
  kart: ['aa', 'sam', 'yavru', 'fcek', 'celikdev', 'kizilgoz'],
  kn: 2,
  start: () => {
    SB = { ph: 'us', t: 0, dt: 0, uzak: 1050, vur: 0 };
    fbKur();
    fbDis();
    icHedef();
    S.p.set(0, 170, -520);
    snap = true;
    say('Fabrikayı parçala. Sise dikkat', 3);
  },
  step: sisStep,
  film: sisFilm,
  cam: sisCam,
  skip: () => {
    if (SB.t < 1.5) return;
    if (SB.ph === 'film0') icBasla();
    else if (SB.ph === 'film1') devBasla();
    else if (SB.ph === 'film2') gozBasla();
    else if (SB.t > 4) kacBitti();
  },
  retry: () => {
    if (SB.ph === 'us') return disDevam();
    if (SB.ph === 'ic') {
      clearShots();
      icBasla();
      S.hp = J.hp;
      return true;
    }
    if (SB.ph !== 'dev' && SB.ph !== 'goz') return false;
    sisTemizle();
    clearShots();
    if (SB.ph === 'dev') devBasla();
    else gozBasla();
    return true;
  },
  /* sinematik öncesi ve sonrası çarpışma öldürmez */
  rescue: () => {
    if (!S.god) return false;
    S.p.y = Math.max(ground(S.p.x, S.p.z), 0) + 60;
    S.pit = 0.2;
    return true;
  },
  count: () => (SB.ph === 'son' ? 1 : 0),
  starTxt: () => 'Bu iş burada bitmedi…',
  engel: (x, y, z) => fbEngel(x, y, z),
  dam: (x, z) => fbCati(x, z),
  left: () => (SB.ph === 'us' ? disKalan() : tgs.filter(alive).length),
  clear: () => {
    sisTemizle();
    devSil();
    gozSil();
    fbSil();
    SB = null;
    $('boss').hidden = true;
  },
  goal: () =>
    ({
      us: `Fabrika: kalan ${enemyLeft()}`,
      ic: `Fabrikanın içi: kalan ${enemyLeft()}`,
      dev: 'Çelik Dev',
      goz: 'Kızıl Göz',
    })[SB.ph] || 'Sisin içinde kayboldu',
  result: () => (S.stars ? "Kızıl Göz'ü kaçırdın. Geri dönecek…" : `${S.hits} hedef, ${S.men} asker vurdun.`),
  hurt: 0.4,
  reload: 1.8,
  aaDmg: 2,
  foeMis: true,
};
