import { acikSeviye, adimBitti, durum } from '../motor/ilerleme.js';
import { siradakiCanlanma } from './canli.js';
import { bildir, cubuk, simge, ust } from './ortak.js';

const ogrenilen = (kayit, s) => s.bilgiler.filter((k) => durum(kayit, k) === 'ogrenildi').length;

export function dukkan(kok, { depo }, yer) {
  const { kayit } = depo;
  const acik = acikSeviye(kayit, yer.konu.id);
  kok.innerHTML = `<div class="ic">${ust(yer.baslik, '#/', 'Mahalle', yer.resim)}
    ${siradakiCanlanma(yer, acik) ? `<p>${siradakiCanlanma(yer, acik)}</p>` : ''}
    ${yer.konu.seviyeler.map((s) => {
      const engel = s.no > acik ? `Önce ${s.no - 1}. seviye.` : yer.konu.engel?.(kayit, s);
      if (engel)
        return `<button class="seviye kilitli" data-a="kilit" data-n="${s.no}"><span class="no">${simge('kilit')}</span><span><b>${s.ad}</b>Kilitli. ${engel}</span></button>`;
      const n = ogrenilen(kayit, s);
      return `<a class="dugme seviye" href="#/${yer.yol}/${s.no}"><span class="no">${s.no}</span><span><b>${s.ad}</b>Öğrenilen: ${n} / ${s.bilgiler.length}${cubuk(n, s.bilgiler.length)}</span></a>`;
    }).join('')}
    ${yer.ek ? `<a class="dugme" href="#/${yer.yol}/${yer.ek.yol}">${yer.ek.ad}</a>` : ''}</div>`;
  return {
    eylem: {
      kilit: (n) => bildir(n > acik ? `${n - 1}. seviyede son 10 sorunun 8'ini ipucusuz bilince açılır.`
        : yer.konu.engel(kayit, yer.konu.seviyeler[n - 1])),
    },
  };
}

export function seviye(kok, { depo }, yer, s) {
  const bitti = (adim) => adimBitti(depo.kayit, yer.konu.id, s.no, adim);
  const adimlar = [
    ['gor', 'Gör', 'Kedicik anlatsın, sen dokun.'],
    ['birlikte', 'Birlikte yap', 'Adım adım, yardımla.'],
    ['kendin', 'Kendin yap', '10 karışık soru.'],
  ];
  const siradaki = adimlar.find(([a]) => !bitti(a))?.[0];
  kok.innerHTML = `<div class="ic">${ust(`${s.no}. seviye`, `#/${yer.yol}`, yer.ad, yer.resim)}
    <h2>${s.ad}</h2>${yer.konu.not?.(depo.kayit, s) ? `<p>${yer.konu.not(depo.kayit, s)}</p>` : ''}
    ${adimlar.map(([a, ad, alt], i) => `<a class="dugme seviye" href="#/${yer.yol}/${s.no}/${a}"><span class="no">${bitti(a) ? simge('tik') : i + 1}</span><span><b>${ad}</b>${alt}${bitti(a) ? ' Yapıldı.' : a === siradaki ? ' Sıradaki bu.' : ''}</span></a>`).join('')}</div>`;
  return {};
}
