/* Büyük Savaş: iki ordu çarpışır, savaşın ortasında Kızıl Göz yenilir, ordumuz üstün gelir. */
/* SV.ph: savas, gelFilm, goz, olum, zafer, kralFilm, son */
const SVK = { sure: 165, kol: 800, goz: 2450, zafer: 5 };
const svTemiz = () => {
  for (const f of foes) {
    scene.remove(f.m);
    if (f.sil) f.sil();
  }
  foes = [];
  const I = isinlar();
  scene.remove(I.g, I.n, I.s);
};
const svFilmAc = ph => {
  Object.assign(SV, { ph, t: 0, a: {} });
  Object.assign(S, { film: true, scope: false, god: true, dead: 0 });
  clearShots();
  men = [];
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
};
/* sahnede t anında bir kez */
const svBir1 = (n, t, f) => {
  if (SV.t >= t && !SV.a[n]) {
    SV.a[n] = 1;
    f();
  }
};
const svGozSil = () => {
  if (!SV.K) return;
  scene.remove(SV.K.m, ...SV.K.kol);
  SV.K.own.forEach(g => g.dispose());
  SV.K = null;
};
const svGozKur = () => {
  svGozSil();
  const K = (SV.K = baGozYap());
  scene.add(K.m);
  K.yaw = Math.PI;
  K.acH = 1;
  return K;
};
/* gözden b noktasına ışın, ucunda patlama ve savrulan askerler */
const svLazer = (b, k, R = 30, taraf = 1) => {
  const I = isinlar();
  SV.K.e.getWorldPosition(svT1);
  scene.add(I.g);
  isinKoy(I.g, svT1, b, k);
  if (SV.t > (SV.lz || 0) || SV.t < (SV.lz || 0) - 1) {
    SV.lz = SV.t + 0.09;
    svT2.copy(b);
    svVur(svT2, R, 75, taraf);
    blast(svT2, 1.8);
    const o = svBinada(b.x, b.z, 12);
    if (o) svCok(o);
  }
};

/* --- 1: çarpışma --- */
const svDevSay = () => foes.filter(f => f.dev && alive(f)).length;
/* aynı anda en çok üç dev */
const svDevler = (...l) => l.slice(0, Math.max(0, 3 - svDevSay())).forEach(x => svDev(x, -1420 + R1(80)));
const svDalga = [
  [1.5, () => (svDev(-260, -1330), svDev(240, -1400), svUcGetir(3))],
  [
    34,
    () => {
      for (let q = 0; q < 6; q++) svDron(q, R1(600), 190 + R1(40), -1500 - q * 25);
      say('Kamikaze dronlar şehre dalıyor!', 2);
    },
  ],
  [
    62,
    () => {
      svDevler(-520, 40, 540);
      svUcGetir(2);
      say('Yeni devler geliyor! Cepheyi tut', 2.2);
    },
  ],
  [
    96,
    () => {
      svUfo(0);
      svUfo(1);
      svUcGetir(2);
      say('UFO’lar gemilerimize saldırıyor!', 2.2);
    },
  ],
  [
    128,
    () => {
      for (let q = 0; q < 6; q++) svDron(q, R1(600), 190 + R1(40), -1500 - q * 25);
      svDevler(-380, 330);
      svUcGetir(3);
      say('Son bir yükleniş! Dayan', 2);
    },
  ],
];
const svSavasStep = dt => {
  SV.st += dt;
  while (SV.di < svDalga.length && SV.st > svDalga[SV.di][0]) svDalga[SV.di++][1]();
  const dev = svDevSay(),
    uc = foes.filter(f => f.uca && alive(f)).length;
  /* boş kalırsak yeni hedef gelir */
  if ((SV.yt -= dt) < 0) {
    SV.yt = 11;
    if (uc < 3) svUcGetir(2);
    if (!dev && SV.st > 14 && SV.st < 150) svDev(R1(1000), SV.F - 520);
  }
  /* çubuk hep ortaya yakın kalır; devler ayaktayken biz geriler, yok edince ilerleriz */
  svGuc((0.5 - SV.k) * 0.06 * dt - (0.0006 + dev * 0.0004) * dt);
  if (SV.k < 0.425 && S.t > (SV.kz || 0)) {
    SV.kz = S.t + 14;
    say('Cephe geriliyor! Devleri devir', 2);
  }
  if (SV.st > SVK.sure && !S.dead) svGelFilm();
};
const svCubuk = () => {
  const y = Math.round(SV.k * 100);
  $('boss').hidden = false;
  $('boss').className = 'cephe';
  $('bosN').textContent = `Bizim ordu %${y} · %${100 - y} Robotlar`;
  $('bosB').style.width = SV.k * 100 + '%';
};

