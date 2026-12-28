/* Büyük Savaş: iki ordunun hareketi, gemiler, uçaklar, cephe ve oyuncunun hedefleri. */
let SV = null /* görev durumu */,
  svS = null; /* dünya sahnesi */
const SVN = { er: 300, rob: 300, uz: 420, tank: 26, oru: 26, uc: 18, ru: 26, ok: 150 };
const svT1 = V(),
  svT2 = V();
/* gök rengi: 0 dumanlı kehribar, 1 kızıl, 2 kralın karanlığı, 3 zafer ışığı */
const svRenk = [
    [0xb48a66, 0xffe2bd, 0x7a5a40, 0.74, 0.62, 330, 2700],
    [0x7c2f20, 0xff9a78, 0x6b2a1c, 0.8, 0.5, 260, 2600],
    [0x1d1420, 0x9a86b8, 0x2a1c26, 0.62, 0.3, 200, 2900],
    [0xe0b07c, 0xfff0d2, 0x8a6a48, 0.86, 0.85, 500, 3100],
  ].map(r => [new T.Color(r[0]), new T.Color(r[1]), new T.Color(r[2]), ...r.slice(3)]),
  svRn = [new T.Color(), new T.Color(), new T.Color(), 0, 0, 0, 0];
const svIsik = (i, k = 1) => {
  const r = svRenk[i];
  for (let q = 0; q < 7; q++)
    if (q < 3) svRn[q].lerp(r[q], k);
    else svRn[q] = lerp(svRn[q], r[q], k);
  kumYap(0.9, svRn[0], svRn[5], svRn[6]);
  hemiL.color.copy(svRn[1]);
  hemiL.groundColor.copy(svRn[2]);
  hemiL.intensity = svRn[3];
  sunL.intensity = svRn[4];
};
/* örnek matrisi: yer, dönüş, yatış, boy */
const svKoy = (A, i, x, y, z, yaw, pit, s) => {
  const c = Math.cos(yaw) * s,
    n = Math.sin(yaw) * s,
    cp = Math.cos(pit),
    sp = Math.sin(pit),
    o = i * 16;
  A[o] = c;
  A[o + 1] = 0;
  A[o + 2] = -n;
  A[o + 4] = n * sp;
  A[o + 5] = cp * s;
  A[o + 6] = c * sp;
  A[o + 8] = n * cp;
  A[o + 9] = -sp * s;
  A[o + 10] = c * cp;
  A[o + 12] = x;
  A[o + 13] = y;
  A[o + 14] = z;
  A[o + 15] = 1;
};
/* gemiler: model, x, z, yön, boy */
const SVGEM = [
  ['car', 1330, -260, 0.1, 1.5],
  ['cru', 1110, -640, 0.3, 1.5],
  ['cru', 1180, 180, -0.1, 1.4],
  ['dest', 1080, -960, 0.2, 1.7],
  ['dest', 1420, -900, 0, 1.7],
  ['dest', 1070, -380, 0.15, 1.7],
  ['frig', 1240, -1180, 0.4, 1.8],
  ['frig', 1520, -520, 0, 1.8],
  ['frig', 1090, 420, 0, 1.8],
];
const svW = {
  off: () => true,
  height: svY,
  open: () => {
    svIzKur();
    svBinaKur();
    const g = new T.Group(),
      own = [],
      ag = (G, mat) => {
        const m = new T.Mesh(G, mat);
        own.push(G);
        g.add(m);
        return m;
      },
      cok = (G, mat, n, f) => {
        const I = new T.InstancedMesh(G, mat, n);
        for (let q = 0; q < n; q++) I.setMatrixAt(q, f ? f(q) : M(0, -900));
        I.frustumCulled = false;
        g.add(I);
        own.push(I);
        return I;
      };
    ag(svAraziG(), matF);
    ag(svYolG(), matF);
    const bm = new T.MeshLambertMaterial({ vertexColors: true, map: pencereD(true) });
    bm.color.setRGB(1.6, 1.52, 1.4);
    own.push(bm, bm.map);
    const bin = ag(binaG(svB.map(b => [b.x, b.z, b.a, b.b, b.H])), bm);
    /* ağaçlar: şehir çevresi ve yamaçlar */
    const A = [];
    for (let q = 0; q < 1400 && A.length < 210; q++) {
      const x = -1500 + svR(q, 1, 40) * 2360,
        z = -2300 + svR(q, 2, 40) * 4000,
        h = svYer(x, z);
      if (h < 4.9 || h > 120 || (Math.abs(x) < 680 && z > -20 && z < 1080) || Math.abs(z - SVON) < 420) continue;
      A.push(M(x, h - 0.4, z, 0, q, 0, 1.3 + svR(q, 3, 40) * 1.2));
    }
    cok(treeG, svM, A.length, q => A[q]);
    /* cephe çevresinde siper, engel ve enkaz */
    const yer = (q, k, z0, dz) => {
      const x = -820 + svR(q, 1, k) * 1640,
        z = z0 + (svR(q, 2, k) - 0.5) * dz;
      return [x, svYer(x, z), z];
    };
    cok(svTorG, svM, 26, q => M(-800 + q * 64, 5, -560 + 22 * Math.sin(q * 1.7) + (q % 2) * 80, 0, 0, 0, 1));
    cok(svEngG, svM, 60, q => M(...yer(q, 41, -820, 520), 0, q, 0, 1.2));
    cok(svEnkG, svM, 34, q => M(...yer(q, 42, SVON, 700), 0, q * 2, 0, 1.3));
    /* birlikler */
    const er = cok(svErG, svMb, SVN.er),
      rob = cok(baKosG, svM, SVN.rob),
      uz = cok(svUzG, svM, SVN.uz),
      tank = cok(svTankG, svMb, SVN.tank),
      oru = cok(svOrG, svM, SVN.oru),
      uc = cok(svUcakG, matF, SVN.uc),
      ru = cok(svRuG, matF, SVN.ru),
      ok = cok(new T.BoxGeometry(0.9, 0.9, 15), new T.MeshBasicMaterial({ color: 0xffffff }), SVN.ok);
    own.push(ok.geometry, ok.material);
    for (let q = 0; q < SVN.ok; q++) ok.setColorAt(q, tc.setHex(0xffffff));
    const GG = { car: carG, cru: cruG, dest: destG, frig: frigG },
      gem = SVGEM.map(([t, x, z, yaw, s]) => {
        const I = cok(GG[t], svM, 1);
        return { t, I, x, z, yaw, s, p: V(x, 6, z) };
      });
    /* yangın ve duman: şehir binaları, ardından ovadaki yangınlar */
    const yan = [];
    for (let q = 0; yan.length < 26; q++) {
      const x = -850 + svR(q, 1, 43) * 1650,
        z = -1500 + svR(q, 2, 43) * 1250;
      if (rnd(x, z, 174) < 0.4) yan.push([x, z, 14, 14, 40 + svR(q, 3, 43) * 60]);
    }
    const dmn = baDumanKur([...svB.map(b => [b.x, b.z, b.a, b.b, b.H]), ...yan]);
    /* ovadaki alevler küçük kalsın */
    const da = dmn.g.attributes.a.array;
    for (let q = dmn.ilk[svB.length]; q < da.length / 3; q++) if (da[q * 3] === 2) da[q * 3 + 1] *= 0.42;
    dmn.t0.usage = T.DynamicDrawUsage;
    g.add(dmn.n);
    own.push(dmn.g, dmn.m);
    scene.add(g);
    svS = { g, own, bin, bp: bin.geometry.attributes.position, er, rob, uz, tank, oru, uc, ru, ok, gem, dmn };
    svS.b0 = svS.bp.array.slice();
    svIsik(0);
  },
  close: () => {
    scene.remove(svS.g);
    svS.own.forEach(o => o.dispose());
    svParcaSil();
    svS = null;
    kumYap(0);
    hemiL.color.setHex(0xcfe4ff);
    hemiL.groundColor.setHex(0x9a6b4c);
    hemiL.intensity = 0.72;
  },
  draw: () => {
    svS.dmn.m.uniforms.t.value = S.t;
  },
  map: (g, K) => {
    const X = x => clamp((x - S.p.x) * K, -140, 140),
      Z = z => clamp((z - S.p.z) * K, -140, 140);
    g.fillStyle = '#6f7a48';
    g.fillRect(-140, -140, X(900) + 140, 280);
    g.fillStyle = '#6d6058';
    g.fillRect(-140, -140, X(-1300) + 140, 280);
    g.fillStyle = '#a9a49a';
    g.fillRect(X(-660), Z(SVC - 540), X(660) - X(-660), Z(SVC + 540) - Z(SVC - 540));
    if (!SV) return;
    /* cephe: mavi bizim, kırmızı onların tarafı */
    const f = Z(SV.F);
    g.fillStyle = '#d3301f';
    g.fillRect(X(-850), f - 5, X(850) - X(-850), 4);
    g.fillStyle = '#2f7fd0';
    g.fillRect(X(-850), f + 1, X(850) - X(-850), 4);
  },
};

