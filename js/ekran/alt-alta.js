// Alt alta işlemlerin ortak görünümü (Manav, Bakkal, Fırın 6-8) ve onluk-birlik çizimleri.
import { araCarpimlar } from '../konular/carpma-alt.js';
import { BASAMAK, carpCoz, cikarCoz, haneSayisi, rakam, toplaCoz } from '../konular/islem.js';
import { ilkBuyuk } from '../konular/metin.js';
import { bagla, simge, tuslar } from './ortak.js';

/**
 * Alt alta işlem tablosu. sonuc ve notlar basamağa göre dizidir (0 birlik).
 * ara: iki basamaklıyla çarpmada iki ara satır.
 * notlar: üstteki kutular (elde ya da bozma sonrası sayı). yazilir: kutular dokunulur düğme olur.
 */
function tablo({ sayilar, islem, hane, sonuc = [], notlar = [], ara = null, secili = '', yazilir = false }) {
  const basamaklar = Array.from({ length: hane }, (_, i) => hane - 1 - i);
  const kutu = (ad, i, deger, sinif) => {
    const s = `${sinif} ${secili === ad + i ? 'secili' : ''}`;
    const isim = `${ilkBuyuk(BASAMAK[i])}, ${{ s: 'sonuç', a: 'birinci satır', b: 'ikinci satır' }[ad] ?? (islem === '−' ? 'bozunca' : 'elde')}: ${deger ?? 'boş'}`;
    return yazilir
      ? `<button class="${s}" data-a="hucre" data-n="${ad}${i}" aria-label="${isim}">${deger ?? ''}</button>`
      : `<span class="${s}">${deger ?? ''}</span>`;
  };
  const cizili = (i) => islem === '−' && notlar[i] !== undefined && notlar[i] !== null && notlar[i] !== '';
  return `<div class="altalta h${hane}" role="group" aria-label="${sayilar.join(` ${islem} `)}">
    <span></span>${basamaklar.map((i) => `<span class="bas b${i}">${ilkBuyuk(BASAMAK[i])}</span>`).join('')}
    ${ara ? '' : `<span></span>${basamaklar.map((i) => (islem !== '−' && i === 0 ? '<span></span>' : kutu('n', i, notlar[i] ?? null, 'not'))).join('')}`}
    ${sayilar.map((n, k) => `<span class="isaret">${k === sayilar.length - 1 ? islem : ''}</span>${basamaklar.map((i) =>
      `<span class="rakam ${k === 0 && cizili(i) ? 'cizili' : ''}">${i < haneSayisi(n) ? rakam(n, i) : ''}</span>`).join('')}`).join('')}
    <span class="cizgi"></span>
    ${ara ? `${['a', 'b'].map((ad, k) => `<span class="isaret">${k ? '+' : ''}</span>${basamaklar.map((i) => kutu(ad, i, ara[k][i] ?? null, 'sonuc')).join('')}`).join('')}<span class="cizgi"></span>` : ''}
    <span class="isaret">=</span>${basamaklar.map((i) => kutu('s', i, sonuc[i] ?? null, 'sonuc')).join('')}</div>`;
}

const rakamlari = (n) => [...String(n)].reverse().map(Number);

/** İşlemin ilk n sütunu bitmiş hali. */
function cozulmus(sayilar, islem, n = 9, hane) {
  if (islem === '×' && sayilar[1] > 9) {
    const [bir, on] = araCarpimlar(...sayilar).map(rakamlari);
    return { sayilar, islem, hane: 3, ara: [bir, n > 1 ? on : []], sonuc: n > 2 ? rakamlari(sayilar[0] * sayilar[1]) : [] };
  }
  if (islem !== '−') {
    const s = islem === '+' ? toplaCoz(sayilar) : carpCoz(...sayilar);
    const notlar = [];
    s.slice(0, n).forEach((x, i) => { if (x.cikan) notlar[i + 1] = x.cikan; });
    const h = hane ?? s.length;
    // En baştaki elde yalnızca sonuca iner; üstünde kutusu olsun diye tablo o kadar geniş.
    return { sayilar, islem, hane: Math.max(h, s.length), notlar, sonuc: s.slice(0, n).map((x) => x.yazilan) };
  }
  const s = cikarCoz(...sayilar);
  const biten = s.slice(0, n);
  const ustler = biten.at(-1)?.notlar ?? [];
  const tam = biten.length === s.length;
  // Farkın başındaki sıfırlar yazılmaz.
  const uzunluk = tam ? haneSayisi(sayilar[0] - sayilar[1]) : biten.length;
  return { sayilar, islem, hane: s.length, notlar: ustler, sonuc: biten.slice(0, uzunluk).map((x) => x.fark) };
}

