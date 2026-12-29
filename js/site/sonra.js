/* Yalnız internet sitesi: ilerleme kaybolmasın diye kalıcı kayıt ister ve oyunu ana ekrana eklemeyi gösterir. */
(() => {
  if (!ren) return;
  const ua = navigator.userAgent,
    ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1),
    droid = /Android/.test(ua),
    ic = /FBAN|FBAV|Instagram|Line\/|TikTok|musical_ly|Snapchat/.test(ua);
  const sakla = () => {
    try {
      navigator.storage && navigator.storage.persist && navigator.storage.persist().catch(() => {});
    } catch (e) {}
  };
  sakla();
  addEventListener('pointerup', sakla, { once: true });
  if (uygulama) return;
  const btn = document.createElement('button');
  btn.id = 'ekle';
  btn.className = 'm';
  btn.textContent = 'Ana ekrana ekle';
  btn.hidden = S.mode !== 'menu';
  $('akt').after(btn);
  /* show() bütün .m düğmelerini açar; gerekmeyen telefonda stil gizler */
  const goster = () => btn.classList.add('var');
  addEventListener('beforeinstallprompt', goster);
  addEventListener('appinstalled', () => {
    store.set('kurulu', 1);
    btn.classList.remove('var');
    kapat();
  });
  if (ios || droid || kurIste) goster();
  const kapat = () => {
    const q = $('ekleP');
    if (q) q.remove();
    history.replaceState(null, '', location.pathname);
  };
  const kur = () => {
    kapat();
    kurIste.prompt();
    kurIste = null;
  };
  const SON = '<button>Şimdilik böyle oyna</button></div>';
  const ac = () => {
    kapat();
    const q = document.createElement('div');
    q.id = 'ekleP';
    const tar = ios ? 'Safari' : 'Chrome';
    q.innerHTML = ic
      ? `<div><h2>${tar}’${ios ? 'de' : 'da'} aç</h2><p>Burada ilerlemen kaybolabilir. Menüden <b>Tarayıcıda aç</b>’ı seç, oyunu oradan ana ekrana ekle.</p>` +
        SON
      : !ios
        ? kurIste
          ? '<div><h2>Oyunu telefonuna ekle</h2><p>Tam ekran açılır, hep aynı yerden girersin. İlerlemen aynen kalır.</p><button class="kur">Telefona ekle</button>' +
            SON
          : '<div><h2>Oyunu ana ekrana ekle</h2><ol><li>Tarayıcının menüsünü aç <small>(⋮ ya da ☰)</small></li><li><b>Ana ekrana ekle</b>’yi seç</li><li>Bundan sonra hep oradaki simgeden gir</li></ol><p>Eklemezsen hep bu tarayıcıdan oyna.</p>' +
            SON
        : '<div><h2>İlerlemen kaybolmasın</h2><ol><li><b>Paylaş</b> tuşuna bas <svg viewBox="0 0 24 24"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"/></svg><br><small>Göremezsen <b>•••</b> menüsünün içinde</small></li><li><b>Ana Ekrana Ekle</b>’yi seç</li><li>Bundan sonra hep oradaki simgeden gir</li></ol><p>Şu ana kadarki ilerlemen de oraya taşınır.</p>' +
          SON;
    document.body.append(q);
    q.querySelector('button:last-child').onclick = kapat;
    if (q.querySelector('.kur')) q.querySelector('.kur').onclick = kur;
    /* bu pencere açıkken adres kaydı da taşır: ana ekrana eklenen simge kayıtla açılır */
    if (ios && !ic) {
      /* diğer kayıt yuvaları da taşınır */
      const o = aktTopla();
      for (const k of ['yuva', ...YUVA.map(n => 'yuva-' + n)]) if (store.get(k)) o[k] = store.get(k);
      history.replaceState(
        null,
        '',
        location.pathname +
          '#ADA1.' +
          btoa(JSON.stringify(o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
      );
    }
    store.set('ekle', done.size);
  };
  btn.onclick = () => (kurIste ? kur() : ac());
  /* iPhone'da ilk açılışta (kayıt Safari ile ana ekranda ayrı), Android'de ilk 3 görevden sonra (kayıt ortak);
     ardından her 3 yeni görevde bir hatırlatır. Yalnız menüde ve bitiş ekranında çıkar */
  if (store.get('ekle') === null && droid && !ic) store.set('ekle', done.size);
  if ((ios || droid) && store.get('kurulu') !== '1')
    setInterval(() => {
      const n = store.get('ekle');
      if (S.mode !== 'fly' && $('sheet').hidden && !$('ekleP') && (n === null || done.size >= +n + 3)) ac();
    }, 700);
})();
