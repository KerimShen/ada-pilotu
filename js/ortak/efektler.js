/* Bulutlar ve parçacıklar: duman, kıvılcım, patlama. */
const cloudM = new T.MeshLambertMaterial({ color: 0xffffff, emissive: 0x7a5548, emissiveIntensity: 0.7 });
const bulutG = (k, d) =>
  merge(
    [0, 1, 2, 3, 4].map(q => [
      new T.IcosahedronGeometry(1, d),
      0xffffff,
      M(
        (q - 2) * 20 + rnd(q, k, 1) * 8,
        rnd(q, k, 2) * 7,
        rnd(q, k, 3) * 18,
        0,
        0,
        0,
        24 - Math.abs(q - 2) * 6,
        13 - Math.abs(q - 2) * 3.4,
        18 - Math.abs(q - 2) * 4,
      ),
    ]),
  );
const cloudG = [0, 1, 2].map(k => bulutG(k, 2));
const clouds = [...Array(26)].map((_, q) => {
  const m = new T.Mesh(cloudG[q % 3], cloudM);
  m.position.set((rnd(q, 1, 1) - 0.5) * 4000, 230 + rnd(q, 2, 2) * 230, (rnd(q, 3, 3) - 0.5) * 4000);
  m.scale.setScalar(1 + rnd(q, 4, 4) * 1.6);
  m.rotation.y = rnd(q, 5, 5) * 6;
  scene.add(m);
  return m;
});
const PN = 700,
  pp = new Float32Array(PN * 3).fill(-999),
  pc = new Float32Array(PN * 4),
  ps = new Float32Array(PN),
  pv = [...Array(PN)].map(() => ({ x: 0, y: 0, z: 0, l: 0, L: 1, s: 1, g: 0, w: 0 }));
const pg = new T.BufferGeometry();
pg.setAttribute('position', new T.BufferAttribute(pp, 3));
pg.setAttribute('c', new T.BufferAttribute(pc, 4));
pg.setAttribute('s', new T.BufferAttribute(ps, 1));
const ptU = { k: { value: 400 } },
  pts = new T.Points(
    pg,
    new T.ShaderMaterial({
      uniforms: ptU,
      transparent: true,
      depthWrite: false,
      vertexShader:
        'attribute vec4 c;attribute float s;varying vec4 v;uniform float k;void main(){v=c;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=clamp(s*k/max(-p.z,1.),0.,160.);gl_Position=projectionMatrix*p;}',
      fragmentShader:
        'varying vec4 v;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(v.rgb,v.a*smoothstep(.5,.3,d));}',
    }),
  );
pts.frustumCulled = false;
scene.add(pts);
let pi = 0;
const tc = new T.Color(),
  puff = (x, y, z, hex, s, life, vx = 0, vy = 0, vz = 0, grow = 0, grav = 0, al = 1) => {
    const q = (pi = (pi + 1) % PN);
    pp[q * 3] = x;
    pp[q * 3 + 1] = y;
    pp[q * 3 + 2] = z;
    tc.setHex(hex);
    pc[q * 4] = tc.r;
    pc[q * 4 + 1] = tc.g;
    pc[q * 4 + 2] = tc.b;
    pc[q * 4 + 3] = al;
    Object.assign(pv[q], { x: vx, y: vy, z: vz, l: life, L: life, s, g: grav, w: grow, a: al });
  };
const R1 = f => (Math.random() - 0.5) * f;
const burst = (v, n, cols, f) => {
  while (n--) puff(v.x, v.y, v.z, cols[n % cols.length], 1.6, 1.1, R1(f), R1(f) + f * 0.25, R1(f), 0, -30);
};
const blast = (v, k = 1, wet) => {
  const n = (26 * k * (hafif ? 0.6 : 1)) | 0;
  for (let i = 0; i < n; i++)
    puff(
      v.x + R1(5 * k),
      v.y + R1(4 * k),
      v.z + R1(5 * k),
      wet ? [0xffffff, 0xbfe9ea][i % 2] : [0xffe08a, 0xff9a2e, 0xf2571c][i % 3],
      (4 + Math.random() * 5) * k,
      0.45 + Math.random() * 0.4,
      R1(34 * k),
      R1(30 * k) + 8,
      R1(34 * k),
      6 * k,
      0,
    );
  if (!wet)
    for (let i = 0; i < n * 0.6; i++)
      puff(
        v.x + R1(6 * k),
        v.y + R1(5 * k),
        v.z + R1(6 * k),
        i % 2 ? 0x3a3538 : 0x5a5054,
        (4 + Math.random() * 4) * k,
        1.3 + Math.random(),
        R1(14 * k),
        6 + R1(8),
        R1(14 * k),
        5 * k,
        0,
        0.75,
      );
  burst(v, (12 * k) | 0, wet ? [0xffffff] : [0xffc53d, DARK], 70 * k);
};
const partStep = dt => {
  for (let q = 0; q < PN; q++) {
    const p = pv[q];
    if (p.l <= 0) continue;
    p.l -= dt;
    p.y += p.g * dt;
    p.s += p.w * dt;
    pp[q * 3] += p.x * dt;
    pp[q * 3 + 1] = p.l <= 0 ? -999 : pp[q * 3 + 1] + p.y * dt;
    pp[q * 3 + 2] += p.z * dt;
    ps[q] = p.l > 0 ? p.s : 0;
    pc[q * 4 + 3] = p.a * Math.min(1, (p.l / p.L) * 1.6);
  }
  for (const k of ['position', 'c', 's']) pg.attributes[k].needsUpdate = true;
};
