/* Başkent Baskını: savunmayı yık, düşmanın kendi robotlarını yen, Kızıl Göz ve ordusundan kaç. */
/* BA.ph: us, asker, devFilm, dev, gozFilm, kac, kralFilm, sonFilm, son */
let BA = null,
  baS = null; /* dünya sahnesi */
const BAC = { gerek: 12, kab: 300, kalp: 2100 },
  BAHN = 50 /* halka sayısı */,
  BAHR = 24 /* halka yarıçapı */,
  BAHZ = i => -150 + i * 168,
  BAKON = [0, 14, 28, 40] /* kontrol noktaları */,
  BASEL = 400; /* selin en uzak mesafesi */
/* halkaların çizgisi; araları bu eğri üstünde geçilir */
const baCiz = (i, out = V()) => {
  const z = BAHZ(i),
    k = adim(i, 0, 4);
  return out.set(baX(z) + k * 66 * Math.sin(i * 0.56), 84 + k * 37 * Math.sin(i * 0.83 + 0.6), z);
};
/* halka i ile i + 1 arasındaki engel; hepsi çizginin yanından geçer */
const BAENG = {
  3: 'kule',
  6: 'ayak',
  8: 'kule',
  10: 'kopru',
  12: 'isin',
  13: 'kule',
  16: 'ayak',
  18: 'kopru',
  19: 'kule',
  21: 'isin',
  22: 'ayak',
  24: 'kopru',
  25: 'ayak',
  29: 'asa',
  31: 'kemer',
  32: 'asa',
  34: 'isin',
  35: 'kemer',
  37: 'ayak',
  38: 'asa',
  39: 'kemer',
  41: 'asa',
  43: 'ayak',
  44: 'asa',
  45: 'ayak',
  46: 'isin',
  47: 'asa',
};
const baVec = V(),
  baVe2 = V();
/* sis rengi: önce kurşuni kasvet, Kızıl Göz gelince kan kırmızısı */
const baKirR = new T.Color(0x561410),
  baGriR = new T.Color(0x59626b),
  baSisR = new T.Color(),
  baGok = [0xa9b7c6, 0xff7658].map(c => new T.Color(c)),
  baYrR = [0x3f474e, 0x7a1c18].map(c => new T.Color(c));
/* k 0 sisli kasvet, 1 robotların kızıl göğü */
const baIsik = k => {
  baSisR.copy(baGriR).lerp(baKirR, k);
  kumYap(0.93, baSisR, lerp(130, 260, k), lerp(1950, 2900, k));
  hemiL.color.copy(baGok[0]).lerp(baGok[1], k);
  hemiL.groundColor.copy(baYrR[0]).lerp(baYrR[1], k);
  hemiL.intensity = lerp(0.7, 0.92, k);
  sunL.intensity = lerp(0.34, 0.5, k);
  if (baS) baS.pus.color.copy(baSisR).lerp(baGok[k > 0.5 ? 1 : 0], 0.32);
};
const baW = {
  off: () => true,
  height: baY,
  open: () => {
    baKur0();
    baBinaKur();
    const g = new T.Group(),
      own = [],
      ag = (G, mat) => {
        const m = new T.Mesh(G, mat);
        own.push(G);
        g.add(m);
        return m;
      };
    for (let j = 0; j < BANZ; j += 26) ag(baAraziG(j), matF);
    const [kg, k1, k2] = baKentG();
    ag(kg, matF);
    const surK = ag(k1, matF),
      surG = ag(k2, matF),
      kale = new T.Mesh(baKaleG, matF);
    kale.position.set(0, 5, BAZ);
    g.add(kale);
    surK.y0 = surG.y0 = 0;
    kale.y0 = 5;
    ag(baYolG(), matF);
    const bm = new T.MeshLambertMaterial({
        vertexColors: true,
        map: pencereD(true),
        emissive: 0xffc27a,
        emissiveMap: pencereD(),
      }),
      L = baB.filter(b => !b[5]),
      cat = new Map(),
      kent = [];
    bm.color.setRGB(1.6, 1.5, 1.38);
    own.push(bm, bm.map, bm.emissiveMap);
    for (const [a, b] of [
      [-9e9, -500],
      [-500, 1800],
      [1800, 9e9],
    ]) {
      const l = L.filter(q => q[1] >= a && q[1] < b);
      kent.push(baYikKur(ag(binaG(l), bm), l, cat));
    }
    const cok = (G, mat, l) => {
      const I = new T.InstancedMesh(G, mat, l.length);
      l.forEach((m, q) => I.setMatrixAt(q, m));
      I.frustumCulled = false;
      g.add(I);
      own.push(I);
      return I;
    };
    /* kırmızı çatılar */
    const catI = cok(
      baCatiG,
      matF,
      L.filter((b, q) => q % 3 === 0).map(
        (b, q) => (cat.set(b, q), M(b[0], 5 + b[4], b[1], 0, 0, 0, b[2] * 2.12, 9, b[3] * 2.12)),
      ),
    );
    const A = [];
    for (let q = 0; q < 900 && A.length < 240; q++) {
      const z = -460 + rnd(q, 1, 151) * 4700,
        x = baX(z) + (q % 2 ? 1 : -1) * (112 + rnd(q, 2, 151) * 260),
        h = baY(x, z);
      if (h > 90 || h - baYer(x, z) > 1 || (z > 1800 && q % 3)) continue;
      A.push(M(x, h - 0.5, z, 0, q, 0, 1.2 + rnd(q, 3, 151)));
    }
    cok(treeG, matF, A);
    /* dağ eteklerinde ve sokaklarda asılı pus */
    const pt = tuval(64, c => {
        const r = c.createRadialGradient(32, 32, 0, 32, 32, 32);
        r.addColorStop(0, 'rgba(255,255,255,.9)');
        r.addColorStop(0.5, 'rgba(255,255,255,.38)');
        r.addColorStop(1, 'rgba(255,255,255,0)');
        c.fillStyle = r;
        c.fillRect(0, 0, 64, 64);
      }),
      pus = new T.PointsMaterial({ map: pt, size: 330, transparent: true, opacity: 0.4, depthWrite: false }),
      pg = new T.BufferGeometry(),
      Q = [];
    for (let q = 0; q < 34; q++) {
      const a = q * 0.41,
        r = q % 3 ? BASUR + 40 + rnd(q, 1, 162) * 130 : 260 + rnd(q, 2, 162) * 400;
      Q.push(Math.sin(a) * r, 45 + rnd(q, 3, 162) * (q % 3 ? 130 : 15), BAZ + Math.cos(a) * r);
    }
    for (let q = 0; q < 18; q++)
      Q.push(baX(-300 + q * 150) + (q % 2 ? 270 : -270), 60 + rnd(q, 4, 162) * 90, -300 + q * 150);
    pg.setAttribute('position', new T.Float32BufferAttribute(Q, 3));
    g.add(new T.Points(pg, pus));
    own.push(pt, pus, pg);
    scene.add(g);
    const dmn = baDumanKur(kent.flatMap(c => c.L));
    g.add(dmn.n);
    own.push(dmn.g, dmn.m);
    baS = { g, own, pus, dmn, kent, catI, surK, surG, kale, ...baSahneEk(g, own) };
    baIsik(0);
  },
  close: () => {
    scene.remove(baS.g);
    baS.own.forEach(o => o.dispose());
    baS = null;
    kumYap(0);
    hemiL.color.setHex(0xcfe4ff);
    hemiL.groundColor.setHex(0x9a6b4c);
    hemiL.intensity = 0.72;
  },
  draw: () => baIsildak(),
  map: (g, K) => {
    g.fillStyle = '#59615c';
    g.fillRect(-140, -140, 280, 280);
    g.fillStyle = '#c4b598';
    g.beginPath();
    g.arc(-S.p.x * K, (BAZ - S.p.z) * K, BASUR * K, 0, 7);
    g.fill();
    g.fillStyle = '#a3182c';
    g.fillRect((-90 - S.p.x) * K, (BAZ - 60 - S.p.z) * K, 180 * K, 120 * K);
    g.strokeStyle = '#d8ccb0';
    g.beginPath();
    for (let q = -14; q <= 14; q++) {
      const z = Math.max(-620, S.p.z + q * 110);
      g.lineTo((baX(z) - S.p.x) * K, (z - S.p.z) * K);
    }
    g.lineWidth = 200 * K;
    g.stroke();
    if (BA && BA.ph === 'kac') {
      g.fillStyle = '#d3301f';
      g.fillRect(-140, -140, 280, Math.max(0, (BA.wz - S.p.z) * K + 140));
    }
  },
};
const baCatiG = (() => {
  const c = new T.ConeGeometry(0.7071, 1, 4, 1).rotateY(Math.PI / 4).translate(0, 0.5, 0);
  return merge([[c, BAKIR, M()]]);
})();
/* ne kadar can gider, gerçek puanla */
const baYara = (d, why) => (S.hp - d <= 0 ? hurtMe(d, why) : hurtMe(d / mission.hurt));

