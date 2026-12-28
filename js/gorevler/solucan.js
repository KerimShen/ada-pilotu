/* Çöl Solucanı: üsse saldırı, üssü yutan dev solucan, içinde ilerleyiş, kalp savaşı ve kaçış. */
/* SO.ph: us, yutFilm, dis (dışarıda savaş), agizFilm (bizi yutar), ic, kalp, kalpFilm, kac, cikFilm, olum, son */
let SO = null;
const SOC = { can: 60000, pompa: 170, kalp: 950 },
  SOSUR = 37; /* kaçış süresi */
/* gerçek can puanı kadar hasar; ölüm sebebi ancak öldürürse yazılır */
const soYara = (d, why) => (S.hp - d <= 0 ? hurtMe(d, why) : hurtMe(d / mission.hurt));

/* --- Dünya --- */
const soIsik = ic => {
  soS.dis.g.visible = !ic;
  soS.ic.g.visible = ic;
  sea.visible = false;
  for (const c of clouds) c.visible = !ic;
  if (ic) {
    kumYap(1, soKiz, 200, 1900);
    hemiL.color.setHex(0xffc9a0);
    hemiL.groundColor.setHex(0xa0523a);
    hemiL.intensity = 1.05;
    sunL.intensity = 0.3;
  } else {
    kumYap(0.42, soKum, 260, 2300);
    hemiL.color.setHex(0xfff0d8);
    hemiL.groundColor.setHex(0xb07a4c);
    hemiL.intensity = 0.74;
    sunL.intensity = 0.85;
  }
};
const soW = {
  off: () => true,
  height: (x, z) => (SO && SO.icde ? siY(x, z) : soY(x, z)),
  open: () => {
    const dis = soDisKur();
    soS = { dis, ic: soIcKur() };
    scene.add(soS.dis.g, soS.ic.g);
    soIsik(false);
  },
  close: () => {
    scene.remove(soS.dis.g, soS.ic.g);
    for (const o of soS.dis.own.concat(soS.ic.own)) o.dispose();
    soS = null;
    sea.visible = true;
    for (const c of clouds) c.visible = true;
    kumYap(0);
    hemiL.color.setHex(0xcfe4ff);
    hemiL.groundColor.setHex(0x9a6b4c);
    hemiL.intensity = 0.72;
  },
  draw: () => {
    if (SO && SO.icde) siCiz();
  },
  map: (g, K) => {
    if (SO && SO.icde) {
      g.fillStyle = '#1c100e';
      g.fillRect(-140, -140, 280, 280);
      g.strokeStyle = '#8c5a40';
      const u = siS(S.p.z);
      for (let s = Math.max(0, u - 1700); s < Math.min(SIL, u + 1700); s += 60) {
        g.lineWidth = siR(s) * 2 * K;
        g.beginPath();
        g.moveTo((siX(s) - S.p.x) * K, (SIZ - s - S.p.z) * K);
        g.lineTo((siX(s + 66) - S.p.x) * K, (SIZ - s - 66 - S.p.z) * K);
        g.stroke();
      }
      return;
    }
    g.fillStyle = '#e3b878';
    g.fillRect(-140, -140, 280, 280);
    g.fillStyle = '#a85a36';
    for (const [x, z, r] of SOMASA) {
      g.beginPath();
      g.arc((x - S.p.x) * K, (z - S.p.z) * K, r * 0.8 * K, 0, 7);
      g.fill();
    }
    g.fillStyle = SO && SO.yutuldu ? '#2a1a12' : '#8a7a62';
    g.beginPath();
    g.arc(-S.p.x * K, (SOZ - S.p.z) * K, (SO && SO.yutuldu ? 130 : 270) * K, 0, 7);
    g.fill();
  },
};

/* --- 1: üs --- */
const SOUS = {
  hangar: [
    [-150, 60],
    [150, 60],
    [-180, -110],
    [190, -100],
  ],
  fuel: [
    [-90, -170],
    [80, 100],
    [105, -160],
  ],
  radar: [
    [-230, -10],
    [240, 0],
  ],
  hq: [[-75, -75]],
  aa: [
    [-120, 140],
    [130, 140],
    [0, -210],
    [-250, 90],
  ],
  sam: [
    [60, -55],
    [-40, 40],
  ],
};
const soUsKur = () => {
  for (const t in SOUS)
    for (const [x, z] of SOUS[t]) {
      const o = addTg(t, x, SOZ + z);
      o.us = 1;
    }
  for (let q = 0; q < 14; q++)
    addMan((q % 2 ? 1 : -1) * (30 + ((q * 37) % 190)), SOZ - 120 + ((q * 61) % 260), R1(60), q % 5 === 0);
};
const soYikik = () => tgs.filter(o => o.us && !alive(o)).length;

/* --- Sahne geçişleri --- */
const soTemiz = () => {
  for (const f of foes) scene.remove(f.m);
  foes = [];
  const I = isinlar();
  scene.remove(I.g, I.n, I.s);
};
const soFilmAc = ph => {
  Object.assign(SO, { ph, t: 0, a1: 0, a2: 0, a3: 0 });
  Object.assign(S, { film: true, scope: false, god: true, dead: 0 });
  clearShots();
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
};
const soFilmKapa = () => {
  S.film = false;
  $('app').className = '';
  Object.assign(S, { dead: 0, god: false, ground: false, hurt: 0, shake: 0, tg: null });
  flash = 0;
  plane.visible = true;
  snap = true;
};
const soDol = k => {
  S.hp = Math.min(J.hp, S.hp + J.hp * k);
  misFill();
  S.mr = S.mr2 = 0;
  S.bm = bombMax();
  S.fla = 3;
};
const soToz = (x, z, n, r, k = 1) => {
  const y = soY(x, z);
  for (let q = 0; q < n; q++)
    puff(
      x + R1(r),
      y + 3,
      z + R1(r),
      q % 3 ? 0xe0ad6c : 0xb98350,
      13 * k,
      1.7,
      R1(40 * k),
      22 * k + R1(26),
      R1(40 * k),
      14 * k,
      -14,
      0.7,
    );
};
/* gövdenin kumu deldiği yerlerde toz */
const soDelTozu = (W, dt) => {
  if ((SO.dt = (SO.dt || 0) - dt) > 0) return;
  SO.dt = 0.06;
  let o = W.kafa.position;
  for (let k = 0; k < SOLN; k++) {
    const s = W.s[k];
    if (o.y > 8 !== s.y > 8 && s.y > -300) soToz(s.x, s.z, 4, 200, 1.9);
    o = s;
  }
};

