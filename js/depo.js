// İlerleme yalnızca bu cihazda, sürüm numaralı tek anahtarda durur.
import { bosKayit, temizle } from './motor/ilerleme.js';

const ANAHTAR = 'hesap-mahallesi';
const SURUM = 1;

/** Kayıt okunamazsa boş kayıtla açılır; okunamayan metin silinmez, kenara alınır. */
export function depoAc(depo) {
  let kayit = bosKayit();
  let ham = null;
  try {
    ham = depo.getItem(ANAHTAR);
    if (ham) {
      const veri = JSON.parse(ham);
      if (veri?.surum !== SURUM) throw new Error('bilinmeyen sürüm');
      kayit = temizle(veri);
    }
  } catch {
    try {
      if (ham) depo.setItem(`${ANAHTAR}-yedek`, ham);
    } catch { /* depo kapalı: kayıtsız da oynanır */ }
  }
  return {
    get kayit() { return kayit; },
    yaz(yeni) {
      kayit = yeni;
      try {
        depo.setItem(ANAHTAR, JSON.stringify({ surum: SURUM, ...yeni }));
      } catch { /* depo dolu ya da kapalı */ }
    },
  };
}
