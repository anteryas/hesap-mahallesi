// Bölme (Pastane). Bölünen en çok 100 (5. seviyede 10'a bölmede 990). Sıfıra bölme hiç yoktur.
import { acikSeviye } from '../motor/ilerleme.js';
import { secim, tamSayi } from '../motor/rastgele.js';
import { bolCoz } from './islem.js';

const arasi = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
// Bir sayıyla bölme, o sayının Fırın'daki çarpım seviyesi geçilince açılır.
const FIRIN_SEVIYESI = { 2: 1, 5: 1, 10: 1, 3: 2, 4: 2, 9: 3, 6: 4, 7: 4, 8: 4 };
// Büyük, bölme seviyesini elle açtıysa bu koşul aranmaz.
export const acikBolenler = (kayit) =>
  Object.keys(FIRIN_SEVIYESI).map(Number).filter((d) => kayit.seviye.bolme?.elle || acikSeviye(kayit, 'carpma') > FIRIN_SEVIYESI[d]);

// 3. seviye: bölüm iki basamaklı. duz: onluklar tam bölünür (84 ÷ 4). artan: onluktan artar (72 ÷ 4).
const ucuncu = (d, tur) => arasi(11, Math.floor(99 / d)).map((q) => q * d)
  .filter((n) => (Math.floor(n / 10) % d === 0) === (tur === 'duz'));
// 4. seviye: bölüm tek basamaklı, kalan var.
const dorduncu = (d, tur) => (tur === 'kucuk' ? arasi(2, 5) : arasi(6, 9)).flatMap((q) => arasi(1, d - 1).map((r) => q * d + r));

const TUR = {
  1: arasi(2, 5).flatMap((d) => arasi(2, 5).map((q) => `${q * d}/${d}`)),
  2: arasi(2, 10).flatMap((d) => arasi(2, 10).map((q) => `${q * d}/${d}`)),
  3: arasi(2, 9).flatMap((d) => ['duz', 'artan'].filter((t) => ucuncu(d, t).length).map((t) => `${t}/${d}`)),
  4: arasi(2, 9).flatMap((d) => ['kucuk', 'buyuk'].map((t) => `${t}/${d}`)),
  5: ['iki/10', 'uc/10', 'yuz/10'],
};
const bolen = (k) => Number(k.split('/').at(-1));

function soruYap(anahtar, rng) {
  const [no, ad, sonu] = anahtar.split(':')[1].split('/');
  const d = Number(sonu);
  const n = no === '3' ? secim(rng, ucuncu(d, ad)) : no === '4' ? secim(rng, dorduncu(d, ad))
    : no === '5' ? { iki: () => tamSayi(rng, 2, 9) * 10, uc: () => tamSayi(rng, 1, 9) * 100 + tamSayi(rng, 1, 9) * 10, yuz: () => tamSayi(rng, 1, 9) * 100 }[ad]()
      : Number(ad);
  const q = Math.floor(n / d), r = n % d;
  const metin = `${n} ÷ ${d}`;
  return {
    anahtar, kimlik: metin, tur: { 1: 'paylas', 2: 'ters', 3: 'kalansiz', 4: 'kalanli', 5: 'on' }[no],
    n, d, q, r, metin,
    // Kalanlı bölmede iki sayı tek cevapta tutulur: bölüm × 100 + kalan.
    cevap: no === '4' ? q * 100 + r : q,
    sonuc: no === '4' ? `${q}, kalan ${r}` : String(q),
  };
}

function yanlisTani({ tur, n, d, q, r }, yanit) {
  if (tur === 'kalanli') {
    const bolum = Math.floor(yanit / 100), kalan = yanit % 100;
    if (bolum * d + kalan === n && kalan >= d)
      return { tur: 'buyuk-kalan', metin: `Kalan ${kalan} olamaz, çünkü içinde bir ${d} daha var. Kalan bölenden küçük olur.` };
    if (bolum === r && kalan === q) return { tur: 'yer', metin: `Yerleri değişmiş. Bölüm ${q}, kalan ${r}.` };
    if (bolum === q) return { tur: 'kalan', metin: `Bölüm doğru! Kalan: ${n} − ${q * d} = ${r}.` };
    if (bolum * d > n) return { tur: 'fazla', metin: `${bolum} × ${d} = ${bolum * d}. Bu, ${n} sayısından büyük. Bir azını dene.` };
    return { tur: 'genel', metin: `${q} × ${d} = ${q * d}. Kalan: ${n} − ${q * d} = ${r}.` };
  }
  if (tur === 'on') {
    if (yanit === n) return { tur: 'sifir', metin: `10'a bölünce sondaki bir 0 gider: ${n} ÷ 10 = ${q}.` };
    if (yanit * 10 === q) return { tur: 'cok-sifir', metin: `Yalnızca bir 0 gider: ${n} ÷ 10 = ${q}.` };
    return { tur: 'genel', metin: `${n} içinde ${q} tane onluk var.` };
  }
  if (yanit === n - d) return { tur: 'cikarma', metin: `${n} − ${d} = ${yanit}. Bu çıkarma. ÷ eşit paylaştırma demek.` };
  if (yanit === n * d) return { tur: 'carpma', metin: 'Çarpma yapmışsın. İşarete bak: ÷ bölme demek.' };
  if (yanit === 0) return { tur: 'genel', metin: `${q} × ${d} = ${n}. Demek ${n} ÷ ${d} = ${q}.` };
  const c = yanit * d;
  return c < n
    ? { tur: 'eksik', metin: `${yanit} × ${d} = ${c}. ${n} için ${n - c} eksik kaldı.` }
    : { tur: 'fazla', metin: `${yanit} × ${d} = ${c}. Bu, ${n} sayısından fazla.` };
}

