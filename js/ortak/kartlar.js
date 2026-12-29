/* Karakter kartları: yeni bir düşman ya da dost ilk çıktığında resmi, canı ve hasarıyla tanıtılır. */
/* her kart: n ad, hp, hs hasar (en güçlü vuruşu), s özellik, t ipucu, g resim parçaları, dost */
const gemi = (t, hs, s, tip) => ({ n: TY[t].n, hp: TY[t].hp, hs, s, t: tip, g: () => shipMesh(t).m });
const bina = (t, hs, s, tip) => ({ n: TY[t].n, hp: TY[t].hp, hs, s, t: tip, g: () => new T.Mesh(TY[t].g, matF) });
const arac = (t, hs, s, tip) => ({
  ...bina(t, hs, s, tip),
  g: () => {
    const m = new T.Mesh(TY[t].g, matF),
      u = new T.Mesh(TY[t].tg, matF);
    u.position.y = TY[t].ty;
    u.rotation.y = 0.35;
    m.add(u);
    return m;
  },
});
const adam = (G, o) => ({
  ...o,
  g: () => {
    const m = new T.Mesh(G, o.dost ? palM : matF);
    for (const s of [-1, 1]) {
      const l = new T.Mesh(legG, matF);
      l.position.set(s * 0.14, 0.97, 0);
      l.rotation.x = s * 0.3;
      m.add(l);
    }
    return m;
  },
});
const pervane = G => {
  const m = new T.Mesh(G, phong),
    r = new T.Mesh(rotorG, matV);
  r.position.y = 2.75;
  r.rotation.y = 0.5;
  m.add(r);
  return m;
};
const KART = {
  aa: bina('aa', 3, 'Yakına gelince seri ateş açar', 'Uzaktan füzeyle ya da alçaktan vur'),
  sam: bina('sam', 22, 'Uçağını takip eden güdümlü füze atar', 'Füze uyarısı çıkınca tuzak at'),
  asker: adam(manA, {
    n: 'Tüfekli asker',
    hp: 1,
    hs: 1,
    s: 'Kalabalık gezer, koşarak yer değiştirir',
    t: 'Makineli tüfekle tara ya da bomba at',
  }),
  roketci: adam(manB, {
    n: 'Roketli asker',
    hp: 1,
    hs: 10,
    s: 'Omzundan roket atar, güdümsüzdür',
    t: 'Düz uçma, roketi yana kaçarak boşa çıkar',
  }),
  ucak: {
    n: 'Savaş uçağı',
    hp: 64,
    hs: 3,
    s: 'Arkana geçip makineliyle ateş eder',
    t: 'Keskin dönüp peşine düş',
    g: () => new T.Mesh(foeG, phong),
  },
  heli: {
    n: 'Savaş helikopteri',
    hp: 130,
    hs: 22,
    s: 'Çevrende dolanır, ateş eder ve füze atar',
    t: 'Yavaştır, hızlı geçip vur',
    b: 1.4,
    g: () => pervane(heliG),
  },
  santral: bina('plant', 0, 'Ana hedef. Vurulunca dev patlama yapar', 'Vurduktan sonra hemen uzaklaş'),
  zirhli: arac('zirhli', 4, 'Hem makineli tüfeği var hem asker taşır', 'Askerler inmeden vur'),
  tank: arac('tank', 6, 'Kalın zırhlı, uzaktan ateş eder', 'Zırh delici füze ya da bomba kullan'),
  tir: { ...bina('truck', 0, 'Nükleer başlık taşır, yıldız hedefidir', 'Yakından vurma, patlaması seni de alır') },
  zirhheli: {
    n: 'Ağır helikopter',
    hp: 340,
    hs: 28,
    s: 'Konvoyu korur, sık sık füze atar',
    t: 'Tuzağını buna sakla',
    b: 1.4,
    g: () => pervane(gunshipG),
  },
  krad: arac(
    'krad',
    0,
    'Yüksekten uçarsan seni görür, füze ve uçak çağırır',
    'Alçaktan yaklaş, son anda yüksel ve vur',
  ),
  mag: arac('mag', 5, 'Kayanın içinden çift namluyla ateş eder', 'Yalnız önünü görür, tam karşıdan ya da üstten vur'),
  ksam: bina('ksam', 22, 'Kanyonun tepesinde bekler, yükselene füze atar', 'Alçakta kalırsan ateş edemez'),
  fab: bina('fab', 0, 'Kanyonun sonundaki gizli fabrika. Yıldız hedefidir', 'En güçlü füzeni ve bombanı ona sakla'),
  isil: arac(
    'isil',
    0,
    'Göğü tarar. Işığında kalırsan alarm çalar, herkes seni görür',
    'Işığı kesmek için binaların arkasına geç ya da ışıldağı vur',
  ),
  esan: bina('esan', 0, 'Şehrin elektriği buradan gelir. Yıldız hedefidir', 'Vurunca şehir kararır, ışıldaklar söner'),
  komb: bina('komb', 0, 'Düşmanın karargâhı, çok sağlamdır. Yıldız hedefidir', 'En güçlü füzeni ve bombanı ona sakla'),
  dtank: arac('dtank', 16, 'Kalabalık gelir, durunca üssümüze top atar', 'Sıra halindeyken napalm bırak'),
  tasiyici: arac('tasiyici', 4, 'İçinden 6 asker iner, seri ateş eder', 'Askerler inmeden vur'),
  katyusa: bina('katyusa', 24, 'Uzakta durur, üsse 6 roket birden atar', 'Zırhı zayıftır, önce bunu vur'),
  agir: arac('agir', 34, 'Çift toplu, çok kalın zırhlı', 'Zırh delici füze ya da sığınak delici kullan'),
  kale: {
    n: TY.kale.n,
    hp: TY.kale.hp,
    hs: 48,
    s: 'Paletli dev kale. Üç topu ve füzesi var, üsse doğru yürür',
    t: 'Menzile girmeden durdur, her şeyini ona sakla',
    g: () => kaleM(),
  },
  dosttank: {
    dost: 1,
    n: 'Bizim tanklar',
    hp: 420,
    hs: 24,
    s: 'Mavi tanklar. Üssün önünde düşman tanklarını vurur',
    t: 'Her dalgada takviye gelir, onları yalnız bırakma',
    g: () => {
      const m = new T.Mesh(tankG, palM),
        u = new T.Mesh(tankT, palM);
      u.position.y = 3;
      u.rotation.y = 0.35;
      m.add(u);
      return m;
    },
  },
  havakale: {
    n: 'Hava kalesi',
    hp: HKT.hp,
    hs: 9,
    s: 'Dev bombardıman uçağı. Üç tareti var, şehre ulaşırsa bomba yağdırır',
    t: 'Kanattaki motorları vur, hem yavaşlar hem çok hasar alır',
    g: () => hkModel(),
  },
  anakale: {
    n: 'Ana kale',
    hp: HKT.ana,
    hs: 32,
    s: 'Filonun en büyüğü. Beş tareti var, füze atar ve jet kaldırır',
    t: 'Önce taretlerini sustur, sonra motorlarına çalış',
    g: () => hkModel(true),
  },
  boat: gemi('boat', 3, 'Küçük ve çok hızlı, seri ateş eder', 'Makineli tüfek yeter'),
  torp: gemi('torp', 110, 'Dost gemilere torpido bırakır', 'Sarı torpidoyu suda vurup patlatabilirsin'),
  kami: gemi('kami', 190, 'Patlayıcı yüklü, dost gemiye çarpar', 'Önce bunu vur, canı azdır'),
  frig: gemi('frig', 5, 'Hızlı savaş gemisi, topu iki tarafa da döner', 'İki füze ya da bir bomba batırır'),
  dest: gemi('dest', 26, 'Topu var ve güdümlü füze atar', 'Yaklaşırken tuzağın hazır olsun'),
  rok: gemi('rok', 26, 'Art arda 8 roket fırlatır', 'Roketler çıkınca yön değiştir'),
  cru: gemi('cru', 26, 'İki dev topu, füzesi ve kalın zırhı var', 'Gemisavar füze ya da büyük bomba kullan'),
  helg: gemi('helg', 3, 'Güvertesinden helikopter kaldırır', 'Batırırsan yeni helikopter gelmez'),
  carrier: gemi('carrier', 3, 'Dev gemi, sürekli savaş uçağı kaldırır', 'Batırırsan yeni uçak gelmez'),
  cmd: gemi('cmd', 26, 'Komutanlar içinde. Yıldız hedefidir', 'Çevresindeki gemilere dikkat et'),
  cik: gemi('cik', 0, 'Kıyıya 7 asker indirir', 'Kıyıya varmadan batır'),
  lst: gemi('lst', 5, 'Kıyıya 12 asker ve 2 tank indirir', 'Kapısı açılmadan batır'),
  ctank: arac('ctank', 18, 'Kıyıya çıkıp üssümüze top atar', 'Kumsalda yakala, siperlere ulaşmasın'),
  bombaci: {
    n: 'Bombardıman uçağı',
    hp: 190,
    hs: 26,
    s: 'Üssün üstünden geçip 5 bomba bırakır',
    t: 'Yavaştır, arkasından yaklaş',
    g: () => new T.Mesh(bombaciG, phong),
  },
  yolcu: {
    dost: 1,
    n: 'Yolcu gemisi',
    hp: 2600,
    hs: 0,
    s: 'Silahsız sivil gemi. Batarsa görev biter',
    t: 'Yanından uzaklaşma, dalga arasında biraz tamir olur',
    g: () => new T.Mesh(lineG, matF),
  },
  top: {
    dost: 1,
    n: 'Kıyı topu',
    hp: 380,
    hs: 18,
    s: 'Düşman gemilerine kendi ateş eder',
    t: 'Çevresini koru, dördü birden çok iş görür',
    g: () => {
      const m = new T.Mesh(kumT, matF),
        u = new T.Mesh(kumG, matF);
      u.position.y = 5.4;
      u.rotation.y = 0.35;
      m.add(u);
      return m;
    },
  },
  dostasker: adam(manA, {
    dost: 1,
    n: 'Bizim askerler',
    hp: 1,
    hs: 1,
    s: 'Mavi üniformalı. Siperden kumsalı tutarlar',
    t: 'Kumsala bomba atarken onlara dikkat et',
  }),
  akrep: {
    boss: 1,
    n: 'Kara Akrep',
    hp: 3500,
    hs: 32,
    s: 'Dev helikopter. Dört silahı ve motorları var',
    t: 'Sırayla: silahlar, motorlar, gövde',
    g: () => new T.Mesh(akrepG, phong),
  },
  yavru: bina('yavru', 5, "Çelik Dev'in küçüğü. Sürüyle yürür, ateş eder", 'Yakındakinden başla, tek füze yeter'),
  fcek: {
    ...bina('fcek', 0, 'Robot fabrikasının kalbi. Bütün üretimi besler', 'Patlaması büyük olur, vurunca uzaklaş'),
    g: () => new T.Mesh(TY.fcek.g, matF).add(new T.Mesh(TY.fcek.is, parlak)),
  },
  celikdev: {
    boss: 1,
    n: 'Çelik Dev',
    hp: DEVC.bacak * 4 + DEVC.cek,
    hs: 34,
    s: 'Dört ayaklı dev yürüyen makine. İçinde insan pilot var',
    t: 'Önce dört bacağını kır, sonra göğsündeki çekirdeği vur',
    g: () => devKart(),
  },
  kizilgoz: {
    boss: 1,
    n: 'Kızıl Göz',
    hp: GOZC.goz + GOZC.silah * 4,
    hs: 46,
    s: 'Sisin içinde yaşıyor. İçinde kimse yok…',
    t: 'Işından yana kır. Ateşten sonra gözü açık kalır, o an vur',
    g: () => gozKart(),
  },
  orum: {
    n: 'Robot örümcek',
    hp: 38,
    hs: 5,
    s: 'Binalara tırmanıp şehri kemirir. Sana sadece çok alçalırsan ateş eder',
    t: 'Duvardakini makineliyle vur, ıskalarsan bina da hasar alır',
    g: orKart,
  },
  tarama: {
    n: 'Taramalı robot',
    hp: 70,
    hs: 4,
    s: 'Uçan robot asker. Sağ kolu makineli, önüne geçip tarar',
    t: 'Karşında durduğu an ateş et',
    g: () => ucMesh(taraG),
  },
  roktrob: {
    n: 'Roketçi robot',
    hp: 115,
    hs: 26,
    s: 'Uçan robot asker. Sağ kolu roketatar, uzaktan güdümlü roket atar',
    t: 'Roketi gelince tuzak at, sonra üstüne git',
    g: () => ucMesh(roktG),
  },
  muhafiz: {
    n: 'Muhafız dron',
    hp: 42,
    hs: 4,
    s: 'Kalenin çevresinde döner, füzenin önüne atlar',
    t: 'Önce dronları topla düşür, sonra kaleye füze at',
    g: () => {
      const m = new T.Mesh(baDrG, matF);
      m.scale.setScalar(1.7);
      return m;
    },
  },
  yurudev: {
    n: 'Yürüyen dev',
    hp: 460,
    hs: 30,
    s: 'Bina boyunda robot. Cepheye varınca yumruğuyla askerlerimizi ezer',
    t: 'Gövdesine füze at, yanından geçerken çarpma',
    g: () => svDevM(1),
  },
  kral: {
    boss: 1,
    n: 'Kral',
    hp: 3500,
    hs: 60,
    s: 'Robotların efendisi. Göğsündeki beş çekirdekten güç alır',
    t: 'Parlayan çekirdeği vur, sönünce o gücü biter',
    g: () => {
      const k = kralKur();
      scene.remove(k.g);
      k.g.visible = true;
      return k.g;
    },
  },
  demirasker: {
    n: 'Demir asker',
    hp: 78,
    hs: 5,
    s: "Düşmanın, Kızıl Göz'ün parçasından yaptığı yamalı robot",
    t: 'Karşına geçince nişan al, füzesine tuzak at',
    g: () => ucMesh(baAskG),
  },
  demiryumruk: {
    boss: 1,
    n: 'Demir Yumruk',
    hp: BAC.kab * 3 + BAC.kalp,
    hs: 30,
    s: "Sağ kolu Kızıl Göz'den koptu, düşman onu bu robota taktı",
    t: 'Önce 3 güç kutusu, sonra göğsündeki kalp. Kolu ateşten sonra ısınır, o an yüklen',
    g: () => {
      const R = dyKur();
      R.p.y = 0;
      dyPoz(R, 0);
      return R.m;
    },
  },
  solucan: {
    boss: 1,
    n: 'Çöl Solucanı',
    hp: SOC.can,
    hs: 42,
    s: 'Üsleri yutan 1 kilometrelik robot. Kumun altından fırlar, içine çeker',
    t: 'Zırhı dışarıdan delinmiyor. Onu yenmenin başka bir yolu olmalı',
    g: () => {
      const m = solKafa();
      solAgiz(m, 0.6);
      return m;
    },
  },
  ictaret: {
    n: 'İç taret',
    hp: 70,
    hs: 5,
    s: 'Solucanın iç duvarlarına takılı çift namlulu taret',
    t: 'Yerinden kıpırdayamaz, uzaktan vur',
    g: () => new T.Mesh(siTarG, matF),
  },
  solkalp: {
    boss: 1,
    n: 'Solucanın kalbi',
    hp: SOC.pompa * 4 + SOC.kalp,
    hs: 20,
    s: 'Robotlar korur, şok dalgası yayar',
    t: 'Önce 4 kan pompasını patlat. Şok halkası gelince alçal ya da yüksel',
    g: kalpMesh,
  },
  dron: {
    n: 'Sürü dronu',
    hp: 15,
    hs: 6,
    s: 'Yüzlercesi tek canlı gibi uçar. Yumruk, yay ve duvar olup saldırır',
    t: 'Patlayan füzeler ve türbinler onları toplu düşürür',
    g: () => {
      const g = new T.Group();
      g.add(new T.Mesh(drG, matF), new T.Mesh(drGoz, new T.MeshBasicMaterial({ color: KOR })));
      return g;
    },
  },
  beyindron: {
    n: 'Beyin dron',
    hp: SUC.beyin,
    hs: 0,
    s: 'Sürüyü yönetir, dronların arkasına saklanır',
    t: 'Sürüyü incelt, açılınca vur. Ölünce bütün sürü düşer',
    g: beyMesh,
  },
  kovan: {
    boss: 1,
    n: 'Kovan',
    hp: SUC.kapi * 4 + SUC.kalp,
    hs: 60,
    s: 'Durmadan dron basan uçan fabrika. Dronlar önünde kalkan olur',
    t: 'Sürü sana saldırırken 4 kapıyı patlat, sonra alttaki kalbi vur',
    g: kovMesh,
  },
  orumcekana: {
    boss: 1,
    n: 'Örümcek Ana',
    hp: ORC.kese * 4 + ORC.ana,
    hs: 24,
    s: 'Bastığı binayı ezer, sırtındaki keselerden yavru saçar',
    t: 'Önce 4 keseyi, sonra gövdesini vur',
    g: () => {
      const A = anaKur(0, 0, 60);
      scene.remove(A.R);
      for (const l of A.l) l.f.y = 0;
      anaPoz(A, 0);
      return A.R;
    },
  },
  ufo: {
    boss: 1,
    n: 'UFO',
    hp: ORC.ufo,
    hs: 95,
    s: 'İnsansız savaş makinesi. Ok gibi yön değiştirir, lazer atar',
    t: 'Işından yana kır. Ateşten sonra zırh plakaları açılır, o an vur',
    g: ufoMesh,
  },
  balina: {
    boss: 1,
    n: 'Demir Balina',
    hp: 4340,
    hs: 32,
    s: 'Dev denizaltı. Suya dalar, alttan füze atar',
    t: 'Sırayla: 4 top, 2 rampa, gövde',
    g: () => new T.Mesh(balinaG, phong),
  },
};
/* Resim: model ayrı sahnede bir kez çizilir */
const kartS = new T.Scene(),
  kartC = new T.PerspectiveCamera(24, 1, 0.1, 6000),
  kartR = {};
