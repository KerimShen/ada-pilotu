/* Örümcek İstilası: robot örümcekler şehrimizi sardı. Şehrin canı hem onların hem de bizim yanlış atışlarımızla azalır. */
let OR =
    null /* ph evre, w dalga, can şehir canı, sira çıkacak örümcek, A Örümcek Ana, U UFO, pals askerler, siv siviller */,
  orB = [] /* binalar: x z, a b yarı en ve boy, h anlık ve H ilk yükseklik, hp, i ağdaki sırası */,
  orBl = null /* bloktan binalara */,
  orS = null; /* örümceklerin çizim kümeleri */
const ORN = 34 /* aynı anda en çok örümcek */,
  ORC = { max: 3000, bina: 120, kese: 210, ana: 1150, ufo: 1100 };
const SOK = k => (k + 0.5) * GP;

/* --- Yıkılabilen şehir --- */
const orY = (x, z) => {
  if (Math.abs(x) > GA * 1.2 || Math.abs(z - GZ) > GA * 1.2) return null;
  let h = gZemin(x, z);
  if (h !== 5 || !orBl) return h;
  const l = orBl.get(Math.round(x / GP) + ',' + Math.round((z - GZ) / GP));
  if (l) for (const b of l) if (Math.abs(x - b.x) < b.a && Math.abs(z - b.z) < b.b) h = Math.max(h, 5 + b.h);
  return h;
};
const orKurB = () => {
  orB = [];
  orBl = new Map();
  for (let i = -6; i <= 6; i++)
    for (let j = -6; j <= 6; j++) {
      const l = blokB(i, j).map(([x, z, a, b, h]) => ({
        x,
        z,
        a,
        b,
        h,
        H: h,
        hp: ORC.bina,
        bi: i,
        bj: j,
        n: 0,
        i: orB.length,
      }));
      l.forEach((b, q) => (b.i = orB.length + q));
      orB.push(...l);
      orBl.set(i + ',' + j, l);
    }
};
/* binanın 30 köşesini k kadar yere batırır */
const orBat = (b, dy) => {
  const p = sehir.g.children[1].geometry.attributes.position;
  for (let q = b.i * 30; q < b.i * 30 + 30; q++) p.setY(q, p.getY(q) - dy);
  p.needsUpdate = true;
};
/* binaya hasar: v ver, şehir de aynı kadar can kaybeder. ucuz: ezilen bina şehre daha az yazar */
const orHas = (b, v, ucuz) => {
  if (b.hp <= 0 || !OR || OR.ph === 'son') return 0;
  const d = Math.min(b.hp, v);
  b.hp -= d;
  OR.can -= ucuz || d;
  if (b.hp <= 0) {
    b.t = 0;
    OR.dus.push(b);
    const k = clamp(1.2 - S.p.distanceTo(t3.set(b.x, 20, b.z)) / 900, 0.12, 1);
    noise(1.8, 300, 0.5 * k);
    S.shake = Math.max(S.shake, 0.5 * k);
    blast(t3.set(b.x, 5 + b.h * 0.5, b.z), 2);
    if (!ucuz && !b.ben) say('Bir bina çöktü!', 1.4);
  }
  return d;
};
const orToz = (b, n) => {
  for (let q = 0; q < n; q++) {
    const e = Math.random() < 0.5;
    puff(
      b.x + (e ? (Math.random() < 0.5 ? -b.a : b.a) : R1(b.a * 2)),
      6 + Math.random() * 6,
      b.z + (e ? R1(b.b * 2) : Math.random() < 0.5 ? -b.b : b.b),
      q % 3 ? 0xb9ada0 : 0x7d746c,
      11,
      2.4,
      R1(30),
      9 + R1(10),
      R1(30),
      11,
      0,
      0.65,
    );
  }
};
const orYikStep = dt => {
  for (const b of OR.dus) {
    const o = b.t;
    b.t = Math.min(1, b.t + dt / 1.7);
    const y0 = b.H * o * o,
      y1 = b.H * b.t * b.t;
    orBat(b, (y1 - y0) * ((b.H + 4) / b.H));
    b.h = Math.max(0, b.H - y1);
    if (dt) orToz(b, 2);
    if (b.t >= 1) {
      b.h = 0;
      orMoloz(b);
      orToz(b, 10);
      OR.yng.push(b);
      if (OR.yng.length > 9) OR.yng.shift();
    }
  }
  OR.dus = OR.dus.filter(b => b.t < 1);
  if (OR.yng.length && (OR.yt -= dt) <= 0) {
    OR.yt = 0.13;
    const b = OR.yng[(Math.random() * OR.yng.length) | 0];
    puff(b.x + R1(b.a), 8, b.z + R1(b.b), Math.random() < 0.35 ? 0xff8a2a : 0x3a3538, 7, 2.8, 4, 13, 0, 6, 0, 0.7);
  }
};
const orMoloz = b => {
  const I = orS.mol;
  if (I.count < I.instanceMatrix.count) I.setMatrixAt(I.count++, M(b.x, 5, b.z, 0, b.i, 0, b.a / 9, 1.5, b.b / 9));
  I.instanceMatrix.needsUpdate = true;
};
const molozG = merge([
  [box(15, 2.2, 14), 0x7d746c, M(0, 0.7, 0, 0.08, 0.3, 0.1)],
  [box(9, 3.4, 8), 0x8d8379, M(-3, 2, 2, 0.3, 0.6, 0.25)],
  [box(6, 5, 3), 0x5f5852, M(4, 2, -3, 0.5, 1.2, 0.4)],
  [box(2, 7, 2), 0x6d6660, M(5, 3, 4, 0.5, 0, 0.6)],
  [box(8, 1, 6), 0x9a9086, M(1, 4, 0, 0.5, 0.2, -0.3)],
]);
/* oyuncunun ateşi: yanlış yere giden her şey şehrin canından yer */
const orCevre = (p, R, d, yer) => {
  if (!OR || OR.ph === 'son') return;
  const kat = R ? (yer ? 0.14 : 0.05) : 0.06,
    r = R * 0.75;
  let top = 0;
  for (const b of orB) {
    if (b.hp <= 0 || Math.abs(b.x - p.x) > r + 40 || Math.abs(b.z - p.z) > r + 40) continue;
    const u = Math.hypot(
      Math.max(0, Math.abs(p.x - b.x) - b.a),
      Math.max(0, Math.abs(p.z - b.z) - b.b),
      Math.max(0, p.y - 5 - b.h),
    );
    if (u > Math.max(2, r)) continue;
    /* tek patlama şehrin en çok beşte birini götürür */
    if (top > ORC.max * 0.2) break;
    const v = d * kat * (R ? 1 - (0.6 * u) / Math.max(2, r) : 1);
    b.ben = 1;
    top += orHas(b, v);
  }
  yanlisAtis(OR, top, ORC.max, 'Şehrimizi');
};

/* --- Örümcekler --- */
/* b binasının bir yüzüne sokaklardan giden yol */
const orYol = (o, b) => {
  const cx = b.bi * GP,
    cz = GZ + b.bj * GP,
    yuz = [];
  if (Math.abs(b.x - cx) > 8) yuz.push([Math.sign(b.x - cx), 0]);
  else yuz.push([1, 0], [-1, 0]);
  if (Math.abs(b.z - cz) > 8) yuz.push([0, Math.sign(b.z - cz)]);
  else yuz.push([0, 1], [0, -1]);
  const [nx, nz] = yuz[(Math.random() * yuz.length) | 0],
    x1 = nx ? cx + nx * 65 : b.x + R1(b.a),
    z1 = nx ? b.z + R1(b.b) : cz + nz * 65,
    yol = [];
  /* ek: örümceğin üstünde olduğu sokak ('x': x sabit) */
  if (o.ek === 'x') {
    if (nx) {
      if (Math.abs(o.g.x - x1) > 20) {
        const zc = cz + (o.g.z > cz ? 65 : -65);
        yol.push([o.g.x, zc], [x1, zc]);
      }
    } else yol.push([o.g.x, z1]);
  } else if (nz) {
    if (Math.abs(o.g.z - z1) > 20) {
      const xc = cx + (o.g.x > cx ? 65 : -65);
      yol.push([xc, o.g.z], [xc, z1]);
    }
  } else yol.push([x1, o.g.z]);
  yol.push([x1, z1], [nx ? b.x + nx * (b.a + 0.6) : x1, nx ? z1 : b.z + nz * (b.b + 0.6)]);
  Object.assign(o, { b, yol, nx, nz, ek: nx ? 'x' : 'z', st: 'yuru', yk: b.H * (0.3 + Math.random() * 0.65) });
  b.n++;
};
const orBina = o => {
  /* yakındaki, kalabalık olmayan bir bina */
  let e = null,
    ed = 1e9;
  for (let q = 0; q < 26; q++) {
    const b = orB[(Math.random() * orB.length) | 0];
    if (b.hp <= 0 || b.n > 2) continue;
    const d = Math.hypot(b.x - o.g.x, b.z - o.g.z) + b.n * 60;
    if (d < ed && d > 50) {
      ed = d;
      e = b;
    }
  }
  if (e) orYol(o, e);
  else o.bekle = 2;
};
const orumEkle = (x, z, st = 'cik') => {
  const o = {
    t: 'orum',
    n: 'Robot örümcek',
    m: new T.Object3D(),
    p: V(x, 8, z),
    g: V(x, 5, z) /* ayak bastığı yer */,
    vel: V(),
    ust: V(0, 1, 0),
    on: V(0, 0, -1),
    r: 6.5,
    hp: 38,
    mh: 38,
    pt: 80,
    k: 1,
    gt: 1 + Math.random() * 2,
    bn: 0,
    sm: 0,
    v: 0,
    yaw: 0,
    pit: 0,
    burn: 1.2,
    fz: Math.random() * 9,
    vt: Math.random(),
    ek: Math.random() < 0.5 ? 'x' : 'z',
    st,
    ct: 0,
    msgT: 0.9,
    onDie: q => {
      if (q.b) q.b.n--;
      q.olu = 0;
      if (OR) {
        OR.ol++;
        OR.kaos || orKaos();
      }
    },
  };
  if (st === 'cik') o.g.y = -7;
  tgs.push(o);
  return o;
};
/* sokak kesişiminden çıkar, oyuncunun burnunun dibinden değil */
const orCik = () => {
  for (let q = 0; q < 20; q++) {
    const x = SOK(((Math.random() * 11) | 0) - 5),
      z = GZ + SOK(((Math.random() * 11) | 0) - 5);
    if (Math.hypot(x - S.p.x, z - S.p.z) < 230) continue;
    return orumEkle(x, z);
  }
  return orumEkle(SOK(0), GZ + SOK(0));
};
const orU = V(),
  orF = V();