/* --- 2: üssün yutuluşu --- */
const soYutFilm = () => {
  soFilmAc('yutFilm');
  men = [];
  soTemiz();
  SO.W = solKur();
  SO.W.g.visible = false;
  SO.u = V(0.35, 0, 1).normalize();
  say('Yer sarsılıyor…', 2.2);
  tone(38, 4, 0, 'sine', 0.4);
};
const soUsBat = k => {
  /* bina ve hedefler huniye kayar */
  const u = soS.dis.us;
  u.position.y = -k * k * k * 60;
  u.scale.set(1 - k * 0.55, 1, 1 - k * 0.55);
  u.rotation.y = k * 0.8;
  for (const o of tgs)
    if (o.us) {
      if (!o.b0) o.b0 = o.m.position.clone();
      const x = o.b0.x,
        z = o.b0.z - SOZ,
        w = k * 0.8,
        r = 1 - k * 0.55;
      o.m.position.set(
        (x * Math.cos(w) + z * Math.sin(w)) * r,
        o.b0.y - k * k * k * 60,
        SOZ + (z * Math.cos(w) - x * Math.sin(w)) * r,
      );
      o.m.rotation.z = k * 0.9;
    }
};
const soUsSil = () => {
  tgs.forEach(o => scene.remove(o.m));
  tgs = [];
  soS.dis.us.visible = false;
  soS.dis.cukur.visible = true;
  SO.yutuldu = true;
};
const soUsOnar = () => {
  const u = soS.dis.us;
  u.position.y = 0;
  u.scale.set(1, 1, 1);
  u.rotation.y = 0;
  u.visible = true;
  soS.dis.cukur.visible = soS.dis.tum.visible = false;
};
const soYutFilmStep = (t, dt) => {
  const W = SO.W;
  if (t < 2.4) {
    S.shake = 0.35 + t * 0.2;
    if (Math.random() < 0.7) soToz(R1(420), SOZ + R1(360), 2, 40, 0.7);
    if (Math.random() < 0.2) noise(0.4, 130, 0.3);
  }
  soUsBat(adim(t, 1.4, 3.3));
  if (t > 2.1 && !SO.a1) {
    SO.a1 = 1;
    W.g.visible = true;
    boom(false, 1);
    noise(3, 240, 0.6);
    S.shake = 1.4;
    soToz(0, SOZ, 60, 300, 1.8);
  }
  if (t > 2.5 && W.kafa.position.y > 60 && !SO.yutuldu) soUsSil();
  if (t > 1.9) {
    /* ağzı açık yükselir, üssü içine alır, sonra eğilip bize bakar */
    const H = lerp(200, 640, adim(t, 2, 5.4));
    solDik(W, V(0, 0, SOZ), SO.u, H, t < 5 ? V(0, 1500, SOZ + 700) : cam.position);
    solPoz(W, lerp(1130, W.L, adim(t, 1.9, 4.9)));
    solAgiz(W.kafa, t < 4.2 ? 1 : t < 6.6 ? 1 - adim(t, 4.2, 5) : 0.95 * adim(t, 6.6, 7.1));
    soDelTozu(W, dt);
    if (t < 4.6 && Math.random() < 0.6) blast(t3.set(R1(200), 20 + R1(20), SOZ + R1(200)), 1.6);
  }
  if (t > 6.7 && !SO.a2) {
    SO.a2 = 1;
    kukre(1);
    say('ÇÖL SOLUCANI', 2.8, true);
  }
  if (t > 9.4) soDisBasla();
};

/* --- 3: dışarıda savaş: canı neredeyse hiç inmez --- */
const SOHAM = ['dik', 'sicra', 'sicra', 'cek', 'sicra', 'yut'];
const soDisBasla = () => {
  soFilmKapa();
  if (!SO.yutuldu) soUsSil();
  if (!SO.W) SO.W = solKur();
  SO.W.g.visible = true;
  SO.ph = 'dis';
  SO.sira = 0;
  SO.hz = 0;
  SO.b = V(0, 0, SOZ);
  S.p.set(260, 330, SOZ + 1200);
  S.yaw = 0.2;
  S.pit = S.bank = 0;
  S.v = (J.min + J.max) / 2;
  soDol(0.5);
  SO.F = sisFoe({
    n: 'Çöl Solucanı',
    hp: SOC.can,
    r: 60,
    pt: 0,
    main: true,
    k: 2,
    zirh: (o, d) => {
      soHas(d);
      return true;
    },
    ai: f => {
      f.p.copy(SO.W.kafa.position);
      f.shut = f.p.y < 10;
    },
  });
  soHamle();
  say('Bu şey devasa! Ateş et', 2.4);
  kartGoster(['solucan']);
};
const soHas = d => {
  if (SO.ph !== 'dis') return;
  /* ne yaparsan yap canı %82'nin altına inmez: onu dışarıdan öldüremezsin */
  SO.can = Math.max(SOC.can * 0.82, SO.can - d * 1.6);
  SO.F.fl = 0.1;
};
const soHamle = () => {
  const W = SO.W;
  SO.h = SOHAM[Math.min(SO.sira++, SOHAM.length - 1)];
  SO.ht = 0;
  SO.gt = 0;
  SO.ce = 0;
  if (SO.h === 'dik' || SO.h === 'cek') {
    /* oyuncunun ilerisinden çıkar */
    if (SO.sira > 1) {
      SO.b.set(S.p.x + fwd.x * 850 + R1(160), 0, S.p.z + fwd.z * 850 + R1(160));
      SO.b.y = 0;
    }
    SO.u.copy(S.p).sub(SO.b).setY(0).normalize();
    SO.D = SO.sira > 1 ? 1050 : 1e9;
  } else if (SO.h === 'sicra') {
    const w = 3.9,
      a = S.yaw + (Math.random() < 0.5 ? 1 : -1) * (0.7 + Math.random() * 0.9);
    SO.c = V(S.p.x + fwd.x * S.v * w, 0, S.p.z + fwd.z * S.v * w);
    SO.u.set(-Math.sin(a), 0, -Math.cos(a));
    solKemer(W, SO.c, SO.u, clamp(S.p.y + 10, 260, 620), 640);
    SO.D = 0;
    say('Kumun altından geliyor! Yön değiştir', 1.8);
    tone(48, 1.8, 0, 'sine', 0.35);
  } else soAgizFilm();
};
const soDisStep = dt => {
  const W = SO.W,
    k = W.kafa,
    T0 = (SO.ht += dt),
    tum = soS.dis.tum;
  SO.hz += dt;
  if (SO.h === 'dik' || SO.h === 'cek') {
    const dal = SO.h === 'dik' ? 9.5 : 9;
    tmp.copy(S.p).sub(SO.b).setY(0).normalize();
    /* yavaşça oyuncuya döner */
    SO.u
      .lerp(tmp, Math.min(1, dt * 0.9))
      .setY(0)
      .normalize();
    solDik(W, SO.b, SO.u, 570 + Math.sin(S.t * 0.9) * 40, S.p);
    SO.D = Math.min(W.L, SO.D + dt * 560);
    if (T0 > dal) {
      SO.dalis = (SO.dalis || 0) + dt * 850;
      solPoz(W, W.L - SO.dalis);
    } else {
      SO.dalis = 0;
      solPoz(W, SO.D);
    }
    let ag = 0.25 + 0.1 * Math.sin(S.t * 3);
    if (T0 > 1.8 && T0 < dal && !S.dead) {
      const uz = S.p.distanceTo(k.position);
      if (SO.h === 'dik') {
        /* kaya gülleleri tükürür */
        if ((SO.gt -= dt) < 0) {
          SO.gt = 1.7;
          SO.ag = 0.6;
          lead(k.position, S, 150, tmp).sub(k.position).normalize();
          for (let q = -1; q < 2; q++)
            launch(k.position, t2.copy(tmp).add(t3.set(R1(0.12) + q * 0.13, R1(0.1), R1(0.12))), false, q ? null : S, {
              sp0: 110,
              ms: 155,
              mt: q ? 0 : 0.5,
              md: 42,
              blast: 9,
              l: 9,
            });
          kukre(0.25);
        }
        SO.ag = Math.max(0, (SO.ag || 0) - dt);
        ag += SO.ag * 1.1;
      } else {
        /* içine çeker */
        if (!SO.ce) {
          SO.ce = 1;
          say('Seni içine çekiyor! Ters yöne kaç', 2.2);
          noise(6, 340, 0.4);
        }
        ag = 1;
        if (uz < 1000) {
          tmp.copy(k.position).sub(S.p).normalize();
          S.p.addScaledVector(tmp, dt * 26 * (1 - uz / 1400));
          S.shake = Math.max(S.shake, 0.18);
        }
        for (let q = 0; q < 2; q++) {
          t3.set(R1(1), R1(1), R1(1)).normalize().multiplyScalar(400).add(k.position).addScaledVector(SO.u, 260);
          tmp.copy(k.position).sub(t3);
          puff(t3.x, t3.y, t3.z, 0xe9bf82, 8, 0.8, tmp.x * 1.2, tmp.y * 1.2, tmp.z * 1.2, -5, 0, 0.6);
        }
        if (uz < 250) return soAgizFilm();
      }
    }
    solAgiz(k, lerp(k.agiz, ag, Math.min(1, dt * 7)));
    if (T0 > dal + 1.9) soHamle();
  } else if (SO.h === 'sicra') {
    /* önce kum tümseği yaklaşır, sonra kemer çizerek uçar */
    const g = soY(W.P[9].x, W.P[9].z);
    if (T0 < 2.1) {
      const q = T0 / 2.1;
      tum.visible = true;
      tum.position.set(W.P[9].x - SO.u.x * (1 - q) * 700, g - 6, W.P[9].z - SO.u.z * (1 - q) * 700);
      tum.scale.set(150, 30 + q * 32, 150);
      if (Math.random() < 0.7) soToz(tum.position.x, tum.position.z, 2, 80, 0.9);
      S.shake = Math.max(S.shake, 0.16);
      solPoz(W, -600);
    } else {
      if (tum.visible) {
        tum.visible = false;
        soToz(W.P[9].x, W.P[9].z, 40, 160, 1.7);
        kukre(0.6);
      }
      SO.D += dt * 760;
      solPoz(W, SO.D);
      solAgiz(k, lerp(k.agiz, SO.D < W.L * 0.62 ? 1 : 0.1, Math.min(1, dt * 5)));
    }
    if (SO.D > W.L + SOLN * SOLA) soHamle();
  }
  if (SO.ph !== 'dis') return;
  soDelTozu(W, dt);
  if (!S.dead && S.t > (SO.cz || 0) && solDeg(W, S.p, S.p, 4)) {
    SO.cz = S.t + 1.6;
    soYara(J.hp * 0.22, 'Solucana çarptın');
    burst(S.p, 14, [0xffc53d, 0xffffff], 50);
    boom(false, 0.6);
    S.p.y += 6;
    S.pit = 0.5;
  }
  /* oyuncu şaşırdıkça ipucu */
  for (const [z, y] of [
    [13, 'Mermiler zırhına işlemiyor!'],
    [27, 'Canı azıcık indi… Bu şey nasıl ölecek?!'],
    [41, 'Dışarıdan ölmüyor!'],
  ])
    if (SO.hz > z && SO.hz - dt <= z) say(y, 2.4);
};

