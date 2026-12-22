// Çıkarma (Bakkal). Sonuç hiçbir zaman eksi olmaz.
import { tamSayi } from '../motor/rastgele.js';
import { BASAMAK, cikarCoz, haneSayisi, ilkYanlis, rakam, uyan } from './islem.js';
import { ilkBuyuk } from './metin.js';

const iki = (rng) => tamSayi(rng, 11, 99);
const uc = (rng) => tamSayi(rng, 101, 999);
const ikiIki = (r) => [iki(r), iki(r)];
const ucUc = (r) => [uc(r), uc(r)];
const ucIki = (r) => [uc(r), iki(r)];
/** Bozma gereken sütunlar, ör. "10": birlikler için onluk bozulur. */
const bozma = ([a, b]) => cikarCoz(a, b).map((x) => (x.boz.length ? 1 : 0)).join('');
const bozmasiz = (s) => !bozma(s).includes('1');
const ortaSifir = ([a]) => rakam(a, 1) === 0;

const TUR = {
  1: {
    yuvarlak: [ikiIki, (s) => bozmasiz(s) && s[1] % 10 === 0 && s[0] - s[1] > 9],
    'sifir-kalan': [ikiIki, (s) => bozmasiz(s) && s[1] % 10 !== 0 && (s[0] - s[1]) % 10 === 0 && s[0] !== s[1]],
    tek: [ikiIki, (s) => bozmasiz(s) && s[0] - s[1] < 10 && s[0] !== s[1]],
    genel: [ikiIki, (s) => bozmasiz(s) && s[1] % 10 !== 0 && (s[0] - s[1]) % 10 !== 0 && s[0] - s[1] > 9],
  },
  2: {
    'sonu-sifir': [ikiIki, (s) => bozma(s) === '10' && s[0] % 10 === 0],
    tek: [ikiIki, (s) => bozma(s) === '10' && s[0] % 10 !== 0 && s[0] - s[1] < 10],
    kucuk: [ikiIki, (s) => bozma(s) === '10' && s[0] % 10 !== 0 && s[0] - s[1] > 9 && s[0] < 60],
    buyuk: [ikiIki, (s) => bozma(s) === '10' && s[0] % 10 !== 0 && s[0] - s[1] > 9 && s[0] >= 60],
  },
  3: {
    genel: [ucUc, (s) => bozmasiz(s) && !String(s[0] - s[1]).includes('0') && s[0] - s[1] > 99 && s[1] % 10 !== 0],
    'sifir-kalan': [ucUc, (s) => bozmasiz(s) && String(s[0] - s[1]).includes('0') && s[0] !== s[1]],
    yuvarlak: [ucUc, (s) => bozmasiz(s) && s[1] % 10 === 0 && !String(s[0] - s[1]).includes('0')],
    ikili: [ucIki, bozmasiz],
  },
  4: {
    onluk: [ucUc, (s) => bozma(s) === '100' && !ortaSifir(s)],
    yuzluk: [ucUc, (s) => bozma(s) === '010' && !ortaSifir(s)],
    ikisi: [ucUc, (s) => bozma(s) === '110' && !ortaSifir(s)],
    ikili: [ucIki, (s) => bozma(s).includes('1') && !ortaSifir(s)],
  },
  5: {
    'iki-kez': [ucUc, (s) => ortaSifir(s) && s[0] % 10 !== 0 && bozma(s)[0] === '1'],
    yuzluk: [ucUc, (s) => ortaSifir(s) && bozma(s) === '010'],
    'tam-yuz': [(r) => [tamSayi(r, 2, 9) * 100, uc(r)], (s) => bozma(s)[0] === '1'],
    ikili: [(r) => [tamSayi(r, 1, 9) * 100 + tamSayi(r, 0, 9), iki(r)], (s) => bozma(s)[0] === '1'],
  },
};

function soruYap(anahtar, rng) {
  const [no, ad] = anahtar.split(':')[1].split('/');
  const [uret, kosul] = TUR[no][ad];
  const sayilar = uyan(() => uret(rng), (s) => s[0] > s[1] && kosul(s));
  const metin = sayilar.join(' − ');
  return { anahtar, kimlik: metin, islem: '−', sayilar, cevap: sayilar[0] - sayilar[1], metin, hane: haneSayisi(sayilar[0]) };
}

/** Sütunların bir bölümünde aynı yanlış yapılınca çıkan sonuçlar: sonuç → ilk yanlış sütun. */
function sonuclar(a, b, yanlisSutun) {
  const s = cikarCoz(a, b);
  const bozulan = s.map((x, i) => i).filter((i) => s[i].boz.length || rakam(a, i) < rakam(b, i));
  const m = new Map();
  for (let k = 1; k < 2 ** bozulan.length; k++) {
    const secilen = bozulan.filter((_, j) => k & (2 ** j));
    const n = yanlisSutun(secilen);
    if (n !== null && n !== a - b && s[secilen[0]].boz.length && !m.has(n)) m.set(n, secilen[0]);
  }
  return m;
}

