// Ekranların ortak parçaları. Hepsi HTML metni döndürür.

const SIMGE = {
  tik: '<path d="M4 13l5 5L20 6"/>',
  tekrar: '<path d="M20 12a8 8 0 1 1-2.5-5.8M20 3v5h-5"/>',
  yildiz: '<path fill="currentColor" d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>',
  kilit: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  ampul: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1 1.5 1 2.5h6c0-1 0-1.5 1-2.5A6 6 0 0 0 12 3z"/>',
  geri: '<path d="M15 5l-7 7 7 7"/>',
  ses: '<path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>',
  sessiz: '<path d="M4 9.5v5h4l5 4v-13l-5 4zM17 9.5l5 5M22 9.5l-5 5"/>',
  ay: '<path d="M19.5 14.5A8 8 0 1 1 10 4.5a6.5 6.5 0 0 0 9.5 10z"/>',
  nokta: '<circle cx="12" cy="12" r="7"/>',
};
export const simge = (ad) => `<svg class="simge" viewBox="0 0 24 24" aria-hidden="true">${SIMGE[ad]}</svg>`;

/** İşlemler satır sonunda bölünmesin: 10 × 9 */
export const bagla = (metin) =>
  metin.replace(/(\d) ([×÷+−]) (?=\d)/g, '$1\u00a0$2\u00a0').replace(/ = (?=\d)/g, '\u00a0=\u00a0');

/** Türkçe ses yoksa ya da ses kapalıysa CSS gizler (html[data-okur]). */
export const dinleDugmesi = () => `<button class="sari dinle" data-a="dinle" aria-label="Sesli oku">${simge('ses')}</button>`;

export const kedi = (hal = '') =>
  `<img class="kedi ${hal}" src="assets/img/kedi.webp" width="274" height="480" alt="">`;

export const cubuk = (n, top) =>
  `<svg class="cubuk" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="6" rx="3"/><rect width="${(100 * n) / top}" height="6" rx="3"/></svg>`;

export const ust = (baslik, geri, geriAd, resim) =>
  `<header class="ust"><a class="dugme" href="${geri}" aria-label="Geri: ${geriAd}">${simge('geri')}</a>
  <div><h1>${baslik}</h1></div><img src="assets/img/${resim}.webp" alt=""></header>`;

/**
 * Tepsi tepsi ekmek çizimi.
 * parca: yalnızca ilk kaç tepsi dolu renkte. eksik: son tepsi boş. toplam: yanına ara toplam yazılır.
 */
export function tepsiler(sira, ekmek, { parca = sira, eksik = false, toplam = false, hepsiBos = false, nesne = 'ekmek' } = {}) {
  const E = 26, Y = 30, B = 6;
  const en = ekmek * E + 12;
  const satir = (i) => {
    const y = i * (Y + B);
    const bos = hepsiBos || (eksik && i === sira - 1);
    const ekmekler = bos ? '' : Array.from({ length: ekmek }, (_, j) => {
      const x = 6 + j * E + E / 2;
      if (nesne === 'kurabiye') return `<circle class="kurabiye" cx="${x}" cy="${y + 15}" r="10"/><path class="damla" d="M${x - 4} ${y + 12}h.1M${x + 3} ${y + 13}h.1M${x - 1} ${y + 19}h.1"/>`;
      return `<ellipse class="e" cx="${x}" cy="${y + 15}" rx="10.5" ry="9"/><path class="c" d="M${x - 4} ${y + 17}l3-5M${x + 1} ${y + 17}l3-5"/>`;
    }).join('');
    const yazi = toplam && i < parca ? `<text x="${en + 8}" y="${y + 21}">${(i + 1) * ekmek}</text>` : '';
    return `<g class="${bos ? 'bos' : i >= parca ? 'soluk' : ''}"><rect class="t" x="1" y="${y + 1}" width="${en - 2}" height="${Y - 2}" rx="8"/>${ekmekler}${yazi}</g>`;
  };
  const w = en + (toplam ? 42 : 0), h = sira * (Y + B) - B;
  const ad = hepsiBos ? `${sira} boş tepsi` : nesne === 'kurabiye' ? `${sira} sıra, her sırada ${ekmek} kurabiye`
    : `${sira} tepsi, her tepside ${ekmek} ekmek${eksik ? ', son tepsi boş' : ''}`;
  return `<svg class="tepsiler ${nesne}" viewBox="0 0 ${w} ${h}" width="${Math.round(w * 1.2)}" role="img" aria-label="${ad}">${Array.from({ length: sira }, (_, i) => satir(i)).join('')}</svg>`;
}

export const tuslar = () => `<div class="tuslar">${[1, 2, 3, 4, 5, 6, 7, 8, 9]
  .map((n) => `<button data-a="tus" data-n="${n}">${n}</button>`).join('')}
  <button class="soz" data-a="tus" data-n="sil">Sil</button><button data-a="tus" data-n="0">0</button><button class="soz tamam" data-a="tus" data-n="tamam">Tamam</button></div>`;

/** Tuşa göre yeni yazıyı döndürür (en çok 3 basamak, baştaki sıfır silinir). */
export function tusla(yazi, tus) {
  if (tus === 'sil') return yazi.slice(0, -1);
  return (yazi === '0' ? tus : yazi + tus).slice(0, 3);
}

export const cevapKutusu = (yazi) => `<span class="cevap" id="cevap">${yazi || '&nbsp;'}</span>`;
export function cevabiYaz(yazi) {
  document.getElementById('cevap').textContent = yazi || '\u00a0';
}

export function duyur(metin) {
  document.getElementById('duyuru').textContent = metin;
}

let zaman;
export function bildir(metin) {
  document.querySelector('.bildirim')?.remove();
  clearTimeout(zaman);
  const e = document.createElement('div');
  e.className = 'bildirim';
  e.textContent = metin;
  document.body.append(e);
  duyur(metin);
  zaman = setTimeout(() => e.remove(), 3500);
}
