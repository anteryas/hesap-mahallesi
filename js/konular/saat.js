// Saat okunuşları. Ekler elle yazılmış tablodan gelir, kodla türetilmez.
import { karistir, secim, tamSayi } from '../motor/rastgele.js';

const AD = ['', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];
const GECIYOR = ['', 'biri', 'ikiyi', 'üçü', 'dördü', 'beşi', 'altıyı', 'yediyi', 'sekizi', 'dokuzu', 'onu', 'on biri', 'on ikiyi'];
const VAR = ['', 'bire', 'ikiye', 'üçe', 'dörde', 'beşe', 'altıya', 'yediye', 'sekize', 'dokuza', 'ona', 'on bire', 'on ikiye'];
const DAKIKA = { 5: 'beş', 10: 'on', 15: 'çeyrek', 20: 'yirmi', 25: 'yirmi beş' };

/** Doğru kabul edilen okunuşlar, ilki tercih edilen. saat 1-12, dakika 0-55 ve 5'in katı. */
export function okunuslar(saat, dakika) {
  if (!AD[saat] || !(dakika === 0 || dakika === 30 || DAKIKA[dakika] || DAKIKA[60 - dakika]))
    throw new RangeError(`Geçersiz saat: ${saat}.${dakika}`);
  if (dakika === 0) return [AD[saat]];
  if (dakika === 30) return saat === 12 ? ['yarım', 'on iki buçuk'] : [`${AD[saat]} buçuk`];
  if (dakika < 30) return [`${GECIYOR[saat]} ${DAKIKA[dakika]} geçiyor`];
  return [`${VAR[(saat % 12) + 1]} ${DAKIKA[60 - dakika]} var`];
}

// Zaman, dakika sayısı olarak tutulur: 1-5. seviyelerde 12 saatlik kadran (0-719),
// 6. seviyede bütün gün (0-1439).
const TUR12 = 720;
const mod = (x, n) => ((x % n) + n) % n;

/** Kadrandaki saat (1-12) ve dakika. */
export const parcala = (dk) => ({ saat: Math.floor(mod(dk, TUR12) / 60) || 12, dakika: mod(dk, 60) });
export const dakikaya = (saat, dakika) => (saat % 12) * 60 + dakika;

export function okunus(dk) {
  const { saat, dakika } = parcala(dk);
  return okunuslar(saat, dakika)[0];
}
export const gunYarisi = (dk) => (dk < TUR12 ? 'öğleden önce' : 'öğleden sonra');
export const okunus24 = (dk) => `${gunYarisi(dk)} ${okunus(dk)}`;

const iki = (n) => String(n).padStart(2, '0');
export const dijital = (dk) => { const { saat, dakika } = parcala(dk); return `${saat}.${iki(dakika)}`; };
export const dijital24 = (dk) => `${iki(Math.floor(dk / 60))}.${iki(dk % 60)}`;

/** Okurken söylenen saat: 3.45 için 4 ("dörde çeyrek var"). */
export function soylenen(dk) {
  const { saat, dakika } = parcala(dk);
  return dakika > 30 ? (saat % 12) + 1 : saat;
}
const soylenenden = (saat, dakika) => mod((dakika > 30 ? saat - 1 : saat) * 60 + dakika, TUR12);
/** Yelkovanın gösterdiği sayı. */
export const yelkovanSayisi = (dk) => (mod(dk, 60) / 5) || 12;

/** Kolların yeri, sözle. Cevabı söylemez. */
export function kollar(dk) {
  const { saat, dakika } = parcala(dk);
  const akrep = dakika === 0 ? `${saat} sayısında` : `${saat} ile ${(saat % 12) + 1} arasında`;
  return `Yelkovan ${yelkovanSayisi(dk)} sayısında. Akrep ${akrep}.`;
}

// Sık yapılan yanlışlar; şık üretimi de tanıma da bunları kullanır.
const karisik = (dk) => soylenenden(yelkovanSayisi(dk), mod(dk, 60));
const yonTers = (dk) => soylenenden(soylenen(dk), mod(60 - (dk % 60), 60));

