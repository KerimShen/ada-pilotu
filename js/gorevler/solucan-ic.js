/* Solucanın içi: dişli koridorlar, kapaklar, robotlar, mide ve kalp odası. */
/* Yer s ile ölçülür: 0 ağız, büyüdükçe derin. Dünyada z = SIZ - s. */
const SIZ = 12000,
  SIL = 5700 /* toplam boy */,
  SIO = [
    /* geniş odalar: başı, sonu, yarıçapı. Sonlarında kapak var */
    [900, 1750, 370],
    [2630, 3640, 410],
    [4470, 6050, 472],
  ],
  SIR = 200 /* koridor yarıçapı */,
  SIK = 5090; /* kalbin yeri */
const siR = s => {
  let r = SIR;
  for (const [a, b, R] of SIO) r += (R - SIR) * adim(s, a, a + 260) * (1 - adim(s, b - 240, b - 8));
  return r;
};
const siX = s => (200 * Math.sin(s * 0.0015) + 70 * Math.sin(s * 0.0035)) * adim(s, 0, 420) * (1 - adim(s, 4270, 4620)),
  siYk = s => 540 + (45 * Math.sin(s * 0.0022) + 18 * Math.sin(s * 0.005)) * (1 - adim(s, 4270, 4620));
const siS = z => SIZ - z;
const siP = (s, out = V()) => out.set(siX(s), siYk(s), SIZ - s);
/* içerideki arazi: borunun alt yarısı */
const siY = (x, z) => {
  const s = clamp(siS(z), 0, SIL),
    r = siR(s),
    d = Math.abs(x - siX(s)),
    y = siYk(s);
  return d < r ? y - Math.sqrt(r * r - d * d) : y;
};
const KAPK = [1750, 3640] /* kapaklar */,
  MIDY = 0.5; /* asidin yüksekliği: merkezin altında yarıçapın bu kadarı */
/* engeller: çark döner, pres açılıp kapanır */
const SIE = [
  { s: 460, tip: 'cark', w: 0.55 },
  { s: 730, tip: 'cark', w: -0.7 },
  { s: 2030, tip: 'pres', w: 1.15 },
  { s: 2250, tip: 'pres', w: 1.35, f: 2 },
  { s: 2490, tip: 'cark', w: 0.85 },
  { s: 3860, tip: 'cark', w: -0.95 },
  { s: 4060, tip: 'pres', w: 1.5 },
  { s: 4260, tip: 'cark', w: 0.8 },
];
/* pres aralığının yarısı */
const siAra = e => 66 + 126 * (0.5 + 0.5 * Math.sin(S.t * e.w + (e.f || 0)));
const siEng = (x, y, z) => {
  const s = siS(z);
  if (s < 0 || s > SIL) return true;
  const r = siR(s);
  if (Math.hypot(x - siX(s), y - siYk(s)) > r) return true;
  if (SO && SO.kap) for (let q = 0; q < 2; q++) if (SO.kap[q].a < 0.05 && Math.abs(s - KAPK[q]) < 5) return true;
  return false;
};

