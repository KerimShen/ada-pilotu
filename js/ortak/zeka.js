/* Zorluk ve düşman zekâsı. Kolay: oyunun ilk hali, buradaki hiçbir davranış çalışmaz.
   can düşman canı, has alınan hasar, rel atış arası, spr mermi dağılması, on dönüşü tahmin etme (0-1),
   don uçak dönüşü, mt güdümlü füze dönüşü, fz üstüne aynı anda gelen füze, alt altın */
const ZORLUK = [
  {
    ad: 'Kolay',
    d: 'Düşmanlar tek tek saldırır, kolay ıskalar.',
    can: 1,
    has: 1,
    rel: 1,
    spr: 1,
    on: 0,
    don: 1,
    mt: 1,
    fz: 1,
    alt: 1,
  },
  {
    ad: 'Normal',
    d: 'Uçaklar arada tuzak atar, askerler bombadan kaçar.',
    can: 1.1,
    has: 1.15,
    rel: 0.9,
    spr: 0.85,
    on: 0.6,
    don: 1.08,
    mt: 1.08,
    fz: 1,
    alt: 1.2,
  },
  {
    ad: 'Zor',
    d: 'Düşmanlar takım olur, arkana geçer, dönüşünü tahmin eder.',
    can: 1.2,
    has: 1.35,
    rel: 0.78,
    spr: 0.7,
    on: 1,
    don: 1.2,
    mt: 1.15,
    fz: 2,
    alt: 1.5,
  },
];
const zorOku = v => (v === null || v === '' || !ZORLUK[+v] ? 1 : +v);
/* zorSec oynanan kaydın zorluğu (bkz. yuva.js), ZO uçulan görevinki */
let zorSec = zorOku(store.get('zor')),
  ZO = zorSec,
  Z = ZORLUK[ZO];
const zorTak = n => {
  ZO = n;
  Z = ZORLUK[n];
};
/* oyuncunun dönüş hızı ve üstüne son füze atılan an */
const ZK = { yaw: 0, pit: 0, dy: 0, dp: 0, fz: -9, rt: 0, at: 0 },
  zv = V(),
  zy = { want: 0, wp: 0, sp: 0 };
