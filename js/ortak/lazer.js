/* Lazer ışını: füze yuvasına takılır. Düğme basılı kaldıkça, şarj bitene kadar iki kanattan kesintisiz ışın çıkar, burun döndükçe değdiği her şeyi keser. */
const lazG = (() => {
  const g = new T.Group(),
    kat = (y, r, c, o, q) => {
      const m = new T.Mesh(
        new T.CylinderGeometry(r, r, 1, 10, 1, true).rotateX(Math.PI / 2).translate(0, 0, 0.5),
        new T.MeshBasicMaterial({
          color: c,
          transparent: true,
          opacity: o,
          depthWrite: false,
          fog: false,
          side: T.DoubleSide,
        }),
      );
      m.frustumCulled = false;
      m.renderOrder = q;
      y.add(m);
    };
  /* her kanattan bir ışın; dış katmanlar önce çizilir */
  for (let q = 0; q < 2; q++) {
    const y = new T.Group();
    kat(y, 1.5, 0x0a7bff, 0.22, 5);
    kat(y, 0.75, 0x12b4ff, 0.7, 6);
    kat(y, 0.3, 0xffffff, 1, 7);
    g.add(y);
  }
  return g;
})();
const lazA = V(),
  lazB = V(),
  lazD = V(),
  lazP = V();
/* düğme basılı mı; şarj S.le 0 ile 1 arası */
let lazTut = false,
  lazSes = null;
