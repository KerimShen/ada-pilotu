/* Dünya: hücrelere bölünmüş deniz, adalar, pist ve arazi yüksekliği. */
/* Görevin kendi arazisi (isteğe bağlı), görev dosyasındaki `world` nesnesinden gelir:
   off(i,j): bu hücredeki adayı kaldır, height(x,z): yükseklik veya null,
   open()/close(): kur ve sök, draw(): her karede, map(g,K): mini haritaya çiz */
let world = null;
const CELL = 900,
  GEAR = 1.65,
  rnd = (a, b, k) => {
    const v = Math.sin(a * 127.1 + b * 311.7 + k * 74.7 + 5.3) * 43758.5453;
    return v - Math.floor(v);
  };
const cells = new Map(),
  bases = new Set();
const info = (i, j) => {
  const key = i + ',' + j;
  let c = cells.get(key);
  if (c) return c;
  const home = !i && !j,
    base = bases.has(key),
    strip = home || base || rnd(i, j, 1) < 0.2,
    off = !!world && world.off(i, j),
    on = !off && (strip || rnd(i, j, 1) < 0.78);
  c = {
    i,
    j,
    on,
    strip: strip && !off,
    base,
    x: i * CELL + (home ? 0 : (rnd(i, j, 2) - 0.5) * 110),
    z: j * CELL + (home ? 0 : (rnd(i, j, 3) - 0.5) * 110),
    R: strip ? 370 : 170 + rnd(i, j, 4) * 200,
    H: 45 + rnd(i, j, 5) * 125,
    p: rnd(i, j, 6) * 6.28,
  };
  cells.set(key, c);
  return c;
};
const cellAt = (x, z) => info(Math.round(x / CELL), Math.round(z / CELL));
const coast = (c, a) =>
  c.R *
  (c.strip
    ? 0.95 + 0.05 * Math.sin(3 * a + c.p)
    : 0.82 + 0.11 * Math.sin(2 * a + c.p) + 0.07 * Math.sin(5 * a + c.p * 3));
const hIn = (c, x, z) => {
  const dx = x - c.x,
    dz = z - c.z,
    d = Math.hypot(dx, dz) / coast(c, Math.atan2(dz, dx));
  if (d >= 1.1) return -9;
  if (c.strip) return d < 0.86 ? 5 : 5 - (d - 0.86) * 58;
  const s = clamp(1 - d, -0.1, 1),
    n =
      0.62 +
      0.24 * Math.sin(dx * 0.021 + c.p) * Math.cos(dz * 0.024 + c.p * 2) +
      0.14 * Math.sin(dx * 0.05 + dz * 0.043);
  return s < 0.1 ? s * 50 : 5 + c.H * Math.pow((s - 0.1) / 0.9, 1.25) * n * 1.25;
};
const height = (x, z) => {
  if (world && world.height) {
    const h = world.height(x, z);
    if (h !== null) return h;
  }
  const c = cellAt(x, z);
  return c.on ? hIn(c, x, z) : -9;
};
const ground = (x, z) => Math.max(0, height(x, z));
const treeG = merge([
  [cyl(0.5, 0.7, 3, 5), 0x6b4430, M(0, 1.5)],
  [new T.ConeGeometry(3, 6, 6), 0x2f6b4a, M(0, 5)],
  [new T.ConeGeometry(2.2, 5, 6), 0x3b7d50, M(0, 8)],
]);
const palmG = merge([
  [cyl(0.35, 0.6, 8, 5), 0x8a5f3f, M(0.4, 4, 0, 0, 0, -0.1)],
  ...[0, 1, 2, 3, 4, 5].map(k => [
    new T.ConeGeometry(0.9, 5, 4),
    k % 2 ? 0x3f8a4e : 0x2f7446,
    new T.Matrix4()
      .makeRotationY(k * 1.047)
      .premultiply(M(0.8, 8))
      .multiply(M(2, -0.3, 0, 0, 0, -1.85, 1, 1, 0.4)),
  ]),
]);
let baseG;
const stripG = (() => {
  const p = [
    [box(30, 0.5, 380), 0x4a4f55, M(0, 5.05)],
    [box(1, 0.52, 380), 0xfff1d8, M(-13.5, 5.08)],
    [box(1, 0.52, 380), 0xfff1d8, M(13.5, 5.08)],
  ];
  for (let k = -7; k <= 7; k++) p.push([box(1.2, 0.52, 13), 0xfff1d8, M(0, 5.08, k * 23)]);
  for (const e of [-1, 1])
    for (let k = -4; k <= 4; k++) if (k) p.push([box(1.5, 0.52, 12), 0xfff1d8, M(k * 2.6, 5.09, e * 180)]);
  const run = [...p];
  baseG = merge(
    run.concat([
      [box(70, 0.4, 70), 0x6b665c, M(60, 5, 20)],
      [box(60, 0.4, 44), 0x6b665c, M(74, 5, -100)],
      [box(56, 0.4, 60), 0x6b665c, M(-70, 5, 62)],
      [box(70, 0.4, 60), 0x6b665c, M(-80, 5, -55)],
      [box(24, 0.4, 170), 0x6b665c, M(-46, 5, -70)],
    ]),
  );
  p.push(
    [cyl(12, 12, 34, 16), 0xd9d2c4, M(62, 5, 40, Math.PI / 2)],
    [box(24, 3, 34.2), 0xd9d2c4, M(62, 5.5, 40)],
    [box(17, 9, 0.6), 0x2c4a5a, M(62, 9.5, 57.2)],
    [cyl(12.4, 12.4, 4, 16), RED, M(62, 5, 26, Math.PI / 2)],
    [cyl(3, 4, 18, 8), 0xfff1d8, M(58, 14, -20)],
    [cyl(3.6, 3.3, 3, 8), RED, M(58, 17, -20)],
    [cyl(6, 4.6, 5, 8), 0x2c5f78, M(58, 25.5, -20)],
    [cyl(6.8, 6.8, 1, 8), RED, M(58, 28.5, -20)],
    [cyl(0.25, 0.25, 9, 5), 0xfff1d8, M(-26, 9.5, 120)],
    [new T.ConeGeometry(1.3, 7, 8), 0xff7a1a, M(-22.5, 13.5, 120, 0, 0, -1.6)],
  );
  return merge(p);
})();
const shoalM = new T.MeshBasicMaterial({
  color: 0x4fc4b8,
  transparent: true,
  opacity: 0.5,
  depthWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -4,
});
const col = (h, s) =>
  h < 3.4 ? 0xf0d29a : s ? 0x7da356 : h < 22 ? 0x84a854 : h < 62 ? 0x5c8f50 : h < 105 ? 0x9a8468 : 0xefe2d0;
