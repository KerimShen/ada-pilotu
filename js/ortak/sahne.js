/* Sahne, ışık, gökyüzü, deniz, ekran boyutu ve geometri yardımcıları. */
const HORIZON = 0xf6c792,
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(62, 1, 1, 4200);
scene.fog = new T.Fog(HORIZON, 700, 2500);
const SUN = new T.Vector3(-0.42, 0.3, -0.85).normalize();
const hemiL = new T.HemisphereLight(0xcfe4ff, 0x9a6b4c, 0.72);
scene.add(hemiL);
const sunL = new T.DirectionalLight(0xffdfae, 0.85);
sunL.position.set(-0.7, 0.9, 0.25);
scene.add(sunL);
/* geçen seferkinden biraz yukarıdan başlar ki düzelen telefon keskinliğini geri alsın */
let ratio = kal ? Math.min(enCok, kal * 1.15) : enCok;
let W = 1,
  H = 1,
  rot = false,
  olcek = 1,
  sonW = 0,
  sonH = 0,
  gazH = 0; /* gaz kolunun yolu, HUD görününce ölçülür */
/* tarayıcı çubukları ekranı kısaltınca arayüz bu yüksekliğe göre çizilip küçültülür */
const MINH = 350;
const size = () => {
  const w = innerWidth,
    h = innerHeight,
    s = $('app').style;
  if (!w || !h) return;
  sonW = w;
  sonH = h;
  gazH = 0;
  rot = h > w;
  olcek = Math.min(1, (rot ? w : h) / MINH);
  W = Math.round((rot ? h : w) / olcek);
  H = Math.round((rot ? w : h) / olcek);
  /* dik telefonda sayfalar döndürülmüştür: parmak yana gider, liste aşağı kayar (bkz. .dik) */
  document.body.classList.toggle('dik', rot);
  s.width = W + 'px';
  s.height = H + 'px';
  s.transform = (rot ? `translateX(${w}px) rotate(90deg)` : '') + (olcek < 1 ? ` scale(${olcek})` : '') || 'none';
  ren.setPixelRatio(ratio);
  ren.setSize(W, H, false);
  const o = $('over'),
    k = hafif ? 1 : Math.min(devicePixelRatio || 1, 2, Math.max(1, ratio));
  o.width = W * k;
  o.height = H * k;
  cam.aspect = W / H;
  cam.fov = 56;
  cam.updateProjectionMatrix();
  if (typeof ptU !== 'undefined') ptU.k.value = H * ratio * 0.94;
};
addEventListener('resize', size);
/* bazı telefonlar yan dönünce yeni boyutu geç bildirir; her karede bakılır */
const boyutBak = () => {
  if (innerWidth !== sonW || innerHeight !== sonH) size();
};