const lazSil = () => {
  S.laz = null;
  scene.remove(lazG);
  if (!lazSes) return;
  const t = ac.currentTime;
  lazSes.g.gain.setTargetAtTime(0, t, 0.04);
  lazSes.o.stop(t + 0.3);
  lazSes.n.stop(t + 0.3);
  lazSes = null;
};
const lazBirak = () => (lazTut = false);
/* ışın sürdükçe çalan kısık uğultu */
const lazCal = () => {
  if (!ac || mute) return;
  const g = ac.createGain(),
    o = ac.createOscillator(),
    n = ac.createBufferSource(),
    f = ac.createBiquadFilter();
  o.type = 'sawtooth';
  o.frequency.value = 110;
  n.buffer = nb;
  n.loop = true;
  f.type = 'lowpass';
  f.frequency.value = 900;
  g.gain.value = 0.05;
  o.connect(f);
  n.connect(f);
  f.connect(g).connect(ac.destination);
  o.start();
  n.start();
  lazSes = { g, o, n };
};
const lazBas = () => {
  if (S.le < 0.04) return say('Lazer doluyor', 0.8);
  lazTut = true;
};
/* şarj: ateş ederken boşalır, bırakınca dolar */
const lazSarj = dt => {
  const y = slots.findIndex(q => q && q.laz);
  if (y < 0) return;
  const w = wp(y);
  const at = lazTut && !!wp().laz && !S.dead && !S.ground && S.le > 0;
  if (at) {
    if (!S.laz) {
      S.laz = { a: 0, w, sm: 0 };
      lazG.visible = false;
      scene.add(lazG);
      tone(1500, 0.2, 0, 'sine', 0.1);
      lazCal();
    }
    S.le = Math.max(0, S.le - dt / w.laz);
    if (!S.le) {
      lazTut = false;
      say('Lazer bitti, doluyor', 1);
    }
  } else {
    if (S.laz) lazSil();
    S.le = Math.min(1, S.le + (dt * (mission ? mission.reload : 1)) / w.rel);
  }
};
/* ışında o hedefine en yakın nokta lazP'ye yazılır, yüzeye uzaklık döner */
const lazGap = (o, L) => {
  const s = lazP.copy(o.p).sub(lazA).dot(lazD);
  let en = 1e9,
    k = 0;
  for (const e of o.ship ? [0, -0.8, -0.4, 0.4, 0.8] : [0]) {
    const u = clamp(s + e * (o.L || 0), 0, L),
      d = gap(lazP.copy(lazA).addScaledVector(lazD, u), o);
    if (d < en) {
      en = d;
      k = u;
    }
  }
  lazP.copy(lazA).addScaledVector(lazD, k);
  return en - k * 0.005;
};
const lazStep = dt => {
  lazSarj(dt);
  const z = S.laz;
  if (!z) return;
  z.a += dt;
  lazA.copy(S.p).addScaledVector(fwd, 5);
  lazD.copy(fwd);
  /* nişan yardımı yok: ışın hep burnun baktığı yere gider */
  /* yere ya da duvara kadar uzanır */
  let L = z.w.range,
    yer = false;
  for (let u = 14; u < L; u += 14) {
    lazB.copy(lazA).addScaledVector(lazD, u);
    if (lazB.y < ground(lazB.x, lazB.z) || (mission && mission.engel && mission.engel(lazB.x, lazB.y, lazB.z))) {
      L = u;
      yer = true;
      break;
    }
  }
  lazB.copy(lazA).addScaledVector(lazD, L);
  z.sm -= dt;
  const kiv = z.sm <= 0;
  if (kiv) z.sm = 0.05;
  for (const o of targets()) {
    if (lazGap(o, L + 10) > 1.5) continue;
    if (kiv) {
      puff(
        lazP.x,
        lazP.y,
        lazP.z,
        Math.random() < 0.5 ? 0x9ff2ff : 0xffb35a,
        3.2,
        0.35,
        R1(26),
        R1(26),
        R1(26),
        2,
        -20,
      );
      if (Math.random() < 0.25) noise(0.12, 2600, 0.08);
    }
    hit(o, z.w.md * dt);
  }
  for (const q of men) if (q.st !== 'dead' && segD(lazA, lazB, lazP.set(q.x, q.y + 2, q.z)) < 6) killMan(q, S.p);
  for (const b of [...bals]) if (segD(lazA, lazB, b.position) < 7) popBal(b);
  /* gelen füzeleri havada patlatır */
  for (const m of missiles)
    if (!m.own && segD(lazA, lazB, m.p) < 7) {
      m.kes = 1;
      scene.remove(m.m);
      blast(m.p, 0.7);
      say('Füzeyi havada kestin', 1);
    }
  missiles = missiles.filter(m => !m.kes);
  if (yer) cevre(lazB, 0, z.w.md * dt, true);
  if (mission && mission.isin) mission.isin(lazA, lazB, z.w.md * dt);
  if (mission && mission.savun)
    for (const o of allies) if (alive(o) && lazGap(o, L) < 0) dostVur(() => hurtAlly(o, z.w.md * dt * 0.1));
  if (yer && kiv)
    puff(lazB.x, lazB.y + 1, lazB.z, Math.random() < 0.5 ? 0xffa040 : 0x4a4448, 4, 0.8, R1(8), 14, R1(8), 5, 0, 0.8);
  S.shake = Math.max(S.shake, 0.06);
  z.L = L;
};
/* ışınlar her karede kanatlara oturur, uçta birleşir */
const lazDraw = () => {
  const z = S.laz;
  if (!z) return;
  if (S.dead || S.film || S.mode !== 'fly') {
    lazTut = false;
    return lazSil();
  }
  lazG.visible = !!z.L;
  if (!z.L) return;
  const k = Math.min(1, z.a * 9 + 0.2) * (0.88 + 0.12 * Math.sin(S.t * 70));
  lazG.children.forEach((y, q) => {
    const a = (q ? 1 : -1) * 4.6;
    y.position.set(
      S.p.x + Math.cos(S.yaw) * Math.cos(S.bank) * a,
      S.p.y + Math.sin(S.bank) * a - 0.4,
      S.p.z - Math.sin(S.yaw) * Math.cos(S.bank) * a,
    );
    lazP.copy(lazA).addScaledVector(lazD, z.L);
    y.scale.set(k, k, lazP.distanceTo(y.position));
    y.lookAt(lazP);
  });
};
