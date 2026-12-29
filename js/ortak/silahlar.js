/* Oyuncunun silahları: top, füze, tuzak ve hedef kilidi. */
const BN = 220,
  tracer = new T.InstancedMesh(new T.BoxGeometry(0.32, 0.32, 7), new T.MeshBasicMaterial({ color: 0xffffff }), BN);
tracer.frustumCulled = false;
for (let q = 0; q < BN; q++) tracer.setColorAt(q, tc.setHex(0xffe08a));
scene.add(tracer);
const mslG = merge([
  [cyl(0.22, 0.22, 3, 8), CREAM, M(0, 0, 0, Math.PI / 2)],
  [new T.ConeGeometry(0.22, 0.8, 8), RED, M(0, 0, -1.9, -Math.PI / 2)],
  [box(1.2, 0.06, 0.6), DARK, M(0, 0, 1.2)],
  [box(0.06, 1.2, 0.6), DARK, M(0, 0, 1.2)],
  [ball(0.3), 0xffc53d, M(0, 0, 1.7)],
]);
const shoot = (p, d, sp, own, dmg, life) => {
  if (!own && stuns.length && jam(p)) return;
  if (shots.length < BN) shots.push({ p: p.clone(), v: d.clone().normalize().multiplyScalar(sp), own, dmg, l: life });
};
const launch = (p, d, own, tg, o) => {
  if (!own && stuns.length && jam(p)) return;
  if (tg === S) ZK.fz = S.t;
  const m = new T.Mesh(mslG, matV);
  m.scale.setScalar(1.3 * ((o.w && o.w.s) || 1));
  scene.add(m);
  missiles.push({
    m,
    p: p.clone(),
    d: d.clone().normalize(),
    sp: o.sp0,
    ms: o.ms,
    mt: own ? o.mt : o.mt * Z.mt,
    own,
    tg,
    dmg: o.md,
    blast: o.blast,
    l: o.l,
    w: o.w,
    sm: 0,
  });
};
/* dosta ateş: A vurulunca hurtAlly */
const shootAt = (from, A, dmg, spr, sp = 330) => {
  const n = shots.length,
    d = t2.copy(A.p).sub(from).normalize();
  d.x += R1(spr);
  d.y += R1(spr * 0.5);
  d.z += R1(spr);
  shoot(from, d, sp, false, dmg, 2.4);
  if (shots.length > n) shots[n].at = A;
};
/* hedefin mermi vardığındaki yeri */
const lead = (from, o, sp, out) => {
  const t = from.distanceTo(o.p) / sp;
  if (o === S && ZO) return out.copy(S.p).addScaledVector(donusYon(t, t3), S.v * t);
  return o.vel ? out.copy(o.p).addScaledVector(o.vel, t) : out.copy(o.p).addScaledVector(dirOf(o, t3), o.v * t);
};
const alive = o => o && o.hp > 0;
/* a ile b arasında dağ, duvar ya da görevin kayası (engel) var mı; iki uçta pay kadar boşluk bırakılır */
const acik = (ax, ay, az, bx, by, bz, pay) => {
  const x = bx - ax,
    y = by - ay,
    z = bz - az,
    d = Math.hypot(x, y, z),
    n = Math.ceil(d / 8);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (t * d < 8 || (1 - t) * d < pay) continue;
    const px = ax + x * t,
      py = ay + y * t,
      pz = az + z * t;
    if (height(px, pz) > py || (mission && mission.engel && mission.engel(px, py, pz))) return false;
  }
  return true;
};
/* oyuncu ile o birbirini görüyor mu; sonuç saniyede birkaç kez yenilenir */
const gorur = o => {
  if (o.gz === undefined || S.t > o.gz || S.t < o.gz - 1) {
    o.gz = S.t + 0.15 + Math.random() * 0.1;
    const p = o.p || o;
    o.gv = acik(S.p.x, S.p.y, S.p.z, p.x, p.y + (o.goz || 3), p.z, (o.r || 0) + 10);
  }
  return o.gv;
};
/* düşman oyuncuyu fark ediyor mu; gece görevinde karanlıkta kör kalır (mission.kor) */
const gordu = o => !(mission && mission.kor && mission.kor(o)) && gorur(o);
/* shut: zırhı henüz açılmamış boss parçası, hedef alınamaz */
const targets = () => foes.filter(o => alive(o) && !o.shut).concat(tgs.filter(o => alive(o) && !o.shut));
/* önümüzdeki en uygun hedef; only verilirse yalnız o tür */
const pickTg = (range, only) => {
  let best = null,
    bs = 0;
  for (const o of targets()) {
    if (only && !only(o)) continue;
    tmp.copy(o.p).sub(S.p);
    const d = tmp.length();
    if (d > range || (o.hide && d > 560)) continue;
    const c = tmp.dot(fwd) / d;
    if (c < 0.86) continue;
    const s =
      c * 2 -
      (d / range) * 0.5 +
      (o === S.tg ? 0.12 : 0) +
      (S.kind === 'base' && !o.air ? 0.05 : 0) +
      (o.main ? 0.15 : 0);
    if ((!best || s > bs) && gorur(o)) {
      best = o;
      bs = s;
    }
  }
  return best;
};
const lockT = w => J.lock * (w.lk || 1);
const lockStep = dt => {
  const w = wp(),
    best = pickTg(w.range, w.only) || (w.only ? pickTg(J.range) : null);
  if (best !== S.tg) {
    S.tg = best;
    S.lt = 0;
  }
  if (best && S.lt < lockT(w)) {
    S.lt += dt;
    if (S.lt >= lockT(w) && w.mt) tone(1150, 0.12, 0, 'square', 0.05);
  }
};
const gunStep = dt => {
  S.gt -= dt;
  if (!(firing || keys.Space) || S.ground || S.gt > 0) return;
  S.gt = J.rate;
  const sp = 430 + S.v;
  t2.copy(fwd);
  if (S.tg && S.p.distanceTo(S.tg.p) < 560 && lead(S.p, S.tg, sp, tmp).sub(S.p).normalize().dot(fwd) > 0.975)
    t2.lerp(tmp, 0.9);
  else if (men.length && S.p.y < 220) {
    let bm = null,
      bc = 0.972;
    for (const m of men) {
      if (m.st === 'dead') continue;
      tmp.set(m.x, m.y + 2, m.z).sub(S.p);
      const d = tmp.length(),
        c = tmp.dot(fwd) / d;
      if (d < 520 && c > bc) {
        bc = c;
        bm = m;
      }
    }
    if (bm) {
      tmp
        .set(bm.x, bm.y + 2, bm.z)
        .sub(S.p)
        .normalize();
      t2.lerp(tmp, 0.92);
    }
  }
  t2.x += R1(J.spr * 2);
  t2.y += R1(J.spr * 2);
  t2.z += R1(J.spr * 2);
  const a = (S.side = -(S.side || 1));
  tmp.copy(S.p).addScaledVector(fwd, 5);
  tmp.x += Math.cos(S.yaw) * a * 0.8;
  tmp.z -= Math.sin(S.yaw) * a * 0.8;
  const n = shots.length;
  shoot(tmp, t2, sp, true, J.dmg, 1.35);
  if (shots.length > n) shots[n].ben = true;
  puff(tmp.x, tmp.y, tmp.z, 0xffe08a, 1.4, 0.06, fwd.x * S.v, fwd.y * S.v, fwd.z * S.v);
  noise(0.07, J.dmg > 15 ? 700 : 1500, 0.16);
};
const fireMis = () => {
  if (S.mode !== 'fly' || paused || S.dead || S.ground || S.film) return;
  if (S.mis < 1) {
    say('Füze yükleniyor', 0.8);
    return;
  }
  const w = wp();
  if (w.only && !(S.tg && w.only(S.tg))) {
    say(w.id === 'radar' ? 'Önünde radar hedefi yok' : 'Önünde gemi ya da bina yok', 1);
    return;
  }
  if (w.laz) return lazBas();
  S.mis--;
  if (w.salvo) {
    S.salvo = { n: w.salvo, t: 0, w };
    return;
  }
  const ok = S.tg && S.lt >= lockT(w);
  if (w.multi) {
    const l = targets()
      .filter(o => o.p.distanceTo(S.p) < w.range && gorur(o) && t2.copy(o.p).sub(S.p).normalize().dot(fwd) > 0.6)
      .sort((a, b) => (a === S.tg ? -1 : b === S.tg ? 1 : a.p.distanceTo(S.p) - b.p.distanceTo(S.p)));
    for (let q = 0; q < w.multi; q++) {
      t2.copy(fwd);
      t2.x += R1(0.5);
      t2.y += R1(0.3);
      t2.z += R1(0.5);
      launch(misPos(q), t2, true, l.length ? l[q % l.length] : null, misOpt(w));
    }
    noise(0.8, 1100, 0.3);
    return;
  }
  misPos();
  t2.copy(fwd);
  if (!w.mt && S.tg) {
    lead(S.p, S.tg, w.ms, t2).sub(S.p).normalize();
    if (t2.dot(fwd) < 0.98) t2.copy(fwd);
  }
  launch(tmp, t2, true, ok ? S.tg : null, misOpt(w));
  noise(0.8, 900, 0.25);
  if (!ok && w.mt) say('Kilitsiz atış', 0.8);
};
/* kanat altından çıkış noktası, sırayla sağ ve sol */
const misPos = (q = 0) => {
  const s = (S.ms = -(S.ms || 1)) * (1 + (q >> 1) * 0.5);
  tmp.copy(S.p);
  tmp.x += Math.cos(S.yaw) * s * 2.5;
  tmp.z -= Math.sin(S.yaw) * s * 2.5;
  tmp.y -= 0.6;
  return tmp;
};
const misOpt = w => ({
  sp0: S.v + 30,
  ms: w.ms,
  mt: w.mt,
  md: w.md,
  blast: Math.max((mission && mission.minBlast) || 0, w.blast),
  l: w.l,
  w: w.id === 'std' ? null : w,
});
/* roket yağmuru: art arda, hafif dağınık */
const salvoStep = dt => {
  const v = S.salvo;
  if (!v || (v.t -= dt) > 0) return;
  v.t = 0.07;
  misPos();
  t2.copy(fwd);
  if (S.tg) {
    lead(S.p, S.tg, v.w.ms, t2).sub(S.p).normalize();
    if (t2.dot(fwd) < 0.97) t2.copy(fwd);
  }
  t2.x += R1(0.05);
  t2.y += R1(0.04);
  t2.z += R1(0.05);
  launch(tmp, t2, true, null, misOpt(v.w));
  noise(0.3, 1300, 0.16);
  if (--v.n < 1) S.salvo = null;
};
const fireFla = () => {
  if (S.mode !== 'fly' || paused || S.dead || S.film || S.fla < 1) return;
  S.fla--;
  for (let q = 0; q < 10; q++)
    puff(
      S.p.x,
      S.p.y - 1,
      S.p.z,
      q % 2 ? 0xffffff : 0xffc53d,
      3,
      1.5,
      -fwd.x * 10 + R1(50),
      R1(20) - 6,
      -fwd.z * 10 + R1(50),
      0,
      -14,
    );
  const f = { p: S.p.clone(), v: 0, yaw: 0, pit: 0, hp: 1, l: 2 };
  flares.push(f);
  for (const m of missiles) if (!m.own && Math.random() < 0.9) m.tg = f;
  tuzakGordu();
  noise(0.4, 2600, 0.14);
};
