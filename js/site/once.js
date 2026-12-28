/* Yalnız internet sitesi: oyun kaydı okunmadan önce çalışır.
   Ana ekrandan ilk açılışta, adresin sonunda gelen kaydı yükler (bkz. sonra.js). Var olan kaydın üstüne asla yazmaz. */
const uygulama =
  navigator.standalone === true || matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;
/* Android ve bilgisayar: tarayıcının "yükle" isteği, oyun yüklenmeden de gelebilir */
let kurIste = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  kurIste = e;
});
(() => {
  const m = location.hash.match(/^#ADA1\.([A-Za-z0-9+/=_-]+)$/);
  if (!m) return;
  try {
    if (uygulama && store.get('gold') === null) {
      const o = JSON.parse(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')));
      if (isFinite(+o.gold))
        for (const k in o) if (/^[\w-]{1,24}$/.test(k) && /^[\w,-]*$/.test(String(o[k]))) store.set(k, String(o[k]));
    }
  } catch (e) {}
  history.replaceState(null, '', location.pathname);
})();
