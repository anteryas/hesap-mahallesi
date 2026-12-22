import { carpma, yol } from '../konular/carpma.js';
import { adimIsaretle } from '../motor/ilerleme.js';
import { karistir, tamSayi } from '../motor/rastgele.js';
import { cevabiYaz, cevapKutusu, duyur, kedi, simge, tepsiler, tuslar, tusla, ust } from './ortak.js';

const ORNEK = 3;

/** Üç örnek: seviyenin her sayısı en az bir kez, ikinci çarpan 3-9 ve hepsinde farklı. */
export function ornekler(sayilar, rng) {
  const t = [...sayilar];
  while (t.length < ORNEK) t.push(sayilar[tamSayi(rng, 0, sayilar.length - 1)]);
  const n = karistir(rng, [3, 4, 5, 6, 7, 8, 9]);
  return t.map((x, i) => ({
    a: x,
    b: n[i],
    adimlar: [
      { soru: 'Kaç tepsi var?', cevap: x },
      { soru: 'Bir tepside kaç ekmek var?', cevap: n[i] },
      ...yol(x, n[i]).map((y) => ({ soru: `${y.ifade} =`, yazi: `${y.ifade} = ${y.cevap}`, cevap: y.cevap })),
    ],
  }));
}

export function birlikte(kok, { depo, rng }, s) {
  const liste = ornekler(s.sayilar, rng);
  let o = 0, i = 0, yazi = '', mesaj = '', hal = '';

  const ciz = () => {
    const ustte = ust('Birlikte yap', `#/firin/${s.no}`, `${s.no}. seviye`);
    if (o === liste.length) {
      kok.innerHTML = `<div class="ic">${ustte}<div class="kart orta bitis">${kedi('sevinc')}<h2>Birlikte başardık!</h2>
        <p>Şimdi sıra sende.</p><a class="dugme ana" href="#/firin/${s.no}/kendin">Kendin yap</a></div></div>`;
      return;
    }
    const { a, b, adimlar } = liste[o];
    const bitti = i === adimlar.length;
    const adim = adimlar[i];
    kok.innerHTML = `<div class="ic">${ustte}<div class="kart cozum">
      <p class="orta">Örnek ${o + 1} / ${ORNEK}</p>
      ${tepsiler(a, b)}
      <ul class="yapilan">${adimlar.slice(0, i).filter((x) => x.yazi).map((x) => `<li>${x.yazi}</li>`).join('')}</ul>
      ${bitti
        ? `<p class="soru">${a} × ${b} = ${a * b}</p><p class="mesaj iyi">${simge('tik')} ${a} tepside ${a * b} ekmek var.</p><button class="ana" data-a="sonraki">Devam</button>`
        : `<p class="soru yazili">${adim.soru} ${cevapKutusu(yazi)}</p><p class="mesaj ${hal}">${hal === 'iyi' ? simge('tik') : ''} ${mesaj}</p>${tuslar()}`}
      </div></div>`;
  };

  const tus = (t) => {
    const adim = liste[o]?.adimlar[i];
    if (!adim) return;
    if (t !== 'tamam') {
      yazi = tusla(yazi, t);
      cevabiYaz(yazi);
      return;
    }
    if (!yazi) return;
    const dogru = Number(yazi) === adim.cevap;
    yazi = '';
    hal = dogru ? 'iyi' : '';
    mesaj = dogru ? 'Doğru!' : `Doğrusu ${adim.cevap}. Şimdi sen yaz.`;
    if (dogru) i++;
    duyur(mesaj);
    ciz();
  };
  const sonraki = () => {
    if (i !== liste[o]?.adimlar.length) return;
    o++;
    i = 0;
    mesaj = hal = '';
    if (o === liste.length) depo.yaz(adimIsaretle(depo.kayit, carpma.id, s.no, 'birlikte'));
    ciz();
  };
  ciz();
  return { eylem: { tus, sonraki }, tus: (t) => (t === 'tamam' && i === liste[o]?.adimlar.length ? sonraki() : tus(t)) };
}
