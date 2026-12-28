/* Sürü: tek beyinle yönetilen dron sürüleri. Şekle girip saldırırlar, beyin ölünce hepsi düşer. Sonunda Kovan. */
let SU = null /* ph evre, w sürü no, G sürü, K kovan, d dronlar, hak kalan can */,
  suS = null; /* sahne: türbinler, dron kümeleri, yağmur, şimşek */
const DRN = 170 /* aynı anda en çok dron */,
  SUZ = -1700,
  SUC = { beyin: 260, sahte: 90, kapi: 250, kalp: 950 },
  suRenk = new T.Color(0x76838f);
/* --- Dünya --- */
const TUL = [],
  PLA = [
    [0, SUZ + 30],
    [-760, SUZ - 480],
    [690, SUZ + 560],
  ],
  KAY = [
    [-420, SUZ + 740, 1.5],
    [520, SUZ - 700, 2],
    [-980, SUZ + 160, 1.7],
    [950, SUZ - 90, 1.3],
    [-240, SUZ - 860, 1.2],
    [180, SUZ + 900, 1],
  ];
for (let i = -3; i <= 3; i++)
  for (let j = -3; j <= 3; j++) {
    const x = i * 300 + (j % 2 ? 150 : 0) + (rnd(i, j, 71) - 0.5) * 70,
      z = SUZ + j * 270 + (rnd(i, j, 72) - 0.5) * 60;
    if (PLA.concat(KAY).some(q => Math.hypot(q[0] - x, q[1] - z) < 120)) continue;
    TUL.push({ x, z, f: rnd(i, j, 73) * 6, hiz: 1.1 + rnd(i, j, 74) * 0.5 });
  }
const suY = (x, z) => {
  for (const [a, b] of PLA) if (Math.abs(x - a) < 28 && Math.abs(z - b) < 38) return 23;
  for (const [a, b, k] of KAY) {
    const d = Math.hypot(x - a, z - b) / (32 * k);
    if (d < 1) return 25 * k * (1 - d * d) + 1;
  }
  return -9;
};
const YAG = 240;
const suW = {
  off: () => true,
  height: suY,
  open: () => {
    const g = new T.Group(),
      own = [],
      cok = (G, mat, n) => {
        const I = new T.InstancedMesh(G, mat, n);
        I.frustumCulled = false;
        g.add(I);
        own.push(I);
        return I;
      };
    const gov = cok(tuG, matF, TUL.length),
      kan = cok(tuK, matF, TUL.length),
      pla = cok(plaG, matF, PLA.length),
      kay = cok(denKayaG, matF, KAY.length);
    TUL.forEach((t, q) => gov.setMatrixAt(q, M(t.x, 0, t.z)));
    PLA.forEach((p, q) => pla.setMatrixAt(q, M(p[0], 0, p[1])));
    KAY.forEach((p, q) => kay.setMatrixAt(q, M(p[0], 0, p[1], 0, q, 0, p[2])));
    /* renkli kopyalar ayrı malzeme ister */
    const dr = cok(drG, matF.clone(), DRN),
      goz = cok(drGoz, new T.MeshBasicMaterial({ color: 0xffffff }), DRN);
    for (let q = 0; q < DRN; q++) {
      goz.setColorAt(q, tc.setHex(KOR));
      dr.setColorAt(q, tc.setHex(0xffffff));
    }
    /* renk dizisinin boyu sayıya göre açılır, o yüzden sıfırlama en sonda */
    dr.count = goz.count = 0;
    /* yağmur çizgileri kameranın çevresinde döner */
    const yg = new T.BufferGeometry(),
      yp = new Float32Array(YAG * 3);
    for (let q = 0; q < yp.length; q++) yp[q] = Math.random() * 160;
    yg.setAttribute('position', new T.BufferAttribute(new Float32Array(YAG * 6), 3));
    const yag = new T.LineSegments(
      yg,
      new T.LineBasicMaterial({ color: 0xcfdbe6, transparent: true, opacity: 0.42, fog: false }),
    );
    yag.frustumCulled = false;
    /* şimşek kolu */
    const sg = new T.BufferGeometry();
    sg.setAttribute('position', new T.BufferAttribute(new Float32Array(16 * 9), 3));
    const sim = new T.Mesh(
      sg,
      new T.MeshBasicMaterial({ color: 0xe6efff, fog: false, side: T.DoubleSide, transparent: true }),
    );
    sim.frustumCulled = false;
    sim.visible = false;
    g.add(yag, sim);
    scene.add(g);
    kumYap(1, suRenk, 120, 1650);
    sunL.intensity = 0.62;
    cloudM.color.setHex(0x7f8b98);
    cloudM.emissive.setHex(0x252c35);
    suS = { g, own, gov, kan, dr, goz, yag, yp, sim, st: 3, sl: 0, son: 0 };
    suS.at = [yg, sg, yag.material, sim.material, goz.material, dr.material];
  },
  close: () => {
    kumYap(0);
    cloudM.color.setHex(0xffffff);
    cloudM.emissive.setHex(0x7a5548);
    hemiL.intensity = 0.72;
    scene.remove(suS.g);
    suS.own.forEach(o => o.dispose());
    suS.at.forEach(o => o.dispose());
    suS = null;
  },
  draw: () => {
    const s = suS,
      dt = clamp(S.t - s.son, 0, 0.1),
      c = cam.position;
    s.son = S.t;
    TUL.forEach((t, q) => {
      t.a = S.t * t.hiz + t.f;
      s.kan.setMatrixAt(q, M(t.x, TUKH, t.z - 7, 0, 0, t.a));
    });
    s.kan.instanceMatrix.needsUpdate = true;
    /* yağmur */
    const a = s.yag.geometry.attributes.position,
      w = (v, o) => ((((v - o) % 160) + 160) % 160) - 80 + o;
    for (let q = 0; q < YAG; q++) {
      s.yp[q * 3 + 1] -= dt * 150;
      s.yp[q * 3] += dt * 26;
      const x = w(s.yp[q * 3], c.x),
        y = w(s.yp[q * 3 + 1], c.y),
        z = w(s.yp[q * 3 + 2], c.z);
      a.setXYZ(q * 2, x, y, z);
      a.setXYZ(q * 2 + 1, x - 0.8, y + 4.6, z);
    }
    a.needsUpdate = true;
    /* uzakta şimşek: göğü çok hafif aydınlatır */
    s.sl = Math.max(0, s.sl - dt);
    if ((s.st -= dt) < 0) {
      s.st = 5 + Math.random() * 7;
      s.sl = 0.45;
      const p = s.sim.geometry.attributes.position,
        y0 = Math.random() * 6.28,
        x0 = c.x + Math.sin(y0) * 1300,
        z0 = c.z + Math.cos(y0) * 1300,
        ux = Math.cos(y0),
        uz = -Math.sin(y0);
      let k = 0;
      for (let q = 0; q < 8; q++) {
        const y1 = 620 - q * 78,
          y2 = y1 - 78,
          n = q === 7 ? 0 : R1(110),
          e = 7 - q * 0.6,
          x1 = x0 + ux * k,
          z1 = z0 + uz * k,
          x2 = x0 + ux * (k + n),
          z2 = z0 + uz * (k + n);
        [
          [x1 - ux * e, y1, z1 - uz * e],
          [x1 + ux * e, y1, z1 + uz * e],
          [x2, y2, z2],
          [x1 + ux * e, y1, z1 + uz * e],
          [x2 + ux * e, y2, z2 + uz * e],
          [x2, y2, z2],
        ].forEach((v, i) => p.setXYZ(q * 6 + i, ...v));
        k += n;
      }
      p.needsUpdate = true;
      noise(1.6, 130, 0.12);
    }
    s.sim.visible = s.sl > 0.15;
    s.sim.material.opacity = clamp((s.sl - 0.15) * 4, 0, 1);
    hemiL.intensity = 0.72 + s.sl * 0.35;
    drCiz();
  },
  map: (g, K) => {
    g.fillStyle = '#dfe5ea';
    for (const t of TUL) g.fillRect((t.x - S.p.x) * K - 2, (t.z - S.p.z) * K - 2, 4, 4);
    g.fillStyle = '#8d98a4';
    for (const [x, z] of PLA) g.fillRect((x - S.p.x - 28) * K, (z - S.p.z - 38) * K, 56 * K, 76 * K);
  },
};
/* gövde tonu: 0 koyu, 1 kemik, 2 kızıl, 3 yeşil (duvardaki deliğin kenarı) */
const DRT = [
  [1, 1, 1],
  [3.4, 3, 2.4],
  [3.2, 0.9, 0.7],
  [0.7, 4.2, 1.5],
].map(c => new T.Color(...c));
const drO = new T.Object3D(),
  drU = V();
