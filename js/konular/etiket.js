// Bilgilerin büyükler için okunur adı. Anahtarlar konu modüllerindedir.
import { dakikaya, okunus } from './saat.js';

const ISLEM = {
  'toplama:1/iki-yuvarlak': 'iki onluk sayı (30 + 40)', 'toplama:1/bir-yuvarlak': 'biri onluk sayı (34 + 20)', 'toplama:1/kucuk': 'küçük sayılar (23 + 14)', 'toplama:1/buyuk': 'büyük sayılar (52 + 36)',
  'toplama:2/tam-onluk': 'birlikler tam 10 (37 + 23)', 'toplama:2/birlik': 'birliklerde elde (47 + 38)', 'toplama:2/onluk': 'onluklarda elde (52 + 73)', 'toplama:2/ikisi': 'iki kez elde (67 + 58)',
  'toplama:3/genel': 'üç basamaklı, eldesiz (231 + 145)', 'toplama:3/sifirli': 'içinde sıfır olan (304 + 152)', 'toplama:3/yuzluk': 'yüzlük ekleme (245 + 300)', 'toplama:3/ikili': 'iki basamaklı ekleme (342 + 25)',
  'toplama:4/birlik': 'birliklerde elde (256 + 137)', 'toplama:4/onluk': 'onluklarda elde (264 + 172)', 'toplama:4/ikisi': 'iki kez elde (278 + 156)', 'toplama:4/ikili': 'iki basamaklı ekleme, eldeli (278 + 45)',
  'toplama:5/ikiler': 'iki basamaklı üç sayı (24 + 31 + 12)', 'toplama:5/iki-elde': 'elde 2 olan üç sayı (28 + 39 + 47)', 'toplama:5/karisik': 'üç ve iki basamaklı üç sayı (124 + 35 + 21)', 'toplama:5/ucler': 'üç basamaklı üç sayı (124 + 231 + 312)',
  'cikarma:1/yuvarlak': 'onluk sayı çıkarma (58 − 20)', 'cikarma:1/sifir-kalan': 'birliği sıfır kalan (58 − 28)', 'cikarma:1/tek': 'farkı 10’dan küçük (58 − 53)', 'cikarma:1/genel': 'onluk bozmadan (58 − 23)',
  'cikarma:2/sonu-sifir': 'sonu sıfır olandan (60 − 34)', 'cikarma:2/tek': 'farkı 10’dan küçük, bozarak (52 − 47)', 'cikarma:2/kucuk': 'onluk bozarak, küçük sayılar (52 − 27)', 'cikarma:2/buyuk': 'onluk bozarak, büyük sayılar (83 − 46)',
  'cikarma:3/genel': 'üç basamaklı, bozmadan (375 − 142)', 'cikarma:3/sifir-kalan': 'farkta sıfır olan (375 − 172)', 'cikarma:3/yuvarlak': 'sonu sıfır olanı çıkarma (375 − 140)', 'cikarma:3/ikili': 'iki basamaklı çıkarma (468 − 25)',
  'cikarma:4/onluk': 'onluk bozarak (463 − 128)', 'cikarma:4/yuzluk': 'yüzlük bozarak (437 − 162)', 'cikarma:4/ikisi': 'onluk ve yüzlük bozarak (523 − 178)', 'cikarma:4/ikili': 'iki basamaklı çıkarma, bozarak (463 − 78)',
  'cikarma:5/iki-kez': 'ortası sıfır, iki kez bozma (402 − 157)', 'cikarma:5/yuzluk': 'ortası sıfır, yüzlük bozma (407 − 152)', 'cikarma:5/tam-yuz': 'tam yüzlükten (500 − 237)', 'cikarma:5/ikili': 'ortası sıfırdan iki basamaklı (402 − 57)',
  'carpma:5/sifir': '0 ile çarpma', 'carpma:5/bir': '1 ile çarpma', 'carpma:5/on': '10 ile çarpma', 'carpma:5/yuz': '100 ile çarpma',
  'carpma:6/eldesiz': 'eldesiz (23 × 3)', 'carpma:6/birlik': 'birliklerde elde (24 × 3)', 'carpma:6/onluk': 'sonucu 100’ü geçen (52 × 3)', 'carpma:6/ikisi': 'iki kez elde (67 × 4)',
  'carpma:7/eldesiz': 'üç basamaklı, eldesiz (213 × 3)', 'carpma:7/tek-elde': 'üç basamaklı, bir elde (218 × 3)', 'carpma:7/iki-elde': 'üç basamaklı, iki elde (126 × 4)', 'carpma:7/orta-sifir': 'ortası sıfır (204 × 3)',
  'carpma:8/yuvarlak': 'onluk sayıyla (23 × 20)', 'carpma:8/eldesiz': 'iki basamaklıyla, eldesiz (23 × 12)', 'carpma:8/bir-elde': 'iki basamaklıyla, bir satırda elde (23 × 14)', 'carpma:8/cok-elde': 'iki basamaklıyla, iki satırda elde (27 × 34)',
  'bolme:5/iki/10': 'iki basamaklıyı 10’a bölme (80 ÷ 10)', 'bolme:5/uc/10': 'üç basamaklıyı 10’a bölme (450 ÷ 10)', 'bolme:5/yuz/10': 'yüzlüğü 10’a bölme (600 ÷ 10)',
};

export function etiket(anahtar) {
  if (ISLEM[anahtar]) return ISLEM[anahtar];
  const [konu, ad] = anahtar.split(':');
  if (konu === 'carpma') return ad.replace('x', ' × ');
  if (konu === 'bolme') {
    const [no, a, d] = ad.split('/');
    if (no < 3) return `${a} ÷ ${d}`;
    return no === '3' ? `${d} ile bölme, ${a === 'duz' ? 'onluklar tam bölünen' : 'onluktan artan'}` : `${d} ile kalanlı bölme, ${a === 'kucuk' ? 'bölümü 2-5' : 'bölümü 6-9'}`;
  }
  if (ad.startsWith('g')) return `24 saatlik gösterimde ${ad.slice(1).padStart(2, '0')}.00-${ad.slice(1).padStart(2, '0')}.59`;
  if (ad.startsWith('dk')) {
    const d = Number(ad.slice(2));
    return d < 30 ? `"${d} geçiyor" okunuşu` : `"${60 - d} var" okunuşu`;
  }
  const [s, d] = ad.split('.').map(Number);
  return `${ad} (${okunus(dakikaya(s, d))})`;
}
