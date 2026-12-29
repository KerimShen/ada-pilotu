/* Görev sistemi: görev kaydı, yıldızlar, kilitler ve ödeme. */
/* Her görev js/gorevler/ içindeki kendi dosyasında MIS.<kimlik> olarak kaydolur. Numarası index.html'deki sırasıdır.
   Kimlik kayıtlı yıldızların anahtarıdır, değiştirme.
   Kart:     n ad, g yıldız hedefleri, h ve e düşman listesi, first/again/third ödüller (ilk, tekrar, ilk tam yıldız)
   Akış:     start() kur, step(dt) her adım (sonunda starStep), left() kalan düşman, clear() temizle
   Yazılar:  goal() ekrandaki hedef, result() bitiş özeti, mainAcc ve rest veya starTxt(n) yıldız mesajları
   Ayarlar:  hurt alınan hasar çarpanı, reload mühimmat hızı, world özel arazi (bkz. dunya.js)
   İsteğe bağlı:
     max, pass      yıldız sayısı (3) ve geçme sınırı (2);  count() alınan yıldız, yoksa ana hedefler + tüm düşmanlar
     pilot(sx, up)  uçuş kolunu düzeltir (iniş yardımı);  kolay  sert inişte de çarpma sayılmaz
     ground         pistten kalkarak başlar;  rescue(wet) çarpınca ölmek yerine çalışır;  retry() ölünce kaldığı yerden dener
     film(dt), cam(dt), skip()   S.film açıkken sinematik, kamera ve dokununca geçme
                    boss ölünce olumBasla(...) parçalanma sinematiğini açar (bkz. parcalanma.js)
     whole          dalgalı görev: 'Görevi bitir' düğmesi çıkmaz, sonuna kadar oynanır
     kart           bu görevde tanıtılan karakterler (bkz. kartlar.js), ilk kn tanesi (yoksa boss dışında hepsi) başta gösterilir;  onAlly(a, d) dost hasar alınca;  over dostlar artık hasar almaz
     iz()           okla gösterilecek yer ya da null
     huntMen askerleri okla göster
     dam(x, z) bombanın üstünde patladığı çatının yüksekliği
     bombaKac(x, z, R)   Orta ve Zor'da düşen bombadan kaçacak araçlar (bkz. zeka.js)
     savun          korunan şey; oyuncunun yanlış atışı ona da işler: { q durum, kim, max, can(), pals?, bina?(p, R, d, yer, kal) }
     carp(a, b, d, R), ek(), vurEk(o, d), isin(a, b, d), emp(p, R)   hedef listesinde olmayan küçük düşmanlar (dron sürüsü)
     cevre(p, R, d, yer) oyuncunun ateşi çevreye değince (bkz. savas.js)
     engel(x, y, z) arazi dışında kaya içi mi: görüşü, mermiyi ve füzeyi keser
     kare(dt) kameradan sonra, ayna() çizimden sonra (dikiz aynası)
     kor(o) düşman o oyuncuyu göremiyorsa true (gece)
     rough askerler arazide yürür, minBlast, foeMis, aaDmg, manTurn(m) */
const MIS = {};
let mission = null; /* oynanan görev; menüde ve diğer modlarda null */
const setMission = q => {
  if (mission) mission.clear();
  olumSil();
  mission = q;
  setWorld((q && q.world) || null);
};
/* kademeli oyunda sıradaki görev için öncekini geçmek gerekir (bkz. durum.js yeniK) */
/* görevi geçince açılan silah: sıradaki göreve yarayacak olan */
const ODS = {
  egitim: 'roket',
  us: 'radar',
  m1: 'suru',
  durak: 'zirh',
  akrep: 'salkim',
  m2: 'gemi',
  koruma: 'delici',
  m3: 'sarap',
  kiyi: 'mega',
  balina: 'seyir',
  kanyon: 'emp',
  gece: 'napalm',
  col: 'mayin',
  kale: 'lazer',
  sis: 'zincir',
};
const silah = id => FUZ.find(f => f.id === id) || BOMBS.find(b => b.id === id);
const silahAc = k => {
  const w = ODS[k] && silah(ODS[k]);
  if (!w || own.has(w.id)) return null;
  own.add(w.id);
  /* ikinci yuva boşsa füze hemen takılır */
  if (FUZ.includes(w) && !slots[1]) equip(1, w);
  return w;
};
const silahYet = () => done.forEach(k => silahAc(k));
const silahYer = id => {
  const k = Object.keys(ODS).find(q => ODS[q] === id);
  return k ? `Görev ${mNo(k)} ödülü` : '';
};
/* görevin sırası ve Türkçe ekleri: Görev 2'ye geç, Görev 2'den yıldız al */
const mNo = k => Object.keys(MIS).indexOf(k) + 1,
  EKE = ['a', 'e', 'ye', 'e', 'e', 'e', 'ya', 'ye', 'e', 'a'],
  EKD = ['dan', 'den', 'den', 'ten', 'ten', 'ten', 'dan', 'den', 'den', 'dan'],
  ekE = n => `Görev ${n}'${n === 20 ? 'ye' : EKE[n % 10]}`,
  ekD = n => `Görev ${n}'${n === 20 ? 'den' : EKD[n % 10]}`;