/* --- 4: bizi yutar --- */
const soAgizFilm = () => {
  soFilmAc('agizFilm');
  if (S.p.y < 260) S.p.y = 260;
  soTemiz();
  SO.F = null;
  soS.dis.tum.visible = false;
  plane.visible = true;
  S.pit = S.bank = 0;
  SO.u.set(-Math.sin(S.yaw), 0, -Math.cos(S.yaw));
  const p = S.p,
    u = SO.u,
    P = [
      [40, -1400],
      [40, -500],
      [38, 0],
      [42, p.y - 120],
      [50, p.y],
      [100, p.y + 230],
      [260, p.y + 390],
      [480, p.y + 350],
      [660, p.y + 60],
      [720, -400],
      [720, -1300],
    ].map(([a, y]) => V(p.x + u.x * a, y, p.z + u.z * a));
  solYol(SO.W, new T.CatmullRomCurve3(P, false, 'centripetal').getPoints(70), u);
  SO.c = p.clone();
  SO.D = 0;
  say('ALTINDAN GELİYOR!', 1.6);
  tone(40, 2.6, 0, 'sine', 0.4);
};
const soAgizStep = (t, dt) => {
  const W = SO.W;
  /* uçak yavaşça ilerler, solucan tam altından ağzı açık çıkar */
  if (t < 2.35) S.p.addScaledVector(SO.u, dt * 21);
  const top = 1400 + S.p.y;
  SO.D = lerp(900, top - 30, adim(t, 0.4, 2.7)) + Math.max(0, t - 2.4) * 330;
  solPoz(W, SO.D);
  solAgiz(W.kafa, t < 2.3 ? 1 : 1 - adim(t, 2.3, 2.7));
  soDelTozu(W, dt);
  if (t < 1.2) soToz(SO.c.x + SO.u.x * 40, SO.c.z + SO.u.z * 40, 3, 130, 1.1);
  if (t > 2.4 && !SO.a1) {
    SO.a1 = 1;
    plane.visible = false;
    boom(false, 1);
    noise(0.7, 200, 0.6);
    S.shake = 1.3;
    say('YUTULDUN!', 1.8, true);
  }
  if (t > 3.9) {
    $('app').className = 'film kara';
    flash = adim(t, 3.9, 4.7);
  }
  if (t > 5) soIcBasla(0);
};

