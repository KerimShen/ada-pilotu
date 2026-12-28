/* Düşman uçakları, düşman üssü ve dalgalar. */
/* hedef türleri; görev dosyaları kendi türlerini Object.assign ile ekler */
const TY = {
  hangar: {
    n: 'Hangar',
    hp: 130,
    r: 15,
    pt: 100,
    k: 1.6,
    g: merge([
      [cyl(11, 11, 28, 14), 0x6a6660, M(0, 0, 0, Math.PI / 2)],
      [box(15, 8, 0.6), DARK, M(0, 4, 14.2)],
      [box(15, 8, 0.6), DARK, M(0, 4, -14.2)],
      [cyl(11.3, 11.3, 3, 14), 0x8c1d2f, M(0, 0, 0, Math.PI / 2)],
    ]),
  },
  fuel: {
    n: 'Yakıt deposu',
    hp: 70,
    r: 12,
    pt: 100,
    k: 2.6,
    g: merge(
      [
        [-7, 0],
        [6, -6],
        [5, 8],
      ].flatMap(([x, z]) => [
        [cyl(5.5, 5.5, 9, 16), 0xe6dfd0, M(x, 4.5, z)],
        [cyl(5.6, 5.6, 1.4, 16), 0xb3152e, M(x, 6.5, z)],
        [ball(5.4, 16, 6), 0xd0c8b8, M(x, 9, z, 0, 0, 0, 1, 0.25, 1)],
      ]),
    ),
  },
  radar: {
    n: 'Radar',
    hp: 70,
    r: 10,
    pt: 120,
    k: 1.2,
    g: merge([
      [box(9, 6, 9), 0x7b776f, M(0, 3)],
      [cyl(0.8, 1, 6, 8), DARK, M(0, 8)],
      [new T.SphereGeometry(6, 16, 6, 0, 6.283, 0, 1.1), 0xe6dfd0, M(0, 8, 4.5, -1.9)],
      [cyl(0.2, 0.2, 5, 5), 0xb3152e, M(0, 12.5, -3.5, -1.1)],
    ]),
  },
  hq: {
    n: 'Karargâh',
    hp: 240,
    r: 16,
    pt: 200,
    k: 2.2,
    g: merge([
      [box(26, 8, 18), 0x827c70, M(0, 4)],
      [box(16, 6, 12), 0x9a9385, M(0, 11)],
      [box(16.4, 1.6, 12.4), 0x2c4a5a, M(0, 11.5)],
      [box(26.4, 1.2, 18.4), 0x8c1d2f, M(0, 7.8)],
      [cyl(0.2, 0.2, 12, 5), DARK, M(6, 20)],
      [box(5, 3, 0.2), 0xb3152e, M(8.6, 24.4)],
    ]),
  },
  aa: {
    n: 'Uçaksavar',
    hp: 60,
    r: 9,
    pt: 80,
    k: 1,
    g: merge([
      [cyl(6, 7, 2.6, 8), 0x9b8b66, M(0, 1.3)],
      [box(4.5, 3.4, 4.5), 0x4c5243, M(0, 4)],
      ...[-1.2, 1.2].map(x => [cyl(0.35, 0.35, 9, 6), DARK, M(x, 8, 2.5, 0.6)]),
    ]),
  },
  sam: {
    n: 'Füze rampası',
    hp: 80,
    r: 10,
    pt: 120,
    k: 1.6,
    g: merge([
      [box(6, 3, 12), 0x4c5243, M(0, 2)],
      [box(6.4, 1.6, 12.4), DARK, M(0, 0.8)],
      ...[-2, 0, 2].flatMap(x => [
        [cyl(0.7, 0.7, 10, 8), 0xe6dfd0, M(x, 6.5, 0, 0.6)],
        [new T.ConeGeometry(0.7, 2, 8), 0xb3152e, M(x, 11.4, 3.4, 0.6)],
      ]),
    ]),
  },
};

