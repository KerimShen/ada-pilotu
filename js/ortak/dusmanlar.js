/* Düşman uçaklarının ve yer savunmasının davranışı, dalga ve görev adımı. */
const ED = { sp0: 70, ms: 135, mt: 1.15, md: 32, blast: 8, l: 7 };
/* seri atış. w: R menzil, n mermi, rel ara sn, sp hız, spr dağılma, dmg; o.gt ve o.bn kullanır */
const burstFire = (o, dt, w, from) => {
  if ((o.gt -= dt) > 0) return;
  const d = from.distanceTo(S.p);
  if (d > w.R * (J.stl || 1) || !gordu(o)) {
    o.gt = 0.4;
    return;
  }
  if (!o.bn) o.bn = w.n;
  o.bn--;
  o.gt = o.bn ? 0.11 : w.rel * (1 + Math.random() * 0.7) * Z.rel;
  lead(from, S, w.sp, tmp).sub(from).normalize();
  const q = w.spr * Z.spr;
  tmp.x += R1(q);
  tmp.y += R1(q);
  tmp.z += R1(q);
  shoot(t3.copy(from).addScaledVector(tmp, 6), tmp, w.sp, false, w.dmg, 1.6);
  if (d < 330) noise(0.05, 900, 0.05);
};
const enemies = dt => {
  zekaStep(dt);
  for (const f of foes) {
    if (f.fl > 0) f.fl -= dt;
    if (f.hp <= 0 && f.fall) f.fall(f, dt);
    else if (f.hp <= 0) {
      f.dt += dt;
      f.pit = lerp(f.pit, -1, dt * 1.3);
      f.bank += dt * 5;
      f.p.addScaledVector(dirOf(f, t3), f.v * dt);
      if ((f.sm = (f.sm || 0) - dt) <= 0) {
        f.sm = 0.04;
        puff(f.p.x, f.p.y, f.p.z, Math.random() < 0.4 ? 0xff8a2a : 0x3a3538, 4, 1.6, R1(4), 4, R1(4), 4, 0, 0.8);
      }
      if (f.p.y < ground(f.p.x, f.p.z) + 2 || f.dt > 5) {
        blast(f.p, 1.3, height(f.p.x, f.p.z) < 0);
        boom(false, 0.25);
        scene.remove(f.m);
        f.gone = 1;
      }
    } else if (f.ai) f.ai(f, dt);
    else if (f.heli) heliStep(f, dt);
    else {
      f.tm -= dt;
      tmp.copy(S.p).sub(f.p);
      const d = tmp.length();
      dirOf(f, t2);
      const face = t2.dot(tmp) / d,
        meD = -fwd.dot(tmp) / d;
      let want = Math.atan2(-tmp.x, -tmp.z),
        wp = Math.asin(clamp(tmp.y / d, -1, 1)),
        sp = f.max;
      if (f.st === 'go' && d < 95 && face > 0) {
        f.st = 'away';
        f.tm = 2.2 + Math.random() * 1.5;
        f.side = Math.random() < 0.5 ? 1 : -1;
        f.hd = f.yaw + f.side * 0.5;
      } else if (f.st === 'go' && meD > 0.9 && face < 0 && d < 450 && f.tm <= 0) {
        f.st = 'weave';
        f.tm = 2 + Math.random() * 2;
        f.side = -f.side;
      } else if (f.st !== 'go' && f.tm <= 0) {
        f.st = 'go';
        f.tm = 2.5;
      }
      if (f.st === 'away') {
        want = f.hd;
        wp = 0.15;
      } else if (f.st === 'weave') {
        want = f.yaw + f.side * 1.2;
        wp = f.side * 0.25;
        sp *= 1.08;
      }
      if (d > 900) sp *= 1.35;
      if (ZO && !S.dead && !S.ground) {
        zy.want = want;
        zy.wp = wp;
        zy.sp = sp;
        ucakZeka(f, dt, d, face, meD, zy);
        want = zy.want;
        wp = zy.wp;
        sp = zy.sp;
      }
      const e = wrap(want - f.yaw);
      f.bank = lerp(f.bank, clamp(e * 2.2, -1.15, 1.15), Math.min(1, dt * 2.6));
      f.yaw += f.bank * f.turn * dt * 0.9 * Z.don;
      const g = Math.max(ground(f.p.x, f.p.z), ground(f.p.x + t2.x * 140, f.p.z + t2.z * 140));
      wp = clamp(wp, -0.45, 0.5);
      if (f.p.y < g + 45) wp = 0.5;
      f.pit = lerp(f.pit, wp, Math.min(1, dt * 2));
      f.v = lerp(f.v, sp, dt);
      f.p.addScaledVector(dirOf(f, t2), f.v * dt);
      f.p.y = Math.max(f.p.y, ground(f.p.x, f.p.z) + 14);
      if (!S.dead && !S.ground) {
        if (f.st === 'go' && face > 0.965 && d < 430 && gordu(f)) {
          if ((f.gt -= dt) <= 0 && atesSira(f)) {
            if (!f.bn) f.bn = f.ace ? 9 : 6;
            f.bn--;
            f.gt = f.bn ? 0.09 : (1.6 + Math.random() * 1.4) * Z.rel;
            lead(f.p, S, 380, tmp).sub(f.p).normalize();
            const q = (f.ace ? 0.028 : 0.045) * Z.spr;
            tmp.x += R1(q);
            tmp.y += R1(q);
            tmp.z += R1(q);
            shoot(t3.copy(f.p).addScaledVector(t2, 6), tmp, 380, false, f.ace ? 5 : 4, 1.3);
            if (d < 300) noise(0.05, 1100, 0.06);
          }
        }
        f.mt -= dt;
        if (
          (S.wave > 1 || (mission && mission.foeMis)) &&
          f.mt <= 0 &&
          face > 0.93 &&
          d < 650 &&
          d > 180 &&
          gordu(f) &&
          fuzeBos()
        ) {
          f.mt = (f.ace ? 9 : 15) * Z.rel;
          launch(f.p, t2, false, S, ED);
        }
        if (d < 7) {
          hit(f, 999);
          hurtMe(55);
        }
      }
      if (f.hp < f.mh * 0.45 && (f.sm = (f.sm || 0) - dt) <= 0) {
        f.sm = 0.07;
        puff(f.p.x, f.p.y, f.p.z, 0x5a5054, 2.5, 1, 0, 2, 0, 3, 0, 0.6);
      }
    }
    f.m.position.copy(f.p);
    f.m.rotation.set(f.pit, f.yaw, f.bank);
  }
  foes = foes.filter(f => !f.gone);
  for (const o of tgs) {
    if (o.fl > 0) o.fl -= dt;
    const d = o.p.distanceTo(S.p);
    if (o.hp <= 0) {
      if (o.burn >= 0) o.burn -= dt;
      if (d < 1500 && !(o.burn < 0) && (o.sm -= dt) <= 0) {
        o.sm = o.veh ? 0.4 : 0.16;
        puff(
          o.p.x + R1(5),
          o.veh ? o.p.y - 1 : (o.yer || 0) + 7,
          o.p.z + R1(5),
          Math.random() < 0.25 ? 0xff8a2a : 0x3a3538,
          5,
          2.6,
          3 + R1(3),
          12,
          R1(3),
          4,
          0,
          0.7,
        );
      }
      continue;
    }
    if (S.dead || S.ground) continue;
    if (o.t === 'aa' || o.t === 'sam') o.m.rotation.y = Math.atan2(S.p.x - o.p.x, S.p.z - o.p.z);
    if (o.t === 'aa' && d < 620 * (J.stl || 1) && gordu(o) && (o.gt -= dt) <= 0) {
      if (!o.bn) o.bn = 6;
      o.bn--;
      o.gt = o.bn ? 0.12 : (1.9 + Math.random() * 1.5) * Z.rel;
      lead(o.p, S, 360, tmp);
      /* Zor'da mermiler uçuş yolunun önüne duvar gibi dizilir */
      if (ZO > 1) {
        tmp.addScaledVector(fwd, S.v * (o.bn - 2) * 0.12);
        if (!o.bn) nobet(o);
      }
      tmp.sub(o.p).normalize();
      const q = 0.075 * Z.spr;
      tmp.x += R1(q);
      tmp.y += R1(q);
      tmp.z += R1(q);
      shoot(t3.copy(o.p).addScaledVector(tmp, 10), tmp, 360, false, (mission && mission.aaDmg) || 4, 1.8);
      if (d < 350) noise(0.06, 800, 0.07);
    }
    if (o.t === 'sam' && d < 850 * (J.stl || 1) && gordu(o) && (o.mt -= dt) <= 0 && fuzeBos()) {
      o.mt = 12 * Z.rel;
      tmp.copy(S.p).sub(o.p).normalize();
      tmp.y += 0.6;
      launch(t3.copy(o.p).setY(18), tmp, false, S, ED);
      noise(0.7, 700, 0.15);
    }
    if (d < o.r * 0.75 + (o.ship ? o.L : 0) && gap(S.p, o) < -o.r * 0.25 && !S.dead) crash(false);
  }
  if (isM()) {
    mission.step(dt);
  } else if (war() && !S.dead) {
    const left = S.kind === 'air' ? foes.some(alive) : tgs.some(alive);
    if (!left) {
      if (!S.wait) {
        S.wait = 3.4;
        const b = 100 * S.wave + (S.kind === 'base' ? 200 : 0);
        S.score += b;
        say((S.kind === 'air' ? 'Dalga temizlendi +' : 'Üs yok edildi +') + b, 2.6);
        [523, 659, 784].forEach((f, i) => tone(f, 0.3, i * 0.12));
      } else if ((S.wait -= dt) <= 0) nextWave();
    }
  }
};