/* --- 5: içerisi --- */
/* bölümler: başlangıç yeri ve oyuncu oraya varınca gelenler [yer, taramalı, roketçi] */
const SOBOL = [
  {
    s: 130,
    g: [
      [170, 2, 0],
      [870, 3, 1],
    ],
    t: [
      [590, 0.9],
      [840, 2.2],
      [1180, 4.1],
      [1260, 1.57],
    ],
  },
  {
    s: 1810,
    g: [
      [1820, 3, 0],
      [2580, 3, 1],
    ],
    t: [
      [2150, 0.9],
      [2380, 2.3],
      [2900, 1.2],
      [3080, 2.0],
      [3250, 0.2],
    ],
  },
  {
    s: 3700,
    g: [
      [3710, 2, 1],
      [4130, 2, 1],
    ],
    t: [
      [3780, 1.57],
      [3960, 0.6],
      [4160, 2.5],
      [4340, 1.57],
    ],
  },
];
const soIcKoy = (s, yon) => {
  siP(s, S.p);
  S.yaw = yon > 0 ? 0 : Math.PI;
  S.pit = S.bank = 0;
  S.v = (J.min + J.max) / 2;
  /* yarım kalan kendiliğinden dönüş yeni yere taşınmasın */
  SO.dn = 0;
  SO.dy = null;
};
const soIcGir = () => {
  if (!SO.icde) {
    SO.icde = true;
    soIsik(true);
    if (SO.W) SO.W.g.visible = false;
  }
};
/* b bölümünü kurar; kırılmış kilitler kırık kalır */
const soBolum = (b, u = 0) => {
  SO.b2 = b;
  SO.gel = SOBOL[b].g.filter(g => g[0] >= u);
  for (const [s, a] of SOBOL[b].t) if (s > u + 120) soTaret(s, a);
  if (b < 2) for (let i = 0; i < 3; i++) if (SO.kilit[b][i]) soKilit(b, i);
};
const soIcBasla = b => {
  soFilmKapa();
  soTemiz();
  soIcGir();
  SO.ph = 'ic';
  SO.t = SO.yil ? 9 : 0;
  /* ölünce bölümde en son varılan yerden devam edilir */
  const u = SO.yil ? SO.varis : 0;
  soIcKoy(Math.max(SOBOL[b].s, u), 1);
  soDol(SO.yil ? 0.6 : 1);
  soBolum(b, u);
  if (!SO.yil) {
    SO.hak = 3;
    SO.yil = 1;
    say('GÖREV ŞİMDİ BAŞLIYOR', 2.8, true);
    setTimeout(() => SO && SO.ph === 'ic' && say('Solucanın içindesin! Kalbine ulaş', 2.6), 3000);
    kartGoster(['ictaret', 'tarama']);
  }
};
const soRobSay = () => foes.filter(f => f.rob && alive(f)).length;
const soGetir = (t, r, s1, s2, kac) => {
  const u = siS(S.p.z);
  for (let q = 0; q < t + r; q++)
    soRob(q < t ? 0 : 1, clamp(u + (kac ? -260 - q * 40 : 360 + q * 30), s1, s2), q + SO.ri++, s1, s2, kac);
};
const soIcStep = dt => {
  const u = siS(S.p.z),
    b = SO.b2,
    son = b < 2 ? KAPK[b] - 40 : 4400;
  while (SO.gel.length && u > SO.gel[0][0]) {
    const [yer, t, r] = SO.gel.shift();
    SO.varis = yer;
    soGetir(t, r, SOBOL[b].s, son);
    say(r ? 'Robot askerler! Roketçi de var' : 'Robot askerler geliyor!', 1.6);
  }
  if (b < 2 && !SO.kap[b].ac && !SO.kilit[b].some(x => x)) {
    SO.kap[b].ac = 1;
    say('KAPAK AÇILDI! İleri', 2.2);
    noise(1.4, 260, 0.4);
    [330, 440, 660].forEach((f, i) => tone(f, 0.25, i * 0.12, 'square', 0.05));
    soDol(0.4);
  }
  if (b < 2 && u > KAPK[b] + 25) {
    /* geride kalanlar bırakılır */
    for (const f of foes)
      if (f.rob || f.tar) {
        scene.remove(f.m);
        f.hp = 0;
        f.gone = 1;
        f.fall = () => {};
      }
    soBolum(b + 1);
    say(b ? 'Kalp sesi geliyor… Yaklaştın' : 'Mideye giriyorsun. Aside değme!', 2.4);
  }
  if (b === 2 && u > 4570) soKalpBasla();
};
/* düz uçuşta duvar, engel ve kapaklar; uçuş kolunu düzeltir */
const soPilot = (sx, up) => {
  if (!SO.icde) return [sx, up];
  const kac = SO.ph === 'kac',
    s = siS(S.p.z);
  if (s < 24 && !kac) {
    S.p.z = SIZ - 24;
  }
  if (s > SIL - 30) S.p.z = SIZ - SIL + 30;
  const cx = siX(s),
    cy = siYk(s),
    L = siR(s) - 15,
    dx = S.p.x - cx,
    dy = S.p.y - cy,
    r = Math.hypot(dx, dy);
  let sert = 0;
  if (r > L) {
    /* duvara sürtünür: içeri itilir, burnu duvardan çevrilir */
    const nx = dx / r,
      ny = dy / r;
    S.p.x = cx + nx * L;
    S.p.y = cy + ny * L;
    dirOf(S, tmp);
    const d = tmp.x * nx + tmp.y * ny;
    if (d > -0.12) {
      tmp.x -= nx * (d + 0.14);
      tmp.y -= ny * (d + 0.14);
      tmp.normalize();
      S.yaw += wrap(Math.atan2(-tmp.x, -tmp.z) - S.yaw) * 0.35;
      S.pit = lerp(S.pit, Math.asin(clamp(tmp.y, -0.6, 0.6)), 0.35);
    }
    if (S.t > (SO.sz || 0)) {
      SO.sz = S.t + 0.45;
      soYara(J.hp * 0.03, 'Duvara çarptın');
      noise(0.25, 1800, 0.2);
      SO.yv = Math.max(SO.yv || 0, 0.25);
    }
    t3.set(cx + nx * (L + 8), cy + ny * (L + 8), S.p.z);
    burst(t3, 3, [0xffc53d, 0xff8a2a], 30);
  }
  /* kapalı uçlar: yaklaşınca uçak kendiliğinden geri döner */
  const yon = -Math.cos(S.yaw) < 0 ? 1 : -1; /* 1: derine */
  if (!kac) {
    let u = 1e9;
    KAPK.forEach((k, q) => {
      if (SO.kap[q].a < 0.6 && (k - s) * yon > 0) u = Math.min(u, Math.abs(k - s));
    });
    if (SO.ph === 'kalp' && yon < 0) u = Math.min(u, s - 4530);
    u = Math.min(u, yon > 0 ? SIL - 20 - s : s - 60);
    const D = 60 + (S.v / Math.max(0.55, J.turn)) * 1.05;
    if (u < D) {
      if (!SO.dn) {
        SO.dn = dx > 0 ? (yon > 0 ? -1 : 1) : yon > 0 ? 1 : -1;
        if (S.t > (SO.kz || 0) && SO.ph === 'ic') {
          SO.kz = S.t + 7;
          say(yon > 0 ? 'Kapak kapalı! 3 kilidi vur' : 'Geri dönüş yok, ileri!', 1.8);
        }
      }
      sert = 1;
    }
    if (u < 22) S.p.z += yon * (22 - u);
  }
  if (!kac && (sert || (SO.dn && Math.abs(wrap(S.yaw - SO.dy)) < 2.2))) {
    if (sert && SO.dy === null) SO.dy = S.yaw;
    /* tam yatışla döner; ağır uçaklara biraz yardım */
    S.yaw -= SO.dn * (1 / 60) * 0.55;
    return [SO.dn, clamp((cy - S.p.y) * 0.012 - S.pit, -1, 1)];
  }
  SO.dn = 0;
  SO.dy = null;
  if (kac) {
    /* geri dönülmez: burun ağza bakar */
    const e = wrap(S.yaw - Math.PI);
    if (Math.abs(e) > 0.95) S.yaw = Math.PI + Math.sign(e) * 0.95;
  }
  return [sx, up];
};
const soVur = (d, yaz) => {
  if (S.t < (SO.ez || 0)) return;
  SO.ez = S.t + 1;
  soYara(d, yaz);
  SO.yv = 0.55;
  burst(S.p, 14, [0xffc53d, 0xffffff], 45);
  boom(false, 0.5);
};
const soEngel = () => {
  const s = siS(S.p.z);
  for (const e of SIE) {
    if (Math.abs(s - e.s) > (e.tip === 'cark' ? 9 : 20)) continue;
    const x = S.p.x - siX(e.s),
      y = S.p.y - siYk(e.s);
    if (e.tip === 'cark') {
      const r = Math.hypot(x, y) / siR(e.s),
        a = ((((Math.atan2(y, x) - Math.PI / 2 - S.t * e.w) % 2.094) + 2.094) % 2.094) / 2.094,
        g = 0.1 / Math.max(0.3, r) / 2.094;
      if (r > 0.33 && (a < g || a > 1 - g)) soVur(J.hp * 0.2, 'Dişli çarka çarptın');
    } else if (Math.abs(y) > siAra(e) - 5) {
      soVur(J.hp * 0.22, 'Pres ezdi');
      S.p.y = siYk(e.s) + Math.sign(y) * (siAra(e) - 8);
    }
  }
  if (s > 2720 && s < 3560 && S.p.y < siYk(3130) - 410 * MIDY + 5) {
    S.p.y = siYk(3130) - 410 * MIDY + 5;
    S.pit = Math.max(S.pit, 0.25);
    if (S.t > (SO.as || 0)) {
      SO.as = S.t + 0.5;
      soYara(J.hp * 0.07, 'Asit eritti');
      say('Asit! Yüksel', 1);
      burst(S.p, 6, [0xc8f050, 0x9ccf2a], 30);
    }
  }
};