/* --- Yıkım --- */
const svOnar = () => {
  svS.bp.array.set(svS.b0);
  svS.bp.needsUpdate = true;
  svS.bin.visible = true;
  svParcaSil();
  svU.value.z = 0;
  for (const b of svB) Object.assign(b, { h: b.H, k: 0 });
  const D = svS.dmn,
    n = D.ilk[svB.length];
  D.t0.array.fill(1e9);
  D.t0.array.fill(S.t - 60, n);
  D.t0.needsUpdate = true;
};
const svDuman = b => {
  const D = svS.dmn;
  for (let i = D.ilk[b.i]; i < D.ilk[b.i + 1]; i++) D.t0.array[i] = S.t + 0.1;
  D.t0.needsUpdate = true;
};
const svCok = b => {
  if (b.k || !SV) return;
  b.k = 0.001;
  SV.cok.push(b);
  svDuman(b);
  blast(svT1.set(b.x, 5 + b.h * 0.6, b.z), 1.8);
};
const svCokYer = (x, z, R) => {
  for (const b of svB) if (!b.k && Math.hypot(b.x - x, b.z - z) < R) svCok(b);
};
const svCokStep = dt => {
  if (!SV.cok.length) return;
  for (const b of SV.cok) {
    b.k = Math.min(1, b.k + dt / 1.7);
    const e = b.k * b.k,
      r = svR(b.i, 1, 50),
      sx = (r - 0.5) * b.H * 0.5 * e,
      sz = (svR(b.i, 2, 50) - 0.5) * b.H * 0.5 * e,
      A = svS.bp.array,
      B = svS.b0;
    for (let i = b.i * 90; i < b.i * 90 + 90; i += 3) {
      if (B[i + 1] < 4.5) continue;
      const u = svR(B[i] > b.x ? 1 : 0, B[i + 2] > b.z ? 1 : 0, 51 + (b.i % 40));
      A[i] = B[i] + sx;
      A[i + 1] = 5 + b.H * (1 - e * (0.44 + u * 0.5));
      A[i + 2] = B[i + 2] + sz;
    }
    b.h = b.H * (1 - e * 0.6);
  }
  SV.cok = SV.cok.filter(b => b.k < 1);
  svS.bp.needsUpdate = true;
};
const svToz = (x, z, n, r, k = 1) => {
  const y = Math.max(2, svYer(x, z));
  for (let q = 0; q < n; q++)
    puff(
      x + R1(r),
      y + 4,
      z + R1(r),
      q % 3 ? 0xa08a6e : 0x5b5048,
      12 * k,
      1.7,
      R1(36 * k),
      18 * k + R1(20),
      R1(36 * k),
      13 * k,
      -12,
      0.7,
    );
};

