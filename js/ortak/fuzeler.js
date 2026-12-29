/* Füze çeşitleri. Uçakta iki yuva var; uçuşta küçük düğme (C tuşu) ile değişir. */
/* mc şarjör, rel dolum sn, md hasar, ms hız, mt dönüş (0 güdümsüz), blast patlama yarıçapı, range kilit menzili, l ömür sn,
   salvo art arda atış, multi ayrı hedeflere aynı anda, only yalnız bu hedeflere kilitlenir, skim yüzeye yakın uçar,
   ship gemiye hasar çarpanı, emp susturma süresi, big dev patlama, s model boyu, lk kilit süresi çarpanı,
   prox hedefe bu kadar yaklaşınca patlar, zin kaç hedefe daha sıçrar, zinR sıçrama uzaklığı,
   laz dolu şarjın sn olarak süresi (md saniyedeki hasar, rel tam dolum, bkz. lazer.js) */
const airDef = o =>
  o.t === 'aa' || o.t === 'sam' || o.t === 'radar' || o.t === 'krad' || o.t === 'ksam' || !!(TY[o.t] && TY[o.t].sam);
const FUZ = [
  { id: 'std', cost: 0, n: 'Standart füze', a: 'Füze', d: 'Uçağın kendi füzesi. Her hedefe uygun.' },
  {
    id: 'roket',
    cost: 30000,
    n: 'Roket yağmuru',
    a: 'Roket',
    d: 'Tek basışta 8 güdümsüz roket. Askerlere ve araçlara karşı.',
    ...{ mc: 3, rel: 7, md: 45, ms: 235, mt: 0, blast: 17, range: 600, l: 4, salvo: 8, s: 0.9 },
  },
  {
    id: 'suru',
    cost: 60000,
    n: 'Sürü füzesi',
    a: 'Sürü',
    d: '4 küçük füze birden çıkar, her biri ayrı hedefe gider.',
    ...{ mc: 3, rel: 8, md: 55, ms: 195, mt: 3.4, blast: 13, range: 800, l: 5.5, multi: 4, s: 0.9, lk: 0.5 },
  },
  {
    id: 'zirh',
    cost: 80000,
    n: 'Zırh delici',
    a: 'Zırh',
    d: 'Yavaş uçar, tek hedefe çok ağır hasar verir. Tank ve boss için.',
    ...{ mc: 2, rel: 10, md: 420, ms: 140, mt: 1.7, blast: 12, range: 750, l: 7, s: 1.8, lk: 1.3 },
  },
  {
    id: 'zincir',
    cost: 180000,
    n: 'Zincir şimşek',
    a: 'Şimşek',
    d: 'Vurduğu hedeften yakındaki 5 hedefe daha sıçrar. Kalabalığa karşı. Binalara zarar vermez.',
    ...{ mc: 3, rel: 9, md: 85, ms: 215, mt: 3, blast: 14, range: 800, l: 6, zin: 5, zinR: 95, s: 1.2 },
  },
  {
    id: 'sarap',
    cost: 150000,
    n: 'Şarapnel füzesi',
    a: 'Şarapnel',
    d: 'Hedefe yaklaşınca havada patlar, çok geniş alana saçılır. Sürülere karşı. Tek hedefe zayıf.',
    ...{ mc: 3, rel: 9, md: 40, ms: 230, mt: 1.6, blast: 38, range: 800, l: 5, prox: 12, s: 1.3 },
  },
  {
    id: 'radar',
    cost: 90000,
    n: 'Radar avcısı',
    a: 'Radar',
    d: 'Çok uzaktan uçaksavar, füze rampası ve radarı bulur.',
    ...{ mc: 3, rel: 8, md: 180, ms: 260, mt: 2.6, blast: 16, range: 1500, l: 9, only: airDef, s: 1.4 },
  },
  {
    id: 'lazer',
    cost: 130000,
    n: 'Lazer ışını',
    a: 'Lazer',
    d: 'Basılı tut: şarjı bitene kadar ışın saçar. Kilitlenmez, nişanı sen tutarsın. Gelen füzeleri de keser.',
    ...{ mc: 1, rel: 34, md: 95, mt: 0, range: 700, laz: 4 },
  },
  {
    id: 'gemi',
    cost: 120000,
    n: 'Gemisavar',
    a: 'Gemi',
    d: 'Suyun hemen üstünden gider, gemilere iki kat hasar verir.',
    ...{
      mc: 3,
      rel: 9,
      md: 210,
      ms: 175,
      mt: 2,
      blast: 16,
      range: 1300,
      l: 10,
      skim: true,
      ship: 2,
      s: 1.8,
      only: o => !o.air,
    },
  },
  {
    id: 'emp',
    cost: 150000,
    n: 'EMP füzesi',
    a: 'EMP',
    d: 'Az hasar verir ama çevredeki düşmanları 6 saniye susturur.',
    ...{ mc: 2, rel: 14, md: 25, ms: 190, mt: 2.4, blast: 20, range: 800, l: 6, emp: 6, empR: 150, s: 1.4 },
  },
  {
    id: 'seyir',
    cost: 250000,
    n: 'Seyir füzesi',
    a: 'Seyir',
    d: 'Tek atımlık dev patlama. Uzaktan at, yakınsan sen de hasar alırsın.',
    ...{ mc: 1, rel: 45, md: 650, ms: 165, mt: 1.4, blast: 20, range: 1500, l: 12, big: 0.62, s: 2.4 },
  },
];
const fuz = id => FUZ.find(f => f.id === id && own.has(id));
let slots = [fuz(store.get('fz1')) || FUZ[0], fuz(store.get('fz2')) || null];
/* q yuvasındaki füzenin değerleri; standart füze uçağa göre değişir */
const wp = (q = S.sl) => {
  const f = slots[q] || FUZ[0];
  return f !== FUZ[0]
    ? sevFuze(f)
    : { ...f, mc: J.mc, rel: J.rel, md: J.md, ms: J.ms, mt: J.mt, blast: J.blast, range: J.range, l: 5.5 };
};
const misFill = () => {
  S.mis = wp().mc;
  S.mis2 = slots[1] ? wp(1 - S.sl).mc : 0;
  S.le = 1;
};
/* aktif yuva S.mis ve S.mr, bekleyen yuva S.mis2 ve S.mr2 */
const swapMis = () => {
  if (S.mode !== 'fly' || paused || S.dead || S.film || !slots[1]) return;
  S.sl = 1 - S.sl;
  [S.mis, S.mis2] = [S.mis2, S.mis];
  [S.mr, S.mr2] = [S.mr2, S.mr];
  S.lt = 0;
  tone(720, 0.08, 0, 'square', 0.05);
  say(wp().n, 0.8);
};
/* q yuvasına tak; aynı füze iki yuvada olamaz */
const equip = (q, f) => {
  if (slots[q] === f) {
    if (q) slots[1] = null;
  } else if (slots[1 - q] === f) {
    slots = [slots[1], slots[0]];
    if (!slots[0]) slots[0] = FUZ[0];
    if (slots[0] === slots[1]) slots[1] = null;
  } else slots[q] = f;
  store.set('fz1', slots[0].id);
  store.set('fz2', slots[1] ? slots[1].id : '');
};
/* EMP: vurulan hedefler bir süre ateş edemez (bkz. shoot ve launch) */
let stuns = [];
const empAt = (p, w) => {
  for (const o of targets()) if (gap(p, o) < w.empR) stuns.push({ o, t: w.emp });
  for (const m of men)
    if (m.st !== 'dead' && Math.hypot(m.x - p.x, m.z - p.z) < w.empR) stuns.push({ o: m, t: w.emp, man: true });
  for (let q = 0; q < 70; q++) {
    const a = q * 0.0898;
    puff(p.x, p.y, p.z, q % 2 ? 0x8fe3ff : 0xffffff, 6, 0.9, Math.cos(a) * w.empR, R1(24), Math.sin(a) * w.empR, 4, 0);
  }
  tone(90, 0.7, 0, 'sawtooth', 0.12);
  tone(1900, 0.3, 0, 'square', 0.05);
  say('Düşmanlar sustu', 1.2);
};
const stunStep = dt => {
  for (const s of stuns) {
    s.t -= dt;
    if (Math.random() < dt * 5) {
      const p = s.man ? s.o : s.o.p;
      puff(p.x + R1(8), p.y + 3 + R1(5), p.z + R1(8), 0x8fe3ff, 2.4, 0.3, R1(10), 6, R1(10));
    }
  }
  stuns = stuns.filter(s => s.t > 0 && (s.man ? s.o.st !== 'dead' : alive(s.o)));
};
const jam = p => stuns.some(s => (s.man ? Math.hypot(s.o.x - p.x, s.o.y - p.y, s.o.z - p.z) < 6 : gap(p, s.o) < 16));