const orumStep = (o, dt) => {
  const g = o.g;
  o.yuruk = 0;
  if (o.st === 'cik') {
    o.ct += dt;
    g.y = Math.min(5, -7 + o.ct * 9);
    if (Math.random() < dt * 22) puff(g.x + R1(12), 6, g.z + R1(12), 0x8d8379, 6, 1.4, R1(16), 9, R1(16), 6, 0, 0.7);
    if (g.y >= 5) orBina(o);
  } else if (o.st === 'yuru') {
    if (!o.yol || (o.bekle || 0) > 0) {
      if ((o.bekle = (o.bekle || 0) - dt) <= 0) orBina(o);
    } else {
      const w = o.yol[0],
        x = w[0] - g.x,
        z = w[1] - g.z,
        d = Math.hypot(x, z),
        v = 25;
      if (o.b.hp <= 0 && o.yol.length > 2) {
        o.b.n--;
        /* hedefi çöktü: bulunduğu sokağın üstünde kalıp yenisini seçer */
        o.ek = Math.abs(x) > Math.abs(z) ? 'z' : 'x';
        orBina(o);
      } else if (d < v * dt * 1.5) {
        o.yol.shift();
        if (!o.yol.length) {
          if (o.b.hp > 0) o.st = 'tir';
          else {
            o.b.n--;
            o.st = 'don';
          }
        }
      } else {
        orF.set(x / d, 0, z / d);
        g.addScaledVector(orF, v * dt);
        o.on.lerp(orF, Math.min(1, dt * 7)).normalize();
        o.yuruk = 1;
      }
      g.y = 5;
      o.ust.lerp(orU.set(0, 1, 0), Math.min(1, dt * 7));
    }
  } else if (o.st === 'don') {
    /* duvar dibinden sokağa geri döner */
    const cx = o.b.bi * GP + o.nx * 65,
      cz = GZ + o.b.bj * GP + o.nz * 65,
      x = o.nx ? cx - g.x : 0,
      z = o.nz ? cz - g.z : 0,
      d = Math.hypot(x, z);
    if (d < 2) orBina(o);
    else {
      orF.set(x / d, 0, z / d);
      g.addScaledVector(orF, Math.min(d, 25 * dt));
      o.on.lerp(orF, Math.min(1, dt * 7)).normalize();
      o.yuruk = 1;
    }
  } else if (o.st === 'tir' || o.st === 'kemir') {
    const b = o.b;
    if (b.hp <= 0) {
      b.n--;
      o.st = 'dus';
      o.vy = 0;
    } else if (o.st === 'tir') {
      g.y += 15 * dt;
      o.yuruk = 1;
      if (g.y > 5 + o.yk) {
        o.st = 'kemir';
        o.ct = 5 + Math.random() * 6;
      }
    } else {
      /* duvarı söker */
      orHas(b, OR.kemir * dt);
      if ((o.ct -= dt) < 0) {
        o.yk = clamp(b.H * (0.2 + Math.random() * 0.75), 6, b.H - 3);
        if (o.yk > g.y - 5) o.st = 'tir';
        o.ct = 5 + Math.random() * 6;
      }
      if ((o.sm -= dt) <= 0 && o.p.distanceTo(S.p) < 900) {
        o.sm = 0.28;
        puff(
          g.x + o.nx + R1(4),
          g.y + 4,
          g.z + o.nz + R1(4),
          Math.random() < 0.5 ? 0xffc24a : 0x9a9086,
          2,
          0.8,
          o.nx * 14 + R1(12),
          5,
          o.nz * 14 + R1(12),
          0,
          -30,
        );
      }
    }
    if (o.nx || o.nz) {
      o.ust.lerp(orU.set(o.nx, 0, o.nz), Math.min(1, dt * 7)).normalize();
      o.on.lerp(orF.set(0, 1, 0), Math.min(1, dt * 7)).normalize();
    }
  } else if (o.st === 'cati') {
    if (o.b.hp <= 0) {
      o.b.n--;
      o.st = 'dus';
      o.vy = 0;
    } else orHas(o.b, OR.kemir * dt);
  } else if (o.st === 'dus') {
    o.vy -= 40 * dt;
    g.y += o.vy * dt;
    if (o.vx) {
      g.x += o.vx * dt;
      g.z += o.vz * dt;
    }
    o.ust.lerp(orU.set(0, 1, 0), Math.min(1, dt * 4));
    if (Math.abs(o.on.y) > 0.5) o.on.lerp(orF.set(Math.sin(o.fz), 0, Math.cos(o.fz)), Math.min(1, dt * 5)).normalize();
    const y = Math.max(5, ground(g.x, g.z));
    if (g.y <= y && o.vy < 0) {
      g.y = y;
      for (let q = 0; q < 6; q++) puff(g.x, y + 1, g.z, 0xb9ada0, 5, 1, R1(24), 5, R1(24), 5, 0, 0.6);
      o.vx = 0;
      const l = orBl.get(Math.round(g.x / GP) + ',' + Math.round((g.z - GZ) / GP)) || [],
        b = l.find(q => q.hp > 0 && Math.abs(g.x - q.x) < q.a && Math.abs(g.z - q.z) < q.b);
      if (b) {
        Object.assign(o, { b, st: 'cati', nx: 0, nz: 0 });
        b.n++;
      } else {
        /* en yakın sokağa yürür */
        const cx = Math.round(g.x / GP) * GP,
          cz = GZ + Math.round((g.z - GZ) / GP) * GP,
          dx = g.x - cx,
          dz = g.z - cz,
          e = Math.abs(dx) > Math.abs(dz);
        o.nx = e ? Math.sign(dx) || 1 : 0;
        o.nz = e ? 0 : Math.sign(dz) || 1;
        o.ek = e ? 'x' : 'z';
        o.b = { bi: cx / GP, bj: (cz - GZ) / GP, n: 0, hp: 0 };
        o.st = 'don';
      }
    }
  }
  /* bacak açısı yalnız yürürken ilerler */
  o.fz += dt * (o.yuruk ? 13 : 2.5);
  o.p.copy(g).addScaledVector(o.ust, 3.4);
  /* oyuncuya ancak binaların arasına alçalırsa ateş eder */
  if (!S.dead && !S.film && o.st !== 'cik' && S.p.y < 72)
    burstFire(o, dt, { R: 230, n: 4, rel: 2.4, sp: 330, spr: 0.09, dmg: 5 }, o.p.clone());
};
const orX = V(),
  orZ = V(),
  orM = new T.Matrix4(),
  orN = new T.Matrix4(),
  orR = new T.Matrix4();
const orumCiz = () => {
  let n = 0,
    l = 0;
  if (OR)
    for (const o of tgs) {
      if (o.t !== 'orum' || n >= ORN) continue;
      let s = 1;
      if (o.hp <= 0) {
        s = 1 - o.olu * 0.4;
        if (o.olu > 1.6) continue;
      }
      orZ.copy(o.on).negate();
      orX.crossVectors(o.ust, orZ);
      if (orX.lengthSq() < 0.01) orX.set(1, 0, 0);
      orX.normalize();
      orZ.crossVectors(orX, o.ust).normalize();
      orM.makeBasis(orX, o.ust, orZ).setPosition(o.g);
      if (o.hp <= 0) orM.multiply(M(0, 3 - o.olu * 2, 0, 0, 0, Math.PI * Math.min(1, o.olu * 2.4), s));
      orS.gov.setMatrixAt(n, orM);
      orS.isi.setMatrixAt(n, orM);
      for (const k of orKok) {
        const f = o.fz + k.f * Math.PI,
          c = o.hp > 0 ? 1 : 0,
          sal = Math.cos(f) * 0.3 * c * (o.yuruk ? 1 : 0.25) * k.s,
          kal = Math.max(0, Math.sin(f)) * 0.3 * c * (o.yuruk ? 1 : 0.2) + (c ? 0 : 0.8);
        orR.makeRotationY(orAci(k) + sal).setPosition(k.x, 2.6, k.z);
        orN.makeRotationZ(kal);
        orS.bac.setMatrixAt(l++, orN.premultiply(orR).premultiply(orM));
      }
      n++;
    }
  orS.gov.count = orS.isi.count = n;
  orS.bac.count = l;
  for (const k of ['gov', 'isi', 'bac']) orS[k].instanceMatrix.needsUpdate = true;
};
const orumler = () => tgs.filter(o => o.t === 'orum' && alive(o)).length;