drO.rotation.order = 'YXZ';
const drCiz = () => {
  let n = 0;
  if (SU)
    for (const d of SU.d) {
      if (n >= DRN) break;
      drO.position.copy(d.p);
      if (d.st === 'dus') drO.rotation.set(d.f + S.t * 7, d.f * 3, S.t * 9);
      else if (d.st === 'uc' && d.G.sek !== 'bulut') {
        /* şekildeyken üstünü oyuncuya döner, şekil dolgun görünür */
        d.eg = Math.min(1.15, (d.eg || 0) + 0.04);
        drO.rotation.set(-d.eg, d.yaw, 0);
      } else {
        d.eg = 0;
        const y = d.v.lengthSq() > 30 && d.st === 'kam' ? Math.atan2(-d.v.x, -d.v.z) : d.yaw;
        drO.rotation.set(clamp(-Math.hypot(d.v.x, d.v.z) * 0.004, -0.6, 0), y, Math.sin(S.t * 5 + d.f) * 0.15);
      }
      drO.scale.setScalar(d.st === 'kam' ? 2.3 : d.G.sek === 'yumruk' ? 1.55 : 1.9);
      drO.updateMatrix();
      suS.dr.setMatrixAt(n, drO.matrix);
      suS.goz.setMatrixAt(n, drO.matrix);
      suS.dr.setColorAt(n, DRT[d.st === 'uc' ? d.ton || 0 : 0]);
      const k = d.st === 'dus' ? 0x1a1a1a : d.st === 'kam' ? (Math.sin(S.t * 28) > 0 ? 0xffffff : 0xff1a10) : d.renk;
      suS.goz.setColorAt(n, tc.setHex(k));
      n++;
    }
  suS.dr.count = suS.goz.count = n;
  suS.dr.instanceMatrix.needsUpdate = suS.goz.instanceMatrix.needsUpdate = true;
  suS.goz.instanceColor.needsUpdate = suS.dr.instanceColor.needsUpdate = true;
};