const firR = { value: new T.Vector3(0.851, 0.659, 0.42) }; /* fırtına ve sis rengi */
const sky = new T.Mesh(
  new T.SphereGeometry(3600, 32, 20),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: { s: { value: SUN }, n: { value: 0 }, f: { value: 0 }, fr: firR },
    vertexShader:
      'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 s,fr;uniform float n,f;float H(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}void main(){vec3 q=normalize(d);float h=max(q.y,0.);
 vec3 c=mix(vec3(.965,.78,.573),vec3(.93,.66,.56),smoothstep(0.,.13,h));c=mix(c,vec3(.45,.62,.78),smoothstep(.1,.38,h));c=mix(c,vec3(.16,.37,.62),smoothstep(.35,.95,h));
 float a=max(dot(q,s),0.);
 if(n>.5){c=mix(vec3(.13,.17,.3),vec3(.05,.08,.19),smoothstep(0.,.22,h));c=mix(c,vec3(.015,.025,.08),smoothstep(.2,.8,h));vec3 g=floor(q*170.);float r=H(g);c+=vec3(.9,.95,1.)*step(.9965,r)*(.35+.65*H(g+3.))*smoothstep(.03,.2,h)*smoothstep(.5,.1,length(fract(q*170.)-.5));c+=vec3(.35,.45,.7)*pow(a,40.)*.35;c=mix(c,vec3(.96,.97,1.),smoothstep(.9978,.9983,a));gl_FragColor=vec4(c,1.);return;}
 c+=vec3(1.,.7,.35)*pow(a,14.)*.32;c=mix(c,vec3(1.,.97,.85),smoothstep(.9972,.9978,a)*(1.-f));c=mix(c,fr*(1.+h*.25),f*(1.-.35*h));gl_FragColor=vec4(c,1.);}`,
  }),
);
/* gök ve deniz en son çizilir: arkada kalan yerleri ekran kartını yormaz */
sky.renderOrder = 2;
scene.add(sky);
const seaU = {
  t: { value: 0 },
  s: { value: SUN },
  e: { value: new T.Vector3() },
  n: { value: 0 },
  f: { value: 0 },
  fr: firR,
};
const sea = new T.Mesh(
  new T.PlaneGeometry(7000, 7000),
  new T.ShaderMaterial({
    uniforms: seaU,
    vertexShader:
      'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader: `precision highp float;varying vec3 w;uniform float t,n,f;uniform vec3 s,e,fr;void main(){vec3 v=e-w;float D=length(v);v/=D;vec2 p=w.xz;
 float k=1./(1.+D*.0035);
 vec2 g=vec2(sin(p.x*.09+t*1.1+sin(p.y*.05))+sin(p.x*.31-p.y*.22+t*1.9)*.7,sin(p.y*.11+t*.9+sin(p.x*.06))+sin(p.y*.35+p.x*.17-t*1.6)*.7)*.1*k;
 vec3 m=normalize(vec3(g.x,1.,g.y));float F=pow(1.-max(dot(m,v),0.),3.);
 vec3 c=mix(vec3(.03,.37,.44),vec3(.62,.6,.55),F*.75);c+=vec3(.05,.12,.12)*(g.x+g.y)*3.;
 if(n>.5)c=mix(vec3(.02,.06,.13),vec3(.1,.15,.27),F)+vec3(.02,.04,.07)*(g.x+g.y)*3.;
 float r=max(dot(reflect(-v,m),s),0.);c+=mix(vec3(1.,.72,.4),vec3(.6,.72,1.)*.7,n)*(pow(r,90.)*.9+pow(r,9.)*.16);
 c=mix(c,mix(vec3(.965,.78,.573),vec3(.13,.17,.3),n),smoothstep(700.,2500.,D));c=mix(c,fr,f*smoothstep(60.,700.,D));gl_FragColor=vec4(c,1.);}`,
  }),
);
sea.rotation.x = -Math.PI / 2;
sea.renderOrder = 1;
scene.add(sea);

/* gece görevi: gök, deniz, sis, ışık ve bulutlar */
const geceYap = k => {
  sky.material.uniforms.n.value = seaU.n.value = k ? 1 : 0;
  scene.fog.color.setHex(k ? 0x212b4d : HORIZON);
  hemiL.color.setHex(k ? 0x8fa6e0 : 0xcfe4ff);
  hemiL.groundColor.setHex(k ? 0x3a3f5c : 0x9a6b4c);
  hemiL.intensity = k ? 0.62 : 0.72;
  sunL.color.setHex(k ? 0xa9bcff : 0xffdfae);
  sunL.intensity = k ? 0.5 : 0.85;
  cloudM.emissive.setHex(k ? 0x0a1024 : 0x7a5548);
  cloudM.color.setHex(k ? 0x55608c : 0xffffff);
  shoalM.color.setHex(k ? 0x1c4a5e : 0x4fc4b8);
};

/* kum fırtınası ve dağ sisi: k 0 açık hava, 1 en yoğun; r renk, yak ve uzak sisin başı ve sonu */
const kumR = new T.Color(0xd9a86b);
const kumYap = (k, r = kumR, yak = 60, uzak = 600) => {
  scene.fog.color.setHex(HORIZON).lerp(r, k);
  scene.fog.near = lerp(700, yak, k);
  scene.fog.far = lerp(2500, uzak, k);
  sky.material.uniforms.f.value = seaU.f.value = k;
  firR.value.set(r.r, r.g, r.b);
  sunL.intensity = 0.85 - 0.45 * k;
};

/* Parçaları tek renkli geometride birleştirir */
const M = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
  new T.Matrix4().compose(
    new T.Vector3(x, y, z),
    new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
    new T.Vector3(sx, sy, sz),
  );
const merge = parts => {
  const P = [],
    N = [],
    C = [];
  for (const [geo, col, m] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    if (m) g.applyMatrix4(m);
    const c = new T.Color(col),
      p = g.attributes.position.array,
      n = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) {
      P.push(p[i], p[i + 1], p[i + 2]);
      N.push(n[i], n[i + 1], n[i + 2]);
      C.push(c.r, c.g, c.b);
    }
  }
  const o = new T.BufferGeometry();
  o.setAttribute('position', new T.Float32BufferAttribute(P, 3));
  o.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
  o.setAttribute('color', new T.Float32BufferAttribute(C, 3));
  return o;
};
const box = (x, y, z) => new T.BoxGeometry(x, y, z),
  cyl = (a, b, h, n = 12) => new T.CylinderGeometry(a, b, h, n),
  ball = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);
const matV = new T.MeshLambertMaterial({ vertexColors: true }),
  matF = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
