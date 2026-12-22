// Analog saat çizimi ve kolların parmakla çevrilmesi.
import { kollar } from '../konular/saat.js';

const yer = (sayi, r) => {
  const a = (sayi * Math.PI) / 6;
  return [(120 + r * Math.sin(a)).toFixed(1), (120 - r * Math.cos(a)).toFixed(1)];
};
const akrepAcisi = (dk) => (dk % 720) / 2;
const yelkovanAcisi = (dk) => (dk % 60) * 6;

export function saatCiz(dk, { yari = false, dakikalar = false, cevrilir = false, kolsuz = false } = {}) {
  const on2 = Array.from({ length: 12 }, (_, i) => i + 1);
  const sayi = (n, r, yazi, sinif) => {
    const [x, y] = yer(n, r);
    return `<text class="${sinif}" x="${x}" y="${y}" dy=".36em">${yazi}</text>`;
  };
  const cizgi = Array.from({ length: 60 }, (_, i) => {
    const [x1, y1] = yer(i / 5, 107), [x2, y2] = yer(i / 5, i % 5 ? 103 : 99);
    return `<path class="${i % 5 ? 'ince' : 'kalin'}" d="M${x1} ${y1}L${x2} ${y2}"/>`;
  }).join('');
  const tutamak = (y) => (cevrilir ? `<circle class="tutamak" cx="120" cy="${y}" r="11"/>` : '');
  return `<svg class="saat ${cevrilir ? 'cevrilir' : ''} ${dakikalar ? 'halkali' : ''}" viewBox="${dakikalar ? '-40 -26 320 292' : '-16 0 272 240'}" role="img" aria-label="${kolsuz ? 'Kolları olmayan saat' : `Saat. ${kollar(dk)}`}">
    <circle class="yuz" cx="120" cy="120" r="110"/>
    ${yari ? '<path class="gecen" d="M120 10a110 110 0 0 1 0 220z"/><path class="kalan" d="M120 10a110 110 0 0 0 0 220z"/>' : ''}
    <circle class="cerceve" cx="120" cy="120" r="112"/>${cizgi}
    ${on2.map((n) => sayi(n, 87, n, 'sayi')).join('')}
    ${dakikalar ? on2.map((n) => sayi(n, 130, n * 5 % 60, 'dakika')).join('') : ''}
    ${yari ? `<text class="yari" x="${dakikalar ? -38 : -14}" y="${dakikalar ? -8 : 17}">var</text><text class="yari sag" x="${dakikalar ? 278 : 254}" y="${dakikalar ? -8 : 17}">geçiyor</text>` : ''}
    ${kolsuz ? '' : `<g class="akrep" transform="rotate(${akrepAcisi(dk)} 120 120)"><path d="M120 130V70"/>${tutamak(78)}</g>
    <g class="yelkovan" transform="rotate(${yelkovanAcisi(dk)} 120 120)"><path d="M120 134V46"/>${tutamak(58)}</g>`}
    <circle class="gobek" cx="120" cy="120" r="7"/></svg>`;
}

export const cevirTuslari = () => `<div class="cevir">${[['Akrep', 'akrebi', 60], ['Yelkovan', 'yelkovanı', 5]].map(([ad, adi, n]) =>
  `<div><span>${ad}</span><button class="sari" data-a="cevir" data-n="${-n}" aria-label="${adi} geri al">−</button><button class="sari" data-a="cevir" data-n="${n}" aria-label="${adi} ileri al">+</button></div>`).join('')}</div>`;

/** Kolları çevrilir yapar. Yelkovan dönünce akrep de gerçek saatteki gibi yürür. */
export function saatBagla(svg, baslangic, degisti = () => {}) {
  let dk = baslangic;
  let tutulan = null;
  const ayarla = (yeni) => {
    yeni = ((yeni % 720) + 720) % 720;
    if (yeni === dk) return;
    dk = yeni;
    svg.querySelector('.akrep').setAttribute('transform', `rotate(${akrepAcisi(dk)} 120 120)`);
    svg.querySelector('.yelkovan').setAttribute('transform', `rotate(${yelkovanAcisi(dk)} 120 120)`);
    svg.setAttribute('aria-label', `Saat. ${kollar(dk)}`);
    degisti(dk);
  };
  const nokta = (e) => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return [p.x - 120, p.y - 120];
  };
  const uc = (aci, r) => [r * Math.sin((aci * Math.PI) / 180), -r * Math.cos((aci * Math.PI) / 180)];
  const uzaklik = ([x, y], [a, b]) => Math.hypot(x - a, y - b);
  const tasi = (e) => {
    const [x, y] = nokta(e);
    if (Math.hypot(x, y) < 12) return;
    const aci = (Math.atan2(x, -y) * 180) / Math.PI;
    if (tutulan === 'yelkovan') {
      let fark = Math.round(aci / 30) * 5 - (dk % 60);
      fark = ((fark % 60) + 90) % 60 - 30;
      ayarla(dk + fark);
    } else {
      const d = dk % 60;
      ayarla(Math.round((aci - d / 2) / 30) * 60 + d);
    }
  };
  svg.addEventListener('pointerdown', (e) => {
    const p = nokta(e);
    tutulan = uzaklik(p, uc(akrepAcisi(dk), 42)) < uzaklik(p, uc(yelkovanAcisi(dk), 62)) ? 'akrep' : 'yelkovan';
    svg.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  svg.addEventListener('pointermove', (e) => { if (tutulan) tasi(e); });
  for (const ad of ['pointerup', 'pointercancel']) svg.addEventListener(ad, () => { tutulan = null; });
  return { cevir: (n) => ayarla(dk + Number(n)) };
}