/* --- Cephe: k bizim gücümüz, hep 0.40 ile 0.60 arasında --- */
const svGuc = d => {
  if (SV.ph === 'savas' || SV.ph === 'goz') SV.k = clamp(SV.k + d, 0.4, 0.6);
};
/* cephenin z'si; x boyunca hafif kıvrılır */
const svCep = x => SV.F + 34 * Math.sin(x * 0.006 + 1) + 16 * Math.sin(x * 0.019);

/* --- Birlikler --- */
/* st: 0 koşar ya da çarpışır, 1 ölü, 2 havada; d cepheden uzaklığı */
const svBirlikKur = () => {
  const yap = (n, k, der) =>
    Array.from({ length: n }, (_, q) => {
      const x = -850 + svR(q, 1, k) * 1680,
        d = der(svR(q, 2, k)),
        o = { x, d, y: 5, z: 0, st: 0, t: 0, f: svR(q, 3, k) * 6.3, s: 0.9 + svR(q, 4, k) * 0.35, pit: 0, v: null };
      return o;
    });
  SV.er = yap(SVN.er, 60, u => 8 + Math.pow(u, 1.7) * 330);
  SV.rob = yap(SVN.rob, 61, u => 8 + Math.pow(u, 1.2) * 330);
  SV.uzl = yap(SVN.uz, 64, u => 240 + u * 900);
  SV.tank = yap(SVN.tank, 62, u => 70 + u * 170);
  SV.oru = yap(SVN.oru, 63, u => 40 + u * 480);
  /* uzaktan koşarak gelirler */
  for (const o of SV.er) o.z = svCep(o.x) + o.d + 150;
  for (const o of SV.rob.concat(SV.uzl)) o.z = svCep(o.x) - o.d - 330;
  for (const o of SV.tank) o.z = svCep(o.x) + o.d + 120;
  for (const o of SV.oru) o.z = svCep(o.x) - o.d - 330;
  SV.uc = Array.from({ length: SVN.uc }, (_, q) => ({ g: (q / 3) | 0, s: q % 3, p: V(), dus: 0 }));
  SV.ru = Array.from({ length: SVN.ru }, (_, q) => ({ q, p: V(), dus: 0 }));
};
const svOl = (o, p, g) => {
  o.st = g ? 2 : 1;
  o.t = 0;
  if (!g) return;
  const x = o.x - p.x,
    z = o.z - p.z,
    d = Math.hypot(x, z) || 1;
  o.v = [(x / d) * g * 0.7 + R1(20), g * (0.7 + Math.random() * 0.6), (z / d) * g * 0.7 + R1(20)];
};
/* yarıçap içindekileri devirir; g savurma gücü, taraf: 0 ikisi, 1 yalnız bizimkiler, 2 yalnız robotlar */
const svVur = (p, R, g, taraf = 0) => {
  let a = 0,
    b = 0;
  const bak = l => {
    let n = 0;
    for (const o of l)
      if (!o.st && Math.abs(o.x - p.x) < R && Math.abs(o.z - p.z) < R && Math.hypot(o.x - p.x, o.z - p.z) < R) {
        svOl(o, p, g);
        n++;
      }
    return n;
  };
  if (taraf !== 2) a = bak(SV.er) + bak(SV.tank) * 2;
  if (taraf !== 1) b = bak(SV.rob) + bak(SV.uzl) + bak(SV.oru) * 2;
  return [a, b];
};
/* sön: robotların (1) ya da bizim (-1) taraf; kac: robotlar kuzeye kaçar */
const svBirlik = (l, I, dt, yon, hiz, s0, dalga) => {
  const A = I.instanceMatrix.array,
    kac = SV.kac && yon < 0;
  for (let q = 0; q < l.length; q++) {
    const o = l[q];
    let y = 5,
      pit = 0,
      yaw = 0;
    if (o.st) {
      o.t += dt;
      if (o.st === 2) {
        o.v[1] -= 60 * dt;
        o.x += o.v[0] * dt;
        o.y += o.v[1] * dt;
        o.z += o.v[2] * dt;
        o.pit += dt * 9;
        if (o.y < 5) {
          o.y = 5;
          o.st = 1;
          o.t = 0;
        }
        y = o.y;
        pit = o.pit;
      } else {
        pit = -yon * Math.min(1.5, o.t * 5) * yon;
        y = 5.8 - Math.max(0, o.t - 3) * 3;
        if (o.t > 5.2) {
          /* yerine arkadan yenisi koşar */
          o.st = 0;
          o.y = 5;
          o.pit = 0;
          o.z = kac ? -2600 : svCep(o.x) + yon * (yon > 0 ? 430 : 1000 + (q % 5) * 30);
        }
      }
    } else {
      const hz = svCep(o.x) + yon * o.d + (o.d < 40 ? Math.sin(S.t * 0.9 + o.f) * 13 : 0),
        e = hz - o.z,
        v = hiz * (kac ? 1.25 : 1);
      if (kac) {
        o.z = Math.max(-2500, o.z - v * dt * (0.8 + (q % 7) * 0.06));
        yaw = Math.PI;
      } else o.z += clamp(e, -v * dt, v * dt);
      const kos = kac || Math.abs(e) > 5 || dalga;
      y = svYer(o.x, o.z) + (kos ? Math.abs(Math.sin(S.t * 9 + o.f)) * 1.3 * s0 : 0);
      pit = kos ? 0 : Math.sin(S.t * 7 + o.f) * 0.06;
      if (!kos || Math.abs(e) < 30) yaw += Math.sin(S.t * 1.3 + o.f) * 0.35;
      o.y = y;
      /* ön safta sürekli kayıp */
      if (o.d < 110 && !kac && Math.random() < dt * 0.05 && Math.abs(e) < 60) svOl(o, o, 0);
    }
    svKoy(A, q, o.x, y, o.z, yaw, pit, s0 * o.s);
  }
  I.instanceMatrix.needsUpdate = true;
};