/* --- 6: kalp --- */
const soKalpBasla = () => {
  if (SO.ph === 'kalp') return;
  soTemiz();
  Object.assign(SO, { ph: 'kalp', rt: 5, st: 5, sok: 0, sg: 0 });
  if (!SO.kg) SO.hak = Math.min(3, SO.hak + 1);
  SO.kg = 1;
  soDol(0.5);
  SO.pom.forEach((h, q) => {
    if (h <= 0) return;
    const m = new T.Mesh(siPomG, matF),
      is = new T.Mesh(siPomIsG, new T.MeshBasicMaterial({ color: 0xff5a30 })),
      o = new T.Object3D();
    m.add(is);
    m.scale.setScalar(1.9);
    m.quaternion.copy(soS.ic.dam[q].quaternion);
    o.add(m);
    scene.add(o);
    sisFoe({
      n: 'Kan pompası',
      verb: ' patladı +',
      m: o,
      p: siDamYer(q, 0.58),
      hp: h,
      mh: SOC.pompa,
      r: 33,
      pt: 400,
      k: 1.8,
      main: true,
      pom: 1,
      ai: f => {
        SO.pom[q] = f.hp;
        is.material.color.setHex(f.fl > 0 ? 0xffffff : 0xff5a30);
        is.scale.setScalar(1 + 0.12 * Math.max(0, Math.sin(S.t * 5 + q)));
      },
      fall: f => {
        scene.remove(f.m);
        is.material.dispose();
        f.gone = 1;
      },
      onDie: () => {
        SO.pom[q] = 0;
        soS.ic.dam[q].visible = false;
        SO.vur += 0.25;
        if (!SO.pom.some(x => x > 0))
          setTimeout(() => SO && SO.ph === 'kalp' && say('KALP AÇIKTA! VUR', 2.4, true), 900);
      },
    });
  });
  SO.KF = sisFoe({
    n: 'Solucanın kalbi',
    hp: SO.kcan,
    mh: SOC.kalp,
    r: 92,
    pt: 5000,
    main: true,
    k: 3,
    p: siP(SIK),
    ai: f => {
      f.shut = SO.pom.some(x => x > 0);
      SO.kcan = f.hp;
      if (!f.shut) dumanla(f, 120, SO.adt);
    },
    onDie: () => (SO.kalpOl = 1),
  });
  say('KALP ODASI: 4 kan pompasını patlat', 3);
  kartGoster(['solkalp']);
};
const soKalpStep = dt => {
  const K = SO.KF,
    ac = !K.shut,
    I = soS.ic;
  /* koruyucu robotlar */
  if ((SO.rt -= dt) < 0) {
    SO.rt = ac ? 8 : 10;
    if (soRobSay() < 3) soGetir(1, Math.random() < 0.4 ? 1 : 0, 4600, SIL - 80);
  }
  if (S.dead) return;
  burstFire(
    K,
    dt,
    { R: 620, n: 7, rel: ac ? 1.6 : 2.6, sp: 300, spr: 0.1, dmg: 5 },
    t3
      .copy(K.p)
      .setY(K.p.y + 6)
      .clone(),
  );
  /* şok dalgası: oyuncunun yüksekliğinde yayılan halka; yukarı ya da aşağı kaçılır */
  SO.st -= dt;
  if (SO.st < 1.3 && !SO.sok) {
    SO.sok = 1;
    SO.sy = clamp(S.p.y, siYk(SIK) - 260, siYk(SIK) + 260);
    if (!SO.uy) say('Şok dalgası! Alçal ya da yüksel', 2);
    SO.uy = 1;
    [200, 260, 340].forEach((f, i) => tone(f, 0.3, i * 0.3, 'sawtooth', 0.05));
  }
  I.sok.visible = SO.sok > 0;
  if (SO.sok) {
    const r = SO.st > 0 ? 100 + 10 * Math.sin(S.t * 30) : 100 - SO.st * 250;
    I.sok.position.set(K.p.x, SO.sy, K.p.z);
    I.sok.scale.set(r, r > 120 ? 460 : 220, r);
    I.sok.material.opacity = SO.st > 0 ? 0.45 : clamp(1.1 - r / 580, 0, 0.9);
    if (SO.st <= 0) {
      if (!SO.sg) {
        SO.sg = 1;
        SO.sv = 0;
        noise(0.8, 300, 0.4);
        tone(70, 0.8, 0, 'sine', 0.4);
      }
      const d = Math.hypot(S.p.x - K.p.x, S.p.z - K.p.z);
      if (!SO.sv && Math.abs(d - r) < 14 && Math.abs(S.p.y - SO.sy) < 21) {
        SO.sv = 1;
        soYara(J.hp * 0.16, 'Şok dalgası');
        burst(S.p, 12, [0xff7a3a, 0xffffff], 40);
      }
      if (r > 580) Object.assign(SO, { sok: 0, sg: 0, st: ac ? 4.6 : 6.5 });
    }
  }
  /* kalbin içinden geçilmez */
  tmp.copy(S.p).sub(K.p);
  if (tmp.length() < 112) {
    tmp.normalize();
    S.p.copy(K.p).addScaledVector(tmp, 115);
    S.yaw += wrap(Math.atan2(-tmp.x, -tmp.z) - S.yaw) * 0.5;
    soVur(J.hp * 0.08, 'Kalbe çarptın');
  }
};

