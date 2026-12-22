// Rastgelelik hep dışarıdan verilir (rng: () => 0..1), böylece testler tekrarlanabilir.

export const tamSayi = (rng, alt, ust) => alt + Math.floor(rng() * (ust - alt + 1));

export const secim = (rng, liste) => liste[Math.floor(rng() * liste.length)];

export function karistir(rng, liste) {
  const s = [...liste];
  for (let i = s.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  return s;
}

/** Ağırlığa göre bir eleman seçer. */
export function agirlikliSec(rng, liste, agirlik) {
  const w = liste.map(agirlik);
  let r = rng() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < liste.length - 1; i++) {
    r -= w[i];
    if (r < 0) return liste[i];
  }
  return liste[liste.length - 1];
}

/** Testler için tohumlu üreteç (mulberry32). */
export function tohumlu(tohum) {
  let t = tohum >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