/* --- Mermi yağmuru: iki ordu arasında uçan izler --- */
const svOkAt = (a, b, sp, c, k = 1, o) => {
  if (SV.ok.length >= SVN.ok) return;
  const v = b.clone().sub(a),
    L = v.length() || 1;
  SV.ok.push({ p: a.clone(), v: v.multiplyScalar(sp / L), l: L / sp, c, k, ...o });
};
const svOkStep = dt => {
  const I = svS.ok;
  let n = 0;
  for (const o of SV.ok) {
    o.l -= dt;
    if (o.y) o.v.y -= o.y * dt;
    o.p.addScaledVector(o.v, dt);
    if (o.l <= 0) {
      if (o.bom) {
        blast(o.p, o.bom);
        if (o.kir) svVur(o.p, 26, 55, o.kir);
      }
      continue;
    }
    mA.lookAt(svT1.set(0, 0, 0), svT2.copy(o.v).negate(), UP);
    mA.scale(svT1.set(o.k, o.k, o.k));
    mA.setPosition(o.p);
    I.setMatrixAt(n, mA);
    I.setColorAt(n++, tc.setHex(o.c));
  }
  SV.ok = SV.ok.filter(o => o.l > 0);
  I.count = n;
  I.instanceMatrix.needsUpdate = true;
  if (I.instanceColor) I.instanceColor.needsUpdate = true;
};
/* cepheye rastgele ateş ve patlama; en çok kameranın baktığı yerde */
const svAtes = dt => {
  const x0 = clamp((S.film ? cam.position.x : S.p.x) * 0.6, -500, 500),
    rx = () => clamp(x0 + R1(1100), -840, 840);
  if ((SV.at -= dt) < 0) {
    SV.at = 0.045;
    const x = rx(),
      z = svCep(x);
    if (Math.random() < 0.5 && !SV.kac)
      svOkAt(
        V(x, 11, z - 20 - Math.random() * 140),
        V(x + R1(90), 7, z + 20 + Math.random() * 150),
        330,
        0xff5a30,
        0.8,
      );
    else
      svOkAt(V(x, 9, z + 14 + Math.random() * 130), V(x + R1(90), 8, z - 20 - Math.random() * 200), 330, 0xffe9a0, 0.8);
  }
  if ((SV.pt -= dt) < 0) {
    SV.pt = 0.32 + Math.random() * 0.4;
    const x = rx(),
      z = svCep(x) + (SV.kac ? -200 - Math.random() * 300 : R1(260));
    svT1.set(x, 9, z);
    blast(svT1, 1 + Math.random() * 0.7);
    svVur(svT1, 17, 45, 0);
    if (!S.film && Math.random() < 0.6)
      noise(0.5, 160 + Math.random() * 90, 0.05 + 0.13 * clamp(1 - S.p.distanceTo(svT1) / 900, 0, 1));
  }
  /* tanklar */
  if ((SV.tt -= dt) < 0) {
    SV.tt = 0.5;
    const o = SV.tank[(Math.random() * SV.tank.length) | 0];
    if (!o.st) {
      svT1.set(o.x, 12, o.z - 14);
      puff(o.x, 13, o.z - 16, 0xffe08a, 9, 0.18, 0, 0, 0, 40);
      svOkAt(svT1, V(o.x + R1(80), 8, svCep(o.x) - 60 - Math.random() * 160), 380, 0xffd070, 1.4, { bom: 1.1, kir: 2 });
    }
  }
};

