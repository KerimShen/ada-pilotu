/* Büyük Savaş: bizim başkent, önündeki ova ve iki ordunun modelleri. */
/* güney +Z başkent, kuzey -Z robotların geldiği yer, doğu +X deniz */
const SVC = 520 /* şehir merkezi z */,
  SVA = 120 /* blok aralığı */,
  SVON = -760; /* cephenin denge çizgisi */
const svR = (a, b, k) => rnd(a, b, 200 + k);
/* arazi: ova, üç yanda dağ, doğuda kıyı */
const svHam = (x, z) => {
  const d = Math.max(adim(-x, 930, 1650), adim(-z, 2050, 2800), adim(z, 1230, 1850)) * (1 - adim(x, 640, 900)),
    n =
      0.62 +
      0.24 * Math.sin(x * 0.0063 + 1.3) * Math.cos(z * 0.0071) +
      0.16 * Math.sin(x * 0.017 + z * 0.013) +
      0.08 * Math.sin(x * 0.041 - z * 0.037);
  return lerp(5 + d * 330 * Math.max(0.12, n), -10, adim(x, 880, 990));
};
const SVAD = 70,
  SVX0 = -2450,
  SVZ0 = -3150,
  SVNX = 50,
  SVNZ = 78;
let svIz = null;
const svIzKur = () => {
  if (svIz) return;
  svIz = new Float32Array((SVNX + 1) * (SVNZ + 1));
  for (let j = 0; j <= SVNZ; j++)
    for (let i = 0; i <= SVNX; i++) svIz[j * (SVNX + 1) + i] = svHam(SVX0 + i * SVAD, SVZ0 + j * SVAD);
};
/* çizilen üçgenlerle aynı yükseklik */
const svYer = (x, z) => {
  const u = (x - SVX0) / SVAD,
    v = (z - SVZ0) / SVAD;
  if (u < 0 || v < 0 || u >= SVNX || v >= SVNZ) return x > 900 ? -10 : 150;
  const i = u | 0,
    j = v | 0,
    a = u - i,
    b = v - j,
    q = j * (SVNX + 1) + i,
    h0 = svIz[q],
    h1 = svIz[q + 1],
    h2 = svIz[q + SVNX + 1],
    h3 = svIz[q + SVNX + 2];
  return a + b < 1 ? h0 + (h1 - h0) * a + (h2 - h0) * b : h3 + (h2 - h3) * (1 - a) + (h1 - h3) * (1 - b);
};
const svAraziG = () => {
  const P = [],
    C = [],
    c = new T.Color(),
    c2 = new T.Color(),
    nok = (i, j) => [SVX0 + i * SVAD, svIz[j * (SVNX + 1) + i], SVZ0 + j * SVAD];
  for (let j = 0; j < SVNZ; j++)
    for (let i = 0; i < SVNX; i++) {
      const a = nok(i, j),
        b = nok(i + 1, j),
        d = nok(i, j + 1),
        e = nok(i + 1, j + 1);
      for (const u of [
        [a, d, b],
        [b, d, e],
      ]) {
        const y = (a[1] + b[1] + d[1] + e[1]) / 4,
          z = (u[0][2] + u[1][2] + u[2][2]) / 3,
          x = (u[0][0] + u[1][0] + u[2][0]) / 3;
        c.setHex(y < 4 ? 0xcdb489 : y < 30 ? 0x7e8a4c : y < 120 ? 0x6b6a48 : 0x6d6058);
        /* cephe yanmış toprak, şehir beton */
        if (y >= 4 && y < 30) {
          c.lerp(c2.setHex(0x5a4a3a), 0.75 * (1 - adim(Math.abs(z - SVON), 260, 800)));
          if (Math.abs(x) < 660 && Math.abs(z - SVC) < 540) c.setHex(0x8b8a88);
        }
        c.multiplyScalar(0.92 + svR(i, j, 1) * 0.14);
        for (const p of u) {
          P.push(...p);
          C.push(c.r, c.g, c.b);
        }
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.computeVertexNormals();
  return g;
};

/* --- Başkent: 11 x 8 blok, ortası meydan --- */
let svB = null;
const svBl = new Map();
const svBinaKur = () => {
  if (svB) return;
  svB = [];
  for (let i = -5; i <= 5; i++)
    for (let j = -4; j <= 4; j++) {
      if (!i && !j) continue;
      const x = i * SVA,
        z = SVC + j * SVA,
        m = Math.max(0, 1 - Math.hypot(i, j) / 5),
        l = [],
        ek = (x, z, a, b, h) => l.push({ x, z, a, b, H: h, h, k: 0, i: svB.length + l.length });
      if (svR(i, j, 2) < 0.1) continue;
      if (svR(i, j, 3) < 0.3) {
        const h = 34 + svR(i, j, 4) * 30 + m * 70;
        ek(x, z, 32, 32, h * 0.4);
        ek(x + 3, z - 3, 19, 19, h);
      } else
        for (let q = 0; q < 4; q++)
          if (svR(i, j, 5 + q) > 0.12)
            ek(
              x + (q % 2 ? 23 : -23),
              z + (q > 1 ? 23 : -23),
              13 + svR(i, j, 10 + q) * 6,
              13 + svR(i, j, 15 + q) * 6,
              18 + svR(i, j, 20 + q) * 20 + m * (18 + svR(i, j, 25 + q) * 64),
            );
      svB.push(...l);
      svBl.set(i + ',' + j, l);
    }
};
const svBinada = (x, z, pay = 0) => {
  const l = svBl.get(Math.round(x / SVA) + ',' + Math.round((z - SVC) / SVA));
  if (l) for (const b of l) if (Math.abs(x - b.x) < b.a + pay && Math.abs(z - b.z) < b.b + pay) return b;
  return null;
};
const svY = (x, z) => {
  const h = svYer(x, z);
  if (Math.abs(x) > 700 || Math.abs(z - SVC) > 600) return h;
  let y = h;
  const l = svBl.get(Math.round(x / SVA) + ',' + Math.round((z - SVC) / SVA));
  if (l) for (const b of l) if (Math.abs(x - b.x) < b.a && Math.abs(z - b.z) < b.b) y = Math.max(y, 5 + b.h);
  return y;
};
/* yollar, meydan ve ova yolu */
const svYolG = () => {
  const p = [];
  for (let k = -5; k <= 4; k++) p.push([box(18, 0.4, 1090), 0x4a4d54, M((k + 0.5) * SVA, 5.1, SVC)]);
  for (let k = -4; k <= 3; k++) p.push([box(1320, 0.4, 18), 0x4a4d54, M(0, 5.15, SVC + (k + 0.5) * SVA)]);
  p.push(
    [cyl(56, 56, 0.6, 28), 0xb7aa90, M(0, 5.3, SVC)],
    [cyl(40, 40, 0.7, 28), 0x8b2430, M(0, 5.4, SVC)],
    [cyl(34, 34, 0.8, 28), 0xc9bda2, M(0, 5.5, SVC)],
    [box(26, 0.4, 900), 0x5d5a55, M(-60, 5.05, -430)],
  );
  return merge(p);
};

/* --- Patlama rüzgârı: merkezden yayılan dalga her örneği savurur (köşe gölgelendiricisinde) --- */
/* w: merkez x, merkez z, dalganın yarıçapı; hız 430 */
const svU = { value: new T.Vector3(0, SVC, 0) };
const svSavrul = m => {
  m.onBeforeCompile = s => {
    s.uniforms.svw = svU;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform vec3 svw;').replace(
      '#include <project_vertex>',
      `vec4 mvPosition=vec4(transformed,1.);
#ifdef USE_INSTANCING
mvPosition=instanceMatrix*mvPosition;vec3 pv=instanceMatrix[3].xyz;
#else
vec3 pv=vec3(0.);
#endif
float sd=fract(sin(dot(pv.xyz,vec3(12.9,37.7,78.2)))*43758.5),sf=max(0.,(svw.z-distance(pv.xz,svw.xy))/430.);
if(sf>0.){vec3 dr=normalize(vec3(pv.x-svw.x+.01,0.,pv.z-svw.y));float fo=clamp(1.35-distance(pv.xz,svw.xy)/2600.,.35,1.2);
vec3 ax=normalize(vec3(dr.z,sd-.5,-dr.x)),q=mvPosition.xyz-pv;float a=sf*(1.+sd*3.4),c=cos(a),s2=sin(a);
q=q*c+cross(ax,q)*s2+ax*dot(ax,q)*(1.-c);
mvPosition.xyz=pv+q+dr*(150.+230.*sd)*fo*sf+vec3(0.,max(-pv.y-30.,(110.+190.*fract(sd*7.3))*fo*sf-24.*sf*sf),0.);}
mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`,
    );
  };
  return m;
};
const svM = svSavrul(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true })),
  svMb = svSavrul(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, color: 0xa6cfff }));