const nextM = k => {
    const l = Object.keys(MIS);
    return l[l.indexOf(k) + 1];
  },
  openM = k => {
    const l = Object.keys(MIS),
      i = l.indexOf(k);
    return !yeniK || i < 1 || bestStars(l[i - 1]) >= passOf(l[i - 1]);
  };
const pay = () => {
  S.odS = null;
  if (S.paid || S.kind === 'free') return 0;
  S.paid = true;
  let g = S.score * 10;
  if (isM()) {
    const k = S.kind,
      b = bestStars(k),
      Q = MIS[k];
    S.won = S.stars >= passOf(k);
    /* puan altını görevin ödülünü geçmez: sonsuz çıkan düşmanlarla altın kasılmasın */
    g = Math.min(g, Q.first);
    if (S.won) {
      g += done.has(k) ? Q.again : Q.first;
      done.add(k);
      S.odS = silahAc(k);
    }
    if (S.stars === maxOf(k) && b < maxOf(k)) g += Q.third;
    if (S.stars > b) store.set('st-' + k, S.stars);
    /* görevin geçildiği en yüksek zorluk */
    if (S.won && ZO > (+store.get('zr-' + k) || 0)) store.set('zr-' + k, ZO);
  }
  g = Math.round(g * Z.alt);
  gold += g;
  save();
  return g;
};
/* yıldızlar: her ana hedef 1, tüm düşmanlar bitince 1 daha */
const maxOf = k => (MIS[k] && MIS[k].max) || 3,
  passOf = k => (MIS[k] && MIS[k].pass) || 2;
const starMsg = n => {
  if (mission && mission.starTxt) return mission.starTxt(n);
  if (n === 3) return '3 yıldız! Bölüm tamamen temizlendi';
  if (n < 2) return '1 yıldız! Can yenilendi';
  const main = tgs.some(o => o.main && alive(o));
  return '2 yıldız! 3. yıldız için kalan ' + (main ? mission.mainAcc + ' vur' : mission.rest || 'düşmanları yen');
};
const starStep = dt => {
  if (S.dead) return;
  const max = maxOf(S.kind),
    n = mission.count ? mission.count() : tgs.filter(o => o.main && !alive(o)).length + (enemyLeft() ? 0 : 1);
  if (n > S.stars) {
    S.stars = n;
    S.hp = Math.min(J.hp, S.hp + J.hp * 0.35);
    misFill();
    S.bm = bombMax();
    S.fla = 3;
    [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.35, 0.25 + i * 0.11));
    setTimeout(
      () => {
        if (S.mode === 'fly' && !S.dead && mission) say(starMsg(n), 3.2);
      },
      n === max ? 300 : 1500,
    );
  }
  if (S.stars === max) {
    if (!S.wait) S.wait = 6;
    else if ((S.wait -= dt) <= 0) end();
  }
};
const enemyLeft = () => (mission ? mission.left() : 0);
const troops = () => foes.filter(alive).length + men.filter(m => m.st !== 'dead').length;
const mainGoal = ad => `${ad} ${tgs.filter(o => o.main && alive(o)).length}, düşman ${enemyLeft()}`;
const troopResult = () => `${S.men} asker, ${S.kills} helikopter, ${S.hits} hedef vurdun.`;
/* nükleer ana hedefin patlaması ve uyarısı */
const nukeMain = (o, k, Ad, ad) => {
  nuke(o.p, k);
  const n = tgs.filter(q => q.main && alive(q)).length;
  say(n ? Ad + ' patladı! Uzaklaş' : 'Son ' + ad + ' da patladı! Kaç!'.replace('l da', 'l de'), 2.6);
};
/* dalgalar: M.w oynanan, M.won biten, M.brk ara. next(w) yeni dalgayı kurar */
const waveStep = (M, n, dt, left, next) => {
  if (!M.w) return;
  if (!left && !M.brk) {
    M.won = M.w;
    M.brk = M.w < n ? 5 : 1e9;
    if (M.w < n) {
      S.hp = Math.min(J.hp, S.hp + J.hp * 0.3);
      misFill();
      S.bm = bombMax();
      S.fla = 3;
      say(`${M.w}. dalga temizlendi`, 2);
      [523, 659, 784].forEach((f, i) => tone(f, 0.25, i * 0.1));
    }
  } else if (M.brk && M.w < n && (M.brk -= dt) <= 0) {
    M.brk = 0;
    M.w++;
    next(M.w);
    for (let q = 0; q < 4; q++) tone(q % 2 ? 520 : 700, 0.3, q * 0.3, 'square', 0.05);
  }
};
/* görev kaybedildi ya da tam yıldız olmadan bitti: t sn sonra bitiş ekranı */
const endSoon = (M, dt, t) => {
  if (M.end === undefined) M.end = t;
  else if ((M.end -= dt) <= 0 && S.mode === 'fly') end();
};
