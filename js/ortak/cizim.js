/* Kamera, mini harita, nişangâh, göstergeler ve kare çizimi. */
const look = V(),
  want = V();
let snap = true,
  roll = 0,
  wasSc = false;
const sLook = V(),
  UP = V(0, 1, 0);
const camera = dt => {
  const k = 1 - Math.exp(-dt * 4.8);
  if (S.mode === 'menu') {
    const a = 0.8 + Math.sin(S.t * 0.25) * 0.35;
    const D = 15 * (J.big || 1);
    want.set(S.p.x - Math.sin(a) * D, S.p.y + 2.6 * (J.big ? 2.6 : 1), S.p.z - Math.cos(a) * D);
    look.set(S.p.x, S.p.y - 0.2, S.p.z);
    cam.position.copy(want);
    cam.setViewOffset(W, H, W * 0.17, H * (J.big ? 0.1 : -0.02), W, H);
    cam.up.set(0, 1, 0);
    if (wasSc) {
      wasSc = false;
      cam.fov = 56;
    }
    cam.lookAt(look);
    roll = 0;
    return;
  }
  if (cam.view && cam.view.enabled) cam.clearViewOffset();
  if (S.film) {
    wasSc = false;
    snap = true;
    cam.up.copy(UP);
    cam.fov = 56;
    cam.updateProjectionMatrix();
    OL && OL.film ? olumCam() : mission.cam(dt);
    return;
  }
  const sc = S.scope && impOk.v && !S.dead;
  if (sc !== wasSc) {
    wasSc = sc;
    cam.fov = sc ? 44 : 56;
    cam.updateProjectionMatrix();
    if (sc) sLook.copy(imp);
    else {
      snap = true;
      cam.up.copy(UP);
    }
  }
  if (sc) {
    sLook.lerp(imp, 1 - Math.exp(-dt * 7));
    cam.position.set(S.p.x, S.p.y - 4, S.p.z);
    cam.up.set(-Math.sin(S.yaw), 0.4, -Math.cos(S.yaw));
    cam.lookAt(sLook);
    cam.rotateZ(R1(S.shake * 0.04));
    return;
  }
  const s = Math.sin(S.yaw),
    c = Math.cos(S.yaw),
    D = 19 + ((J.big || 1) - 1) * 14;
  want.set(S.p.x + s * D, S.p.y + 5.4 - S.pit * 9, S.p.z + c * D);
  want.y = Math.max(want.y, ground(want.x, want.z) + 2.5);
  tmp.set(S.p.x - s * 40, S.p.y + 2.5 + Math.sin(S.pit) * 34, S.p.z - c * 40);
  if (snap) {
    cam.position.copy(want);
    look.copy(tmp);
    snap = false;
  } else {
    const lag = S.dead ? 0 : S.v * dt * 0.86;
    cam.position.addScaledVector(fwd, lag);
    look.addScaledVector(fwd, lag);
    cam.position.lerp(want, k);
    look.lerp(tmp, k);
  }
  roll = lerp(roll, S.bank * 0.3, k);
  cam.lookAt(look);
  cam.rotateZ(roll + R1(S.shake * 0.06));
  cam.rotateX(R1(S.shake * 0.05));
};
const mc = $('map').getContext('2d');
const map = () => {
  const K = 0.058,
    g = mc,
    far = (p, f) => {
      let x = (p.x - S.p.x) * K,
        z = (p.z - S.p.z) * K;
      const l = Math.hypot(x, z);
      if (l > 78) {
        x *= 78 / l;
        z *= 78 / l;
      }
      g.beginPath();
      f(x, z);
      g.fill();
    };
  g.setTransform(1, 0, 0, 1, 88, 88);
  g.fillStyle = '#157482';
  g.fillRect(-88, -88, 176, 176);
  g.rotate(S.yaw);
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const c = info(Math.round(S.p.x / CELL) + i, Math.round(S.p.z / CELL) + j);
      if (!c.on) continue;
      const x = (c.x - S.p.x) * K,
        z = (c.z - S.p.z) * K;
      g.fillStyle = c.base ? '#b98a7a' : c.strip ? '#b8cf86' : '#6f9d59';
      g.beginPath();
      g.arc(x, z, c.R * 0.85 * K, 0, 7);
      g.fill();
      if (c.strip && !c.base) {
        g.fillStyle = '#24323a';
        g.fillRect(x - 3, z - 12, 6, 24);
        g.fillStyle = '#fff';
        g.fillRect(x - 1, z - 10, 2, 20);
      }
    }
  if (world && world.map) world.map(g, K);
  route.slice(0, 3).forEach((r, i) => {
    g.fillStyle = i ? '#fff1d8' : '#ff7a1a';
    g.beginPath();
    g.arc((r.x - S.p.x) * K, (r.z - S.p.z) * K, i ? 4 : 7, 0, 7);
    g.fill();
  });
  g.fillStyle = '#54e08a';
  allies.filter(alive).forEach(o => far(o.p, (x, z) => g.arc(x, z, o.big ? 6 : 3, 0, 7)));
  g.fillStyle = '#d3301f';
  tgs.filter(alive).forEach(o => {
    g.fillStyle = o.main ? '#ffc53d' : '#d3301f';
    const r = o.main ? 6 : 3;
    far(o.p, (x, z) => g.rect(x - r, z - r, r * 2, r * 2));
  });
  g.fillStyle = '#d3301f';
  men.forEach(m => {
    if (m.st !== 'dead') far({ x: m.x, z: m.z }, (x, z) => g.rect(x - 1.5, z - 1.5, 3, 3));
  });
  g.strokeStyle = '#fff';
  g.lineWidth = 2;
  foes.filter(alive).forEach(o => {
    far(o.p, (x, z) => g.arc(x, z, 6, 0, 7));
    g.stroke();
  });
  g.setTransform(1, 0, 0, 1, 88, 88);
  g.fillStyle = '#fff';
  g.strokeStyle = '#17303d';
  g.beginPath();
  g.moveTo(0, -12);
  g.lineTo(9, 10);
  g.lineTo(0, 5);
  g.lineTo(-9, 10);
  g.closePath();
  g.fill();
  g.stroke();
};
/* nişangâh, hedef kutuları ve yön okları */
const oc = $('over').getContext('2d'),
  proj = (p, o) => {
    tmp.set(p.x, p.y, p.z).applyMatrix4(cam.matrixWorldInverse);
    const b = tmp.z > -1;
    tmp.applyMatrix4(cam.projectionMatrix);
    o.x = (tmp.x * (b ? -1 : 1) * 0.5 + 0.5) * W;
    o.y = (-tmp.y * (b ? -1 : 1) * 0.5 + 0.5) * H;
    o.b = b;
    o.in = !b && o.x > 10 && o.x < W - 10 && o.y > 10 && o.y < H - 10;
    return o;
  },
  q0 = {};