/* --- Uçan robot askerler. tur 0 taramalı, 1 roketçi --- */
/* şehirdeki binaya nişan için dost sayılan vekil */
const orVekil = b => ({ dost: true, hp: 1e9, p: V(b.x, 5 + b.h * 0.6, b.z), r: Math.min(b.a, b.b) + 2, bina: b });
const orYakin = (p, R) => {
  let e = null,
    ed = R;
  for (let q = 0; q < 24; q++) {
    const b = orB[(Math.random() * orB.length) | 0],
      d = Math.hypot(b.x - p.x, b.z - p.z);
    if (b.hp > 0 && d < ed) {
      ed = d;
      e = b;
    }
  }
  return e;
};
const ucanEkle = (tur, x, y, z, i = 0) => {
  const m = ucMesh(tur ? roktG : taraG);
  m.scale.setScalar(tur ? 4.2 : 3.6);
  m.rotation.order = 'YXZ';
  scene.add(m);
  return sisFoe({
    n: tur ? 'Roketçi robot' : 'Taramalı robot',
    ucan: true,
    tur,
    m,
    p: V(x, y, z),
    hp: tur ? 115 : 70,
    r: tur ? 7.5 : 6.5,
    pt: tur ? 260 : 200,
    k: 1.2,
    ai: ucanAi,
    fall: null,
    i,
    a: (i % 2 ? 1 : -1) * (0.25 + (i % 3) * 0.2),
    tm: 4 + i * 2.3,
    mt: 5 + i * 2,
    git: i % 3 === 2,
    dash: 0,
  });
};
const ucY = V(),
  ucH = V();
const ucanAi = (f, dt) => {
  f.tm -= dt;
  if (f.tm < 0) {
    /* taraf değiştirir; arada bir oyuncuyu bırakıp şehre saldırır */
    f.tm = 3.5 + Math.random() * 4;
    f.a = -Math.sign(f.a) * (0.15 + Math.random() * 0.75);
    f.y0 = S.yaw + f.a;
    if (Math.random() < 0.3) f.git = !f.git;
    f.dash = 0.5;
  }
  const uz = S.p.distanceTo(f.p);
  let hed = S.p,
    B = null;
  if (f.git && uz > 150) {
    if (!f.v0 || f.v0.bina.hp <= 0) {
      const b = orYakin(f.p, 420);
      f.v0 = b && orVekil(b);
    }
    B = f.v0;
  }
  if (B) {
    hed = B.p;
    const a = S.t * 0.35 + f.i;
    ucH.set(B.p.x + Math.sin(a) * 95, Math.max(70, B.p.y + 45), B.p.z + Math.cos(a) * 95);
  } else {
    /* oyuncunun önüne, biraz yanına geçer; yönü ancak taraf değiştirirken yenilenir, dönünce nişana girer */
    if (f.y0 === undefined) f.y0 = S.yaw + f.a;
    const y = f.y0,
      R = f.tur ? 330 : 205;
    ucH.set(
      S.p.x - Math.sin(y) * R,
      S.p.y + (f.i % 2 ? 22 : -8) + Math.sin(S.t * 1.3 + f.i) * 10,
      S.p.z - Math.cos(y) * R,
    );
  }
  /* şehirden uzaklaşmaz */
  ucH.x = clamp(ucH.x, -1300, 1300);
  ucH.z = clamp(ucH.z, GZ - 1300, GZ + 1300);
  ucH.y = Math.max(ucH.y, ground(f.p.x + f.vel.x, f.p.z + f.vel.z) + 20, ground(f.p.x, f.p.z) + 14);
  ucY.copy(ucH).sub(f.p);
  const d = ucY.length() || 1,
    hiz = Math.min(d * 1.1, (f.tur ? 88 : 108) * (f.dash > 0 ? 1.4 : 1));
  f.dash -= dt;
  f.vel.lerp(ucY.multiplyScalar(hiz / d), Math.min(1, dt * 2.6));
  f.p.addScaledVector(f.vel, dt);
  f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 9);
  f.v = f.vel.length();
  tmp.copy(hed).sub(f.p);
  const e = wrap(Math.atan2(-tmp.x, -tmp.z) - f.yaw);
  f.yaw += clamp(e * 5, -4, 4) * dt;
  /* gidişe doğru yatar */
  const s = Math.sin(f.yaw),
    c = Math.cos(f.yaw),
    ileri = -(f.vel.x * s + f.vel.z * c),
    yan = f.vel.x * c - f.vel.z * s;
  f.pit = lerp(f.pit, clamp(-ileri * 0.011, -0.95, 0.35), Math.min(1, dt * 4));
  f.bank = lerp(f.bank, clamp(-yan * 0.009, -0.6, 0.6), Math.min(1, dt * 4));
  for (const a of f.m.children) a.scale.set(1, 0.6 + f.v * 0.012 + Math.random() * 0.4, 1);
  if (S.dead || Math.abs(e) > 0.5) return;
  const kol = V(0.56, 1.45, -1.4).applyEuler(f.m.rotation).multiplyScalar(f.m.scale.x).add(f.p);
  if (!f.tur) {
    if (!B) burstFire(f, dt, { R: 430, n: 9, rel: 1.9, sp: 370, spr: 0.05, dmg: 4 }, kol);
    else if ((f.gt -= dt) <= 0) {
      if (!f.bn) f.bn = 8;
      f.bn--;
      f.gt = f.bn ? 0.11 : 1.6;
      shootAt(kol, B, 0.7, 0.05);
    }
  } else if ((f.mt -= dt) <= 0) {
    if (B) {
      f.mt = 5.5;
      launch(kol, tmp.copy(B.p).sub(kol), false, B, { sp0: 60, ms: 130, mt: 1.4, md: 16, blast: 9, l: 6 });
    } else if (uz < 620 && uz > 90 && gordu(f) && missiles.filter(m => m.tg === S).length < 2) {
      f.mt = 8 + Math.random() * 3;
      launch(kol, tmp.copy(S.p).sub(kol), false, S, { sp0: 60, ms: 128, mt: 1.1, md: 26, blast: 8, l: 7 });
      noise(0.6, 800, 0.14);
    } else f.mt = 0.6;
  }
  if (uz < 9) {
    hit(f, 999);
    hurtMe(60, 'Robota çarptın');
  }
};
const ucanlar = () => foes.filter(f => f.ucan && alive(f)).length;
const ucanGetir = (t, r) => {
  /* denizden, oyuncunun önünden sıra halinde gelirler */
  const y = S.yaw,
    n = t + r;
  for (let q = 0; q < n; q++) {
    const u = (q - (n - 1) / 2) * 60;
    ucanEkle(
      q < t ? 0 : 1,
      S.p.x - Math.sin(y) * 900 + Math.cos(y) * u,
      Math.max(190, S.p.y + 40),
      S.p.z - Math.cos(y) * 900 - Math.sin(y) * u,
      q,
    );
  }
};