/* oyuncuya yeni bir güdümlü füze atılabilir mi; ikincisi birincisinden biraz sonra gelir */
const fuzeBos = () => {
  let n = 0;
  for (const m of missiles) if (m.tg === S) n++;
  return !n || (n < Z.fz && S.t - ZK.fz > 1.8);
};
/* oyuncu dönmeyi sürdürürse t saniye sonra bakacağı yönün ortalaması */
const donusYon = (t, out) => {
  const a = clamp(ZK.dy * t * 0.5 * Z.on, -0.7, 0.7),
    b = clamp(ZK.dp * t * 0.5 * Z.on, -0.4, 0.4),
    y = S.yaw + a,
    p = clamp(S.pit + b, -1.4, 1.4),
    c = Math.cos(p);
  return out.set(-Math.sin(y) * c, Math.sin(p), -Math.cos(y) * c);
};
/* düşman tuzağı: gelen füzeyi çoğu zaman şaşırtır */
const dusTuzak = (f, m) => {
  for (let q = 0; q < 8; q++)
    puff(f.p.x, f.p.y - 1, f.p.z, q % 2 ? 0xffffff : 0xffc53d, 3, 1.4, R1(50), R1(20) - 6, R1(50), 0, -14);
  if (Math.random() > (ZO > 1 ? 0.75 : 0.6)) return;
  const k = { p: f.p.clone(), v: 0, yaw: 0, pit: 0, hp: 1, l: 2 };
  flares.push(k);
  m.tg = k;
  say('Düşman tuzak attı', 1);
};
/* f'ye gelen oyuncu füzesi; her füzeye bir kez karar verilir */
const gelenFuze = (f, R) => {
  for (const m of missiles)
    if (m.own && m.tg === f && m.zk !== f && m.p.distanceTo(f.p) < R) {
      m.zk = f;
      return m;
    }
  return null;
};
const tuzakVar = f => {
  if (f.tuz === undefined)
    f.tuz = ZO > 1 ? (f.ace || f.strong ? 2 : 1) : f.ace || f.strong || Math.random() < 0.5 ? 1 : 0;
  return f.tuz > 0 && Math.random() < (ZO > 1 ? 0.8 : 0.45);
};
/* savaş uçağı: y { want yön, wp tırmanış, sp hız } değerlerini değiştirir. d uzaklık, face bana bakıyor mu, meD ben ona bakıyor muyum */
const ucakZeka = (f, dt, d, face, meD, y) => {
  const zor = ZO > 1,
    m = gelenFuze(f, 240);
  if (m) {
    if (tuzakVar(f)) {
      f.tuz--;
      dusTuzak(f, m);
    }
    f.kir = zor ? 1.7 : 1.1;
    f.side = -f.side;
  }
  /* füzeden sert kırma */
  if (f.kir > 0) {
    f.kir -= dt;
    y.want = f.yaw + f.side * 1.5;
    y.wp = f.side * 0.35;
    y.sp *= 1.1;
    return;
  }
  /* yaralı uçak bir kez uzaklaşır, arkadaşları hemen saldırır */
  if (zor && !f.kacti && f.hp < f.mh * 0.4) {
    f.kacti = true;
    f.kac = 5;
    for (const q of foes) if (q !== f && alive(q) && !q.ai && !q.heli) q.sar = 0;
  }
  if (f.kac > 0) {
    f.kac -= dt;
    y.want = Math.atan2(tmp.x, tmp.z);
    y.wp = 0.12;
    y.sp *= 1.25;
    return;
  }
  /* arkasındaysam fren yapar, önüne geçerim */
  f.frb = (f.frb || 0) - dt;
  if (zor && meD > 0.9 && face < 0 && d < 170 && f.frb < -7) f.frb = 1.6;
  if (f.frb > 0) y.sp *= 0.6;
  /* arkamda uzun kalınca hızını alamaz, önüme geçer: vurma sırası bende */
  f.kuy = meD < -0.4 && d < 420 ? (f.kuy || 0) + dt : Math.max(0, (f.kuy || 0) - dt * 0.5);
  if (f.kuy > (zor ? 6 : 3.5)) {
    f.kuy = 0;
    f.gec = zor ? 4.5 : 6;
    f.sar = 0;
  }
  if (f.gec > 0) {
    f.gec -= dt;
    y.want = S.yaw + f.side * (d < 90 ? 0.3 : 0.12);
    y.wp = clamp((S.p.y + 12 - f.p.y) * 0.01, -0.3, 0.3);
    y.sp = meD > 0.3 && d > 110 ? S.v * 0.94 : S.v + 45;
    return;
  }
  /* geride kalınca gazı açar: düz uçarak kaçılmaz */
  if (f.st === 'go' && d > 230 && meD < 0.3) y.sp = Math.max(y.sp, S.v + (zor ? 22 : 8));
  /* takım: biri önden oyalar, diğerleri arkama dolanır */
  if (f.st !== 'go' || !f.rol) return;
  if ((f.sar = (f.sar === undefined ? 7 : f.sar) - dt) < -8) f.sar = 6;
  if (f.sar > 0 && meD > -0.25 && d < 950) {
    zv.copy(S.p).addScaledVector(fwd, -190);
    zv.x += fwd.z * 170 * f.side - f.p.x;
    zv.y += 25 - f.p.y;
    zv.z += -fwd.x * 170 * f.side - f.p.z;
    y.want = Math.atan2(-zv.x, -zv.z);
    y.wp = Math.asin(clamp(zv.y / (zv.length() || 1), -1, 1));
    y.sp = Math.max(y.sp * 1.15, S.v + 25);
  }
};
/* saldırı sırası: uçaklar aynı anda değil, birbiri ardına ateş eder */
const atesSira = f => {
  if (!ZO || f.bn) return true;
  if (S.t < ZK.at && S.t > ZK.at - 9) return false;
  if (f.gec > 0) return false;
  ZK.at = S.t + (ZO > 1 ? 1.7 : 1.9) * (isM() ? 1 : 1.25);
  return true;
};
/* helikopter: füzeye tuzak atar; Zor'da vurup tepenin arkasına saklanır. Saklanıyorsa gideceği yer (y yüksekliği) */
const heliZeka = (f, dt) => {
  const m = gelenFuze(f, 220);
  if (m && tuzakVar(f)) {
    f.tuz--;
    dusTuzak(f, m);
    f.side = -f.side;
    f.tm = 3;
  }
  if (ZO < 2 || f.st !== 'go') return null;
  f.skt = (f.skt === undefined ? 5 : f.skt) - dt;
  if (f.skt < 0 && !f.sak) {
    f.skt = 9 + Math.random() * 4;
    for (let q = 0; q < 10 && !f.sak; q++) {
      const a = Math.random() * 6.283,
        r = 60 + Math.random() * 110,
        x = f.p.x + Math.sin(a) * r,
        z = f.p.z + Math.cos(a) * r,
        y = ground(x, z) + 18;
      if (!acik(x, y, z, S.p.x, S.p.y, S.p.z, 12)) f.sak = { x, y, z, t: 4.5 };
    }
  }
  if (f.sak && (f.sak.t -= dt) <= 0) f.sak = null;
  return f.sak;
};
/* düşen bombadan kaçış: asker düşüş yerinden dışarı koşar, araçlar için mission.bombaKac(x, z, R) */
const bombaZeka = () => {
  for (const b of bombs) {
    if (b.zk || b.kid || b.b.asili || !b.v) continue;
    const h = b.p.y - 8,
      t = (b.v.y + Math.sqrt(Math.max(0, b.v.y * b.v.y + 2 * GR * Math.max(0, h)))) / GR;
    if (t > (ZO > 1 ? 3 : 1.9)) continue;
    b.zk = true;
    const x = b.p.x + b.v.x * t,
      z = b.p.z + b.v.z * t,
      R = b.b.R * 1.15 + 6,
      us = mission && mission.rough ? null : info(baseC[0], baseC[1]);
    for (const m of men) {
      const dx = m.x - x,
        dz = m.z - z,
        d = Math.hypot(dx, dz) || 1;
      if (m.st === 'dead' || d > R || Math.random() > (ZO > 1 ? 0.9 : 0.5)) continue;
      const u = R - d + 12;
      m.st = 'run';
      m.tx = m.x + (dx / d) * u;
      m.tz = m.z + (dz / d) * u;
      if (us) {
        m.tx = clamp(m.tx, us.x - 150, us.x + 150);
        m.tz = clamp(m.tz, us.z - 180, us.z + 180);
      }
      m.sp = Math.max(m.sp, ZO > 1 ? 23 : 19);
    }
    if (mission && mission.bombaKac) mission.bombaKac(x, z, R);
  }
};
/* uçaksavarlar nöbetleşir: biri susunca hazır olan diğeri hemen başlar */
const nobet = o => {
  let b = null;
  for (const q of tgs)
    if (q !== o && q.t === 'aa' && alive(q) && !q.bn && q.p.distanceTo(S.p) < 620 && (!b || q.gt < b.gt)) b = q;
  if (b) b.gt = Math.min(b.gt, 0.15);
};
/* oyuncu tuzağını harcayınca rampalar ikinci füzeyi yollar */
const tuzakGordu = () => {
  if (ZO < 2) return;
  for (const o of tgs) if (o.t === 'sam' && alive(o) && o.mt < 8) o.mt = Math.min(o.mt, 2.2 + Math.random());
};
/* her adımda bir kez */
const zekaStep = dt => {
  if (S.t < ZK.fz) ZK.fz = -9;
  const k = Math.min(1, dt * 5);
  ZK.dy = lerp(ZK.dy, clamp(wrap(S.yaw - ZK.yaw) / dt, -2.5, 2.5), k);
  ZK.dp = lerp(ZK.dp, clamp((S.pit - ZK.pit) / dt, -2, 2), k);
  ZK.yaw = S.yaw;
  ZK.pit = S.pit;
  if (!ZO) return;
  if (bombs.length) bombaZeka();
  if ((ZK.rt -= dt) > 0) return;
  ZK.rt = 1;
  /* en yakın uçak önden oyalar; Normal'de yalnız en uzaktaki dolanır */
  const u = foes.filter(f => alive(f) && f.air && !f.ai && !f.heli && !f.fall);
  u.sort((a, b) => a.p.distanceTo(S.p) - b.p.distanceTo(S.p));
  u.forEach((f, i) => (f.rol = i > 0 && (ZO > 1 || i === u.length - 1)));
};