const pointer = (q, col) => {
  const a = Math.atan2(q.y - H / 2, q.x - W / 2),
    g = oc;
  g.save();
  g.translate(W / 2 + Math.cos(a) * Math.min(W * 0.3, H * 0.62), H / 2 + Math.sin(a) * H * 0.3);
  g.rotate(a);
  g.beginPath();
  g.moveTo(15, 0);
  g.lineTo(-9, -11);
  g.lineTo(-4, 0);
  g.lineTo(-9, 11);
  g.closePath();
  g.fillStyle = col;
  g.fill();
  g.strokeStyle = '#fff';
  g.lineWidth = 2;
  g.stroke();
  g.restore();
};
/* koyu kenarlı yazı; gölge bulanıklığı telefonda pahalı */
const yaz = (m, x, y) => {
  oc.lineWidth = 3;
  oc.lineJoin = 'round';
  oc.strokeStyle = '#17303d';
  oc.strokeText(m, x, y);
  oc.fillText(m, x, y);
};
const overlay = () => {
  const g = oc,
    k = $('over').width / W;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, W, H);
  if (S.dead || S.film) return;
  if (wasSc) {
    g.fillStyle = '#0b1a22b8';
    g.beginPath();
    g.rect(0, 0, W, H);
    g.moveTo(W / 2 + H * 0.47, H / 2);
    g.arc(W / 2, H / 2, H * 0.47, 0, 7, true);
    g.fill();
    g.strokeStyle = '#fff';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(W / 2, H / 2, H * 0.47, 0, 7);
    g.stroke();
  }
  if (impOk.v) {
    proj(imp, q0);
    if (q0.in) {
      const n =
        tgs.some(
          o =>
            alive(o) &&
            gap(t2.set(imp.x - (o.vel ? o.vel.x * impOk.t : 0), o.p.y, imp.z - (o.vel ? o.vel.z * impOk.t : 0)), o) <
              B.R * 0.35,
        ) || men.some(m => m.st !== 'dead' && Math.hypot(m.x - imp.x, m.z - imp.z) < B.R * 0.7);
      g.strokeStyle = n ? '#ff4a2e' : '#ffc53d';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(q0.x - 26, q0.y);
      g.lineTo(q0.x - 8, q0.y);
      g.moveTo(q0.x + 8, q0.y);
      g.lineTo(q0.x + 26, q0.y);
      g.moveTo(q0.x, q0.y - 26);
      g.lineTo(q0.x, q0.y - 8);
      g.moveTo(q0.x, q0.y + 8);
      g.lineTo(q0.x, q0.y + 26);
      g.stroke();
      if (n) {
        g.fillStyle = '#fff';
        g.font = '800 15px "Saira Semi Condensed",sans-serif';
        g.textAlign = 'center';
        yaz('Bırak!', q0.x, q0.y - 32);
      }
    }
  }
  if (!S.ground && !wasSc) {
    proj(t2.copy(S.p).addScaledVector(fwd, 300), q0);
    const hot = S.tg && t3.copy(S.tg.p).sub(S.p).normalize().dot(fwd) > 0.975 && S.p.distanceTo(S.tg.p) < 560;
    g.strokeStyle = hot ? '#ff4a2e' : '#fff';
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(q0.x, q0.y, 13, 0, 7);
    for (const [x, y] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      g.moveTo(q0.x + x * 13, q0.y + y * 13);
      g.lineTo(q0.x + x * 21, q0.y + y * 21);
    }
    g.moveTo(q0.x + 1, q0.y);
    g.arc(q0.x, q0.y, 1, 0, 7);
    g.stroke();
  }
  if (route[0]) {
    proj(route[0], q0);
    if (!q0.in) pointer(q0, '#ff7a1a');
  }
  /* görevin gösterdiği yer: su altındaki denizaltı gibi */
  const iz = mission && mission.iz && mission.iz();
  if (iz) {
    proj(iz, q0);
    if (!q0.in) pointer(q0, '#ff7a1a');
    else {
      g.strokeStyle = '#ff7a1a';
      g.lineWidth = 2.5;
      g.setLineDash([7, 6]);
      g.beginPath();
      g.arc(q0.x, q0.y, 26 + Math.sin(S.t * 6) * 4, 0, 7);
      g.stroke();
      g.setLineDash([]);
    }
  }
  for (const o of allies) {
    if (!alive(o)) continue;
    const d = o.p.distanceTo(S.p);
    if (o.fl > 0) o.fl -= 1 / 60;
    proj(o.p, q0);
    if (!q0.in) {
      if (o.big && o.fl > 0) pointer(q0, '#54e08a');
      continue;
    }
    if (d > 1300 && !o.big) continue;
    const y = q0.y - clamp(((o.top || 14) * 520) / d, 8, 90);
    g.fillStyle = o.fl > 0 ? '#fff' : '#54e08a';
    g.strokeStyle = '#17303d';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(q0.x - 6, y - 8);
    g.lineTo(q0.x + 6, y - 8);
    g.lineTo(q0.x, y + 1);
    g.closePath();
    g.fill();
    g.stroke();
    if (o.hp < o.mh) {
      g.fillStyle = '#17303d99';
      g.fillRect(q0.x - 16, y - 16, 32, 4);
      g.fillStyle = '#54e08a';
      g.fillRect(q0.x - 16, y - 16, (32 * o.hp) / o.mh, 4);
    }
  }
  let near = null,
    nd = 1e9;
  g.font = '600 13px "Saira Semi Condensed",sans-serif';
  g.textAlign = 'center';
  for (const o of targets()) {
    const d = o.p.distanceTo(S.p);
    proj(o.p, q0);
    const sel = o === S.tg;
    const pr = o.main ? d * 0.2 : d;
    if (pr < nd) {
      nd = pr;
      near = o;
    }
    if (!q0.in || (d > 1500 && !o.air && !o.ship)) continue;
    if (o.hide && d > 700 && !sel) continue;
    if (!o.air && !o.main && !sel) {
      g.fillStyle = '#ff4a2e';
      g.strokeStyle = '#fff';
      g.lineWidth = 1.5;
      g.beginPath();
      g.rect(q0.x - 4, q0.y - clamp(2600 / d, 8, 40) - 4, 8, 8);
      g.fill();
      g.stroke();
      continue;
    }
    const s = clamp((o.air ? 5200 : o.main ? 14000 : 7000) / d, 9, o.main ? 80 : 46),
      x = q0.x,
      y = q0.y;
    g.strokeStyle = o.fl > 0 ? '#fff' : o.main ? '#ffc53d' : '#ff4a2e';
    g.lineWidth = sel ? 3 : 2;
    g.beginPath();
    const c = s * 0.45;
    for (const a of [1, -1])
      for (const b of [1, -1]) {
        g.moveTo(x + a * s, y + b * (s - c));
        g.lineTo(x + a * s, y + b * s);
        g.lineTo(x + a * (s - c), y + b * s);
      }
    g.stroke();
    if (o.hp < o.mh || sel) {
      g.fillStyle = '#17303d99';
      g.fillRect(x - 20, y - s - 10, 40, 5);
      g.fillStyle = '#fff';
      g.fillRect(x - 20, y - s - 10, (40 * o.hp) / o.mh, 5);
    }
    if (sel) {
      g.fillStyle = '#fff';
      yaz(`${o.n} ${Math.round(d * 3)} m`, x, Math.min(H - 46, y + s + 16));
      if (wp().mt) {
        const t = clamp(S.lt / lockT(wp()), 0, 1),
          r = s + 10 + (1 - t) * 34;
        g.strokeStyle = t >= 1 ? '#ff7a1a' : '#fff';
        g.beginPath();
        g.moveTo(x, y - r);
        g.lineTo(x + r, y);
        g.lineTo(x, y + r);
        g.lineTo(x - r, y);
        g.closePath();
        g.stroke();
      }
    }
  }
  for (const m of men) {
    if (m.st === 'dead') continue;
    const d = Math.hypot(m.x - S.p.x, m.y - S.p.y, m.z - S.p.z);
    if ((S.stars > 1 || (mission && mission.huntMen)) && d * 0.7 < nd) {
      nd = d * 0.7;
      near = { p: V(m.x, m.y + 2, m.z) };
    }
    if (d > 750) continue;
    proj(t2.set(m.x, m.y + 6, m.z), q0);
    if (!q0.in) continue;
    g.fillStyle = '#ff4a2e';
    g.strokeStyle = '#fff';
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(q0.x - 5, q0.y - 9);
    g.lineTo(q0.x + 5, q0.y - 9);
    g.lineTo(q0.x, q0.y - 1);
    g.closePath();
    g.fill();
    g.stroke();
  }
  if (near) {
    proj(near.p, q0);
    if (!q0.in) pointer(q0, near.main ? '#ffc53d' : '#d3301f');
  }
};
let hudT = 0,
  starN = -1;