/* --- 2: Kızıl Göz gelir, orduyu ve şehri biçer --- */
const svGelFilm = () => {
  svFilmAc('gelFilm');
  SV.hak = Math.max(SV.hak, 3);
  svTemiz();
  SV.yil = 1;
  SV.k = 0.46;
  const K = svGozKur();
  K.p.set(-40, 900, SVON - 520);
  SV.gm = svS.gem[7];
  say('Gökyüzü kızarıyor…', 2);
  tone(46, 4, 0, 'sine', 0.4);
};
const svGelStep = (t, dt) => {
  const K = SV.K,
    G = SV.gm,
    I = isinlar();
  svIsik(1, Math.min(1, dt * 0.8));
  let bak = V(0, 0, 200);
  if (t < 4.6) K.p.set(-40, lerp(900, 150, adim(t, 0.4, 3.6)), SVON - 260);
  else if (t < 10.4)
    K.p.set(lerp(-40, 60, adim(t, 5, 9)), 150 + adim(t, 7.4, 8.6) * 70, lerp(SVON - 260, -330, adim(t, 4.6, 8.4)));
  else K.p.set(lerp(60, 700, adim(t, 10.4, 12)), 220, lerp(-330, -420, adim(t, 10.4, 12)));
  svBir1('ad', 3.4, () => {
    kukre(1);
    say('KIZIL GÖZ', 2.2, true);
  });
  K.sal = t > 3.4 && t < 4.4 ? 1 : lerp(K.sal, 0, dt * 3);
  scene.remove(I.g);
  if (t > 4.6 && t < 7.4) {
    /* saflarımızı soldan sağa biçer */
    const u = (t - 4.6) / 2.8;
    bak.set(lerp(-330, 330, u), 7, SV.F + 90 + Math.sin(u * 9) * 50);
    svBir1('l1', 4.6, () => noise(2.8, 1300, 0.4));
    svLazer(bak, 1.3, 46);
  } else if (t > 7.9 && t < 10.2) {
    const u = (t - 7.9) / 2.3;
    bak.set(lerp(-300, 330, u), 30, 150 + Math.sin(u * 7) * 70);
    svBir1('l2', 7.9, () => {
      noise(2.3, 1300, 0.4);
      say('Şehrimizi vuruyor!', 1.8);
    });
    svLazer(bak, 1.4, 20);
    if (Math.random() < 0.25) boom(false, 0.4);
  }
  /* gemiyi denizden söküp şehre fırlatır */
  if (t > 11.6 && !G.el && !G.at) {
    G.el = 1;
    G.rx = G.rz = 0;
    say('Gemiyi kaldırıyor!', 1.6);
    noise(2, 500, 0.4);
    for (let q = 0; q < 40; q++)
      puff(G.x + R1(70), 4, G.z + R1(130), 0xffffff, 16, 1.8, R1(40), 50 + R1(40), R1(40), 12, -40, 0.8);
  }
  if (G.el) {
    const u = adim(t, 11.6, 13.4),
      v = clamp((t - 14) / 1.5, 0, 1);
    svT1.set(G.x, 4, G.z).lerp(svT2.copy(K.p).add(tmp.set(120, 10, 60)), u);
    if (v) svT1.lerp(svT2.set(130, 50, 330), v).setY(svT1.y + Math.sin(v * Math.PI) * 130);
    G.p.copy(svT1);
    G.rx = u * 0.35 + v * 2.2;
    G.rz = u * 0.4 + v * 1.4;
    if (u < 1 && Math.random() < 0.8)
      puff(G.p.x + R1(60), G.p.y - 10, G.p.z + R1(90), 0xe8f4ff, 9, 1.2, 0, -30, 0, 6, -30, 0.7);
    if (!v && t > 11.6) {
      scene.add(I.n);
      I.n.position.copy(K.p);
      I.n.lookAt(G.p);
      I.n.scale.set(5, 5, K.p.distanceTo(G.p));
    } else scene.remove(I.n);
    bak = G.p;
    if (v === 1) {
      G.el = 0;
      G.at = 1;
      G.bat = 99;
      nuke(svT1.set(130, 5, 330), 0.8);
      flash = 0.5;
      svCokYer(130, 330, 150);
      svToz(130, 330, 30, 160, 2);
      boom(false, 1);
      S.shake = 1.5;
      say('Onu durdur!', 1.6);
    }
  } else if (t > 10.4) bak = V(G.x, 0, G.z);
  if (t > 16.4) K.sal = 1;
  svBir1('k', 16.2, () => kukre(1));
  if (t > 15.6) bak = V(120, 0, 900);
  const e = wrap(Math.atan2(-(bak.x - K.p.x), -(bak.z - K.p.z)) - K.yaw);
  K.yaw += clamp(e, -1, 1) * Math.min(1, dt * 3.4);
  K.pit = lerp(K.pit, t < 10.4 && t > 4.4 ? -0.35 : -0.08, dt * 3);
  gozPoz(K, dt);
  gozSpr(K, t < 4 ? 420 - t * 40 : 200, 0.95);
  if (t > 18) svGozBasla();
};