/** Doğru cevap ve yanlış şıklar, karışık sırada. */
function siklar(dk, rng) {
  const d = dk % 60;
  const onceki = mod(dk - 60, TUR12), sonraki = mod(dk + 60, TUR12);
  const liste = d === 0 || d === 30 ? [karisik(dk), sonraki, onceki, mod(dk + 120, TUR12)]
    : d > 30 ? [onceki, yonTers(dk), karisik(dk), sonraki]
      : [yonTers(dk), karisik(dk), sonraki, onceki];
  if (d % 15) for (const x of [d - 5, d + 5]) if (x % 15) liste.push(dk - d + x);
  const farkli = [...new Set(liste)].filter((x) => x !== dk);
  return karistir(rng, [dk, farkli[0], ...karistir(rng, farkli.slice(1)).slice(0, 2)]);
}

function siklar24(dk, rng) {
  const liste = [dk + 60, dk - 60, ...(dk >= TUR12 ? [dk + 120] : [])].filter((x) => x >= 60 && x < 2 * TUR12);
  return karistir(rng, [dk, mod(dk + TUR12, 2 * TUR12), secim(rng, liste)]);
}

/**
 * anahtar: "saat:3.45", "saat:dk35" (5. seviye: dakikayı okuma) ya da "saat:g15" (6. seviye: günün saati).
 * tur: oku (kadranı oku), kur (kolları çevir), yaz24 (kadrandan 24 saatlik yazılışa), oku24 (tersi).
 */
export function soruYap(anahtar, rng) {
  const k = anahtar.split(':')[1];
  if (k[0] === 'g') {
    const dk = Number(k.slice(1)) * 60 + secim(rng, [0, 15, 30, 45]);
    return rng() < 0.5
      ? { anahtar, tur: 'yaz24', cevap: dk, metin: `${okunus24(dk)}: ${dijital24(dk)}` }
      : { anahtar, tur: 'oku24', cevap: dk, metin: `${dijital24(dk)}: ${okunus24(dk)}`, siklar: siklar24(dk, rng) };
  }
  const [saat, dakika] = k.startsWith('dk') ? [tamSayi(rng, 1, 12), Number(k.slice(2))] : k.split('.').map(Number);
  const dk = dakikaya(saat, dakika);
  const soru = { anahtar, cevap: dk, metin: `${dijital(dk)}: ${okunus(dk)}` };
  if (rng() < 0.5) return { ...soru, tur: 'oku', siklar: siklar(dk, rng) };
  // Kollar başta cevapta durmasın, üst üste de binmesin.
  const bas = secim(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].filter((x) => x !== saat));
  return { ...soru, tur: 'kur', dijitalSor: rng() < 0.4, baslangic: dakikaya(bas, dakika ? 0 : 30) };
}

const yarimMetni = (dk) => (dk % 60 < 30
  ? `Yelkovan sağ yarıda: "geçiyor" deriz.`
  : `Yelkovan sol yarıda: "var" deriz.`);