/* --- Kaos: siren, kaçan siviller, sokak çatışması --- */
const orKaos = () => {
  OR.kaos = 1;
  S.alert = true;
  say('Kaos başladı! Siviller kaçıyor', 2.6);
  for (let q = 0; q < 5; q++) tone(q % 2 ? 440 : 620, 0.55, q * 0.5, 'triangle', 0.07);
  for (const c of sehir.araba) c.v = c.v % 3 > 1 ? Math.sign(c.v) * 0.001 : c.v * 1.9;
  for (let q = 0; q < 44; q++) {
    const e = Math.random() < 0.5,
      k = SOK(((Math.random() * 8) | 0) - 4),
      u = R1(900),
      y = Math.random() < 0.5 ? 1 : -1;
    OR.siv.push({
      x: e ? k + R1(18) : u,
      y: 5.2,
      z: GZ + (e ? u : k + R1(18)),
      e,
      s: y,
      yaw: e ? (y > 0 ? Math.PI : 0) : y > 0 ? -Math.PI / 2 : Math.PI / 2,
      st: 'run',
      t: Math.random() * 9,
      sp: 13 + Math.random() * 5,
      l: 25 + Math.random() * 20,
    });
  }
  orAsker();
};
/* askerlerimiz sokak başlarında */
const orAsker = () => {
  for (let q = OR.pals.filter(m => m.st !== 'dead').length; q < 20; q++) {
    const x = SOK(((Math.random() * 6) | 0) - 3) + R1(22),
      z = GZ + SOK(((Math.random() * 6) | 0) - 3) + R1(22);
    OR.pals.push({
      x: x + R1(30),
      y: 5.2,
      z,
      tx: x,
      tz: z,
      st: 'run',
      yaw: 0,
      t: q,
      gt: 1 + Math.random() * 2,
      bn: 0,
      sp: 15,
      rk: q % 5 === 0,
      dt: 0,
    });
  }
};
const orKara = dt => {
  for (const m of OR.siv) {
    m.t += dt;
    m.l -= dt;
    if (m.e) m.z += m.s * m.sp * dt;
    else m.x += m.s * m.sp * dt;
  }
  OR.siv = OR.siv.filter(m => m.l > 0);
  /* yakındaki örümceğe ateş; vurur ama öldürmeyi oyuncuya bırakır */
  const ates = (o, from, bd, gt) => {
    tmp.copy(o.p).sub(from);
    const n = shots.length;
    shoot(from, tmp.add(t2.set(R1(5), R1(5), R1(5))), 320, true, 0, bd / 320);
    if (shots.length > n) shots[n].at = NOAT;
    o.hp = Math.max(8, o.hp - gt);
  };
  const enY = (x, z, R) => {
    let b = null,
      bd = R;
    for (const o of tgs) {
      if (o.t !== 'orum' || !alive(o) || o.st === 'cik' || o.g.y > 45) continue;
      const d = Math.hypot(o.g.x - x, o.g.z - z);
      if (d < bd) {
        bd = d;
        b = o;
      }
    }
    return [b, bd];
  };
  for (const m of OR.pals) {
    m.t += dt;
    if (m.st === 'dead') {
      m.dt += dt;
      if (m.y > 5.2 || m.vy > 0) {
        m.vy -= 34 * dt;
        m.x += m.vx * dt;
        m.z += m.vz * dt;
        m.y = Math.max(5.2, m.y + m.vy * dt);
      }
      continue;
    }
    if (m.st === 'run') {
      const x = m.tx - m.x,
        z = m.tz - m.z,
        d = Math.hypot(x, z);
      if (d < 2) m.st = 'aim';
      else {
        m.yaw = Math.atan2(-x, -z);
        m.x += (x / d) * m.sp * dt;
        m.z += (z / d) * m.sp * dt;
      }
      continue;
    }
    if ((m.gt -= dt) > 0) continue;
    const [b, bd] = enY(m.x, m.z, 170);
    if (!b) {
      m.gt = 0.8;
      continue;
    }
    m.yaw = Math.atan2(-(b.p.x - m.x), -(b.p.z - m.z));
    if (bd < 14) {
      palDie(m, b.p);
      continue;
    }
    if (!m.bn) m.bn = 4;
    m.bn--;
    m.gt = m.bn ? 0.13 : 2 + Math.random() * 2;
    ates(b, t3.set(m.x, m.y + 3.2, m.z).clone(), bd, 0.6);
  }
  OR.pals = OR.pals.filter(m => m.st !== 'dead' || m.dt < 4);
  for (const a of allies) {
    if (a.gun !== 'tank' || !alive(a)) continue;
    const [b, bd] = enY(a.p.x, a.p.z, 260);
    if (!b) continue;
    a.tur.rotation.y = Math.atan2(-(b.p.x - a.p.x), -(b.p.z - a.p.z)) - a.yaw;
    if ((a.gt -= dt) > 0) continue;
    a.gt = 4 + Math.random() * 2;
    const f = a.p.clone().setY(11);
    ates(b, f, bd, 9);
    puff(f.x, f.y, f.z, 0xffe08a, 7, 0.25, 0, 3, 0, 8);
    if (S.p.distanceTo(f) < 500) noise(0.35, 420, 0.13);
  }
};

/* --- Örümcek Ana --- */
const AY1 = 45,
  AY2 = 62;
const anaKur = (x, z, y) => {
  const R = new T.Group(),
    m = new T.Mesh(anaG, phong);
  m.rotation.order = 'YXZ';
  m.add(new T.Mesh(anaIs, parlak));
  R.add(m);
  const A = { R, m, p: V(x, y, z), yaw: 0, y, hiz: 0, l: [], pods: [], ziy: [] };
  for (const s of [-1, 1])
    for (let q = 0; q < 4; q++) {
      const u = new T.Mesh(anaUst, phong),
        a = new T.Mesh(anaAlt, phong);
      R.add(u, a);
      A.l.push({
        u,
        a,
        k: V(s * 12, 1, -19 + q * 7),
        e: [s * [48, 62, 62, 50][q], [-58, -24, 16, 52][q]],
        f: V(),
        f0: V(),
        f1: V(),
        t: 1,
        gr: (q + (s > 0)) % 2,
      });
    }
  for (const [x1, y1, z1] of [
    [-13, 18, 20],
    [13, 18, 20],
    [-13, 18, 37],
    [13, 18, 37],
  ]) {
    const k = new T.Mesh(keseG, matF);
    k.position.set(x1, y1, z1);
    m.add(k);
    A.pods.push(k);
  }
  for (const l of A.l) anaAyak(A, l, l.f);
  scene.add(R);
  return A;
};
const anaAyak = (A, l, out) => {
  const c = Math.cos(A.yaw),
    s = Math.sin(A.yaw),
    [x, z] = l.e;
  out.set(A.p.x + x * c + z * s - s * A.hiz * 0.8, 0, A.p.z - x * s + z * c - c * A.hiz * 0.8);
  out.y = Math.min(48, Math.max(5, ground(out.x, out.z)));
  return out;
};
const anH = V(),
  anD = V(),
  anK = V();