const live = new Map();
const build = c => {
  const g = new T.Group(),
    n = c.strip ? 28 : 34,
    S = c.R * 2.2,
    geo = new T.PlaneGeometry(S, S, n, n).rotateX(-Math.PI / 2).toNonIndexed(),
    p = geo.attributes.position,
    C = [],
    k = new T.Color();
  for (let q = 0; q < p.count; q++) p.setY(q, hIn(c, c.x + p.getX(q), c.z + p.getZ(q)));
  for (let q = 0; q < p.count; q += 3) {
    const m = (p.getY(q) + p.getY(q + 1) + p.getY(q + 2)) / 3;
    k.setHex(col(m, c.strip)).multiplyScalar(0.94 + rnd(q, c.i, c.j) * 0.1);
    for (let r = 0; r < 3; r++) C.push(k.r, k.g, k.b);
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  geo.computeVertexNormals();
  g.add(new T.Mesh(geo, matF));
  const sh = [0, 0, 0],
    ix = [];
  for (let a = 0; a <= 40; a++) {
    const t = (a / 40) * 6.2832,
      r = coast(c, t) * 1.13 + 8;
    sh.push(Math.cos(t) * r, 0, Math.sin(t) * r);
    if (a < 40) ix.push(0, a + 2, a + 1);
  }
  const sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.Float32BufferAttribute(sh, 3));
  sg.setIndex(ix);
  const s = new T.Mesh(sg, shoalM);
  s.position.y = 0.6;
  g.add(s);
  if (c.strip) g.add(new T.Mesh(c.base ? baseG : stripG, matF));
  const A = [],
    B = [];
  for (let q = 0; q < 90; q++) {
    const a = rnd(q, c.i, c.j + 9) * 6.283,
      r = Math.sqrt(rnd(q, c.i + 7, c.j)) * c.R * 0.95,
      x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      h = hIn(c, c.x + x, c.z + z);
    if (h < 2 || h > 80 || (c.strip && Math.abs(x) < (c.base ? 180 : 85))) continue;
    (h < 9 && q % 3 ? B : A).push(M(x, h - 0.4, z, 0, a * 7, 0, 1 + rnd(q, 2, c.i) * 1));
  }
  for (const [l, G] of [
    [A, treeG],
    [B, palmG],
  ])
    if (l.length) {
      const I = new T.InstancedMesh(G, matF, l.length);
      l.forEach((m, q) => I.setMatrixAt(q, m));
      I.frustumCulled = false;
      g.add(I);
    }
  g.position.set(c.x, 0, c.z);
  scene.add(g);
  return g;
};
const drop = g => {
  scene.remove(g);
  g.children.forEach(m => {
    if (m.isInstancedMesh) m.dispose();
    else if (m.geometry !== stripG && m.geometry !== baseG) m.geometry.dispose();
  });
};
let adaS = 0;
const stream = all => {
  const ci = Math.round(S.p.x / CELL),
    cj = Math.round(S.p.z / CELL);
  let best = null,
    bd = 9;
  for (const [k, o] of live)
    if (Math.abs(o.c.i - ci) > 4 || Math.abs(o.c.j - cj) > 4) {
      drop(o.g);
      live.delete(k);
    }
  for (let i = -3; i <= 3; i++)
    for (let j = -3; j <= 3; j++) {
      const c = info(ci + i, cj + j),
        k = c.i + ',' + c.j;
      if (!c.on || live.has(k)) continue;
      if (all) live.set(k, { c, g: build(c) });
      else if (Math.hypot(i, j) < bd) {
        bd = Math.hypot(i, j);
        best = c;
      }
    }
  /* uçarken ada kurma işi karelere yayılır: takılma olmasın */
  if (best && (adaS = (adaS + 1) % 5) === 0) live.set(best.i + ',' + best.j, { c: best, g: build(best) });
  if (cells.size > 3000) cells.clear();
};

const setWorld = w => {
  if (w === world) return;
  for (const o of live.values()) drop(o.g);
  live.clear();
  cells.clear();
  if (world && world.close) world.close();
  world = w;
  if (w && w.open) w.open();
};
