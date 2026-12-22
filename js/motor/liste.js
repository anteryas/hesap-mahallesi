// Büyüklerin ekranları için soru üretimi: tahta, çalışma kâğıdı, Ben sorayım.
import { karistir } from './rastgele.js';

const kim = (q) => `${q.tur ?? ''} ${q.metin}`;

/** Bir seviyeden birbirinden farklı en çok n soru. Seviyede o kadar farklı soru yoksa daha az döner. */
export function soruListesi(konu, seviye, n, rng) {
  const gorulen = new Set();
  const liste = [];
  for (let tur = 0; liste.length < n && tur < 60; tur++)
    for (const k of karistir(rng, seviye.bilgiler)) {
      if (liste.length === n) break;
      const q = konu.soruYap(k, rng);
      if (gorulen.has(kim(q))) continue;
      gorulen.add(kim(q));
      liste.push(q);
    }
  return liste;
}

/** Bitmeyen soru sırası; bir soru art arda gelmez. */
export function soruSirasi(konu, seviye, rng) {
  let sira = [], son = null;
  return () => {
    if (!sira.length) {
      sira = soruListesi(konu, seviye, 20, rng);
      if (son && kim(sira[0]) === kim(son)) sira.reverse();
    }
    son = sira.shift();
    return son;
  };
}