/** Çokluk çizimi: yüzlük, onluk ve birlikler. cerceve: ilk 10 birliği çevreler. */
function nesneCiz({ y = 0, o = 0, b = 0 }, tema, cerceve = false) {
  const parca = [];
  let x = 2, boy = 0;
  const ekle = (n, sutun, w, h, ciz) => {
    if (!n) return;
    for (let i = 0; i < n; i++) parca.push(ciz(x + (i % sutun) * w, 3 + Math.floor(i / sutun) * h));
    x += Math.min(n, sutun) * w + 8;
    boy = Math.max(boy, Math.ceil(n / sutun) * h + 6);
  };
  const para = tema === 'bakkal';
  const kutu = (sinif, w, h, yazi) => (px, py) =>
    `<rect class="${sinif}" x="${px}" y="${py}" width="${w}" height="${h}" rx="4"/><text x="${px + w / 2}" y="${py + h / 2}" dy=".36em">${yazi}</text>`;
  ekle(y, 2, 42, 32, kutu(para ? 'yuzluk para' : 'yuzluk', 39, 28, 100));
  ekle(o, 3, 34, 28, kutu(para ? 'onluk para' : 'onluk', 31, 24, 10));
  if (cerceve && b >= 10) parca.push(`<rect class="cevre" x="${x - 2}" y="1" width="100" height="44" rx="8"/>`);
  ekle(b, 5, 19.5, 21, (px, py) => (para
    ? `<circle class="madeni" cx="${px + 9}" cy="${py + 9}" r="8"/>`
    : `<circle class="elma" cx="${px + 9}" cy="${py + 10}" r="7.5"/><path class="sap" d="M${px + 9} ${py + 4}q1-4 5-3"/>`));
  const ad = [[y, 'yüzlük'], [o, 'onluk'], [b, 'birlik']].filter(([n]) => n).map(([n, a]) => `${n} ${a}`).join(', ');
  return `<svg class="nesne" viewBox="0 0 ${x} ${boy}" width="${x}" role="img" aria-label="${ad}">${parca.join('')}</svg>`;
}
const parcala = (n) => ({ y: rakam(n, 2), o: rakam(n, 1), b: rakam(n, 0) });