/* silah tuşu: n kalan mermi, d sıradakinin dolma oranı (-1: dolacak bir şey yok). Halka dolunca mermi gelir,
   tuş kısaca parlar. kim: yuvadaki silah değişince parlamasın */
const TUS = {};
const tus = (id, n, d, ek = '', kim = '', acik = false) => {
  const b = $(id),
    o = TUS[id] || (TUS[id] = { n, kim, t: 0 });
  if (o.kim === kim && n === o.n + 1) o.t = 5;
  else if (o.t > 0) o.t--;
  o.n = n;
  o.kim = kim;
  if (d >= 0) b.style.setProperty('--le', clamp(d, 0, 1).toFixed(2));
  b.className =
    (b.classList.contains('isik') ? 'isik ' : '') +
    'w' +
    (n < 1 && !acik ? ' off' : '') +
    (d >= 0 ? ' dol' : '') +
    (o.t > 0 ? ' geldi' : '') +
    ek;
};
const hud = dt => {
  drawPad();
  overlay();
  $('hurt').style.opacity = S.hurt * 0.8;
  $('flash').style.opacity = flash;
  if (!gazH) gazH = $('gas').clientHeight - 36;
  $('lever').style.transform = `translateY(${((1 - S.gas) * gazH).toFixed(1)}px)`;
  if ((hudT -= dt) > 0) return;
  hudT = 0.08;
  $('score').textContent = S.kind === 'free' ? 'Serbest' : S.score;
  $('goal').textContent =
    S.kind === 'air'
      ? `Dalga ${S.wave}, kalan ${foes.filter(alive).length}`
      : isM()
        ? mission.goal()
        : S.kind === 'base'
          ? `Üs ${S.wave}, kalan hedef ${tgs.filter(alive).length}`
          : S.kind === 'free'
            ? S.rings + ' halka'
            : S.combo > 1
              ? 'Seri x' + S.combo
              : S.rings + ' halka';
  const b = S.kind === 'ring' ? S.fuel : (S.hp / J.hp) * 100;
  $('bar').firstChild.style.width = b + '%';
  $('bar').className = b < 30 ? 'low' : '';
  if (isM()) {
    const sk = S.kind + S.stars;
    if (starN !== sk) $('stz').innerHTML = starRow(S.stars, maxOf(S.kind));
    starN = sk;
    $('fin').hidden = !!mission.whole || S.stars < passOf(S.kind) || S.stars === maxOf(S.kind) || !!S.dead;
  }
  const w0 = wp(),
    w1 = slots[1] && wp(1 - S.sl),
    dolar = !mission || mission.reload > 0;
  $('bomN').textContent = 'Bomba ' + S.bm;
  tus('bom', S.bm, S.bm < bombMax() && dolar ? S.br / B.rel : -1);
  $('sco').className = ($('sco').classList.contains('isik') ? 'isik ' : '') + 'w' + (S.scope ? ' on2' : '');
  $('misN').textContent = w0.laz ? 'Lazer' : w0.a + ' ' + S.mis;
  if (w0.laz) {
    $('mis').style.setProperty('--le', S.le.toFixed(3));
    $('mis').className =
      ($('mis').classList.contains('isik') ? 'isik ' : '') + 'w laz' + (S.laz ? ' on' : S.le < 0.04 ? ' off' : '');
  } else
    tus('mis', S.mis, S.mis < w0.mc && dolar ? S.mr / w0.rel : -1, S.tg && S.lt >= lockT(w0) ? ' lock' : '', w0.id);
  if (w1) {
    $('degN').textContent = w1.a + ' ' + (w1.laz ? '%' + Math.round(S.le * 100) : S.mis2);
    if (w1.laz) tus('deg', 1, S.le < 0.995 ? S.le : -1, ' mavi', w1.id);
    else tus('deg', S.mis2, S.mis2 < w1.mc && dolar ? S.mr2 / w1.rel : -1, '', w1.id, true);
  }
  $('flaN').textContent = 'Tuzak ' + S.fla;
  tus('fla', S.fla, S.fla < 3 ? S.fr / 11 : -1);
  $('spd').textContent = Math.round(S.v * (J.prop ? 4 : 9));
  $('alt').textContent = Math.max(0, Math.round((S.p.y - GEAR - (S.ground ? 5.3 : 0)) * 3));
  map();
};
const mx = new T.Matrix4(),
  ZERO = new T.Matrix4().makeScale(0, 0, 0);
