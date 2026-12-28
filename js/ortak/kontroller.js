/* Dokunmatik ve klavye kontrolleri. */
const at = e => (rot ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY]).map(v => v / olcek);
const home = () => [96, H - 92];
const drawPad = () => {
  const [x, y] = stick.id === null ? home() : [stick.ox, stick.oy];
  $('pad').style.transform = `translate(${x}px,${y}px)`;
  $('pad').style.opacity = stick.id === null ? 0.6 : 1;
  $('knob').style.transform = `translate(${stick.x * 52}px,${stick.y * 52}px)`;
};
const move = e => {
  const [px, py] = at(e);
  let x = (px - stick.ox) / 52,
    y = (py - stick.oy) / 52;
  const l = Math.hypot(x, y);
  if (l > 1) {
    x /= l;
    y /= l;
  }
  stick.x = x;
  stick.y = y;
};
addEventListener('pointerdown', e => {
  if (S.mode !== 'fly' || paused || e.target.closest('button,#gas') || stick.id !== null) return;
  const [px, py] = at(e);
  if (px > W * 0.55) return;
  stick.id = e.pointerId;
  const [hx, hy] = home(),
    near = Math.hypot(px - hx, py - hy) < 70;
  stick.ox = near ? hx : Math.max(70, px);
  stick.oy = near ? hy : clamp(py, 70, H - 70);
  move(e);
});
addEventListener('pointermove', e => {
  if (e.pointerId === stick.id) move(e);
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(n, e => {
    if (e.pointerId === stick.id) {
      stick.id = null;
      stick.x = stick.y = 0;
    }
  });
const cap = (el, e) => {
  try {
    el.setPointerCapture(e.pointerId);
  } catch (x) {}
};
const gasTo = e => {
  const g = $('gas');
  S.gas = clamp(1 - (at(e)[1] - g.offsetTop - 18) / (g.offsetHeight - 36), 0, 1);
};
$('gas').onpointerdown = e => {
  cap($('gas'), e);
  gasTo(e);
};
$('gas').onpointermove = e => {
  if (e.buttons || e.pointerType === 'touch') gasTo(e);
};
const F = $('fire');
F.onpointerdown = e => {
  cap(F, e);
  firing = true;
  F.classList.add('on');
};
F.onpointerup =
  F.onpointercancel =
  F.onlostpointercapture =
    () => {
      firing = false;
      F.classList.remove('on');
    };
$('mis').onpointerdown = e => {
  cap($('mis'), e);
  fireMis();
};
$('mis').onpointerup = $('mis').onpointercancel = $('mis').onlostpointercapture = lazBirak;
$('deg').onpointerdown = swapMis;
$('fla').onpointerdown = fireFla;
$('bom').onpointerdown = dropBomb;
const scope = () => {
  if (J.bomb && !S.ground) S.scope = !S.scope;
};
$('sco').onpointerdown = scope;
document.addEventListener(
  'touchmove',
  e => {
    if (S.mode === 'fly' && !paused) e.preventDefault();
  },
  { passive: false },
);
document.addEventListener('contextmenu', e => {
  /* kod kutularında uzun basıp yapıştırma çalışsın */
  if (e.target.tagName !== 'TEXTAREA') e.preventDefault();
});
addEventListener('keydown', e => {
  const f = S.mode === 'fly' && !paused;
  if (!e.repeat && f) {
    if (e.code === 'KeyF') fireMis();
    if (e.code === 'KeyC') swapMis();
    if (e.code === 'KeyG') fireFla();
    if (e.code === 'KeyB') dropBomb();
    if (e.code === 'KeyV') scope();
  }
  keys[e.code] = 1;
  if (/Arrow|Space/.test(e.code) && f) e.preventDefault();
  if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) {
    if (!$('kart').hidden) kartKapat();
    else if (paused) show(null);
    else if (f) show('pause');
  }
});
addEventListener('keyup', e => {
  keys[e.code] = 0;
  if (e.code === 'KeyF') lazBirak();
});
/* sinematiği dokunarak geç */
addEventListener('pointerdown', () => {
  if (!S.film || paused) return;
  if (OL && OL.film) olumGec();
  else if (mission.skip) mission.skip();
});
