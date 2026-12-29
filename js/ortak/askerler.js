/* Askerler: koşma, nişan alma, ateş, ölme ve çizim. */
const MN = 64,
  inA = new T.InstancedMesh(manA, matF, MN),
  inB = new T.InstancedMesh(manB, matF, MN),
  inL = new T.InstancedMesh(legG, matF, MN * 2);
for (const i of [inA, inB, inL]) {
  i.frustumCulled = false;
  i.count = 0;
  scene.add(i);
}
/* düz üs zemininde koşan asker; rk roketli */
const addMan = (x, z, dx, rk) => {
  if (men.length < MN)
    men.push({
      x,
      y: 5.2,
      z,
      tx: x + dx + R1(70),
      tz: z + 18 + Math.random() * 50,
      rk: rk === undefined ? Math.random() < 0.3 : rk,
      st: 'run',
      yaw: 0,
      t: Math.random() * 9,
      gt: 1 + Math.random() * 2,
      bn: 0,
      sp: 13 + Math.random() * 4,
    });
};
const killMan = (m, from) => {
  m.st = 'dead';
  m.dt = 0;
  const a = Math.atan2(m.x - from.x, m.z - from.z);
  m.vx = Math.sin(a) * 12;
  m.vz = Math.cos(a) * 12;
  m.vy = 13;
  S.men++;
  S.score += 10;
};
const manStep = dt => {
  const st = J.stl || 1,
    rough = mission && mission.rough;
  for (const m of men) {
    m.t += dt;
    if (m.st === 'dead') {
      m.dt += dt;
      const fl = rough ? ground(m.x, m.z) : 5.2;
      if (m.y > fl + 0.05 || m.vy > 0) {
        m.vy -= 34 * dt;
        m.x += m.vx * dt;
        m.z += m.vz * dt;
        m.y = Math.max(fl, m.y + m.vy * dt);
      }
      continue;
    }
    if (m.st === 'run') {
      const x = m.tx - m.x,
        z = m.tz - m.z,
        d = Math.hypot(x, z);
      if (d < 2) {
        m.st = 'aim';
        m.mv = 5 + Math.random() * 7;
      } else {
        m.yaw = Math.atan2(-x, -z);
        m.x += (x / d) * m.sp * dt;
        m.z += (z / d) * m.sp * dt;
        if (rough) m.y = ground(m.x, m.z);
      }
      continue;
    }
    tmp.set(S.p.x - m.x, S.p.y - m.y, S.p.z - m.z);
    const d = tmp.length();
    m.yaw = Math.atan2(-tmp.x, -tmp.z);
    if ((m.mv -= dt) < 0) {
      m.st = 'run';
      m.tx = m.x + R1(rough ? 26 : 50);
      m.tz = m.z + R1(rough ? 26 : 50);
      if (mission && mission.manTurn) mission.manTurn(m);
    }
    if (S.dead || S.ground || (m.gt -= dt) > 0) continue;
    const from = t3.set(m.x, m.y + 3.4, m.z).clone(),
      q = (m.rk ? 0.05 : 0.085) * Z.spr;
    if (m.rk) {
      m.gt = 5 + Math.random() * 5;
      if (d < 420 * st && d > 50 && gordu(m)) {
        lead(from, S, 115, tmp).sub(from).normalize();
        tmp.x += R1(q * 2);
        tmp.y += R1(q * 2);
        tmp.z += R1(q * 2);
        launch(from, tmp, false, null, { sp0: 60, ms: 125, mt: 0, md: 10, blast: 7, l: 4 });
        if (d < 300) noise(0.4, 900, 0.1);
      }
    } else if (d < 360 * st && gordu(m)) {
      if (!m.bn) m.bn = 4;
      m.bn--;
      m.gt = m.bn ? 0.12 : 1.6 + Math.random() * 2;
      lead(from, S, 330, tmp).sub(from).normalize();
      tmp.x += R1(q * 2);
      tmp.y += R1(q * 2);
      tmp.z += R1(q * 2);
      shoot(from, tmp, 330, false, 1, 1.2);
    } else m.gt = 0.5;
  }
  men = men.filter(m => m.st !== 'dead' || m.dt < 4);
};
const mA = new T.Matrix4(),
  mB = new T.Matrix4(),
  qE = new T.Euler(0, 0, 0, 'YXZ'),
  qQ = new T.Quaternion(),
  SC = V(2, 2, 2);
/* asker listesini üç çizim kümesine yaz: tüfekli, roketli, bacaklar */
const menInto = (men, inA, inB, inL) => {
  let a = 0,
    b = 0,
    l = 0;
  for (const m of men) {
    const dead = m.st === 'dead',
      run = m.st === 'run';
    qE.set(dead ? -Math.min(1.57, m.dt * 4) : run ? -0.16 : 0.12, m.yaw, 0);
    mA.compose(
      tmp.set(m.x, m.y + (run ? Math.abs(Math.sin(m.t * 11)) * 0.25 : 0) + (dead ? 0.4 : 0), m.z),
      qQ.setFromEuler(qE),
      SC,
    );
    if (m.rk) inB.setMatrixAt(b++, mA);
    else inA.setMatrixAt(a++, mA);
    for (const s of [-1, 1]) {
      mB.makeRotationX(run ? Math.sin(m.t * 11) * s * 0.85 : s * 0.22);
      mB.setPosition(s * 0.14, 0.97, 0);
      inL.setMatrixAt(l++, mB.premultiply(mA));
    }
  }
  inA.count = a;
  inB.count = b;
  inL.count = l;
  for (const i of [inA, inB, inL]) i.instanceMatrix.needsUpdate = true;
};
const manDraw = () => menInto(men, inA, inB, inL);
