// Toplama (Manav). Sonuç her zaman 1000'den küçük.
import { tamSayi } from '../motor/rastgele.js';
import { BASAMAK, ilkYanlis, rakam, toplaCoz, uyan } from './islem.js';
import { ilkBuyuk } from './metin.js';

const topla = (s) => s.reduce((a, b) => a + b, 0);
const eldeler = (s) => toplaCoz(s).map((x) => x.cikan);
const iki = (rng) => tamSayi(rng, 11, 99);
const uc = (rng) => tamSayi(rng, 101, 899);
const eldesiz = (s) => eldeler(s).every((e) => e === 0);
const yuvarlak = (n) => n % 10 === 0;

// Her tür: sayı üreten + koşul. Aynı seviyenin türleri kesişmez.
const TUR = {
  1: {
    'iki-yuvarlak': [(r) => [iki(r), iki(r)], (s) => eldesiz(s) && s.every(yuvarlak)],
    'bir-yuvarlak': [(r) => [iki(r), iki(r)], (s) => eldesiz(s) && s.filter(yuvarlak).length === 1],
    kucuk: [(r) => [iki(r), iki(r)], (s) => eldesiz(s) && !s.some(yuvarlak) && topla(s) < 60],
    buyuk: [(r) => [iki(r), iki(r)], (s) => eldesiz(s) && !s.some(yuvarlak) && topla(s) >= 60],
  },
  2: {
    'tam-onluk': [(r) => [iki(r), iki(r)], (s) => topla(s) < 100 && !s.some(yuvarlak) && topla(s) % 10 === 0],
    birlik: [(r) => [iki(r), iki(r)], (s) => topla(s) < 100 && eldeler(s)[0] === 1 && topla(s) % 10 !== 0],
    onluk: [(r) => [iki(r), iki(r)], (s) => topla(s) > 99 && eldeler(s)[0] === 0],
    ikisi: [(r) => [iki(r), iki(r)], (s) => topla(s) > 99 && eldeler(s)[0] === 1],
  },
  3: {
    genel: [(r) => [uc(r), uc(r)], (s) => eldesiz(s) && !s.some((n) => String(n).includes('0'))],
    sifirli: [(r) => [uc(r), uc(r)], (s) => eldesiz(s) && s.some((n) => String(n).includes('0')) && !s.some((n) => n % 100 === 0)],
    yuzluk: [(r) => [uc(r), tamSayi(r, 1, 8) * 100], (s) => eldesiz(s) && s[0] % 100 !== 0],
    ikili: [(r) => [uc(r), iki(r)], eldesiz],
  },
  4: {
    birlik: [(r) => [uc(r), uc(r)], (s) => eldeler(s).join('') === '100'],
    onluk: [(r) => [uc(r), uc(r)], (s) => eldeler(s).join('') === '010'],
    ikisi: [(r) => [uc(r), uc(r)], (s) => eldeler(s).join('') === '110'],
    ikili: [(r) => [uc(r), iki(r)], (s) => !eldesiz(s)],
  },
  5: {
    ikiler: [(r) => [iki(r), iki(r), iki(r)], (s) => eldeler(s)[0] < 2],
    'iki-elde': [(r) => [iki(r), iki(r), iki(r)], (s) => eldeler(s)[0] === 2],
    karisik: [(r) => [uc(r), iki(r), iki(r)], () => true],
    ucler: [(r) => [uc(r), uc(r), uc(r)], () => true],
  },
};
const HANE = { 1: 2, 2: 3, 3: 3, 4: 3, 5: 3 };

function soruYap(anahtar, rng) {
  const [no, ad] = anahtar.split(':')[1].split('/');
  const [uret, kosul] = TUR[no][ad];
  const sayilar = uyan(() => uret(rng), (s) => topla(s) < 1000 && kosul(s));
  const metin = sayilar.join(' + ');
  return { anahtar, kimlik: metin, islem: '+', sayilar, cevap: topla(sayilar), metin, hane: HANE[no] };
}

const sutunYazisi = ({ rakamlar, giren }) => [...rakamlar, ...(giren ? [giren] : [])].join(' + ');

