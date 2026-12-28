/* Final: yıkılmış başkent, kral, beş çekirdek, başka boyut ve uzay sahnesi. */
/* çekirdekler: 0 kırmızı lazer, 1 mavi kalkan, 2 yeşil hayalet, 3 mor boyut, 4 sarı zaman */
let FI = null /* görev durumu */,
  fiS = null; /* sahne */
const FIAD = ['Kırmızı', 'Mavi', 'Yeşil', 'Mor', 'Sarı'],
  FIB = 3.1; /* kralın büyüklüğü, 300 birim boy */
const fi1 = V(),
  fi2 = V(),
  fi3 = V(),
  fi4 = new T.Color();
/* gök: 0-4 çekirdeklerin rengi, 5 kül, 6 zifiri, 7 ayna boyutu */
const fiRenk = [
    [0x5a1c16, 0xffa08a, 0x4a1c16, 0.8, 0.55, 260, 2500],
    [0x1c3052, 0x9ac4ff, 0x1c2c44, 0.8, 0.5, 280, 2600],
    [0x1d3a26, 0xa0f0b4, 0x1c3224, 0.8, 0.45, 220, 2300],
    [0x2a1244, 0xd0a0ff, 0x3a1c58, 0.9, 0.5, 500, 3000],
    [0x7a5a22, 0xffe6a0, 0x5a4420, 0.86, 0.6, 280, 2600],
    [0x4a3f3c, 0xd8c4b4, 0x40342e, 0.76, 0.5, 240, 2600],
    [0x0c0910, 0x8a7ca0, 0x1c1420, 0.6, 0.25, 180, 2600],
    [0x0c4a5a, 0xc0f4ff, 0x4a2a6a, 0.95, 0.6, 420, 2600],
  ].map(r => [new T.Color(r[0]), new T.Color(r[1]), new T.Color(r[2]), ...r.slice(3)]),
  fiRn = [new T.Color(), new T.Color(), new T.Color(), 0, 0, 0, 0];
const fiIsik = (i, k = 1) => {
  const r = fiRenk[i];
  for (let q = 0; q < 7; q++)
    if (q < 3) fiRn[q].lerp(r[q], k);
    else fiRn[q] = lerp(fiRn[q], r[q], k);
  kumYap(0.94, fiRn[0], fiRn[5], fiRn[6]);
  hemiL.color.copy(fiRn[1]);
  hemiL.groundColor.copy(fiRn[2]);
  hemiL.intensity = fiRn[3];
  sunL.intensity = fiRn[4];
};
/* beyaz parıltı; rengi malzeme verir */
let fiPt = null;
const fiSpr = (c, r = 40, o = 1) => {
  fiPt =
    fiPt ||
    tuval(64, g => {
      const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      q.addColorStop(0, 'rgba(255,255,255,1)');
      q.addColorStop(0.2, 'rgba(255,255,255,.7)');
      q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, 64, 64);
    });
  const s = new T.Sprite(
    new T.SpriteMaterial({
      map: fiPt,
      color: c,
      blending: T.AdditiveBlending,
      depthWrite: false,
      transparent: true,
      fog: false,
      opacity: o,
    }),
  );
  s.scale.setScalar(r);
  return s;
};
/* renkli ışın: dış hale, gövde, beyaz öz */
const fiIsin = (r, c) => {
  const g = isinYap(r);
  g.children[0].material.color.setHex(c);
  g.children[1].material.color.setHex(c);
  g.visible = false;
  return g;
};
const fiSil = o => {
  scene.remove(o);
  o.traverse(m => {
    if (m.material && m.material.fiK === undefined) m.material.dispose();
  });
};

