// Bir tur: 10 soru, yanlış yapılan soru 2-3 soru sonra yeniden gelir.
// Konudan bağımsızdır; konu modülü { id, seviyeler, soruYap(anahtar, rng), acikBilgiler? } sağlar.
import { agirlikliSec, karistir, secim } from './rastgele.js';
import { agirlik } from './ilerleme.js';

export const TUR_BOYU = 10;
// Çok zorlanan çocuğun turu sonsuza uzamasın. Kalanlar "zor" işaretiyle sonraki turda gelir.
export const EK_SINIRI = 15;

/** 10 bilgi seçer. Bilgi sayısı 10'dan azsa tekrar eder ama aynısı art arda gelmez. */
export function turKur(konu, seviyeNo, kayit, rng, gun) {
  const seviye = konu.seviyeler.find((s) => s.no === seviyeNo);
  // Bölmede yalnızca çarpması öğrenilmiş bölenler sorulur.
  const bilgiler = konu.acikBilgiler?.(kayit, seviye) ?? seviye.bilgiler;
  const secilen = [];
  // Her bilgi bir kez, sonra zorlanılanlar ağırlıklı. Bir bilgi en çok 4 kez: yoksa art arda gelmeden dizilemez.
  const kez = (k) => secilen.filter((x) => x === k).length;
  while (secilen.length < TUR_BOYU) {
    const kalan = bilgiler.filter((k) => !secilen.includes(k));
    const aday = kalan.length ? kalan : bilgiler.filter((k) => kez(k) < 4);
    secilen.push(agirlikliSec(rng, aday, (k) => agirlik(kayit, k, gun)));
  }
  let sira;
  do sira = karistir(rng, secilen);
  while (sira.some((k, i) => i && k === sira[i - 1]));
  return {
    kuyruk: sira.map((k) => ({ ...konu.soruYap(k, rng), ilk: true })),
    bilgiler,
    isaret: [],
    tekrar: [],
    ek: 0,
  };
}

// Aynı bilginin sayıları değişen soruları varsa (47 + 38) sorunun kendisi kimlik'ten tanınır.
const kim = (q) => q?.kimlik ?? q?.anahtar;

/** Baştaki soruyu cevaplanmış sayar ve yeni tur durumunu döndürür. */
export function turIlerle(tur, konu, { dogru, ipucu }, rng) {
  const [soru, ...kuyruk] = tur.kuyruk;
  const yeni = { ...tur, kuyruk, isaret: [...tur.isaret], tekrar: [...tur.tekrar] };
  if (soru.ilk) yeni.isaret.push(dogru ? (ipucu ? 'ipucu' : 'dogru') : 'tekrar');
  if (dogru) return yeni;

  if (!yeni.tekrar.some((s) => kim(s) === kim(soru))) yeni.tekrar.push(soru);
  if (yeni.ek >= EK_SINIRI) return yeni;

  const dolgu = () => {
    const onceki = kuyruk.at(-1)?.anahtar;
    const aday = tur.bilgiler.filter((k) => k !== soru.anahtar && k !== onceki);
    kuyruk.push({ ...konu.soruYap(secim(rng, aday), rng), ilk: false, dolgu: true });
    yeni.ek++;
  };
  while (kuyruk.length < 2) dolgu();
  const uygun = (i) =>
    i <= kuyruk.length && kim(kuyruk[i - 1]) !== kim(soru) && kim(kuyruk[i]) !== kim(soru);
  let yer = karistir(rng, [2, 3]).find(uygun);
  for (let i = 4; yer === undefined && i <= kuyruk.length; i++) if (uygun(i)) yer = i;
  if (yer === undefined) {
    dolgu();
    yer = kuyruk.length;
  }
  kuyruk.splice(yer, 0, { ...soru, ilk: false, dolgu: false });
  yeni.ek++;
  return yeni;
}
