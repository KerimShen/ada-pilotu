/* Menü, uçak seçici, bomba ve görev sayfaları, bitiş ekranı. */
const invText = () => ($('inv').textContent = inv ? 'Kol geriye: burun yukarı' : 'Kol yukarı: burun yukarı');
const fine = matchMedia('(pointer:fine)').matches;
const has = () => own.has(J.id);
const jetUI = () => {
  $('fuz').textContent =
    'Füze seç: ' +
    slots
      .map(f => f && (f.a === 'Füze' ? 'Standart' : f.a))
      .filter(Boolean)
      .join(' + ');
  $('jn').textContent = J.n;
  $('jd').textContent = J.d;
  $('jw').textContent = J.bomb
    ? `${bombMax()} ${B.n.toLocaleLowerCase('tr')}, ${J.mc} füze`
    : `${J.gun}, ${J.mc} ${J.mis}`;
  const ok = has();
  $('gold').textContent = $('shG').textContent = fmt(gold);
  if (!ok)
    $('jn').insertAdjacentHTML(
      'afterbegin',
      '<svg class="i" style="display:inline" viewBox="0 0 24 24"><path d="M5 11h14v10H5zM8 11V7a4 4 0 018 0v4"/></svg>',
    );
  hullM.color.setHex(ok || S.mode === 'fly' ? 0xffffff : 0x8b9299);
  $('buy').hidden = ok && !J.bomb;
  $('buy').innerHTML = ok ? 'Bomba seç' : J.odul ? 'Final<br>ödülü' : 'Satın al<br>' + fmt(J.cost);
  $('stats').innerHTML = ['Hız', 'Çeviklik', 'Zırh']
    .map((n, i) => `<div>${n}<i><i style="width:${J.st[i] * 100}%"></i></i></div>`)
    .join('');
};
const pick = d => {
  setJet(ji + d);
  store.set('jet2', J.id);
  jetUI();
};
const cash = () => [880, 1175, 1568].forEach((f, i) => tone(f, 0.2, i * 0.07));
$('buy').onclick = () => {
  audio();
  if (has()) {
    sheet('bomb');
    return;
  }
  if (J.odul) {
    $('txt').textContent = odulYaz();
    return;
  }
  if (gold < J.cost) {
    $('txt').textContent = `Altının yetmiyor. ${fmt(J.cost - gold)} altın daha lazım.`;
    return;
  }
  gold -= J.cost;
  own.add(J.id);
  save();
  jetUI();
  cash();
  $('txt').textContent = J.n + ' artık senin.';
};
const odulYaz = () => `${J.n} satılmaz. Görev ${mNo('final')} bitince senin olur.`;
const ready = () => {
  if (has()) return true;
  $('sheet').hidden = true;
  $('txt').textContent = J.odul ? odulYaz() : `${J.n} kilitli. Önce ${fmt(J.cost)} altına satın al.`;
  tone(200, 0.2, 0, 'square', 0.08);
  return false;
};
const sheet = k => {
  $('sheet').hidden = false;
  $('sheet').scrollTop = 0;
  $('shG').textContent = fmt(gold);
  $('cards').className = k === 'mis' || k === 'akt' ? 'one' : k === 'ans' ? 'ans' : '';
  if (k === 'ans') ansCiz();
  else if (k === 'akt') aktCiz();
  else if (k === 'bomb') {
    $('shT').textContent = 'Bombalar';
    $('cards').innerHTML = BOMBS.map(
      (b, i) =>
        `<div class="c"><b>${b.n}</b><p>${b.d}</p><span>${Math.max(1, Math.round(b.c * (J.bomb || 1)))} adet</span><button data-b="${i}" ${yeniK && !own.has(b.id) ? 'disabled' : ''} class="${B === b ? 'q' : ''}">${B === b ? 'Takılı' : own.has(b.id) ? 'Tak' : yeniK ? silahYer(b.id) : fmt(b.cost) + ' altın'}</button></div>`,
    ).join('');
    document.querySelectorAll('[data-b]').forEach(
      e =>
        (e.onclick = () => {
          const b = BOMBS[+e.dataset.b];
          if (!own.has(b.id)) {
            if (yeniK) return;
            if (gold < b.cost) {
              e.textContent = 'Altın yetmiyor';
              return;
            }
            gold -= b.cost;
            own.add(b.id);
            cash();
          }
          B = b;
          store.set('bomb', b.id);
          save();
          jetUI();
          sheet('bomb');
        }),
    );
  } else if (k === 'fuze') {
    $('shT').textContent = 'Füzeler (iki çeşit tak)';
    $('cards').innerHTML = FUZ.map(
      (f, i) =>
        `<div class="c"><b>${f.n}</b><p>${f.d}</p><span>${f.laz ? f.laz + ' saniyelik şarj' : (f.mc || J.mc) + ' atım'}</span>${own.has(f.id) || !f.cost ? `<div class="two">${[0, 1].map(q => `<button data-f="${i}" data-q="${q}" class="${slots[q] === f ? 'q' : ''}">${slots[q] === f ? q + 1 + '. takılı' : q + 1 + '. yuva'}</button>`).join('')}</div>` : `<button data-f="${i}" ${yeniK ? 'disabled' : ''}>${yeniK ? silahYer(f.id) : fmt(f.cost) + ' altın'}</button>`}</div>`,
    ).join('');
    document.querySelectorAll('[data-f]').forEach(
      e =>
        (e.onclick = () => {
          const f = FUZ[+e.dataset.f];
          if (e.dataset.q) equip(+e.dataset.q, f);
          else {
            if (yeniK) return;
            if (gold < f.cost) {
              e.textContent = 'Altın yetmiyor';
              return;
            }
            gold -= f.cost;
            own.add(f.id);
            cash();
            if (slots[1] !== f) equip(1, f);
          }
          save();
          jetUI();
          const y = $('sheet').scrollTop;
          sheet('fuze');
          $('sheet').scrollTop = y;
        }),
    );
  } else {
    $('shT').textContent = 'Görevler';
    const li = l => `<ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`;
    $('cards').innerHTML = Object.entries(MIS)
      .map(([k, q]) => {
        const lock = !openM(k),
          b = bestStars(k),
          max = maxOf(k),
          won = b >= passOf(k);
        return `<div class="c"><div><b>Görev ${mNo(k)}: ${q.n}</b> ${starRow(b, max)}${lock ? '' : li(q.g)}</div><div>${lock ? '' : q.h + li(q.e)}</div><div><span class="gold">${fmt(won ? q.again : q.first)} ödül${ODS[k] && !own.has(ODS[k]) ? ' + ' + silah(ODS[k]).n : ''}</span><br>${lock ? `Açmak için ${ekD(mNo(k) - 1)} en az ${passOf(Object.keys(MIS)[mNo(k) - 2])} yıldız al` : b >= max ? (max > 1 ? max + ' yıldızla tamamlandı' : 'Tamamlandı') : won ? `${max}. yıldıza ilk seferde ${fmt(q.third)} daha` : 'Uçağın: ' + J.n + (has() ? '' : ' (kilitli)')}</div><button id="${k}go" ${lock ? 'disabled' : ''}>${lock ? 'Kilitli' : 'Göreve çık'}</button></div>`;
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
$('fin').onclick = () => {
  if (S.mode === 'fly' && S.stars >= passOf(S.kind) && !S.dead && !(mission && mission.whole)) end();
};
$('nxt').onclick = () => {
  audio();
  if (!ready()) return;
  full();
  start(nextM(S.kind));
};
$('mMis').onclick = () => {
  audio();
  sheet('mis');
};
$('fuz').onclick = () => {
  audio();
  sheet('fuze');
};
$('akt').onclick = () => {
  audio();
  sheet('akt');
};
$('ans').onclick = () => {
  audio();
  sheet('ans');
};
$('shX').onclick = () => ($('sheet').hidden = true);
$('prev').onclick = () => pick(-1);
$('next').onclick = () => pick(1);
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
  $('fuz').hidden = k === 'pause';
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
      : 'Uçağını seç, görevini başlat. Altınla uçak al, görev geçtikçe yeni silahlar aç.';
  }
  if (k === 'pause') {
    $('ttl').textContent = 'Duraklatıldı';
    $('txt').textContent = S.kind === 'free' ? 'Serbest uçuş' : 'Skor ' + S.score;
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
