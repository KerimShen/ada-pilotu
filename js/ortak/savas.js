/* Çarpışma ölçüleri, hasar, mermi ve füze hareketi. */
const segD = (a, b, c) => {
  const x = b.x - a.x,
    y = b.y - a.y,
    z = b.z - a.z,
    L = x * x + y * y + z * z || 1,
    t = clamp(((c.x - a.x) * x + (c.y - a.y) * y + (c.z - a.z) * z) / L, 0, 1);
  return Math.hypot(a.x + x * t - c.x, a.y + y * t - c.y, a.z + z * t - c.z);
};
/* hedef yüzeyine uzaklık; gemiler boyuna kapsül sayılır */
const gap = (p, o) => {
    if (!o.ship) return p.distanceTo(o.p) - o.r;
    const ax = -Math.sin(o.yaw),
      az = -Math.cos(o.yaw),
      x = p.x - o.p.x,
      z = p.z - o.p.z,
      h = o.L - o.r * 0.6,
      t = clamp(x * ax + z * az, -h, h);
    return Math.hypot(x - ax * t, p.y - o.p.y, z - az * t) - o.r;
  },
  gM = new T.Vector3();
const segGap = (a, b, o) =>
  o.ship ? Math.min(gap(a, o), gap(b, o), gap(gM.copy(a).add(b).multiplyScalar(0.5), o)) : segD(a, b, o.p) - o.r;
const hurtMe = (d, why) => {
  if (S.dead || S.film || S.god || S.mode !== 'fly') return;
  if (!why) d *= (isM() ? mission.hurt : 1) * Z.has;
  S.hp -= d;
  S.hurt = Math.min(1, S.hurt + d * 0.06);
  S.shake = Math.max(S.shake, 0.25 + d * 0.02);
  if (d > 8)
    try {
      navigator.vibrate && navigator.vibrate(50);
    } catch (e) {}
  if (S.hp <= 0) {
    S.hp = 0;
    crash(false, why || 'Vuruldun');
  }
};
/* hedefe hasar ver; yıkılınca türün onDie işlevi, yoksa ortak enkaz */
const hit = (o, d) => {
  if (!alive(o)) return;
  /* zirh: true dönerse hasar hedefe geçmez */
  if (o.zirh && o.zirh(o, d)) return;
  o.hp -= d / Z.can;
  o.fl = 0.12;
  if (o.hp > 0) return;
  S.score += o.pt;
  blast(o.p, o.air ? 1 : o.k);
  const near = o.main ? 1 : clamp(1 - S.p.distanceTo(o.p) / 900, 0.12, 1);
  boom(false, near);
  S.shake = Math.max(S.shake, near * near * (o.k || 1) * 0.8);
  if (o.air) {
    S.kills++;
    o.dt = 0;
    say(o.n + (o.verb || ' düşürüldü +') + o.pt, o.msgT || 1.4);
    if (o.onDie) o.onDie(o);
  } else {
    S.hits++;
    say(o.n + (o.verb || ' vuruldu +') + o.pt, o.msgT || 1.4);
    if (o.onDie) o.onDie(o);
    else o.m.geometry = ruinG;
    if (o.t === 'fuel') for (const q of tgs) if (q !== o && q.p.distanceTo(o.p) < 75) setTimeout(() => hit(q, 60), 180);
  }
};
/* dost: n ad, hp, mh, p, r, m; ship ise L ve yaw. Yıkılınca onDie */
const mkAlly = o => {
  Object.assign(o, { dost: true, vel: o.vel || V(), mh: o.hp, v: 0, fl: 0, yaw: o.yaw || 0, pit: 0 });
  allies.push(o);
  return o;
};
const hurtAlly = (a, d) => {
  if (!alive(a) || (mission && mission.over)) return;
  a.hp -= d;
  a.fl = 2.5;
  if (mission.onAlly) mission.onAlly(a, d);
  if (a.hp > 0) return;
  a.hp = 0;
  blast(a.p, 2.4);
  boom(false, 0.7);
  if (a.onDie) a.onDie(a);
};
/* üstteki yeşil dost çubuğu */
const dostBar = (n, k) => {
  $('boss').hidden = false;
  $('boss').className = k < 0.35 ? 'dost az' : 'dost';
  $('bosN').textContent = n + ' %' + Math.ceil(clamp(k, 0, 1) * 100);
  $('bosB').style.width = clamp(k, 0, 1) * 100 + '%';
};
/* alan hasarı */
const area = (p, R, dmg) => {
  for (const o of targets()) {
    const d = gap(p, o);
    if (d < R) hit(o, dmg * (d < R * 0.3 ? 1 : 0.55));
  }
  for (const m of men)
    if (m.st !== 'dead' && Math.hypot(m.x - p.x, m.z - p.z) < R * 1.1 && p.y - m.y < 25) killMan(m, p);
  for (const b of [...bals]) if (p.distanceTo(b.position) < R) popBal(b);
};
/* oyuncunun ateşi çevreyi vurunca (mission.cevre): p yer, R yarıçap, d hasar, yer yere ya da binaya mı çarptı */
const cevre = (p, R, d, yer) => {
  if (!mission) return;
  if (mission.cevre) mission.cevre(p, R, d, yer);
  else if (mission.savun) dostCevre(p, R, d, yer);
};
/* Yanlış atış uyarısı. Q görevin durumu (ben toplam, uyari söylenmemiş hasar), v verilen hasar, kim: 'Şehrimizi' gibi */
const yanlisAtis = (Q, v, max, kim) => {
  if (v <= 0) return;
  Q.ben = (Q.ben || 0) + v;
  Q.uyari = (Q.uyari || 0) + v;
  if (Q.uyari < max * 0.015 || S.t < (Q.uz || 0)) return;
  say(`${kim} vuruyorsun! −%${Math.max(1, Math.round((Q.uyari / max) * 100))}`, 1.8);
  tone(300, 0.2, 0, 'square', 0.05);
  Q.uyari = 0;
  Q.uz = S.t + 3;
};
/* bitiş ekranı için */
const benYaz = (Q, max) =>
  (Q.ben || 0) > max * 0.01 ? ` Senin verdiğin hasar: %${Math.round((Q.ben / max) * 100)}.` : '';