const anaPoz = (A, dt) => {
  const t = S.t;
  A.m.position.set(A.p.x, A.p.y + Math.sin(t * 1.7) * 1.4, A.p.z);
  A.m.rotation.set(Math.sin(t * 1.1) * 0.025, A.yaw, Math.sin(t * 0.9) * 0.02);
  A.R.updateMatrixWorld(true);
  const havada = [0, 1].map(g => A.l.some(l => l.gr === g && l.t < 1));
  for (const l of A.l) {
    if (l.t < 1) {
      l.t = Math.min(1, l.t + dt / 0.55);
      l.f.lerpVectors(l.f0, l.f1, l.t);
      l.f.y += Math.sin(l.t * Math.PI) * 22;
      if (l.t >= 1) {
        const k = clamp(1.1 - S.p.distanceTo(l.f) / 700, 0, 1);
        if (k && !S.film) {
          noise(0.35, 160, 0.4 * k);
          S.shake = Math.max(S.shake, 0.18 * k);
        }
        for (let q = 0; q < 4; q++)
          puff(l.f.x + R1(8), l.f.y + 1, l.f.z + R1(8), 0xb9ada0, 7, 1.2, R1(20), 7, R1(20), 7, 0, 0.5);
      }
    } else if (!havada[1 - l.gr] && anaAyak(A, l, anD).distanceTo(l.f) > 15) {
      l.f0.copy(l.f);
      l.f1.copy(anD);
      l.t = 0;
    }
    /* iki parçalı bacak: diz yukarı bakar */
    A.m.localToWorld(anH.copy(l.k));
    anD.copy(l.f).sub(anH);
    const D = clamp(anD.length(), 22, AY1 + AY2 - 1);
    anD.normalize();
    const a = (AY1 * AY1 - AY2 * AY2 + D * D) / (2 * D),
      h = Math.sqrt(Math.max(0, AY1 * AY1 - a * a));
    anK.set(-anD.x * anD.y, 1 - anD.y * anD.y, -anD.z * anD.y).normalize();
    anK.multiplyScalar(h).addScaledVector(anD, a).add(anH);
    l.u.position.copy(anH);
    l.u.lookAt(anK);
    l.a.position.copy(anK);
    l.a.lookAt(anH.addScaledVector(anD, D));
  }
};
/* gövdenin altında kalan binalar ezilir */
const anaEz = (A, R) => {
  for (const b of orB)
    if (b.hp > 0 && Math.hypot(Math.max(0, Math.abs(b.x - A.p.x) - b.a), Math.max(0, Math.abs(b.z - A.p.z) - b.b)) < R)
      orHas(b, 999, 32);
};
const anaAi = (f, dt) => {
  const A = OR.A,
    n = OR.kese.filter(alive).length;
  /* blok blok ilerler, ayakta bina olan yeri seçer */
  if (!A.yol || Math.hypot(A.yol[0] - A.p.x, A.yol[1] - A.p.z) < 12) {
    const i = Math.round(A.p.x / GP),
      j = Math.round((A.p.z - GZ) / GP);
    A.ziy.push(i + ',' + j);
    const l = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]
      .map(([a, b]) => [i + a, j + b])
      .filter(q => Math.abs(q[0]) < 5 && Math.abs(q[1]) < 5);
    l.sort((a, b) => A.ziy.lastIndexOf(a.join()) - A.ziy.lastIndexOf(b.join()) || Math.random() - 0.5);
    A.yol = [l[0][0] * GP, GZ + l[0][1] * GP];
  }
  const e = wrap(Math.atan2(-(A.yol[0] - A.p.x), -(A.yol[1] - A.p.z)) - A.yaw);
  A.yaw += clamp(e, -0.32, 0.32) * dt;
  A.hiz = Math.abs(e) < 0.6 ? (n ? 8 : 5) : 1.5;
  A.p.x -= Math.sin(A.yaw) * A.hiz * dt;
  A.p.z -= Math.cos(A.yaw) * A.hiz * dt;
  A.p.y = lerp(A.p.y, n ? 62 : 52, Math.min(1, dt));
  anaPoz(A, dt);
  anaEz(A, 24);
  A.m.localToWorld(f.p.set(0, 0, -10));
  f.shut = n > 0;
  f.m.position.copy(f.p);
  if (!f.shut) dumanla(f, 26, dt);
  if (S.dead) return;
  A.m.localToWorld(anH.set(0, 5, -42));
  burstFire(f, dt, { R: 560, n: 10, rel: n ? 1.9 : 1.4, sp: 370, spr: 0.06, dmg: 5 }, anH.clone());
  if ((f.mt -= dt) <= 0 && f.p.distanceTo(S.p) < 800 && missiles.filter(m => m.tg === S).length < 2) {
    f.mt = n ? 9 : 6.5;
    for (const s of [-1, 1]) {
      A.m.localToWorld(anH.set(s * 11, 9, -30));
      launch(anH, tmp.copy(S.p).sub(anH).normalize().setY(0.7), false, S, {
        sp0: 55,
        ms: 125,
        mt: 1.1,
        md: 24,
        blast: 8,
        l: 7,
      });
    }
    noise(0.7, 700, 0.16);
  }
  if (S.p.distanceTo(f.p) < 21 || S.p.distanceTo(A.m.localToWorld(anH.set(0, 6, 28))) < 23)
    crash(false, "Örümcek Ana'ya çarptın");
};
/* kese: vurulana kadar yavru fırlatır */
const keseAi = (f, dt) => {
  f.kese.getWorldPosition(f.p);
  f.kese.scale.setScalar(1 + Math.sin(S.t * 5 + f.i) * 0.07);
  if ((f.dt0 -= dt) > 0 || S.dead) return;
  f.dt0 = 6.5 + Math.random() * 2.5;
  if (orumler() > 13) return;
  const o = orumEkle(f.p.x, f.p.z, 'dus');
  const a = Math.random() * 6.28;
  o.g.copy(f.p);
  Object.assign(o, { vy: 16, vx: Math.sin(a) * 26, vz: Math.cos(a) * 26 });
  burst(f.p, 8, [0xff7a2a, 0xffc24a], 26);
};
const anaBasla = () => {
  filmKapaOr();
  const A = OR.A;
  A.p.y = 62;
  anaEz(A, 24);
  OR.ph = 'ana';
  orHazir(A.p, 520);
  OR.anaF = sisFoe({
    n: 'Örümcek Ana',
    hp: ORC.ana,
    r: 17,
    pt: 3000,
    main: true,
    shut: true,
    mt: 6,
    ai: anaAi,
    onDie: () => (OR.ph = 'anaOl'),
  });
  /* ölüp dönünce verilen hasar kalır */
  OR.anaF.hp = OR.anaCan || ORC.ana;
  if (!OR.keseKal) OR.keseKal = [0, 1, 2, 3];
  OR.kese = OR.keseKal.map(q =>
    sisFoe({
      n: 'Yumurta kesesi',
      verb: ' patladı +',
      hp: ORC.kese,
      r: 8,
      pt: 300,
      main: true,
      kese: A.pods[q],
      i: q,
      dt0: 1 + q * 1.4,
      ai: keseAi,
      onDie: f => {
        f.kese.visible = false;
        f.gone = 1;
        OR.keseKal = OR.keseKal.filter(k => k !== q);
        for (let k = 0; k < 20; k++)
          puff(f.p.x, f.p.y, f.p.z, k % 2 ? 0xff7a2a : 0x3a1512, 5, 1.4, R1(60), 20 + R1(40), R1(60), 2, -38);
        if (!OR.keseKal.length) setTimeout(() => OR && OR.ph === 'ana' && say('Zırhı açıldı! Gövdesini vur', 2.4), 900);
      },
    }),
  );
  say('Önce sırtındaki 4 yumurta kesesini vur!', 3);
  kartGoster(['orumcekana']);
};
const anaParca = () => {
  const A = OR.A,
    g = topla(A.R, new T.Matrix4().copy(A.m.matrixWorld).invert()),
    [on, ar] = kesGeo(g, 2, 6);
  return [...kesGeo(on, 0, 0), ...kesGeo(ar, 0, 2)];
};
const anaOlum = () => {
  const A = OR.A;
  OR.ph = 'olum';
  orTemiz();
  scene.remove(A.R);
  const y0 = A.m.position.y;
  /* üstündeki kesik kapakları da çizilsin diye gövde kendi yerinde kalır */
  olumBasla({
    m: A.m,
    geo: anaParca,
    bas: 'Örümcek Ana dağılıyor!',
    ad: 'ÖRÜMCEK ANA YOK EDİLDİ',
    sure: 10.5,
    R: 215,
    h: 120,
    olay: [
      [3.2, 0, [-30, 26, -14], 1.4, 1.2],
      [4.2, 1, [30, 30, -12], 1.6, 1.3],
      [5.6, [2, 3], [0, 20, 22], 0.9, 2],
    ],
    govde: (g, t) => {
      g.position.y = y0 - Math.min(t, 3.4) ** 2 * 2.4 + Math.sin(t * 25) * 0.4;
      g.rotation.z = Math.sin(t * 7) * 0.04 + t * 0.02;
      /* ana ölünce yavrular da birer birer söner */
      const o = tgs.find(q => q.t === 'orum' && alive(q));
      if (o && t > 2 && (OR.sn = (OR.sn || 0) - OR.dt) <= 0) {
        OR.sn = 0.3;
        o.hp = 0;
        o.olu = 0;
        if (o.b) o.b.n--;
        blast(o.p, 0.9);
      }
      orOlu(OR.dt);
    },
    bit: () => {
      for (const o of tgs)
        if (o.t === 'orum' && alive(o)) {
          o.hp = 0;
          o.olu = 0;
          if (o.b) o.b.n--;
        }
      anaSil();
      Object.assign(OR, { ph: 'ara', t: 0 });
      S.god = false;
      orCan(0.4);
      OR.can = Math.min(ORC.max, OR.can + ORC.max * 0.08);
      say('Yavrular da söndü. İtfaiye yetişti: şehir +%8', 2.8);
    },
  });
};
const anaSil = () => {
  if (OR.A) scene.remove(OR.A.R);
  OR.A = null;
};

