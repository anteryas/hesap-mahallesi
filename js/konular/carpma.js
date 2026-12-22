// Çarpma (Fırın). 1-4. seviyeler çarpım tablosu (çarpanlar 2-10), 5. seviye 0, 1, 10 ve 100,
// 6-8. seviyeler alt alta çarpma (carpma-alt.js).
import { ALT_GOR, altSoruYap, altTurleri, altYanlisTani } from './carpma-alt.js';
import { tamSayi } from '../motor/rastgele.js';

const KONU = 'carpma';
const CARPANLAR = [2, 3, 4, 5, 6, 7, 8, 9, 10];

/** 7 × 8 ile 8 × 7 aynı bilgidir. */
export const anahtar = (a, b) => `${KONU}:${Math.min(a, b)}x${Math.max(a, b)}`;

const bilgiler = (sayilar) => [...new Set(sayilar.flatMap((t) => CARPANLAR.map((n) => anahtar(t, n))))];

export const PUF = {
  2: 'Sayıyı kendisiyle topla.',
  3: 'Önce 2 katını bul, bir tane daha ekle.',
  4: '2 katını bul, çıkanı kendisiyle topla.',
  5: 'Önce 10 katını bul, sonra yarısını al.',
  6: 'Önce 5 katını bul, bir tane daha ekle.',
  7: '5 katı ile 2 katını topla.',
  8: 'Üç kez kendisiyle topla: 2 katı, 4 katı, 8 katı.',
  9: 'Önce 10 katını bul, bir tane çıkar.',
  10: 'Her tepside 10 varsa onlukları say. Sayının sonuna 0 gelir.',
};

const YOL = {
  2: (n) => [[`${n} + ${n}`, 2 * n]],
  3: (n) => [[`2 × ${n}`, 2 * n], [`${2 * n} + ${n}`, 3 * n]],
  4: (n) => [[`2 × ${n}`, 2 * n], [`${2 * n} + ${2 * n}`, 4 * n]],
  5: (n) => [[`10 × ${n}`, 10 * n], [`${10 * n} sayısının yarısı`, 5 * n]],
  6: (n) => [[`5 × ${n}`, 5 * n], [`${5 * n} + ${n}`, 6 * n]],
  7: (n) => [[`5 × ${n}`, 5 * n], [`2 × ${n}`, 2 * n], [`${5 * n} + ${2 * n}`, 7 * n]],
  8: (n) => [[`2 × ${n}`, 2 * n], [`${2 * n} + ${2 * n}`, 4 * n], [`${4 * n} + ${4 * n}`, 8 * n]],
  9: (n) => [[`10 × ${n}`, 10 * n], [`${10 * n} − ${n}`, 9 * n]],
  10: (n) => [[`${n} tane onluk`, 10 * n]],
};

/** t × n için bilinen kolay yolun basamakları. */
export const yol = (t, n) => YOL[t](n).map(([ifade, cevap]) => ({ ifade, cevap }));

/** İki çarpandan yolu daha kolay olanı seçer. t: yolu izlenen çarpan. */
export function kolayYol(a, b) {
  const t = [10, 2, 5, 9, 4, 3, 6, 8, 7].find((x) => x === a || x === b);
  const n = t === a ? b : a;
  return { t, n, cevrik: t !== a, puf: PUF[t], adimlar: yol(t, n) };
}

// 5. seviye: [sabit çarpan, öbür çarpanın alt ve üst sınırı]
const KISA = { sifir: [0, 1, 99], bir: [1, 2, 99], on: [10, 11, 99], yuz: [100, 2, 9] };

export function soruYap(anahtari, rng) {
  const [no, ad] = anahtari.split(':')[1].split('/');
  if (ad && no !== '5') return altSoruYap(anahtari, rng);
  if (ad) {
    const [t, alt, ust] = KISA[ad];
    const n = tamSayi(rng, alt, ust);
    const [a, b] = rng() < 0.5 ? [t, n] : [n, t];
    return { anahtar: anahtari, kimlik: `${a}x${b}`, tur: 'kisa', t, n, a, b, metin: `${a} × ${b}`, cevap: a * b };
  }
  const [x, y] = anahtari.split(':')[1].split('x').map(Number);
  const [a, b] = rng() < 0.5 ? [x, y] : [y, x];
  return { anahtar: anahtari, a, b, metin: `${a} × ${b}`, cevap: a * b };
}

