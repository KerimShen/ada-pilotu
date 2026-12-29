/* Bombalama, düşüş noktası tahmini ve mantar bulutlu dev patlama. */
const GR = 34,
  imp = V(),
  impOk = { v: false, t: 0 },
  impR = new T.Mesh(
    new T.RingGeometry(0.9, 1, 48).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xff7a1a, transparent: true, opacity: 0.9, depthTest: false, side: T.DoubleSide }),
  ),
  impD = new T.Mesh(
    new T.CircleGeometry(1, 24).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ color: 0xffc53d, depthTest: false, transparent: true }),
  );
impR.renderOrder = impD.renderOrder = 5;
scene.add(impR, impD);
/* bombanın patlayacağı yükseklik: arazi ya da görevin çatısı (dam) */
const zeminB = (x, z) => Math.max(ground(x, z), mission && mission.dam ? mission.dam(x, z) : 0);
const predict = () => {
  impOk.v = false;
  if (!J.bomb || B.asili || S.ground || S.dead || S.mode !== 'fly') return;
  let x = S.p.x,
    y = S.p.y - 2,
    z = S.p.z,
    vy = fwd.y * S.v;
  const vx = fwd.x * S.v,
    vz = fwd.z * S.v,
    h = 0.06;
  for (let t = 0; t < 14; t += h) {
    vy -= GR * h;
    x += vx * h;
    y += vy * h;
    z += vz * h;
    const g = zeminB(x, z);
    if (y <= g) {
      imp.set(x, g + 1, z);
      impOk.v = true;
      impOk.t = t;
      break;
    }
  }
};
/* ---------- Napalm: yerde yanan ateş öbekleri ---------- */
let atesler = [];
const atesG = new T.CircleGeometry(1, 20).rotateX(-Math.PI / 2),
  atesM = new T.MeshBasicMaterial({
    color: 0xff6a1a,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -6,
  });
