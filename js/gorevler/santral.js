/* Santral baskını. İki nükleer santral, kışlalar, uçaksavarlar ve 3 helikopter. */
let M1 = null; /* c üs, rt kışladan çıkış sayacı, left kışlada kalan asker */
const plantDie = o => {
  o.m.geometry = ruinG;
  o.m.scale.set(2.6, 1.6, 2.6);
  nukeMain(o, 1, 'Santral', 'santral');
};
Object.assign(TY, {
  bar: {
    n: 'Kışla',
    hp: 150,
    r: 14,
    pt: 100,
    k: 1.5,
    g: merge([
      [box(16, 7, 26), 0x7d7a5c, M(0, 3.5)],
      [box(17, 0.8, 27), 0x4c5243, M(0, 7.2)],
      [box(11, 1.6, 24), 0x4c5243, M(0, 8.2)],
      [box(5, 5, 0.5), DARK, M(0, 2.5, 13.1)],
      [box(0.5, 2, 20), 0x2c4a5a, M(8, 4.5)],
      [box(0.5, 2, 20), 0x2c4a5a, M(-8, 4.5)],
      [cyl(0.15, 0.15, 9, 5), DARK, M(6, 11, 10)],
      [box(4, 2.4, 0.15), 0xb3152e, M(8, 14, 10)],
    ]),
  },
  plant: {
    n: 'Nükleer santral',
    hp: 420,
    r: 27,
    pt: 600,
    k: 2.4,
    y: 20,
    main: true,
    onDie: plantDie,
    g: merge([
      [box(74, 0.6, 60), 0x8d8a82, M(0, 0.3)],
      ...[
        [-20, -10],
        [8, -14],
      ].flatMap(([x, z]) => [
        [
          new T.LatheGeometry(
            [
              [14, 0],
              [11.5, 9],
              [9.3, 19],
              [8.7, 26],
              [9.4, 33],
              [8.4, 33],
              [7.8, 26],
            ].map(p => new T.Vector2(p[0], p[1])),
            22,
          ),
          0xe8e2d6,
          M(x, 0.5, z),
        ],
        [cyl(9.55, 9.35, 2.4, 22, 1), 0xb3152e, M(x, 31, z)],
      ]),
      [cyl(9, 9, 12, 20), 0xcfc8ba, M(-10, 6, 15)],
      [ball(9, 18, 8), 0xf1ece0, M(-10, 12, 15, 0, 0, 0, 1, 0.8, 1)],
      [cyl(9.1, 9.1, 1.4, 20), 0xffc53d, M(-10, 10, 15)],
      [box(24, 9, 16), 0xb9b2a4, M(16, 4.5, 14)],
      [box(24.4, 1.6, 16.4), 0x2c4a5a, M(16, 6.4, 14)],
      [cyl(1, 1.3, 30, 10), 0xe8e2d6, M(31, 15, -4)],
      [cyl(1.15, 1.15, 3, 10), 0xb3152e, M(31, 26, -4)],
    ]),
  },
});
const MPOS = {
    plant: [
      [-118, -70],
      [128, 40],
    ],
    bar: [
      [-60, 62],
      [64, -72],
    ],
    aa: [
      [-42, 150],
      [48, -150],
      [-165, 30],
      [176, -40],
      [-62, -165],
    ],
    sam: [[-95, 130]],
    fuel: [[104, -125]],
    radar: [[-52, -10]],
    hq: [[78, 118]],
  },
  PADS = [
    [52, 176],
    [94, 166],
    [128, 138],
  ];
const missionOne = () => {
  const c = newBase(MPOS, { plant: 2, bar: 2, aa: 5, sam: 1, fuel: 1, radar: 1, hq: 1 });
  M1 = { c, rt: [0, 2], left: [14, 14] };
  S.alert = false;
  PADS.forEach(([x, z], i) => addHeli(c.x + x, c.z + z, i));
  say('Ana hedef: iki nükleer santrali yok et', 3.4);
};
const missionStep = dt => {
  const c = M1.c,
    d = Math.hypot(S.p.x - c.x, S.p.z - c.z);
  if (!S.alert && d < 950) {
    S.alert = true;
    say('Alarm! Askerler dışarı çıkıyor', 2.2);
    for (let q = 0; q < 6; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
  }
  for (const o of tgs)
    if (o.main && alive(o) && d < 1700 && (o.st = (o.st || 0) - dt) <= 0) {
      o.st = 0.3;
      for (const [x, z] of [
        [-20, -10],
        [8, -14],
      ])
        puff(o.p.x + x + R1(5), 39, o.p.z + z + R1(5), 0xfff3e6, 13, 3.2, 3, 10, 1, 5, 0, 0.42);
    }
  if (S.alert)
    tgs
      .filter(o => o.t === 'bar')
      .forEach((o, i) => {
        if (!alive(o) || !M1.left[i]) return;
        if ((M1.rt[i] -= dt) <= 0) {
          M1.left[i]--;
          M1.rt[i] = M1.left[i] > 5 ? 0.35 : 4;
          addMan(o.p.x + R1(3), o.p.z + 14, i ? 20 : -20);
        }
      });
  starStep(dt);
};
/* 3. yıldız: askerler (kışladakiler dahil), helikopterler, uçaksavarlar ve füze rampası */
const baseLeft = () => {
  if (!M1) return 0;
  let n = troops(),
    i = 0;
  for (const o of tgs) {
    if (o.t === 'bar') {
      if (alive(o)) n += M1.left[i];
      i++;
    } else if ((o.t === 'aa' || o.t === 'sam') && alive(o)) n++;
  }
  return n;
};
MIS.m1 = {
  n: 'Santral baskını',
  first: 50000,
  again: 20000,
  third: 50000,
  g: [
    '1. yıldız: bir nükleer santrali patlat',
    '2. yıldız: diğer santrali de patlat',
    '3. yıldız: tüm askerleri, helikopterleri ve savunma silahlarını yen',
  ],
  h: 'Üsse karşı koyacaklar:',
  e: [
    '5 uçaksavar ve 1 füze rampası',
    'Tüfekli ve roketli askerler',
    'Havalanan 3 savaş helikopteri',
    'Patlayan santralden uzaklaş, şok dalgası can götürür',
  ],
  kart: ['santral', 'heli', 'sam', 'roketci', 'asker', 'aa'],
  start: missionOne,
  step: missionStep,
  left: baseLeft,
  clear: () => {
    M1 = null;
  },
  goal: () => mainGoal('Santral'),
  result: troopResult,
  mainAcc: 'santrali',
  hurt: 0.34,
  reload: 1,
  aaDmg: 2,
  /* askerler üssün ortasındaki pistte durmasın */
  manTurn: m => {
    if (Math.abs(m.tx - M1.c.x) < 14) m.tx += 30;
  },
};
