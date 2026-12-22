// İlerleme kaydı üzerinde çalışan saf fonksiyonlar. Verilen kaydı değiştirmez, yenisini döndürür.
//
// kayit = {
//   bilgi:  { 'carpma:7x8': { seri, zor, gun } },   seri: üst üste ipucusuz ilk deneme doğrusu (0-3)
//   seviye: { carpma: { acik, son: { 1: [1,0,...] }, adim: { 1: ['gor','birlikte'] } } }
// }

export const OGRENILDI = 3;
export const PENCERE = 10;
export const GECME = 8;

export const bosKayit = () => ({ bilgi: {}, seviye: {} });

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

/** Zorlanılan bilgi en sık, öğrenilen en seyrek gelir. */
export const agirlik = (kayit, anahtar) =>
  ({ zor: 8, yeni: 4, ogreniyor: 3, ogrenildi: 1 })[durum(kayit, anahtar)];

/**
 * Bir cevabı işler.
 * ilk: bu turda sorunun ilk sorulması. Tekrar gelen soruda doğru, öğrenildi sayısına eklenmez.
 */
export function cevapIsle(kayit, { konu, seviye, anahtar, dogru, ipucu, ilk, gun }) {
  const eski = kayit.bilgi[anahtar] ?? { seri: 0, zor: false };
  let yeni = eski;
  if (!dogru) yeni = { seri: 0, zor: true };
  else if (ilk && ipucu) yeni = { seri: 0, zor: eski.zor };
  else if (ilk) yeni = { seri: Math.min(OGRENILDI, eski.seri + 1), zor: false };
  const bilgi = { ...kayit.bilgi, [anahtar]: { ...yeni, gun } };
  if (!ilk) return { kayit: { ...kayit, bilgi }, acilan: null };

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
  }
  for (const [konu, s] of Object.entries(nesne(nesne(ham).seviye))) {
    const t = bosSeviye();
    if (Number.isInteger(s?.acik) && s.acik >= 1) t.acik = s.acik;
    for (const [n, d] of Object.entries(nesne(s?.son)))
      if (Array.isArray(d)) t.son[n] = d.map((x) => (x === 1 ? 1 : 0)).slice(-PENCERE);
    for (const [n, d] of Object.entries(nesne(s?.adim)))
      if (Array.isArray(d)) t.adim[n] = d.filter((x) => typeof x === 'string');
    kayit.seviye[konu] = t;
  }
  return kayit;
}
