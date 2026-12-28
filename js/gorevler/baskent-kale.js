/* Başkent Baskını: beton kale, kalkan, top kuleleri, muhafız dronları ve şehrin yıkılışı. */
/* kare kesitli kesik piramit: alt en/boy, üst en/boy, yükseklik; taban y 0 */
const baKesG = (a, b, c, d, h) => {
  const g = box(1, h, 1).toNonIndexed(),
    p = g.attributes.position;
  for (let q = 0; q < p.count; q++) {
    const u = p.getY(q) > 0;
    p.setXYZ(q, p.getX(q) * (u ? c : a), p.getY(q) + h / 2, p.getZ(q) * (u ? d : b));
  }
  g.computeVertexNormals();
  return g;
};
const BET = 0x7d8189,
  BET2 = 0x5f636c,
  CELIK = 0x353a43;
/* çark arması: önü +Z */
const baArma = (x, y, z, r) => [
  [cyl(r, r, 2, 18), CELIK, M(x, y, z, Math.PI / 2)],
  [cyl(r * 0.62, r * 0.62, 2.6, 18), BAKIR, M(x, y, z, Math.PI / 2)],
  [box(r * 0.3, r * 0.9, 3), 0xd8cfb8, M(x, y, z)],
  ...[0, 1, 2, 3, 4, 5, 6, 7].map(q => [
    box(r * 0.36, r * 0.4, 2),
    CELIK,
    M(x + Math.sin(q * 0.785) * r * 1.1, y + Math.cos(q * 0.785) * r * 1.1, z, 0, 0, -q * 0.785),
  ]),
];
/* kalenin gövdesi: taban y 0 */
const baKaleG = merge([
  [baKesG(280, 216, 238, 178, 17), BET2, M()],
  [box(240, 3, 180), CELIK, M(0, 17)],
  [baKesG(182, 126, 156, 104, 46), BET, M(0, 17)],
  [box(160, 5, 108), CELIK, M(0, 64)],
  /* payandalar ve mazgallar */
  ...[-3, -2, -1, 1, 2, 3].flatMap(q => [
    [baKesG(11, 16, 8, 6, 50), BET2, M(q * 23, 15, 60)],
    [baKesG(11, 16, 8, 6, 50), BET2, M(q * 23, 15, -60, 0, Math.PI)],
  ]),
  ...[-1, 1].flatMap(s => [
    [box(140, 3.4, 2), 0xff5a2a, M(0, 54, s * 55.5)],
    [box(2, 3.4, 90), 0xff5a2a, M(s * 81, 54)],
    [box(3, 26, 70), CELIK, M(s * 87, 34)],
  ]),
  /* çelik kapı */
  [box(40, 36, 8), CELIK, M(0, 33, 62)],
  [box(3, 34, 9), 0xe0a020, M(-17, 33, 62.6)],
  [box(3, 34, 9), 0xe0a020, M(17, 33, 62.6)],
  [box(1.6, 34, 9), 0x14161a, M(0, 33, 62.6)],
  ...baArma(0, 60, 63, 9),
  ...[-1, 1].flatMap(s => [
    [box(17, 40, 1), BAKIR, M(s * 57, 40, 68)],
    ...baArma(s * 57, 44, 68.6, 5),
    /* rampalar */
    [box(30, 2, 50), BET2, M(s * 34, 8, 110, 0.34)],
  ]),
  /* dört köşede kare burç */
  ...[-1, 1].flatMap(s =>
    [-1, 1].flatMap(t => [
      [baKesG(38, 38, 28, 28, 46), BET, M(s * 100, 0, t * 66)],
      [box(34, 6, 34), CELIK, M(s * 100, 47, t * 66)],
      ...[-1, 1].flatMap(u => [
        [box(7, 6, 7), BET2, M(s * 100 + u * 13, 53, t * 66 - 13)],
        [box(7, 6, 7), BET2, M(s * 100 + u * 13, 53, t * 66 + 13)],
      ]),
      [cyl(6, 7, 8, 8), CELIK, M(s * 100, 53, t * 66)],
      ...[-2, 2].map(u => [cyl(1.1, 1.1, 24, 6), 0x20242a, M(s * 100 + u, 60, t * 74, t * 1.1)]),
    ]),
  ),
]);
/* çatıdaki komuta kulesi: taban y 0, boyu 104 */
const baKomG = merge([
  [baKesG(70, 66, 50, 48, 58), BET, M()],
  ...[-1, 1].flatMap(s => [
    [baKesG(9, 74, 6, 54, 62), BET2, M(s * 24, 0)],
    [box(3, 40, 2), 0xff5a2a, M(s * 9, 32, 30)],
  ]),
  [box(76, 5, 72), CELIK, M(0, 60)],
  [box(70, 13, 66), BET, M(0, 69)],
  [box(71, 4, 67), 0xff5a2a, M(0, 70)],
  [box(78, 5, 74), CELIK, M(0, 78)],
  [box(38, 10, 34), BET2, M(0, 85)],
  ...baArma(0, 47, 30, 9),
  [new T.SphereGeometry(13, 14, 5, 0, 6.283, 0, 1.1), 0xaeb4bc, M(-20, 84, 14, 1.1)],
  [box(3, 22, 3), DARK, M(16, 98)],
  [box(14, 2, 2), DARK, M(16, 104)],
  [box(10, 2, 2), DARK, M(16, 99)],
  [box(3, 14, 3), DARK, M(24, 94, -8)],
  [ball(1.8, 8, 6), 0xff3a1c, M(16, 110)],
]);
Object.assign(TY, {
  /* patlayan mermi atan ağır top; 30 m beton kaide üstünde */
  kaletop: {
    n: 'Kale topu',
    hp: 150,
    r: 15,
    y: 36,
    pt: 200,
    k: 2,
    g: merge([
      [baKesG(30, 30, 20, 20, 29), BET, M()],
      [box(24, 4, 24), CELIK, M(0, 30)],
      [cyl(9, 10, 9, 8), BET2, M(0, 36)],
      [box(12, 9, 14), CELIK, M(0, 40, -1)],
      ...[-3, 3].flatMap(x => [
        [cyl(1.3, 1.7, 24, 8), 0x20242a, M(x, 47, 11, 1)],
        [cyl(2, 2, 4, 8), BAKIR, M(x, 53, 20, 1)],
      ]),
    ]),
  },
  kalkan: {
    n: 'Kalkan üreteci',
    hp: 260,
    r: 16,
    y: 20,
    pt: 350,
    k: 2.6,
    g: merge([
      [baKesG(30, 30, 24, 24, 8), BET2, M()],
      ...[0, 1, 2, 3].map(q => [
        box(3, 30, 6),
        CELIK,
        M(Math.sin(q * 1.571) * 10, 21, Math.cos(q * 1.571) * 10, 0, q * 1.571),
      ]),
      ...[13, 20, 27].map(y => [new T.TorusGeometry(8.5, 1.3, 5, 14).rotateX(Math.PI / 2), 0xe0a020, M(0, y)]),
      [ball(6.4, 12, 9), 0xffb050, M(0, 36)],
      [cyl(3, 4, 28, 8), 0xff8a3a, M(0, 20)],
    ]),
  },
  komuta: { n: 'Komuta kulesi', hp: 1100, r: 40, y: 112, pt: 1500, k: 4, g: baKomG, main: true },
});
/* düşmanın kendi yaptığı muhafız dron: 1 birim = 1 m, önü -Z */
const baDrG = merge([
  [box(3, 1.6, 6), 0x5b6340, M(0, 0)],
  [box(2, 1.2, 3), 0x474d33, M(0, 1.1, 0.4)],
  [cyl(0.7, 0.7, 0.8, 8), 0xff5a2a, M(0, 0, -3.1, Math.PI / 2)],
  ...[-1, 1].flatMap(s => [
    [box(6, 0.5, 1.2), 0x474d33, M(s * 3.6, 0.4, -1.8, 0, s * 0.35)],
    [box(6, 0.5, 1.2), 0x474d33, M(s * 3.6, 0.4, 1.8, 0, s * -0.35)],
    ...[-3, 3].flatMap(z => [
      [new T.TorusGeometry(1.9, 0.28, 4, 10).rotateX(Math.PI / 2), BAKIR, M(s * 6.4, 0.7, z)],
      [cyl(1.7, 1.7, 0.12, 8), 0x9aa2ad, M(s * 6.4, 0.7, z)],
    ]),
    [cyl(0.25, 0.25, 4, 5), DARK, M(s * 1.1, -1.1, -2.6, Math.PI / 2)],
  ]),
  /* önde kalkan levhası */
  [box(6.4, 3.4, 0.5), 0x8a5a38, M(0, -0.4, -4.2, 0.2)],
]);
/* çatlak göz: 15. görevden kalan iz, uzaktan da seçilir */
const baCatG = (() => {
  const P = [],
    yol = L => {
      for (let q = 1; q < L.length; q++) {
        const [a, b] = L[q - 1],
          [c, d] = L[q],
          x = (a + c) / 2,
          y = (b + d) / 2,
          z = -Math.sqrt(Math.max(0, 430 - x * x - y * y)) - 0.9,
          w = 1.9 * (1 - q / (L.length + 1));
        P.push(
          [box(w, Math.hypot(c - a, d - b) + 0.6, 1.4), 0x080101, M(x, y, z, 0, 0, -Math.atan2(c - a, d - b))],
          [box(w * 0.3, Math.hypot(c - a, d - b), 1.6), 0xffd9a0, M(x, y, z - 0.1, 0, 0, -Math.atan2(c - a, d - b))],
        );
      }
    };
  yol([
    [-1, 1],
    [3, 6],
    [2, 10],
    [7, 15],
    [8, 18.5],
  ]);
  yol([
    [3, 6],
    [9, 7],
    [12, 11],
    [16, 11],
  ]);
  yol([
    [-1, 1],
    [-6, -2],
    [-7, -7],
    [-12, -10],
    [-13, -15],
  ]);
  yol([
    [-6, -2],
    [-11, 0],
    [-14, 5],
    [-18, 6],
  ]);
  yol([
    [-1, 1],
    [3, -5],
    [2, -9],
    [6, -14],
    [6, -18],
  ]);
  yol([
    [3, -5],
    [9, -6],
    [13, -4],
    [17, -6],
  ]);
  return merge(P);
})();
/* Göz'ü 19. görevdeki haliyle kurar: gözü çatlak, bir göz kapağı ezik */
const baGozYap = () => {
  const K = gozYap(),
    c = new T.Mesh(baCatG, parlak);
  K.ct.visible = true;
  K.e.add(c);
  return K;
};