/* --- Yıkık başkent: her bina değişik yükseklikte kırık --- */
const fiKir = () => {
  const A = svS.bp.array,
    B = svS.b0;
  for (const b of svB) {
    const e = 0.45 + 0.55 * svR(b.i, 3, 80),
      sx = (svR(b.i, 1, 50) - 0.5) * b.H * 0.4 * e,
      sz = (svR(b.i, 2, 50) - 0.5) * b.H * 0.4 * e;
    for (let i = b.i * 90; i < b.i * 90 + 90; i += 3) {
      if (B[i + 1] < 4.5) continue;
      const u = svR(B[i] > b.x ? 1 : 0, B[i + 2] > b.z ? 1 : 0, 51 + (b.i % 40));
      A[i] = B[i] + sx;
      A[i + 1] = 5 + b.H * (1 - e * (0.4 + u * 0.55));
      A[i + 2] = B[i + 2] + sz;
    }
    b.k = 1;
    b.h = b.H * (1 - e * 0.62);
    if (b.i % 5 === 0) svDuman(b);
  }
  svS.bp.needsUpdate = true;
};
const fiKayaL = []; /* boyuttaki yüzen kayalar: x, y, z, r */
/* boyuttaki kayalar; öfkede merkezin çevresinde döner */
const fiKayaDon = w => {
  fiKayaL.forEach((k, q) => {
    const a = k[4] + w * (q % 2 ? 1 : -0.7),
      r = k[3];
    k[0] = Math.sin(a) * k[5];
    k[2] = SVC - 120 + Math.cos(a) * k[5];
    fiS.ka.setMatrixAt(q, M(k[0], k[1], k[2], q + w, q * 2, 0, r, r * 0.8, r));
  });
  fiS.ka.instanceMatrix.needsUpdate = true;
};
const fiW = {
  off: () => true,
  height: (x, z) => (FI && FI.boy ? -200 : svY(x, z)),
  open: () => {
    svW.open();
    svOnar();
    fiKir();
    /* savaş bitti: ordular yok, gemiler sonra gelir */
    const g = new T.Group();
    if (!fiKayaL.length)
      for (let q = 0; fiKayaL.length < 40; q++) {
        const a = svR(q, 1, 90) * 6.283,
          d = 130 + svR(q, 2, 90) * 1000,
          r = 14 + svR(q, 3, 90) * 34;
        if (Math.abs(d - 340) < 90) continue;
        fiKayaL.push([0, 60 + svR(q, 4, 90) * 330, 0, r, a, d]);
      }
    const kg = new T.IcosahedronGeometry(1, 1),
      p = kg.attributes.position;
    for (let q = 0; q < p.count; q++) {
      const k = 0.8 + 0.35 * rnd(Math.round(p.getX(q) * 9), Math.round(p.getY(q) * 9 + p.getZ(q) * 31), 291);
      p.setXYZ(q, p.getX(q) * k, p.getY(q) * k, p.getZ(q) * k);
    }
    const km = new T.MeshLambertMaterial({ color: 0x7a5aa8, flatShading: true }),
      ka = new T.InstancedMesh(kg, km, fiKayaL.length);
    ka.frustumCulled = false;
    g.add(ka);
    /* ayna boyutu: çevrede dev ayna kırıkları, altta ışıklı ızgara */
    const ag = new T.OctahedronGeometry(1),
      am = new T.MeshPhongMaterial({
        color: 0xa8f0ff,
        emissive: 0x1a4a58,
        specular: 0xffffff,
        shininess: 90,
        transparent: true,
        opacity: 0.5,
        flatShading: true,
        depthWrite: false,
        side: T.DoubleSide,
      }),
      ay = new T.InstancedMesh(ag, am, 90),
      iz = new T.GridHelper(3600, 60, 0x9af0ff, 0x7a50c0),
      ayna = new T.Group();
    for (let q = 0; q < 90; q++) {
      const a = svR(q, 1, 92) * 6.283,
        d = 870 + svR(q, 2, 92) * 700,
        h = 90 + svR(q, 3, 92) * 260;
      ay.setMatrixAt(
        q,
        M(
          Math.sin(a) * d,
          svR(q, 4, 92) * 560,
          SVC - 120 + Math.cos(a) * d,
          R1(0.5),
          a + (svR(q, 5, 92) - 0.5),
          (svR(q, 6, 92) - 0.5) * 0.9,
          h * 0.36,
          h,
          5,
        ),
      );
    }
    ay.frustumCulled = false;
    iz.position.set(0, 18, SVC - 120);
    iz.material.fog = true;
    ayna.add(ay, iz);
    ayna.visible = false;
    g.add(ayna);
    g.visible = false;
    scene.add(g);
    fiS = { boy: g, ka, ayna, own: [kg, km, ka, ag, am, ay, iz.geometry, iz.material] };
    fiKayaDon(0);
    fiIsik(5);
  },
  close: () => {
    fiUzayKapa();
    scene.remove(fiS.boy);
    fiS.own.forEach(o => o.dispose());
    fiS = null;
    fiGor(true);
    svW.close();
  },
  draw: () => svW.draw(),
  map: (g, K) => {
    const X = x => clamp((x - S.p.x) * K, -140, 140),
      Z = z => clamp((z - S.p.z) * K, -140, 140);
    if (FI && FI.ayn) {
      g.fillStyle = '#0c4a5a';
      g.fillRect(-140, -140, 280, 280);
      return;
    }
    if (FI && FI.boy) {
      g.fillStyle = '#3a1c58';
      g.fillRect(-140, -140, 280, 280);
      g.fillStyle = '#a585d0';
      for (const [x, , z, r] of fiKayaL) g.fillRect(X(x) - r * K, Z(z) - r * K, r * K * 2, r * K * 2);
      return;
    }
    g.fillStyle = '#5a5148';
    g.fillRect(-140, -140, X(900) + 140, 280);
    g.fillStyle = '#8c857c';
    g.fillRect(X(-660), Z(SVC - 540), X(660) - X(-660), Z(SVC + 540) - Z(SVC - 540));
  },
};
/* dünyayı göster ya da gizle */
const fiGor = a => {
  if (svS) svS.g.visible = a;
  sea.visible = a;
  sky.visible = true;
  shadow.visible = a;
  clouds.forEach(c => (c.visible = a));
};
/* ayna boyutunda mor kayaların yerini ayna kırıkları alır */
const fiAyna = a => {
  FI.ayn = a;
  fiS.ayna.visible = a;
  fiS.ka.visible = !a;
};
const fiBoyut = a => {
  if (!!FI.boy === a) return;
  FI.boy = a;
  fiGor(!a);
  fiS.boy.visible = a;
  fiAyna(false);
};

/* --- Kral ve çekirdekleri --- */
const fiCekG = new T.OctahedronGeometry(1.9),
  FIC = [0xff3322, 0x3a8cff, 0x35e06a, 0xa040ff, 0xffd040],
  FIY = [0, 1, 3, 2, 4]; /* göğüsteki yerleri 20. görevdekiyle aynı */
/* uzaktan da seçilen göz parıltısı */
const fiGozKur = (k, c) =>
  [-1, 1].map(s => {
    const o = fiSpr(c, 9, 0.95);
    o.position.set(s * 2.2, 88, 6.4);
    k.g.add(o);
    return o;
  });
