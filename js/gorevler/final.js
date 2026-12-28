/* Final: kralla son dövüş. İlk turun sonunda zaman geri sarılır, görev baştan başlar. */
/* FI.ph: giris, dovus, kir, geri, son, bitti.  FI.q oynanan çekirdek, FI.tur 1 ya da 2 */
/* öfke: ikinci turda sarı kırılınca kral bütün gücünü kullanır */
const FIK = { can: [700, 750, 650 /* sarı */], R: 280 /* zaman kubbesi */ };
const fiMax = (q = FI.q) => FIK.can[FI.tur < 2 ? 0 : q === 4 ? 2 : 1];
const fiGec = (st, t) => Object.assign(FI, { st, st0: t, tt: t });
const fiBir = (n, t, f) => {
  if (FI.t >= t && !FI.a[n]) {
    FI.a[n] = 1;
    f();
  }
};
const fiTemiz = () => {
  for (const f of foes) scene.remove(f.m, f.ek || f.m);
  foes = [];
  const I = isinlar();
  scene.remove(I.g, I.n, I.s);
  for (const k of FI.kaya) scene.remove(k.m);
  for (const d of FI.don) scene.remove(d.m);
  FI.kaya = [];
  FI.don = [];
  for (const x of [FI.kal, FI.kub, FI.y1, FI.y2, ...FI.bag, ...FI.l2, ...FI.simI]) if (x) x.visible = false;
  FI.kop.forEach(k => (k.g.visible = false));
  FI.sim = [];
  fiKirGizle();
};
const fiFilmAc = ph => {
  Object.assign(FI, { ph, t: 0, a: {} });
  Object.assign(S, { film: true, scope: false, god: true, dead: 0 });
  clearShots();
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
};
/* çekirdek sönünce ya da tur başında hepsinin durumu */
const fiCekSifir = () =>
  FI.K.ck.forEach(c => {
    c.hal = FI.cek[c.q] > 0 ? 0 : 2;
    c.u = 0;
  });

const fi4y = V(),
  fiUst = V(0, 1, 0);
/* --- Kralın genel saldırıları --- */
/* yıkıntıdan dev bir parça koparıp fırlatır */
const fiKayaAt = yer => {
  const K = { p: yer || FI.K.p },
    m = new T.Mesh(FI.kayaG, matF),
    a = Math.random() * 6.283;
  m.scale.setScalar(1.5);
  scene.add(m);
  const p = V(K.p.x + Math.sin(a) * 150, 20, K.p.z + Math.cos(a) * 150);
  svToz(p.x, p.z, 8, 24, 1);
  FI.kaya.push({ m, p, t: 0, v: V(0, 85, 0), w: V(R1(3), R1(3), R1(3)) });
  noise(0.9, 260, 0.35);
};
const fiKayaStep = dt => {
  for (const k of FI.kaya) {
    k.t += dt;
    if (k.t < 1.5) k.v.multiplyScalar(1 - dt * 0.7);
    else if (!k.at) {
      k.at = 1;
      lead(k.p, S, 190, k.v).sub(k.p).normalize().multiplyScalar(190);
      noise(0.5, 700, 0.3);
    }
    k.p.addScaledVector(k.v, dt);
    k.m.position.copy(k.p);
    k.m.rotation.x += k.w.x * dt;
    k.m.rotation.y += k.w.y * dt;
    if (Math.random() < 0.5) puff(k.p.x, k.p.y, k.p.z, 0x6a5e55, 9, 1.1, 0, -4, 0, 5, 0, 0.6);
    if (!S.dead && k.p.distanceTo(S.p) < 17) {
      k.t = 99;
      blast(k.p, 2);
      baYara(J.hp * (FI.ofke ? 0.28 : 0.22), 'Kralın attığı bina ezdi');
    }
    if (k.at && k.p.y < ground(k.p.x, k.p.z) + 4) {
      k.t = 99;
      blast(k.p, 2);
      svToz(k.p.x, k.p.z, 9, 26, 1.2);
    }
    if (k.t > 6.5) scene.remove(k.m);
  }
  FI.kaya = FI.kaya.filter(k => k.t <= 6.5);
};
/* asadan seri altın mermi */
const fiAsaAt = (dt, w = {}) => {
  const f = FI.asa;
  fiAsaUc(FI.K, f.p);
  const o = { R: 780, n: 6, rel: 2.6, sp: 340, spr: 0.06, dmg: 6, ...w };
  if (FI.ofke) Object.assign(o, { n: o.n + 4, rel: o.rel * 0.65, sp: 380, dmg: 8 });
  if (!S.dead) burstFire(f, dt, o, f.p.clone());
};
/* çekirdekten oyuncuya ışın; yıkıntı arkası korur */
/* öfkede üç dişli dev ışın */
const fiLazer = (dt, hiz, ikinci) => {
  const I = isinlar(),
    c = FI.K.ck[0],
    from = c.hal === 1 ? c.p : fiAsaUc(FI.K, fi3).clone(),
    dev = FI.ofke && !ikinci,
    B = dev ? 2.3 : 1,
    D = dev ? 3.8 : 2.7;
  FI.lt -= dt;
  if (FI.lz === 0) {
    if (FI.lt <= 0) {
      FI.lz = 1;
      FI.lt = ikinci ? 1.8 : 1.5;
      FI.yon.copy(S.p).sub(from).normalize();
      say(dev ? 'DEV LAZER! Yukarı ya da aşağı kaç' : 'Lazer! Yana kır ya da yıkıntıya saklan', 1.5);
      for (let q = 0; q < 5; q++) tone((dev ? 300 : 480) + q * 90, 0.12, q * 0.26, 'square', 0.05);
    }
  } else if (FI.lz === 1) {
    if (FI.lt > 0.35) FI.yon.lerp(fi1.copy(S.p).sub(from).normalize(), Math.min(1, dt * 6)).normalize();
    scene.add(I.n);
    I.n.position.copy(from);
    I.n.lookAt(fi1.copy(from).addScaledVector(FI.yon, 1500));
    I.n.scale.set(1.6 * B, 1.6 * B, 1500);
    I.n.visible = FI.lt > 0.35 || S.t % 0.1 < 0.05;
    if (FI.lt <= 0) {
      scene.remove(I.n);
      FI.lz = 2;
      FI.lt = D;
      noise(D, dev ? 800 : 1200, dev ? 0.5 : 0.32);
      tone(dev ? 46 : 78, D, 0, 'sawtooth', dev ? 0.16 : 0.09);
    }
  } else {
    fi1.copy(S.p).sub(from).normalize();
    const a = Math.acos(clamp(fi1.dot(FI.yon), -1, 1));
    if (a > 0.001) FI.yon.lerp(fi1, Math.min(1, (hiz * dt) / a)).normalize();
    const guc = Math.min(1, (D - FI.lt) * 6, FI.lt * 5);
    scene.add(I.g);
    if (dev && !FI.l2.length) {
      FI.l2 = [fiIsin(7, 0xff3a1c), fiIsin(7, 0xff3a1c)];
      scene.add(...FI.l2);
    }
    for (let w = 0; w < (dev ? 3 : 1); w++) {
      const yon = fi4y.copy(FI.yon);
      if (w) yon.applyAxisAngle(fiUst, w > 1 ? 0.34 : -0.34);
      let L = 1500,
        yer = false;
      for (let u = 60; u < L; u += 14) {
        fi1.copy(from).addScaledVector(yon, u);
        if (fi1.y < ground(fi1.x, fi1.z)) {
          L = u;
          yer = true;
        }
      }
      const b = from.clone().addScaledVector(yon, L);
      if (yer && Math.random() < dt * 14) {
        blast(b, dev ? 3 : 2);
        svToz(b.x, b.z, 2, 14, 1);
      }
      const kes = segD(from, b, cam.position);
      isinKoy(w ? FI.l2[w - 1] : I.g, from, b, guc * (w ? 1 : 1.15 * B) * clamp(kes / (26 * (w ? 1 : B)), 0.3, 1));
      if (!S.dead && segD(from, b, S.p) < (w ? 9 : dev ? 17 : 9)) {
        hurtMe(J.hp * (dev ? 0.5 : 0.34) * dt, 'Kralın lazeri yaktı');
        S.shake = Math.max(S.shake, 0.5);
      }
    }
    if (FI.lt <= 0) {
      scene.remove(I.g);
      FI.l2.forEach(g => (g.visible = false));
      FI.lz = 0;
      FI.lt = ikinci ? 6 : dev ? 2.2 : 3;
    }
  }
};
/* öfkeli mavi: gökten yıldırım. Önce ince iz, sonra çarpar */
const fiSimAt = (x, z) => {
  const i = FI.sim.length;
  if (!FI.simI[i]) {
    FI.simI[i] = fiIsin(5, 0x3a8cff);
    scene.add(FI.simI[i]);
  }
  FI.sim.push({ x, z, t: 0, I: FI.simI[i] });
};
const fiSimStep = dt => {
  for (const o of FI.sim) {
    o.t += dt;
    const y = Math.max(0, svY(o.x, o.z)),
      v = o.t > 1.2 && o.t < 1.65;
    if (o.t < 1.65) isinKoy(o.I, fi1.set(o.x, y, o.z), fi2.set(o.x, 700, o.z), v ? 2.4 : 0.22);
    else o.I.visible = false;
    if (v && !o.v) {
      o.v = 1;
      blast(fi1.set(o.x, y + 4, o.z), 2.4);
      noise(0.7, 3200, 0.4);
      /* aynı demetten iki yıldırım birden çarpmasın */
      if (!S.dead && S.t > (FI.simV || 0) && Math.hypot(S.p.x - o.x, S.p.z - o.z) < 16) {
        FI.simV = S.t + 1;
        baYara(J.hp * 0.14, 'Yıldırım çarptı');
      }
    }
  }
  if (FI.sim.length && FI.sim.every(o => o.t >= 1.65)) FI.sim = [];
};

/* --- Çekirdek hedefleri --- */
const fiHedef = (q, hp) => {
  const c = FI.K.ck[q],
    f = sisFoe({
      n: FIAD[q] + ' çekirdek',
      verb: ' kırıldı +',
      cek: 1,
      q,
      hp,
      mh: fiMax(q),
      r: 21,
      pt: 2000,
      main: true,
      k: 2.6,
      bu: 120,
      dl: hp - fiMax(q) * 0.34,
      kp: 0,
      /* bir anda çok hasar geçmez: dövüş birkaç saniyede bitmesin */
      zirh: (o, d) => {
        if (o.ic) return false;
        const e = Math.min(d, Math.max(d * 0.2, o.bu));
        o.bu -= e;
        if (e > d - 0.01) return false;
        o.ic = 1;
        hit(o, e);
        o.ic = 0;
        return true;
      },
      ai: (o, dt) => {
        o.bu = Math.min(120, o.bu + 70 * dt);
        o.p.copy(c.p);
        o.vel.copy(FI.K.hiz);
        if (o.fl > 0.1) c.vur = 0.06;
        FI.cek[q] = Math.max(0, o.hp);
      },
      onDie: () => {
        FI.cek[q] = 0;
        FI.oldu = q + 1;
      },
      fall: () => {},
    });
  f.p.copy(c.p);
  return f;
};
/* canının üçte biri gidince çekirdek zırhının içine kapanır, kral öfkelenir */
const fiKapan = dt => {
  const f = FI.f,
    c = FI.K.ck[FI.q];
  if (f.kp > 0) {
    f.shut = true;
    if ((f.kp -= dt) <= 0) {
      c.hal = 1;
      say('Çekirdek yine açıldı, vur!', 1.6);
    }
  } else if (f.hp > 0 && f.hp < f.dl) {
    f.dl = f.hp - fiMax() * 0.34;
    f.kp = 5;
    c.hal = 0;
    burst(c.p, 30, [c.c, 0xffffff], 130);
    kukre(0.6);
    say('Çekirdeğini zırhladı! Saldırıdan kaç', 1.8);
    if (FI.ofke) fiKayaAt();
    fiKayaAt();
    fiKayaAt();
  }
};
/* bir çekirdeğin bölümünü başlat */
const fiBasla = q => {
  fiTemiz();
  fiCekSifir();
  FI.q = q;
  FI.K.ck[q].hal = 1;
  FI.f = fiHedef(q, FI.cek[q]);
  FI.lz = 0;
  FI.lt = 1.6;
  FI.pt = 3;
  FI.K.g.scale.setScalar(FIB);
  fiAyna(false);
  if (q === 1) fiKalkanKur();
  if (q === 2) fiGec('ruh', 1.2);
  /* aynadan bir kez çıkan ölünce yeniden girmez */
  if (q !== 3 || FI.ayb < 2) FI.ayb = 0;
  if (q === 3) fiMorKur();
  else fiBoyut(false);
  if (q === 4) fiKubKur();
  const T1 = [
      'Kırmızı çekirdek parlıyor! Lazerden kaç, çekirdeği vur',
      'Mavi çekirdek kalkan açtı! Kuleleri yık',
      'Yeşil çekirdek eski düşmanları uyandırıyor!',
      'Mor çekirdek seni başka bir boyuta çekti!',
    ],
    T2 = [
      'Kırmızı çekirdek TAM GÜÇTE!',
      'Mavi çekirdek TAM GÜÇTE! Yıldırımlara dikkat',
      'Yeşil çekirdek TAM GÜÇTE! Bunlar da ne?!',
      'Mor çekirdek TAM GÜÇTE! Gerçek kralı bul',
      'Telsiz: “Bunu daha önce yaşadık… Önce SARI çekirdek!”',
    ];
  if (q === 4) Object.assign(FI, { iz: [], ip: 14, yan: 0, lt: 7, kz: S.t + 7 });
  say((FI.tur > 1 ? T2 : T1)[q], q === 4 ? 4 : 3);
  fiGecis(FI.K.ck[q].c);
};
const fiGecis = c => {
  flash = 0.35;
  [220, 277, 330, 440].forEach((f, i) => tone(f, 0.5, i * 0.09, 'triangle', 0.09));
  burst(FI.K.ck[FI.q].p, 24, [c, 0xffffff], 90);
};

