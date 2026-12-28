/* Boss ölüm sinematiği: boss parçalarına ayrılır, kamera izler. Her yeni boss olumBasla ile kullanır. */
/* geometriyi eksene dik v düzleminde keser: [küçük taraf, büyük taraf]; kesik yüzler kor renginde kapanır */
const kesGeo = (geo, ax, v) => {
  const A = ['position', 'normal', 'color'].map(n => geo.attributes[n].array),
    yan = [-1, 1].map(() => ({ P: [], N: [], C: [], kes: [] }));
  for (let i = 0; i < A[0].length; i += 9) {
    const t = [0, 3, 6].map(k => A.map(a => [a[i + k], a[i + k + 1], a[i + k + 2]]));
    yan.forEach((y, q) => {
      const ic = p => (q ? p[0][ax] >= v : p[0][ax] < v),
        l = [],
        c = [];
      for (let k = 0; k < 3; k++) {
        const a = t[k],
          b = t[(k + 1) % 3];
        if (ic(a)) l.push(a);
        if (ic(a) !== ic(b)) {
          const u = (v - a[0][ax]) / (b[0][ax] - a[0][ax]),
            m = a.map((r, j) => r.map((x, w) => x + (b[j][w] - x) * u));
          l.push(m);
          c.push(m[0]);
        }
      }
      for (let k = 2; k < l.length; k++)
        for (const p of [l[0], l[k - 1], l[k]]) {
          y.P.push(...p[0]);
          y.N.push(...p[1]);
          y.C.push(...p[2]);
        }
      if (c.length === 2) y.kes.push(c);
    });
  }
  return yan.map((y, q) => {
    const n = [0, 0, 0],
      o = [0, 0, 0];
    n[ax] = q ? -1 : 1;
    for (const c of y.kes) for (const p of c) for (let w = 0; w < 3; w++) o[w] += p[w] / (2 * y.kes.length);
    y.kes.forEach(([a, b], i) => {
      for (const p of [o, a, b]) {
        const k = p === o ? 1 : 0.3 + (i % 3) * 0.08;
        y.P.push(...p);
        y.N.push(...n);
        y.C.push(k, k * 0.42, k * 0.08);
      }
    });
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(y.P, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(y.N, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(y.C, 3));
    return g;
  });
};
let OL = null; /* oynayan ölüm: G bağlı gövde, ps parçalar, o ayarlar, t süre, film sinematik sürüyor mu */
/* o: m boss ağı, geo() parça geometrileri, ek gövdeye bağlı diğer ağlar (pervane), bas ve ad ilk ve son yazı, cakil yere çarpınca dev patlama yapan parça,
   sus zafer müziği çalmaz, sure, R kamera uzaklığı, h kamera yüksekliği, govde(G, t, dt) kopmadan önceki hareket,
   zemin(x, z) varsa arazinin yerine geçen yükseklik,
   olay [[an, parça, [x, y, z] gövdeye göre hız, dönüş, patlama gücü], ...], bit() bitince */
const olumBasla = o => {
  olumSil();
  clearShots();
  const G = new T.Group(),
    m = o.m;
  G.rotation.order = 'YXZ';
  G.position.copy(m.position);
  G.rotation.copy(m.rotation);
  G.scale.copy(m.scale);
  scene.add(G);
  const ps = o.geo().map(g => {
    g.computeBoundingBox();
    const c = g.boundingBox.getCenter(new T.Vector3()),
      p = new T.Mesh(g.translate(-c.x, -c.y, -c.z), phong);
    p.position.copy(c);
    G.add(p);
    return { m: p, geo: g, r: g.boundingBox.getSize(new T.Vector3()).length() * 0.2 * m.scale.x, sm: 0 };
  });
  for (const e of o.ek || []) {
    G.add(e);
    ps.push({ m: e, r: 14, sm: 0 });
  }
  scene.remove(m);
  OL = {
    G,
    ps,
    o,
    t: 0,
    i: 0,
    fx: 0,
    yv: 0,
    film: true,
    yaw: Math.atan2(S.p.x - G.position.x, S.p.z - G.position.z),
    bak: G.position.clone(),
  };
  Object.assign(S, { film: true, scope: false, dead: 0, god: true, shake: 0.6 });
  S.hp = Math.max(S.hp, J.hp * 0.3);
  men = [];
  firing = false;
  plane.visible = false;
  $('app').className = 'film';
  $('hurt').style.opacity = 0;
  $('boss').hidden = true;
  say(o.bas, 2.2);
  boom(false, 1);
  tone(44, 3, 0, 'sine', 0.35);
};
const olumSil = () => {
  if (!OL) return;
  scene.remove(OL.G);
  for (const p of OL.ps) {
    scene.remove(p.m);
    if (p.geo) p.geo.dispose();
  }
  OL = null;
};
const kopar = (p, v, w, k) => {
  const G = OL.G;
  p.m.getWorldPosition(t3);
  blast(t3, k * 1.7);
  for (let q = 0; q < 14 * k; q++)
    puff(
      t3.x + R1(20),
      t3.y + R1(14),
      t3.z + R1(20),
      q % 3 ? 0xffb347 : 0x2b2724,
      2.6,
      1.8,
      R1(130),
      20 + R1(90),
      R1(130),
      0,
      -42,
    );
  scene.attach(p.m);
  p.v = V(...v).applyQuaternion(G.quaternion);
  p.w = V(R1(2), R1(1.4), R1(2)).normalize().multiplyScalar(w);
  S.shake = Math.max(S.shake, 0.5 + k * 0.5);
  boom(false, Math.min(1, 0.4 + k * 0.4));
  OL.yv = k > 1.5 ? 1 : 0.35;
};
/* kopan parçalar: düşer, suya batar ya da yerde kalır */
const parcaStep = dt => {
  for (const p of OL.ps) {
    if (!p.v) continue;
    const q = p.m.position,
      yer = OL.o.zemin ? OL.o.zemin(q.x, q.z) : height(q.x, q.z),
      su = yer < 0,
      dip = su ? -p.r * 0.5 : yer + p.r * 0.45;
    if (p.dur) continue;
    if (su && p.bat) {
      p.v.multiplyScalar(Math.max(0, 1 - dt * 1.3));
      p.v.y = lerp(p.v.y, -5.5, dt * 1.5);
      p.w.multiplyScalar(Math.max(0, 1 - dt * 0.8));
      if (q.y < -90) {
        p.m.visible = false;
        p.dur = true;
      }
    } else p.v.y -= 30 * dt;
    q.addScaledVector(p.v, dt);
    const a = p.w.length();
    if (a > 0.01) p.m.rotateOnWorldAxis(tmp.copy(p.w).divideScalar(a), a * dt);
    if (!p.bat && q.y < dip && p.v.y < 0) {
      if (su) {
        p.bat = true;
        blast(t3.set(q.x, 2, q.z), 2.4, true);
        for (let k = 0; k < 16; k++)
          puff(q.x + R1(p.r), 1, q.z + R1(p.r), 0xffffff, 8, 1.8, R1(26), 40 + R1(30), R1(26), 7, -34, 0.8);
        noise(1.2, 1400, 0.35);
      } else {
        q.y = dip;
        blast(t3.set(q.x, yer + 3, q.z), 1.9);
        boom(false, 0.5);
        S.shake = Math.max(S.shake, 0.6);
        if (p === OL.ps[OL.o.cakil] && !OL.nk) {
          OL.nk = true;
          nuke(q, 0.7);
        }
        if (p.v.y > -16) p.dur = true;
        p.v.set(p.v.x * 0.45, -p.v.y * 0.28, p.v.z * 0.45);
        p.w.multiplyScalar(0.4);
      }
    }
    if ((p.sm -= dt) <= 0 && q.y > -8) {
      p.sm = 0.07;
      puff(
        q.x + R1(p.r),
        Math.max(2, q.y),
        q.z + R1(p.r),
        Math.random() < 0.4 ? 0xff8a2a : 0x3a3538,
        7,
        1.6,
        R1(4),
        9,
        R1(4),
        7,
        0,
        0.75,
      );
    }
  }
};
const olumFilm = dt0 => {
  const o = OL.o,
    G = OL.G;
  /* büyük kopuşlarda kısa ağır çekim */
  OL.yv = Math.max(0, OL.yv - dt0);
  const dt = dt0 * (OL.yv > 0 ? 0.4 : 1),
    t = (OL.t += dt);
  nukeStep(dt0);
  flash = Math.max(0, flash - dt0);
  o.govde(G, t, dt);
  G.updateMatrixWorld(true);
  /* bağlı parçaların üstünde küçük patlamalar, gitgide sıklaşır */
  if ((OL.fx -= dt) <= 0) {
    const l = OL.ps.filter(p => !p.v && p.geo);
    OL.fx = Math.max(0.09, 0.32 - t * 0.05);
    if (l.length) {
      const p = l[Math.floor(Math.random() * l.length)],
        a = p.geo.attributes.position,
        i = Math.floor(Math.random() * a.count);
      p.m.localToWorld(t3.fromBufferAttribute(a, i));
      if (t3.y > 0) blast(t3, 0.9 + Math.random() * 0.6);
      if (Math.random() < 0.6) boom(false, 0.3);
      S.shake = Math.max(S.shake, 0.3);
    }
  }
  for (; OL.i < o.olay.length && t >= o.olay[OL.i][0]; OL.i++) {
    const [, n, v, w, k] = o.olay[OL.i];
    for (const q of [].concat(n)) if (!OL.ps[q].v) kopar(OL.ps[q], v, w, k);
    if (k >= 2 && o.cakil === undefined) nuke(G.position, 0.55);
  }
  parcaStep(dt);
  if (!OL.ad && t > o.sure - 3) {
    OL.ad = true;
    say(o.ad, 3, true);
    if (!o.sus) [262, 330, 392, 523].forEach((f, i) => tone(f, 0.7, i * 0.14, 'triangle', 0.1));
  }
  if (t > o.sure) olumBit();
};
const olumCam = () => {
  const { o, G, t } = OL,
    k = clamp(t / o.sure, 0, 1),
    a = OL.yaw + 0.5 + k * 1.5,
    R = o.R * (1 + 0.3 * k * k);
  /* parçaların ortasını yavaşça izle */
  tmp.set(0, 0, 0);
  let n = 0;
  for (const p of OL.ps)
    if (p.geo) {
      p.m.getWorldPosition(t3);
      tmp.x += t3.x;
      tmp.y += Math.max(6, t3.y);
      tmp.z += t3.z;
      n++;
    }
  OL.bak.lerp(tmp.divideScalar(n), 0.06);
  cam.position.set(G.position.x + Math.sin(a) * R, 0, G.position.z + Math.cos(a) * R);
  cam.position.y = Math.max(ground(cam.position.x, cam.position.z) + 25, o.h + k * 25);
  cam.position.x += R1(S.shake * 3);
  cam.position.y += R1(S.shake * 3);
  cam.lookAt(OL.bak);
};
/* oyuncu uçuşa döner; enkaz görev bitene kadar kalır */
const olumBit = () => {
  OL.film = false;
  for (const e of OL.o.olay) for (const q of [].concat(e[1])) if (!OL.ps[q].v) kopar(OL.ps[q], e[2], e[3], 0.6);
  S.film = false;
  $('app').className = '';
  plane.visible = true;
  S.p.y = Math.max(S.p.y, ground(S.p.x, S.p.z) + 110);
  S.pit = S.bank = 0;
  S.v = Math.max(S.v, (J.min + J.max) / 2);
  S.ground = false;
  S.shake = 0;
  snap = true;
  OL.o.bit();
};
/* sinematik sonrası: enkaz düşmeye ve batmaya devam eder */
const olumStep = dt => {
  if (OL && !OL.film) parcaStep(dt);
};
/* savaşırken basılan parmak sahneyi yanlışlıkla geçmesin diye ilk 3 sn geçilmez */
const olumGec = () => {
  if (OL.t > 3) olumBit();
};