/* --- 7: kaç! --- */
const soKalpFilm = () => {
  soFilmAc('kalpFilm');
  soTemiz();
  SO.hak = Math.max(2, SO.hak);
  SO.yil = 2;
  soS.ic.sok.visible = false;
  SO.KF = null;
  say('Kalp parçalanıyor!', 1.8);
  kukre(1);
};
const soKalpFilmStep = t => {
  const K = siP(SIK, t3).clone();
  SO.vur = 1 + t;
  S.shake = Math.max(S.shake, 0.3);
  if (Math.random() < 0.5) {
    blast(K.clone().add(V(R1(150), R1(150), R1(150))), 2.6);
    noise(0.3, 300, 0.25);
  }
  if (t > 2.3 && !SO.a1) {
    SO.a1 = 1;
    soS.ic.kalp.visible = false;
    for (let q = 0; q < 6; q++) blast(K.clone().add(V(R1(170), R1(170), R1(170))), 4.6);
    boom(false, 1);
    S.shake = 1.6;
    flash = 0.5;
  }
  if (t > 3.6) soKacBasla();
};
const soKacBasla = () => {
  soFilmKapa();
  soTemiz();
  soIcGir();
  soS.ic.kalp.visible = false;
  soS.ic.agM.color.setHex(0xffe2b0);
  Object.assign(SO, { ph: 'kac', sure: SOSUR, kv: 60, yv: 0, bip: 0, kt: 2.5, mo: [], mt2: 1 });
  SO.kap.forEach(k => Object.assign(k, { a: 1, ac: 1 }));
  soIcKoy(4420, -1);
  soDol(0.7);
  S.gas = 1;
  SO.t = SO.kg2 ? 9 : 0;
  SO.kg2 = 1;
  say('KAÇ!', 3, true);
  $('app').className = 'kacti';
  setTimeout(() => $('app').className === 'kacti' && ($('app').className = ''), 2900);
  for (let q = 0; q < 6; q++) tone(q % 2 ? 620 : 830, 0.22, q * 0.24, 'square', 0.07);
  setTimeout(() => SO && SO.ph === 'kac' && say('Son gaz ağzına uç! Her şey patlıyor', 2.2), 3000);
};
const soKacStep = dt => {
  const s = siS(S.p.z);
  if (S.dead) return;
  SO.sure -= dt;
  S.gas = 1;
  /* bütün uçaklar aynı hızda kaçar; çarpınca yavaşlar */
  SO.yv = Math.max(0, (SO.yv || 0) - dt * 0.6);
  SO.kv = Math.min(180 * (1 - SO.yv), SO.kv + dt * 62);
  S.p.addScaledVector(fwd, (SO.kv - S.v) * dt);
  S.shake = Math.max(S.shake, 0.1);
  if ((SO.bip -= dt) < 0) {
    SO.bip = SO.sure < 10 ? 0.5 : 1;
    tone(SO.sure < 10 ? 1050 : 780, 0.09, 0, 'square', 0.05);
  }
  /* patlamalar: yanlarda ve arkadan yetişen alevler */
  if (Math.random() < 0.3) {
    const u = s - 180 - Math.random() * 340,
      a = Math.random() * 6.28;
    if (u > 20) {
      const r = siR(u) - 8;
      blast(t3.set(siX(u) + Math.cos(a) * r, siYk(u) + Math.sin(a) * r, SIZ - u), 2.4);
      if (Math.random() < 0.5) noise(0.4, 260, 0.2);
    }
  }
  for (let q = 0; q < 2; q++) {
    const a = Math.random() * 6.28,
      r = siR(s) * (0.6 + Math.random() * 0.35);
    puff(
      siX(s) + Math.cos(a) * r,
      siYk(s) + Math.sin(a) * r,
      S.p.z - 60,
      q ? 0xff8a2a : 0xffc050,
      9,
      0.9,
      0,
      0,
      190,
      8,
      0,
      0.55,
    );
  }
  /* tavandan kopan parçalar */
  if ((SO.mt2 -= dt) < 0 && s > 500) {
    SO.mt2 = 1.5;
    const u = s - 500,
      m = new T.Mesh(colKayG, matKir),
      R = siR(u);
    m.scale.set(24, 15, 20);
    m.position.set(clamp(S.p.x + R1(90), siX(u) - R * 0.6, siX(u) + R * 0.6), siYk(u) + R * 0.75, SIZ - u);
    scene.add(m);
    SO.mo.push({ m, v: -8, l: 5 });
  }
  for (const o of SO.mo) {
    o.l -= dt;
    o.v -= 50 * dt;
    o.m.position.y += o.v * dt;
    o.m.rotation.x += dt * 2;
    o.m.rotation.z += dt * 1.3;
    if (!o.vu && o.m.position.distanceTo(S.p) < 27) {
      o.vu = 1;
      soVur(J.hp * 0.14, 'Düşen parça çarptı');
    }
    if (o.l < 0) scene.remove(o.m);
  }
  SO.mo = SO.mo.filter(o => o.l > 0);
  /* kapaklar yaklaştıkça kapanır: ortadaki delikten geç */
  KAPK.forEach((k, q) => {
    const u = s - k;
    if (u < 800 && u > -60) {
      SO.kap[q].a = lerp(0.34, 1, clamp((u - 90) / 660, 0, 1));
      if (u < 780 && !SO.kap[q].uy) {
        SO.kap[q].uy = 1;
        say('Kapak kapanıyor! Tam ortadan geç', 1.6);
      }
      if (Math.abs(u) < 9) {
        const x = S.p.x - siX(k),
          y = S.p.y - siYk(k),
          r = Math.hypot(x, y),
          D = SO.kap[q].a * 208 - 4;
        if (r > D) {
          soVur(J.hp * 0.25, 'Kapağa çarptın');
          S.p.x = siX(k) + (x / r) * D * 0.8;
          S.p.y = siYk(k) + (y / r) * D * 0.8;
        }
      }
    }
  });
  /* kovalayan robotlar */
  if ((SO.kt -= dt) < 0 && s > 950) {
    SO.kt = 6;
    if (soRobSay() < 5) {
      soGetir(3, 0, 80, 4600, true);
      say('Robotlar peşinde!', 1.3);
    }
  }
  if (SO.sure <= 0) return crash(false, 'Süre bitti, patlamada kaldın');
  if (s < 60) soCikFilm();
};
const matKir = new T.MeshLambertMaterial({ color: 0x6b5442, flatShading: true });
const soMolozSil = () => {
  for (const o of (SO && SO.mo) || []) scene.remove(o.m);
  if (SO) SO.mo = [];
};