/* --- UFO --- */
const ufoKur = () => {
  const m = ufoMesh();
  m.rotation.order = 'YXZ';
  scene.add(m);
  return { m, ac: 0, p: V(), h: V(), st: 'dolas', t: 1.2, n: 0, nis: V(), don: 0 };
};
const ufoSil = () => {
  if (!OR.U) return;
  scene.remove(OR.U.m);
  OR.U = null;
  const I = isinlar();
  scene.remove(I.g, I.n);
};
/* ışının çarptığı yere kadar uzunluğu; çarptığı binayı eritir */
const ufoIsin = (a, d, dt) => {
  let L = 900;
  for (let u = 20; u < 900; u += 9) {
    t2.copy(a).addScaledVector(d, u);
    if (t2.y < Math.max(0, ground(t2.x, t2.z))) {
      L = u;
      const b = (orBl.get(Math.round(t2.x / GP) + ',' + Math.round((t2.z - GZ) / GP)) || []).find(
        q => q.hp > 0 && Math.abs(t2.x - q.x) < q.a + 2 && Math.abs(t2.z - q.z) < q.b + 2,
      );
      if (b) orHas(b, 36 * dt);
      for (let q = 0; q < 2; q++)
        puff(t2.x + R1(8), t2.y + 2, t2.z + R1(8), q ? 0xffa040 : 0x4a4448, 6, 0.9, R1(20), 16, R1(20), 7, 0, 0.8);
      break;
    }
  }
  return L;
};
const ufoGec = (U, st, t) => {
  U.st = st;
  U.t = t;
  U.v = 0;
};
const ufoAi = (f, dt) => {
  const U = OR.U,
    I = isinlar(),
    p = U.p;
  U.t -= dt;
  U.m.children[0].rotation.y += dt * 1.4;
  f.p.copy(p);
  const yari = f.hp < f.mh * 0.5;
  if (yari && !U.des) {
    U.des = 1;
    say('UFO destek çağırdı!', 2.2);
    ucanGetir(2, 1);
  }
  let acik = false,
    git = 0;
  if (U.st === 'dolas') {
    /* bir an durur, sonra ok gibi başka yere kayar */
    if (!U.v) {
      U.v = 1;
      U.n++;
      if (U.n % 4 === 0) {
        const b = orYakin(S.p, 600);
        if (b) {
          U.b = b;
          U.h.set(b.x, 150, b.z);
          ufoGec(U, 'sehre', 1.5);
          U.v = 1;
          say('UFO şehre saldırıyor! Zırhı açık', 2);
        }
      }
      if (U.st === 'dolas') {
        const y = S.yaw + (Math.random() - 0.5) * 1.3,
          R = 300 + Math.random() * 120;
        U.h.set(S.p.x - Math.sin(y) * R, clamp(S.p.y + R1(120), 130, 300), S.p.z - Math.cos(y) * R);
        U.h.x = clamp(U.h.x, -1100, 1100);
        U.h.z = clamp(U.h.z, GZ - 1100, GZ + 1100);
        tone(520 + Math.random() * 300, 0.25, 0, 'sine', 0.06);
      }
    }
    git = 5;
    if (U.t < 0) {
      if (U.n % 2 === 0 && p.distanceTo(S.p) < 620 && !S.dead) {
        ufoGec(U, 'nisan', yari ? 0.75 : 0.95);
        U.nis.copy(S.p);
      } else ufoGec(U, 'dolas', 0.9);
    }
  } else if (U.st === 'nisan') {
    lead(p, S, 900, U.nis);
    scene.add(I.n);
    I.n.position.copy(p).setY(p.y - 13);
    I.n.lookAt(U.nis);
    I.n.scale.set(1.6, 1.6, 900);
    I.n.visible = Math.sin(U.t * 38) > -0.3;
    if (U.t < 0) {
      scene.remove(I.n);
      ufoGec(U, 'ates', 1.25);
      noise(1.2, 1500, 0.35);
      tone(96, 1.2, 0, 'sawtooth', 0.1);
      say('Işın! Yana kır', 1);
    }
  } else if (U.st === 'ates') {
    /* ışın oyuncuyu yavaşça izler */
    tmp.copy(S.p).sub(U.nis);
    const d = tmp.length();
    if (d > 0.1) U.nis.addScaledVector(tmp, Math.min(1, ((yari ? 78 : 66) * dt) / d));
    orF
      .copy(U.nis)
      .sub(p)
      .setY(U.nis.y - p.y + 13)
      .normalize();
    anH.copy(p).setY(p.y - 13);
    const L = ufoIsin(anH, orF, dt);
    anK.copy(anH).addScaledVector(orF, L);
    scene.add(I.g);
    isinKoy(
      I.g,
      anH,
      anK,
      Math.min(1, U.t * 5, (1.25 - U.t) * 6) * 0.75 * clamp(segD(anH, anK, cam.position) / 26, 0.3, 1),
    );
    if (!S.dead && segD(anH, anK, S.p) < 7) hurtMe(95 * dt);
    if (U.t < 0) {
      scene.remove(I.g);
      ufoGec(U, 'acik', 3.1);
      say('Zırhı açıldı, vur!', 1.4);
    }
  } else if (U.st === 'sehre') {
    acik = U.t < 0.6;
    git = 3;
    if (U.t < 0) ufoGec(U, 'eri', 4.2);
  } else if (U.st === 'eri') {
    /* binanın tepesinden aşağı ışın */
    acik = true;
    if (U.b.hp <= 0 || U.t < 0) {
      scene.remove(I.g);
      ufoGec(U, 'dolas', 0.8);
    } else {
      scene.add(I.g);
      anH.copy(p).setY(p.y - 13);
      isinKoy(I.g, anH, anK.set(U.b.x, 5 + U.b.h, U.b.z), 0.8);
      orHas(U.b, 20 * dt);
      if (Math.random() < 0.5) orToz(U.b, 1);
    }
  } else if (U.st === 'acik') {
    acik = true;
    dumanla(f, 22, dt);
    if (U.t < 0) ufoGec(U, 'dolas', 0.7);
  }
  if (git) p.lerp(U.h, 1 - Math.exp(-dt * git));
  p.y = Math.max(p.y, ground(p.x, p.z) + 45);
  f.vel.set(0, 0, 0);
  f.shut = !acik;
  U.acik = acik;
  ufoPoz(U, dt, acik && U.st === 'acik');
  if (S.p.distanceTo(p) < 27) crash(false, "UFO'ya çarptın");
};
const ufoPoz = (U, dt, sersem) => {
  const e = U.son || (U.son = U.p.clone()),
    k = Math.min(1, dt * 7);
  U.ac = lerp(U.ac, U.acik ? 1 : 0, Math.min(1, dt * 8));
  ufoPlaka(U.m, U.ac);
  /* gidişe yatar, sersemken sallanır */
  if (dt) {
    U.m.rotation.x = lerp(
      U.m.rotation.x,
      clamp((U.p.z - e.z) * 0.05, -0.5, 0.5) + (sersem ? Math.sin(S.t * 6) * 0.2 : 0),
      k,
    );
    U.m.rotation.z = lerp(
      U.m.rotation.z,
      clamp((e.x - U.p.x) * 0.05, -0.5, 0.5) + (sersem ? Math.cos(S.t * 5) * 0.2 : 0),
      k,
    );
  }
  e.copy(U.p);
  U.m.position.set(U.p.x, U.p.y + Math.sin(S.t * 2) * 2, U.p.z);
};
const ufoBasla = () => {
  filmKapaOr();
  if (!OR.U) OR.U = ufoKur();
  OR.ph = 'ufo';
  Object.assign(OR.U, { st: 'dolas', t: 1.4, n: 0, v: 1, des: 0 });
  OR.U.p.set(0, 210, GZ);
  OR.U.h.copy(OR.U.p);
  orHazir(OR.U.p, 560);
  OR.ufoF = sisFoe({
    n: 'UFO',
    hp: ORC.ufo,
    r: 25,
    pt: 4000,
    main: true,
    shut: true,
    ai: ufoAi,
    onDie: () => (OR.ph = 'ufoOl'),
  });
  OR.ufoF.hp = OR.ufoCan || ORC.ufo;
  ucanGetir(1, 0);
  say('Işından sonra zırhı açılır, o an vur!', 3);
  kartGoster(['ufo']);
};
const ufoOlum = () => {
  const U = OR.U,
    I = isinlar();
  OR.ph = 'olum';
  scene.remove(I.g, I.n);
  U.acik = true;
  orTemiz();
  let hiz = 1;
  const y0 = U.p.y;
  olumBasla({
    m: U.m,
    geo: () => {
      const g = topla(U.m, new T.Matrix4().copy(U.m.matrixWorld).invert()),
        [a, b] = kesGeo(g, 0, 1.5);
      return [...kesGeo(a, 2, -2), ...kesGeo(b, 2, 3)];
    },
    bas: 'UFO düşüyor!',
    ad: 'ŞEHİR KURTULDU',
    sure: 10.5,
    R: 190,
    h: Math.max(120, y0 - 40),
    olay: [
      [2.6, 0, [-32, 24, -20], 2, 1.1],
      [3.6, 3, [34, 20, 22], 2.4, 1.2],
      [4.8, [1, 2], [0, 26, 0], 1.6, 2],
    ],
    govde: (g, t, dt) => {
      hiz = Math.min(7, 1 + t * 1.6);
      g.rotation.y += hiz * dt;
      g.rotation.z = Math.sin(t * 6) * 0.16 + t * 0.05;
      g.position.y = y0 - t * t * 1.4;
    },
    bit: () => {
      OR.U = null;
      Object.assign(OR, { ph: 'son', t: 0 });
      mission.over = true;
      S.god = true;
    },
  });
};