/* --- 1: savunma --- */
const baUsKur = () => {
  for (const t in BAUS)
    for (const [x, z] of BAUS[t]) {
      const o = addTg(t, x, BAZ + z);
      o.us = t !== 'kalkan';
      if (!o.us)
        o.onDie = () => {
          o.m.geometry = ruinG;
          baDol(0.25);
          if (baKalkanN()) say('Kalkan üreteci patladı! Canın ve füzelerin yenilendi', 2);
        };
    }
  const u = (BA.KU = addTg('komuta', 0, BAZ));
  u.m.position.y = 69;
  u.shut = true;
  u.yer = 74;
  u.onDie = () => {
    u.m.geometry = ruinG;
    u.m.scale.setScalar(3);
    baKuO[4] = 66;
    for (let q = 0; q < 9; q++) setTimeout(() => BA && blast(V(R1(40), 80 + R1(40), BAZ + R1(40)), 2.4), q * 130);
    foes.forEach(f => f.dron && hit(f, 999));
  };
  for (let q = 0; q < 14; q++) baDron(q);
  for (let q = 0; q < 16; q++)
    addMan((q % 2 ? 1 : -1) * (40 + ((q * 41) % 110)), BAMZ - 90 + ((q * 67) % 220), R1(70), q % 5 === 0);
  baJet(3, false);
};
const baJet = (n, as) => {
  S.wave = as ? 4 : 2;
  for (let q = 0; q < n; q++) addFoe((q - 1.5) * 170, BAZ - 260 - q * 90, Math.PI, as && q < 2);
};
const baYikik = () => tgs.filter(o => o.us && !alive(o)).length;

/* --- 2: düşmanın robot askerleri --- */
const baAsker = (i, kac) => {
  const m = ucMesh(kac ? (i % 3 ? taraG : roktG) : baAskG);
  m.scale.setScalar(kac ? 5 : 4.6);
  m.rotation.order = 'YXZ';
  scene.add(m);
  return sisFoe({
    n: kac ? 'Taramalı robot' : 'Demir asker',
    rob: 1,
    m,
    p: kac ? V(baX(S.p.z - 130) + (i % 2 ? 90 : -90), 130, S.p.z - 130) : V((i - 2) * 46, 40, BAMZ + R1(50)),
    hp: kac ? 50 : 78,
    r: 8,
    pt: kac ? 150 : 220,
    k: 1.2,
    fall: null,
    ai: baAskAi,
    kac,
    i,
    a: (i % 2 ? 1 : -1) * 0.5,
    tm: 1 + (i % 3),
    mt: 5 + i * 2,
    onDie: () => {
      if (kac && BA) BA.hiz = Math.min(50, BA.hiz + 9);
    },
  });
};
const baAskAi = (f, dt) => {
  if ((f.tm -= dt) < 0) {
    f.tm = f.kac ? 1.6 + Math.random() * 1.6 : 3.2 + Math.random() * 3.5;
    f.a = -Math.sign(f.a) * (0.2 + Math.random() * 0.8);
    f.y0 = S.yaw + f.a;
    f.uz = f.kac ? 70 + Math.random() * 110 : 190 + Math.random() * 90;
  }
  if (f.y0 === undefined) {
    f.y0 = S.yaw + f.a;
    f.uz = 200;
  }
  if (f.kac) {
    const z = S.p.z + f.uz;
    baVec.set(baX(z) + f.a * 95, clamp(S.p.y + 24 * Math.sin(S.t * 1.2 + f.i * 2), 40, 170), z);
  } else {
    baVec.set(
      S.p.x - Math.sin(f.y0) * f.uz,
      S.p.y + (f.i % 2 ? 24 : -10) + Math.sin(S.t * 1.3 + f.i) * 10,
      S.p.z - Math.cos(f.y0) * f.uz,
    );
    baVec.x = clamp(baVec.x, -1000, 1000);
    baVec.z = clamp(baVec.z, BAZ - 1000, BAZ + 1500);
  }
  baVec.y = Math.max(baVec.y, ground(f.p.x + f.vel.x * 0.8, f.p.z + f.vel.z * 0.8) + 18, ground(f.p.x, f.p.z) + 14);
  baVe2.copy(baVec).sub(f.p);
  const d = baVe2.length() || 1,
    hiz = Math.min(d * 1.3, f.kac ? 260 : 112);
  f.vel.lerp(baVe2.multiplyScalar(hiz / d), Math.min(1, dt * (f.kac ? 4 : 2.6)));
  f.p.addScaledVector(f.vel, dt);
  f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 9);
  f.v = f.vel.length();
  tmp.copy(S.p).sub(f.p);
  const uz = tmp.length(),
    e = wrap(Math.atan2(-tmp.x, -tmp.z) - f.yaw);
  f.yaw += clamp(e * 5, -5, 5) * dt;
  const s = Math.sin(f.yaw),
    c = Math.cos(f.yaw);
  f.pit = lerp(f.pit, clamp((f.vel.x * s + f.vel.z * c) * 0.009, -0.9, 0.5), Math.min(1, dt * 4));
  f.bank = lerp(f.bank, clamp(-(f.vel.x * c - f.vel.z * s) * 0.008, -0.6, 0.6), Math.min(1, dt * 4));
  for (const a of f.m.children) a.scale.set(1, 0.6 + f.v * 0.01 + Math.random() * 0.4, 1);
  if (S.dead || Math.abs(e) > 0.5) return;
  const kol = V(0.56, 1.45, -1.4).applyEuler(f.m.rotation).multiplyScalar(f.m.scale.x).add(f.p);
  burstFire(f, dt, { R: 440, n: f.kac ? 6 : 8, rel: f.kac ? 1.7 : 1.9, sp: 370, spr: 0.055, dmg: f.kac ? 3 : 5 }, kol);
  if (!f.kac && f.i % 2 && (f.mt -= dt) <= 0) {
    if (uz < 560 && uz > 90 && gordu(f) && !missiles.some(m => m.tg === S)) {
      f.mt = 9 + Math.random() * 4;
      launch(kol, tmp.copy(S.p).sub(kol), false, S, { sp0: 60, ms: 126, mt: 1.05, md: 28, blast: 8, l: 6 });
    } else f.mt = 0.7;
  }
  if (uz < 8) {
    hit(f, 999);
    baYara(J.hp * 0.12, 'Robota çarptın');
  }
};
const baRobSay = () => foes.filter(f => f.rob && alive(f)).length;