/** Seçilen sütunlarda bozmak yerine küçükten büyüğü ters çıkarır. */
function tersCikar(a, b, sutunlar) {
  const ust = [0, 1, 2].map((i) => rakam(a, i));
  let n = 0;
  for (let i = 0; i < haneSayisi(a); i++) {
    let f = ust[i] - rakam(b, i);
    if (f < 0) {
      if (sutunlar.includes(i)) f = -f;
      else {
        let k = i + 1;
        while (ust[k] === 0) k++;
        if (k > 2) return null;
        for (; k > i; k--) { ust[k]--; ust[k - 1] += 10; }
        f = ust[i] - rakam(b, i);
      }
    }
    n += f * 10 ** i;
  }
  return n;
}

function yanlisTani({ sayilar: [a, b], cevap }, yanit) {
  const s = cikarCoz(a, b);
  const ters = sonuclar(a, b, (x) => tersCikar(a, b, x)).get(yanit);
  if (ters !== undefined) {
    const u = rakam(a, ters), alt = rakam(b, ters);
    return { tur: 'ters-cikarma', metin: `${u} ${BASAMAK[ters]}, ${alt} ${BASAMAK[ters]} için yetmez. ${alt} − ${u} yapmayız. Bir ${BASAMAK[ters + 1]} bozarız: ${s[ters].ust} − ${s[ters].alt} = ${s[ters].fark}.` };
  }
  const azalmadi = sonuclar(a, b, (x) => cevap + x.reduce((t, i) => t + 10 ** (i + 1), 0)).get(yanit);
  if (azalmadi !== undefined)
    return { tur: 'bozulan-azalmadi', metin: `Bir ${BASAMAK[azalmadi + 1]} bozunca ${BASAMAK[azalmadi + 1]} sayısı 1 azalır. Onu üste yazmayı unutma.` };
  if (yanit === a + b) return { tur: 'toplama', metin: 'Toplama yapmışsın. İşarete bak: − çıkarma demek.' };
  const i = ilkYanlis(cevap, yanit);
  return s[i]
    ? { tur: 'sutun', metin: `${ilkBuyuk(BASAMAK[i])} basamağına bak: ${s[i].ust} − ${s[i].alt} = ${s[i].fark}.` }
    : { tur: 'genel', metin: 'Fark, eksilen sayıdan büyük olamaz.' };
}

const yol = ({ sayilar: [a, b] }) => cikarCoz(a, b)
  .filter((x, i) => i < haneSayisi(b) || x.ust)
  .map((x, i) => `${ilkBuyuk(BASAMAK[i])}: ${x.boz.length ? `${x.boz.map((k) => `bir ${BASAMAK[k]} boz`).join(', ')}. ` : ''}${x.ust} − ${x.alt} = ${x.fark}.`);

const ipucu = ({ sayilar: [a, b] }) => {
  const s = cikarCoz(a, b);
  return s.some((x) => x.boz.length)
    ? `Bozulanları üste yazdım. Sağdan başla: ${s[0].ust} − ${s[0].alt}.`
    : `Sağdan başla: ${s[0].ust} − ${s[0].alt}. Onluk bozmaya gerek yok.`;
};

/** Birlikte yap adımları. notlar: adım bitince üstlere yazılacaklar { basamak: sayı }. */
function adimlar([a, b], soruSor) {
  const ust = [0, 1, 2].map((i) => rakam(a, i));
  const liste = [];
  cikarCoz(a, b).forEach((x, i) => {
    if (i >= haneSayisi(b) && !x.ust) return;
    const bas = BASAMAK[i];
    if (soruSor && i < haneSayisi(a) - 1)
      liste.push({
        sutun: i,
        soru: `${ust[i]} ${bas}. ${x.alt} ${bas} çıkarmaya yeter mi?`,
        cevap: x.boz.length ? 0 : 1,
        dogrusu: x.boz.length ? 'yetmez' : 'yeter',
        siklar: [{ deger: 1, metin: 'Yeter' }, { deger: 0, metin: 'Yetmez, bozalım' }],
      });
    for (const k of x.boz) {
      const eski = ust[k];
      ust[k]--;
      ust[k - 1] += 10;
      const atla = k - 1 > i ? `Hiç ${BASAMAK[k - 1]} yok. ` : '';
      liste.push({ sutun: k, soru: `${atla}Bir ${BASAMAK[k]} bozduk. ${eski} ${BASAMAK[k]} vardı, kaç kaldı?`, cevap: ust[k], notlar: { [k]: ust[k] } });
      liste.push({ sutun: k - 1, soru: `10 ${BASAMAK[k - 1]} geldi. Şimdi kaç ${BASAMAK[k - 1]} var?`, cevap: ust[k - 1], notlar: { [k - 1]: ust[k - 1] } });
    }
    liste.push({ sutun: i, soru: `${ilkBuyuk(bas)}: ${x.ust} − ${x.alt} =`, cevap: x.fark, yazar: 'sonuc' });
  });
  return liste;
}