/* --- Sinematikler --- */
const orTemiz = () => {
  foes.forEach(f => scene.remove(f.m));
  foes = [];
  const I = isinlar();
  scene.remove(I.g, I.n, I.s);
  I.s.material.opacity = 1;
};
const filmAcOr = ad => {
  Object.assign(OR, { ph: ad, t: 0, a1: 0, a2: 0 });
  Object.assign(S, { film: true, scope: false, god: true, dead: 0 });
  clearShots();
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
};
const filmKapaOr = () => {
  S.film = false;
  $('app').className = '';
  plane.visible = true;
  S.shake = 0;
  S.ground = false;
  orTemiz();
};
/* oyuncuyu boss'tan d kadar uzağa, yüzü ona dönük koyar */
const orHazir = (p, d) => {
  S.p.set(p.x, 190, p.z + d);
  S.yaw = S.pit = S.bank = 0;
  S.v = (J.min + J.max) / 2;
  Object.assign(S, { dead: 0, god: false, ground: false, hurt: 0 });
  plane.visible = true;
  orCan(0.5);
  snap = true;
  $('boss').hidden = false;
  $('boss').className = '';
};
const orCan = k => {
  S.hp = Math.min(J.hp, S.hp + J.hp * k);
  misFill();
  S.mr = S.mr2 = 0;
  S.bm = bombMax();
  S.fla = 3;
};
/* Ana, ayakta en çok binası kalan bloktan çıkar */
const anaFilm = () => {
  let e = [1, 1],
    en = -1;
  for (const q of [
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, 2],
    [2, 1],
    [-2, 1],
  ]) {
    const n = orBl.get(q.join()).filter(b => b.hp > 0).length;
    if (n > en) {
      en = n;
      e = q;
    }
  }
  filmAcOr('anaFilm');
  orTemiz();
  OR.A = anaKur(e[0] * GP, GZ + e[1] * GP, -95);
  OR.A.yaw = Math.PI;
  OR.A.R.visible = false;
  say('Yer sarsılıyor…', 2);
};
const ufoFilm = () => {
  filmAcOr('ufoFilm');
  orTemiz();
  OR.U = ufoKur();
  OR.U.p.set(0, 720, GZ);
  OR.hb = orB.filter(b => b.hp > 0 && b.H > 55 && Math.hypot(b.x, b.z - GZ) < 330).sort((a, b) => b.H - a.H)[0];
  say('Gökyüzünde bir şey var…', 2.2);
};
const orFilm = dt => {
  const t = (OR.t += dt);
  OR.dt = dt;
  nukeStep(dt);
  flash = Math.max(0, flash - dt);
  orYikStep(dt);
  orOlu(dt);
  S.shake = Math.max(0, S.shake - dt * 1.2);
  if (OR.ph === 'anaFilm') {
    const A = OR.A;
    if (t < 2 && (OR.fx = (OR.fx || 0) - dt) <= 0) {
      OR.fx = 0.12;
      S.shake = 0.35;
      puff(A.p.x + R1(120), 7, A.p.z + R1(120), 0xb9ada0, 9, 1.6, R1(20), 12, R1(20), 10, 0, 0.6);
      noise(0.3, 160, 0.25);
    }
    if (t > 1.9 && !OR.a1) {
      OR.a1 = 1;
      A.R.visible = true;
      for (const b of orBl.get(Math.round(A.p.x / GP) + ',' + Math.round((A.p.z - GZ) / GP))) orHas(b, 999, 32);
      boom(false, 1);
      S.shake = 1;
    }
    if (t > 1.9) {
      const u = adim(t, 1.9, 4.8);
      A.p.y = lerp(-95, 66, u);
      /* bacaklar gövdeyle birlikte topraktan sıyrılır */
      for (const l of A.l) {
        anaAyak(A, l, l.f);
        l.f.y = lerp(-60, l.f.y, clamp(u * 1.5, 0, 1)) + Math.sin(clamp(u * 1.5, 0, 1) * Math.PI) * 45;
        l.t = 1;
      }
      anaPoz(A, 0);
      if (u < 1 && Math.random() < 0.6) blast(t3.set(A.p.x + R1(80), 12, A.p.z + R1(80)), 1);
    }
    if (t > 4.7 && !OR.a2) {
      OR.a2 = 1;
      kukre(0.8);
      say('ÖRÜMCEK ANA', 2.6, true);
    }
    if (t > 7.8) anaBasla();
  } else {
    const U = OR.U;
    U.p.y = lerp(720, 215, adim(t, 0.4, 4));
    U.m.children[0].rotation.y += dt * 1.4;
    U.acik = t < 3.2;
    ufoPoz(U, dt);
    if (Math.random() < 0.6)
      puff(U.p.x + R1(150), U.p.y + 50 + R1(30), U.p.z + R1(150), 0xe8d3c6, 34, 1.8, R1(30), 4, R1(30), 16, 0, 0.35);
    if (t > 0.5 && !OR.a1) {
      OR.a1 = 1;
      tone(110, 3.4, 0, 'sine', 0.2);
      tone(165, 3, 0.5, 'sine', 0.1);
    }
    if (t > 4.2 && !OR.a2) {
      OR.a2 = 1;
      say('UFO', 2.6, true);
      [196, 147, 98].forEach((f, i) => tone(f, 0.7, i * 0.2, 'sawtooth', 0.07));
    }
    /* ilk ışın: şehrin en yüksek binalarından birini eritir */
    const I = isinlar();
    if (OR.hb && t > 5 && t < 6.6) {
      scene.add(I.g);
      anH.copy(U.p).setY(U.p.y - 13);
      isinKoy(I.g, anH, anK.set(OR.hb.x, 5 + OR.hb.h * 0.7, OR.hb.z), 0.9);
      orHas(OR.hb, 110 * dt, OR.hb.hp < 110 * dt ? 30 : 0.01);
      S.shake = Math.max(S.shake, 0.4);
    } else scene.remove(I.g);
    if (t > 8.2) ufoBasla();
  }
};
const orCam = () => {
  const t = OR.t,
    c = cam.position;
  if (OR.ph === 'anaFilm') {
    const A = OR.A,
      a = 0.5 + t * 0.07,
      R = lerp(270, 190, adim(t, 2, 6));
    c.set(A.p.x + Math.sin(a) * R, lerp(150, 105, adim(t, 2, 6)), A.p.z + Math.cos(a) * R);
    t3.set(A.p.x, lerp(20, 58, adim(t, 2, 5)), A.p.z);
  } else {
    const U = OR.U;
    c.set(lerp(150, 60, adim(t, 0, 7)), 150, GZ + lerp(300, 240, adim(t, 0, 7)));
    t3.copy(U.p).setY(U.p.y - 20);
    if (t > 4.8 && OR.hb) t3.lerp(t2.set(OR.hb.x, OR.hb.H, OR.hb.z), 0.4 * adim(t, 4.8, 5.4));
  }
  c.y = Math.max(c.y, ground(c.x, c.z) + 14);
  c.x += R1(S.shake * 3);
  c.y += R1(S.shake * 3);
  cam.lookAt(t3);
};

/* --- Akış --- */
const ORD = [
  null,
  { n: 14, en: 10, say: 'Örümcekler şehri kemiriyor! Vur onları' },
  { n: 12, en: 10, t: 3, r: 1, say: '2. dalga: uçan robot askerler geliyor!' },
  { n: 12, en: 11, t: 2, r: 2, say: '3. dalga: daha çok örümcek, daha çok robot!' },
];
const orNext = w => {
  const W = ORD[w];
  OR.sira = W.n;
  OR.en = W.en;
  if (w > 1) {
    ucanGetir(W.t, W.r);
    orAsker();
    OR.can = Math.min(ORC.max, OR.can + ORC.max * 0.05);
  }
  say(W.say, 2.8);
  kartGoster([W.t && 'tarama', W.r && 'roktrob']);
};
/* ölen örümcekler ters döner, sonra listeden çıkar */
const orOlu = dt => {
  for (const o of tgs) if (o.t === 'orum' && o.hp <= 0) o.olu += dt;
  tgs = tgs.filter(o => o.t !== 'orum' || o.hp > 0 || o.olu < 1.7);
};
const orKal = () => (OR.ph === 'dalga' ? OR.sira : 0) + orumler() + ucanlar();
const orSehirBar = () => {
  const k = clamp(OR.can / ORC.max, 0, 1);
  $('sehir').hidden = false;
  $('sehir').className = (k < 0.35 ? 'az' : '') + (OR.uz - S.t > 1.4 ? ' vur' : '');
  $('sehN').textContent = 'Şehir %' + Math.ceil(k * 100);
  $('sehB').style.width = k * 100 + '%';
};
const orBossBar = () => {
  if (OR.ph === 'ana') {
    const n = OR.kese.reduce((a, f) => a + Math.max(0, f.hp), 0),
      l = OR.kese.filter(alive).length;
    $('bosN').textContent = 'Örümcek Ana: ' + (l ? l + ' kese' : 'ZIRHI AÇIK');
    $('bosB').style.width = ((n + Math.max(0, OR.anaF.hp)) / (ORC.kese * 4 + ORC.ana)) * 100 + '%';
  } else {
    $('bosN').textContent = 'UFO: ' + (OR.ufoF.shut ? 'zırhı kapalı' : 'ZIRHI AÇIK');
    $('bosB').style.width = (Math.max(0, OR.ufoF.hp) / ORC.ufo) * 100 + '%';
  }
};
const orStep = dt => {
  OR.dt = dt;
  OR.t += dt;
  kuleCarp();
  orYikStep(dt);
  for (const o of tgs) if (o.t === 'orum' && alive(o)) orumStep(o, dt);
  orOlu(dt);
  if (OR.kaos) orKara(dt);
  else if (OR.t > 25) orKaos();
  kiyTop(dt);
  orSehirBar();
  if (OR.can <= 0) {
    if (!OR.lost) {
      OR.lost = 1;
      say('Şehir düştü!', 3.5);
      nuke(V(0, 8, GZ), 0.6);
    }
    return endSoon(OR, dt, 5);
  }
  if (OR.ph === 'dalga') {
    /* yerden yenileri çıkar */
    if (OR.sira > 0 && orumler() < OR.en && (OR.ct -= dt) <= 0) {
      OR.ct = 1.1;
      OR.sira--;
      orCik();
    }
    waveStep(OR, 3, dt, orKal(), orNext);
    if (OR.won === 3 && (OR.bek += dt) > 2.5 && !S.dead) anaFilm();
  } else if (OR.ph === 'ana' || OR.ph === 'ufo') orBossBar();
  else if (OR.ph === 'anaOl') anaOlum();
  else if (OR.ph === 'ufoOl') ufoOlum();
  else if (OR.ph === 'ara') {
    if (OR.t > 4 && !S.dead) ufoFilm();
  } else if (OR.ph === 'son') {
    starStep(dt);
    if (S.stars < 3) endSoon(OR, dt, 7);
  }
};
/* --- Dünya --- */
const sivG = merge([
    [box(0.5, 0.66, 0.3), 0xffffff, M(0, 1.28)],
    [ball(0.18, 8, 6), 0xc98f68, M(0, 1.8)],
    [ball(0.2, 8, 5), 0x3a2a20, M(0, 1.87, 0.03, 0, 0, 0, 1, 0.75, 1)],
    [box(0.14, 0.14, 0.5), 0xffffff, M(0.3, 1.7, -0.1, 1.1)],
    [box(0.14, 0.14, 0.5), 0xffffff, M(-0.3, 1.7, -0.1, 1.1)],
  ]),
  sivA = new T.InstancedMesh(sivG, matF, 48),
  sivB = new T.InstancedMesh(sivG, matF, 1),
  sivL = new T.InstancedMesh(legG, matF, 96);
