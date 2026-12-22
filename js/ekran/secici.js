// Büyüklerin ekranlarındaki konu ve seviye seçimi. Seçim, ekranlar arasında hatırlanır.
import { YERLER } from './yerler.js';

export const KARISIK = 'karisik';
const secim = { yol: YERLER[0].yol, no: 1 };

export const secilen = () => {
  const yer = YERLER.find((y) => y.yol === secim.yol) ?? YERLER[0];
  return { yer, s: yer.konu.seviyeler.find((x) => x.no === secim.no) ?? yer.konu.seviyeler[0] };
};

const secenek = (deger, yazi, secili) => `<option value="${deger}" ${secili ? 'selected' : ''}>${yazi}</option>`;
export const acilir = (ad, yazi, secenekler) => `<label class="secim">${yazi}<select data-d="${ad}">${secenekler.map((x) => secenek(...x)).join('')}</select></label>`;

/** karisik: true ise "Karışık" (çocuğun açık seviyeleri) seçilmiş. undefined ise bu seçenek yok. */
export function secici(karisik) {
  const { yer, s } = secilen();
  return acilir('konu', 'Konu', [
    ...(karisik === undefined ? [] : [[KARISIK, 'Karışık', karisik]]),
    ...YERLER.map((y) => [y.yol, y.konuAd, !karisik && y === yer]),
  ]) + (karisik ? '' : acilir('seviye', 'Seviye', yer.konu.seviyeler.map((x) => [x.no, `${x.no}. ${x.ad}`, x === s])));
}
export function secildi(ad, deger) {
  if (ad === 'konu' && deger !== KARISIK) Object.assign(secim, { yol: deger, no: 1 });
  if (ad === 'seviye') secim.no = Number(deger);
}