kartS.add(new T.HemisphereLight(0xe8f4ff, 0x9a7b5c, 0.8));
const kartL = new T.DirectionalLight(0xfff0d0, 0.9);
kartL.position.set(-0.5, 0.9, -0.7);
kartS.add(kartL);
const kartResim = id => modelResim(id, KART[id].g, KART[id].b);
const modelResim = (id, kur, b) => {
  if (kartR[id]) return kartR[id];
  const N = 640,
    m = kur(),
    c = document.createElement('canvas'),
    rt = new T.WebGLRenderTarget(N, N),
    px = new Uint8Array(N * N * 4),
    bx = new T.Box3().setFromObject(m),
    o = bx.getCenter(new T.Vector3()),
    d = new T.Vector3(0.75, 0.42, -0.9).normalize();
  kartS.add(m);
  /* kutunun sekiz köşesi de kareye sığsın */
  let D = bx.getSize(new T.Vector3()).length() * 0.6;
  for (let k = 0; k < 40; k++) {
    kartC.position.copy(o).addScaledVector(d, D);
    kartC.lookAt(o);
    kartC.updateMatrixWorld();
    let w = 0;
    for (let q = 0; q < 8; q++) {
      const v = new T.Vector3(q & 1 ? bx.min.x : bx.max.x, q & 2 ? bx.min.y : bx.max.y, q & 4 ? bx.min.z : bx.max.z);
      const near = v.clone().sub(kartC.position).dot(d) > -1;
      v.project(kartC);
      w = Math.max(w, near ? 9 : Math.max(Math.abs(v.x), Math.abs(v.y)));
    }
    if (w < 0.95) break;
    D *= 1.09;
  }
  if (b) D /= b;
  kartC.position.copy(o).addScaledVector(d, D);
  const a = ren.getClearAlpha(),
    k = ren.getClearColor(new T.Color());
  ren.setClearColor(0, 0);
  ren.setRenderTarget(rt);
  ren.clear();
  ren.render(kartS, kartC);
  ren.readRenderTargetPixels(rt, 0, 0, N, N, px);
  ren.setRenderTarget(null);
  ren.setClearColor(k, a);
  rt.dispose();
  kartS.remove(m);
  /* satırlar ters gelir; yarıya küçültünce kenarlar yumuşar */
  const h = document.createElement('canvas'),
    I = new ImageData(N, N);
  for (let y = 0; y < N; y++) I.data.set(px.subarray((N - 1 - y) * N * 4, (N - y) * N * 4), y * N * 4);
  h.width = h.height = N;
  h.getContext('2d').putImageData(I, 0, 0);
  c.width = c.height = N / 2;
  c.getContext('2d').drawImage(h, 0, 0, N / 2, N / 2);
  return (kartR[id] = c);
};
const gorulen = new Set((store.get('gor') || '').split(',').filter(Boolean));
let kartL0 = [],
  kartI = 0;
