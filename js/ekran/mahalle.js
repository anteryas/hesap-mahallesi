import { acikSeviye, canlilik, GORUNUM } from '../motor/ilerleme.js';
import { bugunBitti, susBul, SUSLER } from '../motor/meydan.js';
import { hayvanYazisi } from '../hayvanlar.js';
import { yerelGun } from '../motor/tarih.js';
import { canliResim, canliYazi } from './canli.js';
import { duyur, kedi, simge } from './ortak.js';
import { temaUygula } from './tema.js';
import { YERLER } from './yerler.js';

const GORUNUM_ADI = { otomatik: 'otomatik', gece: 'gece', gunduz: 'gündüz' };
const EN_COK_SUS = 4 * SUSLER.length;

const selam = (saat) =>
  (saat >= 5 && saat < 12 ? 'Günaydın!' : saat >= 12 && saat < 18 ? 'Merhaba!' : 'İyi akşamlar!');

/** Resim ve gece görünen pencere ışığı. */
const resim = (ad, alt = '') => `<span class="resim isik-${ad}"><img src="assets/img/${ad}.webp" width="480" height="480" alt="${alt}"></span>`;

/** Süsler: her altı süste bir caddenin öbür yanına geçilir. */
function susler(kayit, bugun, yan) {
  const n = kayit.meydan.sayi;
  const liste = [];
  for (let i = Math.max(1, n - EN_COK_SUS + 1); i <= n; i++)
    if (Math.floor((i - 1) / SUSLER.length) % 2 === yan) liste.push(i);
  return liste.length ? `<ul class="susler" aria-label="Kazandığın süsler">${liste.map((i) => {
    const s = susBul(i);
    return `<li class="${i === n && bugun ? 'yeni' : ''}">${resim(s.resim, s.ad)}</li>`;
  }).join('')}</ul>` : '';
}

export function mahalle(kok, { depo, kurulum, ses }) {
  const ciz = () => {
    const { kayit } = depo;
    const yeniGelen = !Object.keys(kayit.bilgi).length && !kayit.meydan.sayi;
    const bugun = bugunBitti(kayit, yerelGun());
    const yer = (yol, ad, konu, gorsel, etiket, sinif = '', durum = '') =>
      `<a class="dugme dukkan" href="#/${yol}">${gorsel}<b>${ad}</b><span>${konu}</span><span class="etiket ${sinif}">${etiket}</span>${durum ? `<span class="gizli-yazi">. ${durum}.</span>` : ''}</a>`;
    kok.innerHTML = `<div class="mahalle">
    <div class="karsila">${kedi()}<p class="balon">${selam(new Date().getHours())} ${yeniGelen ? 'Ben Kedicik. ' : ''}${bugun ? 'Bugünkü karışığı bitirdin, süpersin!' : 'Bugün hangi dükkâna gidelim?'}</p></div>
    <h1>Hesap Mahallesi</h1>
    ${depo.cocuklar.length > 1 ? `<a class="dugme cocuk" href="#/cocuk">${hayvanYazisi(depo.cocuklar[depo.etkin].hayvan)}<span class="gizli-yazi">, çocuğu değiştir</span></a>` : ''}
    <div class="cadde">${susler(kayit, bugun, 0)}${YERLER.map((y) => {
      const acik = acikSeviye(kayit, y.konu.id);
      const asama = canlilik(acik - 1, y.konu.seviyeler.length);
      const bitti = acik > y.konu.seviyeler.length;
      return yer(y.yol, y.ad, y.konuAd, canliResim(y, asama), bitti ? 'Tamamlandı' : `${acik}. seviye`, bitti ? 'acik' : '', canliYazi(y, asama));
    }).join('')}${yer('meydan', 'Meydan', 'Günün karışığı', resim('simitci'), bugun ? 'Bugün bitti' : 'Bugün hazır', 'acik')}${susler(kayit, bugun, 1)}</div>
    <div class="ikili ayarlar"><button data-a="ses" aria-pressed="${kayit.ayar.ses}">${simge(kayit.ayar.ses ? 'ses' : 'sessiz')} Ses ${kayit.ayar.ses ? 'açık' : 'kapalı'}</button>
      <button data-a="gorunum">${simge('ay')} Görünüm: ${GORUNUM_ADI[kayit.ayar.gorunum]}</button></div>
    <a class="dugme buyukler" href="#/buyukler">Büyükler için</a>
    <button class="kur" data-a="kur" ${kurulum.hazir() ? '' : 'hidden'}>Uygulamayı bu cihaza kur</button>
  </div>`;
  };
  const ayarla = (ad, deger) => {
    depo.yaz({ ...depo.kayit, ayar: { ...depo.kayit.ayar, [ad]: deger } });
    ciz();
    kok.querySelector(`[data-a=${ad}]`).focus({ preventScroll: true });
  };
  ciz();
  return {
    eylem: {
      kur: () => kurulum.sor(),
      ses: () => {
        ayarla('ses', !depo.kayit.ayar.ses);
        ses.tazele();
        ses.dogru(); // açılınca örnek olarak çalar
        duyur(depo.kayit.ayar.ses ? 'Ses açık' : 'Ses kapalı');
      },
      gorunum: () => {
        ayarla('gorunum', GORUNUM[(GORUNUM.indexOf(depo.kayit.ayar.gorunum) + 1) % GORUNUM.length]);
        temaUygula(depo.kayit.ayar.gorunum);
        duyur(`Görünüm: ${GORUNUM_ADI[depo.kayit.ayar.gorunum]}`);
      },
    },
  };
}
