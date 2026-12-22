// Alt alta toplama ve çıkarmanın ortak hesabı. Diziler basamağa göredir: 0 birlik, 1 onluk, 2 yüzlük.

export const BASAMAK = ['birlik', 'onluk', 'yüzlük'];
export const rakam = (n, i) => Math.floor(n / 10 ** i) % 10;
export const haneSayisi = (n) => String(n).length;
const sira = (hane) => Array.from({ length: hane }, (_, i) => i);

/** Her sütun: { rakamlar, giren, toplam, yazilan, cikan }. giren/cikan: elde. */
export function toplaCoz(sayilar) {
  const hane = haneSayisi(sayilar.reduce((a, b) => a + b, 0));
  const sutunlar = [];
  let elde = 0;
  for (const i of sira(hane)) {
    const rakamlar = sayilar.filter((n) => n >= 10 ** i).map((n) => rakam(n, i));
    const toplam = rakamlar.reduce((a, b) => a + b, 0) + elde;
    const giren = elde;
    elde = Math.floor(toplam / 10);
    sutunlar.push({ rakamlar, giren, toplam, yazilan: toplam % 10, cikan: elde });
  }
  return sutunlar;
}

/** a × tek basamaklı b. Son elde kendi sütununu açar (rakam null). */
export function carpCoz(a, b) {
  const sutunlar = [];
  let elde = 0;
  for (let i = 0; i < haneSayisi(a) || elde; i++) {
    const r = i < haneSayisi(a) ? rakam(a, i) : null;
    const toplam = (r ?? 0) * b + elde;
    const giren = elde;
    elde = Math.floor(toplam / 10);
    sutunlar.push({ rakam: r, giren, toplam, yazilan: toplam % 10, cikan: elde });
  }
  return sutunlar;
}

/**
 * Her sütun: { ust, alt, fark, boz, notlar }. ust: bozma sonrası üstteki sayı.
 * boz: bu sütun için bozulan basamaklar (402 − 157 birliklerinde [2, 1]: önce yüzlük, sonra onluk).
 * notlar: bu sütun bitince üstlere yazılı sayılar (değişmeyenler null).
 */
export function cikarCoz(a, b) {
  const hane = haneSayisi(a);
  const ust = sira(hane).map((i) => rakam(a, i));
  return sira(hane).map((i) => {
    const alt = rakam(b, i);
    const boz = [];
    if (ust[i] < alt) {
      let k = i + 1;
      while (ust[k] === 0) k++;
      for (; k > i; k--) {
        ust[k]--;
        ust[k - 1] += 10;
        boz.push(k);
      }
    }
    return { ust: ust[i], alt, fark: ust[i] - alt, boz, notlar: ust.map((x, j) => (x === rakam(a, j) ? null : x)) };
  });
}

/** Yazılan sayıda sağdan ilk yanlış basamak. */
export const ilkYanlis = (cevap, yanit) => [0, 1, 2, 3].find((i) => rakam(cevap, i) !== rakam(yanit, i));

/**
 * Bölme çengeli. Her tur: { ust, bolum, carpim, kalan, sutun }. ust: o turda bölünen sayı, sutun: sağ ucunun hanesi (soldan).
 * Bölüm sıfırla başlıyorsa ilk rakamlar birlikte alınır.
 */
export function bolCoz(n, d) {
  const turlar = [];
  let ust = 0;
  [...String(n)].forEach((r, sutun) => {
    ust = ust * 10 + Number(r);
    if (ust < d && !turlar.length && sutun < haneSayisi(n) - 1) return;
    const bolum = Math.floor(ust / d);
    turlar.push({ ust, bolum, carpim: bolum * d, kalan: ust % d, sutun });
    ust %= d;
  });
  return turlar;
}

/** Verilen koşula uyan ilk rastgele adayı döndürür. Koşullar testlerde gerçekten ulaşılabilir olduğu görülmüş koşullardır. */
export function uyan(uret, kosul) {
  for (;;) {
    const x = uret();
    if (kosul(x)) return x;
  }
}
