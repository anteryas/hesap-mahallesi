// Günün karışığı: açık seviyelerden 10 soru. Yaklaşık yarısı zorlanılanlar,
// üçte biri tekrar günü gelenler, kalanı son öğrenilenler.
import { acikSeviye, adimBitti, agirlik, durum, tekrarGeldi, tekrarGunu } from './ilerleme.js';
import { agirlikliSec, karistir } from './rastgele.js';
import { TUR_BOYU } from './tur.js';

const PAY = { zor: 5, tekrar: 3, son: 2 };
const DOLGU_AGIRLIGI = { zor: 8, ogreniyor: 4, yeni: 2, ogrenildi: 1 };

// Kazanılma sırası.
export const SUSLER = [
  { resim: 'saksi', ad: 'Saksı' },
  { resim: 'bank', ad: 'Bank' },
  { resim: 'lamba', ad: 'Sokak lambası' },
  { resim: 'kusevi', ad: 'Kuş evi' },
  { resim: 'simitci', ad: 'Simitçi' },
  { resim: 'ucurtma', ad: 'Uçurtma' },
];
/** n. kazanılan süs (1'den başlar). */
export const susBul = (n) => SUSLER[(n - 1) % SUSLER.length];

/** Sorulabilecek bilgiler: [{ konu, anahtar }]. Anlatımı görülmemiş yeni seviyeler girmez. */
export function havuz(kayit, konular, gun) {
  const liste = new Map();
  for (const konu of konular)
    for (const s of konu.seviyeler) {
      const acik = acikSeviye(kayit, konu.id);
      if (s.no > acik || konu.engel?.(kayit, s)) continue;
      const tanisti = s.no === 1 || s.no < acik || ['gor', 'birlikte', 'kendin'].some((a) => adimBitti(kayit, konu.id, s.no, a));
      for (const anahtar of konu.acikBilgiler?.(kayit, s) ?? s.bilgiler)
        if (tanisti || durum(kayit, anahtar) !== 'yeni') {
          // Aynı sorunun iki bilgisi varsa tekrara daha çok ihtiyacı olan kalır.
          const es = konu.es?.(anahtar) ?? anahtar;
          const eski = liste.get(es);
          if (!eski || agirlik(kayit, anahtar, gun) > agirlik(kayit, eski.anahtar, gun)) liste.set(es, { konu: konu.id, anahtar });
        }
    }
  return [...liste.values()];
}

/** Tekrar günü gelenlerin sayısı. */
export const bekleyenTekrar = (kayit, konular, gun) =>
  havuz(kayit, konular, gun).filter((x) => tekrarGeldi(kayit, x.anahtar, gun)).length;

export function meydanSec(kayit, konular, gun, rng) {
  const hepsi = karistir(rng, havuz(kayit, konular, gun));
  const secilen = [];
  const al = (aday, n) => secilen.push(...aday.filter((x) => !secilen.includes(x)).slice(0, n));
  const tekrar = hepsi.filter((x) => tekrarGeldi(kayit, x.anahtar, gun))
    .sort((a, b) => (tekrarGunu(kayit, a.anahtar) < tekrarGunu(kayit, b.anahtar) ? -1 : tekrarGunu(kayit, a.anahtar) > tekrarGunu(kayit, b.anahtar) ? 1 : 0));
  al(hepsi.filter((x) => durum(kayit, x.anahtar) === 'zor'), PAY.zor);
  al(tekrar, PAY.tekrar);
  al(hepsi.filter((x) => durum(kayit, x.anahtar) === 'ogrenildi' && !tekrar.includes(x))
    .sort((a, b) => (kayit.bilgi[b.anahtar].gun > kayit.bilgi[a.anahtar].gun ? 1 : kayit.bilgi[b.anahtar].gun < kayit.bilgi[a.anahtar].gun ? -1 : 0)), PAY.son);
  al(tekrar, TUR_BOYU - secilen.length);
  // Boş kalan yerler: en az sorulan konudan.
  while (secilen.length < TUR_BOYU) {
    const kalan = hepsi.filter((x) => !secilen.includes(x));
    const kez = (konu) => secilen.filter((x) => x.konu === konu).length;
    const az = Math.min(...kalan.map((x) => kez(x.konu)));
    const konu = kalan.find((x) => kez(x.konu) === az).konu;
    secilen.push(agirlikliSec(rng, kalan.filter((x) => x.konu === konu), (x) => DOLGU_AGIRLIGI[durum(kayit, x.anahtar)]));
  }
  return karistir(rng, secilen).map((x) => x.anahtar);
}

/** Bütün konuları tek konu gibi gösterir; soru, anahtarının başındaki konuya gider. */
export function karisik(konular) {
  const bul = (anahtar) => konular.find((k) => anahtar.startsWith(`${k.id}:`));
  return {
    id: 'meydan',
    konuBul: bul,
    soruYap: (anahtar, rng) => bul(anahtar).soruYap(anahtar, rng),
    yanlisTani: (q, yanit) => bul(q.anahtar).yanlisTani(q, yanit),
  };
}

export function meydanTuru(kayit, konular, gun, rng) {
  const bilgiler = meydanSec(kayit, konular, gun, rng);
  const konu = karisik(konular);
  const gorulen = new Set();
  const kuyruk = bilgiler.map((k) => {
    // Sayıları rastgele olan bir soru başka bir bilginin sorusuna denk gelebilir (60 ÷ 10): yenisi üretilir.
    let q = konu.soruYap(k, rng);
    for (let i = 0; i < 20 && gorulen.has(q.kimlik ?? k); i++) q = konu.soruYap(k, rng);
    gorulen.add(q.kimlik ?? k);
    return { ...q, ilk: true };
  });
  return { kuyruk, bilgiler, isaret: [], tekrar: [], ek: 0 };
}

export const bugunBitti = (kayit, gun) => kayit.meydan.gun === gun;

/** Tur bitti. Günde bir süs gelir. Gün kaçırınca sayı sıfırlanmaz, yalnızca durur. */
export function meydanBitir(kayit, gun) {
  if (bugunBitti(kayit, gun)) return { kayit, sus: null };
  const sayi = kayit.meydan.sayi + 1;
  return { kayit: { ...kayit, meydan: { gun, sayi } }, sus: susBul(sayi) };
}
