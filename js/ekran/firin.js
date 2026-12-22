import { carpma, PUF } from '../konular/carpma.js';
import { acikSeviye, adimBitti, durum } from '../motor/ilerleme.js';
import { bildir, simge, ust } from './ortak.js';

const ogrenilen = (kayit, s) => s.bilgiler.filter((k) => durum(kayit, k) === 'ogrenildi').length;

const cubuk = (n, top) =>
  `<svg class="cubuk" viewBox="0 0 100 6" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="6" rx="3"/><rect width="${(100 * n) / top}" height="6" rx="3"/></svg>`;

export function firin(kok, { depo }) {
  const { kayit } = depo;
  const acik = acikSeviye(kayit, carpma.id);
  kok.innerHTML = `<div class="ic">${ust('Fırın: çarpma', '#/', 'Mahalle')}
    ${carpma.seviyeler.map((s) => {
      if (s.no > acik)
        return `<button class="seviye kilitli" data-a="kilit" data-n="${s.no}"><span class="no">${simge('kilit')}</span><span><b>${s.ad}</b>Kilitli. Önce ${s.no - 1}. seviye.</span></button>`;
      const n = ogrenilen(kayit, s);
      return `<a class="dugme seviye" href="#/firin/${s.no}"><span class="no">${s.no}</span><span><b>${s.ad}</b>${s.bilgiler.length} çarpımdan ${n} tanesi öğrenildi${cubuk(n, s.bilgiler.length)}</span></a>`;
    }).join('')}
    <a class="dugme" href="#/firin/tablo">Çarpım tablom</a></div>`;
  return {
    eylem: {
      kilit: (n) => bildir(`${n - 1}. seviyede son 10 sorunun 8'ini ipucusuz bilince açılır.`),
    },
  };
}

export function seviye(kok, { depo }, s) {
  const bitti = (adim) => adimBitti(depo.kayit, carpma.id, s.no, adim);
  const adimlar = [
    ['gor', 'Gör', 'Kedi anlatsın, sen dokun.'],
    ['birlikte', 'Birlikte yap', 'Adım adım, yardımla.'],
    ['kendin', 'Kendin yap', '10 karışık soru.'],
  ];
  const siradaki = adimlar.find(([a]) => !bitti(a))?.[0];
  kok.innerHTML = `<div class="ic">${ust(`${s.no}. seviye`, '#/firin', 'Fırın')}
    <h2>${s.ad}</h2>
    ${adimlar.map(([a, ad, alt], i) => `<a class="dugme seviye" href="#/firin/${s.no}/${a}"><span class="no">${bitti(a) ? simge('tik') : i + 1}</span><span><b>${ad}</b>${alt}${bitti(a) ? ' Yapıldı.' : a === siradaki ? ' Sıradaki bu.' : ''}</span></a>`).join('')}</div>`;
  return {};
}

const DURUM = {
  yeni: ['nokta', 'Yeni'],
  ogreniyor: ['ampul', 'Öğreniyorum'],
  zor: ['tekrar', 'Tekrar'],
  ogrenildi: ['yildiz', 'Öğrendim'],
};

export function tablo(kok, { depo }) {
  let t = 2;
  let acik = new Set();
  const sayilar = [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const ciz = () => {
    kok.innerHTML = `<div class="ic">${ust('Çarpım tablom', '#/firin', 'Fırın')}
      <div class="sayilar">${sayilar.map((n) => `<button data-a="sec" data-n="${n}" aria-pressed="${n === t}">${n}</button>`).join('')}</div>
      <div class="kart"><p class="ipucu"><b>Püf noktası:</b> ${PUF[t]}</p>
      <p>Cevabı görmek için satıra dokun.</p>
      ${sayilar.map((n) => {
        const [im, yazi] = DURUM[durum(depo.kayit, `carpma:${Math.min(t, n)}x${Math.max(t, n)}`)];
        return `<button class="satir" data-a="ac" data-n="${n}"><span class="carp">${t} × ${n} = ${acik.has(n) ? t * n : '?'}</span><span class="durum">${yazi} ${simge(im)}</span></button>`;
      }).join('')}</div></div>`;
  };
  ciz();
  return {
    eylem: {
      sec: (n) => { t = Number(n); acik = new Set(); ciz(); },
      ac: (n) => { n = Number(n); if (!acik.delete(n)) acik.add(n); ciz(); },
    },
  };
}
