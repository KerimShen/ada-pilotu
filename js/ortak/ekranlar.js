/* Menü, uçak seçici, bomba ve görev sayfaları, bitiş ekranı. */
const invText = () => ($('inv').textContent = inv ? 'Kol geriye: burun yukarı' : 'Kol yukarı: burun yukarı');
const fine = matchMedia('(pointer:fine)').matches;
const has = () => own.has(J.id);
/* ana menüdeki seçim kartı: seçili uçak ve takılı silahlar; dokununca Market açılır */
const jetUI = () => {
  const n = f => `${f === FUZ[0] ? 'Standart' : f.a} <small>Sv ${sevOf(f === FUZ[0] ? J.id : f.id)}</small>`,
    satirlar = [['Füze', slots.filter(Boolean).map(n).join(' + ')]];
  if (J.bomb) satirlar.push(['Bomba', `${B.n} <small>Sv ${sevOf(B.id)}</small>`]);
  $('jn').innerHTML = J.n + sevPul(sevOf(J.id));
  $('jd').textContent = J.d;
  $('jw').innerHTML = satirlar.map(([a, b]) => `<div><span>${a}</span>${b}</div>`).join('');
  $('gold').textContent = $('shG').textContent = fmt(gold);
  ucakResim($('jr'), J);
  $('mar').className = marHazir() ? 'nk' : '';
};
const cash = () => [880, 1175, 1568].forEach((f, i) => tone(f, 0.2, i * 0.07));
/* seçili uçak hep senindir (bkz. baslat.js); yine de kilitliyse Market açılır */
const ready = () => {
  if (has()) return true;
  marT = 'ucak';
  sheet('mar');
  return false;
};
/* Zor kaydın kurukafalı rozeti */
const KURU =
  '<span class="kuru"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a8 8 0 00-8 8c0 2.8 1.4 5 3.5 6.3V20a1 1 0 001 1h7a1 1 0 001-1v-2.7C18.6 16 20 13.8 20 11a8 8 0 00-8-8z"/><circle cx="8.8" cy="11.5" r="2"/><circle cx="15.2" cy="11.5" r="2"/><path class="d" d="M10.5 18v3M13.5 18v3"/></svg>Zor</span>';
