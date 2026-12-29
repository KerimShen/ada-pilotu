/* Savaş helikopterleri. st "esc" iken alarm verilene kadar f.escort(f,dt) ile eşlik eder. */
const addHeli = (x, z, i) => {
  const m = new T.Mesh(heliG, phong),
    r = new T.Mesh(rotorG, matV);
  r.position.y = 2.75;
  m.add(r);
  m.scale.setScalar(1.7);
  m.rotation.order = 'YXZ';
  scene.add(m);
  foes.push({
    air: true,
    heli: true,
    n: 'Savaş helikopteri',
    m,
    rot: r,
    rs: 0,
    p: V(x, 8.4, z),
    vel: V(),
    yaw: R1(1),
    pit: 0,
    bank: 0,
    v: 0,
    hp: 130,
    mh: 130,
    r: 8,
    pt: 250,
    st: 'park',
    tm: 1.5 + i * 2.5,
    side: i % 2 ? 1 : -1,
    gt: 2,
    bn: 0,
    mt: 7 + i * 4,
    h: 55 + i * 22,
    top: 150,
  });
};
const heliStep = (f, dt) => {
  f.rot.rotation.y += f.rs * dt;
  if (f.st === 'esc') {
    if (f.hp < f.mh) S.alert = true;
    if (S.alert) f.st = 'go';
    else {
      f.escort(f, dt);
      return;
    }
  }
  if (f.st === 'park') {
    if (!S.alert) return;
    f.rs = Math.min(26, f.rs + dt * 9);
    if ((f.tm -= dt) > 0) return;
    f.st = 'up';
    if (f.side > 0) say('Helikopterler havalanıyor', 1.6);
  }
  f.rs = Math.min(26, f.rs + dt * 9);
  /* prey: saldıracağı dost; oyuncu yaklaşırsa ona döner */
  const P = f.prey && alive(f.prey) && (S.dead || S.p.distanceTo(f.p) > 280) ? f.prey : S;
  tmp.copy(P.p).sub(f.p);
  const d = tmp.length(),
    hd = Math.hypot(tmp.x, tmp.z) || 1,
    ux = tmp.x / hd,
    uz = tmp.z / hd;
  let wx = 0,
    wz = 0;
  if (f.st === 'up') {
    if (f.p.y > 42) f.st = 'go';
  } else {
    const w = hd > 250 ? 1 : hd < 130 ? -0.8 : 0.1;
    f.tm -= dt;
    if (f.tm < 0) {
      f.tm = 3 + Math.random() * 3;
      f.side = -f.side;
    }
    wx = (ux * w - uz * f.side * 0.7) * 36;
    wz = (uz * w + ux * f.side * 0.7) * 36;
  }
  const sk = ZO && P === S ? heliZeka(f, dt) : null;
  if (sk) {
    const x = sk.x - f.p.x,
      z = sk.z - f.p.z,
      h = Math.max(20, Math.hypot(x, z));
    wx = (x / h) * 44;
    wz = (z / h) * 44;
  }
  const ty = Math.max(
      ground(f.p.x + f.vel.x * 2, f.p.z + f.vel.z * 2) + (sk ? 16 : 38),
      sk ? sk.y : f.st === 'up' ? 60 : P === S ? clamp(S.p.y * 0.85, f.h, f.top) : f.h,
    ),
    k = Math.min(1, dt * 1.3);
  f.vel.x = lerp(f.vel.x, wx, k);
  f.vel.z = lerp(f.vel.z, wz, k);
  f.vel.y = lerp(f.vel.y, clamp((ty - f.p.y) * 0.7, -14, 15), k);
  f.p.addScaledVector(f.vel, dt);
  f.v = f.vel.length();
  const e = wrap(Math.atan2(-tmp.x, -tmp.z) - f.yaw);
  if (f.st !== 'up' || f.p.y > 25) f.yaw += clamp(e * 2, -1.3, 1.3) * dt;
  f.pit = lerp(f.pit, -0.007 * (f.vel.x * -Math.sin(f.yaw) - f.vel.z * Math.cos(f.yaw)), k);
  f.bank = lerp(f.bank, -0.008 * (f.vel.x * Math.cos(f.yaw) - f.vel.z * Math.sin(f.yaw)), k);
  if (((S.dead || S.ground) && P === S) || f.st !== 'go') return;
  const st = J.stl || 1;
  if (Math.abs(e) < 0.4 && d < 430 * st && (P !== S || gordu(f)) && (f.gt -= dt) <= 0) {
    if (!f.bn) f.bn = 8;
    f.bn--;
    f.gt = f.bn ? 0.1 : (2 + Math.random() * 1.5) * Z.rel;
    if (P !== S) shootAt(f.p.clone(), P, 3, 0.07);
    else {
      lead(f.p, S, 360, tmp).sub(f.p).normalize();
      const q = 0.055 * Z.spr;
      tmp.x += R1(q);
      tmp.y += R1(q);
      tmp.z += R1(q);
      shoot(t3.copy(f.p).addScaledVector(tmp, 8), tmp, 360, false, f.strong ? 4 : 2.5, 1.4);
    }
    if (d < 320) noise(0.05, 900, 0.06);
  }
  f.mt -= dt;
  if (
    f.mt <= 0 &&
    Math.abs(e) < 0.35 &&
    d < 620 * st &&
    d > 140 &&
    (P !== S || gordu(f)) &&
    (P === S ? fuzeBos() : !missiles.some(m => m.tg === P))
  ) {
    f.mt = (f.strong ? 9 : 13) * Z.rel;
    tmp.copy(P.p).sub(f.p).normalize();
    launch(f.p, tmp, false, P, { ...ED, md: f.strong ? 28 : 22 });
    noise(0.6, 800, 0.12);
  }
  if (d < 9 && P === S) {
    hit(f, 999);
    hurtMe(80, 'Helikoptere çarptın');
  }
  if (f.hp < f.mh * 0.45 && (f.sm = (f.sm || 0) - dt) <= 0) {
    f.sm = 0.08;
    puff(f.p.x, f.p.y, f.p.z, 0x5a5054, 2.8, 1, 0, 3, 0, 3, 0, 0.6);
  }
};
