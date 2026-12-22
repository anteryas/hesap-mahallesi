// Çalışma kâğıdı: A4'e yazdırılır, cevap anahtarı ayrı sayfadadır.
import { soruListesi } from '../motor/liste.js';
import { ilkBuyuk } from '../konular/metin.js';
import { kagitSorusu, kagitTuru, kart } from './kart.js';
import { ust } from './ortak.js';
import { acilir, secici, secildi, secilen } from './secici.js';

export function kagit(kok, { rng }) {
  let adet = 20, liste;
  const kur = () => { liste = soruListesi(secilen().yer.konu, secilen().s, adet, rng); ciz(); };
  const ciz = () => {
    const { yer, s } = secilen();
    const baslik = `${yer.konuAd}: ${s.ad}`;
    kok.innerHTML = `<div class="ic genis">
      <div class="ekranda">${ust('Çalışma kâğıdı', '#/buyukler', 'Büyükler', 'bank')}
      <div class="kart">${secici()}${acilir('adet', 'Soru sayısı', [10, 20, 30].map((n) => [n, n, n === adet]))}
        ${liste.length < adet ? `<p class="ipucu">Bu seviyede birbirinden farklı ${liste.length} soru var.</p>` : ''}
        <button class="ana" data-a="yazdir">Yazdır</button><button class="sari" data-a="karistir">Başka sorular</button></div></div>
      <div class="kagit"><section><header><b>Hesap Mahallesi</b><span>${baslik}</span><span>Tarih: ....................</span></header>
        <ol class="${kagitTuru(liste[0])}">${liste.map((q, i) => `<li><span class="sira">${i + 1}.</span>${kagitSorusu(q)}</li>`).join('')}</ol></section>
      <section class="anahtar"><header><b>Cevap anahtarı</b><span>${baslik}</span></header>
        <ol class="${/saat/.test(kagitTuru(liste[0])) ? 'uzun' : ''}">${liste.map((q, i) => `<li><span class="sira">${i + 1}.</span><span>${ilkBuyuk(kart(q).metin)}</span></li>`).join('')}</ol></section></div></div>`;
  };
  kur();
  return {
    eylem: { yazdir: () => print(), karistir: kur },
    degisti: (ad, e) => {
      if (ad === 'adet') adet = Number(e.value);
      else secildi(ad, e.value);
      kur();
      kok.querySelector(`[data-d=${ad}]`).focus();
    },
  };
}
