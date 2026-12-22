// İlerleme kaydı üzerinde çalışan saf fonksiyonlar. Verilen kaydı değiştirmez, yenisini döndürür.
//
// kayit = {
//   bilgi:  { 'carpma:7x8': { seri, zor, gun, yanlis?, asama?, tekrar? } },   seri: üst üste ipucusuz ilk deneme doğrusu (0-3)
//             yanlis: kaç kez yanlış yapıldı
//             öğrenilen bilgide asama: kaçıncı aralık, tekrar: yeniden sorulacağı gün
//   seviye: { carpma: { acik, elle?, son: { 1: [1,0,...] }, adim: { 1: ['gor','birlikte'] } } },
//   meydan: { gun, sayi },   son bitirilen gün ve toplam gün (süs sayısı da budur)
//   ayar:   { ses, gorunum }
// }

import { gunEkle } from './tarih.js';

export const OGRENILDI = 3;
export const PENCERE = 10;
export const GECME = 8;

/** Öğrenilen bilgi bu kadar gün sonra yeniden sorulur; sonuncusu yinelenir. */
export const ARALIK = [1, 3, 7, 21];
export const GORUNUM = ['otomatik', 'gece', 'gunduz'];

export const bosKayit = () => ({ bilgi: {}, seviye: {}, meydan: { gun: '', sayi: 0 }, ayar: { ses: true, gorunum: 'otomatik' } });

const bosSeviye = () => ({ acik: 1, son: {}, adim: {} });
const seviyeKaydi = (kayit, konu) => kayit.seviye[konu] ?? bosSeviye();

export const acikSeviye = (kayit, konu) => seviyeKaydi(kayit, konu).acik;

/** 'yeni' | 'zor' | 'ogreniyor' | 'ogrenildi' */
export function durum(kayit, anahtar) {
  const b = kayit.bilgi[anahtar];
  if (!b) return 'yeni';
  if (b.zor) return 'zor';
  return b.seri >= OGRENILDI ? 'ogrenildi' : 'ogreniyor';
}

/** Öğrenilen bilginin yeniden sorulacağı gün. Eski kayıtlarda gün yazılı değildir: ertesi gün sayılır. */
export const tekrarGunu = (kayit, anahtar) => {
  const b = kayit.bilgi[anahtar];
  return b.tekrar ?? gunEkle(b.gun, ARALIK[0]);
};
export const tekrarGeldi = (kayit, anahtar, gun) =>
  durum(kayit, anahtar) === 'ogrenildi' && tekrarGunu(kayit, anahtar) <= gun;

/** Zorlanılan bilgi en sık, öğrenilen en seyrek gelir. Tekrar günü gelen, yeni bilgi kadar sık. */
export const agirlik = (kayit, anahtar, gun = '') =>
  (gun && tekrarGeldi(kayit, anahtar, gun) ? 4 : { zor: 8, yeni: 4, ogreniyor: 3, ogrenildi: 1 }[durum(kayit, anahtar)]);

/** Öğrenilen bilgi doğru bilindi: günü geldiyse aralık büyür, gelmediyse takvim değişmez. */
function takvim(kayit, anahtar, eskiSeri, gun) {
  if (eskiSeri < OGRENILDI) return { asama: 0, tekrar: gunEkle(gun, ARALIK[0]) };
  const { asama = 0 } = kayit.bilgi[anahtar];
  const tekrar = tekrarGunu(kayit, anahtar);
  if (tekrar > gun) return { asama, tekrar };
  const yeni = Math.min(asama + 1, ARALIK.length - 1);
  return { asama: yeni, tekrar: gunEkle(gun, ARALIK[yeni]) };
}

/**
 * Bir cevabı işler.
 * seviye: null ise (Meydan) seviye açılmasına sayılmaz.
 * ilk: bu turda sorunun ilk sorulması. Tekrar gelen soruda doğru, öğrenildi sayısına eklenmez.
 */
export function cevapIsle(kayit, { konu, seviye, anahtar, dogru, ipucu, ilk, gun }) {
  const eski = kayit.bilgi[anahtar] ?? { seri: 0, zor: false };
  let yeni = eski;
  if (!dogru) yeni = { seri: 0, zor: true };
  else if (ilk && ipucu) yeni = { seri: 0, zor: eski.zor };
  else if (ilk) {
    yeni = { seri: Math.min(OGRENILDI, eski.seri + 1), zor: false };
    if (yeni.seri === OGRENILDI) Object.assign(yeni, takvim(kayit, anahtar, eski.seri, gun));
  }
  const yanlis = (eski.yanlis ?? 0) + (dogru ? 0 : 1);
  const bilgi = { ...kayit.bilgi, [anahtar]: { ...yeni, gun, ...(yanlis && { yanlis }) } };
  if (!ilk || seviye === null) return { kayit: { ...kayit, bilgi }, acilan: null };

  const s = seviyeKaydi(kayit, konu);
  const son = [...(s.son[seviye] ?? []), dogru && !ipucu ? 1 : 0].slice(-PENCERE);
  const gecti = son.length === PENCERE && son.reduce((a, b) => a + b, 0) >= GECME;
  const acilan = gecti && s.acik === seviye ? seviye + 1 : null;
  return {
    kayit: {
      ...kayit,
      bilgi,
      seviye: { ...kayit.seviye, [konu]: { ...s, acik: acilan ?? s.acik, son: { ...s.son, [seviye]: son } } },
    },
    acilan,
  };
}