/* 1 mavi: kalkan ve onu besleyen kuleler */
const fiKalkanKur = () => {
  if (!FI.kal) {
    FI.kal = new T.Mesh(
      sphG,
      new T.MeshBasicMaterial({
        color: 0x3a8cff,
        transparent: true,
        opacity: 0.2,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    FI.kal2 = new T.Mesh(
      sphG,
      new T.MeshBasicMaterial({ color: 0x9cc8ff, wireframe: true, transparent: true, opacity: 0.35 }),
    );
    FI.kal.add(FI.kal2);
    scene.add(FI.kal);
  }
  FI.kal.visible = true;
  FI.kb = 0;
  FI.kule = [];
  const n = FI.ofke ? 4 : 3,
    d = Math.random() * 6.283;
  for (let q = 0; q < n; q++) {
    /* boş bir yer bul */
    let x = 0,
      z = 0;
    for (let w = 0; w < 60; w++) {
      const a = d + (q / n) * 6.283 + w * 0.07,
        r = 330 + (w % 5) * 24;
      x = clamp(Math.sin(a) * r, -640, 640);
      z = SVC - 60 + Math.cos(a) * r;
      if (!svBinada(x, z, 17)) break;
    }
    const m = new T.Mesh(fiKulG, matF);
    m.scale.setScalar(1.7);
    scene.add(m);
    const y = svYer(x, z);
    svToz(x, z, 10, 24, 1.4);
    FI.bag[q] = FI.bag[q] || fiIsin(2.4, 0x3a8cff);
    if (!FI.bag[q].parent) scene.add(FI.bag[q]);
    const b = FI.bag[q];
    b.visible = true;
    FI.kule.push(
      sisFoe({
        n: 'Kalkan kulesi',
        verb: ' yıkıldı +',
        m,
        p: V(x, y + 55, z),
        hp: FI.ofke ? (FI.kn++ < 4 ? 170 : 110) : FI.kn++ < 3 ? 180 : 130,
        r: 30,
        pt: 300,
        main: true,
        k: 2.2,
        yy: y,
        ai: (f, dt) => {
          m.position.set(x, f.yy, z);
          isinKoy(b, fi1.set(x, f.yy + 85, z), fi2.copy(FI.K.p).setY(FI.K.p.y + 190), 1);
          if (f.hp < f.mh * 0.5) dumanla(f, 14, dt);
          if (!S.dead)
            burstFire(
              f,
              dt,
              { R: 520, n: FI.ofke ? 5 : 4, rel: FI.ofke ? 3 : 3.3, sp: 330, spr: 0.08, dmg: FI.ofke ? 6 : 5 },
              f.p.clone().setY(f.yy + 85),
            );
        },
        fall: f => {
          if (f.yik) return;
          f.yik = 1;
          m.visible = b.visible = false;
          svToz(x, z, 16, 30, 1.6);
        },
        onDie: () => {
          baDol(0.12);
          if (!FI.kule.some(alive)) {
            fiGec('acik', 18);
            FI.kal.visible = false;
            burst(FI.K.ck[1].p, 40, [0x3a8cff, 0xffffff], 160);
            noise(1.4, 2600, 0.35);
            say('Kalkan düştü! Çekirdeği vur', 2.2);
          }
        },
      }),
    );
  }
  fiGec('kalkan', 0);
};
const fiMavi = dt => {
  const K = FI.K;
  if (FI.st === 'kalkan') {
    FI.kb = Math.min(1, FI.kb + dt * 1.6);
    FI.kal.position.set(K.p.x, K.p.y + 165, K.p.z);
    FI.kal.scale.setScalar(215 * FI.kb * (1 + 0.012 * Math.sin(S.t * 7)));
    FI.kal.rotation.y += dt * 0.3;
    FI.f.shut = true;
    if (!S.dead && S.p.distanceTo(FI.kal.position) < 208 * FI.kb) {
      /* kalkana çarpan geri seker */
      fi1.copy(S.p).sub(FI.kal.position).normalize();
      S.p.copy(FI.kal.position).addScaledVector(fi1, 216);
      S.yaw = Math.atan2(-fi1.x, -fi1.z);
      snap = true;
      if (S.t > (FI.ck || 0)) {
        FI.ck = S.t + 1;
        baYara(J.hp * 0.12, 'Kalkana çarptın');
        if (!S.dead) say('Kalkan seni geri savurdu!', 1);
      }
    }
  } else {
    FI.f.shut = false;
    if ((FI.tt -= dt) < 0) fiKalkanKur();
  }
  if ((FI.pt -= dt) < 0) {
    FI.pt = FI.ofke ? 4.6 : 3.8;
    fiKayaAt();
    if (FI.ofke && !FI.sim.length)
      /* biri uçtuğun yere, ikisi yanına */
      for (let q = 0; q < 3; q++)
        fiSimAt(S.p.x + fwd.x * S.v * 1.35 + (q ? R1(90) : 0), S.p.z + fwd.z * S.v * 1.35 + (q ? R1(90) : 0));
  }
};

/* 2 yeşil: yendiğimiz bosslar hayalet olarak döner */
const FIHAY = [
  ['Kara Akrep’in hayaleti', 0.9, 22, 105],
  ['Çelik Dev’in hayaleti', 1, 40, 20],
  ['Kızıl Göz’ün hayaleti', 0.62, 30, 88],
];
const fiRuh = (i, q, no = 0) => {
  const [n, s, r, hiz] = FIHAY[i],
    m = fiHay(i, no),
    a = q * 1.05 + 0.4;
  m.scale.setScalar(s);
  scene.add(m);
  const f = sisFoe({
    n,
    verb: ' dağıldı +',
    ruh: 1,
    m,
    p: V(FI.K.p.x + Math.sin(a) * 260, i === 1 ? 70 : 170, FI.K.p.z - 60 + Math.cos(a) * 260),
    hp: FI.yw ? 45 : i === 1 ? 70 : 55,
    r,
    pt: 200,
    main: true,
    k: 1.8,
    a,
    tm: q * 1.3,
    uz: 330,
    yk: 0,
    gt: 1 + q * 0.5,
    mt: 7 + q * 4,
    ai: (f, dt) => {
      if ((f.tm -= dt) < 0) {
        /* bir yer değiştirir, bir asılı kalıp ateş eder: o an vurulur */
        f.dur = !f.dur;
        f.tm = f.dur ? 6 : 3;
        f.a = S.yaw + R1(0.9);
        f.uz = 270 + Math.random() * 130;
        f.yk = R1(70);
      }
      if (i === 1) {
        fi1.copy(S.p).sub(f.p).setY(0);
        const L = fi1.length() || 1;
        if (L > 240) f.p.addScaledVector(fi1, (hiz * dt) / L);
        f.p.y = svYer(f.p.x, f.p.z) + 66;
        f.vel.set(0, 0, 0);
      } else {
        fi1.set(S.p.x - Math.sin(f.a) * f.uz, clamp(S.p.y + f.yk, 100, 330), S.p.z - Math.cos(f.a) * f.uz).sub(f.p);
        const L = fi1.length() || 1;
        f.vel.lerp(fi1.multiplyScalar(Math.min(f.dur ? 8 : hiz, L) / L), Math.min(1, dt * 1.6));
        f.p.addScaledVector(f.vel, dt);
        f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 30);
      }
      fi1.copy(S.p).sub(f.p);
      f.yaw += clamp(wrap(Math.atan2(-fi1.x, -fi1.z) - f.yaw), -1, 1) * dt * 2.4;
      if (Math.random() < 0.4)
        puff(f.p.x + R1(r), f.p.y + R1(r * 0.6), f.p.z + R1(r), 0x4dff96, 5, 1, 0, 8, 0, 4, 0, 0.5);
      if (S.dead) return;
      burstFire(f, dt, { R: 520, n: 3, rel: 4.2, sp: 330, spr: 0.08, dmg: 4 }, f.p.clone());
      if ((f.mt -= dt) < 0 && fi1.length() > 130) {
        f.mt = 20;
        if (!missiles.some(m => m.tg === S)) launch(f.p, fi1, false, S, { ...ED, md: 18 });
      }
      if (S.p.distanceTo(f.p) < r + 3 && S.t > (f.cz || 0)) {
        f.cz = S.t + 1.5;
        baYara(J.hp * 0.2, 'Hayalete çarptın');
      }
    },
    fall: f => {
      if (f.yik) return;
      f.yik = 1;
      scene.remove(m);
      burst(f.p, 50, [0x4dff96, 0xd8ffe8], 130);
    },
    onDie: () => {
      baDol(0.05);
      if (!foes.some(o => o.ruh && o !== f && alive(o)) && FI.rs <= 0) {
        fiGec('acik', 20);
        say('Hayaletler dağıldı! Çekirdeği vur', 2.2);
      }
    },
  });
  burst(f.p, 40, [0x4dff96, 0xffffff], 90);
  return f;
};
/* öfkeli yeşil: ejder ateş püskürtür, kraken çeker ve mermi halkası atar, dev bina fırlatır */
const FIYAR = [
  ['Hayalet Ejder', 24, 100],
  ['Hayalet Kraken', 34, 34],
  ['İskelet Dev', 34, 26],
];
const fiYaratik = i => {
  const [n, r, hiz] = FIYAR[i],
    g = fiYar(i),
    K = FI.K,
    a = [0.9, -0.9, 3][i];
  scene.add(g);
  const f = sisFoe({
    n,
    verb: ' yok oldu +',
    ruh: 1,
    ek: g,
    p: V(K.p.x + Math.sin(a) * 240, [260, 190, 160][i], K.p.z - 60 + Math.cos(a) * 240),
    hp: FI.yw ? 190 : [300, 330, 340][i],
    r,
    pt: 1500,
    main: true,
    k: 2.6,
    a,
    tm: 0,
    ht: 3,
    kt: 4,
    ai: (f, dt) => {
      const W = fi3.copy(S.p).sub(f.p),
        L = W.length() || 1;
      if ((f.tm -= dt) < 0) {
        f.dur = !f.dur;
        f.tm = f.dur ? 5 : 3.4;
        f.a = S.yaw + R1(0.6);
      }
      const hd = Math.atan2(-W.x, -W.z);
      if (i === 0) {
        /* uçar, sonra asılı kalıp ateş püskürtür */
        fi1.set(S.p.x - Math.sin(f.a) * 230, clamp(S.p.y + 20, 120, 330), S.p.z - Math.cos(f.a) * 230).sub(f.p);
        const d = fi1.length() || 1;
        f.vel.lerp(fi1.multiplyScalar(Math.min(f.dur ? 16 : hiz, d) / d), Math.min(1, dt * 1.5));
        f.p.addScaledVector(f.vel, dt);
        f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 40);
        f.yaw +=
          clamp(wrap((f.dur || f.vel.length() < 20 ? hd : Math.atan2(-f.vel.x, -f.vel.z)) - f.yaw), -1, 1) * dt * 2.6;
        fiEjDiz(f, g, dt);
        if (f.dur && f.tm < 4.2 && f.tm > 0.6 && L < 420) {
          fi1.copy(W).divideScalar(L);
          f.ay = f.ay || fi1.clone();
          f.ay.lerp(fi1, Math.min(1, dt * 1.1)).normalize();
          for (let q = 0; q < 4; q++) {
            const v = 190 + Math.random() * 60;
            puff(
              f.p.x + f.ay.x * 24,
              f.p.y + f.ay.y * 24 - 3,
              f.p.z + f.ay.z * 24,
              [0x4dff96, 0xd8ffe8, 0x18c070][q % 3],
              7,
              1.25,
              f.ay.x * v + R1(16),
              f.ay.y * v + R1(16),
              f.ay.z * v + R1(16),
              16,
              0,
              0.8,
            );
          }
          if (Math.random() < dt * 9) noise(0.2, 700, 0.16);
          if (!S.dead && L < 260 && fi1.dot(f.ay) > 0.985) hurtMe(J.hp * 0.3 * dt, 'Ejderin ateşi yaktı');
        } else f.ay = null;
      } else if (i === 1) {
        fi1
          .set(
            K.p.x + Math.sin(S.t * 0.12 + 2) * 300,
            175 + Math.sin(S.t * 0.7) * 22,
            K.p.z - 40 + Math.cos(S.t * 0.12 + 2) * 300,
          )
          .sub(f.p);
        const d = fi1.length() || 1;
        f.vel.copy(fi1).multiplyScalar(Math.min(hiz, d) / d);
        f.p.addScaledVector(f.vel, dt);
        f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 70);
        f.yaw += clamp(wrap(hd - f.yaw), -1, 1) * dt * 2;
        g.position.copy(f.p).setY(f.p.y - 24);
        g.rotation.y = f.yaw;
        for (let k = 0; k < 8; k++) {
          const b = (k / 8) * 6.283;
          let x = Math.sin(b) * 16,
            y = -10,
            z = Math.cos(b) * 16;
          for (let q = 0; q < 9; q++) {
            const e = 0.5 + q * 0.09 + Math.sin(S.t * 2.2 - q * 0.6 + k) * (0.25 + q * 0.05),
              u = 1 - q * 0.09;
            g.kol.setMatrixAt(
              k * 9 + q,
              M(x, y, z, Math.sin(e) * Math.cos(b) * -1, 0, Math.sin(e) * Math.sin(b), u, 1, u),
            );
            x += Math.sin(b) * Math.sin(e) * 15;
            z += Math.cos(b) * Math.sin(e) * 15;
            y -= Math.cos(e) * 15;
          }
        }
        g.kol.instanceMatrix.needsUpdate = true;
        /* girdap: yaklaşanı kendine çeker */
        if (!S.dead && L < 330) {
          S.p.addScaledVector(W, (-15 * dt) / L);
          if (!f.sz) {
            f.sz = 1;
            say('Kraken seni çekiyor! Gaz ver', 1.8);
          }
        }
        if ((f.ht -= dt) < 0 && !S.dead) {
          f.ht = 3.4;
          /* mermi halkası */
          lead(f.p, S, 190, fi1).sub(f.p).normalize();
          for (let q = 0; q < 16; q++) {
            const b = (q / 16) * 6.283,
              R = q % 2 ? 0.2 : 0.1;
            fi2
              .set(
                fi1.x + Math.cos(f.yaw) * Math.cos(b) * R,
                fi1.y + Math.sin(b) * R,
                fi1.z - Math.sin(f.yaw) * Math.cos(b) * R,
              )
              .normalize();
            shoot(fi4y.copy(f.p).addScaledVector(fi2, 34), fi2, 190, false, 8, 3.2);
          }
          noise(0.4, 500, 0.3);
        }
      } else {
        fi1.copy(W).setY(0);
        const d = fi1.length() || 1;
        if (d > 230) f.p.addScaledVector(fi1, (hiz * dt) / d);
        const y = svYer(f.p.x, f.p.z);
        f.p.y = y + 210;
        f.vel.set(0, 0, 0);
        f.yaw += clamp(wrap(hd - f.yaw), -1, 1) * dt * 1.6;
        g.position.set(f.p.x, y + 157 + Math.abs(Math.sin(S.t * 1.8)) * 4, f.p.z);
        g.rotation.set(0, f.yaw, Math.sin(S.t * 1.8) * 0.04);
        g.kol.forEach((m, q) => {
          const at = clamp(1.3 - Math.abs(f.kt - 0.6), 0, 1);
          m.rotation.set(
            (q < 2 ? at * 2.6 : 0.5 + 0.4 * Math.sin(S.t * 2 + q)) + 0.2 * Math.sin(S.t * 1.8 + q * 2),
            0,
            (q % 2 ? 1 : -1) * (q < 2 ? 0.35 : 0.8),
          );
        });
        if ((f.kt -= dt) < 0 && !S.dead) {
          f.kt = 4;
          fiKayaAt(fi1.copy(f.p));
          fiKayaAt(f.p);
        }
        if (!S.dead) burstFire(f, dt, { R: 560, n: 6, rel: 2.2, sp: 340, spr: 0.07, dmg: 7 }, f.p.clone());
      }
      if (Math.random() < 0.5) puff(f.p.x + R1(r), f.p.y + R1(r), f.p.z + R1(r), 0x7dffd0, 5, 1.1, 0, 7, 0, 4, 0, 0.5);
      if (!S.dead && L < r + 2 && S.t > (f.cz || 0)) {
        f.cz = S.t + 1.5;
        baYara(J.hp * 0.28, n + ' çarptı');
      }
    },
    fall: f => {
      if (f.yik) return;
      f.yik = 1;
      scene.remove(g);
      for (let q = 0; q < 6; q++)
        burst(fi1.set(f.p.x + R1(45), f.p.y + R1(45), f.p.z + R1(45)), 22, [0x4dff96, 0xd8ffe8], 150);
      kukre(0.5);
    },
    onDie: () => {
      baDol(0.2);
      if (!foes.some(o => o.ruh && o !== f && alive(o)) && FI.rs <= 0) {
        fiGec('acik', 16);
        say('Yaratıklar bitti! Çekirdeği vur', 2.2);
      }
    },
  });
  if (i === 0) f.iz = [];
  burst(f.p, 50, [0x4dff96, 0xffffff], 120);
  return f;
};
/* ejderin gövdesi başının geçtiği yoldan kıvrılarak gelir */
const fiEjDiz = (f, g, dt) => {
  const ara = 13;
  if (!f.govde)
    f.govde = g.gov.map((_, q) =>
      V(f.p.x + Math.sin(f.yaw) * ara * (q + 1), f.p.y, f.p.z + Math.cos(f.yaw) * ara * (q + 1)),
    );
  g.bas.position.copy(f.p);
  g.bas.rotation.set(clamp((S.p.y - f.p.y) / 300, -0.4, 0.4), f.yaw, 0, 'YXZ');
  let on = f.p;
  f.govde.forEach((p, q) => {
    /* havada dururken bile dalgalansın */
    p.x += Math.cos(f.yaw) * Math.sin(S.t * 2.4 - q * 0.55) * dt * 26;
    p.y += Math.cos(S.t * 1.9 - q * 0.5) * dt * 18;
    fi2.copy(p).sub(on);
    const L = fi2.length() || 1;
    p.copy(on).addScaledVector(fi2, ara / L);
    const m = g.gov[q],
      u = q < 3 ? 0.8 + q * 0.12 : 1.1 - (q - 3) * 0.06;
    m.position.copy(p);
    m.lookAt(fi1.copy(p).multiplyScalar(2).sub(on));
    m.scale.setScalar(Math.max(0.2, u));
    on = p;
  });
  const v = Math.sin(S.t * 4.2) * 0.55;
  g.kan.forEach((m, k) => {
    m.position.copy(f.govde[3]);
    m.rotation.set(0, f.yaw, k ? Math.PI - v : v, 'YXZ');
  });
};
const fiYesil = dt => {
  FI.tt -= dt;
  FI.f.shut = FI.st !== 'acik';
  if (FI.st === 'ruh' && FI.tt < 0) {
    fiGec('savas', 0);
    kukre(0.6);
    FI.yw = !!FI.yd;
    FI.rs = 0;
    if (FI.ofke) {
      /* daha önce görülmemiş yaratıklar */
      if (FI.yd) fiYaratik(FI.yd % 3);
      else {
        FI.rs = 1;
        fiYaratik(0);
        fiYaratik(1);
      }
    } else if (FI.yd) [0, 1, 2].forEach(i => fiRuh(i, i * 2));
    else {
      FI.rs = 1;
      for (let q = 0; q < 6; q++) fiRuh(q % 2, q, q >> 1);
    }
    FI.yd = (FI.yd || 0) + 1;
  }
  /* son dalga sonradan gelir */
  if (FI.rs > 0 && FI.st === 'savas' && foes.filter(o => o.ruh && alive(o)).length < (FI.ofke ? 2 : 3)) {
    FI.rs = 0;
    kukre(0.8);
    if (FI.ofke) {
      fiYaratik(2);
      say('Dört kollu İSKELET DEV yerden kalktı!', 2.4);
    } else {
      for (let q = 0; q < 3; q++) fiRuh(2, q * 2, q);
      say('Üç Kızıl Göz de uyandı!', 1.8);
    }
  }
  if (FI.st === 'acik' && FI.tt < 0) fiGec('ruh', 0.6);
  fiAsaAt(dt, { rel: 3.6 });
};

