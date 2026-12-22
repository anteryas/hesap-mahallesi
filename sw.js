// SURUM ve DOSYALAR satırlarını elle değiştirme: `npm run surum` yazar, testler denetler.
const SURUM = '86fadc9f0092';
const DOSYALAR = ["assets/font/baloo-2-latin-ext-wght-normal.woff2","assets/font/baloo-2-latin-wght-normal.woff2","assets/ikon/apple-180.png","assets/ikon/ikon-192.png","assets/ikon/ikon-512.png","assets/ikon/maske-512.png","assets/img/bakkal.webp","assets/img/bank.webp","assets/img/firin.webp","assets/img/kedi.webp","assets/img/kusevi.webp","assets/img/lamba.webp","assets/img/manav.webp","assets/img/pastane.webp","assets/img/saat.webp","assets/img/saksi.webp","assets/img/simitci.webp","assets/img/ucurtma.webp","css/stil.css","./","js/app.js","js/depo.js","js/ekran/alt-alta.js","js/ekran/birlikte.js","js/ekran/bolme-ekran.js","js/ekran/buyukler.js","js/ekran/canli.js","js/ekran/carpma-ekran.js","js/ekran/dukkan.js","js/ekran/gor.js","js/ekran/kagit.js","js/ekran/kart.js","js/ekran/kendin.js","js/ekran/mahalle.js","js/ekran/meydan.js","js/ekran/ortak.js","js/ekran/saat-cizim.js","js/ekran/saat-ekran.js","js/ekran/secici.js","js/ekran/sor.js","js/ekran/soru-turu.js","js/ekran/tahta.js","js/ekran/tema.js","js/ekran/yerler.js","js/hayvanlar.js","js/konular/bolme.js","js/konular/carpma-alt.js","js/konular/carpma.js","js/konular/cikarma.js","js/konular/etiket.js","js/konular/islem.js","js/konular/metin.js","js/konular/saat.js","js/konular/toplama.js","js/motor/ilerleme.js","js/motor/liste.js","js/motor/meydan.js","js/motor/rastgele.js","js/motor/tarih.js","js/motor/tur.js","js/ses.js","manifest.webmanifest"];
const ONEK = 'hesap-mahallesi-';
const ONBELLEK = ONEK + SURUM;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(ONBELLEK).then((c) => c.addAll(DOSYALAR.map((d) => new Request(d, { cache: 'reload' })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const ad of await caches.keys()) if (ad.startsWith(ONEK) && ad !== ONBELLEK) await caches.delete(ad);
    await self.clients.claim();
  })());
});

// Yeni sürüm kendiliğinden araya girmez; sayfa mahalle ekranındayken izin verir.
self.addEventListener('message', (e) => {
  if (e.data === 'gec') self.skipWaiting();
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(ONBELLEK);
    const kapsam = new URL(self.registration.scope).pathname;
    const yol = new URL(e.request.url).pathname;
    const istek = yol === kapsam || yol === `${kapsam}index.html` ? './' : e.request;
    return (await c.match(istek, { ignoreSearch: true })) ?? fetch(e.request);
  })());
});