const fiKralKur = () => {
  const k = kralKur();
  k.g.children[2].visible = false;
  k.g.scale.setScalar(FIB);
  k.p = V(0, 5, SVC);
  k.yaw = Math.PI;
  /* gövde karanlıkta seçilsin */
  k.hale = fiSpr(0xffb060, 760, 0.5);
  scene.add(k.hale);
  k.goz = fiGozKur(k, 0xffd060);
  k.ck = FIC.map((c, q) => {
    const m = new T.Mesh(fiCekG, new T.MeshBasicMaterial({ color: c, fog: false })),
      s = fiSpr(c, 34, 0.8);
    scene.add(m, s);
    return { q, m, s, c, hal: 0, p: V(), v: V(), u: 0 };
  });
  return k;
};
const fiKralSil = k => {
  scene.remove(k.g);
  k.pm.dispose();
  k.as.material.dispose();
  fiSil(k.hale);
  k.goz.forEach(o => o.material.dispose());
  for (const c of k.ck) {
    fiSil(c.m);
    fiSil(c.s);
  }
};
/* hal: 0 göğüste, 1 göğüste ama kabarmış hedef, 2 kırık ve sönük, 3 film (yeri film verir). Kral hiçbirini çıkarmaz */
const fiCekKoy = (k, c, dt) => {
  const s = k.g.scale.x;
  if (c.hal < 3) {
    c.u = lerp(c.u, c.hal === 1 ? 1 : 0, Math.min(1, dt * 4));
    c.p.copy(svTasYer(FIY[c.q]));
    c.p.z += c.u * 2.4;
    c.p.applyMatrix4(k.g.matrixWorld);
    const of = FI.ofke ? 1.3 : 1;
    c.m.scale.setScalar(s * (1 + c.u * 1.5));
    if (c.hal < 2) {
      c.s.scale.setScalar(s * (11 * of + c.u * 17) * (0.93 + 0.07 * Math.sin(S.t * 8 * of + c.q)));
      c.s.material.opacity = 0.8;
      c.m.material.color.setHex(c.vur > 0 ? 0xffffff : c.c);
    } else {
      c.s.material.opacity = 0;
      c.m.material.color.setHex(c.c).multiplyScalar(0.2);
    }
    c.vur = (c.vur || 0) - dt;
  }
  if (c.hal !== 2) c.m.rotation.y += dt * (1 + c.u * 2);
  c.m.position.copy(c.p);
  c.s.position.copy(c.p);
};
const fiKralKoy = (k, dt) => {
  k.g.visible = !FI.ayn;
  k.g.position.copy(k.p).setY(k.p.y + Math.sin(S.t * 0.9) * 3);
  k.g.rotation.set(k.eg || 0, k.yaw, 0);
  k.tac.rotation.y = S.t * 0.5;
  k.g.updateMatrixWorld(true);
  k.hale.visible = !FI.boy;
  for (const c of k.ck) c.m.visible = c.s.visible = !FI.ayn;
  k.hale.position.set(0, 66, -30).applyMatrix4(k.g.matrixWorld);
  for (const c of k.ck) fiCekKoy(k, c, dt);
};
/* asanın ucu */
const fiAsaUc = (k, o) => k.as.getWorldPosition(o);

/* --- Hayalet bosslar: bir kez kurulur, tek yeşil saydam malzeme --- */
let fiHayL = null;
const fiHayMat = (c, e, o) => {
  const m = new T.MeshLambertMaterial({
    color: c,
    emissive: e,
    transparent: true,
    opacity: o,
    depthWrite: false,
    flatShading: true,
  });
  m.fiK = 1;
  return m;
};
const fiHayM = fiHayMat(0x4dff96, 0x1c8a48, 0.55);
/* i boss, n kaçıncı kopyası */
const fiHay = (i, n = 0) => {
  fiHayL = fiHayL || {};
  const k = i + '-' + n;
  if (!fiHayL[k]) {
    const m = i === 0 ? new T.Mesh(akrepG) : i === 1 ? devKart() : gozKart(),
      g = new T.Group();
    m.traverse(o => o.isMesh && (o.material = fiHayM));
    g.add(m);
    fiHayL[k] = g;
  }
  return fiHayL[k];
};