/* --- Kalkan kubbesi ve ışıldaklar: dünya açılınca kurulur --- */
const baSahneEk = (g, own) => {
  const kub = new T.Group(),
    sg = new T.SphereGeometry(1, 24, 9, 0, 6.2832, 0, 1.571),
    ig = new T.IcosahedronGeometry(1.003, 2),
    sm = new T.MeshBasicMaterial({
      color: 0xff8a3a,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    im = new T.MeshBasicMaterial({
      color: 0xffc080,
      transparent: true,
      opacity: 0.3,
      wireframe: true,
      depthWrite: false,
    });
  kub.add(new T.Mesh(sg, sm), new T.Mesh(ig, im));
  kub.position.set(0, 4, BAZ);
  kub.scale.set(162, 196, 162);
  const cg = new T.ConeGeometry(34, 620, 10, 1, true).rotateX(Math.PI).translate(0, 310, 0),
    cm = new T.MeshBasicMaterial({
      color: 0xffe6b8,
      transparent: true,
      opacity: 0.07,
      depthWrite: false,
      blending: T.AdditiveBlending,
      side: T.DoubleSide,
      fog: false,
    }),
    isk = new T.InstancedMesh(cg, cm, 8);
  isk.frustumCulled = false;
  g.add(kub, isk);
  own.push(sg, ig, sm, im, cg, cm, isk);
  return { kub, im, isk };
};
const baIsildak = () => {
  for (let q = 0; q < 8; q++) {
    const a = (q + 0.5) * 0.7854;
    baS.isk.setMatrixAt(
      q,
      M(
        Math.sin(a) * BASUR,
        62,
        BAZ + Math.cos(a) * BASUR,
        0.75 * Math.sin(S.t * 0.31 + q * 1.7),
        0,
        0.75 * Math.cos(S.t * 0.23 + q * 2.3),
      ),
    );
  }
  baS.isk.instanceMatrix.needsUpdate = true;
  baS.dmn.m.uniforms.t.value = S.t;
  baS.im.opacity = 0.22 + 0.12 * Math.sin(S.t * 3);
};

/* --- Yıkıntı dumanı: her bina çökerken toz patlatır, bir kısmı yanmaya devam eder --- */
/* a: x türü (0 toz, 1 duman, 2 alev), y boy, z faz; t0 çöküş anı, çökmemişse 1e9 */
const baDumanKur = L => {
  const P = [],
    A = [],
    ilk = [];
  for (const b of L) {
    ilk.push(P.length / 3);
    const r = rnd(b[0], b[1], 174),
      nok = (y, t, s) => {
        P.push(b[0] + (rnd(y, b[0], 175) - 0.5) * b[2], y, b[1] + (rnd(y, b[1], 176) - 0.5) * b[3]);
        A.push(t, s, rnd(y, r, 177));
      };
    nok(14 + b[4] * 0.2, 0, 120 + b[4] * 1.1);
    nok(20 + b[4] * 0.4, 0, 95 + b[4]);
    if (r < 0.4) {
      for (let q = 0; q < 3; q++) nok(12 + q, 1, 105 + b[4] * 0.5);
      nok(14, 2, 74);
      nok(20, 2, 52);
    }
  }
  ilk.push(P.length / 3);
  const g = new T.BufferGeometry(),
    t0 = new T.Float32BufferAttribute(new Float32Array(P.length / 3).fill(1e9), 1);
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('a', new T.Float32BufferAttribute(A, 3));
  g.setAttribute('t0', t0);
  const m = new T.ShaderMaterial({
      uniforms: { k: ptU.k, t: { value: 0 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute vec3 a;attribute float t0;uniform float k,t;varying vec4 v;
void main(){float y=t-t0;vec3 p=position;float s=0.;v=vec4(0.);
if(y>0.){if(a.x<.5){float h=min(1.,y/3.4);s=a.y*(.45+1.1*sqrt(h));p.y+=h*26.;v=vec4(mix(vec3(.8,.55,.43),vec3(.42,.26,.22),h),(1.-h)*.85);}
else if(a.x<1.5){float h=fract(t*.13+a.z);s=a.y*(.5+1.5*h);p.y+=h*150.;p.x+=h*h*50.;v=vec4(.16,.09,.09,min(1.,y*.5)*min(1.,h*6.)*(1.-h)*.75);}
else{float f=.7+.3*sin(t*13.+a.z*40.);s=a.y*f;v=vec4(1.,.42+.3*f,.12,.8*min(1.,y));}}
vec4 q=modelViewMatrix*vec4(p,1.);gl_PointSize=clamp(s*k/max(-q.z,1.),0.,420.);gl_Position=projectionMatrix*q;}`,
      fragmentShader:
        'varying vec4 v;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.12,d));}',
    }),
    n = new T.Points(g, m);
  n.frustumCulled = false;
  return { n, g, m, t0, ilk };
};

/* --- Şehrin yıkılışı: wz'nin gerisindeki her şey çöker --- */
/* k[i] yıkım oranı; köşeler farklı düşer, kırık bina kalır */
const baYikKur = (m, L, cat) => {
  const p = m.geometry.attributes.position;
  return { p, y0: p.array.slice(), L, cat, k: new Float32Array(L.length) };
};
const baYikKent = (wz, toz) => {
  const D = baS.dmn;
  let i0 = 0;
  for (const c of baS.kent) {
    let var1 = false;
    const bas = i0;
    i0 += c.L.length;
    c.L.forEach((b, q) => {
      const r = rnd(b[0], b[1], 171),
        k = clamp((wz + 70 - b[1] - r * 120) / 190, 0, 1);
      if (Math.abs(k - c.k[q]) < 0.004 && (k === c.k[q] || (k > 0 && k < 1))) return;
      if (!c.k[q] !== !k) {
        for (let i = D.ilk[bas + q]; i < D.ilk[bas + q + 1]; i++) D.t0.array[i] = k ? S.t + r * 0.4 : 1e9;
        D.t0.needsUpdate = true;
      }
      if (toz && !c.k[q] && k > 0) {
        if (r < 0.35) blast(baVec.set(b[0], 5 + b[4] * 0.5, b[1]), 2);
      }
      c.k[q] = k;
      var1 = true;
      const e = k * k,
        sx = (r - 0.5) * b[4] * 0.5 * e,
        sz = (rnd(b[1], b[0], 172) - 0.2) * b[4] * 0.35 * e,
        A = c.p.array;
      for (let i = q * 90; i < q * 90 + 90; i += 3) {
        if (c.y0[i + 1] < 4.5) continue;
        const u = rnd(Math.sign(c.y0[i] - b[0]) + b[0], Math.sign(c.y0[i + 2] - b[1]) + b[1], 173);
        A[i] = c.y0[i] + sx;
        A[i + 1] = 5 + b[4] * (1 - e * (0.42 + u * 0.54));
        A[i + 2] = c.y0[i + 2] + sz;
      }
      const ci = c.cat.get(b);
      if (ci !== undefined) {
        baS.catI.setMatrixAt(
          ci,
          M(
            b[0] + sx,
            5 + b[4] * (1 - e * 0.84),
            b[1] + sz,
            e * (r - 0.3),
            0,
            e * (r - 0.6),
            b[2] * 2.12,
            9,
            b[3] * 2.12,
          ),
        );
        baS.catI.instanceMatrix.needsUpdate = true;
      }
    });
    if (var1) c.p.needsUpdate = true;
  }
  /* surlar ve kale */
  const cok = (m, z, y, rx, rz) => {
    const k = clamp((wz - z) / 170, 0, 1),
      e = k * k;
    if (toz && m.yk !== k && k > 0 && k < 1) S.shake = Math.max(S.shake, 0.4);
    m.yk = k;
    m.position.y = m.y0 - e * y;
    m.rotation.set(e * rx, 0, e * rz);
  };
  cok(baS.surK, BAZ - BASUR, 34, 0, 0);
  cok(baS.surG, BAZ + BASUR - 120, 34, 0, 0);
  cok(baS.kale, BAZ + 20, 44, 0.09, -0.07);
  if (BA && BA.KU) {
    const m = BA.KU.m;
    m.y0 = 69;
    m.z0 = BAZ;
    cok(m, BAZ + 20, 58, 0.5, 0.2);
  }
};

/* --- Savunma: top kuleleri, kalkan, muhafız dronları --- */
const baFlak = dt => {
  /* toplar sırayla ateş eder */
  BA.fs = (BA.fs || 3) - dt;
  for (const o of tgs)
    if (o.t === 'kaletop' && alive(o) && !S.dead) {
      o.m.rotation.y = Math.atan2(S.p.x - o.p.x, S.p.z - o.p.z);
      if ((o.fk = (o.fk === undefined ? 2 + Math.random() * 5 : o.fk) - dt) > 0) continue;
      const d = o.p.distanceTo(S.p);
      if (BA.fs > 0 || d > 900 * (J.stl || 1) || !gordu(o)) {
        o.fk = 0.5;
        continue;
      }
      BA.fs = 3.2;
      o.fk = 5 + Math.random() * 2;
      noise(0.35, 240, clamp(0.4 - d / 3000, 0.08, 0.35));
      puff(o.p.x, o.p.y + 16, o.p.z, 0xffd080, 9, 0.25, 0, 6, 0, 10, 0, 0.9);
      /* üç mermi, önündeki yola art arda patlar */
      for (let q = 0; q < 3; q++) {
        const s = 1.15 + q * 0.24;
        BA.fk.push({
          t: s,
          p: V()
            .copy(S.p)
            .addScaledVector(fwd, S.v * s)
            .add(t2.set(R1(38), R1(24), R1(38))),
        });
      }
    }
  for (const f of BA.fk)
    if ((f.t -= dt) <= 0) {
      for (let q = 0; q < 6; q++)
        puff(
          f.p.x + R1(7),
          f.p.y + R1(7),
          f.p.z + R1(7),
          q ? 0x25232a : 0xffb040,
          q ? 8 : 12,
          q ? 1.6 : 0.2,
          R1(9),
          R1(9),
          R1(9),
          6,
          0,
          0.75,
        );
      const d = f.p.distanceTo(S.p);
      noise(0.22, 420, clamp(0.35 - d / 900, 0.03, 0.3));
      if (d < 20 && !S.dead) {
        baYara(J.hp * 0.04, 'Kale topu vurdu');
        S.shake = Math.max(S.shake, 0.5);
      }
    }
  BA.fk = BA.fk.filter(f => f.t > 0);
};
const baDron = i => {
  const m = new T.Mesh(baDrG, matF);
  m.scale.setScalar(1.7);
  m.rotation.order = 'YXZ';
  scene.add(m);
  return sisFoe({
    n: 'Muhafız dron',
    dron: 1,
    m,
    i,
    p: V(Math.sin(i * 0.449) * 200, 100, BAZ + Math.cos(i * 0.449) * 200),
    hp: 42,
    r: 8,
    pt: 120,
    k: 0.9,
    fall: null,
    ai: baDronAi,
    hide: 1,
    st: 'hal',
    tm: 2 + i * 0.7,
  });
};
/* halkada döner; yaklaşana sırayla dalar, kaleye giden füzenin önüne atlar */
const baDronAi = (f, dt) => {
  const m = f.fz;
  let hiz = 95;
  if (m) {
    if (m.l <= 0) f.fz = null;
    else {
      baVec.copy(m.p).addScaledVector(m.v || baVe2.set(0, 0, 0), 0.05);
      hiz = 330;
      if (m.p.distanceTo(f.p) < 17) {
        m.l = 0;
        scene.remove(m.m);
        say('Dron füzenin önüne atladı!', 1.2);
        blast(m.p, 1);
        return hit(f, 999);
      }
    }
  } else if (f.st === 'dal') {
    if ((f.tm -= dt) < 0 || S.p.distanceTo(t3.set(0, 100, BAZ)) > 800) {
      f.st = 'hal';
      f.tm = 5 + Math.random() * 4;
    }
    const a = S.yaw + f.yn * (0.35 + 0.25 * Math.sin(S.t * 1.7 + f.i));
    baVec.set(S.p.x - Math.sin(a) * 130, S.p.y + Math.sin(S.t * 2 + f.i) * 18, S.p.z - Math.cos(a) * 130);
    hiz = 118;
  } else {
    const a = f.i * 0.449 + S.t * 0.42 * (f.i % 2 ? 1 : -1),
      r = f.i % 2 ? 196 : 222;
    baVec.set(Math.sin(a) * r, 92 + (f.i % 3) * 32, BAZ + Math.cos(a) * r);
    if ((f.tm -= dt) < 0) {
      f.tm = 1;
      if (!S.dead && f.p.distanceTo(S.p) < 560 && foes.filter(q => q.dron && q.st === 'dal' && alive(q)).length < 3) {
        f.st = 'dal';
        f.tm = 7 + Math.random() * 3;
        f.yn = Math.random() < 0.5 ? 1 : -1;
      }
    }
  }
  if (!f.fz) baVec.y = Math.max(baVec.y, ground(f.p.x + f.vel.x * 0.6, f.p.z + f.vel.z * 0.6) + 16);
  baVe2.copy(baVec).sub(f.p);
  const d = baVe2.length() || 1;
  f.vel.lerp(baVe2.multiplyScalar(Math.min(d * 1.8, hiz) / d), Math.min(1, dt * (f.fz ? 9 : 3)));
  f.p.addScaledVector(f.vel, dt);
  f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 8);
  f.v = f.vel.length();
  tmp.copy(S.p).sub(f.p);
  const uz = tmp.length(),
    e = wrap((f.st === 'dal' ? Math.atan2(-tmp.x, -tmp.z) : Math.atan2(-f.vel.x, -f.vel.z)) - f.yaw);
  f.yaw += clamp(e * 5, -5, 5) * dt;
  f.bank = lerp(f.bank, clamp(e, -0.6, 0.6), Math.min(1, dt * 4));
  if (S.dead) return;
  if (f.st === 'dal' && Math.abs(e) < 0.5)
    burstFire(f, dt, { R: 420, n: 5, rel: 1.6, sp: 360, spr: 0.065, dmg: 3 }, f.p);
  if (uz < 9) {
    hit(f, 999);
    baYara(J.hp * 0.1, 'Drona çarptın');
  }
};
/* kaleye yönelen füzeye en yakın dronu yollar */
const baSiper = dt => {
  BA.sp = (BA.sp || 0) - dt;
  if (BA.sp > 0) return;
  for (const m of missiles) {
    if (!m.own || m.l <= 0 || m.sip || !m.tg || m.tg.t !== 'komuta') continue;
    if (Math.hypot(m.p.x, m.p.z - BAZ) > 480) continue;
    let y = null,
      yd = 260;
    for (const f of foes) {
      if (!f.dron || !alive(f) || f.st !== 'hal' || f.fz) continue;
      const d = f.p.distanceTo(m.p);
      if (d < yd) {
        yd = d;
        y = f;
      }
    }
    if (!y) continue;
    m.sip = 1;
    y.fz = m;
    BA.sp = 1.6;
    return;
  }
};
const baKalkanN = () => tgs.filter(o => o.t === 'kalkan' && alive(o)).length;