const atesSil = () => {
  atesler.forEach(a => scene.remove(a.m));
  atesler = [];
};
const napalmYak = b => {
  const l = Math.hypot(b.v.x, b.v.z) || 1;
  for (let q = 0; q < b.b.yak; q++) {
    const x = b.p.x + (b.v.x / l) * (q - 0.5) * 24,
      z = b.p.z + (b.v.z / l) * (q - 0.5) * 24,
      m = new T.Mesh(atesG, atesM);
    m.position.set(x, ground(x, z) + 0.9, z);
    m.scale.setScalar(0.1);
    scene.add(m);
    atesler.push({ m, p: m.position, k: b.b.dmg / 90, t: -q * 0.12, vt: 0, sm: 0 });
  }
  while (atesler.length > 20) scene.remove(atesler.shift().m);
  noise(1.6, 700, 0.35);
};
const atesStep = dt => {
  for (const a of atesler) {
    if ((a.t += dt) < 0) continue;
    a.m.scale.setScalar(Math.max(0.1, 19 * Math.min(1, a.t * 3, (7 - a.t) * 1.2)) * (0.94 + Math.sin(a.t * 17) * 0.06));
    if ((a.sm -= dt) <= 0) {
      a.sm = 0.1;
      const k = Math.random();
      puff(
        a.p.x + R1(26),
        a.p.y + 2,
        a.p.z + R1(26),
        k < 0.4 ? 0xffc24a : k < 0.8 ? 0xff7a22 : 0x3a3235,
        6 + k * 4,
        0.7 + k * 0.5,
        R1(4),
        14 + k * 8,
        R1(4),
        3,
        0,
        0.85,
      );
    }
    if ((a.vt -= dt) <= 0) {
      a.vt = 0.35;
      cevre(a.p, 14, 7, true);
      for (const o of targets()) if (!o.air && gap(a.p, o) < 15) hit(o, 19 * a.k);
      for (const m of men)
        if (m.st !== 'dead' && Math.hypot(m.x - a.p.x, m.z - a.p.z) < 20 && Math.abs(m.y - a.p.y) < 12) killMan(m, a.p);
    }
    if (a.t > 7) {
      scene.remove(a.m);
      a.off = 1;
    }
  }
  atesler = atesler.filter(a => !a.off);
};
/* ---------- Paraşütlü mayın ---------- */
const parasutG = merge([
  [new T.SphereGeometry(3.4, 12, 5, 0, 6.283, 0, 1.25), 0xf2e6cc, M(0, 3.4)],
  [new T.SphereGeometry(3.45, 12, 2, 0, 6.283, 0, 0.45), 0xd3301f, M(0, 3.4)],
  ...[0, 1, 2, 3].map(k => [
    cyl(0.05, 0.05, 5, 3),
    DARK,
    M(
      Math.sin(k * 1.571) * 1.5,
      2.3,
      Math.cos(k * 1.571) * 1.5,
      Math.cos(k * 1.571) * 0.62,
      0,
      -Math.sin(k * 1.571) * 0.62,
    ),
  ]),
]);
const parasutM = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
const mayinStep = (b, dt) => {
  const k = Math.exp(-dt * (b.t > 0.35 ? 2.6 : 0.4));
  b.v.x *= k;
  b.v.z *= k;
  b.v.y = b.t > 0.35 ? lerp(b.v.y, -4.5, Math.min(1, dt * 3)) : b.v.y - GR * dt;
  if (b.t > 0.35 && !b.ps) {
    b.ps = new T.Mesh(parasutG, parasutM);
    scene.add(b.ps);
    noise(0.2, 1500, 0.12);
  }
  if (b.ps) {
    b.ps.position.copy(b.p);
    b.ps.rotation.z = Math.sin(b.t * 1.7) * 0.12;
  }
  /* yaklaşan düşmanda patlar */
  if (b.t > 0.8 && targets().some(o => gap(b.p, o) < 27)) b.tet = 1;
  if (b.t > 22) b.tet = 1;
};
const dropBomb = () => {
  if (S.mode !== 'fly' || paused || S.dead || S.ground || S.film || !J.bomb) return;
  if (S.bm < 1) {
    say('Bomba yükleniyor', 0.8);
    return;
  }
  S.bm--;
  const m = new T.Mesh(bombG, matV);
  m.scale.setScalar(1.5 * (B.s || 1));
  scene.add(m);
  bombs.push({ m, b: B, p: S.p.clone().setY(S.p.y - 2), v: fwd.clone().multiplyScalar(S.v), t: 0 });
  tone(240, 0.12, 0, 'square', 0.06);
  noise(0.25, 500, 0.12);
};
const bombStep = dt => {
  if (J.bomb && S.bm < bombMax() && (S.br += dt * (mission ? mission.reload : 1)) >= B.rel) {
    S.br = 0;
    S.bm++;
  }
  atesStep(dt);
  for (const b of [...bombs]) {
    b.t += dt;
    if (b.b.asili) mayinStep(b, dt);
    else b.v.y -= GR * dt;
    b.p.addScaledVector(b.v, dt);
    b.m.position.copy(b.p);
    b.m.lookAt(tmp.copy(b.p).sub(b.v));
    const g = zeminB(b.p.x, b.p.z);
    if (b.b.split && !b.kid && b.p.y - g < 48 && b.v.y < 0) {
      for (let q = 0; q < b.b.split; q++) {
        const m = new T.Mesh(bombG, matV);
        m.scale.setScalar(0.7);
        scene.add(m);
        bombs.push({
          m,
          b: b.b,
          kid: true,
          p: b.p.clone(),
          v: V(b.v.x * 0.75 + R1(75), b.v.y * 0.7 + R1(14), b.v.z * 0.75 + R1(75)),
          t: 0,
        });
      }
      burst(b.p, 10, [0xffc53d], 30);
      noise(0.15, 1800, 0.2);
      scene.remove(b.m);
      b.off = 1;
      continue;
    }
    const wet = height(b.p.x, b.p.z) < 0;
    if (b.p.y <= g + 0.5 || b.tet || tgs.some(o => alive(o) && gap(b.p, o) < -o.r * 0.2)) {
      b.off = 1;
      scene.remove(b.m);
      const near = clamp(1 - S.p.distanceTo(b.p) / 900, 0.15, 1);
      if (b.b.mega) nuke(b.p, 0.62);
      else {
        blast(b.p, b.b.k, wet);
        S.shake = Math.max(S.shake, near * near * 0.9);
        if (b.b.yak) napalmYak(b);
        if (!b.kid && !b.b.asili && S.p.distanceTo(b.p) < b.b.R * 0.8) hurtMe(35, 'Kendi bombana yakalandın');
      }
      boom(false, near * (b.kid ? 0.35 : 1));
      area(b.p, b.b.R, b.b.dmg);
      cevre(b.p, b.b.R, b.b.dmg, true);
    }
  }
  for (const b of bombs) if (b.off && b.ps) scene.remove(b.ps);
  bombs = bombs.filter(b => !b.off);
};
/* ---------- Dev patlama: mantar bulut ve şok dalgası ---------- */
const lump = (n, r, h, s) =>
  merge(
    [...Array(n)].map((_, q) => [
      new T.IcosahedronGeometry(1, 1),
      0xffffff,
      M(
        Math.cos(q * 2.4) * r * (0.4 + rnd(q, 1, 1) * 0.6),
        (rnd(q, 2, 2) - 0.5) * h,
        Math.sin(q * 2.4) * r * (0.4 + rnd(q, 3, 3) * 0.6),
        q,
        q * 2,
        0,
        s * (0.7 + rnd(q, 4, 4) * 0.5),
      ),
    ]),
  );