/** Yanlış cevabın türünü tanır: { tur, metin }. Metin çocuğa gösterilir. */
export function yanlisTani(soru, yanit) {
  if (soru.sayilar) return altYanlisTani(soru, yanit);
  if (soru.tur === 'kisa') return kisaTani(soru, yanit);
  const { a, b, cevap } = soru;
  if (yanit === cevap - b)
    return { tur: 'sira-eksik', metin: `${a - 1} tepside ${yanit} ekmek olur. Bir tepsiyi saymamışsın.` };
  if (yanit === cevap + b)
    return { tur: 'sira-fazla', metin: `${a + 1} tepside ${yanit} ekmek olur. Bir tepsi fazla saymışsın.` };
  if (yanit === cevap - a)
    return { tur: 'sira-eksik', metin: `Her tepside ${b - 1} ekmek olsaydı ${yanit} olurdu. Tepsilerde ${b} ekmek var.` };
  if (yanit === cevap + a)
    return { tur: 'sira-fazla', metin: `Her tepside ${b + 1} ekmek olsaydı ${yanit} olurdu. Tepsilerde ${b} ekmek var.` };
  if (yanit === a + b)
    return { tur: 'toplama', metin: `${a} + ${b} = ${yanit}. Burada ${a} tane ${b} var.` };
  if (cevap % 10 && cevap > 9 && yanit === (cevap % 10) * 10 + Math.floor(cevap / 10))
    return { tur: 'basamak', metin: 'Çok yakın! Onluk ile birliğin yeri değişmiş.' };
  return { tur: 'genel', metin: `${a} tepsi var, her tepside ${b} ekmek.` };
}

/** 0, 1, 10 ve 100 ile çarpmanın gerekçesi. */
export const kisaYol = ({ t, n }) => ({
  0: `Hiç ekmek yoksa kaç tepsi olursa olsun 0 ekmek eder.`,
  1: `1 tane ${n}, yine ${n} eder.`,
  10: `${n} tane onluk var. ${n} sayısının sonuna 0 gelir: ${10 * n}.`,
  100: `${n} tane yüzlük var. ${n} sayısının sonuna iki 0 gelir: ${100 * n}.`,
})[t];

function kisaTani(soru, yanit) {
  const { t, n, a, b } = soru;
  if (yanit === a + b && yanit !== n) return { tur: 'toplama', metin: `${a} + ${b} = ${yanit}. Bu toplama. Burada çarpma var.` };
  if (t === 0 && yanit === n) return { tur: 'sifir', metin: `${n} sayısını hiç almadık. 0 ile çarpınca sonuç hep 0 olur.` };
  if (t >= 10 && [n, n * 10, n * 100, n * 1000].includes(yanit))
    return { tur: 'sifir-sayisi', metin: `${t} sayısında ${t === 10 ? 'bir' : 'iki'} tane 0 var. Sonuca da o kadar 0 gelir.` };
  return { tur: 'genel', metin: t === 0 ? '0 ile çarpınca sonuç hep 0 olur.' : t === 1 ? '1 ile çarpınca sayı değişmez.' : `${n} tane ${t === 10 ? 'onluk' : 'yüzlük'} düşün.` };
}