/* --- Gemiler: sallanır, kıyıyı döver, batarsa yan yatar --- */
const svGemiler = dt => {
  svS.gem.forEach((G, q) => {
    if (G.el) {
      G.I.setMatrixAt(0, mA.compose(G.p, qQ.setFromEuler(qE.set(G.rx, G.yaw, G.rz)), svT1.setScalar(G.s)));
    } else {
      if (G.bat) G.bat += dt;
      const b = G.bat || 0,
        y = Math.sin(S.t * 0.9 + q) * 0.8 - Math.max(0, b - 1) * 2.4;
      G.p.set(G.x, 6, G.z);
      G.I.setMatrixAt(
        0,
        M(
          G.x,
          y,
          G.z,
          Math.min(0.5, b * 0.03),
          G.yaw,
          Math.sin(S.t * 0.7 + q * 2) * 0.03 + Math.min(0.7, b * 0.05),
          G.s,
        ),
      );
      if (b && b < 26 && Math.random() < dt * 9)
        puff(G.x + R1(30), 14, G.z + R1(60), Math.random() < 0.4 ? 0xff8a2a : 0x2e2a2c, 12, 2.4, 6, 22, 0, 10, 0, 0.7);
    }
    G.I.instanceMatrix.needsUpdate = true;
  });
  if ((SV.gt -= dt) < 0) {
    SV.gt = 0.75;
    const l = svS.gem.filter(G => !G.bat && !G.el);
    if (!l.length) return;
    const G = l[(Math.random() * l.length) | 0],
      z = clamp(G.z + R1(500), -1700, -500),
      x = 820 - Math.random() * 900;
    svT1.set(G.x - 14, 24, G.z + R1(80));
    for (let q = 0; q < 4; q++) puff(svT1.x - q * 5, 24, svT1.z, q ? 0x8a8078 : 0xffe08a, 11, 0.5, -30, 4, 0, 20);
    svT2.set(x, 8, Math.min(z, svCep(x) - 90));
    /* kavisli atış */
    const sp = 300,
      t = svT1.distanceTo(svT2) / sp;
    svOkAt(svT1, svT2, sp, 0xffc870, 2.2, { y: 40, bom: 1.7, kir: 2 });
    const o = SV.ok[SV.ok.length - 1];
    if (o) o.v.y += 20 * t;
  }
};
/* --- Uçaklar ve uçan robotlar: cephenin üstünde it dalaşı --- */
const svHava = dt => {
  const yol = (a, k, out) =>
    out.set(
      Math.sin(a) * (420 + k * 60) * Math.cos(k),
      150 + (k % 3) * 45 + 30 * Math.sin(a * 2 + k),
      SV.F + 40 + Math.cos(a * (1 + (k % 2) * 0.5)) * (310 + k * 22),
    );
  SV.uc.forEach((o, q) => {
    if (o.dus) {
      o.dus += dt;
      o.v.y -= 38 * dt;
      o.p.addScaledVector(o.v, dt);
      if (Math.random() < 0.5) puff(o.p.x, o.p.y, o.p.z, Math.random() < 0.4 ? 0xff8a2a : 0x3a3538, 7, 1.8, 0, 4, 0, 6);
      if (o.p.y < 8 || o.dus > 9) {
        if (o.dus < 9) blast(o.p, 2);
        o.dus = o.dus < 9 ? 9 : o.dus;
        o.p.y = -400;
        if (o.dus > 14) o.dus = 0;
      }
      svS.uc.setMatrixAt(q, M(o.p.x, o.p.y, o.p.z, -0.6, o.yaw, o.dus * 4, 1.6));
      return;
    }
    const a = S.t * 0.24 + o.g * 1.1;
    yol(a, o.g, svT1);
    yol(a + 0.03, o.g, svT2);
    const yaw = Math.atan2(svT1.x - svT2.x, svT1.z - svT2.z),
      e = yol(a + 0.09, o.g, tmp).sub(svT2),
      b = clamp(wrap(Math.atan2(-e.x, -e.z) - yaw) * 5, -1.1, 1.1);
    o.p.copy(svT1);
    o.p.x += Math.cos(yaw) * (o.s - 1) * 26 + Math.sin(yaw) * Math.abs(o.s - 1) * 24;
    o.p.z += -Math.sin(yaw) * (o.s - 1) * 26 + Math.cos(yaw) * Math.abs(o.s - 1) * 24;
    o.yaw = yaw;
    svS.uc.setMatrixAt(q, M(o.p.x, o.p.y, o.p.z, 0, yaw, b, 1.6));
  });
  SV.ru.forEach((o, q) => {
    const a = -S.t * (0.17 + (q % 4) * 0.03) + q * 1.7,
      k = q % 6;
    if (o.dus) {
      o.dus += dt;
      o.p.y -= (30 + o.dus * 60) * dt;
      if (Math.random() < 0.4) puff(o.p.x, o.p.y, o.p.z, 0xff8a2a, 5, 0.9, 0, 6, 0, 5);
      if (o.p.y < 8 || o.dus > 9) {
        if (o.p.y > -50 && o.p.y < 12) blast(o.p, 1);
        o.p.y = -400;
        o.dus = o.dus > 12 ? 0 : Math.max(o.dus, 9);
      }
      svS.ru.setMatrixAt(q, M(o.p.x, o.p.y, o.p.z, o.dus * 3, o.dus * 5, 0, 5));
      return;
    }
    if (SV.kac) {
      o.p.z -= 70 * dt;
      if (o.p.z < -2700) o.p.y = -400;
    } else yol(a, k, o.p).add(svT2.set(Math.sin(q * 9) * 60, 25 * Math.sin(S.t + q), -80 + Math.cos(q * 7) * 60));
    svS.ru.setMatrixAt(q, M(o.p.x, o.p.y, o.p.z, -0.7, SV.kac ? 0 : Math.atan2(Math.cos(a), -Math.sin(a)), 0, 5));
  });
  svS.uc.instanceMatrix.needsUpdate = svS.ru.instanceMatrix.needsUpdate = true;
  if ((SV.ht -= dt) < 0) {
    SV.ht = 0.16;
    const u = SV.uc[(Math.random() * SV.uc.length) | 0],
      r = SV.ru[(Math.random() * SV.ru.length) | 0];
    if (!u.dus && !r.dus && u.p.distanceTo(r.p) < 420) {
      const biz = SV.kac || Math.random() < 0.5;
      svOkAt(
        biz ? u.p : r.p,
        svT1.copy(biz ? r.p : u.p).add(svT2.set(R1(30), R1(30), R1(30))),
        420,
        biz ? 0xffe9a0 : 0xff4a28,
      );
      if (Math.random() < 0.035) {
        if (biz) r.dus = 0.01;
        else {
          u.dus = 0.01;
          u.v = V(-Math.sin(u.yaw) * 90, 0, -Math.cos(u.yaw) * 90);
        }
        blast(biz ? r.p : u.p, 1.2);
      }
    }
  }
};
/* bütün savaş alanı: dövüşte, filmlerde ve parçalanma sahnesinde de işler */
const svOrdu = dt => {
  const h = SV.kac ? SV.Fk : SVON - (SV.k - 0.5) * 1500;
  SV.F += clamp(h - SV.F, -1, 1) * Math.min(Math.abs(h - SV.F), dt * (SV.kac ? 34 : 26));
  svBirlik(SV.er, svS.er, dt, 1, 58, 1.15, SV.kac);
  svBirlik(SV.rob, svS.rob, dt, -1, 66, 0.92, 0);
  svBirlik(SV.uzl, svS.uz, dt, -1, 66, 0.95, 0);
  svBirlik(SV.tank, svS.tank, dt, 1, 30, 1.5, 0);
  svBirlik(SV.oru, svS.oru, dt, -1, 52, 1.9, 0);
  svAtes(dt);
  svGemiler(dt);
  svHava(dt);
  svOkStep(dt);
  svCokStep(dt);
};
/* oyuncunun ateşi yere değince: robotu devirirse güçleniriz, kendi askerimizi vurursak zayıflarız */
const svCevre = (p, R, d, yer) => {
  if (!SV || (!yer && p.y > svYer(p.x, p.z) + 30)) return;
  const [a, b] = svVur(p, R ? Math.max(12, R * 0.85) : 9, R ? 40 + R * 0.5 : 0);
  if (b) {
    SV.ol += b;
    S.score += b * 5;
    svGuc(Math.min(0.02, b * 0.0011));
  }
  const bin = R > 8 && svBinada(p.x, p.z, 8);
  if (a || bin) {
    const v = Math.min(0.03, a * 0.003 + (bin ? 0.008 : 0));
    svGuc(-v);
    SV.ben += v;
    if (bin && R > 60) svCok(bin);
    if (S.t > (SV.uz || 0) && (a > 1 || bin)) {
      SV.uz = S.t + 3.5;
      say(bin ? 'Kendi şehrimizi vuruyorsun!' : 'Bizim askerleri vuruyorsun!', 1.8);
      tone(300, 0.2, 0, 'square', 0.05);
    }
  }
};

