// Pastanenin görünümleri: tabaklara paylaştırma, sıralar ve bölme çengeli.
import { adimlar, bolme, ipucu as ipucuYazisi, yol } from '../konular/bolme.js';
import { bolCoz } from '../konular/islem.js';
import { karistir } from '../motor/rastgele.js';
import { bagla, cevabiYaz, cevapKutusu, simge, tepsiler, tuslar, tusla } from './ortak.js';

const kurabiye = (x, y) => `<circle class="kurabiye" cx="${x}" cy="${y}" r="8.5"/><path class="damla" d="M${x - 3} ${y - 3}h.1M${x + 3} ${y - 1}h.1M${x - 1} ${y + 4}h.1"/>`;

/** n kurabiye, d tabak; tur kez birer tane dağıtılmış. */
function tabaklar(n, d, tur) {
  const yigin = n - d * tur;
  const G = 98, TH = 62;
  const ustBoy = Math.ceil(n / 12) * 21 + 6;
  const parca = Array.from({ length: yigin }, (_, i) => kurabiye(32 + (i % 12) * 21.5, 12 + Math.floor(i / 12) * 21));
  const yan = tur === 4 ? 2 : Math.min(3, Math.max(tur, 1)); // 4 kurabiye 2 + 2 dizilir
  for (let t = 0; t < d; t++) {
    const satir = Math.floor(t / 3);
    const burada = Math.min(3, d - satir * 3);
    const cx = 150 + (t % 3 - (burada - 1) / 2) * G;
    const cy = ustBoy + 32 + satir * TH;
    parca.push(`<ellipse class="tabak" cx="${cx}" cy="${cy}" rx="46" ry="27"/><ellipse class="tabak-ic" cx="${cx}" cy="${cy}" rx="36" ry="20"/>`);
    for (let i = 0; i < tur; i++) parca.push(kurabiye(cx + (i % yan - (yan - 1) / 2) * 19, cy - (tur > 3 ? 9 : 0) + Math.floor(i / yan) * 18));
  }
  return `<svg class="tabaklar" viewBox="0 0 300 ${ustBoy + Math.ceil(d / 3) * TH + 4}" role="img" aria-label="${yigin ? `${yigin} kurabiye ortada. ` : ''}${d} tabak, her tabakta ${tur} kurabiye.">${parca.join('')}</svg>`;
}

const siralar = (sira, d, secenek) => tepsiler(sira, d, { ...secenek, nesne: 'kurabiye' });

/** Bölme çengeli. acik: gösterilen parça sayısı (her turda bölüm, çarpım, kalan). */
export function cengel(n, d, acik) {
  const W = 26, H = 34, X = 34;
  const hane = String(n).length;
  const turlar = bolCoz(n, d);
  const parca = [];
  const yaz = (sayi, sutun, y, sinif = '') => [...String(sayi)].reverse().forEach((r, i) =>
    parca.push(`<text class="${sinif}" x="${X + (sutun - i) * W + W / 2}" y="${y}">${r}</text>`));
  yaz(n, hane - 1, 28);
  const sag = X + hane * W + 12;
  parca.push(`<path d="M${sag} 4V72M${sag} 38H${sag + 76}"/><text x="${sag + 38}" y="28">${d}</text>`);
  let bolum = '', y = 28;
  turlar.forEach((t, i) => {
    const a = acik - 3 * i;
    if (a > 0) bolum += t.bolum;
    if (a > 1) {
      yaz(t.carpim, t.sutun, y + H);
      const gen = Math.max(String(t.carpim).length, String(t.ust).length);
      const sol = X + (t.sutun - gen + 1) * W;
      parca.push(`<text x="${sol - 12}" y="${y + H}">−</text><path d="M${sol - 4} ${y + H + 8}H${X + (t.sutun + 1) * W + 2}"/>`);
    }
    if (a > 2) {
      const sonraki = turlar[i + 1];
      // Kalanın yanına sıradaki basamak iner: 72 ÷ 4'te 3 kalır, 2 iner, 32 olur.
      yaz(sonraki ? sonraki.ust : t.kalan, sonraki ? sonraki.sutun : t.sutun, y + 2 * H + 6, sonraki ? '' : 'kalan-yazi');
    }
    y += 2 * H + 6;
  });
  parca.push(`<text class="bolum-yazi" x="${sag + 38}" y="66">${bolum}</text>`);
  return `<svg class="cengel" viewBox="0 0 ${sag + 84} ${28 + turlar.length * (2 * H + 6) + 12}" role="img" aria-label="Bölme çengeli: ${n} bölü ${d}${bolum ? `, bölüm ${bolum}` : ''}">${parca.join('')}</svg>`;
}

const resimli = (q) => (q.tur === 'paylas' ? tabaklar(q.n, q.d, q.q)
  : q.tur === 'ters' ? siralar(q.q, q.d)
    : q.tur === 'on' ? '' : cengel(q.n, q.d, 9));

const SORU = {
  paylas: ({ n, d }) => `${n} kurabiyeyi ${d} tabağa eşit paylaştır. Dağıtmak için resme dokun.`,
  ters: ({ n, d }) => `${n} içinde kaç tane ${d} var?`,
};