/* --- 3: Kızıl Göz dövüşü --- */
const svGozBasla = () => {
  baFilmKapa();
  svTemiz();
  svIsik(1);
  const G = svS.gem[7];
  if (!G.at) Object.assign(G, { el: 0, at: 1, bat: 99 });
  if (!SV.sd) {
    SV.sd = 1;
    svCokYer(130, 330, 150);
  }
  const K = svGozKur();
  K.p.set(0, 190, -420);
  Object.assign(SV, {
    ph: 'goz',
    t: 0,
    kv: null,
    vur: 0,
    g: { st: 'bekle', t: 3, t0: 3, n: 0, yon: V(0, 0, 1), i: 0 },
    yt: 8,
  });
  baKoy(0, 230, 430, 0);
  baDol(1);
  gozPoz(K, 0);
  SV.kolF = [0, 1].map(q => {
    if (SV.kolC[q] <= 0) {
      scene.remove(K.kol[q]);
      K.kol[q].visible = false;
      return null;
    }
    return sisFoe({
      n: q ? 'Sağ kol' : 'Sol kol',
      verb: ' koptu +',
      hp: SV.kolC[q],
      mh: SVK.kol,
      r: 24,
      pt: 1500,
      main: true,
      q,
      k: 2.4,
      ai: svKolAi,
      onDie: () => {
        SV.kolC[q] = 0;
        svKolKop(q);
      },
      fall: () => {},
    });
  });
  SV.gozF = sisFoe({
    n: 'Kızıl Göz',
    verb: ' yenildi +',
    hp: SV.gozC,
    mh: SVK.goz,
    r: 23,
    pt: 8000,
    main: true,
    shut: true,
    k: 3,
    ai: svGozAi,
    onDie: () => {
      S.god = true;
      SV.bit = 1;
    },
  });
  svDev(-520, SV.F - 60);
  svDev(560, SV.F - 90);
  say(svKolN() ? 'Önce kollarını kopar!' : 'Çatlak gözünü vur!', 2.8);
  kartGoster(['kizilgoz']);
};
const svKolN = () => SV.kolC.filter(c => c > 0).length;
const svKolKop = q => {
  const K = SV.K,
    k = K.kol[q];
  if (k.parent !== scene) scene.attach(k);
  k.getWorldPosition(svT1);
  blast(svT1, 3);
  SV.kop.push({ k, v: V((q ? 1 : -1) * 34, 34, 20), w: V(R1(2), R1(2), (q ? -1 : 1) * 1.4) });
  if (SV.fir && SV.fir.q === q) SV.fir = null;
  SV.g.st === 'firlat' && svGec('bekle', 2);
  kukre(0.8);
  svGuc(0.03);
  S.shake = 1;
  if (svKolN()) say('Bir kolu koptu! Öbürünü de kopar', 2.4);
  else {
    say('İki kolu da koptu! Şimdi çatlak gözü', 3);
    svGec('acik', 5);
    baDol(0.35);
  }
};
const svKopStep = dt => {
  for (const o of SV.kop) {
    if (o.son) continue;
    o.v.y -= 40 * dt;
    o.k.position.addScaledVector(o.v, dt);
    o.k.rotation.x += o.w.x * dt;
    o.k.rotation.z += o.w.z * dt;
    const p = o.k.position,
      y = Math.max(0, svYer(p.x, p.z)) + 18;
    if (Math.random() < 0.6)
      puff(p.x + R1(20), p.y, p.z + R1(20), Math.random() < 0.4 ? 0xff8a2a : 0x2e2a30, 11, 1.8, 0, 9, 0, 8);
    if (p.y < y) {
      p.y = y;
      svToz(p.x, p.z, 16, 60, 1.6);
      svVur(p, 60, 70);
      boom(false, 0.6);
      S.shake = Math.max(S.shake, 0.6);
      if (Math.abs(o.v.y) < 18) o.son = 1;
      o.v.set(o.v.x * 0.3, -o.v.y * 0.2, o.v.z * 0.3);
      o.w.multiplyScalar(0.3);
    }
  }
};
const svGec = (st, t) => Object.assign(SV.g, { st, t, t0: t });
const svKolAi = (f, dt) => {
  const K = SV.K,
    k = K.kol[f.q];
  f.p.set((f.q ? 1 : -1) * 40, -26, -62).applyMatrix4(k.matrixWorld);
  f.vel.copy(K.hiz);
  SV.kolC[f.q] = f.hp;
  if (f.hp < f.mh * 0.5) dumanla(f, 14, dt);
  if (S.dead || k.parent === scene) return;
  if (SV.g.st !== 'savas') burstFire(f, dt, { R: 640, n: 7, rel: 2.5, sp: 360, spr: 0.07, dmg: 6 }, f.p.clone());
};
const svGozAi = (f, dt) => {
  const K = SV.K,
    G = SV.g,
    I = isinlar(),
    kolsuz = !svKolN(),
    kiz = kolsuz && f.hp < f.mh * 0.5;
  G.t -= dt;
  SV.gozC = f.hp;
  tmp.copy(S.p).sub(K.p);
  const d = tmp.length(),
    hp = clamp(Math.asin(clamp(tmp.y / (d || 1), -1, 1)), -0.5, 0.5);
  let yon = Math.atan2(-tmp.x, -tmp.z),
    don = 1.1,
    hz = d > 380 ? 46 : 14;
  if (kiz && !SV.kiz) {
    SV.kiz = 1;
    K.ct.scale.setScalar(1.12);
    kukre(1);
    baDol(0.4);
    say('Çatlak büyüyor! Can ve füzeler yenilendi', 2.6);
  }
  K.acH = 1;
  K.sal = lerp(K.sal, 0, dt * 2);
  if (G.st === 'bekle') {
    if (!kolsuz) K.acH = 0.35;
    if (G.t <= 0) {
      const l = kolsuz ? ['nisan', 'sark', 'savas', 'nisan', 'fuze'] : ['nisan', 'firlat', 'savas', 'sark', 'firlat'],
        s = l[G.i++ % l.length];
      if (s === 'nisan') {
        svGec('nisan', kiz ? 1.6 : 2);
        G.yon.copy(tmp).normalize();
        say('Nişan alıyor! Yana kır!', 1.4);
        for (let q = 0; q < 5; q++) tone(520 + q * 90, 0.12, q * 0.28, 'square', 0.05);
      } else if (s === 'firlat') {
        const q = SV.kolC[1] > 0 && (G.i % 4 < 2 || SV.kolC[0] <= 0) ? 1 : 0;
        svGec('firlat', 5.2);
        SV.fir = { q, t: 0 };
        K.sal = 1;
        say('Kolunu fırlatıyor! Kaç!', 1.5);
        tone(180, 0.8, 0, 'sawtooth', 0.08);
      } else if (s === 'sark') {
        svGec('sark', 3.6);
        kukre(0.6);
        say('Üstüne geliyor!', 1.4);
      } else if (s === 'fuze') {
        svGec('fuze', 2.2);
        for (let q = 0; q < (kiz ? 3 : 2); q++)
          launch(
            svT1
              .set((q - 1) * 58, 30, -4)
              .applyMatrix4(K.m.matrixWorld)
              .clone(),
            V(R1(0.6), 1, R1(0.4)),
            false,
            S,
            {
              ...ED,
              md: 24,
            },
          );
        noise(0.7, 700, 0.2);
      } else {
        svGec('savas', 5.4);
        G.x = R1(500);
        say('Ordumuza saldırıyor! Şimdi yüklen', 1.8);
      }
    }
  } else if (G.st === 'nisan') {
    if (G.t > 0.4) G.yon.lerp(svT1.copy(S.p).sub(f.p).normalize(), Math.min(1, dt * 5)).normalize();
    scene.add(I.n);
    I.n.position.copy(f.p);
    I.n.lookAt(svT1.copy(f.p).addScaledVector(G.yon, 1400));
    I.n.scale.set(1, 1, 1400);
    I.n.visible = G.t > 0.4 || S.t % 0.12 < 0.06;
    if (G.t <= 0) {
      scene.remove(I.n);
      svGec('ates', 2.8);
      noise(2.8, 1200, 0.3);
      tone(82, 2.7, 0, 'sawtooth', 0.09);
    }
  } else if (G.st === 'ates') {
    don = 0.25;
    svT1.copy(S.p).sub(f.p).normalize();
    const a = Math.acos(clamp(svT1.dot(G.yon), -1, 1)),
      w = (kiz ? 0.17 : 0.13) * dt;
    if (a > 0.001) G.yon.lerp(svT1, Math.min(1, w / a)).normalize();
    let L = 1500,
      yer = false;
    for (let u = 20; u < L; u += 20) {
      svT1.copy(f.p).addScaledVector(G.yon, u);
      if (svT1.y < ground(svT1.x, svT1.z)) {
        L = u;
        yer = true;
      }
    }
    const b = f.p.clone().addScaledVector(G.yon, L);
    if (yer) svLazer(b, 1, 34, 0);
    scene.add(I.g);
    isinKoy(I.g, f.p, b, Math.min(1, (G.t0 - G.t) * 6, G.t * 5) * clamp(segD(f.p, b, cam.position) / 26, 0.3, 1));
    if (!S.dead && segD(f.p, b, S.p) < 8.5) {
      hurtMe(64 * dt, 'Kızıl Göz seni yaktı');
      S.shake = Math.max(S.shake, 0.5);
    }
    if (G.t <= 0) {
      scene.remove(I.g);
      svGec('acik', 4.4);
      if (kolsuz) say('Gözü açık kaldı, vur!', 1.5);
    }
  } else if (G.st === 'savas') {
    /* sırtını döner, askerleri ve gemileri biçer: oyuncuya nefes */
    const u = 1 - G.t / G.t0,
      b = V(G.x + Math.sin(u * 8) * 190, 6, SV.F + 80 + Math.sin(u * 13) * 60);
    yon = Math.atan2(-(b.x - K.p.x), -(b.z - K.p.z));
    hz = 0;
    if (u > 0.16 && u < 0.9) {
      svLazer(b, 1.1, 38);
      svGuc(-0.0035 * dt);
    } else scene.remove(I.g);
    if (G.t <= 0) {
      scene.remove(I.g);
      svGec('bekle', 1.8);
    }
  } else if (G.st === 'sark') {
    if (G.t > 2.7) hz = -40;
    else if (G.t > 0.7) {
      hz = 205;
      don = 0.8;
      K.sal = 1;
    }
    if (G.t <= 0) svGec('bekle', 2);
  } else if (G.st === 'acik' || G.st === 'fuze' || G.st === 'firlat') {
    don = G.st === 'acik' ? 0.4 : 0.9;
    if (G.st === 'acik') dumanla(f, 16, dt);
    if (G.t <= 0) svGec('bekle', kiz ? 1.4 : 2.2);
  }
  K.yaw += clamp(wrap(yon - K.yaw), -1, 1) * don * dt;
  K.hiz.lerp(svT1.set(-Math.sin(K.yaw) * hz, 0, -Math.cos(K.yaw) * hz), Math.min(1, dt * 1.8));
  K.pit = lerp(K.pit, G.st === 'savas' ? -0.3 : hp, dt * 1.4);
  K.bank = lerp(K.bank, clamp(wrap(yon - K.yaw), -0.3, 0.3), dt);
  K.p.addScaledVector(K.hiz, dt);
  K.p.x = clamp(K.p.x, -760, 900);
  K.p.z = clamp(K.p.z, SVON - 420, 120);
  const y = clamp(S.p.y, 130, 250);
  K.p.y += clamp(y - K.p.y, -1, 1) * dt * 18;
  gozPoz(K, dt);
  K.e.getWorldPosition(f.p);
  f.p.addScaledVector(svT1.set(-Math.sin(K.yaw), 0, -Math.cos(K.yaw)), 14);
  f.vel.copy(K.hiz);
  f.shut = !kolsuz;
  gozSpr(K, G.st === 'nisan' ? 130 + (G.t0 - G.t) * 70 : G.st === 'ates' ? 280 : 130, Math.max(0.2, K.ac * 0.9));
  svFirlat(dt);
  if (S.dead) return;
  if (d < 60 && S.t > SV.vur) {
    SV.vur = S.t + 1.4;
    baYara(J.hp * 0.28, "Kızıl Göz'e çarptın");
    if (!S.dead) say("Kızıl Göz'e çarptın!", 1);
  }
};
/* kol omuzdan ayrılır, oyuncuyu kovalar, yerine döner */
const svFirlat = dt => {
  const F = SV.fir;
  if (!F) return;
  const K = SV.K,
    k = K.kol[F.q],
    ev = svT1
      .set((F.q ? 1 : -1) * 60, 2, 2)
      .applyMatrix4(K.m.matrixWorld)
      .clone();
  F.t += dt;
  if (F.t < 0.7) return;
  if (k.parent !== scene) {
    scene.attach(k);
    F.v = V(0, 0, -1).applyQuaternion(K.m.quaternion).multiplyScalar(90);
    noise(1.2, 800, 0.35);
  }
  /* yumruğun ucu, kolun kendi merkezinden öndedir */
  const uc = svT2
      .set((F.q ? 1 : -1) * 40, -26, -70)
      .applyMatrix4(k.matrixWorld)
      .clone(),
    don = F.t > 3.7;
  if (!don) {
    tmp.copy(S.p).sub(uc);
    const L = tmp.length() || 1;
    F.v.lerp(tmp.multiplyScalar(158 / L), Math.min(1, dt * 1.5));
    if (!S.dead && L < 17 && !F.vur) {
      F.vur = 1;
      F.t = 3.7;
      baYara(J.hp * 0.3, 'Kızıl Göz’ün yumruğu ezdi');
      burst(S.p, 20, [0xffc53d, 0xffffff], 60);
      if (!S.dead) say('Yumruğu yedin!', 1);
    }
    if (uc.y < svYer(uc.x, uc.z) + 14) {
      svVur(uc, 40, 60);
      svToz(uc.x, uc.z, 10, 40, 1.2);
      F.v.y = 60;
    }
  } else {
    tmp.copy(ev).sub(k.position);
    const L = tmp.length();
    F.v.lerp(tmp.multiplyScalar(Math.min(330, L * 3) / (L || 1)), Math.min(1, dt * 5));
    if (L < 16 || F.t > 7) {
      K.m.attach(k);
      k.position.set((F.q ? 1 : -1) * 60, 2, 2);
      k.rotation.set(0, 0, 0);
      SV.fir = null;
      burst(ev, 12, [0xffffff, 0xff5a2a], 80);
      return;
    }
  }
  k.position.addScaledVector(F.v, dt);
  if (!don) {
    qQ.setFromRotationMatrix(mA.lookAt(svT1.set(0, 0, 0), F.v, UP));
    k.quaternion.slerp(qQ, Math.min(1, dt * 5));
  } else k.quaternion.slerp(K.m.quaternion, Math.min(1, dt * 4));
  k.updateMatrixWorld();
  puff(
    k.position.x,
    k.position.y,
    k.position.z,
    Math.random() < 0.5 ? 0xff6a2a : 0x3a3035,
    12,
    0.9,
    0,
    4,
    0,
    6,
    0,
    0.8,
  );
};
/* savaş sürer: gemiler ve uçaklar da ona ateş eder */
const svDestek = dt => {
  if ((SV.dt -= dt) > 0 || !SV.K) return;
  SV.dt = 0.55;
  const p = V(R1(50), R1(40), R1(50)).add(SV.K.p);
  if (Math.random() < 0.5) {
    const l = svS.gem.filter(G => !G.bat && !G.el),
      G = l[(Math.random() * l.length) | 0];
    if (G) svOkAt(V(G.x, 24, G.z), p, 420, 0xffc870, 1.8, { bom: 1 });
  } else {
    const u = SV.uc[(Math.random() * SV.uc.length) | 0];
    if (!u.dus) svOkAt(u.p, p, 420, 0xffe9a0, 1, { bom: 0.6 });
  }
};
const svGozStep = dt => {
  svDestek(dt);
  svKopStep(dt);
  if ((SV.yt -= dt) < 0) {
    SV.yt = 15;
    if (foes.filter(f => f.uca && alive(f)).length < 2) svUcGetir(1);
    if (foes.filter(f => f.dev && alive(f)).length < 2) svDev(R1(1200), SV.F - 560);
  }
  svGuc((0.48 - SV.k) * 0.06 * dt);
  if (svKolN()) baBar('Kızıl Göz’ün kolları', (Math.max(0, SV.kolC[0]) + Math.max(0, SV.kolC[1])) / (SVK.kol * 2));
  else baBar('Kızıl Göz', SV.gozC / SVK.goz);
  if (SV.bit) svOlum();
};
/* gövde parçaları: ortadan ve yanlardan yarılır */
const svGozParca = () => {
  const [a, r] = kesGeo(gozGG, 0, -20),
    [b, c] = kesGeo(r, 0, 20),
    [d, e] = kesGeo(b, 2, 30),
    [f, g] = kesGeo(d, 1, -6);
  r.dispose();
  b.dispose();
  d.dispose();
  return [a, c, e, f, g];
};
const svOlum = () => {
  SV.bit = 0;
  SV.ph = 'olum';
  SV.yil = 2;
  const K = SV.K;
  svTemiz();
  SV.fir = null;
  K.kol.forEach(k => k.parent === K.m && scene.attach(k));
  const y0 = K.m.position.y;
  /* parçalar kara üstüne düşsün */
  K.m.position.x = clamp(K.m.position.x, -700, 700);
  olumBasla({
    m: K.m,
    geo: svGozParca,
    ek: [K.e],
    bas: 'KIZIL GÖZ ÇATLIYOR!',
    ad: 'KIZIL GÖZ YOK EDİLDİ',
    sure: 11,
    R: 330,
    h: 150,
    zemin: svYer,
    olay: [
      [2.2, 0, [-42, 26, 10], 1.6, 1.2],
      [3.3, 1, [42, 26, 10], 1.6, 1.2],
      [4.4, 2, [0, 34, 46], 1.4, 1.2],
      [5.4, 5, [0, 40, -60], 3, 1],
      [6.6, [3, 4], [0, 14, -12], 0.9, 2.4],
    ],
    govde: (G, t, dt) => {
      G.rotation.y += dt * 0.25;
      G.rotation.z = Math.sin(t * 9) * 0.07 + Math.max(0, t - 3.3) * 0.06;
      G.rotation.x = -0.1 - Math.max(0, t - 4) * 0.06;
      G.position.y = Math.max(60, y0 + Math.sin(t * 7) * 2 - Math.max(0, t - 2.5) ** 2 * 3);
      svIsik(3, dt * 0.12);
      svOrdu(dt);
      svKopStep(dt);
    },
    bit: svZafer,
  });
};