/** Unutulan eldelerle çıkabilecek yanlış sonuçlar: { sonuç: unutulan ilk eldenin sütunu }. */
function eldesizSonuclar(sayilar) {
  const bulunan = new Map();
  const gez = (i, elde, sonuc, ilk) => {
    if (10 ** i > Math.max(...sayilar) && !elde) {
      if (ilk !== null && !bulunan.has(sonuc)) bulunan.set(sonuc, ilk);
      return;
    }
    const t = topla(sayilar.map((n) => rakam(n, i))) + elde;
    const e = Math.floor(t / 10);
    gez(i + 1, e, sonuc + (t % 10) * 10 ** i, ilk);
    if (e) gez(i + 1, 0, sonuc + (t % 10) * 10 ** i, ilk ?? i);
  };
  gez(0, 0, 0, null);
  return bulunan;
}

function yanlisTani({ sayilar, cevap }, yanit) {
  const s = toplaCoz(sayilar);
  const unutulan = eldesizSonuclar(sayilar).get(yanit);
  if (unutulan !== undefined) {
    const x = s[unutulan];
    return { tur: 'elde-unutma', metin: `${sutunYazisi(x)} = ${x.toplam}. ${x.yazilan} yazılır, elde ${x.cikan} ${BASAMAK[unutulan + 1]} kalır. Eldeyi eklemeyi unutmuşsun.` };
  }
  if (s[0].cikan && yanit === Number(`${topla(sayilar.map((n) => Math.floor(n / 10)))}${s[0].toplam}`))
    return { tur: 'elde-yazma', metin: `Bir kutuya tek rakam yazılır. ${s[0].toplam} birlik: ${s[0].cikan} onluk kasa, ${s[0].yazilan} birlik.` };
  if (sayilar.length === 2 && yanit === Math.abs(sayilar[0] - sayilar[1]))
    return { tur: 'cikarma', metin: 'Çıkarma yapmışsın. İşarete bak: + toplama demek.' };
  const i = ilkYanlis(cevap, yanit);
  return s[i]
    ? { tur: 'sutun', metin: `${ilkBuyuk(BASAMAK[i])} basamağına bak: ${s[i].rakamlar.length || s[i].giren ? `${sutunYazisi(s[i])}${s[i].rakamlar.length + (s[i].giren ? 1 : 0) > 1 ? ` = ${s[i].toplam}` : ''}` : s[i].toplam}.` }
    : { tur: 'genel', metin: 'Sağdan başla, basamakları sırayla topla.' };
}

/** Çözümün satırları, sağdan sola. */
export const yol = ({ sayilar }) => toplaCoz(sayilar).map((x, i) =>
  `${ilkBuyuk(BASAMAK[i])}: ${sutunYazisi(x)}${x.rakamlar.length + (x.giren ? 1 : 0) > 1 ? ` = ${x.toplam}` : ''}.${x.cikan ? ` ${x.yazilan} yaz, elde ${x.cikan}.` : ''}`);

export const ipucu = ({ sayilar }) => {
  const s = toplaCoz(sayilar);
  return `Sağdan başla: ${sutunYazisi(s[0])}. ${s.slice(0, -1).some((x) => x.cikan) || s.at(-1).rakamlar.length === 0 ? 'Eldeleri üste yazdım.' : 'Bu işlemde elde yok.'}`;
};

/** Birlikte yap adımları. sonra: adım bitince tabloda görünecek sütun sayısı ve elde. */
export function adimlar(sayilar) {
  const s = toplaCoz(sayilar);
  const liste = [];
  s.forEach((x, i) => {
    if (!x.rakamlar.length) return; // yalnızca eldeden gelen baştaki rakam kendiliğinden yazılır
    liste.push({ sutun: i, soru: `${ilkBuyuk(BASAMAK[i])}: ${sutunYazisi(x)}${x.rakamlar.length + (x.giren ? 1 : 0) > 1 ? ' =' : ', kaç yazılır?'}`, cevap: x.toplam, yazar: x.cikan ? null : 'sonuc' });
    if (x.cikan) {
      liste.push({ sutun: i, soru: `${x.toplam} ${BASAMAK[i]}. Kutuya kaç yazılır?`, cevap: x.yazilan, yazar: 'sonuc', birlikler: i === 0 ? x.toplam : null });
      liste.push({ sutun: i, soru: `Elde kaç ${BASAMAK[i + 1]} var?`, cevap: x.cikan, yazar: 'not', birlikler: i === 0 ? x.toplam : null });
    }
  });
  return liste;
}

