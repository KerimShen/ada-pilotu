/* Kayıt aktarma: altın, uçaklar, füzeler, yıldızlar ve ansiklopedi tek bir koda yazılır, başka telefonda yüklenir. */
const aktK = () => [
  ...['yeni', 'gold', 'own', 'done', 'jet2', 'bomb', 'fz1', 'fz2', 'sev', 'inv', 'gor', 'zor', 'best'],
  ...['air', 'base', 'free', ...Object.keys(MIS)].map(k => 'best-' + k),
  ...Object.keys(MIS).map(k => 'st-' + k),
];
const aktOz = s => {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (Math.imul(h, 31) + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
};
/* şimdiki kaydın tamamı */
const aktTopla = () => {
  save();
  store.set('jet2', J.id);
  store.set('bomb', B.id);
  store.set('fz1', slots[0].id);
  store.set('fz2', slots[1] ? slots[1].id : '');
  const o = { gold: Math.round(gold), own: [...own].join(',') };
  for (const k of aktK()) if (store.get(k) !== null) o[k] = store.get(k);
  return o;
};
const aktYaz = () => {
  const s = btoa(JSON.stringify(aktTopla()));
  return `ADA1.${s}.${aktOz(s)}`;
};
/* kod bozuksa null; mesaj içinden de bulur, boşlukları atar */
const aktOku = t => {
  const m = t.replace(/\s+/g, '').match(/ADA1\.([A-Za-z0-9+/=]+)\.([a-z0-9]+)/);
  if (!m || !m[2].startsWith(aktOz(m[1]))) return null;
  try {
    const o = JSON.parse(atob(m[1])),
      r = {};
    for (const k of aktK()) if (k in o && /^[\w,-]*$/.test(String(o[k]))) r[k] = String(o[k]);
    return r.gold !== undefined && isFinite(+r.gold) ? r : null;
  } catch (e) {
    return null;
  }
};
const aktYukle = o => {
  const l = k => (o[k] || '').split(',').filter(Boolean);
  for (const k of aktK()) store.set(k, o[k] === undefined ? '' : o[k]);
  yeniK = o.yeni === '1';
  gold = Math.max(0, +o.gold);
  own = new Set(l('own').concat(HEP));
  done = new Set(l('done'));
  sev = sevOku(o.sev, true);
  save();
  gorulen.clear();
  l('gor').forEach(id => KART[id] && gorulen.add(id));
  bombaTak(o.bomb);
  slots = [fuz(o.fz1) || FUZ[0], fuz(o.fz2) || null];
  silahYet();
  inv = o.inv === '1';
  zorSec = zorOku(store.get('zor'));
  setJet(
    Math.max(
      0,
      JETS.findIndex(j => j.id === o.jet2),
    ),
  );
  invText();
  jetUI();
  $('deg').hidden = !slots[1];
};
const aktCiz = () => {
  $('shT').textContent = 'Kaydı aktar';
  $('cards').innerHTML =
    `<div class="c"><div><b>Kaydını gönder</b><p>Altının, uçakların, silahların, seviyelerin ve yıldızların bu kodda. Kopyala, arkadaşına gönder.</p><textarea id="aKod" readonly rows="2"></textarea></div><button id="aKop">Kodu kopyala</button></div>` +
    `<div class="c"><div><b>Kod yükle</b><p>Sana gelen kodu kutuya yapıştır. Şu an oynadığın kaydın (Kayıt ${yuvaNo}) yerine geçer.</p><textarea id="aGel" rows="2" placeholder="Kodu buraya yapıştır" autocomplete="off" autocapitalize="off" spellcheck="false"></textarea><p id="aMsg" role="status"></p></div><button id="aYuk">Kaydı yükle</button></div>`;
  $('aKod').value = aktYaz();
  $('aKod').onfocus = () => $('aKod').select();
  $('aKop').onclick = () => {
    const el = () => {
      $('aKod').focus();
      $('aKod').select();
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (e) {}
      $('aKop').textContent = ok ? 'Kopyalandı' : 'Kutudan elle kopyala';
    };
    try {
      navigator.clipboard.writeText($('aKod').value).then(() => ($('aKop').textContent = 'Kopyalandı'), el);
    } catch (e) {
      el();
    }
  };
  let emin = null;
  $('aGel').oninput = () => {
    emin = null;
    $('aMsg').textContent = '';
    $('aYuk').textContent = 'Kaydı yükle';
  };
  $('aYuk').onclick = () => {
    const o = aktOku($('aGel').value);
    if (!o) {
      $('aMsg').textContent = $('aGel').value.trim()
        ? 'Kod eksik ya da hatalı. Tamamını kopyalayıp tekrar yapıştır.'
        : 'Önce kodu yapıştır.';
      return;
    }
    if (!emin) {
      emin = o;
      $('aMsg').textContent = `Kodda ${fmt(+o.gold)} altın var. Kayıt ${yuvaNo} silinip yerine bu gelecek.`;
      $('aYuk').textContent = 'Eminim, yükle';
      return;
    }
    aktYukle(o);
    cash();
    aktCiz();
    $('shG').textContent = fmt(gold);
    $('aMsg').textContent = 'Kayıt yüklendi. İyi uçuşlar!';
  };
};
