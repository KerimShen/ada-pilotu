/* Oyun durumu: altın, kilitler, bombalar, S nesnesi ve küçük hesaplar. */
/* Altın, uçak ve bomba kilitleri: bu tarayıcıda saklanır */
const starRow = (n, max = 3) =>
  `<span class="stars" role="img" aria-label="${n} yıldız">${Array.from(
    { length: max },
    (_, i) =>
      `<svg viewBox="0 0 24 24" class="${i < n ? 'f' : ''}"><path d="M12 2l3 6.600 7.200.8-5.400 4.900 1.500 7.100L12 17.800 5.700 21.400l1.500-7.100L1.800 9.400 9 8.600z"/></svg>`,
  ).join('')}</span>`;
const START_GOLD = 50000,
  fmt = n => Math.round(n).toLocaleString('tr-TR');
/* yeniK: 1 = kademeli oyun: görevler sırayla, silahlar görev geçtikçe açılır (altınla yalnız uçak alınır).
   Bu düzenden önce başlamış kayıtlarda her görev açık kalır, eksik silah altınla da alınabilir. */
let yeniK = store.get('gold') === null || store.get('yeni') === '1';
if (yeniK) store.set('yeni', 1);
const HEP = ['sahin', 'kirmizi', 'std'];
let gold = store.get('gold') === null ? START_GOLD : Math.max(0, +store.get('gold') || 0),
  own = new Set((store.get('own') || '').split(',').filter(Boolean).concat(HEP)),
  done = new Set((store.get('done') || '').split(',').filter(Boolean));
const save = () => {
  store.set('gold', Math.round(gold));
  store.set('own', [...own].join(','));
  store.set('done', [...done].join(','));
  store.set('sev', [...own].map(id => id + '-' + (sev[id] || 1)).join(','));
};
/* seviyeler (seviye.js): 'kartal-3,roket-2'. Seviyelerden önceki kayıtta eldekiler 4 olur, yani güçleri aynı kalır */
const SEV_M = 5;
const sevOku = (s, eski) => {
  const r = {};
  if (s)
    for (const x of s.split(',')) {
      const [id, n] = x.split('-');
      if (id) r[id] = clamp(Math.round(+n) || 1, 1, SEV_M);
    }
  else if (eski) for (const id of own) r[id] = 4;
  return r;
};
let sev = sevOku(store.get('sev'), store.get('gold') !== null);
if (!store.get('sev')) save();
const BOMBS = [
  {
    id: 'std',
    cost: 0,
    n: 'Standart bomba',
    d: 'Her hedefe uygun, bol bol taşınır.',
    c: 10,
    rel: 2.6,
    dmg: 170,
    R: 42,
    k: 1.9,
  },
  {
    id: 'salkim',
    cost: 25000,
    n: 'Salkım bombası',
    d: 'Havada açılır, 14 küçük bomba saçar. Askerlere ve uçaksavarlara karşı.',
    c: 8,
    rel: 3.4,
    dmg: 55,
    R: 20,
    k: 0.9,
    split: 14,
  },
  {
    id: 'delici',
    cost: 50000,
    n: 'Sığınak delici',
    d: 'Tek hedefe çok ağır hasar. Santrallere ve sığınaklara karşı.',
    c: 6,
    rel: 4.5,
    dmg: 520,
    R: 26,
    k: 1.8,
  },
  {
    id: 'napalm',
    cost: 70000,
    n: 'Napalm',
    d: 'Uçuş yönünde uzun bir ateş şeridi bırakır, 7 saniye yanar. Sıra halindeki tanklara ve askerlere karşı.',
    c: 7,
    rel: 4,
    dmg: 90,
    R: 30,
    k: 1.6,
    yak: 5,
  },
  {
    id: 'mayin',
    cost: 90000,
    n: 'Paraşütlü mayın',
    d: 'Paraşütle havada süzülür, yaklaşan uçak, helikopter ya da tankta patlar. Peşindekilere bırak.',
    c: 6,
    rel: 4.5,
    dmg: 230,
    R: 48,
    k: 2,
    asili: true,
    s: 1.4,
  },
  {
    id: 'mega',
    cost: 120000,
    n: 'Mega bomba',
    d: 'Dev patlama. Yüksekten bırak ve uzaklaş, yakınsan sen de hasar alırsın.',
    c: 2,
    rel: 15,
    dmg: 460,
    R: 115,
    k: 2.4,
    mega: true,
    s: 2,
  },
];
let B = BOMBS.find(b => b.id === store.get('bomb') && own.has(b.id)) || BOMBS[0];
const bombMax = () => (J.bomb ? Math.max(1, Math.round(B.c * J.bomb)) : 0);
const bestStars = k => Math.max(+store.get('st-' + k) || 0, done.has(k) ? passOf(k) : 0);
const S = {
  stars: 0,
  sl: 0,
  mis2: 0,
  mr2: 0,
  film: false,
  god: false,
  bm: 0,
  br: 0,
  scope: false,
  won: false,
  paid: false,
  alert: false,
  men: 0,
  mode: 'menu',
  kind: 'air',
  p: new T.Vector3(0, 5.3 + GEAR, 150),
  yaw: 0,
  pit: 0,
  bank: 0,
  v: 0,
  gas: 0,
  fuel: 100,
  hp: 100,
  score: 0,
  combo: 0,
  rings: 0,
  pops: 0,
  land: 0,
  kills: 0,
  hits: 0,
  wave: 0,
  wait: 0,
  ground: true,
  air: 0,
  dead: 0,
  t: 0,
  gt: 0,
  mis: 0,
  mr: 0,
  fla: 3,
  fr: 0,
  lt: 0,
  tg: null,
  shake: 0,
  hurt: 0,
};
/* açık mod bir yıldızlı görev mi */
const isM = () => S.kind in MIS;
const bestKey = () => (S.kind === 'ring' ? 'best' : 'best-' + S.kind);
let route = [],
  bals = [],
  foes = [],
  allies = [] /* korunan dostlar */,
  tgs = [],
  shots = [],
  missiles = [],
  flares = [],
  inv = store.get('inv') === '1',
  mute = store.get('mute') === '1',
  paused = false,
  firing = false;
const war = () => S.kind === 'air' || S.kind === 'base' || isM();
const stick = { x: 0, y: 0, id: null, ox: 0, oy: 0 },
  keys = {};
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z),
  fwd = V(0, 0, -1),
  tmp = V(),
  t2 = V(),
  t3 = V();
const dirOf = (o, out) => {
  const c = Math.cos(o.pit);
  return out.set(-Math.sin(o.yaw) * c, Math.sin(o.pit), -Math.cos(o.yaw) * c);
};
const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
size();
/* dev: büyük yazı */
const say = (t, s = 1.8, dev) => {
  $('msg').className = dev ? 'dev' : '';
  $('msg').textContent = t;
  $('msg').style.opacity = 1;
  clearTimeout(say.t);
  say.t = setTimeout(() => ($('msg').style.opacity = 0), s * 1000);
};