const ruinG = merge([
  [cyl(11, 12, 0.7, 12), 0x2b2724, M(0, 0.4)],
  [box(5, 4, 4), 0x3a3430, M(-3, 1.5, 2, 0.3, 0.5, 0.2)],
  [box(4, 3, 6), 0x453c36, M(4, 1.2, -2, 0.2, 1.1, 0.3)],
  [box(2, 6, 2), 0x2b2724, M(1, 2, 4, 0.4, 0, 0.5)],
]);
const POS = {
  hangar: [
    [64, 42],
    [64, -20],
  ],
  fuel: [
    [-62, 64],
    [-84, -60],
  ],
  radar: [[-58, -140]],
  hq: [[78, -100]],
  aa: [
    [-42, 150],
    [44, 130],
    [46, -170],
    [-110, 10],
    [120, 20],
  ],
  sam: [
    [-66, 0],
    [110, -45],
  ],
};
const clearFoes = () => {
  foes.forEach(f => scene.remove(f.m));
  tgs.forEach(t => scene.remove(t.m));
  allies.forEach(a => scene.remove(a.m));
  allies = [];
  missiles.forEach(m => scene.remove(m.m));
  bombs.forEach(b => scene.remove(b.m, b.ps || b.m));
  nukes.forEach(n => scene.remove(n.g));
  bombs = [];
  atesSil();
  nukes = [];
  men = [];
  foes = [];
  tgs = [];
  missiles = [];
  shots = [];
  flares = [];
  S.tg = null;
  S.salvo = null;
  lazSil();
  stuns = [];
};
const addFoe = (x, z, yaw, ace) => {
  const m = new T.Mesh(ace ? aceG : foeG, phong);
  m.rotation.order = 'YXZ';
  m.scale.setScalar(1.25);
  scene.add(m);
  const w = S.wave;
  foes.push({
    air: true,
    n: ace ? 'As pilot' : 'Düşman uçağı',
    ace,
    m,
    p: V(x, Math.max(120 + R1(60), ground(x, z) + 70), z),
    yaw,
    pit: 0,
    bank: 0,
    v: 60,
    max: ace ? 76 : 58 + Math.min(14, w * 2),
    turn: ace ? 0.92 : 0.62 + Math.min(0.2, w * 0.03),
    hp: ace ? 170 : 60 + w * 4,
    mh: ace ? 170 : 60 + w * 4,
    r: 7,
    pt: ace ? 300 : 100,
    st: 'go',
    tm: 0,
    side: Math.random() < 0.5 ? 1 : -1,
    gt: 1 + Math.random(),
    bn: 0,
    mt: 7 + Math.random() * 7,
  });
};
let baseC = [0, 0],
  bombs = [],
  nukes = [],
  men = [];
/* zemine tek hedef koy */
const addTg = (t, x, z) => {
  const D = TY[t],
    m = new T.Mesh(D.g, matF);
  m.position.set(x, 5, z);
  scene.add(m);
  const o = {
    t,
    n: D.n,
    m,
    p: V(x, D.y || 11, z),
    main: D.main,
    onDie: D.onDie,
    r: D.r,
    hp: D.hp,
    mh: D.hp,
    pt: D.pt,
    k: D.k,
    gt: Math.random() * 2,
    bn: 0,
    mt: 4 + Math.random() * 4,
    v: 0,
    yaw: 0,
    pit: 0,
    sm: 0,
  };
  tgs.push(o);
  return o;
};
/* lay: yerleşim, cnt: hangi hedeften kaç tane. Verilmezse üs vurma modunun üssü kurulur */
const newBase = (lay, cnt) => {
  const k = S.wave,
    old = baseC;
  let i, j;
  if (k === 1) {
    i = 0;
    j = -2;
  } else
    do {
      const a = Math.random() * 6.283;
      i = old[0] + Math.round(Math.cos(a) * 2);
      j = old[1] + Math.round(Math.sin(a) * 2);
    } while ((!i && !j) || (i === old[0] && j === old[1]));
  baseC = [i, j];
  const key = i + ',' + j;
  tgs.forEach(t => scene.remove(t.m));
  tgs = [];
  bases.add(key);
  cells.delete(key);
  const o = live.get(key);
  if (o) {
    drop(o.g);
    live.delete(key);
  }
  const c = info(i, j);
  if (Math.abs(i - Math.round(S.p.x / CELL)) < 4 && Math.abs(j - Math.round(S.p.z / CELL)) < 4)
    live.set(key, { c, g: build(c) });
  if (!cnt) cnt = { hangar: 2, fuel: 2, radar: 1, hq: 1, aa: Math.min(5, 1 + k), sam: k >= 4 ? 2 : 1 };
  for (const t in cnt)
    for (let q = 0; q < cnt[t]; q++) {
      const [x, z] = (lay || POS)[t][q];
      addTg(t, c.x + x, c.z + z);
    }
  if (!lay) for (let q = 0; q < Math.min(3, k - 1); q++) addFoe(c.x + q * 90 - 90, c.z - 120, Math.PI, false);
  return c;
};
const nextWave = () => {
  S.wave++;
  if (isM()) {
    S.wait = 0;
    mission.start();
    return;
  }
  S.wait = 0;
  S.hp = Math.min(J.hp, S.hp + J.hp * (S.wave > 1 ? 0.35 : 0));
  if (S.kind === 'air') {
    const n = Math.min(5, 1 + Math.ceil(S.wave * 0.75)),
      a = S.yaw + R1(0.6);
    for (let q = 0; q < n; q++) {
      const o = (q - (n - 1) / 2) * 110;
      addFoe(
        S.p.x - Math.sin(a) * (800 + q * 40) + Math.cos(a) * o,
        S.p.z - Math.cos(a) * (800 + q * 40) - Math.sin(a) * o,
        a + Math.PI,
        S.wave % 3 === 0 && q === 0,
      );
    }
    say(`Dalga ${S.wave}: ${n} düşman uçağı`, 2.4);
  } else {
    newBase();
    say(S.wave === 1 ? 'Hedef: düşman üssü, tam karşında' : `Üs ${S.wave}: haritadaki kırmızı noktalara uç`, 3);
  }
};
