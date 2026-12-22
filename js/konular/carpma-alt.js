// Alt alta çarpma: Fırın 6-8. seviyeler. Çarpım her zaman 1000'den küçük.
import { tamSayi } from '../motor/rastgele.js';
import { BASAMAK, carpCoz, haneSayisi, ilkYanlis, rakam, uyan } from './islem.js';
import { ilkBuyuk } from './metin.js';

const iki = (r) => tamSayi(r, 11, 99);
const uc = (r) => tamSayi(r, 101, 499);
const tek = (r) => tamSayi(r, 2, 9);
/** Elde çıkan sütunlar, baştaki rakama inen elde dahil. 24 × 3 → "10". */
const elde = ([a, b]) => carpCoz(a, b).slice(0, haneSayisi(a)).map((x) => (x.cikan ? 1 : 0)).join('');
const sifirsiz = ([a]) => !String(a).includes('0');

const TUR = {
  6: {
    eldesiz: [(r) => [iki(r), tek(r)], (s) => elde(s) === '00'],
    birlik: [(r) => [iki(r), tek(r)], (s) => elde(s) === '10'],
    onluk: [(r) => [iki(r), tek(r)], (s) => elde(s) === '01'],
    ikisi: [(r) => [iki(r), tek(r)], (s) => elde(s) === '11'],
  },
  7: {
    eldesiz: [(r) => [uc(r), tek(r)], (s) => elde(s) === '000' && sifirsiz(s)],
    'tek-elde': [(r) => [uc(r), tek(r)], (s) => ['100', '010'].includes(elde(s)) && sifirsiz(s)],
    'iki-elde': [(r) => [uc(r), tek(r)], (s) => elde(s) === '110' && sifirsiz(s)],
    'orta-sifir': [(r) => [tamSayi(r, 1, 4) * 100 + tek(r), tek(r)], () => true],
  },
  8: {
    yuvarlak: [(r) => [iki(r), tamSayi(r, 2, 9) * 10], ([a]) => a % 10 !== 0],
    eldesiz: [(r) => [iki(r), iki(r)], ([a, b]) => b % 10 !== 0 && kisimlar(a, b).every((x) => !/1/.test(elde([a, x])))],
    'bir-elde': [(r) => [iki(r), iki(r)], ([a, b]) => b % 10 !== 0 && kisimlar(a, b).filter((x) => /1/.test(elde([a, x]))).length === 1],
    'cok-elde': [(r) => [iki(r), iki(r)], ([a, b]) => b % 10 !== 0 && kisimlar(a, b).every((x) => /1/.test(elde([a, x])))],
  },
};
const kisimlar = (a, b) => [rakam(b, 0), rakam(b, 1)];
/** 23 × 14 → [92, 230]: önce birlik, sonra onluk ile çarpım. */
export const araCarpimlar = (a, b) => [a * rakam(b, 0), a * rakam(b, 1) * 10];

export const altTurleri = (no) => Object.keys(TUR[no]).map((t) => `carpma:${no}/${t}`);

export function altSoruYap(anahtar, rng) {
  const [no, ad] = anahtar.split(':')[1].split('/');
  const [uret, kosul] = TUR[no][ad];
  const sayilar = uyan(() => uret(rng), (s) => s[0] * s[1] < 1000 && kosul(s));
  const metin = sayilar.join(' × ');
  return { anahtar, kimlik: metin, islem: '×', sayilar, cevap: sayilar[0] * sayilar[1], metin, hane: 3, aralar: no === '8' };
}

const sutunYazisi = (x, b) => (x.rakam === null ? `elde ${x.giren}` : `${b} × ${x.rakam}${x.giren ? ` + ${x.giren}` : ''}`);

/** Eldeleri unutunca çıkan sonuç. */
const eldesiz = (a, b) => [...String(a)].reverse().reduce((t, r, i, d) =>
  t + (i === d.length - 1 ? r * b : (r * b) % 10) * 10 ** i, 0);

export function altYanlisTani({ sayilar: [a, b], cevap }, yanit) {
  if (yanit === a + b) return { tur: 'toplama', metin: 'Toplama yapmışsın. İşarete bak: × çarpma demek.' };
  if (b > 9) {
    const [bir, on] = araCarpimlar(a, b);
    if (yanit === bir + on / 10 && on)
      return { tur: 'kaydirma', metin: `${rakam(b, 1)} aslında ${rakam(b, 1)} onluk: ${a} × ${rakam(b, 1) * 10} = ${on}. İkinci satırın sonuna 0 gelir.` };
    if (yanit === bir || yanit === on)
      return { tur: 'eksik-satir', metin: `İki çarpımı da topla: ${bir} + ${on} = ${cevap}.` };
    if (yanit === rakam(a, 0) * rakam(b, 0) + rakam(a, 1) * rakam(b, 1) * 100)
      return { tur: 'capraz', metin: `${a} sayısının tamamını önce ${rakam(b, 0)} ile, sonra ${rakam(b, 1) * 10} ile çarp.` };
    return { tur: 'genel', metin: `İki adımda yap: ${a} × ${rakam(b, 0)} = ${bir}, sonra ${a} × ${rakam(b, 1) * 10} = ${on}.`.replace(', sonra', '. Sonra') };
  }
  const s = carpCoz(a, b);
  const i = s.findIndex((x) => x.cikan);
  if (yanit === eldesiz(a, b))
    return { tur: 'elde-unutma', metin: `${sutunYazisi(s[i], b)} = ${s[i].toplam}. ${s[i].yazilan} yazılır, elde ${s[i].cikan} kalır. Çarptıktan sonra eldeyi eklemeyi unutmuşsun.` };
  if (Math.abs(yanit - cevap) === a)
    return { tur: 'sira', metin: `${a} sayısını ${b} kez alacaktın, ${yanit < cevap ? b - 1 : b + 1} kez almışsın.` };
  const k = ilkYanlis(cevap, yanit);
  return s[k]
    ? { tur: 'sutun', metin: `${ilkBuyuk(BASAMAK[k])} basamağına bak: ${sutunYazisi(s[k], b)}${s[k].rakam === null ? '' : ` = ${s[k].toplam}`}.` }
    : { tur: 'genel', metin: 'Sağdan başla, her basamağı sırayla çarp.' };
}