/* kameranın görmediği adalar hiç çizilmez; ağaçlar sisin içinde kaybolunca çizilmez */
const kesit = new T.Frustum(),
  kure = new T.Sphere();
const adaGor = (k = cam) => {
  kesit.setFromProjectionMatrix(mx.multiplyMatrices(k.projectionMatrix, k.matrixWorldInverse));
  for (const { c, g } of live.values()) {
    kure.center.set(c.x, 40, c.z);
    kure.radius = c.R * 1.25 + 120;
    g.visible = kesit.intersectsSphere(kure);
    if (!g.visible) continue;
    const yakin = Math.hypot(c.x - k.position.x, c.z - k.position.z) < (hafif ? 1000 : 2300);
    for (const m of g.children) if (m.isInstancedMesh) m.visible = yakin;
  }
};
const draw = dt => {
  plane.position.copy(S.p);
  plane.rotation.set(S.pit, S.yaw, S.bank);
  prop.rotation.z -= dt * (S.mode === 'menu' ? 3 : S.fuel > 0 ? 14 + S.gas * 18 : 2);
  disc.visible = S.mode !== 'menu' && S.fuel > 0;
  gear.visible = !J.prop ? S.p.y - ground(S.p.x, S.p.z) < 22 && (S.ground || cellAt(S.p.x, S.p.z).strip) : true;
  for (const f of flames) f.scale.set(1, 1, S.mode === 'menu' ? 0.2 : (0.25 + S.gas) * (0.85 + Math.random() * 0.3));
  const g = ground(S.p.x, S.p.z),
    hh = S.p.y - g;
  shadow.position.set(S.p.x, cellAt(S.p.x, S.p.z).strip && g > 4.9 ? 5.45 : g + 0.7, S.p.z);
  shadow.scale.setScalar((1 + hh * 0.012) * (J.big || 1));
  shadow.material.opacity = S.dead ? 0 : clamp(0.42 - hh * 0.0016, 0.08, 0.42);
  predict();
  impR.visible = impD.visible = impOk.v;
  if (impOk.v) {
    impR.position.copy(imp).setY(imp.y + 1);
    impD.position.copy(impR.position);
    impR.scale.setScalar(B.R);
    impD.scale.setScalar(clamp(S.p.distanceTo(imp) * 0.008, 1, 4));
  }
  manDraw();
  lazDraw();
  if (world && world.draw) world.draw();
  camera(dt);
  if (mission && mission.kare) mission.kare(dt);
  cam.updateMatrixWorld();
  sky.position.copy(cam.position);
  sea.position.set(cam.position.x, 0, cam.position.z);
  seaU.t.value = S.t % 2000;
  seaU.e.value.copy(cam.position);
  adaGor();
  for (const c of clouds)
    for (const k of ['x', 'z']) {
      const d = c.position[k] - S.p[k];
      if (d > 2000) c.position[k] -= 4000;
      else if (d < -2000) c.position[k] += 4000;
    }
  if (route[0]) route[0].m.scale.setScalar(route[0].R * (1 + Math.sin(S.t * 5) * 0.025));
  bals.forEach((b, i) => (b.rotation.z = Math.sin(S.t + i) * 0.06));
  const n = (tracer.count = Math.max(1, shots.length));
  if (!shots.length) tracer.setMatrixAt(0, ZERO);
  for (let q = 0; q < shots.length; q++) {
    const s = shots[q];
    mx.lookAt(s.p, tmp.copy(s.p).add(s.v), UP);
    mx.setPosition(s.p);
    tracer.setMatrixAt(q, mx);
    tracer.setColorAt(q, tc.setHex(s.own ? 0xffe58f : 0xff5a3a));
  }
  tracer.instanceMatrix.needsUpdate = true;
  tracer.instanceColor.needsUpdate = true;
  partStep(dt);
  ren.render(scene, cam);
  if (mission && mission.ayna) mission.ayna();
};
