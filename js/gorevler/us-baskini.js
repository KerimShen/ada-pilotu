/* Üs Baskını: küçük ada üssü. Kolay. */
let MU = null; /* c üs, q çıkacak asker, t sayaç */
const usKind = (...t) => !tgs.some(o => t.includes(o.t) && alive(o));
MIS.us = {
  n: 'Üs Baskını',
  first: 35000,
  again: 10000,
  third: 35000,
  g: ['1 yıldız: iki hangarı da yok et', '1 yıldız: iki yakıt deposunu da patlat', '1 yıldız: kalan her şeyi yok et'],
  h: 'Kolay görev. Küçük ada üssü:',
  e: ['2 hangar, 2 yakıt deposu', '1 radar ve 2 uçaksavar', '10 tüfekli asker'],
  kart: ['aa', 'asker'],
  start: () => {
    const c = newBase(null, { hangar: 2, fuel: 2, radar: 1, aa: 2 });
    for (const o of tgs) if (o.t === 'hangar' || o.t === 'fuel') o.main = true;
    MU = { c, q: 10, t: 0 };
    say('Hedef: adadaki düşman üssü', 3);
  },
  step: dt => {
    if (!S.alert && Math.hypot(S.p.x - MU.c.x, S.p.z - MU.c.z) < 900) {
      S.alert = true;
      say('Alarm! Seni gördüler', 1.8);
      for (let q = 0; q < 4; q++) tone(q % 2 ? 620 : 820, 0.28, q * 0.3, 'square', 0.05);
    }
    if (S.alert && MU.q && (MU.t -= dt) <= 0) {
      MU.t = 0.5;
      MU.q--;
      addMan(MU.c.x + 70, MU.c.z + 10, MU.q % 2 ? 20 : -60, false);
    }
    starStep(dt);
  },
  count: () => (usKind('hangar') ? 1 : 0) + (usKind('fuel') ? 1 : 0) + (enemyLeft() ? 0 : 1),
  starTxt: n =>
    ['', '1 yıldız! Can yenilendi', '2 yıldız! 3. için kalan her şeyi yok et', '3 yıldız! Üs temizlendi'][n],
  /* 3. yıldız: ana hedefler dışında kalanlar */
  left: () => troops() + MU.q + tgs.filter(o => alive(o) && !o.main).length,
  clear: () => {
    MU = null;
  },
  goal: () => `Ana hedef ${tgs.filter(o => o.main && alive(o)).length}, düşman ${enemyLeft()}`,
  result: () => `${S.men} asker, ${S.hits} hedef vurdun.`,
  hurt: 0.4,
  reload: 1.3,
  aaDmg: 2,
  huntMen: true,
};
