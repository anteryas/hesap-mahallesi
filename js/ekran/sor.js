// Ben sorayım: büyük soruyu okur, çocuk sözlü cevaplar.
import { cevapIsle } from '../motor/ilerleme.js';
import { karisik as karisikKonu, meydanTuru } from '../motor/meydan.js';
import { soruSirasi } from '../motor/liste.js';
import { yerelGun } from '../motor/tarih.js';
import { kart } from './kart.js';
import { duyur, simge, ust } from './ortak.js';
import { KARISIK, secici, secildi, secilen } from './secici.js';
import { YERLER } from './yerler.js';

const KONULAR = YERLER.map((y) => y.konu);
const bul = karisikKonu(KONULAR).konuBul;

export function sor(kok, { depo, rng }) {
  let karma = true, sonraki, q, bilinen = 0, sorulan = 0, acik;
  const kur = () => {
    if (karma) {
      let sira = [];
      sonraki = () => {
        if (!sira.length) sira = meydanTuru(depo.kayit, KONULAR, yerelGun(), rng).kuyruk;
        return sira.shift();
      };
    } else sonraki = soruSirasi(secilen().yer.konu, secilen().s, rng);
    yeni();
  };
  const yeni = () => {
    q = sonraki();
    acik = false;
    ciz();
  };
  const ciz = () => {
    const k = kart(q);
    // Çizim çocuğa gösterileceği için cevap o zaman gizli başlar.
    const gizli = k.gorsel && !acik;
    kok.innerHTML = `<div class="ic">${ust('Ben sorayım', '#/buyukler', 'Büyükler', 'bank')}
      <div class="kart">${secici(karma)}</div>
      <div class="kart orta"><p>${k.gorsel ? 'Saati çocuğa göster ve sor:' : 'Çocuğa oku:'}</p>
        ${k.gorsel ?? ''}<p class="sozlu">${k.sozlu}</p>
        ${gizli ? '<button class="sari" data-a="goster">Cevabı göster</button>' : `<p class="ipucu">Cevap: <b>${k.metin}</b></p>`}
        <div class="ikili"><button class="sari" data-a="cevap" data-n="0">${simge('tekrar')} Bilemedi</button><button class="ana" data-a="cevap" data-n="1">${simge('tik')} Bildi</button></div>
        <p>${sorulan ? `${sorulan} soruda ${bilinen} bildi.` : 'Cevaplar ilerlemeye işlenir.'}</p></div></div>`;
  };
  kur();
  return {
    eylem: {
      goster: () => { acik = true; ciz(); },
      cevap: (n) => {
        const dogru = n === '1';
        depo.yaz(cevapIsle(depo.kayit, { konu: bul(q.anahtar).id, seviye: null, anahtar: q.anahtar, dogru, ipucu: false, ilk: true, gun: yerelGun() }).kayit);
        sorulan++;
        if (dogru) bilinen++;
        yeni();
        duyur(kart(q).sozlu);
      },
    },
    degisti: (ad, e) => {
      if (ad === 'konu') karma = e.value === KARISIK;
      secildi(ad, e.value);
      kur();
      kok.querySelector(`[data-d=${ad}]`)?.focus();
    },
  };
}
