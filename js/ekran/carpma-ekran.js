// Fırının soru, anlatım ve örnek görünümleri.
import { anahtar, carpma, kisaYol, kolayYol, PUF, yol } from '../konular/carpma.js';
import { carpmaAlt } from '../konular/carpma-alt.js';
import { durum } from '../motor/ilerleme.js';
import { karistir, tamSayi } from '../motor/rastgele.js';
import { altAltaGorunum } from './alt-alta.js';
import { bagla, cevabiYaz, cevapKutusu, simge, tepsiler, tuslar, tusla, ust } from './ortak.js';

// 6-8. seviyeler alt alta yapılır.
const alt = altAltaGorunum(carpmaAlt, 'firin', '×');

export function soruAc(q, araclar) {
  if (q.sayilar) return alt.soruAc(q, araclar);
  const { bitir } = araclar;
  let yazi = '';
  const tus = (t) => {
    if (t === 'tamam') {
      if (yazi) bitir(Number(yazi));
      return;
    }
    yazi = tusla(yazi, t);
    cevabiYaz(yazi);
  };
  const y = q.tur === 'kisa' ? null : kolayYol(q.a, q.b);
  const yardim = () => (y
    ? `${tepsiler(q.a, q.b)}<p class="ipucu">${y.cevrik ? bagla(`${q.b} × ${q.a} diye düşün. `) : ''}${y.puf}</p>`
    : `<p class="ipucu">${{ 0: 'Hiç almazsan elinde ne kalır?', 1: `${q.n} sayısından yalnızca 1 tane var.`, 10: `${q.n} tane onluk düşün.`, 100: `${q.n} tane yüzlük düşün.` }[q.t]}</p>`);
  return {
    html: ({ ipucu }) => `<p class="soru">${q.metin} = ${cevapKutusu(yazi)}</p>
      ${ipucu ? yardim() : ''}
      ${tuslar()}`,
    tus,
    eylem: { tus },
  };
}

export function yanlisHtml(q, yanit, tani) {
  if (q.sayilar) return alt.yanlisHtml(q, yanit, tani);
  if (q.tur === 'kisa')
    return `<p class="soru">${q.metin} = ${cevapKutusu(q.cevap)}</p><p class="mesaj">Sen ${yanit} yazdın, doğrusu ${q.cevap}.</p>
      <p class="ipucu">${bagla(tani.metin)}</p><p class="ipucu">${bagla(kisaYol(q))}</p>`;
  const y = kolayYol(q.a, q.b);
  return `<p class="soru">${q.metin} = ${cevapKutusu(q.cevap)}</p>
    <p class="mesaj">Sen ${yanit} yazdın, doğrusu ${q.cevap}.</p>
    <div class="ipucu"><p>${bagla(tani.metin)}</p></div>${tepsiler(q.a, q.b)}
    <div class="ipucu"><b>Kolay yolu</b>${bagla(`${y.cevrik ? `<p>${q.a} × ${q.b} ile ${q.b} × ${q.a} aynıdır.</p>` : ''}<p>${y.adimlar.map((x) => `${x.ifade} = ${x.cevap}`).join('<br>')}</p>`)}</div>`;
}

export const seslen = (q) => (q.sayilar ?? [q.a, q.b]).join(' çarpı ');

/** Gör ekranının bir sayfası. say: tepsiler dokunarak tek tek sayılır. */
export function sahne(g, yenile) {
  if (g.alt) return alt.sahne(g, yenile);
  let sayilan = 0;
  const [sira, ekmek] = g.tepsi ?? [];
  const bekliyor = () => (g.say && sayilan < sira ? 'Sıradaki tepsi' : null);
  return {
    metin: () => (g.say && !bekliyor() ? `Hepsini saydık: ${sira * ekmek} ekmek!` : g.metin),
    sesli: () => (g.say && sayilan ? String(sayilan * ekmek) : null),
    bekliyor,
    resim: () => (!g.tepsi ? '' : g.say
      ? `<button class="dokun" data-a="bekle" aria-label="Sıradaki tepsiyi say. Şimdiye kadar ${sayilan * ekmek} ekmek.">${tepsiler(sira, ekmek, { parca: sayilan, toplam: true })}</button>`
      : tepsiler(sira, ekmek, g)) + (g.islem ? `<p class="islem">${g.islem}</p>` : ''),
    eylem: { bekle: () => { if (bekliyor()) { sayilan++; yenile(); } } },
  };
}

const ORNEK = 3;
/** Üç örnek: seviyenin her sayısı en az bir kez, ikinci çarpan 3-9 ve hepsinde farklı. */
export function ornekler(s, rng) {
  if (s.no > 5) return alt.ornekler(s, rng);
  if (s.no === 5) return kisaOrnekler(rng);
  const { sayilar } = s;
  const t = [...sayilar];
  while (t.length < ORNEK) t.push(sayilar[tamSayi(rng, 0, sayilar.length - 1)]);
  const n = karistir(rng, [3, 4, 5, 6, 7, 8, 9]);
  return t.map((a, i) => ({
    a,
    b: n[i],
    resim: tepsiler(a, n[i]),
    adimlar: [
      { soru: 'Kaç tepsi var?', cevap: a },
      { soru: 'Bir tepside kaç ekmek var?', cevap: n[i] },
      ...yol(a, n[i]).map((y) => ({ soru: `${y.ifade} =`, yazi: `${y.ifade} = ${y.cevap}`, cevap: y.cevap })),
    ],
    sonuc: `<p class="soru">${a} × ${n[i]} = ${a * n[i]}</p><p class="mesaj iyi">${simge('tik')} ${a} tepside ${a * n[i]} ekmek var.</p>`,
  }));
}

const kisaOrnekler = (rng) => ['sifir', 'on', 'yuz'].map((k) => {
  const q = carpma.soruYap(`carpma:5/${k}`, rng);
  const { t, n } = q;
  const adimlar = t === 0
    ? [{ soru: `1 × ${n} =`, cevap: n, yazi: `1 × ${n} = ${n}` }, { soru: `0 × ${n} =`, cevap: 0 }]
    : [{ soru: `${n} × 1 =`, cevap: n, yazi: `${n} × 1 = ${n}` }, { soru: `Sonuna kaç tane 0 gelir? ${n} × ${t}`, cevap: t === 10 ? 1 : 2 }, { soru: `${n} × ${t} =`, cevap: n * t }];
  return { q, resim: `<p class="islem">${q.metin}</p>`, adimlar, sonuc: `<p class="soru yazili">${q.metin} = ${q.cevap}</p><p class="mesaj iyi">${simge('tik')} Oldu!</p>` };
});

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
    kok.innerHTML = `<div class="ic">${ust('Çarpım tablom', '#/firin', 'Fırın', 'firin')}
      <div class="sayilar">${sayilar.map((n) => `<button data-a="sec" data-n="${n}" aria-pressed="${n === t}">${n}</button>`).join('')}</div>
      <div class="kart"><p class="ipucu"><b>Püf noktası:</b> ${PUF[t]}</p>
      <p>Cevabı görmek için satıra dokun.</p>
      ${sayilar.map((n) => {
        const [im, yazi] = DURUM[durum(depo.kayit, anahtar(t, n))];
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
