import { adimIsaretle } from '../motor/ilerleme.js';
import { cevabiYaz, cevapKutusu, duyur, kedi, simge, tuslar, tusla, ust } from './ortak.js';

export function birlikte(kok, { depo, rng }, yer, s) {
  const liste = yer.gorunum.ornekler({ ...s, bilgiler: yer.konu.acikBilgiler?.(depo.kayit, s) ?? s.bilgiler }, rng);
  let o = 0, i = 0, yazi = '', mesaj = '', hal = '';

  const ciz = () => {
    const ustte = ust('Birlikte yap', `#/${yer.yol}/${s.no}`, `${s.no}. seviye`, yer.resim);
    if (o === liste.length) {
      kok.innerHTML = `<div class="ic">${ustte}<div class="kart orta bitis">${kedi('sevinc')}<h2>Birlikte başardık!</h2>
        <p>Şimdi sıra sende.</p><a class="dugme ana" href="#/${yer.yol}/${s.no}/kendin">Kendin yap</a></div></div>`;
      return;
    }
    const { resim, adimlar, sonuc } = liste[o];
    const adim = adimlar[i];
    const giris = () => (adim.siklar
      ? `<p class="soru yazili">${adim.soru}</p>`
      : `<p class="soru yazili">${adim.soru} ${cevapKutusu(yazi)}</p>`);
    kok.innerHTML = `<div class="ic">${ustte}<div class="kart cozum">
      <p class="orta">Örnek ${o + 1} / ${liste.length}</p>
      ${typeof resim === 'function' ? resim(i) : resim}
      <ul class="yapilan">${adimlar.slice(0, i).filter((x) => x.yazi).map((x) => `<li>${x.yazi}</li>`).join('')}</ul>
      ${adim
        ? `${giris()}<p class="mesaj ${hal}">${hal === 'iyi' ? simge('tik') : ''} ${mesaj}</p>
          ${adim.siklar ? `<div class="siklar">${adim.siklar.map((x) => `<button class="sari" data-a="sec" data-n="${x.deger}">${x.metin}</button>`).join('')}</div>` : tuslar()}`
        : `${sonuc}<button class="ana" data-a="sonraki">Devam</button>`}
      </div></div>`;
  };

  const cevapla = (deger) => {
    const adim = liste[o].adimlar[i];
    const dogru = deger === adim.cevap;
    yazi = '';
    hal = dogru ? 'iyi' : '';
    mesaj = dogru ? 'Doğru!' : `Doğrusu ${adim.dogrusu ?? adim.cevap}. Şimdi sen ${adim.siklar ? 'seç' : 'yaz'}.`;
    if (dogru) i++;
    duyur(mesaj);
    ciz();
  };
  const tus = (t) => {
    const adim = liste[o]?.adimlar[i];
    if (!adim || adim.siklar) return;
    if (t !== 'tamam') {
      yazi = tusla(yazi, t);
      cevabiYaz(yazi);
    } else if (yazi) cevapla(Number(yazi));
  };
  const sonraki = () => {
    if (i !== liste[o]?.adimlar.length) return;
    o++;
    i = 0;
    mesaj = hal = '';
    if (o === liste.length) depo.yaz(adimIsaretle(depo.kayit, yer.konu.id, s.no, 'birlikte'));
    ciz();
  };
  ciz();
  return {
    eylem: { tus, sonraki, sec: (n) => cevapla(Number(n)) },
    tus: (t) => (t === 'tamam' && i === liste[o]?.adimlar.length ? sonraki() : tus(t)),
  };
}
