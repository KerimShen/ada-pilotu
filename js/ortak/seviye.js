/* Seviyeler: her uçak, füze ve bomba 1'den 5'e yükselir. 4. seviye görevlerin ayarlandığı güçtür, 5. onu aşar.
   Standart füze uçağın parçasıdır, uçakla güçlenir. Kayıt: sev (durum.js). Hız ve dönüş seviyeyle değişmez ki
   kaçış ve tünel bölümleri her seviyede aynı kalsın. */
const SEV_K = {
  hasar: [0.75, 0.84, 0.92, 1, 1.15],
  can: [0.8, 0.87, 0.94, 1, 1.15],
  dolum: [1.2, 1.13, 1.06, 1, 0.88] /* saniye çarpanı */,
  adet: [0.8, 0.8, 0.9, 1, 1.2] /* üçten az taşınan değişmez */,
  alan: [0.92, 0.95, 0.98, 1, 1.08],
};
/* yükseltme bedeli: fiyatın payı; parasız gelenlerin sayılan değeri */
const SEV_F = [0.15, 0.25, 0.35, 0.5],
  SEV_D = { sahin: 40000, kirmizi: 30000, std: 20000 };
const sevOf = id => (id === 'altin' ? SEV_M : sev[id] || 1);
const sevUcret = (o, n = sevOf(o.id)) =>
  n >= SEV_M ? 0 : Math.round(((SEV_D[o.id] || o.cost) * SEV_F[n - 1]) / 500) * 500;
/* aynı seviye için nesne bir kez kurulur */
const sevN = new Map();
const sevKur = (o, n, f) => {
  const k = o.id + n + (o.g ? 'u' : o.c ? 'b' : 'f');
  if (!sevN.has(k)) sevN.set(k, { ...o, ...f(n - 1) });
  return sevN.get(k);
};
const sevAdet = (c, q) => (c < 3 ? c : Math.round(c * SEV_K.adet[q]));
const sevUcak = (o, n = sevOf(o.id)) =>
  o.odul
    ? o
    : sevKur(o, n, q => ({
        hp: Math.round(o.hp * SEV_K.can[q]),
        dmg: o.dmg * SEV_K.hasar[q],
        md: Math.round(o.md * SEV_K.hasar[q]),
        rel: o.rel * SEV_K.dolum[q],
        mc: sevAdet(o.mc, q),
      }));
const sevFuze = (o, n = sevOf(o.id)) =>
  sevKur(o, n, q => ({
    md: Math.round(o.md * SEV_K.hasar[q]),
    rel: o.rel * SEV_K.dolum[q],
    mc: sevAdet(o.mc, q),
    ...(o.emp && { emp: o.emp * SEV_K.hasar[q], empR: o.empR * SEV_K.alan[q] }),
  }));
const sevBomba = (o, n = sevOf(o.id)) =>
  sevKur(o, n, q => ({
    dmg: Math.round(o.dmg * SEV_K.hasar[q]),
    R: o.R * SEV_K.alan[q],
    rel: o.rel * SEV_K.dolum[q],
    c: sevAdet(o.c, q),
  }));
const bombaTak = id => (B = sevBomba(BOMBS.find(b => b.id === id && own.has(id)) || BOMBS[0]));
bombaTak(B.id);
/* seviye değişince takılı olanlar yeni değerleri alır */
const sevTazele = () => {
  setJet(ji);
  bombaTak(B.id);
};
