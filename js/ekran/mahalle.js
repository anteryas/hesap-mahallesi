import { bildir, kedi } from './ortak.js';

const YERLER = [
  { ad: 'Fırın', konu: 'Çarpma', resim: 'firin', yol: '#/firin' },
  { ad: 'Saat kulesi', konu: 'Saat okuma', resim: 'saat', yol: '#/saat' },
  { ad: 'Meydan', konu: 'Günün karışığı', resim: 'simitci' },
  { ad: 'Manav', konu: 'Toplama', resim: 'manav' },
  { ad: 'Bakkal', konu: 'Çıkarma', resim: 'bakkal' },
  { ad: 'Pastane', konu: 'Bölme', resim: 'pastane' },
];

const selam = (saat) =>
  (saat >= 5 && saat < 12 ? 'Günaydın!' : saat >= 12 && saat < 18 ? 'Merhaba!' : 'İyi akşamlar!');

export function mahalle(kok, { kurulum }) {
  kok.innerHTML = `<div class="mahalle">
    <div class="karsila">${kedi()}<p class="balon">${selam(new Date().getHours())} Bugün Fırına mı, Saat kulesine mi gidelim?</p></div>
    <h1>Hesap Mahallesi</h1>
    <div class="cadde">${YERLER.map((y, i) => {
      const ic = `<img src="assets/img/${y.resim}.webp" width="480" height="480" alt=""><b>${y.ad}</b><span>${y.konu}</span>`;
      return y.yol
        ? `<a class="dugme dukkan" href="${y.yol}">${ic}<span class="etiket acik">Açık</span></a>`
        : `<button class="dukkan kapali" data-a="kapali" data-n="${i}">${ic}<span class="etiket">Yakında</span></button>`;
    }).join('')}</div>
    <button class="kur" data-a="kur" ${kurulum.hazir() ? '' : 'hidden'}>Uygulamayı bu cihaza kur</button>
  </div>`;
  return {
    eylem: {
      kapali: (i) => bildir(`${YERLER[i].ad} yakında açılıyor. Şimdilik Fırın'a ya da Saat kulesi'ne uğra.`),
      kur: () => kurulum.sor(),
    },
  };
}
