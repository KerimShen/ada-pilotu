/* Üç kayıt yuvası. Oynanan yuvanın kaydı her zamanki anahtarlarda durur; diğer ikisi 'yuva-1..3' içinde
   paketli bekler. 'yuva' oynanan yuvanın numarasıdır. Paket, ana ekrana taşıma adresinden de geçebilsin diye
   yalnız harf, rakam, - ve _ içerir (bkz. js/site/once.js). */
const YUVA = [1, 2, 3];
let yuvaNo = YUVA.includes(+store.get('yuva')) ? +store.get('yuva') : 1,
  yuvaSil = 0;
const yuvaPak = o => btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
  yuvaAc = s => {
    try {
      const o = JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/')));
      return isFinite(+o.gold) ? o : null;
    } catch (e) {
      return null;
    }
  };
/* yeni oyunun kaydı */
const yuvaYeni = () => ({
  yeni: '1',
  gold: String(START_GOLD),
  own: HEP.join(','),
  sev: HEP.map(id => id + '-1').join(','),
  jet2: 'sahin',
  inv: inv ? '1' : '0',
});
/* yuvadaki kayıt; boşsa ya da hiç başlanmamışsa null */
const yuvaOku = n => {
  const o = n === yuvaNo ? aktTopla() : yuvaAc(store.get('yuva-' + n) || '');
  if (!o) return null;
  const yildiz = Object.keys(MIS).some(k => +o['st-' + k] > 0);
  return !o.zor && !o.done && !yildiz && +o.gold === START_GOLD && (o.own || '').split(',').length <= HEP.length
    ? null
    : o;
};
/* n yuvasına geç: önce şimdiki kayıt yerine konur, konamazsa hiçbir şey değişmez */
const yuvaGec = n => {
  if (n === yuvaNo) return true;
  const s = yuvaPak(aktTopla()),
    o = yuvaAc(store.get('yuva-' + n) || '') || yuvaYeni();
  store.set('yuva-' + yuvaNo, s);
  if (store.get('yuva-' + yuvaNo) !== s) return false;
  o.inv = inv ? '1' : '0';
  yuvaNo = n;
  store.set('yuva', n);
  aktYukle(o);
  store.set('yuva-' + n, '');
  return true;
};
const yuvaBosalt = n => (n === yuvaNo ? aktYukle(yuvaYeni()) : store.set('yuva-' + n, ''));
/* yuvaya dokununca: başlanmışsa görevler, boşsa (ya da zorluğu seçilmemiş eski kayıtsa) zorluk seçimi */
const yuvaSec = n => {
  yuvaSil = 0;
  if (!yuvaGec(n)) {
    $('shT').textContent = 'Bu tarayıcı kayıt tutmuyor';
    return;
  }
  jetUI();
  sheet(store.get('zor') ? 'mis' : 'zor');
};
const yuvaCiz = () => {
  $('shT').textContent = 'Kayıtlar';
  const oz = YUVA.map(yuvaOku),
    k = Object.keys(MIS);
  $('cards').innerHTML = oz
    .map((o, i) => {
      const n = i + 1,
        bas = r => `<div class="yb"><b>Kayıt ${n}</b>${r}</div>`;
      if (!o) return `<div class="c yv">${bas('')}<p>Boş</p><button data-g="${n}">Yeni oyun</button></div>`;
      if (yuvaSil === n)
        return `<div class="c yv">${bas('')}<p>Bu kayıttaki altın, uçaklar, silahlar ve yıldızlar silinecek. Geri alınamaz.</p><div class="iki"><button data-e="${n}">Evet, sil</button><button class="q" data-v="${n}">Vazgeç</button></div></div>`;
      const z = o.zor ? +o.zor : -1,
        y = k.reduce((a, q) => a + (+o['st-' + q] || 0), 0);
      return `<div class="c yv">${bas(z === 2 ? KURU : z >= 0 ? `<i>${ZORLUK[z].ad}</i>` : '')}<canvas data-r="${i}" width="320" height="170"></canvas><p>${(o.done || '').split(',').filter(q => k.includes(q)).length}/${k.length} görev, ${y} yıldız<br><span class="gold">${fmt(+o.gold)}</span></p><div class="iki"><button data-g="${n}">Devam et</button><button class="q" data-s="${n}">Sil</button></div></div>`;
    })
    .join('');
  $('cards')
    .querySelectorAll('[data-r]')
    .forEach(c => ucakResim(c, JETS.find(j => j.id === oz[+c.dataset.r].jet2) || JETS[0]));
  /* kartın her yeri kaydı açar; silme sorusu açıkken yalnız tuşlar çalışır */
  $('cards')
    .querySelectorAll('.yv')
    .forEach((c, i) => {
      c.onclick = e => {
        const n = i + 1,
          d = e.target.dataset;
        if (yuvaSil === n && !d.e && !d.v) return;
        audio();
        if (d.s || d.v) yuvaSil = d.s ? n : 0;
        else if (d.e) {
          yuvaSil = 0;
          yuvaBosalt(n);
          jetUI();
        } else return yuvaSec(n);
        yuvaCiz();
      };
    });
};
