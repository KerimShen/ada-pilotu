/* Market: uçak satın alma, seçme ve seviye yükseltme; füze ve bomba takma ve yükseltme. */
const MAR = { ucak: 'Uçaklar', fuze: 'Füzeler', bomba: 'Bombalar' };
let marT = 'ucak';
const sevPul = n =>
  `<span class="sv" role="img" aria-label="Seviye ${n}">${Array.from({ length: SEV_M }, (_, i) => `<i class="${i < n ? 'd' : ''}"></i>`).join('')}</span>`;
const ond = v => (Math.round(v * 10) / 10).toLocaleString('tr-TR');
/* değer satırı: v şimdiki, y sonraki seviyedeki; m çubuğun dolusu. ters: küçülmesi iyi (dolum süresi) */
const satir = (ad, v, y, m, ek = '', ters) => {
  const w = x => clamp(ters ? m / x : x / m, 0.05, 1) * 100,
    fark = y !== undefined && ond(y) !== ond(v);
  return `<div><span>${ad}</span><u><i class="y" style="width:${fark ? w(y) : 0}%"></i><i style="width:${w(v)}%"></i></u><em>${ond(v)}${fark ? ` <b>→ ${ond(y)}</b>` : ''}${ek}</em></div>`;
};
const ucakSat = (o, a, z = a) =>
  satir('Zırh', a.hp, z.hp, 360) +
  satir('Top', Math.round(a.dmg / a.rate), Math.round(z.dmg / z.rate), 250) +
  satir('Füze', a.md, z.md, 175) +
  `<div><span>Hız</span><u><i style="width:${o.st[0] * 100}%"></i></u><span>Dönüş</span><u><i style="width:${o.st[1] * 100}%"></i></u></div>`;
const fuzeSat = (o, a, z = a) =>
  (o.emp ? satir('Susturma', a.emp, z.emp, 7, ' sn') : satir('Hasar', a.md, z.md, o.md * 1.15)) +
  satir('Dolum', a.rel, z.rel, o.rel * 0.88, ' sn', true) +
  (o.laz ? satir('Işın', o.laz, undefined, o.laz, ' sn') : satir('Adet', a.mc, z.mc, sevAdet(o.mc, SEV_M - 1)));