const kartCiz = () => {
  const id = kartL0[kartI],
    q = KART[id],
    son = kartI === kartL0.length - 1,
    bar = (n, v, m, t) =>
      `<dt>${n}</dt><dd style="width:auto"><i><i style="width:${v ? clamp(Math.sqrt(v / m), 0.04, 1) * 100 : 0}%"></i></i></dd><dd>${t}</dd>`;
  $('kart').innerHTML =
    `<div><section><em class="${q.dost ? 'dost' : ''}">${q.boss ? 'BOSS' : S.mode !== 'fly' ? (q.dost ? 'Dost' : 'Düşman') : q.dost ? 'Yeni dost' : 'Yeni düşman'}${kartL0.length > 1 ? ` ${kartI + 1}/${kartL0.length}` : ''}</em><h3>${q.n}</h3><dl>${bar('Can', q.hp, 2600, fmt(q.hp))}${bar('Hasar', q.hs, 190, q.hs || 'Yok')}</dl><p><b>Özellik:</b> ${q.s}</p><p><b>İpucu:</b> ${q.t}</p><div class="kb"><button id="kDev">${S.mode !== 'fly' ? 'Kapat' : son ? 'Tamam' : 'Sıradaki'}</button>${son ? '' : '<button id="kGec" class="g">Hepsini geç</button>'}</div></section></div>`;
  $('kart').firstChild.prepend(kartResim(id));
  $('kDev').onclick = () => (son ? kartKapat() : (kartI++, kartCiz()));
  if (!son) $('kGec').onclick = kartKapat;
};
const kartKapat = () => {
  $('kart').hidden = true;
  if (S.mode === 'fly') paused = false;
};
const kartAc = l => {
  kartL0 = l;
  kartI = 0;
  $('kart').hidden = false;
  kartCiz();
};
/* görülmemiş olanları göster; oyun kart açıkken durur */
const kartGoster = l => {
  const y = [...new Set(l)].filter(id => KART[id] && !gorulen.has(id));
  if (!y.length || S.mode !== 'fly' || paused || S.dead) return;
  y.forEach(id => gorulen.add(id));
  store.set('gor', [...gorulen].join(','));
  stick.id = null;
  stick.x = stick.y = 0;
  firing = false;
  lazBirak();
  for (const q in keys) keys[q] = 0;
  paused = true;
  hush();
  kartAc(y);
};
/* Ansiklopedi: görülen karakterler açık, diğerleri kilitli; kilitlide çıktığı ilk görev yazar */
const ansCiz = () => {
  const l = Object.keys(KART),
    ac = l.filter(id => gorulen.has(id)),
    nerede = id => Object.keys(MIS).find(k => (MIS[k].kart || []).includes(id));
  $('shT').textContent = `Ansiklopedi ${ac.length}/${l.length}`;
  $('cards').innerHTML = l
    .map(id =>
      gorulen.has(id)
        ? `<button class="c" data-a="${id}"><canvas width="320" height="320"></canvas><b>${KART[id].n}</b></button>`
        : `<div class="c kl"><svg class="i" viewBox="0 0 24 24"><path d="M5 11h14v10H5zM8 11V7a4 4 0 018 0v4"/></svg><b>???</b><span>${mNo(nerede(id))}. görevde çıkar</span></div>`,
    )
    .join('');
  document.querySelectorAll('[data-a]').forEach((e, i) => {
    e.onclick = () => {
      audio();
      kartAc([e.dataset.a]);
    };
    /* resimler sırayla çizilir ki sayfa takılmadan açılsın */
    setTimeout(
      () => e.isConnected && e.firstChild.getContext('2d').drawImage(kartResim(e.dataset.a), 0, 0),
      30 + i * 40,
    );
  });
};