/* --- Dronlar --- */
const drEkle = (G, x, y, z) => {
  if (SU.d.length >= DRN) return null;
  const a = Math.random() * 6.28,
    u = Math.random() * 2 - 1,
    r = 0.35 + 0.65 * Math.cbrt(Math.random()),
    q = Math.sqrt(1 - u * u);
  const d = {
    n: 'Dron',
    dron: true,
    air: true,
    p: V(x, y, z),
    v: V(),
    G,
    st: 'uc',
    hp: 15,
    r: 2.6,
    f: a,
    /* bulut şeklindeki yeri */
    b: [Math.cos(a) * q * r, u * r, Math.sin(a) * q * r],
    yaw: 0,
    renk: G.renk,
    i: G.sayi++,
  };
  SU.d.push(d);
  return d;
};
const drYasa = d => d.st !== 'dus';
const drVur = (d, h) => {
  if (!drYasa(d)) return;
  d.hp -= h;
  if (d.hp > 0) return burst(d.p, 2, [0xffc53d], 20);
  d.st = 'dus';
  d.l = 6;
  d.v.multiplyScalar(0.4);
  S.score += 15;
  SU.vur++;
  for (let q = 0; q < 4; q++)
    puff(d.p.x, d.p.y, d.p.z, q % 2 ? 0xffb040 : 0x4a4548, 5, 0.6, R1(26), R1(26), R1(26), 6, 0, 0.9);
  if (S.t > SU.ses && d.p.distanceTo(S.p) < 600) {
    SU.ses = S.t + 0.07;
    noise(0.12, 1500, 0.12);
  }
};
const drCanli = () => SU.d.reduce((n, d) => n + drYasa(d), 0);
/* şekildeki yer: t2'ye yazar */
const drYer = (G, d, n) => {
  let x, y, z;
  d.ton = 0;
  const L = G.sek === 'yumruk' ? sekYumruk : G.sek === 'yay' ? sekYay : G.sek === 'duvar' ? sekDuvar : null;
  if (L) {
    let k = Math.floor((d.no * L.length) / Math.max(n, 1)) % L.length;
    if (n >= L.length) k = d.no % L.length;
    [x, y, z, d.ton = 0] = L[k];
    if (G.sek === 'duvar') {
      /* delik: içine düşen dron deliğin kenarına kayar */
      const a = x - G.dx,
        b = y - G.dy,
        r = Math.hypot(a, b) || 1;
      if (r < 21) {
        x = G.dx + (a / r) * 21;
        y = G.dy + (b / r) * 21;
        d.ton = 3;
      }
    }
    if (d.no >= L.length) z += 5;
  } else if (G.sek === 'kalkan') {
    /* oyuncuya dönük yuvarlak canlı kalkan */
    const r = 7 + 33 * Math.sqrt((d.no + 0.5) / Math.max(n, 40)),
      a = d.no * 2.4 + S.t * 0.5;
    x = Math.cos(a) * r;
    y = Math.sin(a) * r * 0.85;
    z = (r * r) / 90 + (d.no % 2) * 5;
  } else {
    /* bulut: kendi içinde dönen, nefes alan yumak */
    const w = S.t * (0.8 + (d.i % 5) * 0.12),
      R = (17 + n * 0.16) * (1 + 0.13 * Math.sin(S.t * 1.7 + d.b[1] * 3)),
      c = Math.cos(w),
      s = Math.sin(w);
    x = (d.b[0] * c - d.b[2] * s) * R * 1.35;
    z = (d.b[0] * s + d.b[2] * c) * R * 1.35;
    y = d.b[1] * R * 0.85 + Math.sin(S.t * 2.2 + x * 0.06) * 5;
  }
  const c = Math.cos(G.yaw),
    s = Math.sin(G.yaw),
    cp = Math.cos(G.pit),
    sp = Math.sin(G.pit),
    y1 = y * cp - z * sp,
    z1 = y * sp + z * cp;
  return t2.set(G.c.x + x * c + z1 * s, G.c.y + y1, G.c.z - x * s + z1 * c);
};
const drStep = dt => {
  const own = missiles.filter(m => m.own && m.l > 0);
  let no = 0;
  for (const d of SU.d) if (d.st === 'uc') d.no = no++;
  let bic = 0,
    bas = 0;
  for (const d of SU.d) {
    const G = d.G;
    if (d.st === 'dus') {
      d.l -= dt;
      d.v.y -= 45 * dt;
      d.p.addScaledVector(d.v, dt);
      if (d.p.y < ground(d.p.x, d.p.z)) {
        d.l = 0;
        if (Math.random() < 0.6) puff(d.p.x, 1, d.p.z, 0xe8f2f6, 6, 0.8, 0, 14, 0, 6, -20, 0.8);
      }
      continue;
    }
    if (d.st === 'kam') {
      /* kamikaze: oyuncuya dalar, tuzak görürse ona gider */
      d.l -= dt;
      let h = S.p;
      for (const f of flares) if (f.p.distanceTo(d.p) < 150) h = f.p;
      lead(d.p, h === S.p ? S : { p: h, vel: V() }, 170, tmp)
        .sub(d.p)
        .normalize();
      d.hz = Math.min(168, d.hz + dt * 85);
      drU.copy(d.v).normalize();
      drU.lerp(tmp, Math.min(1, dt * 2.1)).normalize();
      d.v.copy(drU).multiplyScalar(d.hz);
      d.p.addScaledVector(d.v, dt);
      if ((d.sm = (d.sm || 0) - dt) <= 0) {
        d.sm = 0.05;
        puff(d.p.x, d.p.y, d.p.z, 0xff5a2a, 2.6, 0.5, 0, 0, 0, 2, 0, 0.7);
      }
      if (h !== S.p && h.distanceTo(d.p) < 9) {
        blast(d.p, 0.7);
        drVur(d, 99);
      } else if (d.p.y < ground(d.p.x, d.p.z) + 1) {
        blast(d.p, 0.7, true);
        d.l = 0;
        d.st = 'dus';
      } else if (d.l <= 0) d.st = 'uc';
    } else {
      drYer(G, d, no);
      /* 2. sürü ve Kovan'ın dronları füzelerin önüne atlar */
      if (G.avci)
        for (const m of own)
          if (m.p.distanceTo(d.p) < 75 && (m.av = m.av || []).length < 7 && !m.av.includes(d)) m.av.push(d);
      let hz = 3.4,
        top = G.hizli ? 330 : 190;
      for (const m of own)
        if (m.av && m.av.includes(d)) {
          t2.copy(m.p).addScaledVector(m.d, 14);
          hz = 9;
          top = 260;
        }
      tmp.copy(t2).sub(d.p);
      const L = tmp.length(),
        v = Math.min(L * hz, top);
      if (L > 0.01) tmp.multiplyScalar(v / L);
      tmp.add(G.v);
      d.v.lerp(tmp, Math.min(1, dt * (G.hizli ? 12 : 5.5)));
      d.p.addScaledVector(d.v, dt);
      d.yaw = G.yaw;
      if (d.p.y < 5) d.p.y = 5;
    }
    /* türbin pervanesi sürüyü biçer */
    for (const t of TUL)
      if (Math.abs(d.p.z - t.z + 7) < 5 && Math.abs(d.p.x - t.x) < TUKR && Math.abs(d.p.y - TUKH) < TUKR) {
        const x = d.p.x - t.x,
          y = d.p.y - TUKH,
          a = ((((Math.atan2(y, x) - (t.a || 0) - Math.PI / 2) % 2.094) + 2.094) % 2.094) / 2.094;
        if (Math.hypot(x, y) < TUKR && (a < 0.22 || a > 0.78)) {
          drVur(d, 99);
          bic++;
        }
        break;
      }
    if (!S.dead && !S.film && d.st !== 'dus' && d.p.distanceToSquared(S.p) < 30) {
      const kam = d.st === 'kam';
      drVur(d, 99);
      if (kam) blast(d.p, 0.8);
      /* sürüye dalmak acıtır ama bir anda öldürmez: saniyede en çok 5 dron çarpar */
      SU.cb = Math.min(5, (SU.cb === undefined ? 5 : SU.cb) + (S.t - (SU.ct || 0)) * 5);
      SU.ct = S.t;
      if (kam || SU.cb >= 1) {
        if (!kam) SU.cb--;
        hurtMe(kam ? 42 : G.hizli ? 12 : 8, S.hp < 4 ? (kam ? 'Kamikaze dron çarptı' : 'Sürüye daldın') : undefined);
      }
      bas++;
    }
  }
  if (bas) noise(0.15, 700, 0.25);
  if (bic) {
    SU.bic += bic;
    if (S.t > SU.bz) {
      SU.bz = S.t + 3;
      say('Pervane sürüyü biçiyor!', 1.3);
    }
  }
  SU.d = SU.d.filter(d => d.st !== 'dus' || d.l > 0);
};
/* oyuncunun mermisi ve füzesi: a'dan b'ye giderken R yakınında dron var mı */
const suCarp = (a, b, h, R = 0) => {
  if (!SU) return false;
  for (const d of SU.d)
    if (drYasa(d) && segD(a, b, d.p) < d.r + 0.6 + R) {
      if (h) drVur(d, h);
      return true;
    }
  return false;
};

