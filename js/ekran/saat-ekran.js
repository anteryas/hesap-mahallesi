// Saat kulesinin soru, anlatım ve örnek görünümleri.
import { dijital, dijital24, gunYarisi, kollar, okunus, okunus24, ornekler as saatOrnekleri } from '../konular/saat.js';
import { ilkBuyuk } from '../konular/metin.js';
import { cevirTuslari, saatBagla, saatCiz } from './saat-cizim.js';
import { bagla, cevabiYaz, cevapKutusu, simge, tuslar, ust } from './ortak.js';

const dijitalKutu = (yazi) => `<span class="dijital">${yazi}</span>`;
const yarili = (q) => !/^saat:(\d+\.[03]0|g)/.test(q.anahtar);
const gunEtiketi = (dk) => `<p class="gun">${ilkBuyuk(gunYarisi(dk))}</p>`;

function ipucuYazisi(q) {
  const { cevap: dk, tur } = q;
  if (tur === 'oku24') return dk >= 780 ? `Öğleden sonra. 12 çıkar: ${Math.floor(dk / 60)} − 12 = ${Math.floor(dk / 60) - 12}.` : 'Öğleden önce. Saat olduğu gibi okunur.';
  if (tur === 'yaz24') return `${kollar(dk)} ${dk >= 780 ? 'Öğleden sonra: saate 12 ekle.' : 'Öğleden önce: 12 ekleme.'}`;
  if (tur === 'kur' && !q.dijitalSor) return `Uzun kol yelkovan, kısa kol akrep. ${kollar(dk)}`;
  const d = dk % 60;
  if (tur === 'kur') return `Noktadan sonrası dakika. ${kollar(dk)}`;
  return `${kollar(dk)} ${d % 30 === 0 ? '' : d < 30 ? 'Akrebin geçtiği sayıyı söyle.' : 'Gelecek saati söyle.'}`.trim();
}

/** Bir sorunun ekranı. bitir(yanit) cevabı verir, uyar(metin) saymadan uyarır. */
export function soruAc(q, { bitir, uyar }) {
  let yazi = '', dk = q.baslangic, kol = null, secilen = null;
  const goster = () => (yazi.length > 2 ? `${yazi.slice(0, -2)}.${yazi.slice(-2)}` : yazi);
  const okuma = q.tur === 'oku24' ? okunus24 : okunus;

  const html = ({ hal, ipucu }) => {
    const secenek = { yari: yarili(q), dakikalar: ipucu && /dk/.test(q.anahtar) };
    const not = ipucu ? `<p class="ipucu">${bagla(ipucuYazisi(q))}</p>` : '';
    if (q.tur === 'kur')
      return `<h2 class="orta">Saati kur: ${q.dijitalSor ? dijitalKutu(dijital(q.cevap)) : `<span class="istenen">${okunus(q.cevap)}</span>`}</h2>
        ${saatCiz(dk, { ...secenek, cevrilir: true })}${not}
        ${hal === 'soru' ? `${cevirTuslari()}<button class="ana" data-a="tamam">Tamam</button>` : ''}`;
    if (q.tur === 'yaz24')
      return `${gunEtiketi(q.cevap)}${saatCiz(q.cevap)}${not}
        <p class="soru yazili">24 saatlik yazılışı: ${cevapKutusu(goster())}</p>${tuslar()}`;
    return `${q.tur === 'oku24' ? dijitalKutu(dijital24(q.cevap)) : saatCiz(q.cevap, secenek)}
      <h2 class="orta">Saat nasıl okunur?</h2>${not}
      <div class="siklar ${q.tur === 'oku24' ? 'tek' : ''}">${q.siklar.map((x) => `<button class="sari ${hal === 'dogru' && x === secilen ? 'secili' : ''}" data-a="sec" data-n="${x}">${hal === 'dogru' && x === secilen ? simge('tik') : ''}${okuma(x)}</button>`).join('')}</div>`;
  };

  const tamam = () => {
    if (q.tur === 'kur') return bitir(dk);
    if (q.tur !== 'yaz24' || !yazi) return;
    if (yazi.length < 3) return uyar('Dakikayı da yaz.');
    const s = Number(yazi.slice(0, -2)), d = Number(yazi.slice(-2));
    if (s > 23 || d > 59) return uyar('Saat en çok 23, dakika en çok 59 olur.');
    bitir(s * 60 + d);
  };
  const tus = (t) => {
    if (t === 'tamam') return tamam();
    if (q.tur !== 'yaz24') return;
    yazi = t === 'sil' ? yazi.slice(0, -1) : (yazi + t).slice(0, 4);
    cevabiYaz(goster());
  };
  return {
    html,
    tus,
    bagla: (kok) => {
      const svg = kok.querySelector('.saat.cevrilir');
      if (svg) kol = saatBagla(svg, dk, (yeni) => { dk = yeni; });
    },
    eylem: { tus, tamam, sec: (n) => { secilen = Number(n); bitir(secilen); }, cevir: (n) => kol?.cevir(n) },
  };
}

