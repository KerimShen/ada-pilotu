/* Motor sesi ve efektler (WebAudio). */
let ac = null,
  eng,
  engG,
  filt,
  nb,
  jetN;
const audio = () => {
  try {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      engG = ac.createGain();
      engG.gain.value = 0;
      filt = ac.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 500;
      nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      eng = [1, 1.5].map(k => {
        const o = ac.createOscillator(),
          g = ac.createGain();
        o.type = 'sawtooth';
        o.frequency.value = 50 * k;
        o.k = k;
        o.g = g;
        o.connect(g).connect(filt);
        o.start();
        return o;
      });
      const n = ac.createBufferSource();
      n.buffer = nb;
      n.loop = true;
      jetN = ac.createGain();
      n.connect(jetN).connect(filt);
      n.start();
      filt.connect(engG).connect(ac.destination);
    }
    ac.resume().catch(() => {});
  } catch (e) {
    ac = null;
  }
};
const hush = () => {
  lazBirak();
  if (S.laz) lazSil();
  if (ac) engG.gain.setTargetAtTime(0, ac.currentTime, 0.05);
};
const hum = () => {
  if (!ac) return;
  const t = ac.currentTime,
    on = S.mode === 'fly' && !paused && !mute && !S.dead && !S.film && S.fuel > 0;
  engG.gain.setTargetAtTime(on ? 0.035 + S.gas * 0.04 : 0, t, 0.1);
  jetN.gain.setTargetAtTime(J.prop ? 0 : 1.5, t, 0.1);
  eng.forEach(o => {
    o.g.gain.setTargetAtTime(J.prop ? 1 : 0.25, t, 0.1);
    o.frequency.setTargetAtTime((38 + S.gas * 34 + S.v * 0.25) * o.k, t, 0.12);
  });
  filt.frequency.setTargetAtTime((J.prop ? 260 : 420) + S.gas * (J.prop ? 500 : 900), t, 0.1);
};
const tone = (f, d, at = 0, type = 'triangle', g = 0.16) => {
  if (!ac || mute) return;
  const o = ac.createOscillator(),
    q = ac.createGain(),
    t = ac.currentTime + at;
  o.type = type;
  o.frequency.value = f;
  q.gain.setValueAtTime(g, t);
  q.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(q).connect(ac.destination);
  o.start(t);
  o.stop(t + d);
};
const noise = (d, fr, g) => {
  if (!ac || mute) return;
  const s = ac.createBufferSource(),
    f = ac.createBiquadFilter(),
    q = ac.createGain(),
    t = ac.currentTime;
  f.type = 'lowpass';
  f.frequency.value = fr;
  s.buffer = nb;
  q.gain.setValueAtTime(g, t);
  q.gain.exponentialRampToValueAtTime(0.001, t + d);
  s.connect(f).connect(q).connect(ac.destination);
  s.start(t, Math.random());
  s.stop(t + d);
};
const boom = (wet, k = 1) => {
  noise(1.1, wet ? 1500 : 480, 0.6 * k);
  if (!wet) tone(55, 0.6, 0, 'sine', 0.4 * k);
};
