/* Hız ayarı: çizim kalitesini telefona göre ayarlar, duraklat ekranındaki Grafik tuşunu yönetir. */

/* akıcı mod: sade deniz, az köşeli bulut, daha yakında biten ağaçlar (cizim.js), daha az duman (efektler.js) */
const seaK = sea.material;
const seaH = new T.ShaderMaterial({
  uniforms: seaU,
  vertexShader: seaK.vertexShader,
  fragmentShader: `precision highp float;varying vec3 w;uniform float t,n,f;uniform vec3 s,e,fr;void main(){vec3 v=e-w;float D=length(v);v/=D;
 vec2 g=vec2(sin(w.x*.09+w.z*.05+t*1.1),sin(w.z*.11-w.x*.04+t*.9))*(.12/(1.+D*.0035));
 float F=1.-max(v.y+dot(g,v.xz),0.);F*=F*F;
 vec3 c=mix(vec3(.03,.37,.44),vec3(.62,.6,.55),F*.75)+vec3(.05,.12,.12)*(g.x+g.y)*3.;
 if(n>.5)c=mix(vec3(.02,.06,.13),vec3(.1,.15,.27),F)+vec3(.02,.04,.07)*(g.x+g.y)*3.;
 float r=max(dot(reflect(-v,normalize(vec3(g.x,1.,g.y))),s),0.);r*=r;r*=r;r*=r;c+=mix(vec3(1.,.72,.4),vec3(.42,.5,.7),n)*(r*r*r*r*.4+r*.18);
 c=mix(c,mix(vec3(.965,.78,.573),vec3(.13,.17,.3),n),smoothstep(700.,2500.,D));c=mix(c,fr,f*smoothstep(60.,700.,D));gl_FragColor=vec4(c,1.);}`,
});
let cloudH = null;
const hafifYap = v => {
  hafif = v;
  sea.material = v ? seaH : seaK;
  if (v && !cloudH) cloudH = [0, 1, 2].map(k => bulutG(k, 1));
  clouds.forEach((m, q) => (m.geometry = (v ? cloudH : cloudG)[q % 3]));
};

/* Kare süresini izler. Kasınca önce akıcı moda geçer ve çözünürlüğü düşürür; iki adım işe yaramazsa çözünürlüğü
   geri verir. Yine de 46 kareyi tutturamazsa saniyede 30 kareye sabitler: düzenli 30, dalgalı 40'tan akıcıdır.
   kare: son ortalama kare süresi, is: kodun kare başına süresi (sn) */
const gunu = () => new Date().toDateString();
const HZ = { t: 0, onc: 0, bos: 0, ilk: 0, dur: false, kilit: false, kare: 0, is: 0, son: 0 };
let slow = 0;
const kilitle = () => {
  HZ.dur = HZ.kilit = true;
  store.set('kilit', gunu());
};
const hizBak = raw => {
  if (raw >= 1 || document.hidden) {
    HZ.t = slow = 0;
    return;
  }
  HZ.kare = HZ.kare ? lerp(HZ.kare, raw, 0.03) : raw;
  HZ.t += raw;
  if (HZ.dur || HZ.t < 0.8) return;
  slow = slow ? lerp(slow, raw, 0.06) : raw;
  if (HZ.t < 2) return;
  if (HZ.onc) {
    HZ.bos = slow > HZ.onc * 0.93 ? HZ.bos + 1 : 0;
    HZ.onc = 0;
    if (HZ.bos > 1) {
      /* çok yavaşsa düşük kalsın; yalnız 30 kareye kilitli ekranda netlik geri gelir */
      if (slow < 0.045) ratio = HZ.ilk;
      if (!droid) hafifYap(false);
      size();
      store.set('kal2', ratio.toFixed(2));
      return kilitle();
    }
  }
  if (slow < 0.0215) return;
  if (ratio <= 0.6 && hafif) return kilitle();
  if (!HZ.bos) HZ.ilk = ratio;
  HZ.onc = slow;
  if (!hafif) hafifYap(true);
  ratio = Math.max(0.6, ratio * (slow > 0.032 ? 0.72 : 0.85));
  HZ.t = slow = 0;
  size();
  store.set('kal2', ratio.toFixed(2));
};
/* bu kare atlansın mı: 120 Hz ekranlı Android'de 60 yeter, telefon ısınıp yavaşlamasın; kilitliyken 30 */
const kareAtla = now => now - HZ.son < (HZ.kilit ? 28 : droid ? 10 : 0);

/* Grafik tuşu: oto kendisi ayarlar, aki en hızlısı, net en keskini */
const GRF = { oto: 'Otomatik', aki: 'Akıcı', net: 'Keskin' };
let grf = store.get('grf') in GRF ? store.get('grf') : 'oto';
const grfYap = () => {
  Object.assign(HZ, { t: 0, onc: 0, bos: 0, dur: grf !== 'oto', kilit: false, kare: 0 });
  slow = 0;
  if (grf === 'oto' && store.get('kilit') === gunu()) kilitle();
  ratio = grf === 'aki' ? Math.min(enCok, 0.75) : grf === 'net' ? Math.min(devicePixelRatio || 1, 2) : ratio;
  hafifYap(grf === 'aki' || (grf === 'oto' && droid && (zayif || ratio < 1.15)));
  size();
};
const ekranK = (() => {
  try {
    const g = ren.getContext(),
      x = g.getExtension('WEBGL_debug_renderer_info');
    return String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)).slice(0, 60);
  } catch (e) {
    return '';
  }
})();
const grfUI = () => {
  $('grf').textContent = 'Grafik: ' + GRF[grf];
  $('tani').textContent = HZ.kare
    ? `Saniyede ${Math.round(1 / HZ.kare)} kare${HZ.kilit ? ' (sabit)' : ''}, netlik ${ratio.toFixed(2)}, işlemci ${Math.round(HZ.is * 1000)} ms, ${ekranK}`
    : '';
};
$('grf').onclick = () => {
  const k = Object.keys(GRF);
  grf = k[(k.indexOf(grf) + 1) % k.length];
  store.set('grf', grf);
  if (grf === 'oto') {
    store.set('kilit', '');
    ratio = enCok;
  }
  grfYap();
  grfUI();
};
grfYap();