/* 3 mor: başka boyut, kralın kopyaları */
const fiMorN = () => (FI.ofke ? 8 : 5);
const fiMorYer = i => {
  const a = FI.ma + (i / fiMorN()) * 6.283,
    r = FI.ofke ? 400 : 330;
  return V(Math.sin(a) * r, 90 + 50 * Math.sin(i * 2.3 + FI.ma), SVC - 120 + Math.cos(a) * r);
};
const fiMorKar = () => {
  /* herkes yeni yere: gerçek kral rastgele birinde */
  FI.ma = Math.random() * 6.283;
  FI.mt = FI.ofke ? 10 : 14;
  FI.ms = FI.f.hp;
  const g = (Math.random() * fiMorN()) | 0,
    K = FI.K;
  let w = 0;
  for (let q = 0; q < fiMorN(); q++) {
    const p = fiMorYer(q);
    burst(p.clone().setY(p.y + 100), 16, [0xa040ff, 0xffffff], 80);
    if (q === g) {
      K.p.copy(p);
      continue;
    }
    const k = FI.kop[w++];
    k.p.copy(p);
    k.g.visible = true;
    k.f.shut = false;
    k.f.al = 0;
    k.f.yok = 0;
  }
  flash = 0.3;
  tone(900, 0.5, 0, 'sine', 0.1);
  tone(300, 0.6, 0.08, 'sine', 0.1);
};
const fiMorKur = () => {
  fiBoyut(true);
  FI.K.g.scale.setScalar(1.7);
  fiKayaDon(0);
  FI.kd = 0;
  if (FI.kop.length < fiMorN() - 1)
    for (let q = FI.kop.length; q < fiMorN() - 1; q++) {
      const k = kralKur();
      k.g.scale.setScalar(1.7);
      k.pm.color.setHex(0xb050ff);
      k.goz = fiGozKur(k, 0xb030ff);
      k.g.children[2].visible = false;
      k.p = V();
      k.c = new T.Mesh(fiCekG, new T.MeshBasicMaterial({ color: 0xa040ff, fog: false }));
      k.c.scale.setScalar(2.5);
      k.c.position.copy(svTasYer(FIY[3]));
      k.c.position.z += 2.4;
      k.s = fiSpr(0xa040ff, 28, 0.8);
      k.s.position.copy(k.c.position);
      k.g.add(k.c, k.s);
      FI.kop.push(k);
    }
  FI.kop.forEach(k => {
    k.f = sisFoe({
      n: 'Mor çekirdek',
      verb: ' kopyaydı +',
      hp: 70,
      r: 19,
      pt: 60,
      main: true,
      k: 1.6,
      ai: (f, dt) => {
        if (FI.ayn) return;
        /* can çubuğu gerçeğinkiyle aynı: çubuğa bakıp anlaşılmasın */
        f.hp = Math.max(5, FI.cek[3] - f.al);
        f.mh = fiMax(3);
        if (!f.yok && !k.g.visible) f.shut = true;
        k.g.position.copy(k.p).setY(k.p.y + Math.sin(S.t * 1.1 + k.p.x) * 8);
        k.g.rotation.y = Math.atan2(S.p.x - k.p.x, S.p.z - k.p.z);
        k.g.updateMatrixWorld(true);
        k.c.getWorldPosition(f.p);
        /* kopya ölmez, dağılır; bir sonraki karışmada döner */
        if (f.yok) f.shut = true;
        else if (FI.ofke && !S.dead && k.g.visible)
          burstFire(f, dt, { R: 700, n: 3, rel: 3.6, sp: 330, spr: 0.08, dmg: 6 }, f.p.clone());
      },
      zirh: 0,
    });
    k.f.al = 0;
    k.f.zirh = (f, d) => {
      if (f.yok) return true;
      f.al += Math.min(d, 45);
      f.fl = 0.12;
      if (f.al < 65) return true;
      f.yok = 1;
      f.shut = true;
      k.g.visible = false;
      burst(f.p, 40, [0xa040ff, 0xff70ff], 130);
      noise(0.6, 1600, 0.3);
      say(`Bu bir kopyaydı! Gözü ${FI.ofke ? 'kırmızı' : 'altın'} olanı ara`, 1.6);
      if (!S.dead) launch(f.p, fi1.copy(S.p).sub(f.p), false, S, { ...ED, md: 26 });
      return true;
    };
  });
  baKoy(0, 230, SVC - 120, Math.random() * 6);
  fiMorKar();
  FI.ipucu = 0;
};
/* ayna boyutu: canı yarıya inince kral bizi kendi kopyalarımızın arasına atar */
const fiAynaKur = () => {
  FI.ayb = 1;
  fiAyna(true);
  FI.f.shut = true;
  clearShots();
  FI.kop.forEach(k => (k.g.visible = false));
  foes.forEach(f => (f.shut = true));
  const n = FI.ofke ? 5 : 3;
  FI.aym =
    FI.aym || new T.MeshPhongMaterial({ vertexColors: true, flatShading: true, color: 0xc070ff, emissive: 0x3a0c60 });
  baKoy(0, 230, SVC + 180, 0);
  for (let q = 0; q < n; q++) {
    const m = new T.Group(),
      s = fiSpr(0xc050ff, 26, 0.75);
    s.position.z = 5;
    m.rotation.order = 'YXZ';
    m.add(new T.Mesh(J.g, FI.aym), s);
    scene.add(m);
    const x = (q - (n - 1) / 2) * 70,
      p = V(x, 230 + (q % 2) * 34, SVC - 330 - Math.abs(x) * 0.4);
    foes.push({
      n: 'Senin kopyan',
      air: true,
      ayna: 1,
      m,
      p,
      vel: V(),
      yaw: Math.PI,
      pit: 0,
      bank: 0,
      v: 60,
      max: FI.ofke ? 78 : 68,
      turn: FI.ofke ? 0.95 : 0.78,
      ace: !!FI.ofke,
      hp: FI.ofke ? 75 : 50,
      mh: FI.ofke ? 75 : 50,
      r: 7,
      pt: 400,
      main: true,
      verb: ' paramparça oldu +',
      st: 'go',
      tm: 2 + q,
      gt: 1.5 + q * 0.7,
      mt: 6 + q * 4,
      side: q % 2 ? 1 : -1,
      hd: 0,
      bn: 0,
      k: 1.4,
      fl: 0,
      onDie: f => {
        burst(f.p, 40, [0xa8f0ff, 0xffffff, 0xc070ff], 120);
        [2093, 2637, 1760].forEach((w, i) => tone(w, 0.35, i * 0.05, 'triangle', 0.08));
        baDol(0.08);
      },
    });
    burst(p, 24, [0xa8f0ff, 0xffffff], 70);
  }
  flash = 0.9;
  [1760, 1319, 988, 740, 554].forEach((f, i) => tone(f, 0.6, i * 0.09, 'sine', 0.12));
  noise(0.8, 5000, 0.25);
  say('AYNA BOYUTU! Kendi kopyaların saldırıyor!', 3.2);
};
const fiAynaBit = () => {
  FI.ayb = 2;
  fiAyna(false);
  flash = 0.9;
  noise(1.2, 6000, 0.35);
  kukre(0.6);
  /* savaşta kim nerede kaldıysa: yeni karışma */
  clearShots();
  baKoy(0, 230, SVC - 120, S.yaw);
  fiMorKar();
  FI.f.shut = false;
  say('Aynalar kırıldı! Kral geri geldi', 2.2);
};
const fiMor = dt => {
  if (FI.ayn) {
    fiIsik(7, Math.min(1, dt * 5));
    FI.f.shut = true;
    if (!foes.some(f => f.ayna && alive(f))) {
      if ((FI.ayt = (FI.ayt || 1.6) - dt) <= 0) {
        FI.ayt = 0;
        fiAynaBit();
      }
    }
    return;
  }
  if (!FI.ayb && FI.f.hp > 0 && FI.f.hp < fiMax() * 0.5) return fiAynaKur();
  FI.f.shut = false;
  if (!FI.ipucu && (FI.mt < 9 || FI.ofke)) {
    FI.ipucu = 1;
    say(`Gerçek kralın gözü ${FI.ofke ? 'KIRMIZI' : 'ALTIN'}, kopyaların gözü mor`, 3);
  }
  if ((FI.mt -= dt) < 0 || FI.ms - FI.f.hp > fiMax() * (FI.ofke ? 0.26 : 0.36)) fiMorKar();
  if (FI.ofke) fiKayaDon((FI.kd += dt * 0.07));
  fiAsaAt(dt, { rel: 2.2 });
  /* yüzen kayalara çarpma */
  if (!S.dead && S.t > (FI.ck || 0))
    for (const [x, y, z, r] of fiKayaL)
      if (Math.hypot(S.p.x - x, S.p.y - y, S.p.z - z) < r * 0.92) {
        FI.ck = S.t + 1.2;
        fi1.set(S.p.x - x, S.p.y - y, S.p.z - z).normalize();
        S.p.addScaledVector(fi1, r * 0.4);
        burst(S.p, 14, [0xa585d0, 0xffffff], 60);
        baYara(J.hp * 0.2, 'Yüzen kayaya çarptın');
        if (!S.dead) say('Kayalara dikkat!', 1);
        break;
      }
};

