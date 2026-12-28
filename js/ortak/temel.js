/* Temel yardımcılar ve çizim motoru. İlk yüklenen dosya. */
const $ = i => document.getElementById(i),
  T = window.THREE;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v)),
  lerp = (a, b, t) => a + (b - a) * t;
const store = {
  get(k) {
    try {
      return localStorage.getItem('adapilot-' + k);
    } catch (e) {
      return null;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem('adapilot-' + k, v);
    } catch (e) {}
  },
};
/* çizim kalitesi: Android düşük çözünürlükte ve kenar yumuşatmasız başlar, gerisini hiz.js ayarlar.
   kal: bu telefonda en son yeten çözünürlük, hafif: akıcı mod */
const droid = /Android/.test(navigator.userAgent),
  zayif = droid && ((navigator.deviceMemory || 8) <= 4 || (navigator.hardwareConcurrency || 8) <= 4),
  enCok = Math.min(devicePixelRatio || 1, zayif ? 1 : droid ? 1.35 : 2),
  kal = +store.get('kal2') || 0;
let hafif = false;
let ren = null;
try {
  ren = new T.WebGLRenderer({
    canvas: $('view'),
    antialias: !droid,
    powerPreference: 'high-performance',
  });
} catch (e) {}
/* motor açılmazsa veya bir dosya inmezse mesaj ekranda kalır, oyun başlamaz */
let failed = false;
const openFail = () => {
  failed = true;
  $('txt').textContent = 'Oyun açılamadı. Bağlantını kontrol edip sayfayı yenile veya güncel bir tarayıcıyla dene.';
};
if (!ren) openFail();