/* --- Oyuncunun hedefleri --- */
/* yürüyen dev: cepheye varınca saflarımızı ezer */
/* devirdikçe uçak biraz onarılır */
const svCan = k => {
  if (!S.dead) S.hp = Math.min(J.hp, S.hp + J.hp * k);
};
const svDev = (x, z, k = 0.62, kac) => {
  const m = svDevM(k),
    y = 90 * k;
  scene.add(m);
  return sisFoe({
    n: 'Yürüyen dev',
    verb: ' devrildi +',
    dev: 1,
    m,
    kb: k,
    kac,
    p: V(x, y + 5, z),
    hp: kac ? 330 : 460,
    r: 34 * k + 12,
    goz: 20,
    pt: 500,
    k: 2.4,
    f0: Math.random() * 6,
    tt: 2 + Math.random() * 2,
    ai: svDevAi,
    fall: svDevDus,
    onDie: () => {
      svGuc(0.03);
      svCan(0.12);
      SV.devOl++;
    },
  });
};
const svDevAi = (f, dt) => {
  const hz = f.kac ? -2400 : svCep(f.p.x) - 34,
    yur = f.p.z < hz - 6 || f.kac,
    k = f.kb;
  if (yur) f.p.z += (f.kac ? -30 : 34) * dt;
  else f.p.z = lerp(f.p.z, hz, dt * 0.4);
  f.p.y = svYer(f.p.x, f.p.z) + 90 * k;
  f.yaw = f.kac ? Math.PI : 0;
  const a = S.t * 2.6 + f.f0,
    s = Math.sin(a) * (yur ? 1 : 0.25);
  f.m.b[0].rotation.x = s * 0.55;
  f.m.b[1].rotation.x = -s * 0.55;
  f.m.g.position.y = -90 + Math.abs(s) * 5;
  f.m.g.rotation.z = s * 0.05;
  if (f.kac && f.p.z < -2300) {
    scene.remove(f.m);
    f.gone = 1;
    f.hp = 0;
    return;
  }
  if (s * (f.es || 0) < 0 && yur) {
    svToz(f.p.x, f.p.z, 4, 20, 0.8);
    S.shake = Math.max(S.shake, clamp(0.35 - S.p.distanceTo(f.p) / 1500, 0, 0.3));
  }
  f.es = s;
  /* cephedeki devi askerlerimiz de yıpratır, son vuruş oyuncunundur */
  if (!f.kac && !yur && f.hp > 90) f.hp -= 7 * dt;
  if (f.hp < f.mh * 0.5) dumanla(f, 26, dt);
  if (!f.kac && !yur && (f.tt -= dt) < 0) {
    /* yumruğunu saflara indirir */
    f.tt = 2.6;
    svT1.set(f.p.x + R1(50), 8, f.p.z + 50);
    svVur(svT1, 42, 60, 1);
    blast(svT1, 2);
    svToz(svT1.x, svT1.z, 8, 40, 1.2);
    svGuc(-0.003);
    noise(0.5, 130, 0.35 * clamp(1 - S.p.distanceTo(svT1) / 1100, 0, 1));
  }
  if (S.dead) return;
  const gz = svT2.set(f.p.x, f.p.y + 60 * k, f.p.z + (f.kac ? -30 : 30) * k);
  burstFire(f, dt, { R: 620, n: 5, rel: 2.4, sp: 330, spr: 0.07, dmg: 5 }, gz.clone());
  if (
    Math.hypot(S.p.x - f.p.x, S.p.z - f.p.z) < 40 * k + 5 &&
    Math.abs(S.p.y - f.p.y) < 100 * k &&
    S.t > (SV.cz || 0)
  ) {
    SV.cz = S.t + 1.2;
    baYara(J.hp * 0.3, 'Yürüyen deve çarptın');
    if (!S.dead) say('Deve çarptın!', 1);
  }
};
/* ayaklarının ucuna devrilir */
const svDevDus = (f, dt) => {
  f.dt = (f.dt || 0) + dt;
  const k = f.kb,
    u = Math.min(1, f.dt / 1.9),
    e = u * u * 1.5,
    y0 = svYer(f.p.x, f.p.z),
    yn = f.kac ? -1 : 1;
  f.z0 = f.z0 === undefined ? f.p.z : f.z0;
  f.pit = e;
  f.p.y = y0 + Math.cos(e) * 90 * k + Math.max(0, e - 1.2) * 20 * k;
  f.p.z = f.z0 + Math.sin(e) * 90 * k * yn;
  if (Math.random() < 0.5)
    puff(
      f.p.x + R1(50),
      f.p.y + R1(40),
      f.p.z,
      Math.random() < 0.5 ? 0xff8a2a : 0x3a3538,
      12,
      1.6,
      0,
      12,
      0,
      9,
      0,
      0.8,
    );
  if (u === 1 && !f.dus) {
    f.dus = 1;
    svT1.set(f.p.x, 10, f.z0 + 130 * k * yn);
    svToz(svT1.x, svT1.z, 26, 90, 1.7);
    blast(svT1, 2.6);
    svVur(svT1, 70, 60);
    S.shake = Math.max(S.shake, clamp(1 - S.p.distanceTo(f.p) / 1200, 0, 0.9));
    boom(false, 0.6);
  }
  if (f.dt > 9) f.p.y -= (f.dt - 9) * 14;
  if (f.dt > 14) {
    scene.remove(f.m);
    f.gone = 1;
  }
};
/* uçan robot asker: çevrende döner, kaçarken kuzeye gider */
const svUcan = (i, x, y, z) => {
  const rk = i % 3 === 2,
    m = ucMesh(rk ? roktG : taraG);
  m.scale.setScalar(5);
  m.rotation.order = 'YXZ';
  scene.add(m);
  return sisFoe({
    n: rk ? 'Roketçi robot' : 'Taramalı robot',
    uca: 1,
    m,
    rk,
    p: V(x, y, z),
    hp: 62,
    r: 8,
    pt: 160,
    k: 1.2,
    fall: null,
    i,
    a: (i % 2 ? 1 : -1) * 0.6,
    tm: 1 + (i % 3),
    mt: 6 + i * 2,
    ai: svUcanAi,
    onDie: () => (svGuc(0.007), svCan(0.03)),
  });
};
const svUcanAi = (f, dt) => {
  if ((f.tm -= dt) < 0 || f.y0 === undefined) {
    f.tm = 3 + Math.random() * 3.5;
    f.a = -Math.sign(f.a) * (0.2 + Math.random() * 0.8);
    f.y0 = S.yaw + f.a;
    f.uz = 200 + Math.random() * 110;
  }
  svT1.set(
    clamp(S.p.x - Math.sin(f.y0) * f.uz, -1200, 1500),
    S.p.y + (f.i % 2 ? 26 : -8) + Math.sin(S.t * 1.3 + f.i) * 12,
    clamp(S.p.z - Math.cos(f.y0) * f.uz, -2000, 1150),
  );
  svT1.y = Math.max(svT1.y, ground(f.p.x + f.vel.x * 0.8, f.p.z + f.vel.z * 0.8) + 20, ground(f.p.x, f.p.z) + 16);
  svT2.copy(svT1).sub(f.p);
  const d = svT2.length() || 1,
    hiz = Math.min(d * 1.3, 116);
  f.vel.lerp(svT2.multiplyScalar(hiz / d), Math.min(1, dt * 2.6));
  f.p.addScaledVector(f.vel, dt);
  f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 10);
  f.v = f.vel.length();
  tmp.copy(S.p).sub(f.p);
  const uz = tmp.length(),
    e = wrap(Math.atan2(-tmp.x, -tmp.z) - f.yaw),
    s = Math.sin(f.yaw),
    c = Math.cos(f.yaw);
  f.yaw += clamp(e * 5, -5, 5) * dt;
  f.pit = lerp(f.pit, clamp((f.vel.x * s + f.vel.z * c) * 0.009, -0.9, 0.5), Math.min(1, dt * 4));
  f.bank = lerp(f.bank, clamp(-(f.vel.x * c - f.vel.z * s) * 0.008, -0.6, 0.6), Math.min(1, dt * 4));
  for (const a of f.m.children) a.scale.set(1, 0.6 + f.v * 0.01 + Math.random() * 0.4, 1);
  if (S.dead || Math.abs(e) > 0.5) return;
  const kol = V(0.56, 1.45, -1.4).applyEuler(f.m.rotation).multiplyScalar(5).add(f.p);
  burstFire(f, dt, { R: 430, n: 7, rel: 2.3, sp: 360, spr: 0.06, dmg: 5 }, kol);
  if (f.rk && (f.mt -= dt) <= 0) {
    if (uz < 560 && uz > 110 && gordu(f) && !missiles.some(m => m.tg === S)) {
      f.mt = 11 + Math.random() * 4;
      launch(kol, tmp.copy(S.p).sub(kol), false, S, { sp0: 60, ms: 124, mt: 1.05, md: 28, blast: 8, l: 6 });
    } else f.mt = 0.7;
  }
  if (uz < 8) {
    hit(f, 999);
    baYara(J.hp * 0.12, 'Robota çarptın');
  }
};
/* kamikaze dronlar: sırayla sana ya da şehre dalar */
const svDron = (i, x, y, z) => {
  const m = new T.Mesh(baDrG, matF);
  m.scale.setScalar(1.9);
  scene.add(m);
  return sisFoe({
    n: 'Kamikaze dron',
    m,
    p: V(x, y, z),
    hp: 34,
    r: 8,
    pt: 80,
    k: 1,
    fall: null,
    i,
    tm: 4 + i * 1.6,
    bina: i % 2,
    ai: svDronAi,
    onDie: () => svGuc(0.004),
  });
};
const svDronAi = (f, dt) => {
  f.tm -= dt;
  if (f.tm > 0) {
    const a = S.t * 0.9 + f.i * 0.7;
    svT1.set(Math.sin(a) * 150, 150 + Math.sin(a * 2) * 24, SV.F + 130 + Math.cos(a) * 110);
  } else if (f.bina) {
    f.he = f.he || svB.filter(b => !b.k)[(Math.random() * 60) | 0] || svB[0];
    svT1.set(f.he.x, f.he.h, f.he.z);
  } else svT1.copy(S.p).addScaledVector(fwd, S.v * 0.35);
  svT2.copy(svT1).sub(f.p);
  const d = svT2.length() || 1,
    v = f.tm > 0 ? Math.min(150, d * 1.6) : 152;
  f.vel.lerp(svT2.multiplyScalar(v / d), Math.min(1, dt * (f.tm > 0 ? 2 : 1.7)));
  f.p.addScaledVector(f.vel, dt);
  f.v = f.vel.length();
  f.yaw = Math.atan2(-f.vel.x, -f.vel.z);
  f.pit = clamp(f.vel.y / 160, -0.8, 0.6);
  if (f.tm < 0 && Math.random() < 0.3) puff(f.p.x, f.p.y, f.p.z, 0xff6a2a, 3, 0.6);
  if (f.p.y < ground(f.p.x, f.p.z) + 3 || (f.tm < 0 && f.bina && d < 22)) {
    if (f.bina && f.he && d < 60) {
      svCok(f.he);
      svGuc(-0.01);
    }
    hit(f, 999);
    return;
  }
  if (!S.dead && f.p.distanceTo(S.p) < 9) {
    hit(f, 999);
    baYara(J.hp * 0.16, 'Kamikaze dron çarptı');
  }
  if (f.tm < -7 && !f.bina) f.tm = 5;
};
/* saldırı ufosu: gemilerimizin üstünde durur, ışınıyla yakar */
const svUfo = q => {
  const m = ufoMesh(),
    I = isinYap(4);
  scene.add(m, I);
  I.visible = false;
  const f = sisFoe({
    n: 'Saldırı UFO’su',
    verb: ' düştü +',
    m,
    I,
    p: V(700 + q * 400, 330, -1900),
    hp: 520,
    r: 27,
    pt: 700,
    k: 2.6,
    ai: svUfoAi,
    fall: svUfoDus,
    onDie: () => {
      f.I.visible = false;
      svGuc(0.03);
      svCan(0.12);
    },
  });
  f.sil = () => {
    scene.remove(I);
    I.children.forEach(c => (c.geometry.dispose(), c.material.dispose()));
  };
  return f;
};
const svUfoAi = (f, dt) => {
  if (!f.G || f.G.bat || f.G.el) {
    const l = svS.gem.filter(G => !G.bat && !G.el && !foes.some(o => o !== f && o.G === G && alive(o)));
    f.G = l.sort((a, b) => Math.hypot(a.x - f.p.x, a.z - f.p.z) - Math.hypot(b.x - f.p.x, b.z - f.p.z))[0];
    f.yk = 0;
    f.I.visible = false;
  }
  const G = f.G;
  svT1.set(G ? G.x : 900, 175 + Math.sin(S.t * 1.1) * 8, G ? G.z : -900);
  svT2.copy(svT1).sub(f.p);
  const d = svT2.length() || 1;
  f.vel.lerp(svT2.multiplyScalar(Math.min(110, d) / d), Math.min(1, dt * 1.5));
  f.p.addScaledVector(f.vel, dt);
  f.v = f.vel.length();
  f.yaw += dt * 1.6;
  if (G && d < 40) {
    f.yk += dt;
    svT1.set(G.x + Math.sin(S.t * 2) * 6, 8, G.z + Math.sin(S.t * 1.3) * 60);
    isinKoy(f.I, svT2.copy(f.p).setY(f.p.y - 14), svT1, Math.min(1, f.yk));
    if (Math.random() < 0.25) blast(svT1, 1);
    svGuc(-0.0006 * dt);
    if (f.yk > 32) {
      G.bat = 0.01;
      svGuc(-0.015);
      say('Bir gemimiz battı!', 1.8);
      blast(svT1, 3);
    }
  } else f.I.visible = false;
  if (f.hp < f.mh * 0.5) dumanla(f, 22, dt);
  if (!S.dead) burstFire(f, dt, { R: 560, n: 6, rel: 2.2, sp: 340, spr: 0.07, dmg: 5 }, f.p.clone());
  if (!S.dead && S.p.distanceTo(f.p) < 30 && S.t > (SV.cz || 0)) {
    SV.cz = S.t + 1.2;
    baYara(J.hp * 0.3, 'UFO’ya çarptın');
  }
};
const svUfoDus = (f, dt) => {
  f.vel.y -= 34 * dt;
  f.p.addScaledVector(f.vel, dt);
  f.bank += dt * 0.7;
  f.yaw += dt * 3;
  dumanla(f, 18, dt);
  if (f.p.y < ground(f.p.x, f.p.z) + 6) {
    blast(f.p, 3.4, height(f.p.x, f.p.z) < 0);
    boom(false, 0.6);
    f.sil();
    scene.remove(f.m);
    f.gone = 1;
  }
};
const svUcGetir = n => {
  n = Math.min(n, 5 - foes.filter(f => f.uca && alive(f)).length);
  for (let q = 0; q < n; q++) svUcan(SV.un++, S.p.x + R1(500), 170 + q * 14, Math.max(-2000, SV.F - 330 - q * 40));
};