let shK = '';
const sheet = k => {
  $('sheet').hidden = false;
  shK = k;
  $('sheet').scrollTop = 0;
  $('shG').textContent = fmt(gold);
  $('cards').className = { mis: 'one', akt: 'one', yuva: 'uc3', zor: 'uc3', ans: 'ans', mar: 'mar ' + marT }[k] || '';
  if (k === 'ans') ansCiz();
  else if (k === 'yuva') yuvaCiz();
  else if (k === 'akt') aktCiz();
  else if (k === 'zor') zorCiz();
  else if (k === 'mar') marCiz();
  else {
    $('shT').innerHTML = `Görevler <small>Kayıt ${yuvaNo}, ${ZORLUK[zorSec].ad}</small>`;
    const alt = ZORLUK[zorSec].alt;
    const li = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
    $('cards').innerHTML = Object.entries(MIS)
      .map(([k, q]) => {
        const lock = !openM(k),
          b = bestStars(k),
          max = maxOf(k),
          won = b >= passOf(k);
        return `<div class="c"><div><b>Görev ${mNo(k)}: ${q.n}</b> ${starRow(b, max)}${lock ? '' : li(q.g)}</div><div>${lock ? '' : q.h + li(q.e)}</div><div><span class="gold">${fmt((won ? q.again : q.first) * alt)} ödül${ODS[k] && !own.has(ODS[k]) ? ' + ' + silah(ODS[k]).n : ''}</span><br>${lock ? `Açmak için ${ekD(mNo(k) - 1)} en az ${passOf(Object.keys(MIS)[mNo(k) - 2])} yıldız al` : b >= max ? (max > 1 ? max + ' yıldızla tamamlandı' : 'Tamamlandı') : won ? `${max}. yıldıza ilk seferde ${fmt(q.third * alt)} daha` : 'Uçağın: ' + J.n + (has() ? '' : ' (kilitli)')}</div><button id="${k}go" ${lock ? 'disabled' : ''}>${lock ? 'Kilitli' : 'Göreve çık'}</button></div>`;
      })
      .join('');
    for (const k in MIS)
      $(k + 'go').onclick = () => {
        audio();
        if (!ready()) return;
        full();
        start(k);
      };
  }
};
/* yeni kaydın zorluğu: bir kez seçilir, o kayıttaki bütün görevler o zorlukta oynanır */
const zorCiz = () => {
  $('shT').textContent = `Kayıt ${yuvaNo}: zorluk seç`;
  $('cards').innerHTML = ZORLUK.map(
    (z, i) =>
      `<div class="c zk"><b>${z.ad}</b><p>${z.d}</p><span class="gold">${i ? `%${Math.round((z.alt - 1) * 100)} fazla altın` : 'Normal altın'}</span><button data-z="${i}">Seç</button></div>`,
  ).join('');
  $('cards')
    .querySelectorAll('.zk')
    .forEach(
      (c, i) =>
        (c.onclick = () => {
          audio();
          zorSec = i;
          store.set('zor', i);
          sheet('mis');
        }),
    );
};
$('fin').onclick = () => {
  if (S.mode === 'fly' && S.stars >= passOf(S.kind) && !S.dead && !(mission && mission.whole)) end();
};
$('nxt').onclick = () => {
  audio();
  if (!ready()) return;
  full();
  start(nextM(S.kind));
};
/* Görevler önce kayıtları açar, kayıt seçilince görev listesi gelir */
$('mMis').onclick = () => {
  audio();
  yuvaSil = 0;
  sheet('yuva');
};
$('mar').onclick = $('pick').onclick = () => {
  audio();
  if ($('sheet').hidden) sheet('mar');
};
$('akt').onclick = () => {
  audio();
  sheet('akt');
};
$('ans').onclick = () => {
  audio();
  sheet('ans');
};
$('shX').onclick = () => {
  if (shK === 'zor' || shK === 'mis') sheet('yuva');
  else $('sheet').hidden = true;
};
const show = (k, rec, best) => {
  paused = k === 'pause';
  $('kart').hidden = true;
  $('menu').hidden = !k;
  $('hud').hidden = !!k;
  $('acts').hidden = false;
  if (k !== 'pause' && k) $('app').className = '';
  $('menu').className = k === 'menu' ? '' : 'dim';
  invText();
  $('pick').hidden = k === 'pause';
  $('gold').hidden = k === 'pause';
  $('sheet').hidden = true;
  $('fin').hidden = true;
  $('mar').hidden = k === 'pause';
  /* ana menüde Görevler'in hemen altında durur */
  $('mMis').style.order = k === 'menu' ? -2 : '';
  $('mar').style.order = k === 'menu' ? -1 : '';
  $('deg').hidden = !slots[1];
  $('stz').hidden = !isM();
  $('res').hidden = !(k === 'over' && isM());
  $('res').innerHTML = starRow(S.stars, maxOf(S.kind));
  $('bom').hidden = $('sco').hidden = !J.bomb;
  jetUI();
  document.querySelectorAll('.m').forEach(b => (b.hidden = k !== 'menu'));
  document.querySelectorAll('.e').forEach(b => (b.hidden = k === 'menu'));
  $('nxt').hidden = true;
  $('go').classList.add('r');
  $('go').style.order = '';
  $('grf').hidden = $('tani').hidden = k !== 'pause';
  grfUI();
  $('barT').textContent = S.kind === 'ring' ? 'Yakıt' : 'Can';
  if (k === 'menu') {
    $('ttl').textContent = 'Ada Pilotu';
    $('txt').textContent = fine
      ? 'Oklar: yön. Boşluk: ateş. F: füze. C: füze değiştir. G: tuzak. B: bomba. V: vizör. Shift ve Ctrl: gaz.'
      : 'Görev geç, altın kazan. Marketten uçak al, uçağını ve silahlarını güçlendir.';
  }
  if (k === 'pause') {
    $('ttl').textContent = 'Duraklatıldı';
    $('txt').textContent =
      S.kind === 'free' ? 'Serbest uçuş' : 'Skor ' + S.score + (S.kind === 'ring' ? '' : ', zorluk: ' + Z.ad);
    $('go').textContent = 'Devam et';
  }
  if (k === 'over') {
    const m1 = isM();
    const nx = m1 && nextM(S.kind);
    $('nxt').hidden = !(nx && openM(nx));
    /* görev geçildiyse en üstte sonraki görev, altında sade tekrar oyna; geçilemediyse tekrar dene üstte */
    const ileri = !$('nxt').hidden && S.won;
    $('go').classList.toggle('r', !ileri);
    $('nxt').classList.toggle('r', ileri);
    $('go').style.order = ileri ? '' : -1;
    if (nx) $('nxt').textContent = ekE(mNo(nx)) + ' geç';
    $('txt').hidden = false;
    $('ttl').textContent = m1 ? (S.won ? 'Görev tamamlandı' : 'Görev başarısız') : rec ? 'Yeni rekor!' : 'Görev bitti';
    $('txt').textContent =
      `${fmt(S.got)} altın kazandın. ` +
      (S.odS ? `Yeni silah: ${S.odS.n}! ` : '') +
      (m1 ? '' : S.score + ' puan. ') +
      (m1
        ? (!nx
            ? ''
            : openM(nx)
              ? `Görev ${mNo(nx)} açık. `
              : `Görev ${mNo(nx)} için en az ${passOf(S.kind)} yıldız gerekiyor. `) + MIS[S.kind].result()
        : S.kind === 'ring'
          ? `${S.rings} halka, ${S.pops} balon, ${S.land} iniş.`
          : S.kind === 'air'
            ? `${S.wave}. dalgaya ulaştın, ${S.kills} uçak düşürdün.`
            : `${S.wave}. üsse ulaştın, ${S.hits} hedef ve ${S.kills} uçak vurdun.`) +
      (m1 ? '' : ` En iyi skorun: ${best}.`);
    $('go').textContent = m1 && S.won ? 'Tekrar oyna' : 'Tekrar dene';
  }
  stick.id = null;
  stick.x = stick.y = 0;
  firing = false;
  for (const q in keys) keys[q] = 0;
  if (k) {
    $('over').getContext('2d').clearRect(0, 0, 9999, 9999);
    $('hurt').style.opacity = $('flash').style.opacity = 0;
  }
  hush();
};
const menu = () => {
  S.mode = 'menu';
  wipe();
  clearFoes();
  setMission(null);
  place(false);
  S.gas = 0;
  show('menu');
};
/* Android'de tam ekran ve yatay kilit; olmazsa #app zaten döndürülür */
const full = () => {
  if (fine || document.fullscreenElement) return;
  try {
    const r = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen();
    if (r)
      r.then(
        () => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {}),
      ).catch(() => {});
  } catch (e) {}
};
document.querySelectorAll('.m[data-m]').forEach(
  b =>
    (b.onclick = () => {
      audio();
      if (!ready()) return;
      full();
      start(b.dataset.m);
    }),
);
$('go').onclick = () => {
  audio();
  if (!paused && !ready()) return;
  full();
  paused ? show(null) : start(S.kind);
};
$('back').onclick = () => {
  if (paused && S.mode === 'fly') pay();
  menu();
};
$('inv').onclick = () => {
  inv = !inv;
  store.set('inv', inv ? 1 : 0);
  invText();
};
$('pause').onclick = () => {
  if (S.mode === 'fly') show('pause');
};
const muteUI = () =>
  $('wave').setAttribute('d', mute ? 'M16 9.5l5 5M21 9.5l-5 5' : 'M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11');
$('snd').onclick = () => {
  mute = !mute;
  store.set('mute', mute ? 1 : 0);
  muteUI();
  audio();
  hush();
};
muteUI();
document.addEventListener('visibilitychange', () => {
  if (document.hidden && S.mode === 'fly' && !paused) show('pause');
});