function yol({ sayilar: [a, b] }) {
  if (b > 9) {
    const [bir, on] = araCarpimlar(a, b);
    return [`${a} × ${rakam(b, 0)} = ${bir}.`, `${a} × ${rakam(b, 1) * 10} = ${on}.`, `${bir} + ${on} = ${a * b}.`];
  }
  return carpCoz(a, b).map((x, i) => (x.rakam === null ? `${ilkBuyuk(BASAMAK[i])}: elde ${x.giren} iner.`
    : `${ilkBuyuk(BASAMAK[i])}: ${sutunYazisi(x, b)} = ${x.toplam}.${x.cikan ? ` ${x.yazilan} yaz, elde ${x.cikan}.` : ''}`));
}

function ipucu({ sayilar: [a, b] }) {
  if (b > 9) return `${b} = ${b - (b % 10)} + ${b % 10}. Önce ${a} × ${rakam(b, 0)}, sonra ${a} × ${rakam(b, 1) * 10}. Sonunda ikisini topla.`;
  const s = carpCoz(a, b);
  return `Sağdan başla: ${sutunYazisi(s[0], b)}. ${s.some((x) => x.cikan) ? 'Eldeleri üste yazdım.' : 'Bu işlemde elde yok.'}`;
}

function adimlar([a, b]) {
  if (b > 9) {
    const [bir, on] = araCarpimlar(a, b);
    return [
      { sutun: 0, soru: `Önce birlik: ${a} × ${rakam(b, 0)} =`, cevap: bir, yazar: 'ara0' },
      { sutun: 0, soru: `Sonra onluk: ${a} × ${rakam(b, 1) * 10} =`, cevap: on, yazar: 'ara1' },
      { sutun: 0, soru: `Topla: ${bir} + ${on} =`, cevap: a * b, yazar: 'hepsi' },
    ];
  }
  const liste = [];
  carpCoz(a, b).forEach((x, i) => {
    if (x.rakam === null) return;
    liste.push({ sutun: i, soru: `${ilkBuyuk(BASAMAK[i])}: ${sutunYazisi(x, b)} =`, cevap: x.toplam, yazar: x.cikan ? null : 'sonuc' });
    if (x.cikan) {
      liste.push({ sutun: i, soru: `${x.toplam} ${BASAMAK[i]}. Kutuya kaç yazılır?`, cevap: x.yazilan, yazar: 'sonuc' });
      liste.push({ sutun: i, soru: `Elde kaç ${BASAMAK[i + 1]} var?`, cevap: x.cikan, yazar: 'not' });
    }
  });
  return liste;
}

export const ALT_GOR = {
  6: [
    { metin: '23 × 3 için sayıyı ayır: 20 × 3 = 60 ve 3 × 3 = 9. Topla: 60 + 9 = 69.', islem: '23 × 3 = 69' },
    { metin: 'Alt alta da aynısı. Sağdan başla: 3 × 3 = 9.', alt: [[23, 3], 1] },
    { metin: 'Sonra onluklar: 3 × 2 = 6. Sonuç 69.', alt: [[23, 3], 2] },
    { metin: 'Bazen elde olur: 3 × 4 = 12. 2 yaz, elde 1.', alt: [[24, 3], 1] },
    { metin: 'Önce çarp, sonra eldeyi ekle: 3 × 2 = 6. Sonra 6 + 1 = 7.', alt: [[24, 3], 2] },
  ],
  7: [
    { metin: 'Üç basamakta da yol aynı: birlik, onluk, yüzlük.', alt: [[213, 3], 3] },
    { metin: 'Elde varsa hemen üste yaz: 4 × 6 = 24. 4 yaz, elde 2.', alt: [[126, 4], 1] },
    { metin: '4 × 2 = 8. Sonra 8 + 2 = 10. 0 yaz, elde 1.', alt: [[126, 4], 2] },
    { metin: '4 × 1 = 4. Sonra 4 + 1 = 5. Sonuç 504.', alt: [[126, 4], 3] },
    { metin: 'Ortadaki 0 seni şaşırtmasın: 3 × 0 = 0, ama eldeyi yine ekle.', alt: [[204, 3], 3] },
  ],
  8: [
    { metin: '14 = 10 + 4. Demek 23 sayısını önce 4 ile, sonra 10 ile çarparız.', islem: '23 × 14' },
    { metin: 'Birinci satır: 23 × 4 = 92.', alt: [[23, 14], 1] },
    { metin: 'İkinci satır: 23 × 10 = 230. Onlukla çarptık, sonuna 0 gelir.', alt: [[23, 14], 2] },
    { metin: 'İki satırı topla: 92 + 230 = 322.', alt: [[23, 14], 3] },
  ],
};

export const carpmaAlt = { soruYap: altSoruYap, yol, ipucu, adimlar };