const GOR = {
  1: [
    { metin: 'Cüzdanda 58 lira var: 5 onluk ve 8 birlik.', nesne: [58] },
    { metin: 'Bakkala 23 lira ödeyelim. Önce birlikler: 8 − 3 = 5.', alt: [[58, 23], 1] },
    { metin: 'Sonra onluklar: 5 − 2 = 3. Geriye 35 lira kaldı.', alt: [[58, 23], 2] },
    { metin: '58 eksilendir, 23 çıkandır, 35 farktır.', islem: '58 − 23 = 35' },
    { metin: 'Doğru mu diye bakalım. Farka çıkanı ekle, eksileni bul.', islem: '35 + 23 = 58' },
  ],
  2: [
    { metin: '52 liramız var, 27 lira ödeyeceğiz. 2 birlik, 7 birlik için yetmez.', once: { o: 5, b: 2 }, sonra: { o: 4, b: 12 }, dugme: 'Bir onluğu boz', oldu: 'Bir onluk, 10 birlik oldu. Paramız aynı: 52 lira.' },
    { metin: '5 onluk 4 kaldı, 2 birlik 12 oldu. Üste yazarız: 12 − 7 = 5.', alt: [[52, 27], 1] },
    { metin: 'Onluklar artık 4: 4 − 2 = 2. Fark 25.', alt: [[52, 27], 2] },
    { metin: 'Dikkat: hep üstteki sayıdan alttakini çıkarırız. Yetmezse onluk bozarız.', alt: [[60, 34], 2] },
  ],
  3: [
    { metin: '375 lira: 3 yüzlük, 7 onluk, 5 birlik.', nesne: [375] },
    { metin: 'Yine sağdan başlarız: 5 − 2 = 3.', alt: [[375, 142], 1] },
    { metin: 'Sonra onluklar 7 − 4 = 3. Sonra yüzlükler 3 − 1 = 2.', alt: [[375, 142], 3] },
    { metin: 'Kısa sayıyı sağa yasla. Yüzlükten çıkan yoksa aynen iner.', alt: [[468, 25], 3] },
  ],
  4: [
    { metin: 'Birlikler yetmiyor: bir onluk boz. 13 − 8 = 5.', alt: [[463, 128], 1] },
    { metin: 'Onluklar 5 kaldı: 5 − 2 = 3. Yüzlükler: 4 − 1 = 3.', alt: [[463, 128], 3] },
    { metin: 'Onluklar yetmiyor: bir yüzlük boz, 10 onluk gelir. 13 − 6 = 7.', alt: [[437, 162], 3] },
    { metin: 'Bazen ikisini de bozarız. Her değişeni üste yaz.', alt: [[523, 178], 3] },
  ],
  5: [
    { metin: '402 liradan 157 lira ödeyeceğiz. Birlik yetmiyor ama hiç onluk yok! Önce yüzlüğü boz.', once: { y: 4, o: 0, b: 2 }, sonra: { y: 3, o: 10, b: 2 }, dugme: 'Bir yüzlüğü boz', oldu: 'Bir yüzlük, 10 onluk oldu.' },
    { metin: 'Şimdi onluk var. Bir tanesini boz.', once: { y: 3, o: 10, b: 2 }, sonra: { y: 3, o: 9, b: 12 }, dugme: 'Bir onluğu boz', oldu: '3 yüzlük, 9 onluk, 12 birlik. Para hâlâ 402 lira.' },
    { metin: 'Şimdi çıkaralım: 12 − 7 = 5. Sonra 9 − 5 = 4. Sonra 3 − 1 = 2.', alt: [[402, 157], 3] },
    { metin: 'Sonunda iki sıfır olsa da yol aynı.', alt: [[500, 237], 3] },
  ],
};

const seviye = (no, ad) => ({ no, ad, bilgiler: Object.keys(TUR[no]).map((t) => `cikarma:${no}/${t}`), gor: GOR[no] });

export const cikarma = {
  id: 'cikarma',
  seviyeler: [
    seviye(1, 'İki basamaklı, bozmadan'),
    seviye(2, 'İki basamaklı, onluk bozarak'),
    seviye(3, 'Üç basamaklı, bozmadan'),
    seviye(4, 'Üç basamaklı, bozarak'),
    seviye(5, 'Ortasında sıfır olanlar'),
  ],
  soruYap,
  yanlisTani,
  yol,
  ipucu,
  adimlar,
};
