import { adimIsaretle } from '../motor/ilerleme.js';
import { yerelGun } from '../motor/tarih.js';
import { turKur } from '../motor/tur.js';
import { canlandi } from './canli.js';
import { soruTuru } from './soru-turu.js';

/** Kendin yap: bir seviyeden 10 soru. */
export function kendin(kok, baglam, yer, s) {
  const { depo, rng } = baglam;
  const { konu } = yer;
  return soruTuru(kok, baglam, {
    baslik: 'Kendin yap',
    geri: `#/${yer.yol}/${s.no}`,
    geriAd: `${s.no}. seviye`,
    resim: yer.resim,
    konu,
    yeri: () => yer,
    seviye: s.no,
    kur: () => turKur(konu, s.no, depo.kayit, rng, yerelGun()),
    bitti: () => depo.yaz(adimIsaretle(depo.kayit, konu.id, s.no, 'kendin')),
    sonuc: (acilan) => {
      const yeni = konu.seviyeler.find((x) => x.no === acilan);
      return {
        ust: (acilan ? canlandi(yer, acilan) : '') + (yeni ? `<p class="ipucu"><b>Yeni seviye açıldı!</b><br>${yeni.ad}</p><a class="dugme ana" href="#/${yer.yol}/${acilan}">${acilan}. seviyeye git</a>`
          : acilan ? '<p class="ipucu"><b>Bütün seviyeleri geçtin!</b><br>Meydanda karışık sorularla unutmamış olursun.</p>' : ''),
        alt: `<button class="${yeni ? 'sari' : 'ana'}" data-a="yeniden">Yeni 10 soru</button><a class="dugme sari" href="#/${yer.yol}">${yer.don}</a>`,
      };
    },
  });
}