for (let q = 0; q < 48; q++)
  sivA.setColorAt(q, new T.Color([0xd9534f, 0xf0ad4e, 0x5bc0de, 0xf5f5f5, 0x7ac36a, 0x9b59b6][q % 6]));
const orW = {
  off: geceW.off,
  height: orY,
  open: () => {
    orKurB();
    sehirAc(true);
    const cok = (G, mat, n) => {
      const I = new T.InstancedMesh(G, mat, n);
      I.count = 0;
      I.frustumCulled = false;
      scene.add(I);
      return I;
    };
    orS = {
      gov: cok(orG, matF, ORN),
      isi: cok(orIs, parlak, ORN),
      bac: cok(orBac, matF, ORN * 8),
      mol: cok(molozG, matF, orB.length),
    };
    for (const I of [sivA, sivL]) {
      I.frustumCulled = false;
      I.count = 0;
      scene.add(I);
    }
    scene.add(paA, paB, paL);
  },
  close: () => {
    orS.ilk = null;
    for (const k in orS) {
      if (!orS[k]) continue;
      scene.remove(orS[k]);
      orS[k].dispose();
    }
    orS = null;
    scene.remove(sivA, sivL, paA, paB, paL);
    orBl = null;
    orB = [];
    geceW.close();
  },
  draw: () => {
    geceW.draw();
    orumCiz();
    menInto(OR ? OR.siv : [], sivA, sivB, sivL);
    menInto(OR ? OR.pals : [], paA, paB, paL);
  },
  map: geceW.map,
};
/* görev yeniden başlayınca yıkılan binalar geri gelir */
const orOnar = () => {
  const p = sehir.g.children[1].geometry.attributes.position;
  if (!orS.ilk) {
    orS.ilk = p.array.slice();
    for (const c of sehir.araba) c.v0 = c.v;
  } else {
    p.array.set(orS.ilk);
    p.needsUpdate = true;
    for (const c of sehir.araba) c.v = c.v0;
  }
  for (const b of orB) Object.assign(b, { h: b.H, hp: ORC.bina, n: 0, ben: 0 });
  orS.mol.count = 0;
};
const orKur = () => {
  orOnar();
  /* çatılarda dost uçaksavar */
  for (const [i, j] of AAB) {
    const x = i * GP,
      z = GZ + j * GP,
      h = ground(x, z),
      m = new T.Mesh(kumT, matF);
    m.position.set(x, h, z);
    scene.add(m);
    const b = orBl.get(i + ',' + j)[0],
      a = mkAlly({ n: 'Dost uçaksavar', m, p: V(x, h + 7, z), hp: 300, r: 9, gun: 'aa', gt: 1, b });
    a.head = new T.Mesh(TY.aa.g, matF);
    a.head.position.y = 3;
    m.add(a.head);
  }
  /* kavşaklarda mavi tanklar */
  for (const [i, j, y] of [
    [-2, 1, 0],
    [1, 2, 1.57],
    [2, -2, 3.1],
    [-3, -1, -1.57],
    [0, -3, 0],
  ]) {
    const m = new T.Mesh(tankG, palM);
    m.position.set(SOK(i), 5, GZ + SOK(j));
    m.rotation.y = y;
    scene.add(m);
    const a = mkAlly({ n: 'Dost tank', m, p: V(SOK(i), 8, GZ + SOK(j)), hp: 400, r: 8, gun: 'tank', gt: 1, yaw: y });
    a.tur = new T.Mesh(tankT, palM);
    a.tur.position.y = 3;
    m.add(a.tur);
  }
  /* geldiğimizde şehir çoktan sarılmış: bir kısmı duvarlarda */
  for (let q = 0; q < 10; q++) {
    const o = orumEkle(SOK((q % 5) - 2), GZ + SOK(((q * 3) % 7) - 3));
    o.g.y = 5;
    orBina(o);
    if (q % 2 && o.yol) {
      const w = o.yol[o.yol.length - 1];
      o.g.set(w[0], 5 + o.yk * 0.7, w[1]);
      o.st = 'tir';
      o.yol = [];
    }
  }
};
MIS.orumcek = {
  n: 'Örümcek İstilası',
  first: 320000,
  again: 120000,
  third: 320000,
  pass: 1,
  g: ['1 yıldız: şehri kurtar', '2 yıldız: şehrin en az %50 canı kalsın', '3 yıldız: şehrin en az %75 canı kalsın'],
  h: 'Zor görev. Robot örümcekler şehrimizi sardı:',
  e: [
    'Robot örümcekler binaları kemirir. Sana sadece çok alçalırsan ateş ederler',
    'Dikkat: senin yanlış atışların ve bombaların da şehre zarar verir',
    'Uçan robot askerler: taramalı ve roketçi',
    'Yavru saçan dev Örümcek Ana',
    'Ana düşman: lazer atan UFO',
    'Ölürsen kaldığın yerden devam edersin ama şehir can kaybeder',
  ],
  kart: ['orum', 'tarama', 'roktrob', 'orumcekana', 'ufo'],
  kn: 1,
  whole: true,
  world: orW,
  film: orFilm,
  cam: orCam,
  skip: () => {
    if (OR.t < 1.5) return;
    if (OR.ph === 'anaFilm') {
      const A = OR.A;
      A.R.visible = true;
      A.p.y = 62;
      for (const l of A.l) anaAyak(A, l, l.f);
      anaBasla();
    } else ufoBasla();
  },
  retry: () => {
    if (OR.can <= 0 || OR.ph === 'son') return false;
    OR.can = Math.max(60, OR.can - ORC.max * 0.06);
    clearShots();
    S.hp = 0;
    if (OR.ph === 'ana') {
      OR.anaCan = OR.anaF.hp;
      anaBasla();
    } else if (OR.ph === 'ufo') {
      OR.ufoCan = OR.ufoF.hp;
      ufoBasla();
    } else {
      S.p.set(0, 200, GZ + 1150);
      S.yaw = S.pit = S.bank = S.hurt = S.dead = 0;
      S.v = (J.min + J.max) / 2;
      plane.visible = true;
      snap = true;
      say('Sen yokken şehir hasar aldı: −%6', 2.4);
    }
    orCan(1);
    return true;
  },
  start: () => {
    mission.over = false;
    OR = {
      ph: 'dalga',
      t: 0,
      dt: 0,
      w: 1,
      won: 0,
      brk: 0,
      bek: 0,
      can: ORC.max,
      kemir: 0.27,
      ben: 0,
      uyari: 0,
      uz: 0,
      ol: 0,
      dus: [],
      yng: [],
      yt: 0,
      ct: 3,
      pals: [],
      siv: [],
    };
    orKur();
    orNext(1);
    OR.sira = ORD[1].n - 10;
    S.p.set(0, 210, GZ + 1500);
    S.v = (J.min + J.max) / 2;
    stream(true);
    snap = true;
  },
  step: orStep,
  cevre: orCevre,
  /* robotların binaya isabeti */
  onAlly: (a, d) => a.bina && orHas(a.bina, d),
  left: orKal,
  count: () => (OR.ph !== 'son' ? 0 : OR.can >= ORC.max * 0.75 ? 3 : OR.can >= ORC.max * 0.5 ? 2 : 1),
  starTxt: n =>
    ['', '1 yıldız! Şehir ayakta kaldı', '2 yıldız! Şehrin çoğu kurtuldu', '3 yıldız! Şehri tertemiz kurtardın'][n],
  clear: () => {
    anaSil();
    ufoSil();
    orTemiz();
    OR = null;
    $('boss').hidden = $('sehir').hidden = true;
  },
  goal: () =>
    ({
      dalga: `Dalga ${OR.w}/3, düşman ${orKal()}`,
      ana: `Örümcek Ana, yavru ${orumler()}`,
      ufo: 'UFO',
      ara: 'Bir sessizlik…',
    })[OR.ph] || (OR.ph === 'son' ? 'Şehir kurtuldu' : ''),
  result: () =>
    (OR.can <= 0 ? 'Şehir düştü. ' : `Şehrin %${Math.ceil((OR.can / ORC.max) * 100)} canı kaldı. `) +
    `${OR.ol} örümcek vurdun.` +
    benYaz(OR, ORC.max),
  hurt: 0.32,
  reload: 1.7,
};