/* --- Öfkenin yaratıkları: ejder, kraken, dört kollu iskelet dev --- */
const fiYarM = fiHayMat(0x7dffd0, 0x0f9a6a, 0.82);
fiYarM.depthWrite = true;
const fiKoni = (r, h) => new T.ConeGeometry(r, h, 5);
const fiEjBasG = merge([
    [ball(9, 9, 7), 0xffffff, M(0, 1, 4, 0, 0, 0, 1, 0.9, 1.2)],
    [box(10, 5, 20), 0xd8ffe8, M(0, 1, -11, 0.06)],
    [box(8, 2.4, 18), 0x9fd8b8, M(0, -5.5, -9, -0.22)],
    ...[-1, 1].flatMap(k => [
      [fiKoni(2.2, 20), 0xe8fff0, M(k * 6, 11, 13, 1.1, 0, k * -0.35)],
      [fiKoni(1.4, 12), 0xe8fff0, M(k * 9, 3, 13, 1.35, 0, k * -0.7)],
      [ball(1.9, 6, 5), 0xffffff, M(k * 5.4, 5, -5)],
      ...[0, 1, 2, 3].map(q => [fiKoni(0.8, 3.6), 0xffffff, M(k * 3.8, -2.6, -19 + q * 4, Math.PI)]),
    ]),
  ]),
  fiEjGovG = merge([
    [ball(8.4, 8, 6), 0xffffff, M(0, 0, 0, 0, 0, 0, 1, 1, 1.25)],
    [fiKoni(2.4, 10), 0xd8ffe8, M(0, 10, 2, 0.5)],
    [box(9, 2, 9), 0x9fd8b8, M(0, -7, 0)],
  ]),
  fiEjKanG = (() => {
    /* sağ kanat: kemikler ve aralarında zar */
    const l = [];
    for (let q = 0; q < 4; q++) {
      const a = -0.5 + q * 0.42,
        L = 74 - q * 9;
      l.push([cyl(0.6, 1.5, L, 5), 0xe8fff0, M((Math.cos(a) * L) / 2, 0, (Math.sin(a) * L) / 2, 0, -a, Math.PI / 2)]);
      l.push([
        box(L * 0.9, 0.5, L * 0.36),
        0x9fd8b8,
        M(Math.cos(a + 0.2) * L * 0.46, -0.6, Math.sin(a + 0.2) * L * 0.46, 0, -a - 0.2),
      ]);
    }
    return merge(l);
  })(),
  fiKrG = merge([
    [ball(26, 11, 9), 0xffffff, M(0, 26, 0, 0, 0, 0, 1, 1.55, 1)],
    [fiKoni(15, 40), 0xd8ffe8, M(0, 74)],
    [ball(20, 10, 7), 0x9fd8b8, M(0, -4, 0, 0, 0, 0, 1.15, 0.7, 1.15)],
    ...[-1, 1].flatMap(k => [
      [box(26, 1.6, 20), 0xd8ffe8, M(k * 24, 62, 0, 0, 0, k * -0.5)],
      [ball(6.5, 9, 7), 0x0a3a28, M(k * 13, 12, -21)],
      [ball(3, 7, 5), 0xffffff, M(k * 13, 12, -26.4)],
    ]),
    ...[0, 1, 2, 3, 4, 5].map(q => [
      fiKoni(2, 9),
      0xffffff,
      M(Math.sin(q * 1.05) * 6, -12, -14 + Math.cos(q * 1.05) * 6, Math.PI),
    ]),
  ]),
  fiKrKolG = merge([
    [cyl(5, 6, 17, 7), 0xffffff, M()],
    [ball(2.6, 6, 4), 0x9fd8b8, M(0, 0, -5)],
  ]),
  fiDvG = merge([
    [box(26, 12, 16), 0xd8ffe8, M(0, -58)],
    ...[0, 1, 2, 3, 4, 5, 6].map(q => [box(9, 9, 9), q % 2 ? 0xffffff : 0x9fd8b8, M(0, -48 + q * 12.5, 4)]),
    ...[0, 1, 2, 3, 4].flatMap(q =>
      [-1, 1].map(k => [
        new T.TorusGeometry(21 + q * 1.6, 2, 5, 9, 2.5),
        0xffffff,
        M(k * 2, -20 + q * 11, 0, Math.PI / 2, 0, k > 0 ? -1.25 : 1.9),
      ]),
    ),
    [box(74, 9, 12), 0xffffff, M(0, 36, 3)],
    [ball(15, 9, 8), 0xffffff, M(0, 60, -3, 0, 0, 0, 1, 1.1, 1.1)],
    [box(17, 8, 14), 0xd8ffe8, M(0, 45, -8)],
    ...[-1, 1].flatMap(k => [
      [ball(4.4, 7, 5), 0x0a3a28, M(k * 6, 61, -17)],
      [ball(2, 6, 4), 0xffffff, M(k * 6, 61, -21)],
      [fiKoni(4, 36), 0xe8fff0, M(k * 17, 82, 0, 0, 0, k * -0.7)],
      [cyl(5, 4, 46, 6), 0xffffff, M(k * 11, -84, 0)],
      [cyl(4, 6, 48, 6), 0xd8ffe8, M(k * 11, -130, 0)],
      [box(14, 7, 26), 0x9fd8b8, M(k * 11, -153, -6)],
    ]),
  ]),
  fiDvKolG = merge([
    [cyl(4, 5, 46, 6), 0xffffff, M(0, -23)],
    [ball(6, 7, 5), 0x9fd8b8, M(0, -47)],
    [cyl(5, 3.4, 44, 6), 0xffffff, M(0, -66, -10, 0.5)],
    ...[-1, 0, 1].map(k => [fiKoni(2.4, 18), 0xe8fff0, M(k * 5, -94, -22, Math.PI + 0.4, 0, k * 0.2)]),
  ]);
/* 0 ejder (parçaları dünyada dizilir), 1 kraken, 2 iskelet dev; her birinden bir tane kurulur */
let fiYarL = null;
const fiYar = i => {
  fiYarL = fiYarL || [];
  if (fiYarL[i]) return fiYarL[i];
  const g = new T.Group(),
    e = (G, x = 0, y = 0, z = 0) => {
      const m = new T.Mesh(G, fiYarM);
      m.position.set(x, y, z);
      m.frustumCulled = false;
      g.add(m);
      return m;
    };
  if (i === 0) {
    g.bas = e(fiEjBasG);
    g.gov = Array.from({ length: 18 }, () => e(fiEjGovG));
    g.kan = [e(fiEjKanG), e(fiEjKanG)];
  } else if (i === 1) {
    e(fiKrG);
    g.kol = new T.InstancedMesh(fiKrKolG, fiYarM, 72);
    g.kol.frustumCulled = false;
    g.add(g.kol);
  } else {
    e(fiDvG);
    g.kol = [
      [-38, 36],
      [38, 36],
      [-32, 12],
      [32, 12],
    ].map(([x, y]) => e(fiDvKolG, x, y, 3));
  }
  g.goz = [fiSpr(0xd0fff0, i === 0 ? 22 : 30, 0.9), fiSpr(0xd0fff0, i === 0 ? 22 : 30, 0.9)];
  const G0 = [
    [5.4, 5, -8],
    [13, 12, -30],
    [6, 61, -24],
  ][i];
  g.goz.forEach((o, q) => {
    o.position.set(q ? G0[0] : -G0[0], G0[1], G0[2]);
    (i === 0 ? g.bas : g).add(o);
  });
  return (fiYarL[i] = g);
};

/* --- Kırılma ve saat: aynı sahne geri sarmada tersten oynar --- */
const FIKN = 56,
  FIKT = 1.7; /* çatlama biter, çekirdek patlar */