/* --- 8: ağzından çıkış ve devriliş --- */
const soCikFilm = () => {
  soMolozSil();
  soFilmAc('cikFilm');
  soTemiz();
  SO.icde = false;
  SO.yil = 3;
  soIsik(false);
  if (!SO.W) SO.W = solKur();
  const W = SO.W;
  W.g.visible = true;
  SO.u.set(0, 0, 1);
  solDik(W, V(0, 0, SOZ), SO.u, 560, V(0, 620, SOZ + 1500));
  solPoz(W, W.L);
  solAgiz(W.kafa, 0.9);
  S.yaw = Math.PI;
  S.pit = 0.06;
  S.bank = 0;
  S.p.copy(W.kafa.position);
  kukre(0.8);
};
const soCikStep = (t, dt) => {
  const W = SO.W,
    k = W.kafa.position;
  solAgiz(W.kafa, 0.9 + 0.1 * Math.sin(t * 20));
  S.shake = Math.max(S.shake, 0.2);
  const d = -160 + Math.max(0, t - 0.4) * 310;
  S.p.set(k.x + Math.sin(t * 3) * 3, k.y + 6 + Math.max(0, d) * 0.06, k.z + d);
  S.bank = Math.sin(t * 2.5) * 0.35;
  plane.visible = t > 0.75;
  if (t > 0.7 && !SO.a1) {
    SO.a1 = 1;
    say('ÇIKTIN!', 1.6, true);
    boom(false, 0.8);
  }
  if (t > 0.6)
    for (let q = 0; q < 4; q++)
      puff(
        k.x + R1(95),
        k.y + R1(95),
        k.z + 45,
        q % 2 ? 0xffb040 : 0xff6a1c,
        15,
        1,
        R1(50),
        R1(50),
        240 + R1(150),
        22,
        0,
        0.9,
      );
  if (t > 2.9) soOlum();
};
const soOlum = () => {
  SO.ph = 'olum';
  const W = SO.W,
    R = new T.Group(),
    G = [0, 1, 2, 3].map(() => new T.Group());
  /* halkaları ayrı ağlara çevir: kafa, üst, orta, dip */
  R.position.set(0, 0, SOZ);
  for (const g of G) {
    g.position.set(0, 0, -SOZ);
    R.add(g);
  }
  G[0].add(W.kafa);
  for (let k = 0; k < SOLN; k++) {
    if (W.s[k].y < -200) continue;
    const m = new T.Mesh(solHalG, matF);
    W.hal.getMatrixAt(k, m.matrix);
    m.matrix.decompose(m.position, m.quaternion, m.scale);
    G[k < 2 ? 0 : k < 5 ? 1 : k < 7 ? 2 : 3].add(m);
  }
  W.kafa.goz.visible = W.kafa.gir.visible = false;
  scene.add(R);
  R.updateMatrixWorld(true);
  olumBasla({
    m: R,
    geo: () => G.filter(g => g.children.length).map(g => topla(g, new T.Matrix4().copy(R.matrixWorld).invert())),
    bas: 'Solucan devriliyor!',
    ad: 'ÇÖL SOLUCANI YOK EDİLDİ',
    sure: 11.5,
    R: 1050,
    h: 270,
    zemin: soY,
    olay: [
      [4.3, 0, [0, 34, 60], 0.5, 2.4],
      [5.4, 1, [-45, 40, 24], 0.6, 1.8],
      [6.4, 2, [50, 42, 14], 0.7, 1.9],
    ],
    govde: (g, t, dt) => {
      /* önce sallanır, sonra kule gibi yıkılır */
      const k = clamp((t - 1.1) / 2.9, 0, 1);
      g.rotation.x = t < 1.1 ? -0.09 * Math.sin((t / 1.1) * Math.PI) : 1.3 * k * k * k;
      g.rotation.z = Math.sin(t * 6) * 0.015 * (1 - k);
      if (k >= 1 && !SO.dev) {
        SO.dev = 1;
        S.shake = 1.8;
        boom(false, 1);
        noise(2.5, 160, 0.7);
        for (let q = 0; q < 9; q++) soToz(R1(120), SOZ + 60 + q * 80, 9, 260, 2.6);
      }
      if (t < 4 && Math.random() < 0.4) soToz(R1(160), SOZ + R1(160), 2, 80, 1);
    },
    bit: () => {
      SO.ph = 'son';
      S.god = true;
    },
  });
  solSil(W);
  SO.W = null;
};

/* --- Film ve kamera --- */
const soFilm = dt => {
  const t = (SO.t += dt);
  nukeStep(dt);
  if (SO.ph !== 'agizFilm') flash = Math.max(0, flash - dt);
  S.shake = Math.max(0, S.shake - dt * 0.6);
  if (SO.ph === 'yutFilm') soYutFilmStep(t, dt);
  else if (SO.ph === 'agizFilm') soAgizStep(t, dt);
  else if (SO.ph === 'kalpFilm') soKalpFilmStep(t);
  else if (SO.ph === 'cikFilm') soCikStep(t, dt);
};
const soCam = () => {
  const t = SO.t,
    c = cam.position;
  if (SO.ph === 'yutFilm') {
    const a = Math.atan2(SO.u.x, SO.u.z) + lerp(0.5, 0.06, adim(t, 3, 6.4)),
      R = lerp(620, 1080, adim(t, 2.2, 5)) - 170 * adim(t, 6.6, 7.4);
    c.set(Math.sin(a) * R, lerp(200, 430, adim(t, 3, 6.4)), SOZ + Math.cos(a) * R);
    t3.set(0, lerp(30, 520, adim(t, 2.4, 5.2)), SOZ);
  } else if (SO.ph === 'agizFilm') {
    const a = S.yaw + 1.25,
      R = lerp(110, 760, adim(t, 0.7, 2.5));
    c.set(SO.c.x + Math.sin(a) * R, SO.c.y + 26, SO.c.z + Math.cos(a) * R);
    t3.copy(SO.c).addScaledVector(SO.u, 30);
    t3.y += lerp(-24, 90, adim(t, 2.4, 3.6));
  } else if (SO.ph === 'kalpFilm') {
    siP(SIK - 420, c);
    c.x += 80;
    c.y += 48;
    siP(SIK, t3);
  } else {
    const k = SO.W ? SO.W.kafa.position : S.p;
    c.set(k.x + 370, k.y + 30, k.z + 480 + t * 50);
    t3.set(k.x, k.y - 20, k.z + 120 + Math.max(0, t - 0.8) * 100);
  }
  if (!SO.icde) c.y = Math.max(c.y, soY(c.x, c.z) + 12);
  c.x += R1(S.shake * 4);
  c.y += R1(S.shake * 4);
  cam.lookAt(t3);
};
const soSkip = () => {
  if (SO.t < 1.5) return;
  if (SO.ph === 'yutFilm') soDisBasla();
  else if (SO.ph === 'agizFilm') soIcBasla(0);
  else if (SO.ph === 'kalpFilm') soKacBasla();
  else if (SO.ph === 'cikFilm') soOlum();
};