// Gör. nesne: çizilecek çokluklar. once/sonra: düğmeye basınca değişen çokluk. alt: alt alta işlem, bitmiş sütun sayısıyla.
const GOR = {
  1: [
    { metin: 'Manavda 10 elma bir kasaya konur. Haydi koyalım!', once: { b: 10 }, sonra: { o: 1 }, dugme: '10 elmayı kasaya koy', oldu: '10 birlik, 1 onluk oldu.' },
    { metin: '24 elma: 2 onluk kasa ve 4 birlik.', nesne: [24] },
    { metin: '24 elmaya 13 elma daha ekleyelim. Kasaları kasalarla, tekleri teklerle toplarız.', nesne: [24, 13] },
    { metin: 'Alt alta yazarız. Sağdan, birliklerden başlarız: 4 + 3 = 7.', alt: [[24, 13], 1] },
    { metin: 'Sonra onluklar: 2 + 1 = 3. Sonuç 37.', alt: [[24, 13], 2] },
    { metin: '24 ve 13 toplanandır. 37 toplamdır.', islem: '24 + 13 = 37' },
  ],
  2: [
    { metin: '27 + 15: birlikler 7 + 5 = 12 oldu. 10 tanesi bir kasa eder.', once: { o: 3, b: 12 }, sonra: { o: 4, b: 2 }, dugme: '10 elmayı kasaya koy', oldu: 'Yeni bir onluk kasa geldi. Buna "elde 1" deriz.' },
    { metin: '12 birliğin 2 tanesi yazılır. Elde 1, onlukların üstüne yazılır.', alt: [[27, 15], 1] },
    { metin: 'Onlukları toplarken eldeyi unutma: 2 + 1 + 1 = 4.', alt: [[27, 15], 2] },
    { metin: 'Onluklar da 10 olabilir: 5 + 7 = 12. 10 onluk, 1 yüzlük eder.', alt: [[52, 73], 3] },
  ],
  3: [
    { metin: '10 onluk kasa, 1 yüzlük eder. 231 sayısı: 2 yüzlük, 3 onluk, 1 birlik.', nesne: [231] },
    { metin: 'Sıra hep aynı: önce birlikler. 1 + 5 = 6.', alt: [[231, 145], 1] },
    { metin: 'Sonra onluklar, sonra yüzlükler: 3 + 4 = 7. Sonra 2 + 1 = 3.', alt: [[231, 145], 3] },
    { metin: 'Kısa sayıyı sağa yasla. Birlik birliğin altına gelir.', alt: [[342, 25], 3] },
  ],
  4: [
    { metin: 'Birliklerde elde: 6 + 7 = 13. 3 yaz, elde 1.', alt: [[256, 137], 1] },
    { metin: 'Eldeyi onluklara ekle: 5 + 3 + 1 = 9.', alt: [[256, 137], 3] },
    { metin: 'Onluklarda elde: 6 + 7 = 13. Elde 1, yüzlüklere gider.', alt: [[264, 172], 3] },
    { metin: 'Bazen ikisinde de elde olur. Her eldeyi hemen üste yaz.', alt: [[278, 156], 3] },
  ],
  5: [
    { metin: 'Üç sayı da aynı yolla toplanır. Birlikler: 4 + 1 + 2 = 7.', alt: [[24, 31, 12], 1] },
    { metin: 'Onluklar: 2 + 3 + 1 = 6.', alt: [[24, 31, 12], 2] },
    { metin: 'Önce 10 eden ikiliyi bul: 8 + 2 = 10. Sonra 10 + 5 = 15.', alt: [[28, 15, 32], 1] },
    { metin: 'Elde bazen 2 olur: 8 + 9 + 7 = 24. 4 yaz, elde 2.', alt: [[28, 39, 47], 3] },
    { metin: 'Sayıların yeri değişse de toplam değişmez.', liste: ['12 + 24 = 36', '24 + 12 = 36'] },
  ],
};

const seviye = (no, ad) => ({ no, ad, bilgiler: Object.keys(TUR[no]).map((t) => `toplama:${no}/${t}`), gor: GOR[no] });

export const toplama = {
  id: 'toplama',
  seviyeler: [
    seviye(1, 'İki basamaklı, eldesiz'),
    seviye(2, 'İki basamaklı, eldeli'),
    seviye(3, 'Üç basamaklı, eldesiz'),
    seviye(4, 'Üç basamaklı, eldeli'),
    seviye(5, 'Üç sayının toplamı'),
  ],
  soruYap,
  yanlisTani,
  yol,
  ipucu,
  adimlar,
};
