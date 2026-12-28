/* İlk Uçuş: oyunu adım adım öğreten eğitim. Bu görevde ölünmez. */
let ME = null; /* i adım, sol dönüş toplamı, hd/fly bitti mi */
const ahead = (d, side = 0) => [
  S.p.x - Math.sin(S.yaw) * d + Math.cos(S.yaw) * side,
  S.p.z - Math.cos(S.yaw) * d - Math.sin(S.yaw) * side,
];
const layRings = () => {
  wipe();
  for (let q = ME.need - S.rings, k = 0; k < q; k++) {
    const [x, z] = ahead(330 + k * 270),
      y = Math.max(ground(x, z) + 50, clamp(S.p.y, 60, 170));
    ringAt(x, y, z, S.yaw, 26);
  }
};
const layBals = () => {
  wipe();
  for (let k = 0; k < 4; k++) {
    const [x, z] = ahead(300 + k * 70, k % 2 ? 22 : -22);
    balAt(x, Math.max(ground(x, z) + 30, S.p.y), z);
  }
};
/* t yazı, s ipucu, el parlayan tuş, if koşul, init başlangıç, run her adım, ok bitti mi */
const DERS = [
  { t: 'Gaz kolunu yukarı it', s: 'Uçak hızlanmaya başlar', el: 'gas', ok: () => S.gas > 0.85 && S.v > 12 },
  {
    t: () => (inv ? 'Kolu geriye çek, havalan' : 'Kolu yukarı it, havalan'),
    s: 'Hızlanınca burnu kaldır',
    el: 'pad',
    ok: () => !S.ground && S.p.y > 45,
  },
  {
    t: 'Kolu sola ve sağa it, uçağı döndür',
    s: 'Kol yana gidince uçak o yana yatar',
    el: 'pad',
    init: () => {
      ME.turn = 0;
      ME.yaw = S.yaw;
    },
    run: () => {
      ME.turn += Math.abs(wrap(S.yaw - ME.yaw));
      ME.yaw = S.yaw;
    },
    ok: () => ME.turn > 1.1,
  },
  { t: 'Gazı azalt, yavaşla', s: 'Yavaş uçak daha rahat nişan alır', el: 'gas', ok: () => S.gas < 0.45 },
  {
    t: () => `Halkaların içinden geç: ${Math.max(0, ME.need - S.rings)} kaldı`,
    s: 'Turuncu ok sıradaki halkayı gösterir',
    init: () => {
      ME.need = S.rings + 3;
      layRings();
    },
    run: () => {
      if (!route.length && S.rings < ME.need) layRings();
    },
    ok: () => S.rings >= ME.need,
    end: () => (ME.fly = true),
  },
  {
    t: () => `Ateş tuşuna basılı tut, balon vur: ${Math.max(0, ME.need - S.pops)} kaldı`,
    s: 'Yuvarlak nişangâhı balona getir',
    el: 'fire',
    init: () => {
      ME.need = S.pops + 3;
      layBals();
    },
    run: () => {
      if (!bals.some(b => t2.copy(b.position).sub(S.p).dot(fwd) > 0)) layBals();
    },
    ok: () => S.pops >= ME.need,
  },
  {
    t: 'Füze ile bir bina vur',
    s: () => 'Kırmızı oku takip et. Hedefi ortala, ' + (wp().mt ? 'kilit turuncu olunca bas' : 'yaklaşınca bas'),
    el: 'mis',
    init: () => {
      newBase(null, { hangar: 2, fuel: 1 });
      ME.tg = true;
      ME.m0 = 0;
    },
    run: () => {
      if (missiles.some(m => m.own)) ME.m0 = 1;
    },
    ok: () => ME.m0 && S.hits > 0,
  },
  {
    t: 'Füzeyi değiştir',
    s: 'Küçük tuş ikinci füzene geçer',
    el: 'deg',
    if: () => !!slots[1],
    init: () => (ME.s0 = S.sl),
    ok: () => S.sl !== ME.s0,
  },
  {
    t: 'Üstüne füze geliyor: Tuzak at',
    s: 'Tuzak, gelen füzeyi kandırır',
    el: 'fla',
    init: () => {
      S.fla = 3;
      ME.w = 0;
    },
    run: dt => {
      if ((ME.w -= dt) > 0 || missiles.some(m => !m.own)) return;
      ME.w = 3;
      const [x, z] = ahead(520, 60);
      launch(t3.set(x, Math.max(ground(x, z) + 30, S.p.y), z), t2.copy(fwd).negate(), false, S, { ...ED, md: 0 });
    },
    ok: () => S.fla < 3,
  },
  {
    t: 'Bomba bırak',
    s: 'Turuncu daire düşeceği yeri gösterir. Vizör yukarıdan baktırır',
    el: 'bom',
    if: () => !!J.bomb,
    init: () => (ME.b0 = S.bm),
    ok: () => bombs.length > 0,
  },
  {
    t: () => `Kalan binaları yok et: ${tgs.filter(alive).length} kaldı`,
    s: 'Ateş, füze ya da bomba kullan',
    ok: () => !tgs.some(alive),
    end: () => (ME.hd = true),
  },
  {
    t: 'Eve dön, piste in',
    s: () =>
      S.ground
        ? 'Gazı kapalı tut, uçak dursun'
        : inis()
          ? S.gas < 0.35
            ? 'Kolu bırak, uçak kendi süzülüp iner'
            : 'Şimdi gazı en aşağı çek'
          : 'Turuncu oku takip et, halkalardan geç',
    el: 'gas',
    init: () => {
      ME.l0 = S.land;
      wipe();
      ringAt(0, 78, -600, Math.PI, 26);
      ringAt(0, 44, -400, Math.PI, 24);
    },
    run: () => {
      /* kaçırınca halkalar yeniden kurulsun */
      if (!route.length && S.p.z < -750) DERS[ME.i].init();
    },
    ok: () => S.land > ME.l0,
  },
];
/* pistin karşısında, ona doğru mu uçuyor */
const inis = () => S.p.z > -900 && S.p.z < 40 && Math.abs(S.p.x) < 160 && Math.cos(S.yaw) < -0.75;
const dersShow = () => {
  const d = DERS[ME.i];
  document.querySelectorAll('.isik').forEach(e => e.classList.remove('isik'));
  $('ders').hidden = !d;
  if (d && d.el) $(d.el).classList.add('isik');
};
const dersNext = () => {
  do ME.i++;
  while (DERS[ME.i] && DERS[ME.i].if && !DERS[ME.i].if());
  if (DERS[ME.i] && DERS[ME.i].init) DERS[ME.i].init();
  dersShow();
};
MIS.egitim = {
  n: 'İlk Uçuş',
  first: 25000,
  again: 5000,
  third: 25000,
  g: ['1. yıldız: uçmayı öğren, halkalardan geç', '2. yıldız: bütün hedefleri vur', '3. yıldız: piste in'],
  h: 'Oyunu öğreten kolay uçuş:',
  e: ['Her adımda kullanacağın tuş parlar', 'Çarparsan uçak yeniden havalanır', 'Düşman yok'],
  ground: true,
  start: () => {
    ME = { i: -1, need: 3 };
    S.gas = 0;
    $('app').className = 'ders';
    dersNext();
  },
  step: dt => {
    const d = DERS[ME.i];
    if (d) {
      if (d.run) d.run(dt);
      const h = `${typeof d.t === 'function' ? d.t() : d.t}<small>${typeof d.s === 'function' ? d.s() : d.s}</small>`;
      if (ME.h !== h) $('ders').innerHTML = ME.h = h;
      if (d.ok()) {
        if (d.end) d.end();
        [784, 1047].forEach((f, i) => tone(f, 0.18, i * 0.09));
        dersNext();
      }
    }
    starStep(dt);
  },
  count: () => (ME.fly ? 1 : 0) + (ME.hd ? 1 : 0) + (ME.i >= DERS.length ? 1 : 0),
  starTxt: n => ['', '1 yıldız! Uçmayı öğrendin', '2 yıldız! Şimdi piste in', '3 yıldız! Göreve hazırsın'][n],
  left: () => tgs.filter(alive).length,
  clear: () => {
    ME = null;
    $('ders').hidden = true;
    document.querySelectorAll('.isik').forEach(e => e.classList.remove('isik'));
  },
  goal: () => `Adım ${Math.min(ME.i + 1, DERS.length)}/${DERS.length}`,
  result: () => 'Eğitim uçuşu.',
  hurt: 0,
  kolay: true,
  /* son derste gaz kapalı ve kol boştaysa uçak piste süzülür */
  pilot: (sx, up) => {
    if (ME.i !== DERS.length - 1 || S.gas >= 0.35 || !inis() || Math.abs(sx) > 0.12 || Math.abs(up) > 0.12)
      return [sx, up];
    const e = wrap(Math.atan2(S.p.x, -(Math.max(120, -S.p.z) * 0.6)) - S.yaw),
      y = S.p.y - 7;
    return [
      clamp(-e * 2.2, -0.8, 0.8),
      y < 14 ? -0.1 : -clamp(Math.atan2(y, Math.max(60, -110 - S.p.z)), 0.02, 0.42) / 0.68,
    ];
  },
  reload: 2.5,
  rescue: () => {
    if (ME.i === DERS.length - 1) {
      /* inişte çarpınca pistin karşısından yeniden dener */
      S.p.set(0, 90, -760);
      S.yaw = Math.PI;
      S.pit = S.bank = 0;
      S.ground = false;
      S.air = 7;
      S.v = 42;
      S.gas = Math.min(S.gas, 0.5);
      S.hp = J.hp;
      snap = true;
      DERS[ME.i].init();
      say('Tekrar dene: gazı kapat, kolu bırak', 2.6);
      return true;
    }
    S.p.y = ground(S.p.x, S.p.z) + 110;
    S.ground = false;
    S.air = 1;
    S.pit = S.bank = 0;
    S.v = 50;
    S.gas = Math.max(S.gas, 0.5);
    S.hp = J.hp;
    snap = true;
    say('Dikkat! Yere yaklaşınca burnu kaldır', 2);
    return true;
  },
};