/* --- Sahne geçişleri --- */
const baTemiz = () => {
  for (const f of foes) scene.remove(f.m);
  foes = [];
  const I = isinlar();
  scene.remove(I.g, I.n, I.s);
};
const baFilmAc = ph => {
  Object.assign(BA, { ph, t: 0, a1: 0, a2: 0, a3: 0, a4: 0, a5: 0, a6: 0 });
  Object.assign(S, { film: true, scope: false, god: true, dead: 0 });
  clearShots();
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
  $('ayna').hidden = true;
};
const baFilmKapa = () => {
  S.film = false;
  $('app').className = '';
  Object.assign(S, { dead: 0, god: false, ground: false, hurt: 0, shake: 0, tg: null });
  flash = 0;
  plane.visible = true;
  snap = true;
};
const baDol = k => {
  S.hp = Math.min(J.hp, S.hp + J.hp * k);
  misFill();
  S.mr = S.mr2 = 0;
  S.bm = bombMax();
  S.fla = 3;
};
const baKoy = (x, y, z, yaw) => {
  S.p.set(x, y, z);
  S.yaw = yaw;
  S.pit = S.bank = 0;
  S.v = (J.min + J.max) / 2;
  snap = true;
};
const baToz = (x, z, n, r, k = 1) => {
  const y = Math.max(4, baYer(x, z));
  for (let q = 0; q < n; q++)
    puff(
      x + R1(r),
      y + 4,
      z + R1(r),
      q % 3 ? 0xa89a86 : 0x5b5450,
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

/* --- 3: Demir Yumruk --- */
const baDevFilm = () => {
  BA.hak = Math.max(2, BA.hak);
  baFilmAc('devFilm');
  men = [];
  baTemiz();
  BA.R = dyKur();
  BA.R.p.set(0, -130, BAMZ);
  BA.R.yaw = Math.PI;
  scene.add(BA.R.m);
  say('Meydanın altından bir şey çıkıyor…', 2.2);
  tone(44, 4, 0, 'sine', 0.35);
};
const baDevBasla = () => {
  baFilmKapa();
  baTemiz();
  const R = BA.R;
  R.p.y = 5;
  R.hz = 0;
  BA.ph = 'dev';
  BA.t = 0;
  Object.assign(R, { st: 'bekle', tt: 3, rt: 4, sic: 0, vur: 0 });
  baKoy(60, 190, BAMZ + 760, 0);
  baDol(0.5);
  R.kab.forEach((m, q) => {
    m.visible = BA.kab[q] > 0;
    if (BA.kab[q] <= 0) return;
    sisFoe({
      n: 'Güç kutusu',
      verb: ' patladı +',
      hp: BA.kab[q],
      mh: BAC.kab,
      r: 15,
      pt: 300,
      k: 1.8,
      main: true,
      ai: f => {
        m.getWorldPosition(f.p);
        BA.kab[q] = f.hp;
        m.scale.setScalar(f.fl > 0 ? 1.15 : 1);
      },
      onDie: () => {
        BA.kab[q] = 0;
        m.visible = false;
        S.shake = 0.7;
        if (!BA.kab.some(x => x > 0)) say('Kalbi açıldı! Göğsündeki kırmızı ışığı vur', 2.8);
      },
    });
  });
  BA.F = sisFoe({
    n: 'Demir Yumruk',
    hp: BA.kalp,
    mh: BAC.kalp,
    r: 30,
    pt: 4000,
    main: true,
    k: 3,
    ai: baDevAi,
    onDie: () => (BA.bitir = 1),
  });
  baDevAi(BA.F, 0);
  say('Önce 3 güç kutusunu patlat', 3);
  kartGoster(['demiryumruk']);
};
const baNamlu = (R, out) => out.set(41, -36, -76).applyMatrix4(R.kol.matrixWorld);
const baDevAi = (f, dt) => {
  const R = BA.R,
    I = isinlar();
  R.kalp.getWorldPosition(f.p);
  f.shut = BA.kab.some(x => x > 0);
  BA.kalp = f.hp;
  if (f.hp < f.mh * 0.08) BA.bitir = 1;
  tmp.copy(S.p).sub(R.p).setY(0);
  const uz = tmp.length(),
    e = wrap(Math.atan2(-tmp.x, -tmp.z) - R.yaw),
    kilit = R.st === 'ates';
  R.yaw += clamp(e * 2, -1, 1) * dt * (kilit ? 0.16 : R.st === 'sicak' ? 0 : 0.62);
  /* meydandan ayrılmadan üstüne yürür */
  R.hz = 0;
  if (R.st === 'bekle' && uz > 260) {
    baVec
      .set(-Math.sin(R.yaw), 0, -Math.cos(R.yaw))
      .multiplyScalar(dt * 15)
      .add(R.p);
    if (Math.hypot(baVec.x, baVec.z - BAMZ) < 85) {
      R.p.copy(baVec);
      R.hz = 15;
      const s = Math.sin(R.ad);
      if (s * (R.es || 0) < 0) {
        S.shake = Math.max(S.shake, clamp(0.5 - uz / 1600, 0, 0.4));
        noise(0.35, 130, clamp(0.4 - uz / 1800, 0.05, 0.3));
      }
      R.es = s;
    }
  }
  dyPoz(R, dt);
  if (f.hp < f.mh * 0.5 && !f.shut) dumanla(f, 22, dt);
  if (S.dead) {
    scene.remove(I.g, I.n, I.s);
    return;
  }
  /* gövdeye çarpma */
  if (uz < 40 && S.p.y < 128) return crash(false, 'Demir Yumruk’a çarptın');
  baNamlu(R, baVe2);
  R.tt -= dt;
  if (R.st === 'bekle') {
    burstFire(f, dt, { R: 720, n: 7, rel: 2.1, sp: 350, spr: 0.07, dmg: 6 }, baVe2.clone());
    if (R.tt < 0 && Math.abs(e) < 0.4) {
      R.st = 'nisan';
      R.tt = 1.5;
      say('Kolu doluyor! Yana kır', 1.5);
      [180, 240, 320, 420].forEach((q, i) => tone(q, 0.3, i * 0.3, 'sawtooth', 0.05));
    }
  } else if (R.st === 'nisan') {
    scene.add(I.n, I.s);
    I.s.position.copy(baVe2);
    I.s.scale.setScalar(60 * (1.6 - R.tt));
    I.s.material.opacity = 0.9;
    R.yon = R.yon || V();
    if (R.tt > 0.35) R.yon.copy(S.p).sub(baVe2).normalize();
    baVec.copy(baVe2).addScaledVector(R.yon, 1300);
    I.n.position.copy(baVe2);
    I.n.lookAt(baVec);
    I.n.scale.set(1, 1, 1300);
    if (R.tt < 0) {
      R.st = 'ates';
      R.tt = 1.7;
      scene.remove(I.n);
      noise(1.7, 1300, 0.4);
      tone(74, 1.6, 0, 'sawtooth', 0.12);
    }
  } else if (R.st === 'ates') {
    /* ışın oyuncuyu yavaşça izler */
    tmp.copy(S.p).sub(baVe2).normalize();
    R.yon.lerp(tmp, Math.min(1, dt * 0.55)).normalize();
    baVec.copy(baVe2).addScaledVector(R.yon, 1300);
    scene.add(I.g);
    isinKoy(I.g, baVe2, baVec, Math.min(1, R.tt * 4) * 1.1);
    I.s.position.copy(baVe2);
    I.s.scale.setScalar(110);
    S.shake = Math.max(S.shake, 0.15);
    if (segD(baVe2, baVec, S.p) < 10 && S.t > (BA.yt || 0)) {
      BA.yt = S.t + 0.3;
      baYara(J.hp * 0.12, 'Çalıntı kolun ışını vurdu');
      burst(S.p, 8, [0xff5a3a, 0xffffff], 40);
    }
    if (R.tt < 0) {
      R.st = 'sicak';
      R.tt = 3.2;
      scene.remove(I.g, I.s);
      say(f.shut ? 'Kolu aşırı ısındı, dönemiyor!' : 'Aşırı ısındı! Kalbine yüklen', 2);
    }
  } else if (R.st === 'sicak') {
    if (Math.random() < 0.6)
      puff(baVe2.x + R1(9), baVe2.y, baVe2.z + R1(9), 0xe8e4e0, 6, 1.2, R1(6), 24, R1(6), 8, 0, 0.6);
    if (R.tt < 0) {
      R.st = 'bekle';
      R.tt = 5.5;
    }
  }
  /* sırt bacalarından füze */
  if ((R.rt -= dt) < 0) {
    if (uz < 900 && missiles.filter(m => m.tg === S).length < 1) {
      R.rt = 9;
      for (const s of [-1, 1]) {
        baVec.set(s * 17, 90, 26).applyMatrix4(R.gov.matrixWorld);
        launch(baVec, t2.set(R1(0.3), 1, R1(0.3)), false, S, { sp0: 60, ms: 128, mt: 1, md: 28, blast: 8, l: 7 });
      }
      noise(0.7, 700, 0.18);
    } else R.rt = 0.8;
  }
};

/* --- 4: Kızıl Göz gelir, kolunu alır; ordu uyanır --- */
const baSerbest = (o, v, w) => {
  scene.attach(o);
  BA.pr.push({ o, v: V(...v), w: V(...w) });
};
const baGozFilm = () => {
  baFilmAc('gozFilm');
  baTemiz();
  BA.F = null;
  BA.yil = Math.max(BA.yil, 1);
  const R = BA.R;
  R.p.set(0, 5, BAMZ);
  R.yaw = Math.PI;
  R.hz = 0;
  R.kalp.visible = true;
  dyPoz(R, 0);
  BA.pr = [];
  BA.K = baGozYap();
  BA.K.kol[1].visible = false;
  BA.K.yaw = Math.PI;
  BA.K.acH = 1;
  BA.K.p.set(-520, 340, BAZ - 700);
  scene.add(BA.K.m);
  BA.W = baOrduKur();
  baOrduPoz(BA.W, BAZ - 930);
  baOrduYer(BA.W);
  BA.W.goz.geometry.setDrawRange(0, 0);
  say('Demir Yumruk sendeliyor!', 1.6);
  boom(false, 1);
  tgs.forEach(o => {
    if (Math.hypot(o.p.x, o.p.z - BAMZ) < 330) scene.remove(o.m);
  });
};
const baParca = dt => {
  for (const p of BA.pr) {
    const y = p.y === undefined ? 14 : p.y;
    if (p.son) continue;
    p.v.y -= 42 * dt;
    p.o.position.addScaledVector(p.v, dt);
    p.o.rotation.x += p.w.x * dt;
    p.o.rotation.y += p.w.y * dt;
    p.o.rotation.z += p.w.z * dt;
    if (p.o.position.y < y) {
      p.o.position.y = y;
      baToz(p.o.position.x, p.o.position.z, 14, 40, 1.4);
      S.shake = Math.max(S.shake, 0.8);
      boom(false, 0.6);
      if (Math.abs(p.v.y) < 16) p.son = 1;
      p.v.set(p.v.x * 0.35, -p.v.y * 0.22, p.v.z * 0.35);
      p.w.multiplyScalar(0.3);
    }
  }
};
const baGozStep = (t, dt) => {
  const K = BA.K,
    R = BA.R,
    I = isinlar();
  if (t < 1.9) {
    R.gov.rotation.x = -0.06 * Math.sin(t * 5);
    if (Math.random() < 0.3) blast(baVec.set(R1(60), 60 + R1(40), BAMZ + 24), 0.7);
  }
  if (t > 1 && !BA.a1) {
    BA.a1 = 1;
    say('…', 1.2);
    tone(52, 2.6, 0, 'sine', 0.4);
  }
  /* ışın robotu belinden biçer */
  baVec.copy(K.p);
  if (t > 1.2 && t < 3.6) {
    scene.add(I.s);
    I.s.position.copy(K.p);
    I.s.scale.setScalar(140 + adim(t, 1.2, 2.2) * 380);
    I.s.material.opacity = 1;
  }
  if (t > 2 && t < 3.3) {
    if (!BA.a2) {
      BA.a2 = 1;
      noise(1.5, 1300, 0.45);
      tone(74, 1.4, 0, 'sawtooth', 0.14);
    }
    const k = (t - 2) / 1.3;
    baVe2.set(lerp(-70, 66, k), 64 - k * 8, BAMZ);
    scene.add(I.g);
    baVec.copy(baVe2).sub(K.p).normalize().multiplyScalar(180).add(baVe2);
    isinKoy(I.g, K.p, baVec, Math.min(1, k * 7, (1 - k) * 7) * 1.8);
    S.shake = Math.max(S.shake, 0.5);
    burst(baVe2, 5, [0xffe0a0, 0xff5a2a, 0xffffff], 90);
  } else scene.remove(I.g);
  if (t > 3 && !BA.a3) {
    BA.a3 = 1;
    for (let q = 0; q < 5; q++) blast(baVec.set(R1(60), 70 + R1(50), BAMZ + R1(30)), 2.2);
    boom(false, 1);
    S.shake = 1.5;
    flash = 0.4;
    R.kalp.visible = false;
    baSerbest(R.kol, [-22, 34, 26], [0.5, 0.4, 0.9]);
    BA.pr[0].y = 34;
    baSerbest(R.sol, [44, 30, 12], [1.2, 0, -1.4]);
    baSerbest(R.gov, [10, 26, -30], [-0.9, 0.3, 0.5]);
    BA.pr[2].y = 22;
    R.bac.forEach((b, q) => baSerbest(b, [q ? -9 : 9, 6, q ? 10 : -14], [q ? 0.8 : -0.9, 0, 0.2]));
  }
  if (BA.pr.length) baParca(dt);
  /* Göz alçalır */
  const u = adim(t, 3.3, 6.2);
  K.p.set(lerp(-520, 0, u), lerp(340, 158, u), lerp(BAZ - 700, BAMZ - 40, u));
  K.pit = -0.24 * adim(t, 5.6, 6.6) * (1 - adim(t, 8.7, 9.3));
  if (t > 3.6) gozSpr(K, 150 + (t > 8.8 ? 170 : 0), t > 8.8 ? 1 : 0.6);
  /* kolu yerden kalkıp yerine oturur */
  if (t > 6.3 && t < 8.5) {
    const o = R.kol,
      k = adim(t, 6.3, 8.3);
    if (!BA.a4) {
      BA.a4 = 1;
      BA.pr[0].son = 1;
      BA.kp = o.position.clone();
      BA.kq = o.quaternion.clone();
      say('Kendi kolunu geri alıyor…', 2);
      tone(90, 2, 0, 'sawtooth', 0.07);
      tone(180, 2, 0, 'sine', 0.08);
    }
    o.position.copy(BA.kp).lerp(baVec.set(60, 2, 2).applyMatrix4(K.m.matrixWorld), k);
    o.quaternion.copy(BA.kq).slerp(K.m.quaternion, k);
    if (Math.random() < 0.7) burst(o.position, 2, [0xff5a2a, 0xffd0a0], 50);
  }
  if (t > 8.4 && !BA.a5) {
    BA.a5 = 1;
    R.kol.visible = false;
    K.kol[1].visible = true;
    baVec.set(60, 2, 2).applyMatrix4(K.m.matrixWorld);
    burst(baVec, 40, [0xffffff, 0xffc08a, 0xff3a1c], 120);
    noise(0.4, 2600, 0.5);
    tone(120, 0.5, 0, 'square', 0.12);
    S.shake = 0.8;
  }
  K.sal = t > 8.9 && t < 10 ? 1 : lerp(K.sal, 0, dt * 3);
  if (t > 9 && !BA.a6) {
    BA.a6 = 1;
    kukre(1);
    say('KIZIL GÖZ GERİ DÖNDÜ', 2.2, true);
  }
  /* sessizlik, sonra ufuktaki gözler sırayla yanar */
  const W = BA.W;
  W.g.visible = t > 10;
  baIsik(0.55 * adim(t, 1, 5.5) + 0.45 * adim(t, 10.2, 13));
  const y = clamp((t - 11.2) / 2.4, 0, 1);
  W.goz.geometry.setDrawRange(0, (W.N * y * y) | 0);
  if (t > 11.2 && t < 13.6 && Math.random() < 0.25) tone(300 + Math.random() * 500, 0.06, 0, 'square', 0.02);
  if (t > 14 && !BA.a7) {
    BA.a7 = 1;
    W.hz = 1;
    kukre(1);
    noise(4, 200, 0.6);
  }
  K.p.y += 120 * adim(t, 10.3, 12.2);
  K.p.z -= 330 * adim(t, 10.3, 12.2);
  const s = Math.max(0, t - 14.2);
  baOrduPoz(W, BAZ - 930 + s * s * 150);
  if (s) {
    S.shake = Math.max(S.shake, 0.5);
    if (Math.random() < 0.7) blast(baVec.set(R1(500), 30 + R1(20), W.z + R1(60)), 2.4);
  }
  gozPoz(K, dt);
  if (t > 16.4) baYikFilm();
};
/* --- Ordu başkenti ezer: üç çekim --- */
const baYikFilm = () => {
  baFilmAc('yikFilm');
  baTemiz();
  baIsik(1);
  tgs.forEach(o => o !== BA.KU && scene.remove(o.m));
  baS.kub.visible = false;
  BA.W.g.visible = true;
  BA.W.hz = 1;
  BA.W.goz.geometry.setDrawRange(0, BA.W.N);
  BA.K.kol[1].visible = true;
  BA.oy = 0;
  say('Ordu başkente girdi!', 2.2);
  noise(9, 180, 0.55);
};
const baYikStep = (t, dt) => {
  const K = BA.K,
    I = isinlar(),
    /* dalga: kuzey mahalleler, kale, bütün şehir */
    wz = t < 4.2 ? BAZ - 830 + t * 188 : t < 8 ? BAZ - 90 + (t - 4.2) * 78 : BAZ + 170 + (t - 8) * 150;
  baOrduPoz(BA.W, wz);
  baYikKent(wz, true);
  if ((BA.oy -= dt) < 0) {
    BA.oy = 0.25;
    baOrduYer(BA.W);
  }
  S.shake = Math.max(S.shake, 0.35);
  /* patlamalar oyuncunun yakınında çizilir */
  S.p.set(0, 200, wz + 200);
  K.p.set(Math.sin(t * 0.7) * 150, 235, wz - 70);
  K.pit = -0.25;
  K.yaw = Math.PI + Math.sin(t * 0.9) * 0.35;
  gozPoz(K, dt);
  /* göz lazeri önündeki binaları tarar, ikinci çekimde kaleyi biçer */
  K.e.getWorldPosition(baVe2);
  if (t > 4.2 && t < 8) t3.set(-90 + (t - 4.2) * 60, 78 - (t - 4.2) * 8, BAZ + 30);
  else t3.set(Math.sin(t * 2.1) * 330, 20, wz + 170 + Math.sin(t * 3) * 60);
  scene.add(I.g);
  isinKoy(I.g, baVe2, t3, 1.3);
  if (Math.random() < 0.8) blast(baVec.copy(t3).add(t2.set(R1(16), R1(10), R1(16))), 2.2);
  if (Math.random() < 0.5) blast(baVec.set(R1(420), 25 + R1(30), wz + R1(80)), 2.6);
  if (Math.random() < 0.14) boom(false, 0.45);
  if (t > 4.2 && t < 8) baToz(R1(130), BAZ + R1(90), 2, 40, 2);
  if (t > 8.2 && !BA.a1) {
    BA.a1 = 1;
    say('BAŞKENT YERLE BİR OLDU', 2.4, true);
    tone(41, 3, 0, 'sine', 0.45);
  }
  if (t > 11.4) baKacBasla(0);
};
const baSahneSil = () => {
  if (BA.pr) for (const p of BA.pr) scene.remove(p.o);
  BA.pr = null;
  if (BA.R) scene.remove(BA.R.m);
  BA.R = null;
};

/* --- 5: kaçış parkuru --- */
const baEngSil = () => {
  if (!BA) return;
  for (const e of BA.eng || []) {
    if (e.m) scene.remove(e.m);
    if (e.g) scene.remove(e.g);
  }
  for (const m of BA.hm || []) scene.remove(m);
  BA.eng = BA.hm = null;
};
const baEngKur = i0 => {
  baEngSil();
  BA.eng = [];
  for (const k in BAENG) {
    const i = +k,
      tip = BAENG[k];
    if (i < i0) continue;
    const a = baCiz(i),
      l = a.lerp(baCiz(i + 1), 0.5),
      s = i % 2 ? 1 : -1,
      e = { i, tip, l, s, t: -1, x: baX(l.z) };
    const ag = G => {
      e.m = new T.Mesh(G, matF);
      scene.add(e.m);
      return e.m;
    };
    if (tip === 'kopru') {
      e.y = l.y > 88 ? l.y - 46 : l.y + 46;
      ag(baKoprG).position.set(e.x, e.y, l.z);
    } else if (tip === 'kemer') ag(baKemG).position.set(l.x, l.y - 74, l.z);
    else if (tip === 'kule') {
      e.b = V(e.x - s * 178, 5, l.z);
      const hy = l.y > 80 ? l.y - 47 : l.y + 47;
      e.r = -Math.atan2(l.x - e.b.x, hy - 5);
      e.u = V(-Math.sin(e.r), Math.cos(e.r), 0).multiplyScalar(262).add(e.b);
      ag(baKuleG).position.copy(e.b);
    } else if (tip === 'ayak') {
      ag(baAyakG).position.set(l.x + s * 58, 600, l.z);
      e.m.rotation.y = Math.PI;
      e.m.visible = false;
    }
    BA.eng.push(e);
  }
  BA.hm = Array.from({ length: 5 }, () => {
    const m = new T.Mesh(ringG, ringB);
    m.scale.setScalar(BAHR);
    scene.add(m);
    return m;
  });
};
const baHalkaCiz = () => {
  BA.hm.forEach((m, q) => {
    const i = BA.hi + q;
    m.visible = i < BAHN;
    if (!m.visible) return;
    baCiz(i, m.position);
    baCiz(i + 1, baVec).sub(m.position);
    m.rotation.set(0, Math.atan2(baVec.x, baVec.z), 0);
    m.material = q ? ringB : ringA;
    m.scale.setScalar(BAHR * (q ? 1 : 1 + Math.sin(S.t * 9) * 0.05));
  });
};
const baKacBasla = i0 => {
  baFilmKapa();
  baTemiz();
  baSahneSil();
  tgs.forEach(o => scene.remove(o.m));
  tgs = [];
  men = [];
  BA.yil = Math.max(BA.yil, 2);
  if (!BA.kg) BA.hak = clamp(BA.hak, 2, 3);
  const ilk = !BA.kg;
  BA.kg = 1;
  if (!BA.K) {
    BA.K = baGozYap();
    scene.add(BA.K.m);
  }
  BA.K.kol[1].visible = true;
  if (!BA.W) BA.W = baOrduKur();
  BA.W.g.visible = true;
  BA.W.hz = 1;
  BA.W.goz.geometry.setDrawRange(0, BA.W.N);
  baIsik(1);
  const z = BAHZ(i0) - 230;
  baKoy(baX(z), 84, z, Math.PI + Math.atan(baEg(z)));
  if (i0) baCiz(i0, baVec), (S.p.x = lerp(baX(z), baVec.x, 0.6)), (S.p.y = baVec.y);
  Object.assign(BA, {
    ph: 'kac',
    t: ilk ? 0 : 9,
    hi: i0,
    kn: i0,
    al: 0,
    ka: 0,
    kv: 130,
    hiz: 26,
    wz: z - 400,
    yo: Math.PI + Math.atan(baEg(z)),
    kt: 5,
    nt: 0,
    ns: 0,
    at: 0,
    uy: 0,
    gv: null,
  });
  baEngKur(i0);
  baDol(0.7);
  S.gas = 1;
  say('KAÇ!', 2.4, true);
  $('app').className = 'kacis kacti';
  setTimeout(() => $('app').className === 'kacis kacti' && ($('app').className = 'kacis'), 2300);
  setTimeout(() => BA && BA.ph === 'kac' && say('Halkalar hızlandırır, kaçırma!', 2), 2500);
  for (let q = 0; q < 6; q++) tone(q % 2 ? 620 : 830, 0.2, q * 0.2, 'square', 0.07);
};
const baPilot = (sx, up) => {
  if (!BA || BA.ph !== 'kac') return [sx, up];
  const a = Math.PI + Math.atan(baEg(S.p.z));
  /* burun yolun kıvrımını kendiliğinden izler; geri dönülmez */
  S.yaw += wrap(a - BA.yo);
  BA.yo = a;
  S.yaw -= sx * 0.0085;
  let e = wrap(S.yaw - a);
  if (Math.abs(sx) < 0.06) S.yaw -= e * 0.02;
  if (Math.abs(e) > 0.72) S.yaw = a + Math.sign(e) * 0.72;
  const x = S.p.x - baX(S.p.z),
    L = baGen(S.p.z) - 22;
  if (Math.abs(x) > L) {
    S.p.x = baX(S.p.z) + Math.sign(x) * L;
    e = wrap(S.yaw - a);
    /* +Z'ye uçarken +x tarafı küçük yaw demek */
    if (e * x < 0 || Math.abs(e) < 0.1) S.yaw = a - Math.sign(-x) * -0.12;
    baVur(J.hp * 0.05, 'Kayalara çarptın', 0.5);
  }
  if (S.p.y > 230) up = Math.min(up, -0.3);
  if (S.p.y < 16) {
    S.p.y = 16;
    up = Math.max(up, 0.5);
  }
  return [sx, up];
};
const baVur = (d, why, ara = 0.9) => {
  if (S.t < (BA.vz || 0)) return;
  BA.vz = S.t + ara;
  BA.hiz = Math.max(-15, BA.hiz - 17);
  baYara(d, why);
  burst(S.p, 14, [0xffc53d, 0xffffff], 50);
  boom(false, 0.5);
  if (!S.dead) say(why, 0.9);
};
/* engeller */
const baEngStep = dt => {
  const I = isinlar(),
    K = BA.K;
  let isin = null,
    asa = null;
  for (const e of BA.eng) {
    const u = e.l.z - S.p.z;
    if (u < -260 || u > 900) {
      if (u < -260 && e.m) e.m.visible = false;
      continue;
    }
    if (e.tip === 'kopru') {
      if (Math.abs(u) < 10 && Math.abs(S.p.y - e.y - 2) < 11) baVur(J.hp * 0.2, 'Köprüye çarptın');
    } else if (e.tip === 'kemer') {
      const r = Math.hypot(S.p.x - e.l.x, S.p.y - e.l.y + 74);
      if (Math.abs(u) < 16 && r > 114 && r < 166) baVur(J.hp * 0.2, 'Kayaya çarptın');
    } else if (e.tip === 'kule') {
      if (e.t < 0 && u < 470) {
        e.t = 0;
        noise(1.6, 260, 0.4);
        blast(baVec.copy(e.b).setY(30), 2.4);
      }
      if (e.t >= 0) {
        e.t += dt;
        const k = Math.min(1, e.t / 1.7);
        e.m.rotation.z =
          e.r *
          k *
          k *
          (k < 1 ? 1 : 1 - 0.02 * Math.max(0, Math.sin((e.t - 1.7) * 12)) * Math.max(0, 1 - (e.t - 1.7) * 2));
        if (k === 1 && !e.b1) {
          e.b1 = 1;
          boom(false, 0.8);
          S.shake = Math.max(S.shake, 0.7);
          baToz(e.x, e.l.z, 10, 60, 1.4);
        }
        if (Math.random() < 0.5)
          puff(e.b.x + R1(20), 20, e.b.z + R1(20), 0x8a7f72, 11, 1.4, R1(20), 16, R1(20), 12, 0, 0.7);
        if (Math.abs(u) < 14) {
          baVec.copy(S.p).setZ(e.l.z);
          baVe2.set(-Math.sin(e.m.rotation.z), Math.cos(e.m.rotation.z), 0).multiplyScalar(262).add(e.b);
          if (segD(e.b, baVe2, baVec) < 15) baVur(J.hp * 0.22, 'Kuleye çarptın');
        }
      }
    } else if (e.tip === 'ayak') {
      if (e.t < 0 && u < 440) {
        e.t = 0;
        e.m.visible = true;
        tone(60, 0.8, 0, 'sine', 0.3);
      }
      if (e.t >= 0) {
        e.t += dt;
        const k = Math.min(1, e.t / 0.75);
        e.m.position.y = lerp(430, 4, k * k);
        if (k === 1 && !e.b1) {
          e.b1 = 1;
          boom(false, 1);
          S.shake = 1.1;
          baToz(e.m.position.x, e.l.z, 26, 60, 1.9);
        }
        if (Math.abs(u) < 26 && Math.abs(S.p.x - e.m.position.x) < 25 && S.p.y > e.m.position.y)
          baVur(J.hp * 0.25, 'Dev ayağa çarptın');
      }
    } else if (e.tip === 'isin') {
      if (e.t < 0 && u < 330) {
        e.t = 0;
        say('Kızıl Göz nişan aldı!', 1.1);
        tone(880, 0.5, 0, 'sawtooth', 0.05);
      }
      if (e.t >= 0 && e.t < 2.5) {
        e.t += dt;
        isin = e;
      }
    } else if (e.tip === 'asa') {
      if (e.t < 0 && u < 480) {
        e.t = 0;
        tone(1200, 0.6, 0, 'sine', 0.06);
      }
      if (e.t >= 0 && u > -120) {
        e.t += dt;
        asa = asa && asa.l.z < e.l.z && asa.l.z > S.p.z ? asa : e;
      }
    }
  }
  /* Göz arkadan ışın atar: yanından geçer */
  if (isin) {
    const e = isin;
    K.e.getWorldPosition(baVec);
    baVe2.set(e.l.x + e.s * 40, Math.max(8, e.l.y - 34), e.l.z + 60);
    if (e.t < 1.1) {
      scene.add(I.n);
      I.n.position.copy(baVec);
      I.n.lookAt(baVe2);
      I.n.scale.set(1.4, 1.4, baVec.distanceTo(baVe2));
    } else {
      scene.remove(I.n);
      scene.add(I.g);
      if (!e.b1) {
        e.b1 = 1;
        noise(1.2, 1300, 0.4);
        S.shake = Math.max(S.shake, 0.5);
      }
      isinKoy(I.g, baVec, baVe2, Math.min(1, (2.5 - e.t) * 5));
      if (Math.random() < 0.4) blast(t3.copy(baVe2).add(t2.set(R1(16), R1(8), R1(16))), 1.5);
      if (S.p.z < baVe2.z && segD(baVec, baVe2, S.p) < 10) baVur(J.hp * 0.2, 'Işın çarptı');
    }
  } else scene.remove(I.g, I.n);
  /* kralın asası: gökten inen altın ışın */
  const A = BA.as;
  A.visible = !!asa;
  if (asa) {
    const e = asa,
      x = e.l.x + e.s * 40,
      yak = e.l.z - S.p.z < 230;
    baVec.set(x, 1500, e.l.z);
    baVe2.set(x, Math.max(0, baYer(x, e.l.z)), e.l.z);
    if (yak && !e.b1) {
      e.b1 = 1;
      noise(0.9, 1800, 0.35);
      tone(98, 0.9, 0, 'sawtooth', 0.1);
      S.shake = Math.max(S.shake, 0.6);
      blast(baVe2, 2.6);
      baToz(x, e.l.z, 14, 30, 1.4);
    }
    isinKoy(A, baVec, baVe2, yak ? 1.5 : 0.12);
    if (yak && Math.abs(e.l.z - S.p.z) < 14 && Math.abs(S.p.x - x) < 16) baVur(J.hp * 0.22, 'Asanın ışını çarptı');
  }
};
const BANOT = [55, 55, 82.4, 55, 65.4, 55, 87.3, 82.4];
const baKacStep = dt => {
  const z = S.p.z,
    W = BA.W,
    K = BA.K;
  baHalkaCiz();
  if (!S.dead) {
    S.gas = 1;
    /* bütün uçaklar aynı hızda: halka hız verir, kaçırmak ve çarpmak yavaşlatır */
    BA.hiz = clamp(BA.hiz - dt * 2.6, -15, 50);
    BA.kv = lerp(BA.kv, 128 + BA.hiz, Math.min(1, dt * 2.4));
    S.p.addScaledVector(fwd, (BA.kv - S.v) * dt);
    baEngStep(dt);
    if (S.film || S.dead) return;
    /* halkalar */
    baCiz(BA.hi, baVec);
    if (BA.hi < BAHN && S.p.z >= baVec.z) {
      const r = Math.hypot(S.p.x - baVec.x, S.p.y - baVec.y);
      if (r < BAHR + 2) {
        BA.al++;
        S.score += 40;
        S.combo = Math.min(10, S.combo + 1);
        BA.hiz = Math.min(50, BA.hiz + 11);
        burst(S.p, 10, [0xffc53d, 0xff7a1a, 0xfff1d8], 50);
        tone(440 * Math.pow(1.0595, S.combo * 2), 0.18);
        tone(660 * Math.pow(1.0595, S.combo * 2), 0.2, 0.05);
      } else {
        BA.ka++;
        S.combo = 0;
        BA.hiz = Math.max(-15, BA.hiz - 12);
        tone(150, 0.3, 0, 'square', 0.07);
        say('Halka kaçtı! Yaklaşıyorlar', 0.9);
      }
      BA.hi++;
      if (BAKON.includes(BA.hi)) {
        BA.kn = BA.hi;
        BA.hak = Math.min(3, BA.hak);
        S.hp = Math.min(J.hp, S.hp + J.hp * 0.3);
        misFill();
        S.fla = 3;
        if (BA.hi === 28) return baKralFilm();
        say('Kontrol noktası', 1.2);
      }
    }
    if (z > BASON - 70) return baSonFilm();
    /* takipçiler */
    if ((BA.kt -= dt) < 0) {
      BA.kt = 7;
      if (baRobSay() < 3) for (let q = 0; q < 2; q++) baAsker(q + BA.ns, true);
    }
  }
  /* sel: hiç durmaz */
  BA.wz += (S.dead ? 60 : 139 + 11 * adim(z, 0, 4000)) * dt;
  BA.wz = Math.max(BA.wz, z - BASEL);
  const ara = z - BA.wz;
  baOrduPoz(W, BA.wz);
  baYikKent(BA.wz, true);
  if ((BA.oy = (BA.oy || 0) - dt) < 0) {
    BA.oy = 0.4;
    baOrduYer(W);
  }
  if (Math.random() < 0.25) blast(baVec.set(baX(BA.wz) + R1(170), 14, BA.wz + 10), 1.6);
  /* Göz hep arkada, yukarıda */
  const gz = z - 250;
  K.p.lerp(baVec.set(baX(gz) + Math.sin(S.t * 0.7) * 40, Math.max(150, S.p.y + 60), gz), Math.min(1, dt * 5));
  K.p.z = Math.max(K.p.z, gz - 60);
  K.yaw = Math.PI + Math.atan(baEg(gz));
  K.pit = -0.1;
  K.acH = 1;
  gozPoz(K, dt);
  if (BA.kr.g.visible) baKralKoy(z - 1150);
  if (S.dead) return;
  if (ara < 12) return crash(false, 'Robot seli yuttu!');
  /* kalp atışı ve bas: yaklaştıkça hızlanır */
  const tel = clamp(1 - (ara - 60) / 330, 0, 1);
  S.hurt = Math.max(S.hurt, tel * 0.55 * (0.7 + 0.3 * Math.sin(S.t * 9)));
  S.shake = Math.max(S.shake, 0.06 + tel * 0.22);
  if ((BA.at -= dt) < 0) {
    BA.at = lerp(0.85, 0.36, tel);
    tone(56, 0.13, 0, 'sine', 0.3 + tel * 0.2);
    tone(47, 0.16, 0.15, 'sine', 0.26 + tel * 0.2);
  }
  if ((BA.nt -= dt) < 0) {
    BA.nt += lerp(0.19, 0.14, clamp(z / BASON, 0, 1));
    tone(BANOT[BA.ns % 8] * (BA.ns % 64 > 47 ? 1.189 : 1) * 2, 0.11, 0, 'sawtooth', 0.035);
    BA.ns++;
  }
  if (ara < 130 && S.t > BA.uy) {
    BA.uy = S.t + 5;
    say('ENSENDELER! Halkalardan geç', 1.4);
  }
  /* hız çizgileri */
  for (let q = 0; q < 2; q++) {
    const a = Math.random() * 6.28,
      r = 26 + Math.random() * 30;
    puff(
      S.p.x + Math.cos(a) * r + fwd.x * 160,
      Math.max(8, S.p.y + Math.sin(a) * r),
      S.p.z + 160,
      0xffd8c0,
      0.7,
      1,
      0,
      0,
      -60,
      0,
      0,
      0.5,
    );
  }
};
const baKralKoy = z => {
  const k = BA.kr;
  k.g.position.set(baX(z + 1000) * 0.6 + baX(z) * 0.4, -20, z);
  k.g.scale.setScalar(7);
  k.tac.rotation.y = S.t * 0.4;
  k.tac.position.y = 97 + Math.sin(S.t) * 0.8;
};
/* dikiz aynası: arkadan gelen sel */
const baAyC = new T.PerspectiveCamera(58, 3, 3, 4200);
const baAyna = () => {
  const kac = BA && BA.ph === 'kac' && !S.film && !S.dead && S.mode === 'fly' && !paused;
  if ($('ayna').hidden === !!kac) $('ayna').hidden = !kac;
  if (!kac) return;
  const w = Math.round(Math.min(W * 0.3, 300)),
    h = Math.round(w * 0.32),
    x = Math.round((W - w) / 2),
    y = H - 46 - h;
  baAyC.aspect = w / h;
  baAyC.updateProjectionMatrix();
  baAyC.position.set(S.p.x, S.p.y + 7, S.p.z - 14);
  baAyC.lookAt(baX(S.p.z - 260), S.p.y * 0.55 + 16, S.p.z - 260);
  ren.setScissorTest(true);
  ren.setScissor(x, y, w, h);
  ren.setViewport(x, y, w, h);
  const v = plane.visible;
  plane.visible = false;
  baAyC.updateMatrixWorld();
  adaGor(baAyC);
  ren.render(scene, baAyC);
  plane.visible = v;
  ren.setScissorTest(false);
  ren.setViewport(0, 0, W, H);
};
/* hız hissi: hızlandıkça görüş açısı genişler */
const baKare = dt => {
  if (S.film || S.mode !== 'fly') return;
  const h = BA && BA.ph === 'kac' && !S.dead ? 60 + clamp((BA.kv - 90) / 90, 0, 1) * 18 : 56;
  if (Math.abs(cam.fov - h) < 0.05) return;
  if (h === 56 && wasSc) return;
  cam.fov = lerp(cam.fov, h, Math.min(1, dt * 3));
  cam.updateProjectionMatrix();
};

/* --- 6: kral asasıyla bizi gösterir --- */
const baKralFilm = () => {
  baFilmAc('kralFilm');
  baTemiz();
  BA.as.visible = false;
  BA.fz = S.p.clone();
  BA.fy = S.yaw;
  BA.K.m.visible = false;
  for (const e of BA.eng) if (e.m) e.m.visible = false;
  BA.hm.forEach(m => (m.visible = false));
  baOrduPoz(BA.W, BA.wz);
  baOrduYer(BA.W);
  BA.kr.g.visible = true;
  BA.wz = Math.max(BA.wz, S.p.z - 420);
  tone(41, 5, 0, 'sine', 0.45);
  tone(61.7, 5, 0, 'sawtooth', 0.05);
};
const baKralStep = t => {
  const k = BA.kr;
  baKralKoy(BA.fz.z - 1050);
  /* asa yukarıda durur, sonra yavaşça bize iner */
  k.kol.rotation.x = lerp(-3, -1.3, adim(t, 1.7, 3.1));
  baOrduPoz(BA.W, BA.wz + t * 14);
  const p = adim(t, 3.1, 3.5);
  k.as.scale.setScalar(1 + p * 0.8);
  if (t > 3.2 && !BA.a1) {
    BA.a1 = 1;
    tone(110, 2, 0, 'sawtooth', 0.16);
    tone(116.5, 2, 0, 'sawtooth', 0.12);
    tone(55, 2.4, 0, 'square', 0.1);
    noise(1.6, 200, 0.5);
    S.shake = 0.7;
  }
  if (t > 3.1) {
    const I = isinlar();
    scene.add(I.s);
    k.as.getWorldPosition(I.s.position);
    I.s.scale.setScalar(p * (300 + Math.sin(S.t * 20) * 30));
    I.s.material.opacity = p;
  }
  if (Math.random() < 0.5) {
    const z = BA.fz.z - 640 - Math.random() * 200;
    puff(
      baX(z) + R1(330),
      50 + R1(40),
      z,
      Math.random() < 0.3 ? 0x7a2a1c : 0x241d20,
      70,
      2.6,
      R1(10),
      14,
      0,
      26,
      0,
      0.5,
    );
  }
  if (t > 5) baKralBit();
};
const baKralBit = () => {
  const s = BA.hi;
  baFilmKapa();
  baTemiz();
  $('app').className = 'kacis';
  BA.ph = 'kac';
  BA.t = 9;
  BA.K.m.visible = true;
  for (const e of BA.eng) if (e.m) e.m.visible = e.tip !== 'ayak' && e.i >= BA.hi;
  BA.kr.kol.rotation.x = -1.3;
  S.p.copy(BA.fz);
  S.yaw = BA.fy;
  BA.hi = s;
  BA.wz = S.p.z - 400;
  BA.hiz = Math.max(BA.hiz, 16);
  say('O da neydi?! KAÇ!', 1.8);
};

/* --- 7: kurtuluş --- */
const baSonFilm = () => {
  baFilmAc('sonFilm');
  baTemiz();
  baEngSil();
  BA.yil = 3;
  BA.as.visible = false;
  plane.visible = true;
  BA.K.m.visible = true;
  BA.fz = V(baX(BASON), S.p.y, BASON - 60);
  BA.wz = BASON - 480;
  baOrduPoz(BA.W, BASON - 26);
  baOrduYer(BA.W);
  BA.kr.g.visible = true;
  BA.kr.kol.rotation.x = -1.3;
  S.yaw = Math.PI;
  S.pit = 0.05;
  S.bank = 0;
  noise(1.5, 900, 0.3);
};
const baSonStep = (t, dt) => {
  S.p.set(BA.fz.x + Math.sin(t) * 14, lerp(BA.fz.y, 120, adim(t, 0, 3)), BA.fz.z + t * 150);
  S.bank = Math.sin(t * 1.4) * 0.3;
  const z = Math.min(BASON - 26, BA.wz + t * 150);
  BA.W.hz = z < BASON - 27 ? 1 : 0;
  baOrduPoz(BA.W, z);
  baKralKoy(BASON - 900);
  BA.kr.kol.rotation.x = lerp(-1.3, -3, adim(t, 5.4, 7.2));
  const K = BA.K;
  K.p.set(baX(BASON) + 130, 175, Math.min(BASON - 60, BASON - 420 + t * 120));
  K.yaw = Math.PI;
  K.pit = 0;
  gozPoz(K, dt);
  gozSpr(K, 170, 0.8);
  if (t > 2.6 && !BA.a1) {
    BA.a1 = 1;
    say('KURTULDUN!', 2, true);
    [262, 330, 392, 523].forEach((f, i) => tone(f, 0.6, i * 0.13, 'triangle', 0.1));
  }
  if (t > 5.4 && !BA.a2) {
    BA.a2 = 1;
    say('Ama ordu durmayacak… Sefer başladı', 3);
    tone(41, 4, 0, 'sine', 0.4);
  }
  if (t > 9) baSonBit();
};
const baSonBit = () => {
  baFilmKapa();
  baTemiz();
  BA.ph = 'son';
  BA.t = 9;
  S.god = true;
  S.p.set(baX(BASON), 130, BASON + 1100);
  S.yaw = Math.PI;
  S.pit = 0;
  S.gas = 0.6;
  S.v = (J.min + J.max) / 2;
};

/* --- Film ve kamera --- */
const baFilm = dt => {
  const t = (BA.t += dt);
  nukeStep(dt);
  flash = Math.max(0, flash - dt);
  S.shake = Math.max(0, S.shake - dt * 0.4);
  if (BA.ph === 'devFilm') {
    const R = BA.R;
    R.p.y = lerp(-130, 5, adim(t, 0.8, 4));
    R.vur = adim(t, 4.4, 5) * (1 - adim(t, 5.3, 6));
    if (t < 4.1) {
      S.shake = Math.max(S.shake, 0.35);
      if (Math.random() < 0.8) baToz(R1(60), BAMZ + R1(60), 3, 30, 1.2);
      if (Math.random() < 0.15) noise(0.5, 140, 0.3);
    }
    dyPoz(R, dt);
    if (t > 4.3 && !BA.a1) {
      BA.a1 = 1;
      say('DEMİR YUMRUK', 2.2, true);
      [147, 175, 220].forEach((f, i) => tone(f, 0.9, i * 0.14, 'sawtooth', 0.08));
    }
    if (t > 6.8 && !BA.a2) {
      BA.a2 = 1;
      say('Bu kol… Kızıl Göz’ün kopan kolu!', 2.6);
    }
    if (t > 9.4) baDevBasla();
  } else if (BA.ph === 'gozFilm') baGozStep(t, dt);
  else if (BA.ph === 'yikFilm') baYikStep(t, dt);
  else if (BA.ph === 'kralFilm') baKralStep(t);
  else if (BA.ph === 'sonFilm') baSonStep(t, dt);
};
const baCam = () => {
  const t = BA.t,
    c = cam.position;
  if (BA.ph === 'devFilm') {
    const a = 0.5 - t * 0.045,
      k = adim(t, 6.4, 7.6);
    c.set(Math.sin(a) * 250, lerp(44, 78, adim(t, 1, 5)), BAMZ + Math.cos(a) * 250);
    c.lerp(baVec.set(-150, 74, BAMZ + 130), k);
    t3.set(0, lerp(30, 70, adim(t, 1, 4.4)), BAMZ).lerp(baVec.set(-66, 66, BAMZ + 40), k);
  } else if (BA.ph === 'gozFilm') {
    const u = adim(t, 3, 6),
      v = adim(t, 8.6, 9.4),
      w = adim(t, 10.3, 12.2);
    c.set(lerp(80, 60, u), lerp(52, 88, u), BAMZ + lerp(250, 300, u) - v * 70);
    t3.set(0, lerp(78, 126, u) + v * 20, BAMZ - u * 20);
    c.lerp(baVec.set(50, 330, BAMZ + 60), w);
    t3.lerp(baVec.set(-10, 120, BAZ - 930), w);
  } else if (BA.ph === 'yikFilm') {
    if (t < 4.2) {
      c.set(-30 + t * 6, 128 - t * 5, BAZ - 60 + t * 22);
      t3.set(20, 62, BAZ - 560 + t * 40);
    } else if (t < 8) {
      const u = t - 4.2;
      c.set(-120 + u * 8, 62 + u * 10, BAMZ - 40 + u * 14);
      t3.set(10, 74, BAZ);
    } else {
      const u = t - 8;
      c.set(60 - u * 10, 250 + u * 8, BAZ + 1010 + u * 26);
      t3.set(0, 40, BAZ + 170);
    }
  } else if (BA.ph === 'kralFilm') {
    const z = BA.fz.z;
    c.set(baX(z), 74 - t * 2, z + 30 - t * 14);
    t3.copy(BA.kr.g.position).setY(lerp(150, 385, adim(t, 0.2, 1.7)));
  } else {
    const u = adim(t, 3.4, 5.4),
      x = baX(BASON);
    c.set(x + lerp(60, -20, u), lerp(64, 105, u), BASON + lerp(330, 520, u));
    t3.set(x, lerp(90, 210, u), BASON - lerp(100, 700, u));
    if (t < 2.4) t3.lerp(S.p, 1 - adim(t, 1.4, 2.4));
  }
  c.y = Math.max(c.y, baY(c.x, c.z) + 10);
  c.x += R1(S.shake * 4);
  c.y += R1(S.shake * 4);
  cam.lookAt(t3);
};
const baSkip = () => {
  if (BA.t < 1.5) return;
  if (BA.ph === 'devFilm') baDevBasla();
  else if (BA.ph === 'gozFilm') baYikFilm();
  else if (BA.ph === 'yikFilm') baKacBasla(0);
  else if (BA.ph === 'kralFilm') baKralBit();
  else if (BA.ph === 'sonFilm') baSonBit();
};

/* --- Akış --- */
const baBar = (n, k, cl = '') => {
  $('boss').hidden = false;
  $('boss').className = cl;
  $('bosN').textContent = n;
  $('bosB').style.width = clamp(k, 0, 1) * 100 + '%';
};
const baStep = dt => {
  BA.t += dt;
  baS.kub.visible = BA.ph === 'us' && BA.KU.shut;
  if (BA.ph === 'us') {
    const n = baYikik();
    /* her yıkılan hedef uçağı biraz onarır */
    if (n > (BA.yn || 0)) {
      if (!S.dead) S.hp = Math.min(J.hp, S.hp + J.hp * 0.05 * (n - (BA.yn || 0)));
      BA.yn = n;
    }
    baFlak(dt);
    baSiper(dt);
    if (n >= 5 && !BA.j2) {
      BA.j2 = 1;
      baJet(3, true);
      say('As pilotlar kalktı!', 1.8);
    }
    /* kalkana değen yanar */
    if (BA.KU.shut && !S.dead && S.t > (BA.kz || 0)) {
      const x = Math.hypot(S.p.x, S.p.z - BAZ) / 162,
        y = (S.p.y - 4) / 196;
      if (x * x + y * y < 1) {
        BA.kz = S.t + 0.5;
        baYara(J.hp * 0.1, 'Kalkana çarptın');
        say('Kalkan yakıyor! Uzaklaş', 1);
      }
    }
    if (BA.KU.shut && n >= BAC.gerek && !baKalkanN()) {
      BA.KU.shut = false;
      baDol(0.35);
      noise(1.6, 900, 0.4);
      tone(520, 1.2, 0, 'sawtooth', 0.08);
      tone(130, 1.6, 0.1, 'sawtooth', 0.1);
      say('Kalkan düştü! Komuta kulesini yık', 3);
      baJet(3, true);
      for (let q = 0; q < 2; q++) addHeli(q ? 260 : -260, BAZ - 200, q);
    }
    if (!alive(BA.KU) && !S.dead) {
      BA.ph = 'asker';
      BA.dal = 0;
      BA.bek = 2.4;
      baDol(0.4);
      BA.hak = Math.max(3, BA.hak);
      say('Kale düştü! Meydanda bir hareket var…', 2.4);
    }
    if (BA.ph === 'us' && !BA.KU.shut) baBar('Komuta kulesi', BA.KU.hp / BA.KU.mh);
    else $('boss').hidden = true;
  } else if (BA.ph === 'asker') {
    if (!S.dead && !baRobSay() && (BA.bek -= dt) < 0) {
      if (BA.dal === 2) return baDevFilm();
      BA.dal++;
      BA.bek = 2;
      for (let q = 0; q < (BA.dal === 1 ? 4 : 5); q++) baAsker(q);
      say(BA.dal === 1 ? 'Kendi robotlarını yapmışlar!' : 'İkinci manga geliyor!', 2.2);
      if (BA.dal === 1) kartGoster(['demirasker']);
    }
    $('boss').hidden = true;
  } else if (BA.ph === 'dev') {
    const n = BA.kab.filter(x => x > 0).length;
    if (n) baBar('Güç kutusu: ' + n, BA.kab.reduce((a, x) => a + Math.max(0, x), 0) / (BAC.kab * 3));
    else baBar('Demir Yumruk', (BA.kalp - BAC.kalp * 0.08) / (BAC.kalp * 0.92));
    if (BA.bitir) {
      BA.bitir = 0;
      return baGozFilm();
    }
  } else if (BA.ph === 'kac') {
    baKacStep(dt);
    if (BA.ph === 'kac') {
      const a = Math.max(0, S.p.z - BA.wz);
      baBar(`Robot seli ${Math.round((a * 3) / 10) * 10} m arkanda`, a / BASEL, a < 170 ? 'kac az' : 'kac');
    }
  } else $('boss').hidden = true;
  if (!S.film) starStep(dt);
};
MIS.baskent = {
  n: 'Başkent Baskını',
  first: 380000,
  again: 150000,
  third: 380000,
  g: ['Başkentin savunmasını çökert', 'Toplam 3 yıldız'],
  h: 'Çok zor saldırı. Savaşın kalbine, düşmanın başkentine giriyoruz:',
  e: [
    'Surların içindeki üsleri, radarları ve depoları yık',
    'Kaleyi kalkan koruyor: 4 kalkan üretecini patlat, sonra komuta kulesini yık',
    'Kale topları önünde patlar, düz uçma. Muhafız dronlar füzelerinin önüne atlar',
    '4 canın var, kaldığın yerden devam edersin',
  ],
  kart: ['muhafiz', 'demirasker', 'demiryumruk'],
  kn: 0,
  whole: true,
  world: baW,
  film: baFilm,
  cam: baCam,
  skip: baSkip,
  pilot: baPilot,
  kare: baKare,
  ayna: baAyna,
  foeMis: true,
  iz: () => (BA && BA.ph === 'kac' && BA.hi < BAHN ? baCiz(BA.hi) : null),
  /* kaçışta binaya sürtmek öldürmez, yola geri iter */
  rescue: () => {
    if (!BA || BA.ph !== 'kac' || S.hp <= 0 || S.p.z - BA.wz < 12) return false;
    const x = baX(S.p.z);
    S.p.x += clamp(x - S.p.x, -34, 34);
    S.p.y = Math.max(S.p.y, baYer(S.p.x, S.p.z) + 26);
    baVur(J.hp * 0.14, 'Binaya çarptın', 0.6);
    return true;
  },
  retry: () => {
    if (BA.ph === 'son' || --BA.hak <= 0) return false;
    clearShots();
    S.hp = J.hp * 0.45;
    const ph = BA.ph;
    if (ph === 'dev') baDevBasla();
    else if (ph === 'kac') {
      if (BA.kn === 0) BA.kr.g.visible = false;
      baKacBasla(BA.kn);
    } else {
      baFilmKapa();
      baKoy(0, 210, 250, 0);
      baDol(0.55);
    }
    setTimeout(() => BA && S.mode === 'fly' && say('Kalan canın: ' + BA.hak, 2.2), 2600);
    return true;
  },
  start: () => {
    mission.over = false;
    const as = isinYap(8);
    [0xffb020, 0xffd870, 0xfffbe8].forEach((c, q) => as.children[q].material.color.setHex(c));
    as.visible = false;
    scene.add(as);
    BA = {
      ph: 'us',
      t: 9,
      hak: 4,
      yil: 0,
      kab: [BAC.kab, BAC.kab, BAC.kab],
      kalp: BAC.kalp,
      ns: 0,
      fk: [],
      as,
      kr: kralKur(),
    };
    baIsik(0);
    baKuO[4] = 148;
    baYikKent(-1e5);
    baKoy(0, 210, 250, 0);
    stream(true);
    S.alert = true;
    baUsKur();
    kartGoster(['muhafiz']);
    say('Hedef: düşman başkenti. Savunmasını çökert', 3);
  },
  step: baStep,
  left: () => (BA.ph === 'son' ? 0 : 1 + foes.filter(alive).length),
  count: () => (BA.ph === 'kac' && BA.t < 5 ? S.stars : BA.yil),
  starTxt: n => ['', '1 yıldız!', '2 yıldız! Durma, kaç!', '3 yıldız! Ordudan kurtuldun'][n],
  clear: () => {
    if (!BA) return;
    baEngSil();
    baSahneSil();
    baTemiz();
    scene.remove(BA.as, BA.kr.g);
    BA.as.children.forEach(m => (m.geometry.dispose(), m.material.dispose()));
    BA.kr.pm.dispose();
    BA.kr.as.material.dispose();
    if (BA.W) baOrduSil(BA.W);
    if (BA.K) {
      scene.remove(BA.K.m);
      BA.K.own.forEach(g => g.dispose());
    }
    BA = null;
    flash = 0;
    $('boss').hidden = $('ayna').hidden = true;
    if ($('app').className.startsWith('kac')) $('app').className = '';
    cam.fov = 56;
    cam.updateProjectionMatrix();
  },
  goal: () =>
    ({
      us: BA.KU.shut
        ? `Savunma ${Math.min(BAC.gerek, baYikik())}/${BAC.gerek} · Kalkan ${4 - baKalkanN()}/4`
        : 'Komuta kulesini yık',
      asker: 'Robot: ' + baRobSay(),
      dev: 'Demir Yumruk’u yen',
      kac: `Halka ${BA.hi}/${BAHN}`,
    })[BA.ph] || '',
  result: () =>
    BA.yil > 2
      ? 'Başkent düştü, sen robot ordusundan kıl payı kurtuldun.'
      : BA.yil > 1
        ? 'Robot ordusu sana yetişti.'
        : BA.yil
          ? 'Demir Yumruk’u yendin.'
          : 'Başkentin savunmasını aşamadın.',
  /* savunma çok kalabalık: orada tek mermi daha az yakar */
  get hurt() {
    return BA && BA.ph === 'us' ? 0.17 : 0.32;
  },
  reload: 1.6,
};