export const adimBitti = (kayit, konu, seviye, adim) =>
  (seviyeKaydi(kayit, konu).adim[seviye] ?? []).includes(adim);

export function adimIsaretle(kayit, konu, seviye, adim) {
  if (adimBitti(kayit, konu, seviye, adim)) return kayit;
  const s = seviyeKaydi(kayit, konu);
  const adimlar = [...(s.adim[seviye] ?? []), adim];
  return {
    ...kayit,
    seviye: { ...kayit.seviye, [konu]: { ...s, adim: { ...s.adim, [seviye]: adimlar } } },
  };
}

/** Büyük, açık seviyeyi elle seçti. */
export const seviyeSec = (kayit, konu, no) =>
  ({ ...kayit, seviye: { ...kayit.seviye, [konu]: { ...seviyeKaydi(kayit, konu), acik: no, elle: true } } });

/** Dükkânın canlanma aşaması (1-3) için geçilmesi gereken seviye sayısı: ilki, yarısı, hepsi. */
export const canlilikIcin = (asama, n) => [0, 1, Math.ceil(n / 2), n][asama];
export const canlilik = (gecilen, n) => [3, 2, 1].find((a) => gecilen >= canlilikIcin(a, n)) ?? 0;

/** Bir konuda öğrenilen, zorlanılan ve toplam bilgi. Bir bilgi iki seviyede birden olabilir. */
export function konuOzeti(kayit, konu) {
  const hepsi = [...new Set(konu.seviyeler.flatMap((s) => s.bilgiler))];
  const say = (d) => hepsi.filter((k) => durum(kayit, k) === d).length;
  return { ogrenilen: say('ogrenildi'), zor: say('zor'), toplam: hepsi.length };
}

/** En çok takılınan, henüz öğrenilmemiş bilgiler: önce son yanlışı düzelmemiş olanlar. */
export const takilinan = (kayit, konular, n = 5) =>
  Object.keys(kayit.bilgi)
    .filter((k) => konular.some((x) => x.seviyeler.some((s) => s.bilgiler.includes(k))))
    .filter((k) => durum(kayit, k) === 'zor' || (kayit.bilgi[k].yanlis && durum(kayit, k) !== 'ogrenildi'))
    .sort((a, b) => kayit.bilgi[b].zor - kayit.bilgi[a].zor || (kayit.bilgi[b].yanlis ?? 1) - (kayit.bilgi[a].yanlis ?? 1))
    .slice(0, n);

const nesne = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});

/** Depodan gelen, bozuk olabilecek veriyi güvenli bir kayda çevirir. */
export function temizle(ham) {
  const kayit = bosKayit();
  for (const [k, b] of Object.entries(nesne(nesne(ham).bilgi))) {
    if (!Number.isInteger(b?.seri)) continue;
    kayit.bilgi[k] = {
      seri: Math.max(0, Math.min(OGRENILDI, b.seri)),
      zor: b.zor === true,
      gun: typeof b.gun === 'string' ? b.gun : '',
    };
    if (Number.isInteger(b.yanlis) && b.yanlis > 0) kayit.bilgi[k].yanlis = b.yanlis;
    if (kayit.bilgi[k].seri === OGRENILDI && gunEkle(b.tekrar, 0) === b.tekrar)
      Object.assign(kayit.bilgi[k], { asama: Number.isInteger(b.asama) ? Math.max(0, Math.min(ARALIK.length - 1, b.asama)) : 0, tekrar: b.tekrar });
  }
  for (const [konu, s] of Object.entries(nesne(nesne(ham).seviye))) {
    const t = bosSeviye();
    if (Number.isInteger(s?.acik) && s.acik >= 1) t.acik = s.acik;
    if (s?.elle === true) t.elle = true;
    for (const [n, d] of Object.entries(nesne(s?.son)))
      if (Array.isArray(d)) t.son[n] = d.map((x) => (x === 1 ? 1 : 0)).slice(-PENCERE);
    for (const [n, d] of Object.entries(nesne(s?.adim)))
      if (Array.isArray(d)) t.adim[n] = d.filter((x) => typeof x === 'string');
    kayit.seviye[konu] = t;
  }
  const { meydan, ayar } = nesne(ham);
  if (Number.isInteger(meydan?.sayi) && meydan.sayi > 0) kayit.meydan = { gun: typeof meydan.gun === 'string' ? meydan.gun : '', sayi: meydan.sayi };
  if (ayar?.ses === false) kayit.ayar.ses = false;
  if (GORUNUM.includes(ayar?.gorunum)) kayit.ayar.gorunum = ayar.gorunum;
  return kayit;
}