const capG = lump(18, 0.85, 0.5, 0.5),
  stemG = lump(16, 0.2, 2, 0.26),
  shG = new T.TorusGeometry(1, 0.035, 8, 60).rotateX(Math.PI / 2),
  sphG = new T.IcosahedronGeometry(1, 3),
  C1 = new T.Color(0xffe9a8),
  C2 = new T.Color(0xff7a22),
  C3 = new T.Color(0x54484a);
const nuke = (p, k) => {
  const g = new T.Group(),
    mk = (G, o, basic) => {
      const m = new T.Mesh(
        G,
        new T[basic ? 'MeshBasicMaterial' : 'MeshLambertMaterial']({
          color: 0xffffff,
          transparent: true,
          opacity: o,
          depthWrite: !basic,
          flatShading: !basic,
        }),
      );
      g.add(m);
      return m;
    };
  const n = {
    g,
    p: p.clone().setY(Math.max(4, ground(p.x, p.z))),
    k,
    t: 0,
    r: 8,
    cap: mk(capG, 1),
    stem: mk(stemG, 1),
    ring: mk(shG, 0.9, true),
    ball: mk(sphG, 1, true),
    dn: new Set(),
  };
  g.position.copy(n.p);
  scene.add(g);
  nukes.push(n);
  flash = 0.95 * clamp(1.3 - S.p.distanceTo(p) / 1500, 0.3, 1);
  S.shake = Math.max(S.shake, 1.6 * k);
  noise(3.2, 260, 1);
  tone(36, 2.4, 0, 'sine', 0.6);
  try {
    navigator.vibrate && navigator.vibrate([200, 60, 200]);
  } catch (e) {}
};
let flash = 0;
const nukeStep = dt => {
  for (const n of nukes) {
    n.t += dt;
    const t = n.t,
      k = n.k,
      R = 235 * k,
      e = 1 - Math.exp(-t * 0.75),
      f = clamp((11 - t) / 4, 0, 1);
    n.r += 150 * dt;
    tc.copy(C1)
      .lerp(C2, clamp(t * 0.7, 0, 1))
      .lerp(C3, clamp((t - 1.6) / 3, 0, 1));
    const em = clamp(1 - t / 4.5, 0, 1) * 0.8;
    for (const m of [n.cap, n.stem]) {
      m.material.color.copy(tc);
      m.material.emissive.copy(tc).multiplyScalar(em);
      m.material.opacity = f;
    }
    n.cap.position.y = (12 + 105 * e) * k;
    n.cap.scale.set((14 + 44 * e) * k, (12 + 27 * e) * k, (14 + 44 * e) * k);
    n.cap.rotation.y = t * 0.12;
    n.stem.position.y = n.cap.position.y * 0.48;
    n.stem.scale.set((16 + 16 * e) * k, n.cap.position.y * 0.62, (16 + 16 * e) * k);
    n.ball.scale.setScalar((10 + 75 * Math.min(1, t * 1.6)) * k);
    n.ball.material.opacity = clamp(1 - t * 1.3, 0, 1);
    n.ball.visible = t < 0.8;
    n.ring.scale.set(n.r, n.r * 2, n.r);
    n.ring.position.y = 3;
    n.ring.material.opacity = clamp(1 - n.r / R, 0, 1) * 0.9;
    n.ring.visible = n.r < R;
    if (n.r < R) {
      for (const o of targets())
        if (!o.main && !n.dn.has(o) && n.p.distanceTo(o.p) < Math.min(n.r, R * 0.5)) {
          n.dn.add(o);
          hit(o, 400);
        }
      for (const m of men)
        if (m.st !== 'dead' && Math.hypot(m.x - n.p.x, m.z - n.p.z) < Math.min(n.r, R * 0.6)) killMan(m, n.p);
      if (!n.me && !S.dead) {
        const d = S.p.distanceTo(n.p);
        if (d < n.r) {
          n.me = 1;
          const u = 1 - d / R;
          S.shake = Math.max(S.shake, 1.4 * u + 0.3);
          hurtMe(J.hp * 1.15 * u, 'Patlamaya yakalandın');
        }
      }
    }
    if (t > 11) {
      scene.remove(n.g);
      n.off = 1;
    }
  }
  nukes = nukes.filter(n => !n.off);
  flash = Math.max(0, flash - dt * 0.9);
};