/* --- Akış --- */
const soBar = (n, k) => {
  $('boss').hidden = false;
  $('boss').className = '';
  $('bosN').textContent = n;
  $('bosB').style.width = clamp(k, 0, 1) * 100 + '%';
};
const soStep = dt => {
  SO.t += dt;
  SO.adt = dt;
  for (const k of SO.kap) if (k.ac && SO.ph !== 'kac') k.a = Math.min(1, k.a + dt * 0.5);
  if (SO.icde && SO.ph !== 'son' && !S.dead) soEngel();
  if (SO.ph === 'us') {
    if (!S.dead && soYikik() >= 8) SO.bek = (SO.bek || 0) + dt;
    if (SO.bek > 1.6) return soYutFilm();
    $('boss').hidden = true;
  } else if (SO.ph === 'dis') {
    soDisStep(dt);
    if (SO.ph === 'dis') soBar('Çöl Solucanı', SO.can / SOC.can);
  } else if (SO.ph === 'ic') {
    soIcStep(dt);
    if (SO.ph === 'ic') {
      const b = SO.b2,
        n = b < 2 ? SO.kilit[b].filter(x => x).length : 0;
      if (n && siS(S.p.z) > KAPK[b] - 1000) soBar('Kapak kilidi: ' + n, n / 3);
      else $('boss').hidden = true;
    }
  } else if (SO.ph === 'kalp') {
    soKalpStep(dt);
    const n = SO.pom.filter(x => x > 0).length;
    if (n) soBar('Kan pompası: ' + n, SO.pom.reduce((a, x) => a + Math.max(0, x), 0) / (SOC.pompa * 4));
    else soBar('Solucanın kalbi', SO.kcan / SOC.kalp);
    if (SO.kalpOl) {
      SO.kalpOl = 0;
      return soKalpFilm();
    }
  } else if (SO.ph === 'kac') {
    soKacStep(dt);
    if (SO.ph === 'kac') {
      soBar(
        `KAÇ! ${Math.max(0, SO.sure).toFixed(1)} sn, çıkışa ${Math.max(0, Math.round((siS(S.p.z) * 3) / 10) * 10)} m`,
        SO.sure / SOSUR,
      );
      $('boss').className = 'kac' + (SO.sure < 10 ? ' az' : '');
    }
  } else $('boss').hidden = true;
  if (!S.film) starStep(dt);
};
MIS.solucan = {
  /* menüde ve görev başında solucandan söz edilmez: sürpriz */
  n: 'Çöl Üssü',
  first: 360000,
  again: 140000,
  third: 360000,
  g: ['Çöl üssüne saldır', 'Toplam 3 yıldız'],
  h: 'Orta zorlukta saldırı. Düşman çölün ortasına büyük bir üs kurdu:',
  e: [
    'Üssü yok et: hangarlar, yakıt depoları, radarlar, karargâh',
    'Uçaksavarlar ve hava savunma füzeleri üssü koruyor',
    'Kaya kemerlerine çarpma',
    '3 canın var, kaldığın yerden devam edersin',
  ],
  kart: ['solucan', 'tarama', 'roktrob', 'ictaret', 'solkalp'],
  kn: 0,
  whole: true,
  world: soW,
  film: soFilm,
  cam: soCam,
  skip: soSkip,
  pilot: soPilot,
  engel: (x, y, z) => (SO && SO.icde ? siEng(x, y, z) : soKemer(x, y, z, 0)),
  /* dışarıda mermi ve füze gövdeye de çarpar */
  carp: (a, b, d, R = 0) => {
    if (!SO || SO.ph !== 'dis' || !SO.W || !solDeg(SO.W, a, b, R)) return false;
    if (d) {
      soHas(d);
      burst(b, 2, [0xffc53d], 24);
    }
    return true;
  },
  cevre: (p, R, d) => {
    if (SO && SO.ph === 'dis' && SO.W && R && solDeg(SO.W, p, p, R * 0.6)) soHas(d);
  },
  iz: () => {
    if (!SO || !SO.icde || SO.ph === 'kalp') return null;
    const s = siS(S.p.z);
    return SO.ph === 'kac' ? siP(Math.max(0, s - 420)) : siP(Math.min(SIK, s + 420));
  },
  /* dışarıda ölünmez: canı biten yutulur */
  rescue: () => {
    if (!SO || SO.ph !== 'dis') return false;
    if (SO.hz < 28) {
      /* savaş hemen bitmesin */
      S.hp = J.hp * 0.5;
      say('Zar zor kurtuldun!', 1.8);
      return true;
    }
    S.hp = Math.max(1, S.hp);
    soAgizFilm();
    return true;
  },
  retry: () => {
    if (SO.ph === 'son' || --SO.hak <= 0) return false;
    clearShots();
    S.hp = J.hp * 0.4;
    const ph = SO.ph;
    if (ph === 'us') {
      soFilmKapa();
      S.p.set(0, 220, SOZ + 1150);
      S.yaw = S.pit = S.bank = 0;
      S.v = (J.min + J.max) / 2;
      soDol(0.6);
    } else if (ph === 'ic') soIcBasla(SO.b2);
    else if (ph === 'kalp') {
      soFilmKapa();
      soIcKoy(4590, 1);
      SO.ph = 'x';
      soKalpBasla();
    } else if (ph === 'kac') {
      soMolozSil();
      SO.kap.forEach(k => (k.uy = 0));
      soKacBasla();
    }
    setTimeout(() => SO && S.mode === 'fly' && say('Kalan canın: ' + SO.hak, 2.2), 300);
    return true;
  },
  start: () => {
    mission.over = false;
    SO = {
      ph: 'us',
      t: 0,
      hak: 3,
      yil: 0,
      can: SOC.can,
      kilit: [
        [1, 1, 1],
        [1, 1, 1],
      ],
      kap: [{ a: 0 }, { a: 0 }],
      pom: [0, 0, 0, 0].map(() => SOC.pompa),
      kcan: SOC.kalp,
      vur: 0,
      ri: 0,
      dn: 0,
      dy: null,
      u: V(0, 0, 1),
      mo: [],
    };
    soIsik(false);
    soUsOnar();
    soS.ic.dam.forEach(m => (m.visible = true));
    soS.ic.kalp.visible = true;
    soS.ic.sok.visible = false;
    soS.ic.agM.color.setHex(0x1a0d0a);
    S.p.set(0, 220, SOZ + 1150);
    S.v = (J.min + J.max) / 2;
    stream(true);
    snap = true;
    S.alert = true;
    soUsKur();
    say('Hedef: çöldeki düşman üssünü yok et', 3);
  },
  step: dt => {
    if (SO.ph !== 'us' || S.dead || !soKemer(S.p.x, S.p.y, S.p.z, 2)) return soStep(dt);
    crash(false, 'Kayaya çarptın');
  },
  left: () => (SO.ph === 'son' ? 0 : 1 + foes.filter(alive).length),
  /* yıldız yazısı büyük yazıların üstüne binmesin diye biraz bekler */
  count: () => (SO.t < 3.2 && (SO.ph === 'ic' || SO.ph === 'kac') ? S.stars : SO.yil),
  starTxt: n => ['', '1 yıldız! Şimdi kalbini bul', '2 yıldız! Şimdi KAÇ', '3 yıldız! Solucanı içeriden yendin'][n],
  clear: () => {
    soMolozSil();
    if (SO && SO.W) solSil(SO.W);
    soTemiz();
    SO = null;
    flash = 0;
    $('boss').hidden = true;
  },
  goal: () =>
    ({
      us: `Üs: yıkılan ${soYikik()}/${tgs.filter(o => o.us).length}`,
      dis: 'Solucanla savaş',
      ic: `Kalbe ${Math.max(0, Math.round(((SIK - siS(S.p.z)) * 3) / 10) * 10)} m`,
      kalp: 'Kalbi patlat',
      kac: 'KAÇ!',
    })[SO.ph] || '',
  result: () =>
    SO.yil > 2
      ? 'Solucanın kalbini patlatıp ağzından kaçtın.'
      : SO.yil > 1
        ? 'Kalbi patlattın ama kaçamadın.'
        : SO.yil
          ? 'Solucanın içinde kaldın.'
          : 'Üssü yok edemedin.',
  /* içeride tavan yok, borunun duvarı sınırdır */
  get tavan() {
    return SO && SO.icde ? 1e9 : 900;
  },
  hurt: 0.29,
  reload: 1.7,
};
