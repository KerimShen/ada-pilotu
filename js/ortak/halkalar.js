/* Halka turu ve serbest uçuş: halkalar ve balonlar. */
const ringG = new T.TorusGeometry(1, 0.075, 10, 40),
  ringA = new T.MeshBasicMaterial({ color: 0xff6a13 }),
  ringB = new T.MeshBasicMaterial({ color: 0xfff1d8, transparent: true, opacity: 0.65 });
const balG = merge([
  [ball(3.4), 0xe23b5a, M(0, 0, 0, 0, 0, 0, 1, 1.18, 1)],
  [new T.ConeGeometry(0.7, 1, 8), 0xb0243f, M(0, -4.3)],
  [cyl(0.06, 0.06, 7, 4), 0xffffff, M(0, -8)],
]);
const wipe = () => {
  route.forEach(r => scene.remove(r.m));
  bals.forEach(b => scene.remove(b));
  route = [];
  bals = [];
};
const addRing = () => {
  const l = route[route.length - 1],
    n = S.rings + route.length,
    R = Math.max(15, 25 - n * 0.3);
  let a,
    x,
    z,
    y,
    d,
    best = null;
  for (let k = 0; k < 20; k++) {
    if (l) {
      a = l.a + (Math.random() - 0.5) * (Math.min(1.1, 0.4 + n * 0.03) + k * 0.14);
      d = 340;
      x = l.x - Math.sin(a) * d;
      z = l.z - Math.cos(a) * d;
      y = l.y + (Math.random() - 0.5) * Math.min(110, 50 + n * 3);
    } else {
      a = S.yaw;
      d = S.ground ? 560 : 380;
      x = S.p.x - Math.sin(a) * d;
      z = S.p.z - Math.cos(a) * d;
      y = S.ground ? 75 : S.p.y;
    }
    y = clamp(y, 48, 200);
    for (let q = 0; q <= 10; q++) {
      const b = d * (1 - q / 10);
      for (const o of [-30, 0, 30])
        y = Math.max(
          y,
          ground(x + Math.sin(a) * b + Math.cos(a) * o, z + Math.cos(a) * b - Math.sin(a) * o) * (q > 6 ? 1 : 0.75) +
            R +
            16,
        );
    }
    /* iki halka arasındaki düz hat dağa girmesin */
    if (!l) break;
    let bad = Math.max(0, Math.abs(y - l.y) - 110) * 0.2;
    for (let q = 1; q <= 20; q++) {
      const t = q / 16,
        px = lerp(l.x, x, t),
        pz = lerp(l.z, z, t),
        py = lerp(l.y, y, t) - 16;
      for (const o of [-32, 0, 32]) if (ground(px + Math.cos(a) * o, pz - Math.sin(a) * o) > py) bad++;
    }
    if (!best || bad < best.bad) best = { bad, a, x, y, z };
    if (!bad) break;
  }
  if (best) ({ a, x, y, z } = best);
  const m = new T.Mesh(ringG, ringB);
  m.position.set(x, y, z);
  m.rotation.y = a;
  m.scale.setScalar(R);
  scene.add(m);
  route.push({ m, x, y, z, a, R });
  if (l && Math.random() < 0.6) {
    const b = new T.Mesh(balG, matV),
      o = (Math.random() - 0.5) * 50;
    b.position.set((x + l.x) / 2 + Math.cos(a) * o, 0, (z + l.z) / 2 - Math.sin(a) * o);
    b.position.y = Math.max((y + l.y) / 2 + (Math.random() - 0.5) * 20, ground(b.position.x, b.position.z) + 22);
    scene.add(b);
    bals.push(b);
  }
};
/* istenen yere halka ve balon (eğitim) */
const ringAt = (x, y, z, a, R) => {
  const m = new T.Mesh(ringG, route.length ? ringB : ringA);
  m.position.set(x, y, z);
  m.rotation.y = a;
  m.scale.setScalar(R);
  scene.add(m);
  route.push({ m, x, y, z, a, R });
};
const balAt = (x, y, z) => {
  const b = new T.Mesh(balG, matV);
  b.position.set(x, y, z);
  scene.add(b);
  bals.push(b);
};
const fill = () => {
  if (war()) return;
  while (route.length < 4) addRing();
  route[0].m.material = ringA;
};

const popBal = q => {
  S.pops++;
  if (S.kind === 'ring') S.score += 25;
  burst(q.position, 14, [0xe23b5a, 0xffffff], 35);
  tone(900, 0.09, 0, 'square', 0.1);
  say(S.kind === 'ring' ? 'Balon +25' : 'Pat!', 0.8);
  scene.remove(q);
  bals = bals.filter(b => b !== q);
};