/* 4 sarı, yalnız ikinci turda: zaman kubbesi, donan füzeler, saat kolları */
const fiKubKur = () => {
  if (!FI.kub) {
    FI.kub = new T.Mesh(
      sphG,
      new T.MeshBasicMaterial({
        color: 0xffd040,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    FI.kub.add(
      new T.Mesh(sphG, new T.MeshBasicMaterial({ color: 0xffe9a0, wireframe: true, transparent: true, opacity: 0.16 })),
    );
    FI.y1 = fiIsin(5, 0xffc020);
    FI.y2 = fiIsin(7, 0xffa010);
    scene.add(FI.kub, FI.y1, FI.y2);
  }
  FI.kb = 0;
  FI.kub.visible = true;
  FI.ya = 0;
};
const fiSari = dt => {
  const K = FI.K,
    c = K.ck[4].p,
    R = (FI.kb = lerp(FI.kb, FIK.R, dt * 1.5)),
    ic = S.p.distanceTo(FI.kub.position) < R;
  FI.kub.position.set(K.p.x, K.p.y + 180, K.p.z);
  FI.kub.scale.setScalar(R);
  FI.kub.rotation.y -= dt * 0.2;
  FI.f.shut = !ic;
  /* saat kolları çekirdek yüksekliğinde döner */
  FI.ya += dt * 0.55;
  [
    [FI.y1, FI.ya, R * 0.97],
    [FI.y2, FI.ya * 0.3 + 2, R * 0.66],
  ].forEach(([g, a, L]) => {
    fi1.set(K.p.x + Math.sin(a) * 34, c.y, K.p.z + Math.cos(a) * 34);
    fi2.set(K.p.x + Math.sin(a) * L, c.y, K.p.z + Math.cos(a) * L);
    isinKoy(g, fi1, fi2, 1);
    if (!S.dead && segD(fi1, fi2, S.p) < 10 && S.t > (FI.ck || 0)) {
      FI.ck = S.t + 0.9;
      baYara(J.hp * 0.2, 'Saat kolu çarptı');
      if (!S.dead) say('Saat kollarının altından ya da üstünden geç!', 1.4);
    }
  });
  if (ic && !S.dead) {
    /* içeride zaman ağır akar */
    S.p.addScaledVector(fwd, -S.v * dt * 0.34);
    if (!FI.icy) {
      FI.icy = 1;
      say('Zaman yavaşladı! Yakından vur', 1.8);
      tone(220, 0.9, 0, 'sine', 0.12);
    }
  } else if (!ic) {
    if (S.t > (FI.kz || 0) && FI.icy !== undefined) {
      FI.kz = S.t + 9;
      if (!FI.don.length) say('Kubbenin dışından vurulmaz, içine gir!', 1.8);
    }
    FI.icy = 0;
  }
  /* dışarıdan atılan füze havada donar, sonra sahibine döner */
  for (const m of missiles)
    if (m.own && !ic && m.p.distanceTo(FI.kub.position) < R - 8) {
      m.l = 0;
      m.yut = 1;
      scene.remove(m.m);
      const q = new T.Mesh(mslG, matV);
      q.scale.setScalar(1.6);
      q.position.copy(m.p);
      q.lookAt(fi1.copy(m.p).sub(m.d));
      scene.add(q);
      FI.don.push({ m: q, p: m.p.clone(), t: 0 });
      burst(m.p, 8, [0xffd040, 0xffffff], 30);
    }
  missiles = missiles.filter(m => !m.yut);
  for (const s of shots)
    if (s.own && !ic && s.p.distanceTo(FI.kub.position) < R) {
      puff(s.p.x, s.p.y, s.p.z, 0xffe080, 4, 0.5, 0, 0, 0, 5);
      s.l = 0;
    }
  for (const d of FI.don) {
    d.t += dt;
    if (d.t > 0.7) {
      fi1.copy(d.p).sub(S.p).normalize();
      d.m.lookAt(fi2.copy(d.p).add(fi1));
    }
    if (d.t > 1.5) {
      scene.remove(d.m);
      if (!S.dead) launch(d.p, fi1.negate(), false, S, { ...ED, md: 18 });
      d.yok = 1;
      if (!FI.ds) {
        FI.ds = 1;
        say('Füzelerini sana geri yolluyor!', 1.8);
      }
    }
  }
  FI.don = FI.don.filter(d => !d.yok);
  fiAsaAt(dt, { rel: 3.4 });
  /* kralın öteki güçleri de çalışır ama henüz ilk dövüşteki kadar */
  fiLazer(dt, 0.13, true);
  if ((FI.pt -= dt) < 0) {
    FI.pt = 7;
    fiKayaAt();
  }
  fiYanlis(dt);
};

/* sarı varken başka çekirdeğe ateş edilirse zaman birkaç saniye geri gider */
const fiYanlis = dt => {
  const ck = FI.K.ck;
  if (!S.dead)
    for (const s of shots) {
      if (!s.own || s.yn || s.p.distanceTo(ck[4].p) < 24) continue;
      for (let q = 0; q < 4; q++)
        if (s.p.distanceTo(ck[q].p) < 11) {
          s.yn = 1;
          FI.yan++;
          burst(s.p, 3, [ck[q].c], 30);
          break;
        }
    }
  FI.yan = Math.max(0, FI.yan - dt * 1.5);
  if (FI.yan > 9) {
    FI.yan = 0;
    const o = FI.iz[0];
    clearShots();
    if (o) {
      S.p.copy(o.p);
      Object.assign(S, { yaw: o.yaw, pit: o.pit, bank: 0 });
      S.hp = Math.max(S.hp, o.hp);
    }
    snap = true;
    flash = 0.9;
    FI.iz = [];
    say('Zaman geri sarıldı! Önce SARI çekirdek', 2.6);
    [880, 660, 494, 370].forEach((q, i) => tone(q, 0.3, i * 0.08, 'sine', 0.14));
    return;
  }
  if ((FI.izt = (FI.izt || 0) - dt) < 0) {
    FI.izt = 0.2;
    FI.iz.push({ p: S.p.clone(), yaw: S.yaw, pit: S.pit, hp: S.hp });
    if (FI.iz.length > 22) FI.iz.shift();
  }
  if ((FI.ip -= dt) < 0) {
    FI.ip = 18;
    say('Telsiz: “Sarı kırılmadan diğerleri işe yaramaz!”', 3);
    noise(0.4, 3000, 0.08);
  }
};

/* --- Dostlar: ikinci turda sağ kalanlar yardıma gelir --- */
const fiDost = dt => {
  if (!FI.dost || FI.boy) return;
  const K = FI.K;
  FI.da += dt;
  for (let q = 0; q < SVN.uc; q++) {
    const g = (q / 3) | 0,
      s = q % 3,
      a = FI.da * 0.32 + g * 1.047 - (s ? 0.09 : 0),
      r = 400 + (g % 2) * 90 + (s === 1 ? 26 : s === 2 ? -26 : 0),
      u = Math.max(0, 1 - FI.da / 5);
    fi1.set(K.p.x + Math.sin(a) * r, 250 + g * 16 + u * 260, K.p.z + Math.cos(a) * r + u * u * 1800);
    svS.uc.setMatrixAt(q, M(fi1.x, fi1.y, fi1.z, 0, a - Math.PI / 2, -0.45, 1.6));
    if (Math.random() < dt * 0.1) {
      fi2.copy(FI.f && !FI.f.shut ? FI.f.p : fi3.copy(K.p).setY(K.p.y + 200)).sub(fi1);
      for (let w = 0; w < 3; w++) shoot(fi3.copy(fi1).addScaledVector(fi2, 0.02 * w), fi2, 420, true, 2, 1.5);
    }
  }
  svS.uc.instanceMatrix.needsUpdate = true;
  svS.gem.forEach((G, q) => {
    G.I.setMatrixAt(0, M(G.x + Math.max(0, 6 - FI.da) * 90, Math.sin(S.t + q) * 0.8, G.z, 0, G.yaw, 0, G.s));
    G.I.instanceMatrix.needsUpdate = true;
    if (FI.da > 6 && Math.random() < dt * 0.09) {
      fi1.set(G.x, 26, G.z);
      fi2
        .copy(K.p)
        .setY(150 + Math.random() * 90)
        .sub(fi1);
      shoot(fi1, fi2, 420, true, 3, 3.4);
      blast(fi1, 0.6);
    }
  });
};

/* --- Akış --- */
const fiSonraki = () => {
  /* ilk turda sarıyla dövüşülmez: dördü kırılınca kral zamanı geri sarar */
  const q = (FI.tur > 1 ? [4, 0, 1, 2, 3] : [0, 1, 2, 3]).find(i => FI.cek[i] > 0);
  if (q === undefined) return FI.tur > 1 ? fiSonFilm() : fiGeriFilm();
  if (FI.ofke && !FI.dost) {
    FI.dost = 1;
    FI.da = 0;
    FI.mj = 4;
  }
  fiBasla(q);
};
/* çekirdek kırıldı: önce yeri saklanır, sonra kırılma filmi */
const fiSondu = q => {
  const K = FI.K;
  FI.oldu = 0;
  S.score += 500;
  FI.krp[q] = { p: K.p.clone(), yaw: K.yaw };
  FI.kay.push({ ...fiAn(), kir: q });
  fiTemiz();
  fiFilmAc('kir');
  $('app').className = 'film yil';
  FI.kq = q;
  $('msg').style.opacity = 0;
  noise(FIKT, 2600, 0.16);
};
/* kırılan her çekirdek bir yıldız */
const fiYildiz = () => {
  const n = FI.cek.filter(v => v <= 0).length;
  if (S.stars === n) return;
  FI.yil = S.stars = n;
  $('app').className = 'film yil yeni';
  [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.35, 0.3 + i * 0.11));
  if (n === 5) fiOdul();
};
/* son filmin ortasında çıkılsa da ödül verilmiş olur */
const fiOdul = () => {
  FI.yeni = FI.yeni || !own.has('altin');
  own.add('altin');
  save();
};
const FIKS = 4.6; /* kırılma filminin süresi; sarıda kral ayrıca öfkelenir */
const fiKirStep = (t, dt) => {
  const q = FI.kq,
    K = FI.K,
    c = K.ck[q];
  fiKirGoster(q, t, dt);
  fiIsik(t < FIKT ? q : 5, dt * (t < FIKT ? 1 : 2.2));
  for (let w = 0; w < 7; w++)
    fiBir('ca' + w, 0.25 + w * 0.17, () => {
      tone(1500 + ((w * 370) % 900), 0.12, 0, 'square', 0.05);
      noise(0.08, 5000, 0.2);
      S.shake = 0.2 + w * 0.08;
    });
  fiBir('kr', FIKT, () => {
    fiYildiz();
    burst(c.p, 70, [c.c, 0xffffff], 190);
    boom(false, 1);
    noise(1.6, 6000, 0.35);
    [2093, 1760, 2637, 1397, 3136, 1175].forEach((f, i) => tone(f, 0.5, i * 0.05, 'triangle', 0.08));
    tone(48, 2, 0, 'sine', 0.5);
    flash = 0.75;
    S.shake = 1.6;
    try {
      navigator.vibrate && navigator.vibrate([60, 40, 200]);
    } catch (e) {}
  });
  fiBir('ad', FIKT + 0.35, () => {
    kukre(0.9);
    say(`${FIAD[q].toLocaleUpperCase('tr')} ÇEKİRDEK KIRILDI!`, 2.3, true);
  });
  if (q === 4) {
    /* zamanı yitiren kral deliye döner */
    fiBir('of1', 4.4, () => say('Kral: “Zamanımı… ÇALDIN!”', 1.7));
    fiBir('of2', 6.2, () => {
      FI.ofke = 1;
      K.goz.forEach(o => o.material.color.setHex(0xff2010));
      K.hale.material.color.setHex(0xff2a10);
      kukre(1.3);
      kukre(1);
      flash = 0.6;
      say('ARTIK ACIMAK YOK!', 2.2, true);
      for (const o of K.ck) if (o.q < 4) burst(o.p, 30, [o.c, 0xffffff], 160);
    });
    if (t > 6.2) {
      fiIsik(0, dt * 3);
      K.kol.rotation.x = lerp(-0.4, -2.95, adim(t, 6.1, 6.6));
      K.eg = -0.12;
      S.shake = Math.max(S.shake, 0.5);
      fiKralKoy(K, dt);
      for (const o of K.ck)
        if (o.q < 4) {
          o.s.scale.setScalar(FIB * (40 + 22 * Math.sin(t * 23 + o.q)));
          if (Math.random() < 0.6)
            puff(o.p.x, o.p.y, o.p.z, o.c, 9, 0.9, R1(70), 40 + R1(60), -60 + R1(50), -5, 0, 0.8);
        }
    }
  }
  if (t > (q === 4 ? 9 : FIKS)) fiKirBitir();
};
const fiKirBitir = () => {
  const q = FI.kq;
  FI.K.eg = 0;
  if (q === 4 && !FI.ofke) {
    FI.ofke = 1;
    FI.K.goz.forEach(o => o.material.color.setHex(0xff2010));
    FI.K.hale.material.color.setHex(0xff2a10);
  }
  fiYildiz();
  fiKirGizle();
  fiBoyut(false);
  FI.K.g.scale.setScalar(FIB);
  FI.K.ck[q].hal = 2;
  baFilmKapa();
  $('msg').style.opacity = 0;
  FI.ph = 'dovus';
  FI.q = -1;
  if (q === 3) FI.K.p.set(0, 5, SVC);
  FI.K.yaw = Math.PI;
  baKoy(0, 230, -20, Math.PI);
  baDol(0.65);
  fiSonraki();
};
const fiKralStep = dt => {
  const K = FI.K;
  if (!FI.boy) {
    /* yıkıntının üstünde ağır ağır süzülür */
    fi1.set(Math.sin(S.t * 0.13) * 190, 12 + 8 * Math.sin(S.t * 0.4), SVC - 130 + Math.cos(S.t * 0.17) * 150);
    if (FI.q === 4) fi1.set(0, 10, SVC - 60);
    K.hiz
      .copy(fi1)
      .sub(K.p)
      .multiplyScalar(0.5)
      .clampLength(0, FI.ofke ? 38 : 26);
    K.p.addScaledVector(K.hiz, dt);
  } else K.hiz.set(0, 0, 0);
  const e = wrap(Math.atan2(S.p.x - K.p.x, S.p.z - K.p.z) - K.yaw);
  K.yaw += clamp(e, -1, 1) * dt * (FI.boy ? 4 : 1.3);
  K.kol.rotation.x = lerp(K.kol.rotation.x, -1.25 + 0.2 * Math.sin(S.t * 1.7), dt * 2.5);
  fiKralKoy(K, dt);
  /* gövdeye çarpma */
  if (!S.dead && S.t > (FI.cg || 0)) {
    const s = FI.ayn ? 0 : K.g.scale.x,
      d = Math.hypot(S.p.x - K.p.x, S.p.z - K.p.z);
    if (d < 21 * s && S.p.y < K.p.y + 98 * s) {
      FI.cg = S.t + 1.4;
      S.yaw += Math.PI * 0.6;
      S.p.x += ((S.p.x - K.p.x) / (d || 1)) * 12 * s;
      S.p.z += ((S.p.z - K.p.z) / (d || 1)) * 12 * s;
      snap = true;
      baYara(J.hp * 0.26, 'Krala çarptın');
      if (!S.dead) say('Krala çarptın!', 1);
    }
  }
};
const fiAn = () => ({
  p: S.p.clone(),
  r: [S.pit, S.yaw, S.bank],
  k: FI.K.p.clone(),
  y: FI.K.yaw,
  q: FI.q < 0 ? 5 : FI.q,
  o: FI.cek.map(v => v > 0),
  s: FI.sure,
});
const fiKayit = dt => {
  FI.sure += dt;
  if (FI.tur > 1 || S.dead || (FI.kt -= dt) > 0) return;
  FI.kt = 0.2;
  FI.kay.push(fiAn());
  /* uzun dövüşte seyreltilir, kırılma anları kalır */
  if (FI.kay.length > 1600) FI.kay = FI.kay.filter((o, q) => q % 2 || o.kir !== undefined);
};
const fiStep = dt => {
  FI.t += dt;
  if (FI.ph === 'bitti') return starStep(dt);
  if (FI.ph !== 'dovus') return;
  if (!FI.ayn) fiIsik(FI.q < 0 ? 5 : FI.q, dt * 0.9);
  fiKralStep(dt);
  fiKayaStep(dt);
  fiSimStep(dt);
  fiDost(dt);
  fiKayit(dt);
  if (FI.mj && (FI.mj -= dt) <= 0) {
    FI.mj = 0;
    say('Telsiz: “Yalnız değilsin! Sağ kalan herkes geldi!”', 3.2);
    [262, 330, 392, 523, 659].forEach((f, i) => tone(f, 0.4, i * 0.13, 'triangle', 0.1));
  }
  if (S.dead) return;
  if (FI.oldu) return fiSondu(FI.oldu - 1);
  else {
    if (FI.q === 0) {
      FI.f.shut = false;
      fiLazer(dt, FI.ofke ? 0.2 : 0.13);
      fiAsaAt(dt, { rel: 3.2 });
      if (FI.ofke && (FI.pt -= dt) < 0) {
        FI.pt = 3.4;
        fiKayaAt();
      }
    } else if (FI.q === 1) {
      fiMavi(dt);
    } else if (FI.q === 2) fiYesil(dt);
    else if (FI.q === 3) fiMor(dt);
    else if (FI.q === 4) {
      fiSari(dt);
    }
  }
  if (FI.f && (FI.q === 0 || FI.q === 4)) fiKapan(dt);
  if (FI.ayn) {
    const l = foes.filter(f => f.ayna);
    baBar(
      'Kopyaların',
      l.reduce((a, f) => a + Math.max(0, f.hp), 0) / ((FI.ofke ? 5 : 3) * (FI.ofke ? 75 : 50)),
      'cek3',
    );
  } else if (FI.q >= 0) baBar(`${FIAD[FI.q]} çekirdek`, FI.cek[FI.q] / fiMax(), 'cek' + FI.q);
  else $('boss').hidden = true;
  starStep(dt);
};

/* --- Film 1: giriş (iki turda da aynı) --- */
const fiGirisFilm = () => {
  fiFilmAc('giris');
  fiTemiz();
  fiBoyut(false);
  fiIsik(5);
  FI.K.p.set(0, 5, SVC);
  FI.K.yaw = 0;
  FI.K.eg = 0;
  FI.K.kol.rotation.set(-0.15, 0, 0);
  FI.K.g.scale.setScalar(FIB);
  fiCekSifir();
  flash = 1;
  $('app').className = 'film kara';
  hush();
};
const fiGirisStep = (t, dt) => {
  flash = clamp(1.6 - t * 0.8, 0, 1);
  fiBir('c1', 0.5, () => {
    noise(1.4, 3200, 0.1);
    say('Telsiz: “…kimse var mı?… duyan…”', 2.8);
  });
  fiBir('c2', 3.6, () => {
    noise(0.8, 3200, 0.08);
    say('Telsiz: “Şehir… gitti. Bir tek sen kaldın.”', 2.8);
  });
  fiGirisYer(t, dt);
  fiBir('k', 9.3, () => {
    kukre(0.8);
    say('KRAL', 2, true);
    [55, 58.3, 82.4].forEach((f, i) => tone(f, 3, i * 0.05, 'sawtooth', 0.11));
  });
  if (t > 12) fiDovusBas();
};
/* girişte uçağın ve kralın yeri; geri sarmada da kullanılır */
const fiGirisYer = (t, dt) => {
  const K = FI.K;
  /* uçağımız dumanlar içinde yıkıntının üstünden geçer */
  plane.visible = t < 6.4;
  S.p.set(-260 + t * 74, 96 + Math.sin(t * 1.3) * 5, 60 + t * 34);
  S.yaw = -2.0;
  S.pit = 0.02;
  S.bank = Math.sin(t * 1.7) * 0.16;
  S.gas = 0.5;
  if (t < 6.4 && Math.random() < 0.7) puff(S.p.x, S.p.y, S.p.z, 0x2e2a2c, 4, 1.8, 0, 3, 0, 5, 0, 0.6);
  if (Math.random() < 0.3) puff(R1(400), 60 + R1(30), SVC - 150 + R1(300), 0x8a7a6c, 5, 3, 8, -5, 0, 3, 0, 0.35);
  /* kral sırtı dönük durur, ağır ağır döner */
  K.p.set(0, 5, SVC);
  K.yaw = adim(t, 6.6, 9.4) * Math.PI;
  K.kol.rotation.x = lerp(-0.15, -1.35, adim(t, 9.6, 11));
  fiKralKoy(K, dt);
};
const fiDovusBas = () => {
  baFilmKapa();
  FI.ph = 'dovus';
  FI.t = 0;
  FI.K.yaw = Math.PI;
  baKoy(0, 230, -20, Math.PI);
  S.gas = 0.55;
  baDol(1);
  fiSonraki();
};

/* --- Film 2: zaman geri sarılır --- */
const FIG = 5.4; /* sarma başlar */
const fiGeriFilm = () => {
  fiTemiz();
  fiFilmAc('geri');
  const K = FI.K;
  K.p.set(0, 5, SVC);
  K.yaw = Math.PI;
  FI.dost = 0;
  FI.sa = 0;
  /* plan: her çekirdek için tersten kırılma, ardından o bölümün uçuşu */
  FI.pl = [];
  let u = 0,
    son = FI.kay.length - 1;
  for (let q = 3; q >= 0; q--) {
    const i = FI.kay.findIndex(o => o.kir === q);
    if (i < 0 || !FI.krp[q]) continue;
    const once = q ? FI.kay.findIndex(o => o.kir === q - 1) : 0;
    FI.pl.push({ q, kir: 1, a: u, d: 1.7 });
    u += 1.7;
    FI.pl.push({ q, a: u, d: 1.5, i1: i - 1, i0: Math.min(i - 1, Math.max(0, once + 1)) });
    u += 1.5;
    son = i;
  }
  /* en sonunda giriş filmi de tersten */
  FI.pl.push({ gir: 1, a: u, d: 2.4 });
  FI.gs = u + 2.4;
  if (!FI.kub) fiKubKur();
  FI.kub.visible = false;
  hush();
};
const fiSayac = s => {
  const n = Math.max(0, Math.round(s));
  return `◀◀  ${(n / 60) | 0}:${String(n % 60).padStart(2, '0')}`;
};
const fiGeriStep = (t, dt) => {
  const K = FI.K;
  if (t < FIG) {
    fiIsik(4, dt * 1.4);
    /* güler: başı geride, omuzları sarsılır */
    K.eg = t < 2.6 ? -0.07 + Math.sin(t * 17) * 0.018 : -0.05;
    K.kol.rotation.x = lerp(-0.4, -2.95, adim(t, 2.4, 3.4));
    fiBir('g0', 0.4, () => {
      for (let q = 0; q < 6; q++) {
        tone(92 - q * 5, 0.3, q * 0.3, 'sawtooth', 0.2);
        tone(184 - q * 10, 0.2, q * 0.3, 'square', 0.05);
      }
      say('Kral: “Ha ha ha… Kazandığını mı sandın?”', 2.2);
    });
    fiBir('s2', 3, () => {
      say('ZAMAN BENİM!', 2, true);
      kukre(1);
      tone(110, 2.4, 0, 'sine', 0.3);
    });
    const c = K.ck[4];
    c.hal = t > 1.6 ? 1 : 0;
    fiKralKoy(K, dt);
    const p = adim(t, 1.6, 3.4);
    c.s.scale.setScalar(lerp(40, 300, p) * (0.9 + 0.1 * Math.sin(t * 30)));
    /* arkasında dev saat açılır, kolları gittikçe hızlı geri döner */
    FI.sa += dt * (0.4 + Math.max(0, t - 2.6) ** 2 * 5);
    fiSaatKoy(FI.sa, adim(t, 1.9, 3));
    if (t > 1.9 && (FI.tk = (FI.tk || 0) - dt) < 0) {
      FI.tk = Math.max(0.07, 0.5 - (t - 1.9) * 0.14);
      tone(1300, 0.05, 0, 'square', 0.09);
      tone(900, 0.05, FI.tk / 2, 'square', 0.06);
    }
    /* zaman dalgası bütün şehri yutar */
    const w = Math.max(0, t - 3.3);
    FI.kub.visible = w > 0;
    FI.kub.position.copy(c.p);
    FI.kub.scale.setScalar(10 + w * w * 330);
    FI.kub.rotation.y = -t * 0.7;
    fiBir('dl', 3.3, () => {
      noise(2, 260, 0.7);
      flash = 0.5;
    });
    if (w > 0) S.shake = 0.3 + w * 0.3;
    flash = Math.max(flash, (t - FIG + 0.35) * 2.6);
    return;
  }
  const u = t - FIG;
  if (u < FI.gs) {
    const b = FI.pl.find(o => u < o.a + o.d) || FI.pl[FI.pl.length - 1],
      v = clamp((u - b.a) / b.d, 0, 1);
    $('app').className = 'film geri yil' + (S.stars < 4 ? ' eksik' : '');
    FI.kub.visible = false;
    FI.sa += dt * 26;
    fiBir('b' + FI.pl.indexOf(b), 0, () => {
      flash = 0.55;
      /* ters ses: kısıktan yükselir */
      for (let q = 0; q < 7; q++)
        tone(150 + q * q * 26, 0.24, q * 0.14, q % 2 ? 'triangle' : 'sawtooth', 0.02 + q * 0.012);
      noise(0.35, 4200, 0.2);
    });
    let sn = 0;
    if (b.gir) {
      /* giriş filmi geri geri */
      fiKirGizle();
      fiBoyut(false);
      K.g.scale.setScalar(FIB);
      K.eg = 0;
      fiIsik(5, Math.min(1, dt * 6));
      FI.gt = lerp(11.6, 1.2, v);
      fiGirisYer(FI.gt, dt);
    } else if (b.kir) {
      FI.kt2 = lerp(3.5, 0.25, v);
      const once = K.ck[b.q].hal;
      K.ck.forEach(c => (c.hal = c.q < b.q ? 2 : c.q > b.q ? 0 : c.hal));
      fiKirGoster(b.q, FI.kt2, dt);
      if (once === 2 && K.ck[b.q].hal === 1) {
        /* çekirdek geri birleşti: yıldızı da geri gider */
        FI.yil = S.stars = b.q;
        [988, 740, 494].forEach((f, i) => tone(f, 0.22, i * 0.09, 'square', 0.07));
        flash = 0.6;
        S.shake = 0.8;
        tone([196, 247, 294, 370][b.q] * 2, 0.8, 0, 'sine', 0.25);
      }
      fiIsik(FI.kt2 > FIKT ? 5 : b.q, Math.min(1, dt * 9));
      if (b.q !== 4) fiSaatKoy(FI.sa, 0.55);
      plane.visible = false;
      sn = FI.kay[FI.kay.findIndex(o => o.kir === b.q)].s;
    } else {
      fiKirGizle();
      const i = lerp(b.i1, b.i0, v),
        a = FI.kay[Math.floor(i)],
        o = FI.kay[Math.min(FI.kay.length - 1, Math.floor(i) + 1)],
        uz = a.p.distanceTo(o.p) > 90 ? 0 : i % 1;
      sn = a.s;
      fiBoyut(b.q === 3);
      K.g.scale.setScalar(b.q === 3 ? 1.7 : FIB);
      S.p.copy(a.p).lerp(o.p, uz);
      S.pit = a.r[0];
      S.yaw = a.r[1] + wrap(o.r[1] - a.r[1]) * uz;
      S.bank = -a.r[2];
      plane.visible = true;
      K.p.copy(a.k);
      K.yaw = a.y;
      K.eg = 0;
      K.kol.rotation.x = -1.2 + 0.4 * Math.sin(t * 21);
      fiIsik(b.q, Math.min(1, dt * 9));
      K.ck.forEach(c => (c.hal = c.q === b.q ? 1 : c.q < b.q ? 2 : 0));
      fiKralKoy(K, dt);
      fiSaatKoy(FI.sa, 0.55);
      /* patlamalar tersine: dumanlar içine kapanır, mermiler namluya döner */
      for (let q = 0; q < 5; q++) {
        fi1.set(R1(1), R1(1), R1(1)).normalize();
        const r = 70 + Math.random() * 90,
          y = q % 2 ? S.p : fi2.set(K.p.x + R1(120), K.p.y + 80 + R1(90), K.p.z + R1(90));
        puff(
          y.x + fi1.x * r,
          y.y + fi1.y * r,
          y.z + fi1.z * r,
          [0xffd040, 0xffffff, 0xff8a2a][q % 3],
          5,
          0.45,
          -fi1.x * r * 2.2,
          -fi1.y * r * 2.2,
          -fi1.z * r * 2.2,
        );
      }
    }
    $('msg').className = 'dev sayac';
    $('msg').style.opacity = 1;
    $('msg').textContent = fiSayac(sn);
  } else {
    fiBir('bit', FIG + FI.gs, () => {
      flash = 1;
      $('msg').style.opacity = 0;
      noise(1.2, 900, 0.4);
      tone(55, 1.4, 0, 'sine', 0.5);
      fiKirGizle();
    });
    flash = 1;
    if (t > FIG + FI.gs + 0.3) $('app').className = 'film kara';
    if (t > FIG + FI.gs + 1.6) fiBastan();
  }
};
/* görev gerçekten en baştan başlar: yıldızlar ve skor da sıfır */
const fiBastan = () => {
  Object.assign(FI, {
    tur: 2,
    yil: 0,
    cek: [1, 1, 1, 1, 2].map(q => FIK.can[q]),
    hak: 5,
    kay: [],
    yd: 0,
    kn: 0,
  });
  S.stars = 0;
  S.score = 0;
  S.wait = 0;
  fiGirisFilm();
};

/* --- Film 3: son --- */
const FIP = 13.4; /* çekirdekler çarpışır */
const fiSonFilm = () => {
  fiTemiz();
  fiBoyut(false);
  fiFilmAc('son');
  const K = FI.K;
  K.g.scale.setScalar(FIB);
  K.p.set(0, 12, SVC - 60);
  K.yaw = Math.PI;
  K.eg = 0;
  FI.basY = K.ck.map(c => c.p.clone());
  K.ck.forEach(c => (c.hal = 2));
  FI.da = 0;
  hush();
  $('msg').style.opacity = 0;
};
/* yıkıntıdan havalanan parçalar */
const fiHavaKur = () => {
  const n = 170,
    I = (FI.hav = new T.InstancedMesh(FI.kayaG, matF, n));
  I.frustumCulled = false;
  scene.add(I);
};
const fiSonStep = (t, dt) => {
  const K = FI.K;
  if (t < FIP + 0.9) {
    fiIsik(6, dt * 0.5);
    K.eg = 0.16 * adim(t, 0.2, 1.2) * (1 - adim(t, 3, 4.2));
    fiBir('h1', 0.5, () => {
      kukre(1);
      say('Kral: “HAYIR! Olamaz!”', 1.9);
    });
    fiBir('h2', 3.1, () => say('Kral: “Ben yoksam… HİÇBİR ŞEY yok!”', 2.6));
    K.kol.rotation.x = lerp(-0.2, -2.95, adim(t, 3, 4.4));
    if (t < 3 && Math.random() < 0.3) blast(fi1.set(K.p.x + R1(50), 80 + R1(70), K.p.z - 30), 1.2);
    K.g.visible = true;
    fiKralKoy(K, dt);
    /* son gücüyle beş çekirdeği göğsünden söker, başının üstünde döndürür */
    const sik = adim(t, 8, FIP),
      R = lerp(150, 7, sik * sik),
      hiz = 0.8 * t + Math.max(0, t - 6) ** 2 * 0.42,
      Y = K.p.y + 390;
    K.ck.forEach((c, q) => {
      const a = 4 + q * 0.42,
        u = adim(t, a, a + 2),
        g = hiz + (q / 5) * 6.283;
      if (t < a) return;
      fiBir('u' + q, a, () => {
        tone([196, 247, 294, 370, 494][q], 1.5, 0, 'sine', 0.15);
        S.shake = Math.max(S.shake, 0.4);
        FI.basY[q].copy(c.p);
        burst(c.p, 26, [c.c, 0xffffff], 110);
        noise(0.3, 2400, 0.3);
      });
      c.hal = 3;
      c.p
        .copy(FI.basY[q])
        .lerp(fi1.set(K.p.x + Math.sin(g) * R, Y + Math.sin(g * 2) * R * 0.1, K.p.z + Math.cos(g) * R), u);
      c.m.position.copy(c.p);
      c.s.position.copy(c.p);
      c.m.scale.setScalar(FIB * 2.4);
      c.m.material.color.setHex(c.c);
      c.s.material.opacity = u;
      c.s.scale.setScalar(130 + sik * 260);
      if (t > 6 && Math.random() < 0.8) puff(c.p.x, c.p.y, c.p.z, c.c, 13, 0.7, 0, 0, 0, -8, 0, 0.8);
    });
    /* şehir ayaklanır */
    if (t > 6) {
      if (!FI.hav) fiHavaKur();
      const v = t - 6;
      for (let q = 0; q < FI.hav.count; q++) {
        const a = svR(q, 1, 97) * 6.283 + v * (0.12 + sik * 0.5),
          r = 70 + svR(q, 2, 97) * 420 * (1 - sik * 0.45),
          y = -20 + Math.max(0, v - svR(q, 3, 97) * 2.4) * (40 + svR(q, 4, 97) * 55);
        FI.hav.setMatrixAt(
          q,
          M(K.p.x + Math.sin(a) * r, y, K.p.z + Math.cos(a) * r, v + q, v * 0.7, 0, 0.5 + svR(q, 5, 97) * 1.3),
        );
      }
      FI.hav.instanceMatrix.needsUpdate = true;
      S.shake = Math.max(S.shake, 0.15 + sik * 0.7);
      if ((FI.rt = (FI.rt || 0) - dt) < 0) {
        FI.rt = Math.max(0.07, 0.4 - sik * 0.35);
        tone(110 + sik * 700, 0.25, 0, 'sawtooth', 0.05);
        noise(0.3, 300 + sik * 1400, 0.12);
      }
    }
    /* son dalış */
    if (t > 8.6 && t < FIP) {
      const u = (t - 8.6) / (FIP - 8.6);
      plane.visible = true;
      S.gas = 1;
      S.p.set(lerp(-420, -34, u), lerp(230, Y - 14, u), lerp(-760, K.p.z - 60, u));
      fi1.set(K.p.x, Y, K.p.z).sub(S.p);
      S.yaw = Math.atan2(-fi1.x, -fi1.z);
      S.pit = Math.asin(clamp(fi1.y / fi1.length(), -1, 1));
      S.bank = Math.sin(t * 5) * 0.3;
      fiBir('d', 8.7, () => say('Durdur onu! SON ŞANS!', 2));
    }
    fiBir('sus', FIP - 0.9, () => {
      hush();
      say('…', 0.8);
    });
    fiBir('pat', FIP, () => {
      S.shake = 3;
      boom(false, 1);
      noise(5, 140, 1);
      tone(30, 5, 0, 'sine', 0.7);
      try {
        navigator.vibrate && navigator.vibrate([500, 80, 700]);
      } catch (e) {}
    });
    if (t > FIP) flash = 1;
    return;
  }
  /* --- uzay --- */
  const u = t - FIP - 0.9;
  fiBir('uz', FIP + 0.9, () => {
    plane.visible = false;
    K.g.visible = false;
    K.hale.visible = false;
    K.ck.forEach(c => (c.m.visible = c.s.visible = false));
    if (FI.hav) FI.hav.visible = false;
    fiUzayAc();
    pts.visible = false;
    S.shake = 0;
    hush();
  });
  flash = Math.max(u < 1.4 ? 1 - u / 1.4 : 0, u > 5 && u < 6 ? 1 - (u - 5) : 0);
  fiUzayStep(u, dt);
  if (u > 41) fiBitir();
};
/* u: 0 dünya, 5 patlar, 8.5 enkaz, 13.5 kralın başı ve asası, 20 uçağımız, 26.5 boşluk, 29 çekirdekler, 41 biter */
const fiUzayStep = (u, dt) => {
  const U = fiU,
    e = u - 5,
    dm = U.dun.material.uniforms;
  U.yil.rotation.y = u * 0.004;
  U.yil.position.x = cam.position.x;
  hemiL.intensity = u > 13 ? 0.85 : 0.42;
  U.dun.visible = u < 13.5;
  U.dun.rotation.set(0.35, u * 0.05 + 0.4, 0);
  dm.e.value = e < 0 ? adim(u, 1.6, 5) * 0.035 : 0.035 + e * 0.42 + e * e * 0.02;
  dm.k.value = e < 0 ? adim(u, 2.4, 5) * 0.5 : Math.max(0, 0.9 - e * 0.35);
  U.nok.visible = u < 5.5;
  U.nok.position.set(-18, 40, 92);
  U.nok.scale.setScalar(14 + adim(u, 0.4, 5) * 150);
  U.nok.material.opacity = adim(u, 0.2, 1);
  fiBir('ck', FIP + 0.9 + 1.7, () => {
    noise(3.4, 110, 0.7);
    tone(36, 3.4, 0, 'sine', 0.5);
  });
  fiBir('bm', FIP + 0.9 + 5, () => {
    boom(false, 1);
    noise(7, 120, 1);
    tone(27, 7, 0, 'sine', 0.8);
    tone(41, 5, 0.1, 'sawtooth', 0.14);
    S.shake = 2;
  });
  U.ates.visible = e > 0 && e < 6;
  U.hal.visible = e > 0 && e < 4.5;
  if (e > 0) {
    U.ates.scale.setScalar(70 + 150 * (1 - Math.exp(-e * 0.9)));
    U.ates.material.uniforms.t.value = e;
    U.ates.material.uniforms.o.value = clamp(1.2 - e / 4.2, 0, 1);
    U.hal.scale.setScalar(80 + e * 260);
    U.hal.material.opacity = clamp(1 - e / 4, 0, 0.9);
  }
  /* enkaz: dünyadan kameraya doğru savrulur */
  for (const { I, l } of U.enk) {
    I.visible = e > 0 && u < 27;
    if (!I.visible) continue;
    for (let q = 0; q < l.length; q++) {
      const o = l[q],
        w = Math.max(0, e - 0.5 - o.d) * (u > 12 ? 1 : 1);
      I.setMatrixAt(
        q,
        w
          ? M(o.v.x * w, o.v.y * w + 4, 60 + o.v.z * w, w * o.w, w * o.w * 0.7 + q, w * 0.3, o.b)
          : M(0, 0, 0, 0, 0, 0, 0.001),
      );
    }
    I.instanceMatrix.needsUpdate = true;
  }
  /* kralın kopan başı ve asası */
  const k = u - 13;
  U.kafa.visible = U.asa.visible = k > 0 && k < 8;
  U.kafa.position.set(1200 + 34 - k * 8.5, 3 - k * 0.7, -4 + k * 1.5);
  U.kafa.rotation.set(0.1 + k * 0.09, -0.7 + k * 0.2, 0.3 + k * 0.08);
  U.kafa.scale.setScalar(1.7);
  U.asa.position.set(1200 - 46 + k * 7, 14 - k * 1.6, -34);
  U.asa.rotation.set(0.3, k * 0.15, 0.9 + k * 0.17);
  fiBir('kf', FIP + 0.9 + 13.2, () => [82, 78, 65].forEach((f, i) => tone(f, 3, i * 1.1, 'sine', 0.16)));
  /* paramparça uçağımız */
  const c = u - 20;
  U.uc.visible = c > 0 && c < 7;
  if (c > 0) {
    U.uc.position.set(2400 + 9 - c * 2.4, 0.5 - c * 0.2, 0);
    U.uc.rotation.set(0.5 + c * 0.05, 0.9 + c * 0.07, 0.3 + c * 0.04);
    U.uc.children.forEach((m, q) => {
      m.position.copy(m.c).multiplyScalar(1.45 + c * 0.05);
      m.position.y += (q - 2) * 0.9;
      m.rotation.set(c * 0.09 * (q - 2) + q * 0.4, c * 0.06 * (q % 3) + q * 0.3, c * 0.07);
    });
  }
  fiBir('uc', FIP + 0.9 + 20.3, () => [220, 208, 165].forEach((f, i) => tone(f, 3.4, i * 1.2, 'sine', 0.1)));
  /* sapasağlam beş çekirdek */
  const s = u - 28;
  if (s > 0) {
    fiBir('cy', FIP + 0.9 + 28, () => {
      FI.K.ck.forEach((o, q) => {
        o.m.visible = o.s.visible = true;
        tone([196, 247, 294, 370, 494][q], 5, q * 0.8, 'sine', 0.09);
      });
    });
    FI.K.ck.forEach((o, q) => {
      const g = adim(s, q * 0.35, 1.8 + q * 0.35);
      o.m.position.set(
        3600 + (q - 2) * 9 + Math.sin(q * 2.4) * 3 + 7 - s * 1.15,
        9000 + Math.sin(q * 1.9 + 0.6) * 6 + Math.sin(s * 0.5 + q) * 0.6,
        Math.cos(q * 2.1) * 9,
      );
      o.m.rotation.set(s * 0.25 + q, s * 0.4 + q, 0);
      o.m.scale.setScalar(1.25);
      o.m.material.color.setHex(o.c).multiplyScalar(0.25 + 0.75 * g);
      o.s.position.copy(o.m.position);
      o.s.scale.setScalar(13 + 1.5 * Math.sin(S.t * 2 + q));
      o.s.material.opacity = g * 0.75;
    });
  }
  fiBir('y1', FIP + 0.9 + 32, () => say('SON', 3, true));
  fiBir('y2', FIP + 0.9 + 35.6, () => say('ADA PİLOTU', 2.4, true));
  fiBir('y3', FIP + 0.9 + 38.4, () => say('Oynadığın için teşekkürler', 2.6));
};
const fiBitir = () => {
  FI.ph = 'bitti';
  FI.yil = 5;
  fiOdul();
  S.film = false;
  S.god = true;
  S.dead = 0;
  S.stars = 5;
  S.wait = 0.001;
  pts.visible = true;
  $('app').className = 'film kara';
  flash = 1;
};

/* --- Kamera --- */
const fiCamGiris = t => {
  const c = cam.position;
  if (t < 6.4) {
    c.set(S.p.x - 30, S.p.y + 9, S.p.z - 22);
    t3.copy(S.p).add(fi1.set(26, -4 + t, 30));
  } else if (t < 9.4) {
    c.set(-70, 46, SVC - 330 + (t - 6.4) * 14);
    t3.set(0, lerp(110, 190, adim(t, 6.4, 9)), SVC);
  } else {
    c.set(lerp(-26, 20, (t - 9.4) / 2.6), 244, SVC - 190);
    t3.set(0, 236, SVC);
  }
};
const fiCam = () => {
  const c = cam.position,
    t = FI.t,
    K = FI.K;
  if (FI.ph === 'giris') fiCamGiris(t);
  else if (FI.ph === 'geri') {
    if (t < FIG) {
      fi1.set(Math.sin(K.yaw), 0, Math.cos(K.yaw));
      /* gülerken yakın, saat açılınca geri çekilir */
      const v = adim(t, 2.2, 4.4);
      c.copy(K.p)
        .addScaledVector(fi1, lerp(170, 430, v))
        .setY(K.p.y + lerp(235, 150, v));
      t3.copy(K.p).setY(K.p.y + lerp(262, 215, v));
    } else if (FI.pl) {
      const b = FI.pl.find(o => t - FIG < o.a + o.d) || FI.pl[FI.pl.length - 1];
      if (b.gir) fiCamGiris(FI.gt || 9);
      else if (b.kir) fiKirCam(b.q, FI.kt2 || 3);
      else {
        /* önde uçağımız geri geri uçar, arkada kral çekirdeklerini geri toplar */
        fi1.copy(S.p).sub(K.p).setY(0).normalize();
        c.copy(S.p)
          .addScaledVector(fi1, 34)
          .setY(S.p.y + 9);
        t3.copy(K.p).setY(lerp(S.p.y, K.p.y + 190, 0.6));
      }
      /* kaset gibi titrer */
      c.x += Math.sin(t * 90) * 0.5;
      c.y += Math.sin(t * 71) * 0.7;
    }
  } else if (FI.ph === 'kir') {
    fiKirCam(FI.kq, t);
    if (FI.kq === 4 && t > 4.4) {
      const v = adim(t, 5.9, 6.5);
      fi1.set(Math.sin(K.yaw), 0, Math.cos(K.yaw));
      c.copy(K.p)
        .addScaledVector(fi1, lerp(150, 300, v))
        .setY(K.p.y + lerp(250, 90, v));
      t3.copy(K.p).setY(K.p.y + lerp(265, 235, v));
    }
  } else if (t < FIP + 0.9) {
    if (t < 3.8) {
      c.set(-60 + t * 10, 150, K.p.z - 300);
      t3.set(0, 200, K.p.z);
    } else if (t < 8.6) {
      const u = adim(t, 3.8, 8.6);
      c.set(lerp(-330, -190, u), lerp(60, 130, u), K.p.z - lerp(420, 640, u));
      t3.set(0, lerp(170, 330, u), K.p.z);
    } else if (t < 11.7) {
      dirOf(S, fwd);
      c.copy(S.p)
        .addScaledVector(fwd, -26)
        .add(fi1.set(6, 6, 0));
      t3.copy(S.p).addScaledVector(fwd, 120);
    } else {
      const u = clamp((t - 11.7) / (FIP - 11.7), 0, 1);
      c.set(-70, K.p.y + 372, K.p.z - lerp(300, 150, u));
      t3.set(0, K.p.y + 384, K.p.z);
    }
  } else {
    const u = t - FIP - 0.9;
    if (u < 13) {
      c.set(lerp(-60, 30, u / 13), 9000 + 40, 330 + Math.max(0, u - 5) * 9);
      t3.set(0, 9000, 0);
    } else if (u < 20) {
      c.set(1200 - 4, 9000 + 3, 74);
      t3.set(1200, 9000 + 1, 0);
    } else if (u < 26.5) {
      c.set(2400, 9000 + 2.5, 23);
      t3.set(2400, 9000, 0);
    } else {
      c.set(3600, 9000, 46);
      t3.set(3600, 9000, 0);
    }
  }
  if (c.y < 5000) c.y = Math.max(c.y, svY(c.x, c.z) + 8);
  c.x += R1(S.shake * 4);
  c.y += R1(S.shake * 4);
  cam.lookAt(t3);
};
const fiFilm = dt => {
  const t = (FI.t += dt);
  nukeStep(dt);
  flash = Math.max(0, flash - dt * 1.4);
  if (FI.ph === 'giris') fiGirisStep(t, dt);
  else if (FI.ph === 'kir') fiKirStep(t, dt);
  else if (FI.ph === 'geri') fiGeriStep(t, dt);
  else if (FI.ph === 'son') fiSonStep(t, dt);
};
const fiSkip = () => {
  if (FI.t < 1.5) return;
  if (FI.ph === 'giris') fiDovusBas();
  else if (FI.ph === 'kir' && FI.t > FIKT + 1 && (FI.kq < 4 || FI.t > 6.4)) fiKirBitir();
  else if (FI.ph === 'geri' && FI.t > FIG + 2 && FI.t < FIG + FI.gs) FI.t = FIG + FI.gs;
  /* son film yalnız yazılar başlayınca geçilir */ else if (FI.ph === 'son' && FI.t > FIP + 34) fiBitir();
};
MIS.final = {
  n: 'Final',
  first: 1000000,
  again: 300000,
  third: 1000000,
  max: 5,
  pass: 5,
  g: ['Kralın beş çekirdeğini kır, her çekirdek 1 yıldız'],
  h: 'Her şeyin sonu. Şehir gitti, karşında kral var:',
  e: [
    'Her çekirdek krala başka bir güç verir. Kırılan çekirdeğin gücü biter',
    'Üstteki çubuk, o an parlayan çekirdeğin canıdır',
    '5 canın var, her çekirdek kayıt noktasıdır',
    'Bitirene özel ödül: Altın Efsane uçağı',
  ],
  kart: ['kral'],
  kn: 0,
  whole: true,
  world: fiW,
  film: fiFilm,
  cam: fiCam,
  skip: fiSkip,
  foeMis: true,
  engel: (x, y, z) =>
    !!(FI && FI.boy && !FI.ayn) && fiKayaL.some(k => Math.hypot(x - k[0], y - k[1], z - k[2]) < k[3] * 0.9),
  pilot: (sx, up) => {
    if (!FI) return [sx, up];
    const x = S.p.x,
      z = S.p.z - SVC + 120,
      d = Math.hypot(x, z);
    if (FI.boy && S.p.y < 80) up = Math.max(up, clamp((80 - S.p.y) / 30, 0, 1));
    if (d > (FI.boy ? 780 : 1050)) {
      const e = wrap(Math.atan2(x, z) - S.yaw);
      S.yaw += clamp(e, -1, 1) * 0.045;
      if (Math.abs(e) > 0.9) sx *= 0.2;
    }
    return [sx, up];
  },
  retry: () => {
    if (!FI || FI.ph !== 'dovus' || --FI.hak <= 0) return false;
    clearShots();
    baFilmKapa();
    const q = FI.q;
    baKoy(0, 230, -20, Math.PI);
    /* kırıldıysa aynı anda ölmüştür: kırılma filmi sıradadır */
    if (q >= 0 && FI.cek[q] > 0) {
      FI.cek[q] = Math.min(fiMax(), FI.cek[q] + fiMax() * 0.08);
      fiBasla(q);
    }
    baDol(1);
    S.hp = J.hp;
    setTimeout(() => FI && S.mode === 'fly' && say('Kalan canın: ' + FI.hak, 2), 2800);
    return true;
  },
  start: () => {
    mission.over = false;
    FI = {
      ph: 'giris',
      t: 0,
      a: {},
      tur: 1,
      hak: 5,
      yil: 0,
      cek: [0, 0, 0, 0, 0].map(() => FIK.can[0]),
      q: -1,
      st: '',
      tt: 0,
      kaya: [],
      don: [],
      bag: [],
      kop: [],
      l2: [],
      simI: [],
      sim: [],
      krp: [],
      ayn: false,
      ayb: 0,
      sure: 0,
      ofke: 0,
      kay: [],
      kt: 0,
      kn: 0,
      da: 0,
      lz: 0,
      rs: 0,
      yon: V(0, 0, 1),
      asa: { p: V(), gt: 2, bn: 0 },
      kayaG: merge([
        [box(11, 15, 10), 0x8b8076, M()],
        [box(9, 5, 11), 0x6d7480, M(4, 8, 0, 0.2, 0.3, 0.3)],
        ...[-1, 1].flatMap(y => [-3, 3].map(x => [box(2.4, 3, 0.4), 0x2f4a60, M(x, y * 3.6, 5.1)])),
      ]),
    };
    FI.kr = fiKirKur();
    FI.K = fiKralKur();
    FI.K.hiz = V();
    fiGor(true);
    stream(true);
    fiGirisFilm();
  },
  step: fiStep,
  left: () => (FI.ph === 'bitti' ? 0 : FI.cek.filter(v => v > 0).length),
  count: () => FI.yil,
  starTxt: n => `${n} yıldız!`,
  clear: () => {
    if (!FI) return;
    fiTemiz();
    fiBoyut(false);
    fiUzayKapa();
    fiKralSil(FI.K);
    fiKirSil(FI.kr);
    for (const k of FI.kop) {
      scene.remove(k.g);
      k.pm.dispose();
      k.as.material.dispose();
      k.c.material.dispose();
      k.s.material.dispose();
      k.goz.forEach(o => o.material.dispose());
    }
    for (const x of [FI.kal, FI.kub]) if (x) fiSil(x);
    for (const x of [FI.y1, FI.y2, ...FI.bag, ...FI.l2, ...FI.simI])
      if (x) {
        x.children.forEach(m => m.geometry.dispose());
        fiSil(x);
      }
    if (FI.aym) FI.aym.dispose();
    if (FI.hav) {
      scene.remove(FI.hav);
      FI.hav.dispose();
    }
    FI.kayaG.dispose();
    FI = null;
    fiGor(true);
    pts.visible = true;
    flash = 0;
    $('boss').hidden = true;
    $('boss').className = '';
  },
  goal: () => (FI.ph === 'dovus' ? `Kalan çekirdek ${FI.cek.filter(v => v > 0).length}` : ''),
  result: () =>
    FI && FI.yil > 4
      ? (FI.yeni ? 'Altın Efsane uçağı artık senin! ' : '') + 'Kral yok oldu. Dünya da, sen de. Çekirdekler hâlâ orada…'
      : `Kral kazandı. ${FI ? FI.cek.filter(v => v <= 0).length : 0} çekirdek kırdın.`,
  hurt: 0.3,
  reload: 1.7,
};
