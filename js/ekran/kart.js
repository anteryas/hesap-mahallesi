// Bir sorunun tahtada, kâğıtta ve sözlü sorulurken görünüşü.
import { ilkBuyuk } from '../konular/metin.js';
import { dijital, dijital24, gunYarisi, kollar, okunus, okunus24 } from '../konular/saat.js';
import { saatCiz } from './saat-cizim.js';
import { bagla } from './ortak.js';

const istenen = (q) => (q.dijitalSor ? dijital(q.cevap) : okunus(q.cevap));

/**
 * { soru, cevap }: tahtadaki HTML. uzun: yazı soru, sayı değil.
 * sozlu: büyüğün okuyacağı cümle, gorsel: çocuğa gösterilecek çizim, metin: kısa cevap yazısı.
 */
export function kart(q) {
  const dk = q.cevap;
  switch (q.tur) {
    case 'oku': return { uzun: true, soru: `${saatCiz(dk)}<span>Saat kaç?</span>`, cevap: okunus(dk), sozlu: 'Saat kaç?', gorsel: saatCiz(dk), metin: okunus(dk) };
    case 'kur': return { uzun: true, soru: `<span>Saat ${istenen(q)} olunca akrep ve yelkovan nerede durur?</span>`, cevap: saatCiz(dk), sozlu: `Saat ${istenen(q)} olunca akrep ve yelkovan nerede durur?`, metin: kollar(dk) };
    case 'oku24': return { uzun: true, soru: `<span class="dijital">${dijital24(dk)}</span><span>Nasıl okunur?</span>`, cevap: okunus24(dk), sozlu: `Saat ${dijital24(dk)} nasıl okunur?`, metin: okunus24(dk) };
    case 'yaz24': return { uzun: true, soru: `${saatCiz(dk)}<span>${ilkBuyuk(gunYarisi(dk))}. 24 saatlik yazılışı?</span>`, cevap: dijital24(dk), sozlu: `${ilkBuyuk(okunus24(dk))}. 24 saatlik yazılışı nedir?`, metin: dijital24(dk) };
    default: {
      const cevap = String(q.sonuc ?? q.cevap);
      return { soru: bagla(q.metin), cevap, sozlu: bagla(q.metin), metin: cevap };
    }
  }
}

/** Çalışma kâğıdındaki soru, cevap yeri boş. */
export function kagitSorusu(q) {
  const dk = q.cevap;
  const cizgi = '<i class="yazyeri"></i>';
  if (q.tur === 'oku') return `${saatCiz(dk)}${cizgi}`;
  if (q.tur === 'kur') return `${saatCiz(0, { kolsuz: true })}<b>Kolları çiz: ${istenen(q)}</b>`;
  if (q.tur === 'oku24') return `<b class="buyuk">${dijital24(dk)}</b><span>Okunuşu:</span>${cizgi}`;
  if (q.tur === 'yaz24') return `${saatCiz(dk)}<span>${ilkBuyuk(gunYarisi(dk))}, 24 saatlik:</span>${cizgi}`;
  if (q.sayilar) // alt alta
    return `<span class="dikey ${q.aralar ? 'uzun' : ''}">${q.sayilar.map((n, i) => `<span>${i === q.sayilar.length - 1 ? `<em>${q.islem}</em>` : ''}${n}</span>`).join('')}</span>`;
  if (q.tur === 'kalansiz' || q.tur === 'kalanli') return `<span class="cengelli"><span>${q.n}</span><span>${q.d}</span></span>`;
  return `<b class="buyuk">${bagla(q.metin)} =</b>`;
}

/** Kâğıdın sütun düzeni. */
export const kagitTuru = (q) => (['oku', 'kur', 'oku24', 'yaz24'].includes(q.tur) ? 'saatli' : q.sayilar ? 'altalta-kagit' : q.tur === 'kalansiz' || q.tur === 'kalanli' ? 'bolmeli' : 'yan');
