/* Uçuş fiziği: her adımda oyuncunun uçağı. */
const step = dt => {
  S.t += dt;
  S.shake = Math.max(0, S.shake - dt * 1.6);
  S.hurt = Math.max(0, S.hurt - dt * 1.4);
  if (S.film) return OL && OL.film ? olumFilm(dt) : mission.film(dt);
  if (S.dead) {
    S.dead += dt;
    S.v = 0;
    S.tg = null;
    weapons(dt);
    enemies(dt);
    if (S.dead > 2 && !(mission && mission.retry && mission.retry())) end();
    return;
  }
  let sx = stick.x,
    sy = stick.y;
  if (keys.ArrowLeft || keys.KeyA) sx = -1;
  if (keys.ArrowRight || keys.KeyD) sx = 1;
  if (keys.ArrowUp || keys.KeyW) sy = -1;
  if (keys.ArrowDown || keys.KeyS) sy = 1;
  if (keys.ShiftLeft || keys.KeyE) S.gas = Math.min(1, S.gas + dt);
  if (keys.ControlLeft || keys.KeyQ) S.gas = Math.max(0, S.gas - dt);
  let up = inv ? sy : -sy;
  const curve = q => q * (0.45 + 0.55 * Math.abs(q));
  sx = curve(sx);
  up = curve(up);
  if (mission && mission.pilot && !S.ground) [sx, up] = mission.pilot(sx, up);
  const ring = S.kind === 'ring',
    dry = ring && S.fuel <= 0,
    gas = dry ? 0 : S.gas;
  if (ring && !S.ground) {
    const f = S.fuel;
    S.fuel = Math.max(0, f - dt * (0.5 + gas * 0.75) * (1.1 + Math.min(1, S.rings * 0.025)));
    if (f > 0 && !S.fuel) say('Yakıt bitti! Piste süzül', 3);
    else if (f > 25 && S.fuel <= 25) {
      say('Yakıt azalıyor', 2);
      tone(330, 0.2);
      tone(330, 0.2, 0.3);
    }
  }
  if (S.ground) {
    /* inişten sonra gaz tam kapanmasa da uçak durur */
    const g = S.air > 6 && gas < 0.35 ? 0 : gas;
    S.v += clamp(g * 74 - S.v, -16 * dt, (J.prop ? 13 : 17) * dt);
    S.bank = lerp(S.bank, 0, Math.min(1, dt * 8));
    S.yaw -= sx * dt * clamp(S.v * 0.05, 0, 0.8);
    let tp = 0;
    if (S.v > 27 && up > 0.15 && gas > 0.35) tp = up * 0.4;
    if (S.v > 44 && gas > 0.6) tp = Math.max(tp, 0.16);
    S.pit = lerp(S.pit, tp, Math.min(1, dt * 3));
    if (S.pit > 0.07 && S.v > 27 && gas > 0.35) {
      S.ground = false;
      /* sekerse iniş hakkı kaybolmasın */
      if (S.air <= 6) S.air = 0;
      S.p.y += 0.15;
    }
    if (S.v < 6 && S.air > 6) {
      S.air = 0;
      S.land++;
      S.fuel = 100;
      S.hp = J.hp;
      misFill();
      S.fla = 3;
      S.bm = bombMax();
      if (ring) S.score += 200;
      say(ring ? 'Güzel iniş! +200, depo doldu' : war() ? 'Uçak onarıldı, silahlar dolu' : 'Güzel iniş!', 2.6);
      [523, 659, 784].forEach((f, i) => tone(f, 0.3, i * 0.12));
      wipe();
      fill();
    }
  } else {
    S.air += dt;
    S.bank = lerp(S.bank, -sx * 1.12, Math.min(1, dt * 3.8 * J.turn));
    S.yaw += S.bank * dt * 0.92 * J.turn;
    let tp = up * (up > 0 ? 0.62 : 0.68);
    if (dry) tp = Math.min(tp, -0.13);
    if (S.p.y > ((mission && mission.tavan) || 420)) tp = Math.min(tp, -0.05);
    S.pit = lerp(S.pit, tp, Math.min(1, dt * 3 * J.turn));
    S.v = lerp(S.v, (dry ? 36 : J.min + gas * (J.max - J.min)) - Math.sin(S.pit) * 22, Math.min(1, dt * 0.8));
  }
  dirOf(S, fwd);
  const old = S.p.clone();
  S.p.addScaledVector(fwd, S.v * dt);
  const h = height(S.p.x, S.p.z),
    c = cellAt(S.p.x, S.p.z),
    lx = S.p.x - c.x,
    lz = S.p.z - c.z,
    flat = c.on && c.strip && h >= 4.9,
    floor = flat ? 5.3 + GEAR : Math.max(0, h) + 1;
  if (
    c.on &&
    c.strip &&
    !c.base &&
    ((Math.hypot(lx - 62, lz - 40) < 18 && S.p.y < 18) || (Math.hypot(lx - 58, lz + 20) < 8 && S.p.y < 30))
  )
    return crash(false);
  if (S.ground) {
    if (flat) S.p.y = floor;
    else if (h < 2) return crash(true);
    else S.p.y = Math.max(S.p.y - dt * 6, h + GEAR);
  } else if (S.p.y <= floor) {
    const ko = mission && mission.kolay;
    if (flat && !c.base && Math.abs(S.bank) < (ko ? 1.2 : 0.65) && fwd.y * S.v > (ko ? -34 : -17)) {
      S.ground = true;
      S.p.y = floor;
      S.pit = 0;
      tone(180, 0.15, 0, 'square', 0.05);
      if (S.air > 6) say(S.gas > 0.3 ? 'Teker yerde. Gazı kes' : 'Teker yerde', 1.8);
    } else return crash(h < 1);
  }
  const r = route[0];
  if (r) {
    const f = (x, z) => -(x - r.x) * Math.sin(r.a) - (z - r.z) * Math.cos(r.a),
      a = f(old.x, old.z),
      b = f(S.p.x, S.p.z),
      side = Math.hypot((S.p.x - r.x) * Math.cos(r.a) - (S.p.z - r.z) * Math.sin(r.a), S.p.y - r.y);
    const next = () => {
      scene.remove(r.m);
      route.shift();
      if (route[0]) route[0].m.material = ringA;
      fill();
    };
    if (a * b <= 0 && a !== b && side < r.R + 1.5) {
      S.rings++;
      S.combo = Math.min(S.combo + 1, 10);
      const g = 10 * S.combo * (side < r.R * 0.3 ? 2 : 1);
      if (ring) {
        S.score += g;
        S.fuel = Math.min(100, S.fuel + 11);
        say((side < r.R * 0.3 ? 'Tam ortadan! ' : '') + '+' + g, 0.9);
      }
      burst(S.p, 16, [0xffc53d, 0xff7a1a, 0xfff1d8], 40);
      tone(440 * Math.pow(1.0595, S.combo * 2), 0.3);
      tone(660 * Math.pow(1.0595, S.combo * 2), 0.35, 0.08);
      next();
    } else if (b > 45 && S.air > 3) {
      if (S.combo > 1) say('Halka kaçtı', 1);
      S.combo = 0;
      next();
    } else if (!S.ground && Math.hypot(S.p.x - r.x, S.p.z - r.z) > 1100) {
      wipe();
      fill();
    }
  }
  for (const q of [...bals]) {
    const d = q.position.distanceTo(S.p);
    if (d < 8) popBal(q);
    else if (d > 1500) {
      scene.remove(q);
      bals = bals.filter(b => b !== q);
    }
  }
  if (S.hp < J.hp * 0.35 && (S.sm = (S.sm || 0) - dt) <= 0) {
    S.sm = 0.06;
    puff(S.p.x - fwd.x * 5, S.p.y, S.p.z - fwd.z * 5, 0x5a5054, 1.8, 0.9, 0, 2, 0, 3, 0, 0.5);
  }
  weapons(dt);
  enemies(dt);
};
