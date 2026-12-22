// İlerleme yalnızca bu cihazda, sürüm numaralı tek anahtarda durur.
// { surum: 2, etkin, cocuklar: [{ hayvan, ...kayit }] }. 1. sürüm tek çocuğun kaydıydı.
import { EN_COK_COCUK, HAYVANLAR, hayvan } from './hayvanlar.js';
import { bosKayit, temizle } from './motor/ilerleme.js';

const ANAHTAR = 'hesap-mahallesi';
const SURUM = 2;

const bosHayvan = (cocuklar) => HAYVANLAR.find((h) => !cocuklar.some((c) => c.hayvan === h.id)).id;

/** Kayıt metnini çözer: { etkin, cocuklar: [{ hayvan, kayit }] }. Bizim kaydımız değilse hata verir. */
export function kayitOku(metin) {
  const veri = JSON.parse(metin);
  const ham = veri?.surum === 1 ? [veri] : veri?.surum === SURUM ? veri.cocuklar : null;
  if (!Array.isArray(ham) || !ham.length) throw new Error('bilinmeyen kayıt');
  const cocuklar = [];
  for (const c of ham.slice(0, EN_COK_COCUK)) {
    const uygun = hayvan(c?.hayvan) && !cocuklar.some((x) => x.hayvan === c.hayvan);
    cocuklar.push({ hayvan: uygun ? c.hayvan : bosHayvan(cocuklar), kayit: temizle(c) });
  }
  return { etkin: Number.isInteger(veri.etkin) && veri.etkin >= 0 && veri.etkin < cocuklar.length ? veri.etkin : 0, cocuklar };
}

/** Kayıt okunamazsa boş kayıtla açılır; okunamayan metin silinmez, kenara alınır. */
export function depoAc(depo) {
  let durum = { etkin: 0, cocuklar: [{ hayvan: HAYVANLAR[0].id, kayit: bosKayit() }] };
  let ham = null;
  const kenaraAl = () => {
    try {
      if (ham) depo.setItem(`${ANAHTAR}-yedek`, ham);
    } catch { /* depo kapalı: kayıtsız da oynanır */ }
  };
  try {
    ham = depo.getItem(ANAHTAR);
    if (ham) durum = kayitOku(ham);
  } catch { kenaraAl(); }

  const metin = () => JSON.stringify({ surum: SURUM, etkin: durum.etkin, cocuklar: durum.cocuklar.map((c) => ({ hayvan: c.hayvan, ...c.kayit })) });
  const sakla = (yeni) => {
    durum = yeni;
    try {
      depo.setItem(ANAHTAR, metin());
    } catch { /* depo dolu ya da kapalı */ }
  };
  const degistir = (i, ek) => ({ ...durum, cocuklar: durum.cocuklar.map((c, j) => (j === i ? { ...c, ...ek } : c)) });

  return {
    get kayit() { return durum.cocuklar[durum.etkin].kayit; },
    yaz(kayit) { sakla(degistir(durum.etkin, { kayit })); },

    get cocuklar() { return durum.cocuklar; },
    get etkin() { return durum.etkin; },
    sec(i) { if (durum.cocuklar[i]) sakla({ ...durum, etkin: i }); },
    /** Yeni çocuk eklenir ve seçilir. Ses ve görünüm ayarı o anki çocuktan gelir. */
    ekle() {
      if (durum.cocuklar.length >= EN_COK_COCUK) return;
      const kayit = { ...bosKayit(), ayar: { ...this.kayit.ayar } };
      sakla({ etkin: durum.cocuklar.length, cocuklar: [...durum.cocuklar, { hayvan: bosHayvan(durum.cocuklar), kayit }] });
    },
    simge(i, id) {
      if (hayvan(id) && !durum.cocuklar.some((c) => c.hayvan === id)) sakla(degistir(i, { hayvan: id }));
    },
    sil(i) {
      if (durum.cocuklar.length < 2 || !durum.cocuklar[i]) return;
      const cocuklar = durum.cocuklar.filter((_, j) => j !== i);
      sakla({ cocuklar, etkin: durum.etkin > i ? durum.etkin - 1 : Math.min(durum.etkin, cocuklar.length - 1) });
    },
    sifirla() { this.yaz({ ...bosKayit(), ayar: this.kayit.ayar }); },

    yedek: metin,
    /** kayitOku'dan gelen yedeği yükler. Şimdiki kayıt kenara alınır. */
    yukle(yeni) {
      ham = metin();
      kenaraAl();
      sakla(yeni);
    },
  };
}
