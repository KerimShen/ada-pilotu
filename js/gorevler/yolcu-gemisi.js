/* Yolcu Gemisi: sivil gemiyi 5 dalga boyunca koru. */
let MY = null; /* w dalga, won biten, brk ara, L yolcu gemisi, a rota açısı */
const YOL = [
  null,
  { say: 'Dalga 1: hücumbotlar geliyor', g: [['boat', 'boat', 'torp', 'boat', 'boat']] },
  {
    say: 'Dalga 2: bombalı botlara dikkat!',
    g: [
      ['frig', 'torp', 'frig'],
      ['kami', 'kami', 'kami'],
    ],
  },
  {
    say: 'Dalga 3: muhripler ve uçaklar',
    g: [
      ['dest', 'torp', 'dest'],
      ['torp', 'boat', 'boat'],
    ],
    jet: 2,
  },
  {
    say: 'Dalga 4: roket gemileri ve helikopterler',
    g: [
      ['rok', 'frig', 'rok'],
      ['kami', 'kami', 'kami', 'kami'],
    ],
    hel: 2,
  },
  {
    say: 'Son dalga: kruvazör geliyor!',
    g: [
      ['cru', 'dest', 'dest'],
      ['torp', 'torp', 'torp'],
      ['kami', 'kami'],
    ],
    jet: 2,
  },
];
const yolMove = dt => {
  const o = MY.L;
  if (!alive(o)) return;
  MY.a += dt * 0.016;
  const x = 420 * Math.cos(MY.a),
    z = -1500 + 420 * Math.sin(MY.a);
  if (dt) o.vel.set((x - o.p.x) / dt, 0, (z - o.p.z) / dt);
  o.p.set(x, 9, z);
  o.yaw = Math.atan2(Math.sin(MY.a), -Math.cos(MY.a));
  o.m.position.set(x, Math.sin(S.t * 0.6) * 0.3, z);
  o.m.rotation.set(0, o.yaw, Math.sin(S.t * 0.5) * 0.008);
  if (o.hp < o.mh * 0.6 && (o.sm = (o.sm || 0) - dt) <= 0) {
    o.sm = 0.16;
    onDeck(o, R1(120), 24, t3);
    puff(t3.x, t3.y, t3.z, Math.random() < 0.25 ? 0xff8a2a : 0x4a4548, 7, 2.6, 3, 11, R1(3), 6, 0, 0.6);
  }
};
const yolNext = w => {
  const W = YOL[w],
    a = Math.random() * 6.283;
  W.g.forEach((l, i) => seaSpawn(l, MY.L.p, 860 + i * 130, a + (i * 6.283) / W.g.length));
  for (let q = 0; q < (W.jet || 0); q++) addFoe(MY.L.p.x + R1(400), MY.L.p.z - 1300 - q * 90, Math.PI, false);
  for (let q = 0; q < (W.hel || 0); q++) {
    addHeli(MY.L.p.x + (q ? 800 : -800), MY.L.p.z - 500, q);
    const f = foes[foes.length - 1];
    f.p.y = 90;
    f.st = 'go';
    f.prey = MY.L;
  }
  S.alert = true;
  say(W.say, 2.8);
  kartGoster([...W.g.flat(), W.jet && 'ucak', W.hel && 'heli']);
};
const yolStep = dt => {
  const o = MY.L;
  yolMove(dt);
  seaStep(dt, alive(o) ? o : null);
  dostBar('Yolcu gemisi', o.hp / o.mh);
  if (!alive(o)) {
    sinkStep(o, dt, o.p.distanceTo(S.p));
    return endSoon(MY, dt, 5);
  }
  if (!MY.w && (MY.t -= dt) <= 0) {
    MY.w = 1;
    yolNext(1);
  }
  const w0 = MY.won;
  waveStep(MY, 5, dt, enemyLeft(), yolNext);
  if (MY.won > w0) o.hp = Math.min(o.mh, o.hp + o.mh * 0.08);
  if (MY.won === 5) mission.over = true;
  if (MY.won === 5 && S.stars < 3 && MIS.koruma.count() < 3) endSoon(MY, dt, 7);
  starStep(dt);
};
MIS.koruma = {
  n: 'Yolcu Gemisi',
  first: 120000,
  again: 40000,
  third: 120000,
  g: [
    '1. yıldız: 3 dalgaya dayan',
    '2. yıldız: 5 dalganın hepsini püskürt',
    '3. yıldız: gemiyi en az %50 canla kurtar',
  ],
  h: 'Sivil yolcu gemisini 5 dalga boyunca koru:',
  e: [
    'Hücumbot, firkateyn, muhrip, roket gemisi, kruvazör',
    'Torpidobotlar: torpidoyu suda vurabilirsin',
    'Bombalı botlar gemiye çarpmadan durdur',
    'Dikkat: senin yanlış atışların ve bombaların da gemiye zarar verir',
    'Gemi batarsa görev biter',
  ],
  kart: ['yolcu', 'boat', 'torp', 'kami', 'frig', 'dest', 'rok', 'cru', 'ucak', 'heli'],
  kn: 3,
  whole: true,
  start: () => {
    const m = new T.Mesh(lineG, matF),
      wk = new T.Mesh(wakeG, wakeM);
    m.rotation.order = 'YXZ';
    wk.scale.set(27, 1, 208);
    wk.position.y = 0.45;
    m.add(wk);
    scene.add(m);
    mission.over = false;
    MY = { w: 0, won: 0, brk: 0, a: 1.1, t: 5 };
    MY.L = mkAlly({
      n: 'Yolcu gemisi',
      m,
      wk,
      p: V(),
      hp: 2600,
      r: 17,
      L: 104,
      ship: true,
      big: true,
      top: 40,
      k: 2.2,
      onDie: o => {
        sinkShip(o);
        nuke(V(o.p.x, 6, o.p.z), 0.5);
        say('Yolcu gemisi battı!', 3.5);
      },
    });
    yolMove(1 / 30);
    say('Yolcu gemisini koru!', 3);
  },
  step: yolStep,
  savun: { q: () => MY, kim: 'Yolcu gemisini', max: 2600, can: () => MY.L.hp },
  left: () => shipsLeft() + troops(),
  count: () => (MY.won >= 5 ? (MY.L.hp >= MY.L.mh * 0.5 ? 3 : 2) : MY.won >= 3 ? 1 : 0),
  starTxt: n => ['', '1 yıldız! İki dalga kaldı', '2 yıldız! Gemi kurtuldu', '3 yıldız! Bütün yolcular güvende'][n],
  clear: () => {
    MY = null;
    $('boss').hidden = true;
  },
  goal: () => (MY.w ? `Dalga ${MY.w}/5, düşman ${enemyLeft()}` : 'Gemiye yaklaş'),
  result: () =>
    (!alive(MY.L)
      ? 'Yolcu gemisi battı. '
      : MY.won === 5
        ? 'Yolcu gemisi kurtuldu. '
        : `${MY.won} dalga püskürttün. `) +
    `${S.hits} hedef, ${S.kills} hava aracı vurdun.` +
    benYaz(MY, MY.L.mh),
  hurt: 0.3,
  reload: 1.8,
  foeMis: true,
  world: { off: (i, j) => Math.abs(i) < 3 && j < 0 && j > -5 },
};
