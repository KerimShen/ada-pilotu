/* Deniz filosu. Kontrol gemisi, uçak gemisi, helikopter gemisi ve 20 savaş gemisi. */
let M3 =
  null; /* v gemiler, car uçak gemisi, hel helikopter gemisi, a rota açısı, q ilk kalkışlar, lt ve ht kalkış sayaçları */
const FLEET = [
  ['carrier', 0, 0],
  ['cmd', 0, -235],
  ['helg', 0, 210],
  ...[
    [-120, -150],
    [120, -150],
  ].map(a => ['cru', ...a]),
  ...[
    [-235, 0],
    [235, 0],
    [-150, 260],
    [150, 260],
  ].map(a => ['dest', ...a]),
  ...[
    [-215, -280],
    [215, -280],
  ].map(a => ['rok', ...a]),
  ...[
    [0, -430],
    [-330, 170],
    [330, 170],
    [0, 350],
  ].map(a => ['frig', ...a]),
  ...[
    [-95, -400],
    [95, -400],
    [-410, -60],
    [410, -60],
  ].map(a => ['boat', ...a]),
  ...[
    [-330, -170],
    [330, -170],
    [-110, 430],
    [110, 430],
  ].map(a => ['torp', ...a]),
];
const missionThree = () => {
  S.alert = false;
  const v = FLEET.map(([t, ox, oz]) => {
    const o = Object.assign(mkShip(t, 0, 0), { ox, oz, main: TY[t].main });
    if (o.main) o.msgT = 2.4;
    return o;
  });
  M3 = { v, car: v[0], hel: v[2], a: 0.55, q: 4, lt: 1.2, ht: 9, hn: 0 };
  navyMove(1 / 30);
  say('Hedef: kontrol gemisi ve uçak gemisi', 3.2);
};
const navyMove = dt => {
  M3.a += dt * 0.017;
  const a = M3.a,
    cx = 480 * Math.cos(a),
    cz = -2550 + 480 * Math.sin(a),
    yaw = Math.atan2(Math.sin(a), -Math.cos(a)),
    s = Math.sin(yaw),
    c = Math.cos(yaw);
  for (const o of M3.v) {
    if (o.hp <= 0) continue;
    const x = cx + c * o.ox + s * o.oz,
      z = cz - s * o.ox + c * o.oz;
    if (o.p.x || o.p.z) o.vel.set((x - o.p.x) / dt, 0, (z - o.p.z) / dt);
    o.v = o.vel.length();
    o.yaw = yaw;
    o.p.set(x, TY[o.t].y, z);
    shipPose(o);
  }
};
const navyStep = dt => {
  navyMove(dt);
  if (!S.alert && S.p.distanceTo(M3.car.p) < 1150) {
    S.alert = true;
    for (let q = 0; q < 4; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
  }
  /* önce 4 uçak, sonra düzenli aralıklarla birer tane */
  if (alive(M3.car) && !S.dead && (M3.lt -= dt) <= 0) {
    if (M3.q > 0) {
      M3.q--;
      M3.lt = M3.q ? 1.3 : 26;
      launchJet(M3.car);
      if (M3.q === 3) say('Uçak gemisi 4 savaş uçağı kaldırıyor', 2);
    } else if (foes.filter(alive).length < 5) {
      M3.lt = 26;
      launchJet(M3.car);
      say('Uçak gemisi yeni bir uçak kaldırdı', 1.8);
    } else M3.lt = 4;
  }
  if (S.alert && alive(M3.hel) && !S.dead && (M3.ht -= dt) <= 0) {
    M3.ht = 5;
    if (foes.filter(f => f.heli && alive(f)).length < 2) {
      deckHeli(M3.hel, M3.hn++);
      M3.ht = M3.hn < 2 ? 3 : 32;
      say('Helikopter gemisinden helikopter kalkıyor', 1.8);
    }
  }
  for (const o of M3.v)
    if (o.hp > 0) shipGuns(o, dt);
    else sinkStep(o, dt, o.p.distanceTo(S.p));
  starStep(dt);
};
MIS.m3 = {
  n: 'Deniz filosu',
  first: 150000,
  again: 50000,
  third: 150000,
  g: [
    '1 yıldız: komutanların bulunduğu kontrol gemisini batır',
    '1 yıldız: uçak gemisini batır',
    '1 yıldız: filodaki 23 geminin hepsini batır',
  ],
  h: 'Zor görev, bol aksiyon. Açık denizdeki filo:',
  e: [
    '1 kontrol gemisi, 1 uçak gemisi',
    '1 helikopter gemisi, 2 kruvazör, 2 roket gemisi',
    '4 muhrip, 4 firkateyn, 4 torpidobot, 4 hücumbot',
    'Uçaklar ve helikopterler gemileri batırana kadar kalkmaya devam eder',
  ],
  kart: ['cmd', 'carrier', 'helg', 'cru', 'rok', 'dest', 'frig', 'torp', 'boat', 'ucak', 'heli'],
  start: missionThree,
  step: navyStep,
  left: () => M3.v.filter(alive).length,
  clear: () => {
    M3 = null;
  },
  goal: () => `Gemi ${enemyLeft()}, uçak ${foes.filter(alive).length}`,
  result: () => `${S.hits} gemi batırdın, ${S.kills} uçak düşürdün.`,
  mainAcc: 'ana gemiyi',
  rest: 'gemileri batır',
  hurt: 0.3,
  reload: 1.7,
  foeMis: true,
  /* filonun yolu açık deniz olsun */
  world: { off: (i, j) => Math.abs(i) < 3 && j < 0 && j > -7 },
};