export function yanlisHtml(q, yanit, tani) {
  const gun = q.tur.endsWith('24');
  const yazilis = gun ? dijital24(q.cevap) : dijital(q.cevap);
  const senin = q.tur === 'yaz24' ? `Sen ${dijital24(yanit)} yazdın.`
    : q.tur === 'kur' ? `Sen "${okunus(yanit)}" kurdun.`
      : `Sen "${gun ? okunus24(yanit) : okunus(yanit)}" dedin.`;
  return `<p class="orta">${senin} Doğrusu:</p>
    <p class="okunus">${gun ? okunus24(q.cevap) : okunus(q.cevap)}</p>
    ${saatCiz(q.cevap, { yari: yarili(q), dakikalar: /dk/.test(q.anahtar) })}
    ${dijitalKutu(yazilis)}
    <p class="ipucu">${bagla(tani.metin)}</p>`;
}

export const seslen = (q) => ({
  oku: 'Saat nasıl okunur?', kur: `Saati kur: ${q.dijitalSor ? dijital(q.cevap) : okunus(q.cevap)}`,
  oku24: `${dijital24(q.cevap)} nasıl okunur?`, yaz24: '24 saatlik yazılışı nedir?',
})[q.tur];

/** Gör ekranının bir sayfası. */
export function sahne(g, yenile) {
  let dk = g.kur, oldu = false, kol = null;
  return {
    metin: () => (oldu ? g.oldu : g.metin),
    bekliyor: () => (g.kur !== undefined && !oldu ? 'atla' : null),
    resim: () => `${saatCiz(g.saat ?? dk, { ...g, cevrilir: g.kur !== undefined && !oldu })}
      ${g.kur !== undefined && !oldu ? cevirTuslari() : ''}
      ${g.yazi ? `<p class="${/\d/.test(g.yazi) ? 'dijital' : 'okunus'}">${g.yazi}</p>` : ''}${g.alt ? `<p class="okunus">${g.alt}</p>` : ''}`,
    bagla: (kok) => {
      const svg = kok.querySelector('.saat.cevrilir');
      if (!svg) return;
      // Hedefe parmak kalkınca bakılır; yoksa sürüklerken üstünden geçince sayfa değişirdi.
      const bak = () => { if (dk === g.hedef && !oldu) { oldu = true; yenile(); } };
      kol = saatBagla(svg, dk, (yeni) => { dk = yeni; });
      svg.addEventListener('pointerup', bak);
      kol.bak = bak;
    },
    eylem: { cevir: (n) => { kol?.cevir(n); kol?.bak(); } },
  };
}

export const ornekler = (s, rng) => saatOrnekleri(s.no, rng).map((o) => ({
  resim: `${s.no === 6 ? gunEtiketi(o.dk) : ''}${saatCiz(o.dk, { yari: s.no >= 3 && s.no <= 5 })}`,
  adimlar: o.adimlar,
  sonuc: `<p class="dijital">${o.son}</p><p class="okunus">${o.sonMetin}</p>`,
}));

/** Serbest saat: kolları çevir, okunuşunu gör. */
export function oyna(kok) {
  let dk = 10 * 60;
  let kol = null;
  const yaz = () => {
    kok.querySelector('.okunus').textContent = okunus(dk);
    kok.querySelector('.dijital').textContent = dijital(dk);
  };
  kok.innerHTML = `<div class="ic">${ust('Saatle oyna', '#/saat', 'Saat kulesi', 'saat')}
    <div class="kart"><p class="orta">Kolları parmağınla çevir.</p>${saatCiz(dk, { yari: true, cevrilir: true })}
    ${cevirTuslari()}<p class="dijital"></p><p class="okunus" aria-live="polite"></p></div></div>`;
  kol = saatBagla(kok.querySelector('.saat'), dk, (yeni) => { dk = yeni; yaz(); });
  yaz();
  return { eylem: { cevir: (n) => kol.cevir(n) } };
}