// Gör adımı. tepsi: [sıra, ekmek]. say: çocuk tepsileri dokunarak tek tek sayar.
// parca: ilk kaç tepsi koyu gösterilir. eksik: son tepsi boş çizilir.
const GOR = {
  1: [
    { metin: 'Fırıncı ekmekleri tepsilere dizdi. Tepsilere dokun, birlikte sayalım.', tepsi: [4, 5], say: true },
    { metin: '4 tepsi, her birinde 5 ekmek. Bunun kısa yazılışı:', tepsi: [4, 5], islem: '4 × 5 = 20' },
    { metin: '4 ve 5 çarpandır. 20 çarpımdır. 5 sayısının 4 katı 20 eder.', islem: '4 × 5 = 20' },
    { metin: 'Tepsileri çevirsek ekmek sayısı değişmez.', tepsi: [5, 4], islem: '5 × 4 = 20' },
    { metin: '10 ile çarparken onlukları say: 3 onluk 30 eder.', tepsi: [3, 10], islem: '3 × 10 = 30' },
    { metin: '2 ile çarparken sayıyı kendisiyle topla: 7 + 7 = 14.', tepsi: [2, 7], islem: '2 × 7 = 14' },
    { metin: '5 ile çarparken 10 katını bul, yarısını al. 10 × 6 = 60, yarısı 30.', tepsi: [10, 6], parca: 5, islem: '5 × 6 = 30' },
  ],
  2: [
    { metin: '3 tepsi var. Dokun, birlikte sayalım.', tepsi: [3, 6], say: true },
    { metin: 'Kolay yolu: önce 2 tepsi, 2 × 6 = 12.', tepsi: [3, 6], parca: 2, islem: '2 × 6 = 12' },
    { metin: 'Sonra bir tepsi daha: 12 + 6 = 18.', tepsi: [3, 6], islem: '3 × 6 = 18' },
    { metin: '4 tepside önce 2 tepsiyi bul: 2 × 7 = 14.', tepsi: [4, 7], parca: 2, islem: '2 × 7 = 14' },
    { metin: 'Kalan 2 tepsi de 14. Topla: 14 + 14 = 28.', tepsi: [4, 7], islem: '4 × 7 = 28' },
  ],
  3: [
    { metin: '9 tepsiyi saymanın kolay yolu var. Önce 10 tepsi düşün.', tepsi: [10, 6], islem: '10 × 6 = 60' },
    { metin: 'Bir tepsiyi geri ver: 60 − 6 = 54.', tepsi: [10, 6], eksik: true, islem: '9 × 6 = 54' },
    { metin: 'Bir tane daha: 10 × 8 = 80. Sonra 80 − 8 = 72.', tepsi: [10, 8], eksik: true, islem: '9 × 8 = 72' },
    { metin: 'Kontrol et: çarpımın rakamlarını topla, 9 eder. 7 + 2 = 9.', islem: '9 × 8 = 72' },
  ],
  4: [
    { metin: '6 tepsi: önce 5 tepsi, sonra bir tane daha. 35 + 7 = 42.', tepsi: [6, 7], parca: 5, islem: '6 × 7 = 42' },
    { metin: '7 tepsi: 5 tepsi ile 2 tepsi. 40 + 16 = 56.', tepsi: [7, 8], parca: 5, islem: '7 × 8 = 56' },
    { metin: '8 tepsi: üç kez kendisiyle topla. 6 + 6 = 12. Sonra 12 + 12 = 24. Sonra 24 + 24 = 48.', tepsi: [8, 6], parca: 4, islem: '8 × 6 = 48' },
    { metin: 'Çoğunu zaten biliyorsun! 6, 7 ve 8 için yeni olan yalnızca altı tane:', liste: ['6 × 6 = 36', '6 × 7 = 42', '6 × 8 = 48', '7 × 7 = 49', '7 × 8 = 56', '8 × 8 = 64'] },
  ],
  5: [
    { metin: '1 tepside 6 ekmek var. Bir sayı 1 ile çarpılınca değişmez.', tepsi: [1, 6], islem: '1 × 6 = 6' },
    { metin: '3 tepsi var ama hepsi boş! Hiç ekmek yok.', tepsi: [3, 5], hepsiBos: true, islem: '3 × 0 = 0' },
    { metin: '0 ile çarpınca sonuç hep 0 olur. Sayı büyük olsa da!', islem: '87 × 0 = 0' },
    { metin: '10 ile çarp: 14 tane onluk 140 eder. Sona bir 0 gelir.', islem: '14 × 10 = 140' },
    { metin: '100 ile çarp: 3 tane yüzlük 300 eder. Sona iki 0 gelir.', islem: '3 × 100 = 300' },
  ],
  ...ALT_GOR,
};

const alt = (no, ad) => ({ no, ad, bilgiler: altTurleri(no), gor: GOR[no] });
const seviye = (no, ad, sayilar) => ({ no, ad, sayilar, bilgiler: bilgiler(sayilar), gor: GOR[no] });

export const carpma = {
  id: KONU,
  seviyeler: [
    seviye(1, '2, 5 ve 10 ile çarpma', [2, 5, 10]),
    seviye(2, '3 ve 4 ile çarpma', [3, 4]),
    seviye(3, '9 ile çarpma', [9]),
    seviye(4, '6, 7 ve 8 ile çarpma', [6, 7, 8]),
    { no: 5, ad: '0, 1, 10 ve 100 ile çarpma', bilgiler: Object.keys(KISA).map((x) => `${KONU}:5/${x}`), gor: GOR[5] },
    alt(6, 'İki basamaklı × bir basamaklı'),
    alt(7, 'Üç basamaklı × bir basamaklı'),
    alt(8, 'İki basamaklı × iki basamaklı'),
  ],
  soruYap,
  yanlisTani,
};