/* savunma görevlerinde oyuncunun dosta verdiği hasar, korunan şeyin canındaki düşüş kadar yazılır */
const dostVur = f => {
  const D = mission.savun;
  if (mission.over) return;
  const c = D.can();
  f(D);
  yanlisAtis(D.q(), c - D.can(), D.max, D.kim);
};
const dostCevre = (p, R, d, yer) =>
  dostVur(D => {
    const r = R * 0.75;
    let kal = D.max * 0.1; /* tek patlama en çok onda birini götürür */
    if (R)
      for (const a of allies) {
        const u = Math.max(0, gap(p, a));
        if (!alive(a) || u > r) continue;
        const v = Math.min(kal, d * (R > 60 ? 0.5 : 0.25) * (1 - (0.6 * u) / r));
        kal -= v;
        hurtAlly(a, v);
      }
    if (R && D.pals)
      for (const m of D.pals())
        if (m.st !== 'dead' && Math.hypot(m.x - p.x, m.z - p.z) < r * 0.7 && p.y - m.y < 20) palDie(m, p);
    if (D.bina) D.bina(p, R, d, yer, kal);
  });
/* zincir şimşek: vurulan hedeften yakındakilere atlar, her atlayışta zayıflar */
const simsek = (a, b) => {
  const n = Math.min(26, 6 + a.distanceTo(b) / 5);
  for (let q = 0; q <= n; q++) {
    const u = q / n,
      k = Math.sin(u * Math.PI) * 9;
    puff(
      lerp(a.x, b.x, u) + R1(k),
      lerp(a.y, b.y, u) + R1(k),
      lerp(a.z, b.z, u) + R1(k),
      q % 2 ? 0xbfefff : 0x5aa8ff,
      4,
      0.35,
      0,
      0,
      0,
      -5,
    );
  }
};
const zincirle = (p, w) => {
  const gor = new Set();
  let c = p.clone(),
    d = w.md;
  for (let q = 0; q <= w.zin; q++) {
    let b = null,
      bd = q ? w.zinR : 16;
    for (const o of mission && mission.ek ? targets().concat(mission.ek()) : targets()) {
      if (gor.has(o)) continue;
      const u = Math.max(0, gap(c, o));
      if (u < bd) {
        bd = u;
        b = o;
      }
    }
    if (!b) break;
    gor.add(b);
    const e = b.p.clone();
    if (q) simsek(c, e);
    if (b.dron) mission.vurEk(b, d);
    else hit(b, d);
    d *= 0.85;
    c = e;
  }
  if (gor.size > 1) {
    tone(1700, 0.22, 0, 'sawtooth', 0.05);
    noise(0.35, 4200, 0.2);
    say(gor.size + ' hedefe sıçradı', 1);
  }
};
const boomAt = m => {
  if (m.w && m.w.big) {
    nuke(m.p, m.w.big);
    boom(false, 1);
    area(m.p, 115, m.w.md);
    cevre(m.p, 115, m.w.md, true);
    m.l = 0;
    return;
  }
  if (m.w && m.w.emp) {
    empAt(m.p, m.w);
    if (mission && mission.emp) mission.emp(m.p, m.w.empR);
  }
  if (m.own)
    for (const q of men)
      if (q.st !== 'dead' && Math.hypot(q.x - m.p.x, q.z - m.p.z) < m.blast && m.p.y - q.y < 20) killMan(q, m.p);
  blast(m.p, m.own ? Math.max(0.8, m.blast / 22) : 0.8);
  boom(false, clamp(1 - S.p.distanceTo(m.p) / 800, 0.1, 0.8));
  if (m.own && m.w && m.w.zin) zincirle(m.p, m.w);
  else if (m.own) {
    cevre(m.p, m.blast, m.dmg, m.p.y < ground(m.p.x, m.p.z) + 1.5);
    for (const o of targets()) {
      const d = gap(m.p, o);
      if (d < m.blast) hit(o, m.dmg * (d < 4 ? 1 : 0.6) * (m.w && m.w.ship && o.ship ? m.w.ship : 1));
    }
    for (const b of [...bals]) if (m.p.distanceTo(b.position) < m.blast) popBal(b);
  } else {
    if (m.p.distanceTo(S.p) < 9) hurtMe(m.dmg);
    if (m.tg && m.tg.dost && gap(m.p, m.tg) < 12) hurtAlly(m.tg, m.dmg);
  }
  m.l = 0;
};
const weapons = dt => {
  lockStep(dt);
  gunStep(dt);
  salvoStep(dt);
  lazStep(dt);
  stunStep(dt);
  const rl = dt * (mission ? mission.reload : 1),
    w0 = wp();
  if (S.mis < w0.mc && (S.mr += rl) >= w0.rel) {
    S.mr = 0;
    S.mis++;
  }
  if (slots[1]) {
    const w1 = wp(1 - S.sl);
    if (S.mis2 < w1.mc && (S.mr2 += rl) >= w1.rel) {
      S.mr2 = 0;
      S.mis2++;
    }
  }
  if (S.fla < 3 && (S.fr += dt) >= 11) {
    S.fr = 0;
    S.fla++;
  }
  for (const f of flares) {
    f.l -= dt;
    f.p.y -= 12 * dt;
    if (f.l <= 0) f.hp = 0;
  }
  flares = flares.filter(alive);
  bombStep(dt);
  nukeStep(dt);
  manStep(dt);
  for (const s of shots) {
    const a = t2.copy(s.p);
    s.p.addScaledVector(s.v, dt);
    s.l -= dt;
    if (s.own && !s.at) {
      if (mission && mission.carp && mission.carp(a, s.p, s.dmg)) {
        s.l = 0;
        continue;
      }
      for (const o of foes)
        if (alive(o) && !o.shut && segGap(a, s.p, o) < 0) {
          hit(o, s.dmg);
          burst(o.ship ? s.p : o.p, 2, [0xffc53d], 20);
          s.l = 0;
          break;
        }
      if (s.l > 0)
        for (const o of tgs)
          if (alive(o) && !o.shut && segGap(a, s.p, o) < 0) {
            hit(o, s.dmg);
            burst(s.p, 2, [0xffc53d], 20);
            s.l = 0;
            break;
          }
      if (s.l > 0 && s.ben && mission && mission.savun)
        for (const o of allies)
          if (alive(o) && segGap(a, s.p, o) < 0) {
            dostVur(() => hurtAlly(o, s.dmg * 0.12));
            burst(s.p, 2, [0xffc53d], 20);
            s.l = 0;
            break;
          }
      if (s.l > 0)
        for (const b of bals)
          if (segD(a, s.p, b.position) < 6) {
            popBal(b);
            s.l = 0;
            break;
          }
      if (s.l > 0 && ((mission && mission.rough) || s.p.y < 16))
        for (const m of men)
          if (m.st !== 'dead' && segD(a, s.p, t3.set(m.x, m.y + 2, m.z)) < 4.5) {
            killMan(m, S.p);
            s.l = 0;
            break;
          }
    } else if (s.at) {
      if (segGap(a, s.p, s.at) < 0) {
        hurtAlly(s.at, s.dmg);
        burst(s.p, 3, [0xffc53d, 0xff8a2a], 18);
        s.l = 0;
      }
    } else if (segD(a, s.p, S.p) < (s.kr || 3.6)) {
      hurtMe(s.dmg);
      burst(S.p, 3, [0xffc53d], 20);
      noise(0.06, 500, 0.2);
      s.l = 0;
    }
    if (s.l > 0) {
      const h = height(s.p.x, s.p.z);
      if (mission && mission.engel && mission.engel(s.p.x, s.p.y, s.p.z)) {
        puff(s.p.x, s.p.y, s.p.z, 0xd9a070, 2.5, 0.4, 0, 4, 0, 8, 0, 0.8);
        s.l = 0;
      } else if (s.p.y < Math.max(0, h)) {
        if (s.ben) cevre(s.p, 0, s.dmg, true);
        if (s.own)
          for (const m of men)
            if (m.st !== 'dead' && Math.hypot(m.x - s.p.x, m.z - s.p.z) < 5.5) {
              killMan(m, s.p);
              break;
            }
        puff(s.p.x, Math.max(0, h) + 1, s.p.z, h > 0 ? 0xd9c08a : 0xffffff, 2.5, 0.4, 0, 10, 0, 8, -10, 0.8);
        s.l = 0;
      }
    }
  }
  shots = shots.filter(s => s.l > 0);
  for (const m of missiles) {
    m.l -= dt;
    m.sp = lerp(m.sp, m.ms, Math.min(1, dt * 2));
    if (alive(m.tg) && m.mt) {
      tmp.copy(m.tg.p);
      if (m.tg.v && m.own) lead(m.p, m.tg, m.sp, tmp);
      if (m.w && m.w.skim && !m.tg.air) {
        const x = tmp.x - m.p.x,
          z = tmp.z - m.p.z,
          h = Math.hypot(x, z);
        if (h > 80) {
          tmp.set(m.p.x + (x / h) * 60, 0, m.p.z + (z / h) * 60);
          tmp.y = Math.max(ground(tmp.x, tmp.z), ground(m.p.x, m.p.z)) + 9;
        }
      }
      tmp.sub(m.p).normalize();
      const c = clamp(tmp.dot(m.d), -1, 1);
      if (c < -0.1 && !m.own) m.tg = null;
      else {
        const a = Math.acos(c);
        if (a > 0.001) m.d.lerp(tmp, Math.min(1, (m.mt * dt) / a)).normalize();
      }
    }
    const a = t2.copy(m.p);
    m.p.addScaledVector(m.d, m.sp * dt);
    m.m.position.copy(m.p);
    m.m.lookAt(tmp.copy(m.p).sub(m.d));
    if ((m.sm -= dt) <= 0) {
      m.sm = 0.022;
      puff(
        m.p.x - m.d.x * 3,
        m.p.y - m.d.y * 3,
        m.p.z - m.d.z * 3,
        m.own ? 0xf4ece4 : 0xd8a8a0,
        1.5,
        1.1,
        R1(2),
        R1(2),
        R1(2),
        3,
        0,
        0.7,
      );
    }
    if (m.own) {
      const yk = (m.w && m.w.prox) || 0;
      if (mission && mission.carp && mission.carp(a, m.p, 0, yk)) {
        boomAt(m);
        scene.remove(m.m);
        continue;
      }
      for (const o of targets())
        if (segGap(a, m.p, o) < 1 + yk) {
          if (!o.ship && !yk) m.p.copy(o.p);
          boomAt(m);
          break;
        }
      if (m.l > 0 && mission && mission.savun && !(m.w && m.w.zin))
        for (const o of allies)
          if (alive(o) && segGap(a, m.p, o) < 0) {
            boomAt(m);
            break;
          }
      if (m.l > 0)
        for (const b of bals)
          if (segD(a, m.p, b.position) < 7) {
            boomAt(m);
            break;
          }
    } else if (!S.dead && segD(a, m.p, S.p) < 4.5) {
      m.p.copy(S.p);
      boomAt(m);
    } else if (m.tg && m.tg !== S && (m.tg.dost ? gap(m.p, m.tg) : m.p.distanceTo(m.tg.p) - 8) < 0) boomAt(m);
    if (
      m.l > 0 &&
      (m.p.y < ground(m.p.x, m.p.z) + 0.5 || (mission && mission.engel && mission.engel(m.p.x, m.p.y, m.p.z)))
    )
      boomAt(m);
    if (m.l <= 0) scene.remove(m.m);
  }
  missiles = missiles.filter(m => m.l > 0);
  const inc = missiles.some(m => !m.own && m.tg === S);
  $('warn').hidden = !inc;
  if (inc && (S.bp = (S.bp || 0) - dt) <= 0) {
    S.bp = 0.28;
    tone(1500, 0.1, 0, 'square', 0.07);
  }
};