/** Çözümün satırları. */
export function yol({ tur, n, d, q, r }) {
  if (tur === 'kalanli') return [`${n} içinde en çok ${q} tane ${d} var: ${q} × ${d} = ${q * d}.`, `Kalan: ${n} − ${q * d} = ${r}.`];
  if (tur === 'kalansiz') {
    const onluk = Math.floor(q / 10) * 10;
    return n - onluk * d
      ? [`${onluk * d} ÷ ${d} = ${onluk}.`, `${n - onluk * d} ÷ ${d} = ${q - onluk}.`, `${onluk} + ${q - onluk} = ${q}.`]
      : [`${n / 10} ÷ ${d} = ${q / 10}.`, `${n / 10} onluk bölündü, sonuç ${q}.`];
  }
  if (tur === 'on') return [`${n} içinde ${q} tane onluk var. ${n} ÷ 10 = ${q}.`];
  return [`${q} × ${d} = ${n}. Demek ${n} ÷ ${d} = ${q}.`];
}

export function ipucu({ tur, n, d, q }) {
  if (tur === 'paylas') return `Bütün kurabiyeleri dağıt, sonra bir tabaktakileri say.`;
  if (tur === 'ters') return `Kendine sor: ${d} ile kaçı çarparsam ${n} olur? Her sırada ${d} kurabiye var, sıraları say.`;
  if (tur === 'on') return 'Kaç tane onluk var? Sondaki bir 0 gider.';
  if (tur === 'kalanli') return `${d} ile çarp, ${n} sayısını geçmeden en yakınını bul: ${q - 1} × ${d} = ${(q - 1) * d}. Bir ${d} daha sığar mı?`;
  const onluk = Math.floor(q / 10) * 10;
  return n - onluk * d ? `Sayıyı ayır: ${n} = ${onluk * d} + ${n - onluk * d}. İkisini de ${d} sayısına böl, sonra topla.` : `Onlukları böl: ${n / 10} ÷ ${d} kaç? Sonuna 0 koy.`;
}

/** Birlikte yap adımları. gorunen: çengelde ya da resimde kaç parça açık (adım sorulurken). */
export function adimlar({ tur, n, d, q }) {
  if (tur === 'paylas') return [
    { soru: 'Kaç kurabiye var?', cevap: n },
    { soru: 'Kaç tabak var?', cevap: d },
    { soru: 'Eşit dağıttık. Her tabakta kaç kurabiye var?', cevap: q, gorunen: 1 },
  ];
  if (tur === 'ters') return [
    { soru: `${q - 1} sıra: ${q - 1} × ${d} =`, cevap: (q - 1) * d, gorunen: q - 1 },
    { soru: `Bir sıra daha: ${(q - 1) * d} + ${d} =`, cevap: n, gorunen: q },
    { soru: `${n} içinde kaç tane ${d} var?`, cevap: q, gorunen: q },
  ];
  if (tur === 'on') return [
    { soru: `${n} içinde kaç tane onluk var?`, cevap: q },
    { soru: `Demek ${n} ÷ 10 =`, cevap: q },
    { soru: `Kontrol et: ${q} × 10 =`, cevap: n },
  ];
  return bolCoz(n, d).flatMap((x, i, hepsi) => [
    { soru: `${x.ust} içinde ${tur === 'kalanli' ? 'en çok ' : ''}kaç tane ${d} var?`, cevap: x.bolum, gorunen: 3 * i },
    { soru: `${x.bolum} × ${d} =`, cevap: x.carpim, gorunen: 3 * i + 1 },
    { soru: `${x.ust} − ${x.carpim} =${i === hepsi.length - 1 && tur === 'kalanli' ? ' Kalan' : ''}`, cevap: x.kalan, gorunen: 3 * i + 2 },
  ]);
}