/* --- Sürü: ortak hareket ve saldırılar --- */
const suruKur = (x, y, z, o) => ({
  c: V(x, y, z),
  v: V(),
  yaw: 0,
  pit: 0,
  sek: 'bulut',
  st: 'dolas',
  t: 4,
  sayi: 0,
  sira: 0,
  a: 0,
  renk: KOR,
  at: 0.5,
  ...o,
});
/* sürünün merkezini D'ye götürür */
const suGit = (G, D, hiz, dt, k = 2.2) => {
  tmp.copy(D).sub(G.c);
  const d = tmp.length();
  if (d > 0.01) tmp.multiplyScalar(Math.min(d * 1.4, hiz) / d);
  G.v.lerp(tmp, Math.min(1, dt * k));
  G.c.addScaledVector(G.v, dt);
  G.c.y = Math.max(G.c.y, 34);
};
const suBak = (G, dt, k = 5) => {
  tmp.copy(S.p).sub(G.c);
  /* yumruk hazırlanırken yan durur, şekli belli olsun */
  const yan = G.st === 'topla' && G.t > 0.7 ? 0.7 : 0;
  G.yaw += wrap(Math.atan2(-tmp.x, -tmp.z) + yan - G.yaw) * Math.min(1, dt * k);
  G.pit = lerp(G.pit, G.sek === 'yay' ? 0 : Math.atan2(tmp.y, Math.hypot(tmp.x, tmp.z)), Math.min(1, dt * k));
};
const suD = V();
/* oyuncunun önünde R uzakta bir nokta */
const suOn = (R, y = 0, yan = 0) => {
  const a = S.yaw + yan;
  return suD.set(S.p.x - Math.sin(a) * R, clamp(S.p.y + y, 60, 420), S.p.z - Math.cos(a) * R);
};
const suGec = (G, st, t, sek) => {
  G.st = st;
  G.t = t;
  G.hizli = 0;
  if (sek) G.sek = sek;
};
/* sıradaki saldırıyı başlat */
const suSaldir = G => {
  const l = G.liste[G.sira++ % G.liste.length];
  if (l === 'yumruk') {
    suGec(G, 'topla', 2.5, 'yumruk');
    say('YUMRUK! Yana kaç', 1.8);
    [220, 185, 150].forEach((f, i) => tone(f, 0.3, i * 0.22, 'sawtooth', 0.07));
  } else if (l === 'ok') {
    suGec(G, 'ger', 2.7, 'yay');
    G.ok = 0;
    say('Yay geriliyor! Ok yağmuru geliyor', 2);
    tone(170, 2.2, 0, 'triangle', 0.09);
  } else if (l === 'duvar') {
    G.dx = R1(64);
    G.dy = R1(26);
    suGec(G, 'or', 2, 'duvar');
    say('DUVAR! Delikten geç ya da kaç', 2);
    tone(130, 0.5, 0, 'square', 0.06);
  } else {
    suGec(G, 'kam', 3.6, 'bulut');
    G.ks = G.kam || 6;
    G.kz = 0.4;
    say('Kamikaze dronlar! Vur ya da tuzak at', 1.8);
    for (let q = 0; q < 3; q++) tone(900, 0.09, q * 0.16, 'square', 0.05);
  }
};
const suBitti = G => {
  G.y0 = S.yaw;
  G.yt = 9;
  suGec(G, 'dolas', G.ara * (0.8 + Math.random() * 0.4), G.ev || 'bulut');
};
const okYagdir = G => {
  /* oyuncunun gideceği yerin üstünden düşer; yön değiştiren kurtulur */
  const h = 150,
    hz = 215,
    T0 = h / hz;
  for (let q = 0; q < 42; q++) {
    const r = 50 * Math.sqrt(Math.random()),
      a = Math.random() * 6.28,
      x = S.p.x + fwd.x * S.v * T0 + Math.cos(a) * r,
      z = S.p.z + fwd.z * S.v * T0 + Math.sin(a) * r,
      n = shots.length;
    shoot(t3.set(x + 14, S.p.y + h + R1(24) + fwd.y * S.v * T0, z), tmp.set(-14, -h, 0), hz, false, 13, 1.6);
    if (shots.length > n) shots[n].kr = 7;
  }
  noise(0.5, 2600, 0.2);
};
const suruStep = (G, dt) => {
  const n = drCanli();
  G.t -= dt;
  G.a += dt * 0.5;
  if (S.dead) {
    G.sek = G.ev || 'bulut';
    G.hizli = 0;
    if (G.st !== 'dolas') suBitti(G);
    G.t = Math.max(G.t, 2);
  }
  if (G.st === 'dolas') {
    if (G.ev) suGit(G, G.evY(), 170, dt);
    else {
      /* yönü arada bir yenilenir: burnunu çeviren oyuncu sürüyü nişana alabilsin */
      if (G.y0 === undefined || (G.yt -= dt) < 0) {
        G.y0 = S.yaw;
        G.yt = 9;
      }
      suGit(G, suOn(250, 22 * Math.sin(G.a * 1.3), G.y0 - S.yaw + Math.sin(G.a) * 0.45), 170, dt);
    }
    suBak(G, dt);
    /* arada bir seyrek ateş */
    if (!S.dead && n > 8 && (G.at -= dt) < 0) {
      G.at = 0.32;
      const l = SU.d.filter(d => d.st === 'uc'),
        d = l[(Math.random() * l.length) | 0];
      if (d && d.p.distanceTo(S.p) < 420) {
        lead(d.p, S, 330, tmp).sub(d.p).normalize();
        tmp.x += R1(0.08);
        tmp.y += R1(0.08);
        tmp.z += R1(0.08);
        shoot(d.p, tmp, 330, false, 6, 1.5);
      }
    }
    if (G.t < 0 && !S.dead) {
      if (n > 14) suSaldir(G);
      else G.t = 2;
    }
  } else if (G.st === 'topla') {
    /* önünde yumruk olur, son anda geri çekilir */
    suGit(G, suOn(G.t > 0.6 ? 230 : 310, 14), 230, dt, 3.5);
    suBak(G, dt, 7);
    if (G.t < 0) {
      suGec(G, 'vur', 2.5);
      G.hizli = 1;
      lead(G.c, S, 250, tmp).sub(G.c).normalize();
      G.v.copy(tmp).multiplyScalar(250);
      noise(1.3, 500, 0.4);
      tone(90, 1.1, 0, 'sawtooth', 0.12);
      S.shake = Math.max(S.shake, 0.4);
    }
  } else if (G.st === 'vur') {
    /* çok az döner: yana kıran kurtulur */
    tmp.copy(S.p).sub(G.c).normalize();
    drU.copy(G.v).normalize();
    if (tmp.dot(drU) > 0.2) {
      drU.lerp(tmp, Math.min(1, dt * 0.55)).normalize();
      G.v.copy(drU).multiplyScalar(250);
    }
    G.c.addScaledVector(G.v, dt);
    if (G.c.y < 26) {
      G.c.y = 26;
      G.v.y = Math.max(0, G.v.y);
    }
    if (G.t < 0) suBitti(G);
  } else if (G.st === 'ger') {
    suGit(G, suOn(300, 62), 240, dt, 3.5);
    suBak(G, dt, 7);
    if (G.t < 0) {
      suGec(G, 'ok', 2.6);
      G.oz = 0;
      say('OK YAĞMURU! Dön', 1.4);
      tone(420, 0.25, 0, 'triangle', 0.14);
    }
  } else if (G.st === 'ok') {
    suGit(G, suOn(310, 66), 240, dt, 3.5);
    suBak(G, dt, 7);
    if (G.ok < 4 && (G.oz -= dt) < 0) {
      G.oz = 0.55;
      G.ok++;
      okYagdir(G);
    }
    if (G.t < 0) suBitti(G);
  } else if (G.st === 'or') {
    suGit(G, suOn(310), 240, dt, 3.5);
    suBak(G, dt, 7);
    if (G.t < 0) {
      suGec(G, 'duv', 4.2);
      G.pit = 0;
      G.v.set(-Math.sin(G.yaw), 0, -Math.cos(G.yaw)).multiplyScalar(75);
    }
  } else if (G.st === 'duv') {
    G.c.addScaledVector(G.v, dt);
    /* oyuncu geçince dağılır */
    if (G.t < 0 || (G.t < 3.8 && tmp.copy(S.p).sub(G.c).dot(G.v) < -900)) {
      if (G.t > 0 && Math.hypot(tmp.x, tmp.z) < 70 && !S.dead) say('Güzel geçiş!', 1);
      suBitti(G);
    }
  } else if (G.st === 'kam') {
    suGit(G, G.ev ? G.evY() : suOn(280, 20, Math.sin(G.a) * 0.7), 170, dt);
    suBak(G, dt);
    if (G.ks > 0 && (G.kz -= dt) < 0) {
      G.kz = 0.38;
      G.ks--;
      const d = SU.d.find(d => d.st === 'uc' && Math.random() < 0.1) || SU.d.find(d => d.st === 'uc');
      if (d) {
        Object.assign(d, { st: 'kam', l: 7, hz: 60 });
        d.v.set(R1(60), 40, R1(60));
        tone(1250, 0.07, 0, 'square', 0.04);
      }
    }
    if (G.t < 0) suBitti(G);
  }
};