export function altAltaGorunum(konu, tema, islem) {
  function soruAc(q, { bitir, uyar }) {
    const sonuc = Array(q.hane).fill('');
    const notlar = Array(q.hane).fill('');
    const ara = q.aralar ? [Array(q.hane).fill(''), Array(q.hane).fill('')] : null;
    const DIZI = { s: sonuc, n: notlar, a: ara?.[0], b: ara?.[1] };
    let secili = ara ? 'a0' : 's0';
    let ipucuYazildi = false;
    const ciz = () => tablo({ ...q, sonuc, notlar, ara, secili, yazilir: true });
    const guncelle = () => { document.getElementById('islem').innerHTML = ciz(); };
    const bosSonuc = () => { const i = sonuc.indexOf(''); return `s${i < 0 ? q.hane - 1 : i}`; };
    const tamam = () => {
      const son = sonuc.findLastIndex((x) => x !== '');
      if (son < 0) {
        // Ara satırlarda Tamam, sıradaki satıra geçirir. Ara satırlar isteğe bağlıdır.
        if (ara) { secili = secili[0] === 'a' ? 'b0' : 's0'; guncelle(); }
        return;
      }
      const bos = sonuc.indexOf('');
      if (bos >= 0 && bos < son) {
        secili = `s${bos}`;
        guncelle();
        return uyar(`${ilkBuyuk(BASAMAK[bos])} kutusu boş kaldı.`);
      }
      bitir(Number([...sonuc].reverse().join('')));
    };
    const tus = (t) => {
      if (t === 'tamam') return tamam();
      const satir = secili[0], dizi = DIZI[satir];
      const i = Number(secili[1]);
      if (t === 'sil') {
        if (dizi[i] !== '') dizi[i] = dizi[i].slice(0, -1);
        else if (satir !== 'n' && i > 0) { dizi[i - 1] = ''; secili = satir + (i - 1); }
      } else if (satir !== 'n') {
        dizi[i] = t;
        if (i + 1 < q.hane && dizi[i + 1] === '') secili = satir + (i + 1);
      } else {
        // Çıkarmada üste 12 gibi iki basamaklı sayı yazılabilir.
        notlar[i] = q.islem === '−' && notlar[i] === '1' ? `1${t}` : t;
        if (q.islem !== '−' || notlar[i] !== '1') secili = bosSonuc();
      }
      guncelle();
    };
    return {
      html: ({ ipucu }) => {
        if (ipucu && !ipucuYazildi) {
          ipucuYazildi = true;
          cozulmus(q.sayilar, q.islem).notlar?.forEach((x, i) => { notlar[i] = x === null || x === undefined ? '' : String(x); });
          if (!ara) secili = bosSonuc();
        }
        return `<div id="islem">${ciz()}</div>${ipucu ? `<p class="ipucu">${bagla(konu.ipucu(q))}</p>` : ''}${tuslar()}`;
      },
      tus,
      eylem: { tus, hucre: (n) => { secili = n; guncelle(); } },
    };
  }

  const yanlisHtml = (q, yanit, tani) => `<p class="mesaj">Sen ${yanit} yazdın, doğrusu ${q.cevap}.</p>
    ${tablo(cozulmus(q.sayilar, q.islem, 9, q.hane))}
    <p class="ipucu">${bagla(tani.metin)}</p>
    <p class="ipucu">${konu.yol(q).map(bagla).join('<br>')}</p>`;

  const seslen = (q) => q.sayilar.join({ '+': ' artı ', '−': ' eksi ', '×': ' çarpı ' }[q.islem]);

  /** Gör ekranının bir sayfası. */
  function sahne(g, yenile) {
    let oldu = !g.once;
    return {
      metin: () => (g.once && oldu ? g.oldu : g.metin),
      bekliyor: () => (oldu ? null : g.dugme),
      resim: () => (g.once ? nesneCiz(oldu ? g.sonra : g.once, tema, !oldu && tema === 'manav')
        : g.nesne ? `<div class="nesneler">${g.nesne.map((n) => nesneCiz(parcala(n), tema)).join(`<b>${islem}</b>`)}</div>`
          : g.alt ? tablo(cozulmus(g.alt[0], islem, g.alt[1])) : '') + (g.islem ? `<p class="islem">${g.islem}</p>` : ''),
      eylem: { bekle: () => { oldu = true; yenile(); } },
    };
  }

  /** Birlikte yap: her cevap tablodaki yerine yazılır. */
  function ornekler(s, rng) {
    const adet = s.no < 3 ? 3 : 2;
    // Seviyenin en öğretici türleri: listenin sonundakiler değil, her örnekte başka tür.
    const turler = [...s.bilgiler].sort(() => rng() - 0.5).slice(0, adet);
    return turler.map((k) => {
      const q = konu.soruYap(k, rng);
      const adimlar = konu.adimlar(q.sayilar, /^(2|4|5)$/.test(s.no));
      const son = cozulmus(q.sayilar, q.islem, 9, q.hane);
      return {
        resim: (i) => {
          if (i === adimlar.length) return tablo(son);
          let sonuc = [];
          const notlar = [], ara = q.aralar ? [[], []] : null;
          for (const a of adimlar.slice(0, i)) {
            if (a.yazar === 'sonuc') sonuc[a.sutun] = a.cevap;
            if (a.yazar === 'hepsi') sonuc = rakamlari(a.cevap);
            if (a.yazar?.startsWith('ara')) ara[a.yazar[3]] = rakamlari(a.cevap);
            if (a.yazar === 'not') notlar[a.sutun + 1] = a.cevap;
            for (const [b, n] of Object.entries(a.notlar ?? {})) notlar[b] = n;
          }
          const a = adimlar[i];
          const yer = a.yazar?.startsWith('ara') ? (a.yazar === 'ara0' ? 'a0' : 'b0') : a.yazar === 'not' ? `n${a.sutun + 1}` : a.notlar ? `n${a.sutun}` : `s${a.sutun}`;
          return tablo({ ...son, sonuc, notlar, ara, secili: yer }) + (a.birlikler ? nesneCiz({ b: a.birlikler }, tema, true) : '');
        },
        adimlar,
        sonuc: `<p class="mesaj iyi">${simge('tik')} ${q.metin} = ${q.cevap}</p>`,
        q,
      };
    });
  }

  return { soruAc, yanlisHtml, seslen, sahne, ornekler };
}