const bombaSat = (o, a, z = a) => {
  const k = J.bomb || 1,
    n = x => Math.max(1, Math.round(x.c * k));
  return (
    satir('Hasar', a.dmg, z.dmg, o.dmg * 1.15) +
    satir('Alan', Math.round(a.R), Math.round(z.R), o.R * 1.08, ' m') +
    satir('Dolum', a.rel, z.rel, o.rel * 0.88, ' sn', true) +
    satir('Adet', n(a), n(z), Math.round(sevAdet(o.c, SEV_M - 1) * k))
  );
};
/* parası yetiyor mu; yetmezse tuş ne kadar eksik olduğunu yazar */
const ode = (e, c) => {
  if (gold < c) {
    e.textContent = fmt(c - gold) + ' altın eksik';
    tone(200, 0.2, 0, 'square', 0.08);
    return false;
  }
  gold -= c;
  cash();
  return true;
};
/* geniş kanatlı bombacılar tam, diğerleri biraz yakından */
const ucakResim = (c, o) => {
  const r = modelResim('ucak-' + o.id, () => new T.Mesh(o.g, phong)),
    g = c.getContext('2d');
  g.clearRect(0, 0, 320, 170);
  if (o.big) g.drawImage(r, 0, 75, 320, 170, 0, 0, 320, 170);
  else g.drawImage(r, 24, 88, 272, 144, 0, 0, 320, 170);
};
const marCiz = () => {
  const L =
      marT === 'ucak'
        ? [...JETS].sort((a, b) => (a.cost === b.cost ? 0 : a.cost - b.cost))
        : marT === 'fuze'
          ? FUZ
          : BOMBS,
    kur = { ucak: sevUcak, fuze: sevFuze, bomba: sevBomba }[marT],
    sat = { ucak: ucakSat, fuze: fuzeSat, bomba: bombaSat }[marT];
  /* bölüm tuşları başlığın yerinde durur, sayfa kayınca da görünür */
  $('shT').innerHTML = `<div class="tabs" role="tablist">${Object.entries(MAR)
    .map(([k, ad]) => `<button role="tab" data-m="${k}" aria-selected="${k === marT}">${ad}</button>`)
    .join('')}</div>`;
  $('shG').textContent = fmt(gold);
  const kart = (o, i) => {
    const std = o === FUZ[0],
      var_ = own.has(o.id),
      n = std ? sevOf(J.id) : sevOf(o.id),
      son = n >= SEV_M,
      tak =
        marT === 'ucak'
          ? `<button data-t="${i}" class="${J.id === o.id ? 'q' : ''}">${J.id === o.id ? 'Seçili' : 'Seç'}</button>`
          : marT === 'bomba'
            ? `<button data-t="${i}" class="${B.id === o.id ? 'q' : ''}">${B.id === o.id ? 'Takılı' : 'Tak'}</button>`
            : `<div class="two">${[0, 1].map(q => `<button data-t="${i}" data-q="${q}" class="${slots[q] === o ? 'q' : ''}">${slots[q] === o ? q + 1 + '. takılı' : q + 1 + '. yuva'}</button>`).join('')}</div>`,
      yuk = std
        ? '<span class="son">Uçağın seviyesiyle güçlenir</span>'
        : son
          ? '<span class="son">En yüksek seviye</span>'
          : `<button data-y="${i}" class="yuk ${gold < sevUcret(o) ? 'az' : ''}">Yükselt<span class="gold">${fmt(sevUcret(o))}</span></button>`,
      al =
        o.odul || (yeniK && marT !== 'ucak')
          ? `<button disabled>${o.odul ? 'Final ödülü' : silahYer(o.id)}</button>`
          : `<button data-s="${i}" class="yuk ${gold < o.cost ? 'az' : ''}">Satın al<span class="gold">${fmt(o.cost)}</span></button>`,
      a = std ? wp(slots.indexOf(o) < 0 ? 9 : slots.indexOf(o)) : kur(o, n);
    return `<div class="c mk${marT === 'ucak' ? ' uc' : ''}${var_ ? '' : ' kap'}">${marT === 'ucak' ? `<canvas data-r="${i}" width="320" height="170"></canvas>` : ''}<div class="ba"><b>${o.n}</b>${sevPul(var_ ? n : 1)}</div><p>${o.d}</p><div class="dg">${sat(std ? JETS[ji] : o, a, var_ && !son && !std ? kur(o, n + 1) : a)}</div><div class="al">${var_ ? tak + yuk : al}</div></div>`;
  };
  $('cards').innerHTML =
    (marT === 'bomba' && !J.bomb
      ? `<p class="not">${J.n} bomba taşımaz. Bombalar Akbaba, Gölge ve Altın Efsane ile atılır.</p>`
      : '') + L.map(kart).join('');
  const yeni = () => {
      save();
      sevTazele();
      jetUI();
      const y = $('sheet').scrollTop;
      marCiz();
      $('sheet').scrollTop = y;
    },
    bag = (s, f) => document.querySelectorAll(`#sheet [${s}]`).forEach(e => (e.onclick = () => (audio(), f(e))));
  bag('data-m', e => {
    marT = e.dataset.m;
    sheet('mar');
  });
  bag('data-t', e => {
    const o = L[+e.dataset.t];
    if (marT === 'ucak') {
      setJet(JETS.indexOf(o));
      store.set('jet2', o.id);
    } else if (marT === 'bomba') {
      bombaTak(o.id);
      store.set('bomb', o.id);
    } else equip(+e.dataset.q, o);
    yeni();
  });
  bag('data-y', e => {
    const o = L[+e.dataset.y];
    if (!ode(e, sevUcret(o))) return;
    sev[o.id] = sevOf(o.id) + 1;
    yeni();
  });
  bag('data-s', e => {
    const o = L[+e.dataset.s];
    if (!ode(e, o.cost)) return;
    own.add(o.id);
    if (marT === 'ucak') {
      setJet(JETS.indexOf(o));
      store.set('jet2', o.id);
    } else if (marT === 'fuze') equip(1, o);
    yeni();
  });
  /* uçak resimleri sırayla çizilir ki sayfa hemen açılsın */
  [...document.querySelectorAll('[data-r]')].forEach((c, i) => {
    const o = L[+c.dataset.r],
      ciz = () => {
        if (!c.isConnected) return;
        ucakResim(c, o);
      };
    kartR['ucak-' + o.id] ? ciz() : setTimeout(ciz, 30 + i * 40);
  });
};
/* takılı bir şeye yetecek altın varsa Market tuşunda nokta yanar */
const marHazir = () =>
  [JETS[ji], ...slots.filter(f => f && f !== FUZ[0]), ...(J.bomb ? [BOMBS.find(b => b.id === B.id)] : [])].some(
    o => sevOf(o.id) < SEV_M && gold >= sevUcret(o),
  );