/* --- Beyin dron --- */
/* Sürü kalabalıkken dronlar beyne gelen darbenin önüne atlar: hasar beyne değil en yakındaki dronlara gider */
const suEsik = () => Math.round((SUD[SU.w] || SUD[1]).n * 0.45);
const beyZirh = (f, d) => {
  if (SU.acik || SU.ph !== 'suru') return false;
  f.bir = Math.min(200, (f.bir || 0) + d);
  while (f.bir >= 32) {
    f.bir -= 32;
    let e = null,
      m = 1e9;
    for (const o of SU.d) {
      const k = drYasa(o) ? o.p.distanceToSquared(f.p) : 1e9;
      if (k < m) {
        m = k;
        e = o;
      }
    }
    if (e) drVur(e, 99);
  }
  if (S.t > (SU.zs || 0)) {
    SU.zs = S.t + 6;
    say('Dronlar beyni koruyor! Önce sürüyü incelt', 1.6);
  }
  return true;
};
const beyinEkle = (G, sahte, i) => {
  const m = beyMesh();
  scene.add(m);
  return sisFoe({
    n: sahte ? 'Sahte beyin' : 'Beyin dron',
    verb: sahte ? ' patladı +' : ' yok edildi +',
    m,
    p: G.c.clone(),
    hp: sahte ? SUC.sahte : SUC.beyin,
    r: 6.5,
    pt: sahte ? 120 : 800,
    k: 1.3,
    main: true,
    zirh: beyZirh,
    fall: f => {
      scene.remove(f.m);
      f.m.is.material.dispose();
      f.gone = 1;
    },
    ai: (f, dt) => {
      /* şeklin arkasına saklanır; sahteler aynı yerin çevresinde döner */
      const a = S.t * 0.9 + i * 2.094,
        R = SU.G.cok ? 17 : 5,
        geri = G.sek === 'bulut' ? 0 : 22;
      tmp.set(
        G.c.x + Math.cos(a) * R + Math.sin(G.yaw) * geri,
        G.c.y + Math.sin(a * 1.3) * 6,
        G.c.z + Math.sin(a) * R + Math.cos(G.yaw) * geri,
      );
      if (G.sek === 'yay') tmp.y -= 12;
      if (G.sek === 'duvar') tmp.y += 54;
      f.p.lerp(tmp, Math.min(1, dt * (G.hizli ? 10 : 5)));
      f.vel.copy(G.v);
      f.yaw += dt * 1.6;
      const w = 0.5 + 0.5 * Math.sin(S.t * 9);
      f.m.is.scale.setScalar(1 + w * 0.18);
      /* gerçeği beyaz yanıp söner */
      f.m.is.material.color.setHex(f.fl > 0 || (!sahte && w > 0.72) ? 0xffffff : 0xff5a2a);
      if (!S.dead && f.p.distanceTo(S.p) < 10) {
        /* çarpınca sekip kaçar, sürekli can yakmaz */
        if (S.t < (f.cz || 0)) return;
        f.cz = S.t + 1.5;
        burst(f.p, 10, [0xffc53d, 0xffffff], 40);
        hit(f, 40);
        hurtMe(34, S.hp < 12 ? 'Beyin drona çarptın' : undefined);
      }
    },
    onDie: () => {
      if (sahte) {
        setTimeout(() => SU && say('Sahteydi! Gerçeği beyaz yanıp söner', 1.8), 900);
        return;
      }
      SU.son = 1;
      for (const o of foes)
        if (o.n === 'Sahte beyin' && alive(o)) {
          o.hp = 0;
          blast(o.p, 1);
        }
    },
  });
};
/* bütün dronlar söner, yağmur gibi düşer */
const suSon = () => {
  for (const d of SU.d)
    if (drYasa(d)) {
      d.st = 'dus';
      d.l = 7;
      d.v.multiplyScalar(0.35);
      d.v.y += Math.random() * 14;
      SU.vur++;
    }
  tone(700, 0.9, 0, 'sine', 0.12);
  tone(350, 1.2, 0.15, 'sine', 0.12);
  tone(120, 1.6, 0.4, 'sine', 0.2);
};
const SUD = [
  null,
  { n: 105, liste: ['yumruk', 'kam', 'yumruk'], ara: 4.2, say: '1. sürü! İçindeki beyin dronu vur' },
  {
    n: 120,
    liste: ['ok', 'kam', 'duvar', 'ok'],
    ara: 3.8,
    avci: 1,
    kam: 7,
    renk: 0xffb020,
    say: '2. sürü füzelerin önüne atlıyor! Önce sürüyü incelt',
  },
  {
    n: 135,
    liste: ['duvar', 'yumruk', 'ok', 'kam'],
    ara: 3.2,
    cok: 1,
    kam: 8,
    renk: 0xff3a9a,
    say: '3. sürü: üç beyin var, ikisi sahte!',
  },
];
const suNext = w => {
  const W = SUD[w];
  SU.w = w;
  SU.acik = 0;
  const G = (SU.G = suruKur(0, 0, 0, { ...W }));
  G.c.copy(suOn(780, 70));
  for (let q = 0; q < W.n; q++) drEkle(G, G.c.x + R1(160), G.c.y + R1(70), G.c.z + R1(160));
  for (let q = 0; q < (W.cok ? 3 : 1); q++) beyinEkle(G, q > 0, q);
  /* gerçek beyin hep listenin başında kalmasın */
  if (W.cok && Math.random() < 0.7) foes.reverse();
  say(W.say, 3);
  if (w > 1) kartGoster(['dron']);
};