/** Yanlış cevabın türü. yanit da dakika sayısıdır. */
export function yanlisTani({ tur, cevap, anahtar }, yanit) {
  if (anahtar.startsWith('saat:g')) return tani24(tur, cevap, yanit);
  const { saat, dakika } = parcala(cevap);
  const y = parcala(yanit);
  const sonra = (saat % 12) + 1;
  const kolYerDegisti = y.dakika === mod(saat * 5, 60) && y.saat === yelkovanSayisi(cevap);
  if (dakika > 30 && [60, TUR12 - 60].includes(mod(yanit - cevap, TUR12)))
    return { tur: 'onceki-saat', metin: `Saat henüz ${AD[sonra]} olmadı. Akrep ${saat} ile ${sonra} arasında. "${okunus(cevap)}" deriz.` };
  if (yanit === karisik(cevap) || kolYerDegisti)
    return { tur: 'karistirma', metin: 'Kollar karışmış. Kısa kol akrep, saati gösterir. Uzun kol yelkovan, dakikayı gösterir.' };
  if (dakika % 30 && (yanit === yonTers(cevap) || yanit === cevap - dakika + 60 - dakika))
    return { tur: 'yon', metin: yarimMetni(cevap) };
  if (y.dakika === dakika)
    return { tur: 'saat', metin: `Akrebe bak. ${dakika === 0 ? `${saat} sayısını gösteriyor.` : `${saat} ile ${sonra} arasında duruyor.`}` };
  if (y.saat === saat)
    return { tur: 'dakika', metin: dakika === 0 ? 'Tam saatte yelkovan 12 sayısında durur.'
      : `Yelkovan ${dakika / 5} sayısında. Her sayı 5 dakika: ${dakika / 5} × 5 = ${dakika}.` };
  return { tur: 'genel', metin: kollar(cevap) };
}

function tani24(tur, cevap, yanit) {
  const s = Math.floor(cevap / 60), on2 = s - 12;
  const fark = yanit - cevap;
  if (Math.abs(fark) === TUR12)
    return { tur: 'gun-yarisi', metin: s > 12 ? `Öğleden sonra saate 12 eklenir: ${on2} + 12 = ${s}.` : `Öğleden önce 12 eklenmez. Saat ${s} olarak kalır.` };
  if (s > 12 && fark === (tur === 'oku24' ? 120 : -120))
    return { tur: 'on-ekleme', metin: `10 değil 12 ekleriz: ${on2} + 12 = ${s}.` };
  if (Math.abs(fark) === 60)
    return { tur: 'onceki-saat', metin: cevap % 60 > 30 ? `Saat henüz ${s + 1} olmadı. Saat ${s}, dakika ${cevap % 60}.` : `Saat ${s}, dakika ${cevap % 60}.` };
  return { tur: 'genel', metin: `Saat ${s}, dakika ${cevap % 60}. ${s > 12 ? `${on2} + 12 = ${s}.` : ''}`.trim() };
}