export function soruAc(q, { bitir, uyar }) {
  let dagitilan = 0, odak = 0;
  const yazi = ['', ''];
  const iki = q.tur === 'kalanli';
  const alan = (i, ad) => `<button class="alan ${odak === i ? 'secili' : ''}" data-a="hucre" data-n="${i}" aria-label="${ad}: ${yazi[i] || 'boş'}"><span>${ad}</span><b>${yazi[i] || '&nbsp;'}</b></button>`;
  const alanlar = () => alan(0, 'Bölüm') + alan(1, 'Kalan');
  const guncelle = () => {
    if (iki) document.getElementById('alanlar').innerHTML = alanlar();
    else cevabiYaz(yazi[0]);
  };
  const resim = () => tabaklar(q.n, q.d, dagitilan);
  const tus = (t) => {
    if (t !== 'tamam') {
      yazi[odak] = tusla(yazi[odak], t).slice(0, iki ? 2 : 3);
      return guncelle();
    }
    if (!iki) return yazi[0] ? bitir(Number(yazi[0])) : undefined;
    const bos = yazi.indexOf('');
    if (bos < 0) return bitir(Number(yazi[0]) * 100 + Number(yazi[1]));
    if (yazi[1 - bos]) uyar(bos ? 'Şimdi kalanı yaz.' : 'Bölümü de yaz.');
    odak = bos;
    guncelle();
  };
  return {
    html: ({ ipucu }) => `${SORU[q.tur] ? `<p class="orta">${SORU[q.tur](q)}</p>` : ''}
      ${q.tur === 'paylas' ? `<button class="dokun" id="tabaklar" data-a="dagit" aria-label="Her tabağa birer kurabiye dağıt">${resim()}</button>` : ''}
      <p class="soru ${q.tur === 'paylas' ? 'yazili' : ''}">${q.metin}${iki ? '' : ` = ${cevapKutusu(yazi[0])}`}</p>
      ${iki ? `<div class="alanlar" id="alanlar">${alanlar()}</div>` : ''}
      ${ipucu ? `${q.tur === 'ters' ? siralar(q.q, q.d) : ''}<p class="ipucu">${bagla(ipucuYazisi(q))}</p>` : ''}${tuslar()}`,
    tus,
    eylem: {
      tus,
      hucre: (n) => { odak = Number(n); guncelle(); },
      dagit: () => {
        if (q.n - q.d * dagitilan < q.d) return;
        dagitilan++;
        document.getElementById('tabaklar').innerHTML = resim();
      },
    },
  };
}

export const yanlisHtml = (q, yanit, tani) => `<p class="soru ${q.tur === 'kalanli' ? 'yazili' : ''}">${q.metin} = ${q.sonuc}</p>
  <p class="mesaj">Sen ${q.tur === 'kalanli' ? `${Math.floor(yanit / 100)}, kalan ${yanit % 100}` : yanit} yazdın.</p>
  <p class="ipucu">${bagla(tani.metin)}</p>${resimli(q)}
  <p class="ipucu">${yol(q).map(bagla).join('<br>')}</p>`;

export const seslen = (q) => `${q.n} bölü ${q.d}`;

/** Gör ekranının bir sayfası. */
export function sahne(g, yenile) {
  let tur = 0;
  const kalan = () => (g.dagit ? g.dagit[0] - g.dagit[1] * tur : 0);
  const bekliyor = () => (g.dagit && kalan() >= g.dagit[1] ? 'Birer tane dağıt' : null);
  return {
    metin: () => (g.dagit && !bekliyor() ? g.oldu : g.metin),
    bekliyor,
    resim: () => (g.dagit ? tabaklar(...g.dagit, tur) : g.sira ? siralar(...g.sira) : g.cengel ? cengel(...g.cengel) : '')
      + (g.islem ? `<p class="islem">${g.islem.replace('<', '&lt;')}</p>` : ''),
    eylem: { bekle: () => { if (bekliyor()) { tur++; yenile(); } } },
  };
}

export function ornekler(s, rng) {
  // Her örnekte olabildiğince başka bölen.
  const sirali = karistir(rng, s.bilgiler);
  const secilen = [];
  for (const k of [...sirali.filter((k, i) => sirali.findIndex((x) => x.split('/').at(-1) === k.split('/').at(-1)) === i), ...sirali])
    if (secilen.length < 3 && !secilen.includes(k)) secilen.push(k);
  return secilen.map((k) => {
    const q = bolme.soruYap(k, rng);
    const liste = adimlar(q);
    return {
      q,
      adimlar: liste,
      resim: (i) => {
        const g = liste[i]?.gorunen;
        if (q.tur === 'paylas') return tabaklar(q.n, q.d, i >= 2 ? q.q : 0);
        if (q.tur === 'ters') return siralar(q.q, q.d, { parca: g ?? q.q });
        if (q.tur === 'on') return `<p class="islem">${q.metin}</p>`;
        return cengel(q.n, q.d, g ?? 9);
      },
      sonuc: `<p class="soru yazili">${q.metin} = ${q.sonuc}</p><p class="mesaj iyi">${simge('tik')} Oldu!</p>`,
    };
  });
}