/* --- Kovan --- */
const kovanPoz = (K, dt) => {
  K.a += dt * 0.05;
  K.p.set(Math.sin(K.a) * 260, K.y + Math.sin(S.t * 0.7) * 5, SUZ - 40 + Math.cos(K.a) * 200);
  K.m.position.copy(K.p);
  K.m.rotation.y += dt * 0.12;
  K.m.updateMatrixWorld(true);
};
const kovanBasla = () => {
  suFilmKapa();
  const K = SU.K;
  SU.ph = 'kovan';
  K.y = 235;
  kovanPoz(K, 0);
  const G = (SU.G = suruKur(K.p.x, K.p.y, K.p.z + 110, {
    liste: ['yumruk', 'kam', 'ok', 'duvar'],
    ara: 6.5,
    t: 7,
    avci: 1,
    kam: 8,
    renk: 0xffb020,
    ev: 'kalkan',
    sek: 'kalkan',
    /* kalkan Kovan ile oyuncunun arasında durur */
    evY: () => {
      tmp.copy(S.p).sub(SU.K.p);
      const d = Math.min(118, tmp.length() * 0.6);
      return suD.copy(SU.K.p).addScaledVector(tmp.normalize(), d);
    },
  }));
  for (const d of SU.d) Object.assign(d, { G, renk: G.renk, st: 'uc' });
  while (drCanli() < 90) if (!drEkle(G, K.p.x + R1(120), K.p.y + R1(50), K.p.z + R1(120))) break;
  S.p.set(K.p.x, 215, K.p.z + 640);
  S.yaw = S.pit = S.bank = 0;
  suHazir();
  if (!K.kal) K.kal = [0, 1, 2, 3].map(() => SUC.kapi);
  K.kf = K.kal.map((h, q) => {
    if (h <= 0) return null;
    const f = sisFoe({
      n: 'Üretim kapısı',
      verb: ' patladı +',
      hp: SUC.kapi,
      r: 13,
      pt: 400,
      main: true,
      k: 1.6,
      dt0: 2 + q,
      ai: (o, dt) => {
        const k = K.m.kapi[q];
        k.getWorldPosition(o.p);
        k.is.material.color.setHex(o.fl > 0 ? 0xffffff : 0xffb040);
        k.is.scale.setScalar(0.9 + 0.1 * Math.sin(S.t * 6 + q));
        if (S.dead || (o.dt0 -= dt) > 0) return;
        /* her kapı dron basar */
        o.dt0 = 1.5;
        if (drCanli() < 120) {
          const d = drEkle(SU.G, o.p.x, o.p.y, o.p.z);
          if (d) d.v.copy(o.p).sub(K.p).normalize().multiplyScalar(90);
        }
      },
      fall: o => {
        o.gone = 1;
      },
      onDie: () => {
        K.kal[q] = 0;
        K.m.kapi[q].is.material.color.setHex(0x1a1512);
        K.du.push(q);
        if (!K.kal.some(h => h > 0))
          setTimeout(() => SU && SU.ph === 'kovan' && say('Alttaki kalbi açıldı! Vur', 2.6), 900);
      },
    });
    f.hp = h;
    return f;
  });
  K.f = sisFoe({
    n: "Kovan'ın kalbi",
    hp: SUC.kalp,
    r: 15,
    pt: 4000,
    main: true,
    shut: true,
    mt: 7,
    ai: kovanAi,
    onDie: () => (SU.ph = 'kovOl'),
    fall: () => {},
  });
  if (K.can) K.f.hp = K.can;
  say('Kapıları patlat! Sürü saldırırken Kovan savunmasız kalır', 3.2);
  kartGoster(['kovan']);
};
const kovanAi = (f, dt) => {
  const K = SU.K;
  kovanPoz(K, dt);
  K.m.kalp.getWorldPosition(f.p);
  f.shut = K.kal.some(h => h > 0);
  K.m.kalp.visible = true;
  K.m.kalp.scale.setScalar(f.shut ? 0.7 : 1 + 0.08 * Math.sin(S.t * 8));
  SU.G.ara = f.shut ? 6.5 : 4.5;
  if (!f.shut) {
    dumanla(f, 40, dt);
    if (!S.dead && (K.bas = (K.bas || 0) - dt) < 0) {
      K.bas = 1.1;
      if (drCanli() < 80) drEkle(SU.G, K.p.x + R1(60), K.p.y + 45, K.p.z + R1(60));
    }
  }
  if (K.du.length && (K.ds = (K.ds || 0) - dt) < 0) {
    K.ds = 0.12;
    K.m.kapi[K.du[(Math.random() * K.du.length) | 0]].getWorldPosition(t3);
    puff(t3.x, t3.y, t3.z, Math.random() < 0.4 ? 0xff8a2a : 0x3a3538, 8, 2, R1(8), 14, R1(8), 7, 0, 0.7);
  }
  if (S.dead) return;
  burstFire(
    f,
    dt,
    { R: 520, n: 8, rel: 2.6, sp: 350, spr: 0.06, dmg: 7 },
    t3
      .copy(K.p)
      .setY(K.p.y - 26)
      .clone(),
  );
  if ((f.mt -= dt) < 0 && !missiles.some(m => m.tg === S) && S.p.distanceTo(K.p) < 700) {
    f.mt = 12;
    launch(t3.copy(K.p).setY(K.p.y + 42), V(0, 1, 0), false, S, { ...ED, md: 60 });
  }
  /* içinden geçilmez */
  tmp.copy(S.p).sub(K.p);
  const r = Math.hypot(tmp.x, tmp.z);
  if ((r < 90 && Math.abs(tmp.y) < 12) || (r < 50 && tmp.y > -26 && tmp.y < 38) || (r < 18 && tmp.y > -52 && tmp.y < 0))
    crash(false, "Kovan'a çarptın");
};
const kovanOlum = () => {
  const K = SU.K;
  SU.ph = 'olum';
  suSon();
  suTemiz();
  const y0 = K.m.position.y;
  olumBasla({
    m: K.m,
    geo: () => {
      const g = topla(K.m, new T.Matrix4().copy(K.m.matrixWorld).invert()),
        [a, b] = kesGeo(g, 0, 3);
      return [...kesGeo(a, 2, -4), ...kesGeo(b, 2, 6)];
    },
    bas: 'Kovan çöküyor!',
    ad: 'KOVAN YOK EDİLDİ',
    sure: 11,
    R: 330,
    h: 150,
    olay: [
      [3, 0, [-34, 20, -22], 1.1, 1.6],
      [4, 3, [36, 24, 20], 1.2, 1.7],
      [5.2, [1, 2], [0, 14, 0], 0.8, 2.6],
    ],
    govde: (g, t, dt) => {
      g.rotation.y += dt * (0.2 + t * 0.12);
      g.rotation.z = Math.sin(t * 5) * 0.05 + t * 0.045;
      g.position.y = y0 - t * t * 1.8;
      drStep(dt);
    },
    bit: () => {
      kovanSil();
      SU.ph = 'son';
      S.god = true;
    },
  });
};
const kovanSil = () => {
  if (!SU.K) return;
  scene.remove(SU.K.m);
  SU.K.m.kapi.forEach(k => k.is.material.dispose());
  SU.K = null;
};