const fiKirKur = () => {
  const own = [],
    g = new T.Group(),
    add = o => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, ...o }),
    pg = new T.TetrahedronGeometry(1),
    pm = add({ color: 0xffffff }),
    par = new T.InstancedMesh(pg, pm, FIKN),
    rg = new T.RingGeometry(0.9, 1, 72),
    rm = add({ blending: T.AdditiveBlending }),
    hal = new T.Mesh(rg, rm),
    km = add({ wireframe: true, blending: T.AdditiveBlending }),
    kur = new T.Mesh(sphG, km),
    isik = Array.from({ length: 7 }, () => fiIsin(1.5, 0xffffff)),
    par2 = fiSpr(0xffffff, 10, 0);
  par.frustumCulled = false;
  g.add(par, hal, kur, par2, ...isik);
  /* altın saat: çember, on iki çizgi, iki kol */
  const sm = add({ color: 0xffd040, blending: T.AdditiveBlending, opacity: 0.85 }),
    saat = new T.Group(),
    pr = [];
  const ek = (G, x, y, r) => {
    const m = new T.Mesh(G, sm);
    m.position.set(x, y, 0);
    m.rotation.z = r;
    m.y0 = V(x, y, 0);
    saat.add(m);
    own.push(G);
    pr.push(m);
    return m;
  };
  for (let q = 0; q < 12; q++) {
    const a = (q / 12) * 6.283;
    ek(new T.TorusGeometry(62, 1.3, 4, 8, 0.5), 0, 0, a);
    ek(new T.BoxGeometry(q % 3 ? 1.8 : 3.4, q % 3 ? 7 : 13, 1), Math.sin(a) * 52, Math.cos(a) * 52, -a);
  }
  ek(new T.TorusGeometry(36, 0.6, 4, 60), 0, 0, 0);
  const uz = ek(new T.BoxGeometry(2.4, 50, 1).translate(0, 22, 0), 0, 0, 0),
    ki = ek(new T.BoxGeometry(3.6, 32, 1).translate(0, 13, 0), 0, 0, 0);
  g.add(saat);
  own.push(pg, pm, rg, rm, km, sm, par2.material, par);
  scene.add(g);
  g.children.forEach(o => (o.visible = false));
  return { g, own, par, pm, hal, rm, kur, km, isik, par2, saat, sm, pr, uz, ki };
};
const fiKirSil = k => {
  scene.remove(k.g);
  k.own.forEach(o => o.dispose());
  for (const g of k.isik)
    g.children.forEach(m => {
      m.geometry.dispose();
      m.material.dispose();
    });
};
const fiKirGizle = () => {
  FI.kr.g.children.forEach(o => (o.visible = false));
  for (const i of [0, 1, 2]) scene.remove(fiHay(i));
};
/* a: kolların açısı, o: görünürlük, d: dağılma (0 sağlam) */
const fiSaatKoy = (a, o, d = 0) => {
  const k = FI.kr,
    K = FI.K,
    s = K.g.scale.x;
  k.saat.visible = o > 0.01;
  k.saat.position.set(0, 66, -34).applyMatrix4(K.g.matrixWorld);
  k.saat.rotation.y = K.yaw;
  k.saat.scale.setScalar(s * 1.25);
  k.sm.opacity = o * 0.85;
  k.uz.rotation.z = a;
  k.ki.rotation.z = a / 12;
  k.pr.forEach((m, q) => {
    const c = q * 2.4;
    m.position.set(
      m.y0.x * (1 + d) + Math.sin(c) * d * 34,
      m.y0.y * (1 + d) + Math.cos(c) * d * 34 - d * d * 14,
      d * 20 * Math.sin(q * 1.7),
    );
  });
};
/* q çekirdeği, kırılma filminin t. saniyesi. Saf zaman işlevi: tersine de oynar */
const fiKirGoster = (q, t, dt) => {
  const K = FI.K,
    k = FI.kr,
    c = K.ck[q],
    y = FI.krp[q],
    e = t - FIKT;
  if (q === 3) fiBoyut(e < 0);
  K.g.scale.setScalar(q === 3 && e < 0 ? 1.7 : FIB);
  if (q === 3 && e >= 0) K.p.set(0, 5, SVC);
  else K.p.copy(y.p);
  K.yaw = y.yaw;
  c.hal = e < 0 ? 1 : 2;
  if (e < 0) c.u = 1;
  for (const o of K.ck) if (o !== c) o.u = 0;
  K.eg = e < 0 ? Math.sin(t * 46) * 0.012 * t : -0.2 * Math.min(1, e * 5) * Math.exp(-e * 0.7);
  K.kol.rotation.x = e < 0 ? -1.2 + Math.sin(t * 31) * 0.05 * t : lerp(-2.7, -0.4, adim(e, 0.5, 2.4));
  fiKralKoy(K, dt);
  const s = K.g.scale.x,
    r0 = 5.2 * s,
    p = c.p;
  /* kabuk: önce titrer, sonra cam gibi dağılır */
  k.par.visible = e < 3;
  k.pm.color.setHex(c.c).lerp(fi4.setHex(0xffffff), 0.35);
  k.pm.opacity = e < 0 ? 0.25 + 0.5 * (t / FIKT) : Math.max(0, 1 - e / 3);
  for (let i = 0; i < FIKN; i++) {
    const v = 1 - ((i + 0.5) / FIKN) * 2,
      a = i * 2.4,
      h = Math.sqrt(1 - v * v),
      u = Math.max(0, e),
      R =
        r0 * (1 + (e < 0 ? 0.1 * (t / FIKT) * Math.sin(t * 60 + i) : 0)) +
        (26 + svR(i, 1, 98) * 90) * (1 - Math.exp(-u * 1.6)),
      z = s * (0.8 + svR(i, 2, 98) * 1.3);
    k.par.setMatrixAt(
      i,
      M(
        p.x + Math.cos(a) * h * R,
        p.y + v * R - 26 * u * u,
        p.z + Math.sin(a) * h * R,
        a + u * 5,
        i + u * 4,
        u * 3,
        z,
        z * 0.45,
        z * 1.5,
      ),
    );
  }
  k.par.instanceMatrix.needsUpdate = true;
  /* çatlaklardan sızan ışık */
  k.isik.forEach((g, i) => {
    const b = 0.25 + i * 0.17;
    g.visible = t > b && e < 0.18;
    if (!g.visible) return;
    g.children[0].material.color.setHex(c.c);
    g.children[1].material.color.setHex(c.c);
    fi1.set(Math.sin(K.yaw), 0, Math.cos(K.yaw)).multiplyScalar(0.7);
    fi1.x += Math.sin(i * 2.4) * 0.9;
    fi1.y += Math.cos(i * 2.4) * 0.9;
    fi1.z += Math.sin(i * 1.3) * 0.3;
    isinKoy(g, p, fi2.copy(p).addScaledVector(fi1, (t - b) * 120 * s), Math.min(1, (t - b) * 3) * (s / FIB));
  });
  /* ışık patlaması, halka ve küre */
  k.par2.visible = e > -0.5 && e < 1.6;
  k.par2.position.copy(p);
  k.par2.material.color.setHex(c.c).lerp(fi4, 0.4);
  k.par2.material.opacity = e < 0 ? (e + 0.5) * 1.2 : Math.max(0, 1 - e / 1.6);
  k.par2.scale.setScalar(e < 0 ? 60 : 160 + 620 * (1 - Math.exp(-e * 3)));
  k.hal.visible = k.kur.visible = e > 0 && e < 2.4;
  if (e > 0) {
    const u = 1 - Math.exp(-e * 1.5);
    k.hal.position.copy(p);
    k.hal.rotation.set(1.35, 0.3, 0);
    k.hal.scale.setScalar(20 + 760 * u);
    k.rm.color.setHex(c.c);
    k.rm.opacity = Math.max(0, 1 - e / 2.2);
    k.kur.position.copy(p);
    k.kur.scale.setScalar(20 + 430 * u);
    k.kur.rotation.y = e * 0.6;
    k.km.color.setHex(c.c);
    k.km.opacity = Math.max(0, 0.7 - e / 2.6);
  }
  /* yeşil: tutsak hayaletler özgür kalıp göğe yükselir */
  if (q === 2)
    for (const i of [0, 1, 2]) {
      const g = fiHay(i),
        a = i * 2.1 + e * 0.8;
      if (e < 0) scene.remove(g);
      else {
        scene.add(g);
        g.position.set(K.p.x + Math.sin(a) * 130, 90 + e * 95 + i * 25, K.p.z - 30 + Math.cos(a) * 130);
        g.rotation.set(0, a, 0);
        g.scale.setScalar(Math.max(0.01, 0.8 * (1 - e / 4.6)));
      }
    }
  /* sarı: zamanın saati paramparça olur */
  if (q === 4)
    fiSaatKoy(
      -t * (6 - 2 * Math.min(t, FIKT)),
      e < 0 ? Math.min(1, t * 2) : Math.max(0, 1 - e / 2.8),
      e < 0 ? 0 : e * 1.1,
    );
};
const fiKirCam = (q, t) => {
  const K = FI.K,
    c = cam.position,
    p = K.ck[q].p,
    s = K.g.scale.x / FIB,
    v = adim(t, FIKT + 0.1, FIKT + 1.2),
    d = lerp(lerp(125, 82, Math.min(1, t / FIKT)) * s, 370, v);
  fi1.set(Math.sin(K.yaw + 0.22), 0, Math.cos(K.yaw + 0.22));
  c.copy(p).addScaledVector(fi1, d);
  c.y += lerp(-8, 20, v);
  t3.copy(p);
  t3.y += 14 * v;
};

