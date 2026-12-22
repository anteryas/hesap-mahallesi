// Dükkân resmi ve canlanışı: ilk seviyede tente renklenir, yarısında tabela yanar, hepsinde çiçekler çıkar.
// Hazır resmin üstüne katman konur: tentenin soluk hali aynı resimdendir, yerleri css'te (.canli-*).
import { canlilik, canlilikIcin } from '../motor/ilerleme.js';

const ISARET = {
  firin: 'M23 13l14 14M37 13l-14 14',
  manav: 'M30 11v18M21 20h18',
  bakkal: 'M21 20h18',
  pastane: 'M21 20h18M30 12v.1M30 28v.1',
};
const AMPUL = [[7, 7], [18.5, 6], [30, 6], [41.5, 6], [53, 7], [53, 33], [41.5, 34], [30, 34], [18.5, 34], [7, 33]];

const adlar = (yer) => (yer.resim === 'saat' ? ['bayrak', 'kadran', 'çiçekler'] : ['tente', 'tabela', 'çiçekler']);
const OLDU = { tente: 'Tente renklendi', bayrak: 'Bayrak çekildi', tabela: 'Tabela yandı', kadran: 'Kadran yandı', çiçekler: 'Çiçekler çıktı' };
const OLUR = { tente: 'tente renklenir', bayrak: 'bayrak çekilir', tabela: 'tabela yanar', kadran: 'kadran yanar', çiçekler: 'çiçekler çıkar' };

const img = (ad, sinif) => `<img class="${sinif}" src="assets/img/${ad}.webp" width="480" height="480" alt="">`;

/** asama: 0-3. Süslerin resmi gibi .resim kutusudur, gece ışığı da çalışır. */
export function canliResim(yer, asama) {
  const { resim } = yer;
  const tabela = ISARET[resim]
    ? `<svg class="tabela" viewBox="0 0 60 40" aria-hidden="true"><rect class="tahtasi" x="2" y="2" width="56" height="36" rx="8"/>${AMPUL.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2"/>`).join('')}<path d="${ISARET[resim]}"/></svg>`
    : `<span class="kadran"></span>${asama >= 1 ? '<svg class="bayrak" viewBox="0 0 60 60" aria-hidden="true"><path class="direk" d="M6 4v54"/><path class="bez" d="M8 6l46 13L8 32z"/></svg>' : ''}`;
  return `<span class="resim canli isik-${resim} canli-${resim} ${asama >= 2 ? 'yanik' : ''}">${img(resim, 'govde')}${asama < 1 && ISARET[resim] ? img(resim, 'soluk') : ''}${tabela}${asama >= 3 ? img('saksi', 'cicek bir') + img('saksi', 'cicek iki') : ''}</span>`;
}

/** Ekran okuyucu için kısa durum. */
export const canliYazi = (yer, asama) => adlar(yer).slice(0, asama).map((a) => OLDU[a]).join(', ');

/** Bu seviye geçilince yeni bir şey olduysa kutlama kartı. acilan: yeni açılan seviye. */
export function canlandi(yer, acilan) {
  const n = yer.konu.seviyeler.length;
  const asama = canlilik(acilan - 1, n);
  if (asama === canlilik(acilan - 2, n)) return '';
  return `<div class="ipucu canlandi">${canliResim(yer, asama)}<b>${yer.ad} canlandı!</b><br>${OLDU[adlar(yer)[asama - 1]]}.</div>`;
}

/** Dükkân ekranında sıradaki değişiklik. acik: açık seviye. */
export function siradakiCanlanma(yer, acik) {
  const n = yer.konu.seviyeler.length;
  const asama = canlilik(acik - 1, n);
  if (asama === 3) return '';
  if (asama === 0) return `İlk seviyeyi geçince ${OLUR[adlar(yer)[0]]}.`;
  const kalan = canlilikIcin(asama + 1, n) - (acik - 1);
  return `${kalan === 1 ? 'Bir seviye' : `${kalan} seviye`} daha geçince ${OLUR[adlar(yer)[asama]]}.`;
}