/* --- Geometri --- */
/* iç yüzey: halkalar arası paneller, yüzü içeri dönük */
const siBoruG = () => {
  const P = [],
    C = [],
    k = new T.Color(),
    n = 28,
    p = (s, a) => {
      const r = siR(s) + (a % 2 ? 0 : 1.6);
      return [siX(s) + Math.cos((a / n) * 6.283) * r, siYk(s) + Math.sin((a / n) * 6.283) * r, SIZ - s];
    };
  const D = 38;
  for (let s = 0, i = 0; s < SIL; s += D, i++)
    for (let a = 0; a < n; a++) {
      const A = p(s, a),
        B2 = p(s, (a + 1) % n),
        c = p(s + D, (a + 1) % n),
        d = p(s + D, a);
      P.push(...A, ...B2, ...d, ...B2, ...c, ...d);
      const kalp = s > 4470,
        mide = s > 2630 && s < 3640;
      k.setHex(
        (i % 4 === 0
          ? [0x2a2321, 0x231c1a]
          : kalp
            ? [0x5a2a22, 0x4a231d]
            : mide
              ? [0x4a4a34, 0x3d3f2e]
              : [0x574a40, 0x483c35])[(a + i) % 2],
      ).multiplyScalar(0.85 + rnd(i, a, 91) * 0.3);
      for (let r = 0; r < 6; r++) C.push(k.r, k.g, k.b);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};
/* duvardaki yer: a açı, k yarıçap oranı; aşağısı merkezden dışarı bakar */
const siDuvM = (s, a, k = 1) => {
  const r = siR(s) * k;
  return M(siX(s) + Math.cos(a) * r, siYk(s) + Math.sin(a) * r, SIZ - s, 0, 0, a + Math.PI / 2);
};
const siDetG = () => {
  const P = [];
  /* boydan boya borular */
  for (const [a, w, c] of [
    [0.35, 8, 0x7a4a2c],
    [0.52, 5, 0x8c3a2a],
    [2.7, 8.6, 0x5f6a70],
    [2.52, 4.6, 0x7a4a2c],
    [1.35, 6, 0x39322e],
    [3.9, 6.5, 0x8c3a2a],
    [5.5, 7.2, 0x5f6a70],
  ])
    for (let s = 20; s < SIL - 60; s += 60) {
      const f = q => {
          const r = siR(q) - w - 1.5;
          return V(siX(q) + Math.cos(a) * r, siYk(q) + Math.sin(a) * r, SIZ - q);
        },
        A = f(s),
        b = f(s + 60),
        d = b.clone().sub(A),
        L = d.length(),
        m = new T.Matrix4().compose(
          A.add(b).multiplyScalar(0.5),
          new T.Quaternion().setFromUnitVectors(UP, d.normalize()),
          V(1, 1, 1),
        );
      P.push([new T.CylinderGeometry(w, w, L + 1, 6, 1, true), c, m]);
      if (s % 240 === 20) P.push([cyl(w + 1.6, w + 1.6, 6, 6), 0x211d1b, m]);
    }
  /* duvarda makineler: kutular, dişliler, havalandırmalar */
  for (let q = 0; q < 260; q++) {
    const s = 60 + rnd(q, 1, 92) * (SIL - 120),
      a = rnd(q, 2, 92) * 6.283,
      D = siDuvM(s, a),
      b = 11 + rnd(q, 3, 92) * 26;
    if (KAPK.some(k => Math.abs(s - k) < 30)) continue;
    if (q % 4 === 0)
      P.push(
        [cyl(b, b, 5, 10), 0x6b5442, D.clone().multiply(M(0, 3))],
        ...[0, 1, 2, 3, 4].map(i => [
          box(b * 0.36, 5, b * 2.3),
          0x6b5442,
          D.clone().multiply(M(0, 3, 0, 0, i * 0.628)),
        ]),
        [cyl(b * 0.4, b * 0.4, 9, 8), 0x211d1b, D.clone().multiply(M(0, 4))],
      );
    else
      P.push(
        [box(b * 1.5, 8, b), q % 3 ? 0x39322e : 0x6b5442, D.clone().multiply(M(0, 3))],
        [box(b * 1.1, 10, b * 0.3), 0x211d1b, D.clone().multiply(M(0, 3))],
      );
  }
  return merge(P);
};
/* parlak şeritler: yolu gösterir */
const siIsikG = () => {
  const P = [];
  for (let s = 40; s < SIL; s += 74)
    for (const a of [0.9, 2.24, 4.0, 5.42]) {
      const kalp = s > 4470,
        mide = s > 2630 && s < 3640;
      P.push([
        box(5.5, 2.4, 40),
        kalp ? 0xff3020 : mide ? 0xb8e03a : a < 3 ? 0xffb050 : 0xff6a24,
        siDuvM(s, a).multiply(M(0, 1.8)),
      ]);
    }
  return merge(P);
};
const siCarkG = merge([
    [new T.TorusGeometry(1, 0.045, 5, 26), 0x211d1b, M()],
    [new T.TorusGeometry(0.31, 0.03, 5, 16), 0xe0a020, M()],
    ...[0, 1, 2].flatMap(q => {
      const D = M(0, 0, 0, 0, 0, q * 2.094);
      return [
        [box(0.15, 0.7, 0.07), 0x5f6a70, D.clone().multiply(M(0, 0.65))],
        [box(0.17, 0.12, 0.08), 0xd3301f, D.clone().multiply(M(0, 0.42))],
        [box(0.17, 0.12, 0.08), 0xd3301f, D.clone().multiply(M(0, 0.72))],
        ...[0.4, 0.55, 0.7, 0.85].map(y => [
          new T.ConeGeometry(0.035, 0.1, 4),
          0xe8dcc4,
          D.clone().multiply(M(0.1, y, 0, 0, 0, -Math.PI / 2)),
        ]),
      ];
    }),
  ]),
  siPresG = merge([
    [box(230, 120, 22), 0x4a4038, M(0, 60)],
    [box(230, 7, 26), 0xe0a020, M(0, 3.5)],
    ...Array.from({ length: 11 }, (_, q) => [new T.ConeGeometry(8, 16, 4), 0x5f6a70, M(-100 + q * 20, -6, 0, Math.PI)]),
    ...Array.from({ length: 6 }, (_, q) => [box(17, 7.4, 26.4), 0x211d1b, M(-95 + q * 38, 3.5)]),
  ]);
/* kapağın dilimi: merkeze sivrilen levha, +X yönünde */
const siDilG = (() => {
  const s = new T.Shape();
  s.moveTo(0, 0);
  for (let q = 0; q <= 4; q++) {
    const a = -Math.PI / 8 + (q * Math.PI) / 16;
    s.lineTo(Math.cos(a) * 124, Math.sin(a) * 124);
  }
  const e = new T.ExtrudeGeometry(s, { depth: 8, bevelEnabled: false }).translate(0, 0, -4);
  return merge([
    [e, 0x5f544a, M()],
    [box(66, 7, 12), 0xe0a020, M(62, 0, 0)],
    [box(9, 40, 12), 0x211d1b, M(92, 0, 0)],
    [cyl(5, 5, 13, 8).rotateX(Math.PI / 2), 0xd3301f, M(26, 0, 0)],
  ]);
})();
/* kilit kutusu ve duvar tareti */
const siKilG = merge([
    [cyl(13, 15, 9, 8), 0x39322e, M(0, 4)],
    [new T.TorusGeometry(11, 2.2, 5, 12).rotateX(Math.PI / 2), 0xe0a020, M(0, 10)],
    ...[0, 1, 2, 3].map(q => [box(3, 12, 3), 0x6b5442, M(Math.cos(q * 1.57) * 13, 7, Math.sin(q * 1.57) * 13)]),
  ]),
  siKilIsG = ball(8, 12, 8).translate(0, 12, 0),
  siTarG = merge([
    [ball(6, 10, 7), 0x39322e, M()],
    [box(9, 5, 9), 0x6b5442, M(0, 1.5, 1)],
    ...[-2.2, 2.2].map(x => [cyl(0.9, 1.1, 13, 7).rotateX(Math.PI / 2), 0x5f6a70, M(x, 0, -9)]),
    [box(5, 1.6, 1), KOR, M(0, 2.6, -5.2)],
  ]);
/* --- Kalp --- */
const siKalpG = merge([
  [ball(30, 14, 10), 0x6e2018, M(-13, 9, 0, 0, 0, 0.35, 1, 1.12, 0.95)],
  [ball(28, 14, 10), 0x7d261c, M(15, 9, 0, 0, 0, -0.35, 1, 1.1, 0.95)],
  [new T.ConeGeometry(33, 58, 12), 0x5a1a14, M(0, -26, 0, Math.PI)],
  /* kaburga gibi çelik kafes */
  ...[0, 1, 2, 3].map(q => [
    new T.TorusGeometry(47, 2.4, 5, 20),
    0x39322e,
    M(0, 0, 0, 0, (q * Math.PI) / 4, 0, 1, 1.12, 1),
  ]),
  [new T.TorusGeometry(46, 3, 5, 20).rotateX(Math.PI / 2), 0xe0a020, M(0, 4)],
  ...[-14, 14].map(x => [cyl(8, 10, 34, 8), 0x8c3a2a, M(x, 48, 0, 0, 0, x * -0.015)]),
]);
const siKalpIsG = merge([
  ...[0, 1, 2, 3, 4, 5].map(q => [box(3, 34, 3), 0xffa040, M(0, 0, 0, 0, q * 1.047).multiply(M(0, 6, 30.5, 0.12))]),
  [ball(13, 12, 8), 0xffc060, M(0, 6, 27)],
  [ball(13, 12, 8), 0xffc060, M(0, 6, -27)],
]);
const siDamG = merge([
  [cyl(7, 7, 1, 8), 0x8c2a20, M(0, 0.5)],
  ...[0.15, 0.4, 0.65, 0.9].map(y => [cyl(9, 9, 0.05, 8), 0x39322e, M(0, y)]),
]);
const siPomG = merge([
  [cyl(15, 15, 20, 10), 0x4a4038, M()],
  [new T.TorusGeometry(15, 3, 5, 14).rotateX(Math.PI / 2), 0xe0a020, M(0, 8)],
  [new T.TorusGeometry(15, 3, 5, 14).rotateX(Math.PI / 2), 0xe0a020, M(0, -8)],
]);
const siPomIsG = cyl(15.6, 15.6, 7, 10);
const kalpMesh = () => {
  const m = new T.Mesh(siKalpG, matF);
  m.is = new T.Mesh(siKalpIsG, parlak);
  m.add(m.is);
  return m;
};
const DAMA = [0.6, 2.54, 3.75, 5.67]; /* damarların açıları */
const siDamYer = (q, k, out = V()) =>
  out.set(siX(SIK) + Math.cos(DAMA[q]) * 472 * k, siYk(SIK) + Math.sin(DAMA[q]) * 472 * k, SIZ - SIK);

const soIcKur = () => {
  const g = new T.Group(),
    own = [siBoruG(), siDetG(), siIsikG()];
  g.add(new T.Mesh(own[0], matF), new T.Mesh(own[1], matF), new T.Mesh(own[2], parlak));
  const ek = (G, mat) => {
    const m = new T.Mesh(G, mat);
    g.add(m);
    return m;
  };
  /* iki uç: ağız tarafı ve kuyruk tarafı */
  const agM = new T.MeshBasicMaterial({ color: 0x1a0d0a, fog: false }),
    agiz = ek(new T.CircleGeometry(224, 24), agM);
  agiz.position.copy(siP(4));
  agiz.rotation.y = Math.PI;
  const son = ek(new T.CircleGeometry(500, 24), matF.clone());
  son.material.vertexColors = false;
  son.material.color.setHex(0x3a1c16);
  son.position.copy(siP(SIL - 4));
  const disl = new T.InstancedMesh(new T.ConeGeometry(18, 124, 5), new T.MeshLambertMaterial({ color: 0xe8dcc4 }), 32);
  for (let q = 0; q < 32; q++) {
    const a = (q / 16) * 6.283;
    disl.setMatrixAt(q, siDuvM(q < 16 ? 40 : 84, a + (q < 16 ? 0 : 0.2), 0.86));
  }
  disl.frustumCulled = false;
  g.add(disl);
  own.push(agiz.geometry, agM, son.geometry, son.material, disl.geometry, disl.material, disl);
  const en = SIE.map(e => {
    if (e.tip === 'cark') {
      const m = ek(siCarkG, matF);
      m.position.copy(siP(e.s));
      m.scale.set(siR(e.s), siR(e.s), 170);
      return m;
    }
    return [0, 1].map(k => {
      const m = ek(siPresG, matF);
      m.position.copy(siP(e.s));
      m.scale.set(2, 2, 1.5);
      m.rotation.z = k ? Math.PI : 0;
      return m;
    });
  });
  const kap = KAPK.map(s => {
    const G = new T.Group();
    G.position.copy(siP(s));
    G.scale.set(2, 2, 1.3);
    G.d = Array.from({ length: 8 }, (_, q) => {
      const m = new T.Mesh(siDilG, matF);
      m.rotation.z = (q * Math.PI) / 4;
      G.add(m);
      return m;
    });
    g.add(G);
    return G;
  });
  /* mide: asit ve içinde yüzen yutulmuş üs */
  const asM = new T.MeshBasicMaterial({ color: 0x9ccf2a, transparent: true, opacity: 0.88 }),
    as = ek(new T.PlaneGeometry(800, 940, 1, 1).rotateX(-Math.PI / 2), asM);
  as.position.copy(siP(3130));
  as.position.y = siYk(3130) - 410 * MIDY;
  own.push(asM, as.geometry);
  const yuz = [];
  [TY.hangar.g, TY.fuel.g, TY.hq.g, TY.hangar.g, TY.radar.g, tankG, TY.fuel.g, foeG, TY.hangar.g, tankG].forEach(
    (G, q) => {
      const m = ek(G, matF),
        s = 2790 + q * 74;
      m.position.set(siX(s) + (rnd(q, 1, 93) - 0.5) * 430, as.position.y, SIZ - s);
      m.rotation.set(rnd(q, 2, 93) - 0.5, q * 2, rnd(q, 3, 93) * 0.9 - 0.45);
      m.scale.setScalar(G === tankG || G === foeG ? 2.6 : 1.8);
      m.f = q * 1.7;
      yuz.push(m);
    },
  );
  const kalp = kalpMesh();
  kalp.position.copy(siP(SIK));
  kalp.scale.setScalar(2);
  g.add(kalp);
  const dam = DAMA.map((_, q) => {
    const m = ek(siDamG, matF),
      a = siDamYer(q, 0.17),
      b = siDamYer(q, 1);
    m.position.copy(a);
    m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize());
    m.scale.set(2, a.distanceTo(b), 2);
    return m;
  });
  /* kalbin şok halkası */
  const sokM = new T.MeshBasicMaterial({
      color: 0xff7a3a,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    sok = ek(new T.TorusGeometry(1, 0.035, 6, 48).rotateX(Math.PI / 2), sokM);
  sok.visible = false;
  own.push(sokM, sok.geometry);
  g.visible = false;
  return { g, own, agM, en, kap, as, yuz, kalp, dam, sok };
};
/* her karede: çarklar, presler, kapaklar, asit, kalp atışı */
const siCiz = () => {
  const I = soS.ic;
  SIE.forEach((e, q) => {
    if (e.tip === 'cark') I.en[q].rotation.z = S.t * e.w;
    else {
      const a = siAra(e);
      I.en[q][0].position.y = siYk(e.s) + a;
      I.en[q][1].position.y = siYk(e.s) - a;
    }
  });
  I.kap.forEach((G, q) => {
    const a = SO.kap[q].a;
    G.visible = a < 0.98;
    G.d.forEach((m, i) => {
      const w = (i * Math.PI) / 4;
      m.position.set(Math.cos(w) * a * 104, Math.sin(w) * a * 104, i % 2 ? 2 : -2);
    });
  });
  I.as.material.color.setHSL(0.21, 0.72, 0.4 + 0.04 * Math.sin(S.t * 2));
  for (const m of I.yuz) {
    m.position.y = I.as.position.y - 3 + Math.sin(S.t * 0.8 + m.f) * 3;
    m.rotation.y += 0.0008;
  }
  const v = SO.vur || 0;
  I.kalp.scale.setScalar(2 + 0.18 * Math.pow(Math.max(0, Math.sin(S.t * (3 + v * 4))), 6) + v * 0.06);
  const u = siS(S.p.z);
  if (u > 2600 && u < 3680 && Math.random() < 0.35) {
    const s = 2760 + Math.random() * 760;
    puff(siX(s) + R1(520), I.as.position.y + 2, SIZ - s, 0xc8f050, 6, 1.4, 0, 16, 0, 5, 0, 0.5);
  }
};

/* --- İçerideki robotlar --- */
const soRob = (tur, s, i, s1, s2, kac) => {
  const m = ucMesh(tur ? roktG : taraG);
  m.scale.setScalar(tur ? 6 : 5.4);
  m.rotation.order = 'YXZ';
  scene.add(m);
  const a = i * 2.1;
  siP(s, t3);
  return sisFoe({
    n: tur ? 'Roketçi robot' : 'Taramalı robot',
    rob: true,
    tur,
    m,
    p: V(t3.x + Math.cos(a) * 85, t3.y + Math.sin(a) * 65, t3.z),
    hp: tur ? 100 : 62,
    r: tur ? 10 : 9,
    pt: tur ? 260 : 200,
    k: 1.2,
    ai: soRobAi,
    fall: null,
    onDie: () => {
      /* düşen robot biraz tamir parçası bırakır */
      S.hp = Math.min(J.hp, S.hp + J.hp * 0.05);
    },
    i,
    s1,
    s2,
    kac,
    a,
    uz: 190,
    tm: 0,
    mt: 3 + i,
    ds: 1,
  });
};
const siH = V(),
  siV = V();
const soRobAi = (f, dt) => {
  const Ss = siS(S.p.z);
  if ((f.tm -= dt) < 0) {
    /* yeni yer: yönü ancak şimdi yenilenir, dönen oyuncu nişan alabilir */
    f.tm = 2.6 + Math.random() * 3;
    f.a += (Math.random() < 0.5 ? 1 : -1) * (0.8 + Math.random() * 1.2);
    f.kr = 0.25 + Math.random() * 0.45;
    f.ds = fwd.z < 0 ? 1 : -1;
    f.uz = f.kac
      ? Math.random() < 0.6
        ? -(110 + Math.random() * 120)
        : 60 + Math.random() * 50
      : (f.tur ? 260 : 170) + R1(60);
  }
  const s = clamp(f.kac ? Ss + f.uz : Ss + f.ds * f.uz, f.s1, f.s2),
    R = siR(s) * f.kr;
  siP(s, siH);
  siH.x += Math.cos(f.a) * R;
  siH.y += Math.sin(f.a) * R * 0.85 + Math.sin(S.t * 1.4 + f.i) * 6;
  siV.copy(siH).sub(f.p);
  const d = siV.length() || 1,
    hiz = Math.min(d * 1.3, f.kac ? 300 : f.tur ? 95 : 120);
  f.vel.lerp(siV.multiplyScalar(hiz / d), Math.min(1, dt * (f.kac ? 4 : 2.6)));
  f.p.addScaledVector(f.vel, dt);
  /* duvara girmez */
  const fs = clamp(siS(f.p.z), 20, SIL - 20),
    dx = f.p.x - siX(fs),
    dy = f.p.y - siYk(fs),
    r = Math.hypot(dx, dy),
    L = siR(fs) - 13;
  if (r > L) {
    f.p.x = siX(fs) + (dx / r) * L;
    f.p.y = siYk(fs) + (dy / r) * L;
  }
  f.v = f.vel.length();
  tmp.copy(S.p).sub(f.p);
  const uz = tmp.length(),
    e = wrap(Math.atan2(-tmp.x, -tmp.z) - f.yaw);
  f.yaw += clamp(e * 6, -5, 5) * dt;
  const sn = Math.sin(f.yaw),
    cs = Math.cos(f.yaw);
  f.pit = lerp(f.pit, clamp((f.vel.x * sn + f.vel.z * cs) * 0.01, -0.9, 0.5), Math.min(1, dt * 4));
  f.bank = lerp(f.bank, clamp(-(f.vel.x * cs - f.vel.z * sn) * 0.008, -0.6, 0.6), Math.min(1, dt * 4));
  for (const a of f.m.children) a.scale.set(1, 0.6 + f.v * 0.01 + Math.random() * 0.4, 1);
  if (S.dead || Math.abs(e) > 0.5) return;
  const kol = V(0.56, 1.45, -1.4).applyEuler(f.m.rotation).multiplyScalar(f.m.scale.x).add(f.p);
  if (!f.tur) burstFire(f, dt, { R: 460, n: 8, rel: f.kac ? 1.5 : 1.9, sp: 370, spr: 0.055, dmg: f.kac ? 3 : 4 }, kol);
  else if ((f.mt -= dt) <= 0) {
    if (uz < 560 && uz > 90 && gordu(f) && missiles.filter(m => m.tg === S).length < 2) {
      f.mt = 8 + Math.random() * 4;
      launch(kol, tmp.copy(S.p).sub(kol), false, S, { sp0: 60, ms: 125, mt: 1, md: 30, blast: 8, l: 6 });
      noise(0.6, 800, 0.14);
    } else f.mt = 0.7;
  }
  if (uz < 9) {
    hit(f, 999);
    soYara(16, 'Robota çarptın');
  }
};
const soTaret = (s, a) => {
  const m = new T.Mesh(siTarG, matF),
    D = siDuvM(s, a, 0.93);
  m.scale.setScalar(2.2);
  scene.add(m);
  return sisFoe({
    n: 'İç taret',
    verb: ' patladı +',
    m,
    p: V().setFromMatrixPosition(D),
    hp: 70,
    r: 16,
    pt: 120,
    k: 1.2,
    s1: s - 500,
    tar: true,
    fall: f => {
      scene.remove(f.m);
      f.gone = 1;
    },
    ai: (f, dt) => {
      tmp.copy(S.p).sub(f.p);
      f.yaw = Math.atan2(-tmp.x, -tmp.z);
      f.pit = Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z));
      f.m.rotation.order = 'YXZ';
      if (!S.dead) burstFire(f, dt, { R: 520, n: 5, rel: 2.4, sp: 340, spr: 0.05, dmg: 4 }, f.p);
    },
  });
};
const soKilit = (q, i) => {
  const s = KAPK[q] - [300, 520, 400][i],
    a = [0.5, 2.64, 4.71][i],
    m = new T.Object3D(),
    c = new T.Mesh(siKilG, matF),
    p = V();
  c.is = new T.Mesh(siKilIsG, new T.MeshBasicMaterial({ color: 0xffb040 }));
  c.add(c.is);
  /* mide odasında alttaki kilit asidin altında kalmasın diye tavana alınır */
  siDuvM(s, q && i === 2 ? 1.571 : a, 0.97).decompose(c.position, c.quaternion, c.scale);
  c.scale.setScalar(2.2);
  p.set(0, 25, 0).applyQuaternion(c.quaternion).add(c.position);
  c.position.sub(p);
  m.add(c);
  scene.add(m);
  return sisFoe({
    n: 'Kapak kilidi',
    verb: ' kırıldı +',
    kil: 1,
    m,
    p,
    hp: 150,
    r: 27,
    pt: 250,
    k: 1.5,
    main: true,
    fall: f => {
      scene.remove(f.m);
      c.is.material.dispose();
      f.gone = 1;
    },
    ai: f => c.is.material.color.setHex(f.fl > 0 ? 0xffffff : Math.sin(S.t * 5) > 0 ? 0xffb040 : 0xff5a20),
    onDie: () => (SO.kilit[q][i] = 0),
  });
};