/* --- Sinematik --- */
const suTemiz = () => {
  for (const f of foes) {
    scene.remove(f.m);
    if (f.m.is) f.m.is.material.dispose();
  }
  foes = [];
};
const suHazir = () => {
  S.v = (J.min + J.max) / 2;
  Object.assign(S, { dead: 0, god: false, ground: false, hurt: 0 });
  plane.visible = true;
  S.hp = Math.min(J.hp, S.hp + J.hp * 0.6);
  misFill();
  S.mr = S.mr2 = 0;
  S.bm = bombMax();
  S.fla = 3;
  snap = true;
};
const suFilmKapa = () => {
  S.film = false;
  $('app').className = '';
  S.shake = 0;
  suTemiz();
};
const kovanFilm = () => {
  suTemiz();
  Object.assign(SU, { ph: 'film', t: 0, a1: 0, a2: 0 });
  Object.assign(S, { film: true, scope: false, god: true, dead: 0 });
  clearShots();
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
  SU.d = [];
  const m = kovMesh();
  scene.add(m);
  SU.K = { m, p: V(), a: 0, y: 760, du: [] };
  SU.G = suruKur(0, 760, SUZ, { sek: 'bulut', renk: 0xffb020 });
  kovanPoz(SU.K, 0);
  say('Bulutların içinde dev bir şey var…', 2.4);
};
const suFilm = dt => {
  const t = (SU.t += dt),
    K = SU.K;
  nukeStep(dt);
  flash = Math.max(0, flash - dt);
  S.shake = Math.max(0, S.shake - dt);
  K.y = lerp(760, 235, adim(t, 0.3, 4.6));
  kovanPoz(K, dt);
  if (Math.random() < 0.7)
    puff(K.p.x + R1(230), K.p.y + 60 + R1(40), K.p.z + R1(230), 0x8d98a4, 46, 2, R1(20), 3, R1(20), 16, 0, 0.35);
  if (t > 0.4 && !SU.a1) {
    SU.a1 = 1;
    tone(62, 4, 0, 'sine', 0.25);
    tone(93, 3.4, 0.6, 'sine', 0.12);
  }
  /* kapılardan dron akar, Kovan'ın çevresinde bulut olur */
  SU.G.c.copy(K.p).setY(K.p.y + 20);
  if (t > 3.4 && SU.d.length < 100)
    for (let q = 0; q < 2; q++) {
      K.m.kapi[(Math.random() * 4) | 0].getWorldPosition(t3);
      const d = drEkle(SU.G, t3.x, t3.y, t3.z);
      if (d) {
        d.v.copy(t3).sub(K.p).normalize().multiplyScalar(120);
        d.b = d.b.map(x => x * 3.4);
      }
    }
  drStep(dt);
  if (t > 4.8 && !SU.a2) {
    SU.a2 = 1;
    say('KOVAN', 2.6, true);
    kukre(0.6);
  }
  if (t > 8) kovanBasla();
};
const suCam = () => {
  const t = SU.t,
    K = SU.K,
    a = 0.7 + t * 0.06,
    R = lerp(420, 300, adim(t, 0, 7));
  cam.position.set(K.p.x + Math.sin(a) * R, lerp(120, 190, adim(t, 1, 6)), K.p.z + Math.cos(a) * R);
  cam.position.x += R1(S.shake * 3);
  t3.copy(K.p);
  cam.lookAt(t3);
};