/* --- Kalkan kulesi --- */
const fiKulG = merge([
  [cyl(9, 13, 8, 8), 0x20202a, M(0, 4)],
  [cyl(3.6, 6, 34, 6), 0x15151b, M(0, 24)],
  ...[0, 1, 2].map(q => [
    new T.ConeGeometry(2.4, 18, 4),
    0xb98a2e,
    M(Math.sin(q * 2.09) * 7, 40, Math.cos(q * 2.09) * 7, Math.cos(q * 2.09) * -0.35, 0, Math.sin(q * 2.09) * 0.35),
  ]),
  [new T.OctahedronGeometry(6), 0x3a8cff, M(0, 50)],
]);

/* --- Uzay: dünya, yıldızlar ve savrulan enkaz --- */
let fiU = null;
/* dünya: her yüz kalın bir kama; e büyüdükçe kıtalar parça parça açılır */
const fiDunyaKur = () => {
  const ico = new T.IcosahedronGeometry(100, 7),
    p = ico.attributes.position,
    P = [],
    C = [],
    D = [],
    N = [],
    K = Array.from({ length: 46 }, (_, q) => {
      const y = 1 - ((q + 0.5) / 46) * 2,
        r = Math.sqrt(1 - y * y);
      return V(Math.cos(q * 2.4) * r, y, Math.sin(q * 2.4) * r);
    }),
    a = [V(), V(), V()],
    i = [V(), V(), V()],
    o = V(),
    n = V(),
    ekle = (u, v, w, c, k, e) => {
      n.copy(v).sub(u).cross(fi3.copy(w).sub(u)).normalize();
      for (const t of [u, v, w]) {
        P.push(t.x, t.y, t.z);
        C.push(c.r, c.g, c.b);
        N.push(n.x, n.y, n.z);
        D.push(K[k].x, K[k].y, K[k].z, k + (e ? 0.5 : 0));
      }
    },
    kara = new T.Color(),
    ic = new T.Color();
  for (let q = 0; q < p.count; q += 3) {
    o.set(0, 0, 0);
    for (let w = 0; w < 3; w++) {
      a[w].fromBufferAttribute(p, q + w).normalize();
      o.add(a[w]);
    }
    o.normalize();
    let k = 0;
    for (let w = 1; w < K.length; w++) if (K[w].dot(o) > K[k].dot(o)) k = w;
    const h =
        Math.sin(o.x * 3.1 + 1.2) * Math.cos(o.y * 3.7) +
        0.6 * Math.sin(o.z * 5.3 + o.x * 4.1) +
        0.35 * Math.sin(o.y * 11 + o.z * 9),
      b = Math.abs(o.y) > 0.86 ? 0xf0f6ff : h > 0.75 ? 0x9a8458 : h > 0.22 ? 0x4c8a48 : h > 0.12 ? 0xcdb67a : 0x1f5f96;
    kara.setHex(b).multiplyScalar(0.92 + 0.16 * svR(q, 1, 95));
    const R = 100 + (h > 0.12 ? 1.3 : 0) + (h > 0.75 ? 1.6 : 0);
    for (let w = 0; w < 3; w++) {
      a[w].multiplyScalar(R);
      i[w].copy(a[w]).multiplyScalar(0.66);
    }
    ekle(a[0], a[1], a[2], kara, k, 0);
    ic.setRGB(1, 0.34 + 0.3 * svR(q, 2, 95), 0.08);
    for (let w = 0; w < 3; w++) {
      const v = (w + 1) % 3;
      ekle(a[v], a[w], i[w], ic, k, 1);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  g.setAttribute('d', new T.Float32BufferAttribute(D, 4));
  ico.dispose();
  const m = new T.ShaderMaterial({
    uniforms: { e: { value: 0 }, s: { value: V(-0.6, 0.45, 0.66).normalize() }, k: { value: 0 } },
    side: T.DoubleSide,
    vertexShader: `attribute vec4 d;attribute vec3 color;uniform float e;varying vec3 c,n;varying float f;
vec3 R(vec3 v,vec3 a,float q){return v*cos(q)+cross(a,v)*sin(q)+a*dot(a,v)*(1.-cos(q));}
void main(){float r=fract(sin(floor(d.w)*12.99)*437.5),r2=fract(sin(floor(d.w)*78.2)*437.5);f=step(.25,fract(d.w));vec3 ax=normalize(vec3(r-.5,r2-.5,.35-r*r2)),o=d.xyz*84.;
float w=e*(.5+r*1.1);vec3 v=R(position-o,ax,w*(r2-.5)*3.2)+o+d.xyz*w*150.;n=normalize(mat3(modelMatrix)*R(normal,ax,w*(r2-.5)*3.2));c=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
    fragmentShader:
      'uniform vec3 s;uniform float k;varying vec3 c,n;varying float f;void main(){float l=max(dot(normalize(n),s),0.);vec3 q=mix(c*(.1+.95*l),c*1.15,f);gl_FragColor=vec4(q+vec3(1.,.5,.15)*k*(1.-f),1.);}',
  });
  const M1 = new T.Mesh(g, m);
  M1.frustumCulled = false;
  return M1;
};
/* kopuk baş: kırık boynunda kor, gözleri sönük */
const fiKafaG = merge([
  [cyl(2.6, 3.8, 5, 8), KRS, M(0, -8)],
  [cyl(2.2, 3, 0.8, 7), 0xff6a1c, M(0, -10.6, 0, 0.1)],
  ...[0, 1, 2, 3, 4].map(q => [
    new T.ConeGeometry(0.9, 4 + (q % 3), 4),
    q % 2 ? 0x20202a : KRS,
    M(Math.sin(q * 1.26) * 2.6, -11.6, Math.cos(q * 1.26) * 2.6, Math.PI, 0, Math.sin(q) * 0.3),
  ]),
  [ball(5.4, 12, 9), 0x20202a, M(0, 0, 0, 0, 0, 0, 0.82, 1.3, 0.95)],
  [box(1, 8, 1.4), KRG, M(0, 3, 4.6, -0.2)],
  ...[-1, 1].map(s => [box(1.6, 9, 3), KRG, M(s * 4.4, -1, 1, 0, 0, s * 0.08)]),
  ...[-1, 1].map(s => [box(2.6, 0.7, 0.6), 0x4a3a24, M(s * 2, 1, 4.9, 0, 0, s * 0.28)]),
  /* taç: kırık */
  [new T.TorusGeometry(6.4, 0.6, 5, 16, 3.4).rotateX(Math.PI / 2), KRG, M(0, 9.6, 0, 0.16, 0.6)],
  ...[0, 1, 2, 3].map(q => [
    new T.ConeGeometry(0.9, q % 3 ? 6 : 10, 4),
    KRG,
    M(Math.cos(q * 0.8 + 0.4) * 6.4, q % 3 ? 12 : 14, -Math.sin(q * 0.8 + 0.4) * 6.4, 0.16),
  ]),
]);
const fiAsaG = merge([
  [cyl(0.9, 0.9, 58, 7), KRG, M(0, -8)],
  [new T.ConeGeometry(0.9, 5, 5), 0xff6a1c, M(0.3, -39, 0, Math.PI)],
  [new T.TorusGeometry(6.4, 1, 6, 16, 3.1), KRG, M(0, 27, 0, 0, 0, 0.9)],
  [box(3, 4, 3), 0x20202a, M(0, 18)],
]);
const fiUzayKur = () => {
  if (fiU) return fiU;
  const g = new T.Group(),
    own = [],
    n = 1500,
    P = [],
    C = [];
  for (let q = 0; q < n; q++) {
    const y = svR(q, 1, 96) * 2 - 1,
      a = svR(q, 2, 96) * 6.283,
      r = Math.sqrt(1 - y * y),
      k = 0.35 + 0.65 * svR(q, 3, 96) ** 2;
    P.push(Math.cos(a) * r * 3000, y * 3000, Math.sin(a) * r * 3000);
    C.push(k, k * (0.9 + 0.1 * svR(q, 4, 96)), k * (0.85 + 0.3 * svR(q, 5, 96)));
  }
  const yg = new T.BufferGeometry();
  yg.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  yg.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  const ym = new T.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, fog: false }),
    yil = new T.Points(yg, ym);
  yil.frustumCulled = false;
  g.add(yil);
  own.push(yg, ym);
  const dun = fiDunyaKur();
  own.push(dun.geometry, dun.material);
  g.add(dun);
  /* patlamanın ateş topu ve halkası */
  const ates = svKubKur(g);
  own.push(ates.geometry, ates.material);
  const hg = new T.RingGeometry(0.86, 1, 90),
    hm = new T.MeshBasicMaterial({
      color: 0xffd8a0,
      transparent: true,
      opacity: 0,
      side: T.DoubleSide,
      depthWrite: false,
      fog: false,
      blending: T.AdditiveBlending,
    }),
    hal = new T.Mesh(hg, hm);
  hal.rotation.set(1.25, 0.25, 0);
  g.add(hal);
  own.push(hg, hm);
  const nok = fiSpr(0xffe6b0, 10, 0);
  nok.material.depthTest = false;
  g.add(nok);
  own.push(nok.material);
  /* enkaz: tank, gemi, füze, top namlusu, bina parçası, uçak */
  const em = new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, fog: false, shininess: 20 }),
    top = merge([
      [cyl(1.2, 1.6, 16, 8), 0x3b4038, M(0, 0, -5, Math.PI / 2)],
      [box(5, 4, 6), 0x5b6a44, M(0, 0, 4)],
      [box(1, 3, 7), 0x24272d, M(3.4, -1, 3)],
    ]),
    bl = merge([
      [box(9, 12, 8), 0x8b8076, M()],
      ...[-1, 0, 1].flatMap(y => [-2.6, 0, 2.6].map(x => [box(1.6, 2, 0.3), 0x2f4a60, M(x, y * 3.6, 4.1)])),
      [box(12, 1, 1), 0x6d7480, M(3, 5, 2, 0, 0.3, 0.2)],
    ]);
  own.push(em, top, bl);
  const enk = [
    [svTankG, 26, 1],
    [destG, 9, 1],
    [mslG, 60, 3.4],
    [top, 40, 1],
    [bl, 60, 1.2],
    [svUcakG, 20, 1.3],
    [svOrG, 16, 1.2],
    [baKosG, 40, 1.3],
  ].map(([G, k, b], t) => {
    const I = new T.InstancedMesh(G, em, k),
      l = Array.from({ length: k }, (_, q) => {
        const a = svR(q, 1, 100 + t) * 6.283,
          y = (svR(q, 2, 100 + t) - 0.5) * 1.5,
          r = 0.35 + svR(q, 3, 100 + t) * 0.8;
        return {
          v: V(Math.cos(a) * r, y * 0.6, 0.5 + svR(q, 4, 100 + t) * 1.6).multiplyScalar(62),
          d: svR(q, 5, 100 + t) * 3.4,
          b: b * (0.6 + svR(q, 6, 100 + t) * 0.7) * 0.8,
          w: 0.5 + svR(q, 7, 100 + t) * 2,
        };
      });
    I.frustumCulled = false;
    g.add(I);
    own.push(I);
    return { I, l };
  });
  /* kralın başı ve asası */
  const kafa = new T.Mesh(fiKafaG, em),
    asa = new T.Mesh(fiAsaG, em);
  g.add(kafa, asa);
  /* uçağımız: bütün modeli keserek paramparça */
  const [u1, u2] = kesGeo(J.g.index ? J.g.toNonIndexed() : J.g, 2, 0.6),
    [u3, u4] = kesGeo(u1, 0, -1.3),
    [u5, u6] = kesGeo(u4, 0, 1.4),
    [u7, u8] = kesGeo(u2, 0, 0.1);
  u1.dispose();
  u2.dispose();
  u4.dispose();
  const uc = new T.Group(),
    pm = phong.clone();
  pm.fog = false;
  own.push(pm);
  for (const q of [u3, u5, u6, u7, u8]) {
    q.computeBoundingBox();
    const c = q.boundingBox.getCenter(new T.Vector3()),
      m = new T.Mesh(q.translate(-c.x, -c.y, -c.z), pm);
    m.c = c;
    uc.add(m);
    own.push(q);
  }
  g.add(uc);
  g.position.set(0, 9000, 0);
  scene.add(g);
  return (fiU = { g, own, yil, dun, ates, hal, nok, enk, kafa, asa, uc });
};
const fiUzayAc = () => {
  fiUzayKur();
  fiGor(false);
  sky.visible = false;
  fiS.boy.visible = false;
  fiS.fog = scene.fog;
  hemiL.color.setHex(0x9ab0d8);
  hemiL.groundColor.setHex(0x20242e);
  hemiL.intensity = 0.42;
  sunL.intensity = 1.15;
  sunL.position.set(-0.6, 0.45, 0.66);
  scene.fog.near = 1e6;
  scene.fog.far = 2e6;
};
const fiUzayKapa = () => {
  sunL.position.set(-0.7, 0.9, 0.25);
  sky.visible = true;
  if (!fiU) return;
  scene.remove(fiU.g);
  fiU.own.forEach(o => o.dispose());
  fiU = null;
};