/* bizim asker: miğferli, tüfekli, koşarken; önü -Z, 7 birim */
const svErG = merge([
  [box(2.3, 2.7, 1.5), 0x2f6fb4, M(0, 4.5, 0, -0.18)],
  [box(2.5, 1.2, 0.7), 0x24476e, M(0, 4.7, 0.95, -0.18)],
  [box(1.1, 1.1, 1.1), 0xc98f68, M(0, 6.3, -0.3)],
  [box(1.6, 0.8, 1.7), 0x1f4a7c, M(0, 6.95, -0.3)],
  [box(0.85, 3.2, 1), 0x2b3a4c, M(-0.6, 1.8, -0.8, 0.5)],
  [box(0.85, 3.2, 1), 0x2b3a4c, M(0.6, 1.8, 0.8, -0.5)],
  [box(0.6, 0.7, 4), DARK, M(0.7, 4.7, -2)],
  [box(0.65, 2.2, 0.65), 0x2f6fb4, M(1.4, 4.4, -0.8, 1)],
  [box(0.65, 2.2, 0.65), 0x2f6fb4, M(-0.9, 4.4, -1, 1.1, 0, 0.5)],
]);
/* kalabalık ucuz çizilsin diye sade modeller */
const svTankG = merge([
  [box(6.2, 2, 11.5), 0x5b6a44, M(0, 2.6)],
  ...[-1, 1].map(s => [box(1.6, 2.4, 12), 0x2b2e2a, M(s * 3, 1.4)]),
  [box(4.4, 1.8, 5), 0x6d7d50, M(0, 4.5, 0.6)],
  [box(0.8, 0.8, 8.5), 0x3b4038, M(0, 4.6, -5.8)],
  [box(3, 0.2, 2.4), 0xf4f1ea, M(0, 5.5, 0.8)],
]);
const svOrG = merge([
  [box(4.4, 2.6, 5), 0x2c3038, M(0, 3, 2)],
  [box(5.6, 4, 7), 0x4b525d, M(0, 4.2, -4)],
  [box(1.2, 0.6, 6), 0x8f1d1d, M(0, 6.4, -4)],
  [box(3, 0.7, 0.4), 0xff3a1c, M(0, 3.4, 4.6)],
  ...[-1, 1].flatMap(s =>
    [0, 1, 2, 3].flatMap(q => {
      const a = (q - 1.5) * 0.45,
        D = M(s * 2, 3, 2.6 - q * 1.6, 0, (s > 0 ? 0 : Math.PI) + a * s, 0);
      return [
        [box(5, 0.8, 0.8), 0x4b525d, D.clone().multiply(M(2.2, 1.5, 0, 0, 0, 0.62))],
        [box(7, 0.6, 0.6), 0x2c3038, D.clone().multiply(M(5.6, 0, 0, 0, 0, -1.15))],
      ];
    }),
  ),
]);
const svUcakG = merge([
  [new T.ConeGeometry(1, 5, 6), 0x9fc4e6, M(0, 0, -6.4, -Math.PI / 2)],
  [cyl(1, 1.1, 8, 6), 0x3f78b5, M(0, 0, 0, Math.PI / 2)],
  [box(12, 0.25, 3.4), 0x3f78b5, M(0, 0, 1)],
  [box(2, 0.3, 3.4), 0xf4f1ea, M(5.2, 0.02, 1)],
  [box(2, 0.3, 3.4), 0xf4f1ea, M(-5.2, 0.02, 1)],
  [box(6, 0.2, 1.8), 0x24476e, M(0, 0, 4.6)],
  [box(0.25, 3, 2), 0x24476e, M(0, 1.7, 4.4)],
  [box(0.9, 0.8, 2.2), 0x17303d, M(0, 1, -2)],
]);
const svRuG = merge([
  [box(0.9, 0.8, 0.5), 0x4b525d, M(0, 1.35)],
  [box(0.5, 0.5, 0.4), 0x2c3038, M(0, 0.8)],
  [box(0.36, 0.4, 0.4), 0x2c3038, M(0, 1.95)],
  [box(0.3, 0.1, 0.1), 0xff3a1c, M(0, 1.98, -0.2)],
  ...[-1, 1].flatMap(s => [
    [box(0.24, 0.9, 0.3), 0x24272d, M(s * 0.2, 0.2, 0.05)],
    [box(0.22, 0.24, 0.9), 0x24272d, M(s * 0.56, 1.4, -0.4)],
    [new T.ConeGeometry(0.2, 1.4, 4), 0xffb347, M(s * 0.25, 0.4, 0.6, 2.4)],
  ]),
]);
/* arka saflardaki robot */
const svUzG = merge([
  [box(5, 5.4, 3), 0x24272d, M(0, 8, 0.4, 0.3)],
  [box(2, 1.4, 2.2), 0x3a4048, M(0, 11, 1.4)],
  [box(2.1, 0.7, 0.4), 0xff3a1c, M(0, 11, 2.6)],
  [box(3.4, 5.6, 1.6), 0x15171b, M(0, 2.9, 0, -0.25)],
]);
/* sivil barikatlar, tank engelleri, yanmış araçlar */
const svEngG = merge([
  ...[0, 1, 2].map(q => [box(1.2, 11, 1.2), 0x5b4a40, M(0, 3.4, 0, q === 2 ? 0 : 0.95, q * 2.1, q === 2 ? 0.95 : 0)]),
]);
const svEnkG = merge([
  [box(6, 2, 11), 0x2a2725, M(0, 1.4, 0, 0.05, 0, 0.12)],
  [cyl(2.2, 2.8, 1.7, 8), 0x35302d, M(1.6, 3, 0.6, 0.3)],
  [box(0.7, 0.7, 7), 0x201e1d, M(2.4, 3.2, -4.4, 0.25, 0.4)],
]);
/* hendek önü kum torbaları */
const svTorG = merge([
  ...[-3, -2, -1, 0, 1, 2, 3].map(q => [box(7, 3.4, 4), 0xa3946e, M(q * 6.6, 1.5, Math.abs(q) * 0.9, 0, q * -0.12)]),
  ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map(q => [
    box(6.6, 2.6, 3.4),
    0xb5a67e,
    M(q * 6.6, 4.3, Math.abs(q) * 0.9, 0, q * -0.12),
  ]),
]);
/* dev: baDevG ile iki bacak, ortası sıfırda */
const svDevM = k => {
  const m = new T.Group(),
    g = new T.Group();
  g.add(new T.Mesh(baDevG, matF));
  m.b = [-1, 1].map(s => {
    const b = new T.Mesh(baDbG, matF);
    b.position.set(s * 22, 90, 0);
    g.add(b);
    return b;
  });
  g.position.y = -90;
  m.g = g;
  m.add(g);
  m.scale.setScalar(k);
  m.rotation.order = 'YXZ';
  return m;
};