/* --- 4: ordumuz üstün gelir --- */
const svZafer = () => {
  S.god = false;
  /* kopan kollar yerde görünmeye devam eder, geometrileri görev bitince silinir */
  if (SV.K) SV.own = SV.K.own;
  if (SV.K) scene.remove(...SV.K.kol.filter(k => !SV.kop.some(o => o.k === k)));
  SV.K = null;
  Object.assign(SV, { ph: 'zafer', t: 0, kac: true, k: 0.6, Fk: -2100, za: 0, un: 0 });
  for (const l of [SV.er, SV.tank]) for (const o of l) if (o.st === 1) o.t = Math.max(o.t, 4);
  baKoy(0, 230, SV.F + 960, 0);
  baDol(1);
  for (let q = 0; q < SVK.zafer; q++) svDev(-520 + q * 260, SV.F - 260 - (q % 2) * 170, 0.62, true);
  svUcGetir(4);
  say('Ordumuz hücuma kalktı! Robotlar kaçıyor', 3);
  setTimeout(() => SV && SV.ph === 'zafer' && say('Kaçan devleri devir!', 2.2), 3600);
  [262, 330, 392, 523, 392, 523, 659].forEach((f, i) => tone(f, 0.34, i * 0.16, 'triangle', 0.1));
};
const svZaferStep = dt => {
  svIsik(3, dt * 0.35);
  svKopStep(dt);
  /* yürüyüş marşı */
  if ((SV.mt -= dt) < 0) {
    SV.mt = 0.42;
    const n = [392, 0, 392, 440, 494, 0, 392, 494, 587, 0, 494, 587, 659, 587, 494, 392][SV.mn++ % 16];
    if (n) tone(n, 0.3, 0, 'triangle', 0.07);
    tone(SV.mn % 2 ? 98 : 131, 0.2, 0, 'sine', 0.12);
  }
  const d = foes.filter(f => f.dev && alive(f)).length;
  if (SV.yil < 3 && !S.dead && (!d || SV.t > 48)) {
    SV.yil = 3;
    SV.za = 0;
    S.god = true;
    say('ZAFER!', 2, true);
  }
  /* zafer kutlanırken… */
  if (SV.yil === 3 && (SV.za += dt) > 4.2) return svKralFilm();
};

