/* Oyunu başlatma ve bitirme, kare döngüsü ve açılış. Son yüklenen dosya. */
const place = air => {
  S.p.set(0, air ? 150 : 5.3 + GEAR, air ? -250 : 150);
  S.yaw = S.pit = S.bank = 0;
  S.v = air ? (J.min + J.max) / 2 : 0;
  S.ground = !air;
  S.air = air ? 1 : 0;
  S.dead = 0;
  S.gas = air ? 0.65 : 1;
  S.hurt = S.shake = 0;
  plane.visible = true;
  stream(true);
  snap = true;
};
const start = (kind, keep) => {
  S.kind = kind;
  wipe();
  clearFoes();
  setMission(MIS[kind] || null);
  for (const k of bases) {
    cells.delete(k);
    const o = live.get(k);
    if (o) {
      drop(o.g);
      live.delete(k);
    }
  }
  bases.clear();
  baseC = [0, 0];
  place(war() && !(mission && mission.ground));
  Object.assign(
    S,
    {
      fuel: 100,
      hp: J.hp,
      sl: 0,
      salvo: null,
      laz: null,
      le: 1,
      film: false,
      god: false,
      mr: 0,
      mr2: 0,
      fla: 3,
      fr: 0,
      lt: 0,
      score: 0,
      combo: 0,
      rings: 0,
      pops: 0,
      land: 0,
      kills: 0,
      hits: 0,
      wave: 0,
      wait: 0,
      men: 0,
      stars: 0,
      won: false,
      paid: false,
      alert: false,
      scope: false,
      bm: bombMax(),
      br: 0,
      mode: 'fly',
    },
    keep,
  );
  misFill();
  flash = 0;
  $('app').className = '';
  $('ders').hidden = $('boss').hidden = true;
  $('boss').className = '';
  show(null);
  $('kart').hidden = true;
  if (war()) nextWave();
  else {
    fill();
    say(inv ? 'Kolu geriye çek, havalan' : 'Kolu yukarı it, havalan', 3.5);
  }
  if (mission && mission.kart) kartGoster(mission.kart.slice(0, mission.kn).filter(id => !KART[id].boss));
};
const crash = (wet, why) => {
  if (S.dead || S.film) return;
  if (mission && mission.rescue && mission.rescue(wet)) return;
  S.dead = 0.01;
  S.hp = 0;
  S.combo = 0;
  plane.visible = false;
  blast(S.p, 1.5, wet);
  boom(wet, 1);
  S.shake = 1.2;
  $('warn').hidden = true;
  try {
    navigator.vibrate && navigator.vibrate(150);
  } catch (e) {}
  say(why || (wet ? 'Denize düştün' : 'Çarptın'), 1.6);
};
const end = () => {
  if (S.kind === 'free') {
    wipe();
    place(false);
    S.hp = J.hp;
    S.fuel = 100;
    fill();
    say('Yeniden kalkış', 1.5);
    return;
  }
  const b = +store.get(bestKey()) || 0,
    rec = S.score > b;
  if (rec) store.set(bestKey(), S.score);
  S.got = pay();
  S.mode = 'over';
  show('over', rec, Math.max(b, S.score));
};

let last = 0,
  slow = 0;
/* kasınca çözünürlüğü düşürür. İki kez düşürmek işe yaramadıysa (pil tasarrufu gibi) geri alır ve bırakır */
const HZ = { t: 0, onc: 0, bos: 0, ilk: 0, dur: false };
const hizBak = raw => {
  if (raw >= 0.2 || document.hidden) {
    HZ.t = slow = 0;
    return;
  }
  HZ.t += raw;
  if (HZ.dur || HZ.t < 1) return;
  slow = slow ? lerp(slow, raw, 0.05) : raw;
  if (HZ.t < 2.5) return;
  if (HZ.onc) {
    HZ.bos = slow > HZ.onc * 0.93 ? HZ.bos + 1 : 0;
    HZ.onc = 0;
    if (HZ.bos > 1) {
      ratio = HZ.ilk;
      HZ.dur = true;
      size();
      store.set('kal', ratio.toFixed(2));
      return;
    }
  }
  if (slow > 0.0215 && ratio > 0.6) {
    if (!HZ.bos) HZ.ilk = ratio;
    HZ.onc = slow;
    ratio = Math.max(0.6, ratio * (slow > 0.032 ? 0.72 : 0.85));
    HZ.t = slow = 0;
    size();
    store.set('kal', ratio.toFixed(2));
  }
};
const frame = now => {
  requestAnimationFrame(frame);
  boyutBak();
  const raw = (now - last) / 1000;
  last = now;
  const dt = clamp(raw, 0, 0.05);
  if (!paused) {
    if (S.mode === 'fly') {
      step(dt);
      stream(false);
    } else S.t += dt;
    hizBak(raw);
  }
  hum();
  /* açık sayfanın arkası çizilmez: liste rahat kayar */
  if (S.mode !== 'fly' && !$('sheet').hidden) return;
  draw(paused ? 0 : dt);
  if (S.mode === 'fly' && !paused) hud(dt);
};

/* Yeni sürüm gelince aynı görev, aynı dalga ve skorla duraklatılmış açılır */
const boot = d => {
  if (failed) return;
  setJet(
    Math.max(
      0,
      JETS.findIndex(j => j.id === store.get('jet2')),
    ),
  );
  silahYet();
  menu();
  if (d && d.fly && d.s) {
    setJet(d.jet);
    start(d.kind, d.kind in MIS ? null : d.s);
    show('pause');
  }
  requestAnimationFrame(frame);
};
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot)
  hot.snapshot(() => ({
    fly: S.mode === 'fly' && !S.dead,
    kind: S.kind,
    jet: ji,
    s: {
      score: S.score,
      wave: Math.max(0, S.wave - 1),
      kills: S.kills,
      hits: S.hits,
      rings: S.rings,
      pops: S.pops,
      land: S.land,
      hp: S.hp,
      fuel: S.fuel,
    },
  }));
if (hot && hot.ready) hot.ready(boot);
else boot(hot && hot.data);