/** Birlikte yap: üç örnek, her biri küçük adımlar. */
export function ornekler(no, rng) {
  if (no === 6)
    return karistir(rng, [tamSayi(rng, 7, 11), tamSayi(rng, 13, 17), tamSayi(rng, 18, 22)]).map((s) => {
      const dk = s * 60 + secim(rng, [15, 30, 45]);
      const { saat, dakika } = parcala(dk);
      return {
        dk,
        adimlar: [
          { soru: 'Akrep hangi sayıyı geçti?', cevap: saat },
          ...(s > 12 ? [{ soru: `Öğleden sonra: ${saat} + 12 =`, cevap: s, yazi: `${saat} + 12 = ${s}` }] : []),
          { soru: 'Yelkovan kaç dakikayı gösteriyor?', cevap: dakika, yazi: `${dakika} dakika` },
        ],
        son: dijital24(dk),
        sonMetin: okunus24(dk),
      };
    });
  const saatler = karistir(rng, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
  const dakikalar = { 1: [0, 0, 0], 2: [30, 30, 30], 3: [15, 15, 15], 4: [45, 45, 45],
    5: [secim(rng, [5, 10, 20, 25]), ...karistir(rng, [35, 40, 50, 55]).slice(0, 2)] }[no];
  return dakikalar.map((d, i) => {
    const dk = dakikaya(saatler[i], d);
    const adimlar = [{ soru: 'Yelkovan hangi sayıda?', cevap: yelkovanSayisi(dk), yazi: `Yelkovan ${yelkovanSayisi(dk)} sayısında.` }];
    if (d % 30) adimlar.push({
      soru: 'Yelkovan hangi yarıda?',
      cevap: d < 30 ? 0 : 1,
      dogrusu: d < 30 ? 'sağ yarı, geçiyor' : 'sol yarı, var',
      siklar: [{ deger: 1, metin: 'Sol yarı: var' }, { deger: 0, metin: 'Sağ yarı: geçiyor' }],
      yazi: d < 30 ? 'Sağ yarı: geçiyor.' : 'Sol yarı: var.',
    });
    if (no === 5) adimlar.push(d < 30
      ? { soru: '12 sayısından beri kaç dakika geçti?', cevap: d, yazi: `${d} dakika geçiyor.` }
      : { soru: '12 sayısına kaç dakika kaldı?', cevap: 60 - d, yazi: `${60 - d} dakika var.` });
    adimlar.push({
      soru: d === 0 ? 'Akrep hangi sayıda?' : d > 30 ? 'Akrep hangi sayıya yaklaşıyor?' : 'Akrep hangi sayıyı geçti?',
      cevap: soylenen(dk),
    }, {
      soru: 'Saat nasıl okunur?',
      cevap: dk,
      dogrusu: `"${okunus(dk)}"`,
      siklar: siklar(dk, rng).map((x) => ({ deger: x, metin: okunus(x) })),
    });
    return { dk, adimlar, son: dijital(dk), sonMetin: okunus(dk) };
  });
}

// Gör adımı. saat: kadrandaki zaman. yari: geçiyor/var yarıları boyalı. dakikalar: dış halkada 5, 10, 15...
// kur: çocuk kolları çevirir; hedef'e gelince "oldu" yazısı çıkar.
const d = dakikaya;
const GOR = {
  1: [
    { metin: 'Saatin iki kolu var. Kısa kol akrep: saati gösterir. Uzun kol yelkovan: dakikayı gösterir.', saat: d(3, 0) },
    { metin: 'Yelkovan 12 sayısındaysa saat tamdır. Akrep hangi sayıdaysa onu söyleriz.', saat: d(3, 0), yazi: 'üç' },
    { metin: 'Yelkovanı parmağınla bir tam tur çevir. Akrebe ne oluyor?', kur: d(3, 0), hedef: d(4, 0), oldu: 'Yelkovan bir tur attı, akrep bir sayı ilerledi. 1 saat geçti!' },
    { metin: 'Yelkovan 12 sayısında, akrep 8 sayısında.', saat: d(8, 0), yazi: 'sekiz' },
    { metin: 'Kollar üst üste, ikisi de 12 sayısında.', saat: d(12, 0), yazi: 'on iki' },
  ],
  2: [
    { metin: 'Saat üç. Yelkovanı 6 sayısına kadar çevir.', kur: d(3, 0), hedef: d(3, 30), oldu: 'Yarım tur attın: 30 dakika geçti. Akrep 3 ile 4 arasında.' },
    { metin: 'Yelkovan 6 sayısındaysa "buçuk" deriz. Akrebin geçtiği sayıyı söyleriz: 3.', saat: d(3, 30), yazi: 'üç buçuk' },
    { metin: 'Akrep 7 sayısını geçti, 8 olmadı.', saat: d(7, 30), yazi: 'yedi buçuk' },
    { metin: 'Bir tanesi özel: 12.30 için "yarım" deriz. "On iki buçuk" da doğrudur.', saat: d(12, 30), yazi: 'yarım' },
  ],
  3: [
    { metin: 'Saatin sağ yarısı "geçiyor" yarısıdır. Yelkovanı 3 sayısına çevir.', kur: d(3, 0), hedef: d(3, 15), yari: true, oldu: 'Çeyrek tur attın: 15 dakika geçti. Buna "çeyrek" deriz.' },
    { metin: 'Saat üçü 15 dakika geçti.', saat: d(3, 15), yari: true, yazi: 'üçü çeyrek geçiyor' },
    { metin: 'Akrep 7 sayısını biraz geçti.', saat: d(7, 15), yari: true, yazi: 'yediyi çeyrek geçiyor' },
    { metin: 'Akrep 12 sayısını biraz geçti.', saat: d(12, 15), yari: true, yazi: 'on ikiyi çeyrek geçiyor' },
  ],
  4: [
    { metin: 'Saatin sol yarısı "var" yarısıdır. Yelkovanı 9 sayısına çevir.', kur: d(3, 30), hedef: d(3, 45), yari: true, oldu: 'Yelkovanın 12 sayısına varmasına bir çeyrek kaldı.' },
    { metin: 'Saatin dört olmasına 15 dakika var. Gelecek saati söyleriz.', saat: d(3, 45), yari: true, yazi: 'dörde çeyrek var' },
    { metin: 'Akrep 8 sayısına yaklaştı ama varmadı.', saat: d(7, 45), yari: true, yazi: 'sekize çeyrek var' },
    { metin: '12 sayısından sonra 1 gelir.', saat: d(12, 45), yari: true, yazi: 'bire çeyrek var' },
  ],
  5: [
    { metin: 'Yelkovan bir sayıdan ötekine 5 dakikada gider. 4 sayısında 4 × 5 = 20 dakika.', saat: d(8, 20), yari: true, dakikalar: true, yazi: 'sekizi yirmi geçiyor' },
    { metin: 'Saat sekiz. Yelkovanı 10 dakika ilerlet.', kur: d(8, 0), hedef: d(8, 10), yari: true, oldu: '2 sayısına geldin: sekizi on geçiyor.' },
    { metin: 'Sol yarıda 12 sayısına kaç dakika kaldığını sayarız. 8 sayısından 12 sayısına 4 aralık var: 20 dakika.', saat: d(8, 40), yari: true, yazi: 'dokuza yirmi var' },
    { metin: '7 sayısından 12 sayısına 5 aralık var: 25 dakika.', saat: d(2, 35), yari: true, yazi: 'üçe yirmi beş var' },
    { metin: '11 sayısından 12 sayısına 1 aralık var: 5 dakika.', saat: d(10, 55), yari: true, yazi: 'on bire beş var' },
  ],
  6: [
    { metin: 'Bir gün 24 saattir. Akrep bir günde iki tur atar: biri öğleden önce, biri öğleden sonra.', saat: d(9, 0) },
    { metin: 'Öğleden önce saat aynen yazılır.', saat: d(9, 0), yazi: '09.00', alt: 'öğleden önce dokuz' },
    { metin: 'Öğleden sonra saate 12 eklenir: 3 + 12 = 15.', saat: d(3, 0), yazi: '15.00', alt: 'öğleden sonra üç' },
    { metin: 'Yediye çeyrek var: saat henüz yedi olmadı. 6 + 12 = 18.', saat: d(6, 45), yazi: '18.45', alt: 'öğleden sonra yediye çeyrek var' },
    { metin: 'Öğlen saat 12.00 olur. Gece yarısı 00.00 olur ve yeni gün başlar.', saat: d(12, 0), liste: ['Öğle: 12.00', 'Gece yarısı: 00.00'] },
  ],
};

const SAATLER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const hepsi = (dakika) => SAATLER.map((s) => `saat:${s}.${iki(dakika)}`);
const seviye = (no, ad, bilgiler) => ({ no, ad, bilgiler, gor: GOR[no] });

export const saat = {
  id: 'saat',
  seviyeler: [
    seviye(1, 'Tam saatler', hepsi(0)),
    seviye(2, 'Buçuk', hepsi(30)),
    seviye(3, 'Çeyrek geçiyor', hepsi(15)),
    seviye(4, 'Çeyrek var', hepsi(45)),
    seviye(5, "5'er dakikalar", [5, 10, 20, 25, 35, 40, 50, 55].map((x) => `saat:dk${x}`)),
    // 00 ve 12 ile başlayan saatler Gör'de anlatılır, sorulmaz: "öğleden önce/sonra" onlarda karışıktır.
    seviye(6, '24 saatlik gösterim', [7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23].map((x) => `saat:g${x}`)),
  ],
  soruYap,
  yanlisTani,
};