const GOR = {
  1: [
    { metin: '12 kurabiyeyi 3 tabağa eşit paylaştıralım. Birer birer dağıt.', dagit: [12, 3], oldu: 'Her tabakta 4 kurabiye var. Hepsi eşit, hiç artmadı!' },
    { metin: 'Bunu bölme işaretiyle yazarız.', islem: '12 ÷ 3 = 4' },
    { metin: '12 bölünen, 3 bölen, 4 bölümdür.', islem: '12 ÷ 3 = 4' },
    { metin: 'Bir daha yapalım: 10 kurabiye, 5 tabak.', dagit: [10, 5], oldu: 'Her tabakta 2 kurabiye var: 10 ÷ 5 = 2.' },
  ],
  2: [
    { metin: '20 kurabiyeyi 5 taneli sıralara dizdik. 4 sıra oldu.', sira: [4, 5], islem: '20 ÷ 5 = 4' },
    { metin: 'Demek 20 içinde 4 tane 5 var. Çarpmayı biliyorsan bölmeyi de bilirsin!', liste: ['4 × 5 = 20', '20 ÷ 5 = 4'] },
    { metin: 'Kendine sor: 5 ile kaçı çarparsam 30 olur? 6 × 5 = 30.', sira: [6, 5], islem: '30 ÷ 5 = 6' },
    { metin: '14 içinde kaç tane 2 var? 7 × 2 = 14.', sira: [7, 2], islem: '14 ÷ 2 = 7' },
  ],
  3: [
    { metin: '48 sayısını ayır: 40 ÷ 4 = 10 ve 8 ÷ 4 = 2. Topla: 10 + 2 = 12.', islem: '48 ÷ 4 = 12' },
    { metin: 'Bölme çengelinde önce onluklara bakarız: 4 içinde 1 tane 4 var.', cengel: [48, 4, 3] },
    { metin: 'Sonra 8 iner: 8 içinde 2 tane 4 var. Bölüm 12.', cengel: [48, 4, 6] },
    { metin: '65 ÷ 5: 6 içinde 1 tane 5 var, 1 onluk artar. 5 iner, 15 olur.', cengel: [65, 5, 3] },
    { metin: '15 içinde 3 tane 5 var. Bölüm 13, kalan 0.', cengel: [65, 5, 6] },
  ],
  4: [
    { metin: '17 kurabiyeyi 5 tabağa eşit paylaştıralım.', dagit: [17, 5], oldu: 'Her tabakta 3 var, 2 kurabiye arttı. Artana "kalan" deriz.' },
    { metin: '17 içinde en çok 3 tane 5 var: 3 × 5 = 15. Kalan 17 − 15 = 2.', cengel: [17, 5, 3] },
    { metin: 'Kalan her zaman bölenden küçüktür. Büyükse bir tane daha dağıtabilirsin.', islem: '2 < 5' },
    { metin: 'Kontrol et: 3 × 5 = 15. Sonra 15 + 2 = 17. Doğru!', cengel: [17, 5, 3] },
  ],
  5: [
    { metin: '30 kurabiyeyi 10 taneli sıralara dizdik. 3 sıra oldu.', sira: [3, 10], islem: '30 ÷ 10 = 3' },
    { metin: '80 içinde 8 tane onluk var. Sondaki 0 gider.', islem: '80 ÷ 10 = 8' },
    { metin: 'Büyük sayılarda da aynı: 45 onluk 450 eder.', islem: '450 ÷ 10 = 45' },
    { metin: 'Dikkat: yalnızca bir 0 gider.', islem: '600 ÷ 10 = 60' },
  ],
};

const seviye = (no, ad) => ({ no, ad, bilgiler: TUR[no].map((t) => `bolme:${no}/${t}`), gor: GOR[no] });
const kosullu = (s) => s.no >= 2 && s.no <= 4;

export const bolme = {
  id: 'bolme',
  seviyeler: [
    seviye(1, 'Eşit paylaştırma'),
    seviye(2, 'Çarpmanın tersi'),
    seviye(3, 'Kalansız bölme'),
    seviye(4, 'Kalanlı bölme'),
    seviye(5, "10'a bölme"),
  ],
  /** Çocuğun çarpmasını öğrendiği bölenlerin bilgileri. */
  acikBilgiler(kayit, s) {
    const acik = acikBolenler(kayit);
    return kosullu(s) ? s.bilgiler.filter((k) => acik.includes(bolen(k))) : s.bilgiler;
  },
  /** 15 ÷ 5 hem 1. hem 2. seviyede ayrı bilgidir; Meydan'da ikisi aynı soru sayılır. */
  es: (anahtar) => anahtar.replace(/^bolme:[12]\//, 'bolme:'),
  /** Seviye henüz açılamıyorsa nedeni. */
  engel: (kayit, s) => (s.no >= 2 && !acikBolenler(kayit).length ? "Önce Fırın'da 1. seviyeyi geç." : null),
  /** Seviye ekranındaki not. */
  not(kayit, s) {
    const d = acikBolenler(kayit).filter((x) => s.no === 2 || x < 10).sort((a, b) => a - b);
    return kosullu(s) && d.length < (s.no === 2 ? 9 : 8)
      ? `Şimdilik bölenler: ${d.join(' ve ').replace(/ ve (?=.* ve )/g, ', ')}. Fırın'da yeni seviye geçince yenileri gelir.` : null;
  },
  soruYap,
  yanlisTani,
};