/* --- Akış --- */
const suTurbin = () => {
  if (S.dead || S.p.y > TUKH + TUKR + 4) return;
  for (const t of TUL) {
    const x = S.p.x - t.x,
      z = S.p.z - t.z;
    if (Math.abs(x) > TUKR || Math.abs(z) > 14) continue;
    if (S.p.y < TUKH + 3 && Math.hypot(x, z) < 4.4) return crash(false, 'Türbine çarptın');
    const y = S.p.y - TUKH,
      a = ((((Math.atan2(y, x) - (t.a || 0) - Math.PI / 2) % 2.094) + 2.094) % 2.094) / 2.094;
    if (Math.abs(z + 7) < 3.5 && Math.hypot(x, y) < TUKR && (a < 0.09 || a > 0.91) && S.t > (SU.pz || 0)) {
      SU.pz = S.t + 0.8;
      hurtMe(110, S.hp < 34 ? 'Pervaneye çarptın' : undefined);
      say('Pervaneye dikkat!', 1.2);
      burst(S.p, 10, [0xffc53d, 0xffffff], 40);
    }
  }
};
const suStep = dt => {
  SU.t += dt;
  suTurbin();
  if (SU.ph === 'suru') {
    suruStep(SU.G, dt);
    drStep(dt);
    if (SU.son) {
      SU.son = 0;
      suSon();
      SU.bit++;
      SU.ph = 'ara';
      SU.t = 0;
      $('boss').hidden = true;
      setTimeout(() => SU && say(SU.bit + '. sürü söndü! Dronlar yağıyor', 2.4), 700);
      S.hp = Math.min(J.hp, S.hp + J.hp * 0.35);
      misFill();
      S.fla = 3;
    } else {
      const b = foes.filter(f => alive(f) && f.n === 'Beyin dron')[0];
      $('boss').hidden = false;
      $('boss').className = '';
      /* önce sürünün kalkanı, sonra beynin canı */
      const n = drCanli(),
        e = suEsik();
      if (!SU.acik && n <= e) {
        SU.acik = 1;
        say(SU.G.cok ? 'Sürü inceldi! Beyaz yanıp sönen gerçek beyin' : 'Beyin açıkta! Vur', 2);
        tone(880, 0.12, 0, 'square', 0.06);
        tone(1320, 0.2, 0.13, 'square', 0.06);
      }
      $('bosN').textContent = SU.acik
        ? (SU.G.cok ? 'Gerçek beyin' : 'Beyin dron') + ': AÇIKTA'
        : 'Sürü kalkanı: ' + (n - e) + ' dron';
      $('bosB').style.width = (SU.acik ? (b ? b.hp / b.mh : 0) : (n - e) / (SUD[SU.w].n - e)) * 100 + '%';
    }
  } else if (SU.ph === 'ara') {
    drStep(dt);
    if (SU.t > 6 && !S.dead) {
      if (SU.bit < 3) {
        SU.ph = 'suru';
        suNext(SU.bit + 1);
      } else kovanFilm();
    }
  } else if (SU.ph === 'kovan') {
    suruStep(SU.G, dt);
    drStep(dt);
    const K = SU.K,
      l = K.kf.filter(alive).length,
      h = K.kf.reduce((n, f) => n + (f ? Math.max(0, f.hp) : 0), 0);
    $('boss').hidden = false;
    $('boss').className = '';
    $('bosN').textContent = 'Kovan: ' + (l ? l + ' kapı' : 'KALBİ AÇIK');
    $('bosB').style.width = ((h + Math.max(0, K.f.hp)) / (SUC.kapi * 4 + SUC.kalp)) * 100 + '%';
  } else if (SU.ph === 'kovOl') return kovanOlum();
  starStep(dt);
};
MIS.suru = {
  n: 'Sürü',
  first: 340000,
  again: 130000,
  third: 340000,
  g: ['1 yıldız: 2 sürünün beynini yok et', '1 yıldız: 3. sürüyü de söndür', "1 yıldız: Kovan'ı düşür"],
  h: 'Zor görev. Fırtınalı denizde dron sürüleri:',
  e: [
    'Dronlar beyni korur: sürüyü incelt, beyin açılınca vur, hepsi düşsün',
    'Yumruk olup üstüne sürerler: yana kaç',
    'Yay olup ok yağdırırlar: yön değiştir',
    'Duvar örerler: delikten geç',
    'Kamikazeler sana dalar: vur ya da tuzak at',
    'Sürüyü rüzgâr türbinlerine çek, pervaneler biçsin',
    'Sonda dron üreten dev Kovan. 3 canın var',
  ],
  kart: ['dron', 'beyindron', 'kovan'],
  kn: 2,
  whole: true,
  world: suW,
  film: suFilm,
  cam: suCam,
  skip: () => {
    if (SU.t > 1.5) kovanBasla();
  },
  retry: () => {
    if (SU.ph === 'son' || --SU.hak <= 0) return false;
    clearShots();
    S.hp = J.hp * 0.4;
    if (SU.ph === 'kovan') {
      const K = SU.K;
      K.kal = K.kf.map(f => (f ? Math.max(0, f.hp) : 0));
      K.can = K.f.hp;
      kovanBasla();
    } else {
      S.p.set(0, 230, SUZ + 1100);
      S.yaw = S.pit = S.bank = 0;
      suHazir();
      if (SU.G.st !== 'dolas') suBitti(SU.G);
      SU.G.t = 5;
    }
    setTimeout(() => SU && say('Kalan canın: ' + SU.hak, 2.2), 300);
    return true;
  },
  start: () => {
    mission.over = false;
    SU = { ph: 'suru', w: 0, bit: 0, t: 0, d: [], hak: 3, vur: 0, bic: 0, bz: 0, ses: 0 };
    S.p.set(0, 230, SUZ + 1250);
    S.v = (J.min + J.max) / 2;
    stream(true);
    snap = true;
    S.alert = true;
    suNext(1);
  },
  step: suStep,
  carp: suCarp,
  ek: () => SU.d.filter(drYasa),
  vurEk: drVur,
  isin: (a, b, h) => {
    for (const d of SU.d) if (drYasa(d) && segD(a, b, d.p) < 5) drVur(d, h);
  },
  cevre: (p, R, h) => {
    if (!R) return;
    /* bir patlama en çok bu kadar dronu alır; şarapnel bu işin ustası */
    let n = R > 60 ? 45 : R === FUZ.find(f => f.prox).blast ? 28 : 15;
    const l = SU.d.filter(d => drYasa(d) && d.p.distanceTo(p) < R + 2);
    l.sort((a, b) => a.p.distanceToSquared(p) - b.p.distanceToSquared(p));
    for (const d of l) if (n-- > 0) drVur(d, h);
  },
  /* EMP yakındaki dronları düşürür */
  emp: (p, R) => {
    for (const d of SU.d) if (drYasa(d) && d.p.distanceTo(p) < R * 0.22) drVur(d, 99);
  },
  left: () => drCanli() + foes.filter(alive).length + (SU.ph === 'son' ? 0 : 1),
  count: () => (SU.ph === 'son' ? 3 : Math.max(0, SU.bit - 1)),
  starTxt: n =>
    ['', '1 yıldız! Bir sürü daha var', '2 yıldız! Ama biri bunları üretiyor', '3 yıldız! Gökyüzü temiz'][n],
  clear: () => {
    kovanSil();
    suTemiz();
    SU = null;
    $('boss').hidden = true;
  },
  goal: () =>
    ({ suru: `Sürü ${SU.w}/3, dron ${drCanli()}`, kovan: `Kovan, dron ${drCanli()}`, ara: 'Bir sessizlik…' })[SU.ph] ||
    '',
  result: () =>
    `${SU.bit} sürü söndürdün, ${SU.vur} dron düştü.` + (SU.bic ? ` ${SU.bic} tanesini türbinler biçti.` : ''),
  hurt: 0.3,
  reload: 1.8,
};