/* --- 5: kral --- */
/* şehir parçalara ayrılır: her bina küçük bloklardan yeniden kurulur, dalga onları savurur */
let svPar = null;
const svParcaKur = () => {
  svParcaSil();
  const L = [],
    c = new T.Color();
  for (const b of svB) {
    const n = Math.max(1, Math.round(b.h / 26)),
      dy = b.h / n;
    c.setHex([0x7d8596, 0x8b8076, 0x6d7480, 0x94897e, 0x5f6a7d][b.i % 5]).multiplyScalar(1.5);
    for (let y = 0; y < n; y++)
      for (const u of [-1, 1])
        for (const v of [-1, 1])
          L.push([M(b.x + (u * b.a) / 2, 5 + dy * (y + 0.5), b.z + (v * b.b) / 2, 0, 0, 0, b.a, dy, b.b), c.clone()]);
  }
  const g = box(1, 1, 1),
    uv = g.attributes.uv,
    t = pencereD(true);
  for (let q = 0; q < uv.count; q++) uv.setXY(q, uv.getX(q) / 4, uv.getY(q) / 3.2);
  const m = svSavrul(new T.MeshLambertMaterial({ map: t })),
    I = new T.InstancedMesh(g, m, L.length);
  L.forEach(([q, k], i) => (I.setMatrixAt(i, q), I.setColorAt(i, k)));
  I.frustumCulled = false;
  scene.add(I);
  svS.bin.visible = false;
  svPar = { I, g, m, t };
};
const svParcaSil = () => {
  if (!svPar) return;
  scene.remove(svPar.I);
  for (const o of [svPar.I, svPar.g, svPar.m, svPar.t]) o.dispose();
  svPar = null;
};
const svTasYer = q => {
  const a = Math.PI + ((q + 0.5) / 5) * Math.PI;
  return V(Math.cos(a) * 9, 67 + Math.sin(a) * 9, 9.4);
};
/* patlamanın kubbesi: içi beyaz, kabuğunda kaynayan alev, kenarında mor ışık */
const svKubKur = g => {
  const m = new T.Mesh(
    new T.SphereGeometry(1, 40, 26),
    new T.ShaderMaterial({
      uniforms: { t: { value: 0 }, o: { value: 1 } },
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      vertexShader:
        'uniform float t;varying vec3 n,e,p;float W(vec3 q){return sin(q.x*7.+t*2.)*sin(q.y*8.-t*2.6)*sin(q.z*7.+t*1.7);}void main(){p=position;vec3 w=position*(1.+.06*W(position)+.03*W(position*2.3));vec4 q=modelViewMatrix*vec4(w,1.);n=normalize(normalMatrix*normal);e=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
      fragmentShader: `uniform float t,o;varying vec3 n,e,p;float W(vec3 q){return sin(q.x*9.+t*2.+sin(q.y*7.))*sin(q.y*11.-t*3.4+sin(q.z*6.))*sin(q.z*8.+t*2.2+sin(q.x*5.));}
void main(){float f=1.-abs(dot(normalize(n),normalize(e))),w=W(p)+.5*W(p*2.1+1.)+.3*W(p*4.3);
float k=clamp(f*1.25+w*.32+t*.12,0.,1.);vec3 c=mix(vec3(1.,.98,.9),vec3(1.,.78,.32),smoothstep(.12,.45,k));c=mix(c,vec3(.96,.36,.08),smoothstep(.42,.72,k));c=mix(c,vec3(.5,.12,.5),smoothstep(.74,1.,k));
gl_FragColor=vec4(c,o*(1.-smoothstep(.5,.98,f)));}`,
    }),
  );
  m.visible = false;
  g.add(m);
  return m;
};
/* dalganın önünde yuvarlanan toz duvarı */
const svTozKur = g => {
  const N = 420,
    P = [],
    A = [];
  for (let q = 0; q < N; q++) {
    const a = (q / N) * 6.2832;
    P.push(Math.cos(a), svR(q, 1, 70), Math.sin(a));
    A.push(svR(q, 2, 70), svR(q, 3, 70));
  }
  const G = new T.BufferGeometry();
  G.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  G.setAttribute('b', new T.Float32BufferAttribute(A, 2));
  const m = new T.Points(
    G,
    new T.ShaderMaterial({
      uniforms: { k: ptU.k, R: { value: 0 }, t: { value: 0 }, o: { value: 1 } },
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute vec2 b;uniform float k,R,t;varying vec3 c;varying float s;
void main(){float r=R-b.x*(60.+R*.16),h=20.+position.y*(70.+R*.1);vec3 p=vec3(position.x*r,h+18.*sin(t*3.+b.y*20.),position.z*r);
s=1.;c=mix(vec3(.96,.62,.3),vec3(.42,.33,.32),clamp(b.x*.8+R/2600.,0.,1.));vec4 q=modelViewMatrix*vec4(p,1.);
gl_PointSize=clamp((110.+R*.13)*(.7+b.y*.7)*k/max(-q.z,1.),0.,460.);gl_Position=projectionMatrix*q;}`,
      fragmentShader:
        'uniform float o;varying vec3 c;varying float s;void main(){vec2 u=gl_PointCoord-.5;float d=length(u);if(d>.5)discard;gl_FragColor=vec4(c*(1.12-.5*gl_PointCoord.y),o*.62*smoothstep(.5,.15,d));}',
    }),
  );
  m.position.set(0, 0, SVC);
  m.frustumCulled = false;
  m.visible = false;
  g.add(m);
  return m;
};
const svIsikKur = () => {
  const g = new T.Group(),
    yap = (c, o = 0) => {
      const s = new T.Sprite(
        new T.SpriteMaterial({
          map: SV.pt0,
          color: c,
          blending: T.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          transparent: true,
          fog: false,
          opacity: o,
        }),
      );
      g.add(s);
      return s;
    };
  /* beyaz parıltı dokusu: renk taştan gelir */
  SV.pt0 = tuval(64, c => {
    const r = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,1)');
    r.addColorStop(0.18, 'rgba(255,255,255,.75)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = r;
    c.fillRect(0, 0, 64, 64);
  });
  const tas = KRTAS.map(c => yap(c)),
    ana = yap(0xffe6a0),
    kub = svKubKur(g),
    toz = svTozKur(g),
    hale = yap(0xffb060),
    hal = new T.Mesh(
      shG,
      new T.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.9, depthWrite: false, fog: false }),
    );
  hal.visible = false;
  g.add(hal);
  scene.add(g);
  hale.material.depthTest = ana.material.depthTest = true;
  return { g, tas, ana, kub, toz, hal, hale };
};
const svIsikSil = () => {
  const L = SV && SV.L;
  if (!L) return;
  scene.remove(L.g);
  for (const o of L.g.children) o.material.dispose();
  L.toz.geometry.dispose();
  L.kub.geometry.dispose();
  SV.pt0.dispose();
  SV.L = null;
};
const SVKB = 3.1 /* kralın boyu 300 */,
  SVPA = 13; /* patlama anı */
const svKralFilm = () => {
  svFilmAc('kralFilm');
  svTemiz();
  SV.kr = SV.kr || kralKur();
  SV.L = svIsikKur();
  const k = SV.kr;
  k.g.scale.setScalar(SVKB);
  k.g.rotation.y = Math.PI;
  k.kol.rotation.set(-0.15, 0, 0);
  k.g.visible = false;
  hush();
  say('…', 1.6);
};
const svKralStep = (t, dt) => {
  const k = SV.kr,
    L = SV.L,
    at = t - SVPA;
  /* gök kararır */
  svIsik(2, dt * (t < 1 ? 0 : 0.9));
  /* iniş: gökten altın bir kuyruklu yıldız gibi */
  const u = clamp((t - 1.4) / 2.6, 0, 1),
    y = lerp(1500, 3, u * u);
  k.g.visible = t > 1.4;
  k.g.position.set(0, y, SVC);
  k.tac.rotation.y = S.t * 0.4;
  if (u > 0 && u < 1) {
    L.ana.position.set(0, y + 120, SVC);
    L.ana.scale.setScalar(620);
    L.ana.material.opacity = 0.9;
    for (let q = 0; q < 5; q++)
      puff(
        R1(60),
        y + 200 + R1(60),
        SVC + R1(60),
        q % 2 ? 0xffd070 : 0xfff2cc,
        40,
        1.4,
        R1(20),
        30,
        R1(20),
        14,
        0,
        0.7,
      );
  }
  svBir1('ses', 1.4, () => {
    tone(1400, 2.4, 0, 'sine', 0.05);
    noise(2.6, 700, 0.25);
    say('Bu da ne?!', 1.6);
  });
  svBir1('in', 4, () => {
    boom(false, 1);
    noise(2.5, 180, 0.7);
    S.shake = 1.8;
    flash = 0.35;
    svToz(0, SVC, 40, 120, 2.6);
    svCokYer(0, SVC, 185);
    svVur(V(0, 5, SVC), 300, 90);
  });
  if (t > 4 && t < SVPA) L.ana.material.opacity = Math.max(0, L.ana.material.opacity - dt * 1.4);
  svBir1('ad', 5.2, () => {
    say('KRAL', 2.2, true);
    [55, 58.3, 82.4].forEach((f, i) => tone(f, 3, i * 0.05, 'sawtooth', 0.11));
  });
  /* arkasında sönük altın ışık: karanlıkta gövdesi seçilir */
  L.hale.position.set(0, 215, SVC + 46);
  L.hale.scale.setScalar(620 + 20 * Math.sin(S.t * 2));
  L.hale.material.opacity = at > 0 ? 0 : 0.62 * adim(t, 4, 5);
  /* beş taş sırayla yanar */
  k.g.updateMatrixWorld(true);
  L.tas.forEach((s, q) => {
    const a = 7.4 + q * 0.62,
      o = clamp((t - a) * 5, 0, 1);
    svBir1('t' + q, a, () => {
      tone([196, 247, 294, 370, 494][q], 1.6, 0, 'sine', 0.16);
      tone([98, 123, 147, 185, 247][q], 1.6, 0, 'triangle', 0.1);
      S.shake = Math.max(S.shake, 0.25);
    });
    svTasYer(q).applyMatrix4(k.g.matrixWorld);
    s.position.copy(svTasYer(q).applyMatrix4(k.g.matrixWorld));
    s.material.opacity = at > 0 ? 0 : o;
    s.scale.setScalar(
      (26 + (t > a ? 60 * Math.exp(-(t - a) * 4) : 0) + adim(t, 10.8, 12.4) * 90) *
        (0.95 + 0.05 * Math.sin(S.t * 20 + q)),
    );
  });
  /* asa kalkar, sessizlik, sonra yere iner */
  const kal = adim(t, 10.7, 11.8),
    vur = clamp((t - 12.72) / 0.28, 0, 1);
  k.kol.rotation.x = lerp(lerp(-0.15, -2.9, kal), -0.55, vur * vur);
  svBir1('sus', 11.4, () => hush());
  if (t > 11 && t < SVPA) {
    k.as.getWorldPosition(L.ana.position);
    L.ana.scale.setScalar(adim(t, 11, 12.5) * 520);
    L.ana.material.opacity = adim(t, 11, 12.2);
  }
  svBir1('pat', SVPA, () => {
    svParcaKur();
    olumSil();
    for (const o of SV.kop) o.k.visible = false;
    flash = 1;
    S.shake = 3;
    boom(false, 1);
    noise(6, 150, 1);
    noise(3, 60, 1);
    tone(31, 6, 0, 'sine', 0.7);
    tone(46, 4, 0.1, 'sawtooth', 0.2);
    try {
      navigator.vibrate && navigator.vibrate([400, 60, 400, 60, 600]);
    } catch (e) {}
    /* yerdeki herkes savrulma dalgasına bırakılır */
    SV.dur = 1;
  });
  if (at > 0) {
    const R = at * 430;
    svU.value.z = R;
    L.ana.material.opacity = 0;
    const r = 130 + 1050 * (1 - Math.exp(-at * 0.5));
    L.kub.visible = L.toz.visible = true;
    L.kub.position.set(0, 0, SVC);
    L.kub.scale.set(r, r * 0.92, r);
    L.kub.material.uniforms.t.value = at;
    L.kub.material.uniforms.o.value = clamp(1.5 - at / 7, 0, 1);
    L.toz.material.uniforms.t.value = at;
    L.toz.material.uniforms.R.value = R + 40;
    L.toz.material.uniforms.o.value = clamp(at * 2, 0, 1);
    k.g.visible = false;
    /* bütün ova patlamanın ışığıyla aydınlanır */
    const pr = Math.exp(-at * 0.28);
    hemiL.color.lerp(tc.setHex(0xffc890), pr);
    hemiL.intensity = 0.6 + pr * 0.95;
    L.hal.visible = true;
    L.hal.position.set(0, 12, SVC);
    L.hal.scale.set(R + 60, (R + 60) * 1.6, R + 60);
    L.hal.material.opacity = clamp(1 - at / 7, 0, 0.9);
    S.shake = Math.max(S.shake, at < 4.4 ? 1 : 0.6);
    for (let q = 0; q < 4; q++) {
      const a = Math.random() * 6.283;
      svToz(Math.cos(a) * R, SVC + Math.sin(a) * R, 1, 30, 3.4);
    }
    /* gökteki uçaklar da düşer */
    for (const o of SV.uc)
      if (!o.dus && Math.hypot(o.p.x, o.p.z - SVC) < R) {
        o.dus = 0.01;
        o.v = V(o.p.x, 0, o.p.z - SVC)
          .normalize()
          .multiplyScalar(200)
          .setY(90);
      }
    /* biz uzaktayız: dalga yetişir ve savurur */
    const w = at - 4.6;
    if (w > 0) {
      plane.visible = true;
      const h = Math.max(0, w - 1.5);
      S.p.set(-120 - h * 40, 240 + h * 70 - h * h * 12, -1500 - w * 90 - h * 210);
      S.yaw = 0;
      S.pit = h ? Math.sin(h * 5) * 0.9 : 0.04;
      S.bank = h * 6.4;
      svBir1('dal', SVPA + 6.1, () => {
        S.shake = 3;
        noise(2.5, 320, 0.8);
        boom(false, 1);
        say('TUTUN!', 1.4, true);
      });
      if (h > 0) {
        burst(S.p, 3, [0xffe0a0, 0xffffff], 90);
        flash = Math.max(flash, clamp((h - 0.7) / 1.7, 0, 1));
      }
    }
  }
  svBir1('kara', SVPA + 9.2, () => {
    /* beyazlık kararır */
    $('app').className = 'film kara';
    say('FİNAL', 3.4, true);
    tone(41, 4, 0, 'sine', 0.4);
    tone(61.7, 4, 0.1, 'triangle', 0.12);
  });
  if (t > SVPA + 9) flash = 1;
  if (t > SVPA + 13) svKralBit();
};
const svKralBit = () => {
  baFilmKapa();
  SV.ph = 'son';
  S.god = true;
  baKoy(0, 380, -2000, 0);
  svU.value.z = 0;
  svIsikSil();
  if (SV.kr) SV.kr.g.visible = false;
  S.wait = 0.01;
};
const svKralCam = t => {
  const c = cam.position,
    at = t - SVPA;
  if (t < 4.9) {
    /* ovadan şehre bakar */
    c.set(-150 + t * 8, 74, -330 + t * 14);
    t3.set(0, lerp(80, 210, adim(t, 1.2, 1.9)) - 60 * adim(t, 2.6, 4), SVC);
  } else if (t < 7.1) {
    /* ayaklarının dibinden yukarı */
    const u = adim(t, 4.9, 7.1);
    c.set(lerp(50, 62, u), 56, SVC - lerp(285, 235, u));
    t3.set(0, lerp(60, 172, u), SVC);
  } else if (t < 10.7) {
    c.set(lerp(-34, 30, (t - 7.1) / 3.6), 205, SVC - 148);
    t3.set(0, 204, SVC);
  } else if (t < SVPA + 0.15) {
    c.set(60, 60, SVC - 520);
    t3.set(0, lerp(210, 300, adim(t, 10.7, 11.8)) - 150 * clamp((t - 12.7) / 0.3, 0, 1), SVC);
  } else if (at < 4.6) {
    /* yüksekten bütün şehir */
    c.set(-760 - at * 60, 420 + at * 60, -560 - at * 150);
    t3.set(0, 120 + at * 24, SVC - 100);
  } else {
    /* uçağımızın önünden geriye: arkasında dalga */
    c.set(S.p.x + 10, S.p.y + 5, S.p.z - 34);
    t3.copy(S.p).add(svT1.set(2, 1, 20));
  }
  c.y = Math.max(c.y, svY(c.x, c.z) + 8);
};

/* --- Film, kamera, akış --- */
const svFilm = dt => {
  const t = (SV.t += dt);
  nukeStep(dt);
  flash = Math.max(0, flash - dt * 0.8);
  S.shake = Math.max(0, S.shake - dt * 0.6);
  if (SV.ph === 'gelFilm') {
    svOrdu(dt);
    svGelStep(t, dt);
  } else if (SV.ph === 'kralFilm') {
    if (SV.dur) {
      /* zaman birlikler için durur, savrulmayı dalga yapar */
      svOkStep(dt);
      svCokStep(dt);
      for (let q = 0; q < SVN.uc; q++) {
        const o = SV.uc[q];
        if (o.dus) {
          o.dus += dt;
          o.v.y -= 40 * dt;
          o.p.addScaledVector(o.v, dt);
        }
        svS.uc.setMatrixAt(q, M(o.p.x, o.p.y, o.p.z, o.dus * 2, o.yaw, o.dus * 5, 1.6));
      }
      svS.uc.instanceMatrix.needsUpdate = true;
    } else svOrdu(dt);
    svKralStep(t, dt);
  }
};
const svCam = () => {
  const t = SV.t,
    c = cam.position;
  if (SV.ph === 'gelFilm') {
    const K = SV.K,
      F = SV.F;
    if (!K) return;
    if (t < 4.5) {
      c.set(30 + t * 5, 24, F + 190);
      t3.set(-30, lerp(60, 130, adim(t, 0.3, 2)), F - 200);
    } else if (t < 7.6) {
      const u = (t - 4.5) / 3.1;
      c.set(lerp(-210, 120, u), 62, F + 250);
      t3.set(lerp(-160, 160, u), 36, F + 40);
    } else if (t < 10.4) {
      const u = (t - 7.6) / 2.8;
      c.set(-330 + u * 60, 150, 420);
      t3.set(lerp(-60, 90, u), 90, -40);
    } else if (t < 14) {
      const u = (t - 10.4) / 3.6;
      c.set(700 + u * 40, 120 + u * 60, 40);
      t3.set(lerp(1200, 860, u), lerp(20, 190, u), -430);
    } else if (t < 15.9) {
      c.set(-260, 190, 640);
      t3.lerp(svT1.copy(SV.gm.el ? SV.gm.p : svT2.set(130, 60, 330)), 0.25);
    } else {
      c.set(K.p.x - 10, K.p.y - 26, K.p.z + 230);
      t3.copy(K.p);
    }
    c.y = Math.max(c.y, svY(c.x, c.z) + 8);
  } else svKralCam(t);
  c.x += R1(S.shake * 5);
  c.y += R1(S.shake * 5);
  cam.lookAt(t3);
};
const svSkip = () => {
  if (SV.t < 1.5) return;
  if (SV.ph === 'gelFilm') svGozBasla();
  else if (SV.ph === 'kralFilm' && SV.t < SVPA - 0.3) {
    /* patlama görülmeden geçilmez */
    svCokYer(0, SVC, 185);
    SV.t = SVPA - 0.3;
    for (const n of ['ses', 'in', 'ad', 'sus', 't0', 't1', 't2', 't3', 't4']) SV.a[n] = 1;
  } else if (SV.ph === 'kralFilm' && SV.t > SVPA + 9.4) svKralBit();
};
const svStep = dt => {
  SV.t += dt;
  svOrdu(dt);
  if (SV.ph === 'savas') {
    svSavasStep(dt);
    if (SV.ph === 'savas') svCubuk();
  } else if (SV.ph === 'goz') svGozStep(dt);
  else if (SV.ph === 'zafer') {
    svZaferStep(dt);
    if (SV.ph === 'zafer') svCubuk();
  }
  if (!S.film) starStep(dt);
};
MIS.savas = {
  n: 'Büyük Savaş',
  first: 420000,
  again: 170000,
  third: 420000,
  g: ['Robot ordusunu cephede durdur', 'Toplam 3 yıldız'],
  h: 'Çok zor savaş. Robot ordusu topraklarımıza girdi, bütün ordumuz sahada:',
  e: [
    'Üstteki çubuk iki ordunun gücünü gösterir. Vurdukça cephe ilerler',
    'Yürüyen devler saflarımızı ezer: önce onları devir',
    'Kamikaze dronlar şehre dalar, UFO’lar gemilerimizi yakar',
    'Yerdeki robotları bombayla topluca vurabilirsin ama bizim askerlere dikkat',
    '4 canın var, kaldığın yerden devam edersin',
  ],
  kart: ['yurudev'],
  kn: 1,
  whole: true,
  world: svW,
  film: svFilm,
  cam: svCam,
  skip: svSkip,
  foeMis: true,
  /* savaş alanından uzaklaşınca burun kendiliğinden geri döner */
  pilot: (sx, up) => {
    const x = S.p.x,
      z = S.p.z;
    if (SV && (x < -1350 || x > 1750 || z < -2250 || z > 1350)) {
      const e = wrap(Math.atan2(x, z + 500) - S.yaw);
      S.yaw += clamp(e, -1, 1) * 0.045;
      if (Math.abs(e) > 0.9) {
        sx *= 0.2;
        if (S.t > (SV.dz || 0)) {
          SV.dz = S.t + 6;
          say('Savaş alanına dön!', 1.6);
        }
      }
    }
    return [sx, up];
  },
  cevre: svCevre,
  retry: () => {
    if (SV.ph === 'son' || --SV.hak <= 0) return false;
    clearShots();
    if (SV.ph === 'goz') {
      SV.gozC = Math.min(SVK.goz, SV.gozC + SVK.goz * 0.06);
      svGozBasla();
    } else {
      baFilmKapa();
      baKoy(0, 230, SV.F + 760, 0);
      baDol(1);
    }
    S.hp = J.hp;
    setTimeout(() => SV && S.mode === 'fly' && say('Kalan canın: ' + SV.hak, 2.2), 2600);
    return true;
  },
  start: () => {
    mission.over = false;
    SV = {
      ph: 'savas',
      t: 0,
      st: 0,
      a: {},
      hak: 4,
      yil: 0,
      k: 0.5,
      F: SVON + 60,
      Fk: 0,
      kac: false,
      di: 0,
      ol: 0,
      ben: 0,
      devOl: 0,
      un: 0,
      yt: 12,
      at: 0,
      pt: 2,
      tt: 1,
      gt: 1,
      ht: 0,
      dt: 0,
      mt: 0,
      mn: 0,
      ok: [],
      cok: [],
      kop: [],
      kolC: [SVK.kol, SVK.kol],
      gozC: SVK.goz,
    };
    svOnar();
    svIsik(0);
    svBirlikKur();
    baKoy(0, 260, 60, 0);
    stream(true);
    say('Robotlar geldi. Ordumuzla birlikte saldır!', 3);
  },
  step: svStep,
  left: () => (SV.ph === 'son' || SV.yil > 2 ? 0 : 1 + foes.filter(alive).length),
  count: () => SV.yil,
  starTxt: n => ['', '1 yıldız!', '2 yıldız! Kızıl Göz düştü', '3 yıldız! Savaşı kazandık'][n],
  clear: () => {
    if (!SV) return;
    svTemiz();
    for (const o of SV.kop) scene.remove(o.k);
    if (SV.own) SV.own.forEach(g => g.dispose());
    svGozSil();
    svIsikSil();
    if (SV.kr) {
      scene.remove(SV.kr.g);
      SV.kr.pm.dispose();
      SV.kr.as.material.dispose();
    }
    SV = null;
    svU.value.z = 0;
    flash = 0;
    $('boss').hidden = true;
    $('boss').className = '';
  },
  goal: () =>
    ({
      savas: `Cepheyi tut ${Math.floor(Math.max(0, SVK.sure - SV.st) / 60)}:${String(Math.floor(Math.max(0, SVK.sure - SV.st) % 60)).padStart(2, '0')}`,
      goz: svKolN() ? `Kollarını kopar, kalan ${svKolN()}` : 'Çatlak gözü vur',
      zafer: `Kaçan dev ${foes.filter(f => f.dev && alive(f)).length}`,
    })[SV.ph] || '',
  result: () =>
    (SV.yil > 2
      ? 'Kızıl Göz öldü ama Kral geldi. Şehir havaya uçtu. '
      : SV.yil > 1
        ? 'Kızıl Göz’ü yendin. '
        : SV.yil
          ? 'Kızıl Göz’e yenildin. '
          : 'Robotlar cepheyi yardı. ') + `${SV.ol} robot, ${SV.devOl} dev devirdin.`,
  hurt: 0.24,
  reload: 1.6,
};
